import {
  defaultLayers,
  availableLayers,
  parseLayers,
  readingPreset,
  projectLayerEdit,
  localLayers,
  glyphEvidence,
} from './safeLayers';
import type {
  TypographyLayers,
  ReadingOptions,
  GlyphEvidence,
  LayerSlot,
} from '../../types/contract';
import { LIGHTBOAT_LIMITS as L } from '../../types/contract';
import type {
  TypographyState,
  FontId,
  AccountIdentity,
  LightBoatPreferences,
  FontRequestGeneration,
  LocalFontSummary,
  ActionResult,
  LightBoatErrorCode,
} from '../../types/contract';
import { accountKey } from '../../adapters/stHost';
import { validId } from '../../kernel/config';
import { attempt, done, error, fail } from '../../kernel/results';
import { FontStore, summary, formatOf, txError, type OpenFonts } from './fontStore';

export interface FaceHandle {
  add(): void;
  remove(): void;
}
export type Decode = (family: string, blob: Blob, unicodeRange?: string) => Promise<FaceHandle>;
export function browserDecoder(doc: Document): Decode {
  return async (family, blob, unicodeRange) => {
    const bytes =
      typeof blob.arrayBuffer === 'function'
        ? await blob.arrayBuffer()
        : await new Response(blob).arrayBuffer();
    const face = await new FontFace(family, bytes, unicodeRange ? { unicodeRange } : {}).load();
    return { add: () => doc.fonts.add(face), remove: () => doc.fonts.delete(face) };
  };
}
interface LayerEdit {
  readonly previous: TypographyLayers;
  readonly commit: (target: TypographyLayers, missing: boolean) => ActionResult;
}
export class Typography {
  state: TypographyState;
  private store: FontStore;
  private seq = 0;
  private dead = false;
  private face: FaceHandle | null = null;
  private listing = 0;
  private removing: FontId | null = null;
  constructor(
    private account: () => AccountIdentity,
    private decode: Decode,
    open: OpenFonts,
    prefs: LightBoatPreferences,
    private update: (layout: boolean) => void,
    private doc: Document,
  ) {
    const a = account();
    this.store = new FontStore(open, () => accountKey(account()));
    this.state = {
      account: a,
      layers: defaultLayers(),
      reading: readingPreset('default')!,
      glyphEvidence: null,
      layerEvidence: {},
      userEnabled: prefs.typographyEnabled,
      requestedFontId: null,
      appliedFontId: null,
      loadGeneration: 0 as FontRequestGeneration,
      registrationStatus: 'unselected',
      registrationError: null,
      txStatus: { status: 'idle' },
      fontSizePx: prefs.fontSizePx,
      lineHeight: prefs.lineHeight,
      previewText: L.defaultPreviewText.slice(0, L.previewTextMaxChars),
      fonts: [],
      appliedParagraphCount: 0,
      skippedMessageCount: 0,
    };
  }
  private key() {
    const key = accountKey(this.state.account);
    return !this.dead && key && key === accountKey(this.account()) ? key : null;
  }
  private patch(part: Partial<TypographyState>, layout = false) {
    if (this.dead) return;
    this.state = { ...this.state, ...part, loadGeneration: this.seq as FontRequestGeneration };
    this.update(layout);
  }
  async list() {
    const k = this.key(),
      l = ++this.listing;
    if (!k) return;
    try {
      const db = await this.store.connection(k);
      if (!this.key()) return;
      const fonts = await db.list(k);
      if (this.key() && l === this.listing) {
        const summaries: LocalFontSummary[] = fonts
          .filter(
            (f) =>
              validId(f.id) &&
              typeof f.displayName === 'string' &&
              L.fontAllowedExtensions.some((ext) => ext === '.' + f.format) &&
              Number.isSafeInteger(f.sizeBytes) &&
              f.sizeBytes > 0 &&
              f.sizeBytes <= L.fontFileMaxBytes &&
              Number.isFinite(f.createdAtMs),
          )
          .map((f) => ({
            id: f.id,
            displayName: f.displayName.slice(0, 160),
            format: f.format,
            sizeBytes: f.sizeBytes,
            createdAtMs: f.createdAtMs,
            internalFamily: 'st-lightboat-font-' + f.id,
          }));
        this.patch({ fonts: summaries });
      }
    } catch (e) {
      if (this.key() && l === this.listing)
        this.patch({ registrationError: error('typography', txError(e)) });
    }
  }
  private layerSeq = 0;
  private editSeq = 0;
  private restoringList: Promise<void> | null = null;
  async restore(
    reading: { layers: TypographyLayers; options: ReadingOptions },
    listed: Promise<void>,
    valid: () => boolean,
    report: (missing: boolean) => void,
  ) {
    const generation = this.layerSeq;
    const current = () => !this.dead && this.state.userEnabled && valid();
    // Reading options are independent of IDB and font decoding. Never replay
    // the original options from a delayed continuation.
    if (!current()) return;
    this.restoringList = listed;
    this.patch({ reading: reading.options }, true);
    await listed;
    if (this.restoringList === listed) this.restoringList = null;
    if (!current()) return;
    if (generation === this.layerSeq) {
      const { layers, missing } = availableLayers(reading.layers, new Set(this.state.fonts.map((f) => f.id)));
      let result = await this.configure(layers);
      if (current() && this.layerSeq === generation + 1) {
        if (result.ok) report(missing);
        else if (result.error.code !== 'stale_expired') {
          // A corrupt blob can pass enumeration. Never register a partial face set.
          result = await this.configure(availableLayers(reading.layers, new Set()).layers);
          if (current() && result.ok && this.layerSeq === generation + 2) report(true);
        }
      }
    }
  }
  private extras = new Map<string, { face: FaceHandle; evidence: GlyphEvidence }>();
  private retire(keep: ReadonlySet<string> = new Set()) {
    for (const [name, { face }] of this.extras)
      if (!keep.has(name)) {
        this.extras.delete(name);
        attempt(() => face.remove(), undefined);
      }
  }
  async configure(
    input: TypographyLayers,
    edit?: LayerEdit,
  ): Promise<ActionResult> {
    if (!this.state.userEnabled) return fail('typography', 'access_denied');
    const target = parseLayers(input);
    if (!target) return fail('typography', 'invalid_input');
    if (edit) {
      const turn = ++this.editSeq;
      // An empty list before IDB responds is not evidence of a missing file.
      // Removing all bindings must still work without waiting for storage.
      if (this.restoringList && localLayers(target, true).length) {
        const account = this.key();
        await this.restoringList;
        if (!account || account !== this.key() || turn !== this.editSeq || !this.state.userEnabled)
          return fail('typography', 'stale_expired');
      }
    }
    return this.project(target, new Set(this.state.fonts.map((f) => f.id)), edit);
  }
  private async project(target: TypographyLayers, ids: Set<FontId>, edit?: LayerEdit): Promise<ActionResult> {
    const projected = projectLayerEdit(target, edit?.previous ?? defaultLayers(), ids);
    if (!projected || localLayers(target, true).some(({ id }) => this.removing === id))
      return fail('typography', 'file_missing');
    const { layers, missing } = projected;
    const requests = localLayers(layers);
    const k = this.key();
    if (requests.length && !k) return fail('typography', 'access_denied');
    const gen = ++this.layerSeq;
    const valid = () =>
      !this.dead && this.state.userEnabled && gen === this.layerSeq && (!requests.length || this.key() === k);
    const staged = new Map<string, FaceHandle>();
    const next = new Map<string, { face: FaceHandle; evidence: GlyphEvidence }>();
    const added: FaceHandle[] = [];
    const layerEvidence: Partial<Record<LayerSlot, GlyphEvidence>> = {};
    let code: LightBoatErrorCode = 'file_missing';
    let decoding: FontId | null = null;
    try {
      for (const item of requests) {
        if (!k) throw Error();
        const installed = this.extras.get(item.family);
        if (installed) {
          next.set(item.family, installed);
          continue;
        }
        if (staged.has(item.family)) continue;
        code = 'file_missing';
        const db = await this.store.connection(k);
        if (!valid()) throw Error();
        decoding = item.id;
        const f = await db.get(k, item.id);
        if (
          !valid() ||
          !f ||
          f.account !== k ||
          f.id !== item.id ||
          !f.blob.size ||
          f.blob.size > L.fontFileMaxBytes
        )
          throw Error();
        code = 'decode_failed';
        const face = await this.decode(item.family, f.blob, item.range);
        if (!valid()) throw Error();
        staged.set(item.family, face);
        decoding = null;
      }
      for (const [family, face] of staged) {
        added.push(face);
        face.add();
        if (!valid()) throw Error();
        next.set(family, { face, evidence: glyphEvidence(this.doc, family) });
      }
      if (!valid()) throw Error();
    } catch {
      for (const f of added) attempt(() => f.remove(), undefined);
      // A listed record can disappear or fail to decode. Retry only the projection
      // of inherited bindings; never quarantine a new choice or an add() failure.
      // The id set strictly shrinks, bounded by the seven font slots.
      if (valid() && edit && decoding && ids.delete(decoding) &&
          projectLayerEdit(target, edit.previous, ids)) {
        return this.project(target, ids, edit);
      }
      return fail('typography', valid() ? code : 'stale_expired');
    }
    if (edit) {
      const accepted = edit.commit(target, missing);
      if (!accepted.ok) {
        for (const f of added) attempt(() => f.remove(), undefined);
        return accepted;
      }
    }
    this.retire(new Set(next.keys()));
    this.extras = next;
    for (const item of requests) layerEvidence[item.slot] = next.get(item.family)!.evidence;
    this.patch({ layers, layerEvidence }, true);
    return done;
  }
  applyReading(reading: ReadingOptions) {
    this.patch({ reading }, true);
  }
  private drop() {
    if (this.face) attempt(() => this.face?.remove(), undefined);
    this.face = null;
  }
  apply(p: LightBoatPreferences) {
    if (!p.typographyEnabled) {
      this.editSeq++;
      this.layerSeq++;
      this.retire();
      this.seq++;
      this.drop();
    }
    this.patch(
      {
        userEnabled: p.typographyEnabled,
        fontSizePx: p.fontSizePx,
        lineHeight: p.lineHeight,
        ...(!p.typographyEnabled
          ? {
              appliedFontId: null,
              layers: defaultLayers(),
              reading: readingPreset('default')!,
              glyphEvidence: null,
              layerEvidence: {},
              requestedFontId: null,
              registrationStatus: 'unselected' as const,
              registrationError: null,
            }
          : {}),
      },
      true,
    );
  }
  async select(id: FontId | null): Promise<ActionResult> {
    if (!this.state.userEnabled) return fail('typography', 'access_denied');
    if (id === null) {
      this.seq++;
      this.drop();
      this.patch(
        {
          appliedFontId: null,
          glyphEvidence: null,
          requestedFontId: null,
          registrationStatus: 'unselected',
          registrationError: null,
        },
        true,
      );
      return done;
    }
    const k = this.key();
    if (!k || !validId(id) || this.removing === id) return fail('typography', 'access_denied');
    const gen = ++this.seq;
    const valid = () => gen === this.seq && !!this.key();
    this.patch({ requestedFontId: id, registrationStatus: 'loading', registrationError: null });
    let code: LightBoatErrorCode = 'file_missing';
    try {
      const db = await this.store.connection(k);
      if (!valid()) return fail('typography', 'stale_expired');
      const f = await db.get(k, id);
      if (!valid()) return fail('typography', 'stale_expired');
      if (!f || f.account !== k || f.id !== id || f.blob.size > L.fontFileMaxBytes) throw Error();
      code = 'decode_failed';
      const face = await this.decode(summary(f).internalFamily, f.blob);
      if (!valid()) return fail('typography', 'stale_expired');
      face.add();
      const evidence = glyphEvidence(this.doc, summary(f).internalFamily);
      if (!valid()) {
        face.remove();
        return fail('typography', 'stale_expired');
      }
      this.drop();
      this.face = face;
      this.patch(
        {
          appliedFontId: id,
          glyphEvidence: evidence,
          registrationStatus: 'registered',
          registrationError: null,
        },
        true,
      );
      return done;
    } catch {
      if (!valid()) return fail('typography', 'stale_expired');
      this.patch({
        registrationStatus: code === 'file_missing' ? 'file_missing' : 'load_failed',
        registrationError: error('typography', code),
      });
      return fail('typography', code);
    }
  }
  private busy() {
    return ['uploading', 'deleting'].includes(this.state.txStatus.status);
  }
  async upload(file: File): Promise<ActionResult<LocalFontSummary>> {
    const k = this.key();
    if (!k) return fail('typography', 'access_denied');
    if (this.busy()) return fail('typography', 'busy');
    const format = file instanceof Blob && typeof file.name === 'string' ? formatOf(file) : null;
    if (!format) {
      const err = error('typography', 'invalid_input');
      this.patch({ txStatus: { status: 'failed', action: 'upload', error: err } });
      return { ok: false, error: err };
    }
    const id = Array.from(crypto.getRandomValues(new Uint8Array(16)), (v) =>
      v.toString(16).padStart(2, '0'),
    ).join('') as FontId;
    const record = {
      account: k,
      id,
      displayName: file.name.slice(0, 160),
      internalFamily: 'st-lightboat-font-' + id,
      format,
      sizeBytes: file.size,
      createdAtMs: Date.now(),
      blob: file,
    };
    this.patch({ txStatus: { status: 'uploading', fileName: record.displayName } });
    let decoding = true;
    try {
      await this.decode(record.internalFamily, file);
      decoding = false;
      const db = await this.store.connection(k);
      if (!this.key()) return fail('typography', 'stale_expired');
      await db.add(record);
      if (!this.key()) return fail('typography', 'stale_expired');
      this.listing++;
      const data = summary(record);
      this.patch({
        fonts: [...this.state.fonts, data],
        txStatus: { status: 'succeeded', action: 'upload', fontId: id },
      });
      return { ok: true, data };
    } catch (e) {
      const code = decoding ? 'decode_failed' : txError(e);
      if (this.key())
        this.patch({ txStatus: { status: 'failed', action: 'upload', error: error('typography', code) } });
      return fail('typography', code);
    }
  }
  async remove(id: FontId): Promise<ActionResult> {
    const k = this.key();
    if (!k) return fail('typography', 'access_denied');
    if (this.busy()) return fail('typography', 'busy');
    if (!validId(id) || !this.state.fonts.some((f) => f.id === id)) {
      const err = error('typography', 'file_missing');
      this.patch({ txStatus: { status: 'failed', action: 'delete', error: err } });
      return { ok: false, error: err };
    }
    this.removing = id;
    this.editSeq++;
    this.layerSeq++;
    if (this.state.requestedFontId === id) this.seq++;
    this.patch({ txStatus: { status: 'deleting', fontId: id } });
    try {
      const db = await this.store.connection(k);
      if (!this.key()) return fail('typography', 'stale_expired');
      await db.remove(k, id);
      if (!this.key()) return fail('typography', 'stale_expired');
      this.listing++;
      const bound = localLayers(this.state.layers, true).some((item) => item.id === id);
      if (bound) this.retire();
      const active = this.state.appliedFontId === id;
      if (active) {
        this.seq++;
        this.drop();
      }
      const next = active ? null : this.state.appliedFontId;
      this.patch(
        {
          ...(bound ? { layers: defaultLayers(), layerEvidence: {} } : {}),
          ...(active ? { glyphEvidence: null } : {}),
          fonts: this.state.fonts.filter((f) => f.id !== id),
          txStatus: { status: 'succeeded', action: 'delete', fontId: id },
          ...(active || this.state.requestedFontId === id
            ? {
                appliedFontId: next,
                requestedFontId: next,
                registrationError: null,
                registrationStatus: next ? ('registered' as const) : ('unselected' as const),
              }
            : {}),
        },
        active || bound,
      );
      return done;
    } catch (e) {
      if (this.key())
        this.patch({
          txStatus: { status: 'failed', action: 'delete', error: error('typography', txError(e)) },
          ...(this.state.requestedFontId === id
            ? {
                requestedFontId: this.state.appliedFontId,
                registrationStatus: this.face ? ('registered' as const) : ('unselected' as const),
              }
            : {}),
        });
      return fail('typography', txError(e));
    } finally {
      this.removing = null;
    }
  }
  destroy() {
    this.dead = true;
    this.editSeq++;
    this.layerSeq++;
    this.retire();
    this.seq++;
    this.drop();
    this.store.destroy();
  }
}
