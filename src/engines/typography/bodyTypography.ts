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
export type Decode = (family: string, blob: Blob) => Promise<FaceHandle>;
export function browserDecoder(doc: Document): Decode {
  return async (family, blob) => {
    const bytes =
      typeof blob.arrayBuffer === 'function'
        ? await blob.arrayBuffer()
        : await new Response(blob).arrayBuffer();
    const face = await new FontFace(family, bytes).load();
    return { add: () => doc.fonts.add(face), remove: () => doc.fonts.delete(face) };
  };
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
  ) {
    const a = account();
    this.store = new FontStore(open, () => accountKey(account()));
    this.state = {
      account: a,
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
  private drop() {
    if (this.face) attempt(() => this.face?.remove(), undefined);
    this.face = null;
  }
  apply(p: LightBoatPreferences) {
    if (!p.typographyEnabled) {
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
      this.drop();
      this.face = face;
      this.patch({ appliedFontId: id, registrationStatus: 'registered', registrationError: null }, true);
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
    if (this.state.requestedFontId === id) this.seq++;
    this.patch({ txStatus: { status: 'deleting', fontId: id } });
    try {
      const db = await this.store.connection(k);
      if (!this.key()) return fail('typography', 'stale_expired');
      await db.remove(k, id);
      if (!this.key()) return fail('typography', 'stale_expired');
      this.listing++;
      const active = this.state.appliedFontId === id;
      if (active) {
        this.seq++;
        this.drop();
      }
      const next = active ? null : this.state.appliedFontId;
      this.patch(
        {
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
        active,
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
    this.seq++;
    this.drop();
    this.store.destroy();
  }
}
