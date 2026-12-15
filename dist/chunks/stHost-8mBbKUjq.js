import { c as ye, b as Se } from "./roots-sY3G9w5n.js";
import { a as S, L as x } from "./contract-Chm80AUm.js";
import { r as g, e as k, f as y, d as Ee, a as b, b as te } from "./results-Dtife7gz.js";
import { p as K, n as A } from "./nextPreferences-ukoG65SH.js";
const j = Object.freeze({
  schemaVersion: 1,
  persistedSafeMode: !1,
  fluidityEnabled: !1,
  typographyEnabled: !1,
  selectedFontId: null,
  fontSizePx: null,
  lineHeight: null
});
function se(s, e, t) {
  return typeof s == "number" && Number.isFinite(s) && s >= e && s <= t;
}
function xe(s) {
  return typeof s == "string" && /^[A-Za-z0-9_-]{1,96}$/.test(s);
}
function L(s) {
  try {
    const e = s();
    if (e === void 0)
      return {
        status: "known_writable",
        preferences: j,
        pageOnlyFallback: !1,
        lastSaveError: null
      };
    if (!g(e) || e.schemaVersion !== 1)
      return {
        status: "unknown_version_readonly",
        detectedVersion: g(e) && typeof e.schemaVersion == "number" ? e.schemaVersion : null,
        preferences: j
      };
    const t = e.fontSizePx, i = e.lineHeight, n = e.selectedFontId;
    return {
      status: "known_writable",
      pageOnlyFallback: !1,
      lastSaveError: null,
      preferences: {
        schemaVersion: 1,
        persistedSafeMode: e.persistedSafeMode === !0,
        fluidityEnabled: e.fluidityEnabled === !0,
        typographyEnabled: e.typographyEnabled === !0,
        selectedFontId: xe(n) ? n : null,
        fontSizePx: se(t, S.fontSizeMinPx, S.fontSizeMaxPx) ? t : null,
        lineHeight: se(i, S.lineHeightMin, S.lineHeightMax) ? i : null
      }
    };
  } catch {
    return {
      status: "unreadable_readonly",
      error: k("config", "config_unreadable"),
      preferences: j
    };
  }
}
function ie(s) {
  return s.slice(0, 320).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, S.messageSnippetMaxChars);
}
function N(s) {
  const e = s.extra;
  return g(e) && ("tool_invocations" in e || "tool_call_id" in e || "tool_calls" in e);
}
function Q(s, e = !1) {
  const t = s?.is_system === !0 || s?.is_hidden === !0, i = s?.extra, n = s?.swipes, r = s?.swipe_id, a = Array.isArray(n) ? typeof r == "number" && Number.isSafeInteger(r) && r >= 0 && r < n.length && n[r] === s?.mes : n === void 0 && (r === void 0 || r === 0);
  return { ordinary: !!s && (e ? s.is_system === !0 : s.is_system === !1 || s.is_system === void 0) && (s.is_hidden === void 0 || s.is_hidden === !1) && typeof s.is_user == "boolean" && typeof s.mes == "string" && !!s.mes.trim() && (i === void 0 || g(i) && i.type == null && !N(s)) && a, hidden: t };
}
function B(s, e) {
  const { ordinary: t, hidden: i } = Q(s[e]);
  if (i) return "hidden";
  if (!t) return "special";
  const n = s[e - 1], r = s[e + 1];
  return e > 0 && !(n && N(n)) && !(r && N(r)) ? "eligible" : "visible";
}
function D(s, e) {
  return B(s, e) === "eligible";
}
function ne(s, e) {
  const t = s[e], i = s[e - 1], n = s[e + 1], r = t?.extra;
  return e > 0 && t?.is_system === !0 && t.name !== "SillyTavern System" && !(g(r) && (r.swipeable === !1 || r.uses_system_ui === !0 || r.isSmallSys === !0)) && Q(t, !0).ordinary && !(i && N(i)) && !(n && N(n));
}
function I(s, e) {
  const t = s.session, i = e.session;
  return (s.account.status === "unknown" ? e.account.status === "unknown" : e.account.status !== "unknown" && s.account.accountKey === e.account.accountKey) && t.kind === i.kind && (t.kind === "none" || i.kind !== "none" && t.chatFile === i.chatFile && t.loadEpoch === i.loadEpoch && (t.kind === "single" ? i.kind === "single" && t.entityId === i.entityId : i.kind === "group" && t.groupId === i.groupId));
}
function C(s) {
  const e = g(s?.extra) ? s.extra : void 0, t = typeof s?.swipe_id == "number" ? s.swipe_id : 0;
  return [
    s,
    s?.mes,
    s?.name,
    s?.is_system,
    s?.is_hidden,
    s?.is_user,
    s?.swipe_id,
    s?.swipes,
    Array.isArray(s?.swipes) ? s.swipes[t] : void 0,
    Array.isArray(s?.swipe_info) ? s.swipe_info[t] : void 0,
    e,
    e?.type,
    e?.swipeable,
    e?.uses_system_ui,
    e?.isSmallSys,
    e?.tool_invocations,
    s && N(s),
    Q(s).ordinary
  ];
}
function $(s, e) {
  return s.length === e.length && s.every((t, i) => Object.is(t, e[i]));
}
const re = { mode: "manual_remind", keep: S.defaultKeepRecentN, threshold: 10 };
function z(s) {
  return typeof s == "number" && Number.isSafeInteger(s) && s >= 1 && s <= S.maxKeepRecentN;
}
function be(s, e) {
  return g(s) && z(s.keep) && z(s.threshold) && (s.mode === "manual_remind" || e && s.mode === "auto_step");
}
function ae(s, e) {
  return g(s) && Object.keys(s).length === 3 && be(s, e);
}
function oe(s) {
  return Array.isArray(s) && s.every((e) => g(e) && typeof e.id == "string") && new Set(s.map((e) => e.id)).size === s.length;
}
function Ie(s) {
  return !g(s) || s.version !== 1 || !oe(s.people) ? !1 : s.people.every(
    (e) => ae(e.defaults, !1) && oe(e.chats) && e.chats.every(
      (t) => (t.profile === null || ae(t.profile, !0)) && Array.isArray(t.pins) && t.pins.every(
        (i) => g(i) && typeof i.fingerprint == "string" && /^\d+:[01]:[a-f0-9]{32}$/.test(i.fingerprint) && typeof i.originalIndex == "number" && Number.isSafeInteger(i.originalIndex) && i.originalIndex > 0
      )
    )
  );
}
function P(s, e) {
  let t = e;
  for (let i = 0; i < s.length; i++) t = Math.imul(t ^ s.charCodeAt(i), 16777619);
  return (t >>> 0).toString(16).padStart(8, "0");
}
function ce(s) {
  const e = typeof s.mes == "string" ? s.mes : "", t = typeof s.name == "string" ? s.name : "";
  return e.length + ":" + (s.is_user ? "1" : "0") + ":" + P(t, 2166136261) + P(e.slice(0, 96), 7) + P(e.slice(-96), 13) + P(e, 31);
}
const G = /* @__PURE__ */ new WeakSet();
class Re {
  constructor(e, t, i, n, r) {
    this.host = e, this.channel = t, this.notify = i, this.run = n, this.occupied = r;
  }
  scope = null;
  target = "";
  source;
  data = { version: 1, people: [] };
  person = { id: "", defaults: re, chats: [] };
  chat = { id: "", profile: null, pins: [] };
  valid = !1;
  known = /* @__PURE__ */ new WeakSet();
  reply = null;
  timer;
  live = !0;
  busy = !1;
  stage = null;
  pinned = /* @__PURE__ */ new Set();
  revision = "";
  count = 0;
  before;
  get settings() {
    return this.chat.profile ?? this.person.defaults;
  }
  get protected() {
    return this.pinned;
  }
  get writable() {
    return this.valid && !!this.scope && !G.has(this.host.doc);
  }
  key(e) {
    if (e.session.kind !== "single" || e.account.status === "unknown") return "";
    const t = this.host.archiveActor(e.session.entityId);
    return JSON.stringify([e.account.accountKey, t, e.session.chatFile]);
  }
  currentStamp(e) {
    const t = this.host.archiveValue();
    return JSON.stringify([
      this.key(e),
      e.session.kind === "single" ? e.session.loadEpoch : null,
      t === void 0,
      t
    ]);
  }
  current(e) {
    try {
      return this.revision === this.currentStamp(e);
    } catch {
      return !1;
    }
  }
  sync(e) {
    const t = this.key(e), i = this.settings, n = !this.before, r = t !== this.target, a = !!this.chat.profile, o = !this.before || !I(this.before, e) || t !== this.target || this.before.messages !== e.messages;
    this.before = e, o && (this.cancel(), this.known = new WeakSet(e.messages.filter(g)), this.scope = t ? Symbol() : null, this.stage = null), this.target = t;
    const c = this.host.archiveValue();
    this.source = c;
    const h = Ie(c) ? c : null;
    this.valid = c === void 0 || !!h, this.data = h ?? { version: 1, people: [] };
    const l = W(e.account) ?? "";
    this.person = this.data.people.find((u) => u.id === l) ?? { id: l, defaults: re, chats: [] }, this.chat = this.person.chats.find((u) => u.id === t) ?? { id: t, profile: null, pins: [] };
    let p = "";
    try {
      p = this.currentStamp(e);
    } catch {
      this.valid = !1;
    }
    this.revision !== p && (this.cancel(), !o && t && (this.scope = Symbol()), this.settings.mode === "auto_step" && (this.known = new WeakSet(e.messages.filter(g)))), this.revision = p;
    const m = new Set(this.chat.pins.map((u) => u.fingerprint));
    this.pinned = /* @__PURE__ */ new Set();
    let f = this.settings.keep;
    this.count = 0;
    const d = new Set(this.chat.pins.map((u) => Number(u.fingerprint.split(":", 1)[0])));
    for (let u = e.messages.length - 1; u > 0; u--) {
      if (!D(e.messages, u)) continue;
      const v = e.messages[u];
      typeof v.mes == "string" && d.has(v.mes.length) && m.has(ce(v)) && this.pinned.add(u), f > 0 ? f-- : this.pinned.has(u) || this.count++;
    }
    return n || i.keep !== this.settings.keep || a !== !!this.chat.profile || i.mode !== this.settings.mode || r && (a || !!this.chat.profile || !!this.source);
  }
  state(e) {
    const t = this.scope && e.session.kind === "single" && this.before && I(this.before, e), i = t && this.valid ? this.count : 0;
    return {
      scope: t ? this.scope : null,
      defaults: { ...this.person.defaults },
      profile: { ...this.settings },
      hasOverride: !!this.chat.profile,
      pinCount: this.chat.pins.length,
      protectedCount: this.pinned.size,
      archivableCount: i,
      reminderCount: i >= this.settings.threshold ? i : 0,
      writable: !!t && this.writable && e.idle && this.channel.state.status === "idle",
      saving: G.has(this.host.doc),
      pending: !!this.reply || this.busy,
      autoFuse: this.channel.autoFuse,
      lastAutoStage: this.stage
    };
  }
  async update(e, t, i = this.person.defaults) {
    const n = this.host.view(), r = this.settings.mode === "auto_step" && t.profile?.mode !== "auto_step";
    if (!this.live || !e || this.scope !== e || !this.writable || !this.current(n) || !n.idle && !r || this.channel.state.status !== "idle" || this.busy)
      return y("context", "stale_expired");
    this.cancel();
    const a = {
      ...this.person,
      defaults: i,
      chats: [...this.person.chats.filter((c) => c.id !== t.id), t]
    }, o = {
      version: 1,
      people: [...this.data.people.filter((c) => c.id !== a.id), a]
    };
    G.add(this.host.doc);
    try {
      const c = this.host.saveArchive(this.source, o);
      return this.notify(!0), await c ? this.live && I(n, this.host.view()) ? Ee : y("context", "stale_expired") : (r && this.fuse("access_denied"), y("context", "access_denied"));
    } catch {
      return r && this.fuse("access_denied"), y("context", "access_denied");
    } finally {
      G.delete(this.host.doc), this.live && this.notify(!0);
    }
  }
  pin(e, t) {
    if (!D(t.messages, e)) return Promise.resolve(y("context", "invalid_input"));
    const i = ce(t.messages[e]), n = this.chat.pins.filter((r) => r.fingerprint !== i);
    return n.length === this.chat.pins.length && n.push({ fingerprint: i, originalIndex: e }), this.update(this.scope, { ...this.chat, pins: n });
  }
  clear(e) {
    return this.update(e, { ...this.chat, pins: [] });
  }
  defaults(e) {
    return !e || !z(e.keep) || !z(e.threshold) || "mode" in e ? Promise.resolve(y("context", "invalid_input")) : this.update(this.scope, this.chat, {
      mode: "manual_remind",
      keep: e.keep,
      threshold: e.threshold
    });
  }
  configure(e) {
    if (!e) return Promise.resolve(y("context", "invalid_input"));
    if (e.mode === "inherit") return this.update(e.scope, { ...this.chat, profile: null });
    const { mode: t, keep: i, threshold: n } = e;
    return !be(e, !0) || t === "auto_step" && (e.authorized !== !0 || this.channel.autoFuse || this.host.view().command.status !== "verified_native") ? Promise.resolve(y("context", "access_denied")) : this.update(e.scope, { ...this.chat, profile: { mode: t, keep: i, threshold: n } });
  }
  cancel() {
    clearTimeout(this.timer), this.timer = void 0, this.reply = null;
  }
  fuse(e) {
    this.cancel(), this.channel.autoFuse ??= e;
  }
  event(e, t, i) {
    if (e === "session" || e === "account" || e === "loaded" || e === "start" || t === "GENERATION_STOPPED") {
      this.cancel();
      return;
    }
    if (!this.scope || this.settings.mode !== "auto_step" || this.channel.autoFuse || !this.writable) return;
    const n = this.host.view();
    if (n.writerConflict || n.command.status !== "verified_native" || !this.current(n)) {
      this.fuse("ownership_conflict");
      return;
    }
    e === "messages" && t !== "MESSAGE_RECEIVED" && this.cancel();
    const r = n.messages.length - 1, a = n.messages[r];
    if (t === "MESSAGE_RECEIVED") {
      if (this.cancel(), !a || i?.[0] !== r || i[1] !== "normal" || a.is_user !== !1 || !D(n.messages, r) || this.known.has(a))
        return;
      if (this.known.add(a), !this.host.completedReply(r)) return this.fuse("user_cancelled");
      this.reply = {
        expires: Date.now() + 3e4,
        view: n,
        id: r,
        signature: n.messages.map(C),
        token: this.scope,
        received: !0
      };
      const o = this.reply;
      this.timer = setTimeout(() => {
        this.reply === o && (this.cancel(), this.live && this.notify());
      }, 3e4);
      return;
    }
    if (this.reply)
      if (t === "CHARACTER_MESSAGE_RENDERED" && this.reply.id === i?.[0] && i[1] === "normal") {
        if (!this.host.completedReply(r)) return this.fuse("user_cancelled");
        this.reply.received = !1, n.streaming || this.queue(this.reply);
      } else e === "end" && !this.reply.received && this.queue(this.reply);
  }
  queue(e) {
    clearTimeout(this.timer), this.timer = setTimeout(() => {
      this.acquire(e);
    }, 800);
  }
  async acquire(e) {
    try {
      if (!navigator.locks) return await this.step(e);
      await navigator.locks.request(
        "st_lightboat_archive:v1",
        { mode: "exclusive", ifAvailable: !0 },
        async (t) => {
          if (!(!this.live || this.reply !== e)) {
            if (!t) {
              this.fuse("busy"), this.notify();
              return;
            }
            await this.step(e);
          }
        }
      );
    } catch {
      this.live && this.reply === e && (this.fuse("busy"), this.notify());
    }
  }
  async step(e) {
    if (!(!this.live || this.reply !== e)) {
      this.cancel();
      try {
        const t = this.host.view(), i = t.messages[e.id];
        if (Date.now() >= e.expires || this.scope !== e.token || !I(e.view, t) || e.view.messages !== t.messages || t.messages.length !== e.id + 1 || !i || !e.signature.every((r, a) => $(r, C(t.messages[a]))) || this.channel.autoFuse || this.settings.mode !== "auto_step" || this.occupied()) return;
        if (!this.host.completedReply(e.id) || !this.current(t) || !t.idle || t.command.status !== "verified_native" || !this.writable || this.channel.state.status !== "idle")
          return this.fuse(
            t.writerConflict || t.command.status !== "verified_native" ? "ownership_conflict" : "busy"
          );
        if (!this.count) return;
        this.busy = !0;
        const n = await this.run();
        this.live && this.scope === e.token && (this.stage = n.ok ? n.data.stage : "not_invoked"), (!n.ok || n.data.stage !== "submitted") && this.fuse(
          n.ok ? n.data.stage === "outcome_unknown" ? "dispatched_outcome_unknown" : "unknown_error" : n.error.code
        );
      } catch {
        this.fuse("unknown_error");
      } finally {
        this.busy = !1, this.live && this.notify();
      }
    }
  }
  destroy() {
    this.live = !1, this.cancel(), this.before = void 0;
  }
}
function M(s) {
  switch (s.command.status) {
    case "unavailable":
      return "command_unavailable";
    case "unverified":
      return "command_unverified";
    case "ownership_conflict":
      return "command_ownership_conflict";
    case "verified_native":
      return "busy";
  }
}
function H(s, e, t, i = /* @__PURE__ */ new Set()) {
  const n = /* @__PURE__ */ new Set(), r = [];
  let a = null;
  if (s.session.kind === "single" && e !== null) {
    const o = [];
    for (let l = 1; l < s.messages.length; l++) D(s.messages, l) && o.push(l);
    const c = Math.max(0, o.length - e);
    for (const l of o.slice(0, c))
      i.has(l) || (n.add(l), !t.has(l) && (!r.length || r.at(-1) === l - 1) && r.push(l));
    const h = [...t].filter((l) => n.has(l)).length;
    a = {
      eligibleCountM: o.length,
      keepRecentN: e,
      olderTotalCount: n.size,
      excludedCount: h,
      firstSegmentCountC: r.length,
      unshownOlderCount: n.size - h - r.length,
      indexZeroPresent: s.messages.length > 0
    };
  }
  return { older: n, first: r, stats: a };
}
const _e = /* @__PURE__ */ new WeakSet();
function Ae(s, e) {
  return _e.delete(s) && s.host === e;
}
let T = 0;
const F = (s) => ({ stage: "not_invoked", executorInvoked: !1, error: k("context", s) }), V = (s) => ({ ok: !0, data: s });
class We {
  constructor(e, t, i, n) {
    this.host = e, this.channel = t, this.owner = i, this.publish = n, this.archive = new Re(
      e,
      t,
      (r) => {
        this.live && ((r || !this.fresh(this.host.view())) && this.invalidate(), this.publish());
      },
      () => this.autoStep(),
      () => !!this.intent || this.automatic
    ), this.invalidate();
  }
  archive;
  restore = { status: "idle" };
  stamps = [];
  automatic = !1;
  intent = null;
  excluded = /* @__PURE__ */ new Set();
  last = null;
  live = !0;
  operation = 0;
  snapshot;
  classes = [];
  fresh(e) {
    return !this.archive.current(e) || !I(this.snapshot, e) || e.session.kind !== "none" && this.snapshot.messages !== e.messages || this.classes.length !== e.messages.length ? !1 : this.intent ? this.current(this.intent, e) : this.classes.every((t, i) => t === B(e.messages, i)) && (!this.stamps.length || this.stamps.every((t, i) => $(t, C(e.messages[i]))));
  }
  downgrade(e) {
    if (this.restore.status === "ready" && (!e.idle || e.unhide.status !== "verified_native")) {
      const { confirmationToken: i, ...n } = this.restore;
      return this.restore = {
        ...n,
        status: "readonly",
        previewRevision: ++T,
        error: k("context", M({ ...e, command: e.unhide }))
      }, !0;
    }
    const t = this.preview;
    return t.status !== "ready_single" && t.status !== "ready_batch" || e.command.status === "verified_native" && e.idle && this.archive.writable ? !1 : (this.preview = {
      status: "readonly_preview",
      mode: t.mode,
      previewRevision: ++T,
      stats: t.stats,
      items: t.mode === "batch" ? t.items : [t.item],
      targetRange: t.targetRange,
      error: k("context", M(e))
    }, !0);
  }
  data;
  raw = String(S.defaultKeepRecentN);
  n = S.defaultKeepRecentN;
  preview = { status: "idle" };
  get awaitingResume() {
    return this.snapshot.streaming;
  }
  get stats() {
    return this.data.stats;
  }
  get submission() {
    const e = this.channel.state;
    return e.status === "idle" ? { status: "idle", lastOutcome: this.last } : e;
  }
  invalidate(e = !1) {
    e || this.operation++;
    const t = this.host.view();
    this.intent = null, this.last = null, this.excluded.clear(), this.archive.sync(t) && (this.n = this.archive.settings.keep, this.raw = String(this.n)), this.restore = { status: "idle" }, this.stamps = this.archive.protected.size || this.archive.state(t).pinCount ? t.messages.map(C) : [], this.snapshot = t, this.classes = Array.from(t.messages, (i, n) => B(t.messages, n)), this.data = H(t, this.n, this.excluded, this.archive.protected), this.preview = t.session.kind === "none" ? { status: "no_chat" } : t.session.kind === "group" ? { status: "group_readonly" } : this.n ? "previewRevision" in this.preview ? { status: "expired", expiredRevision: this.preview.previewRevision, reason: "stale_expired" } : { status: "idle" } : { status: "invalid_n", reason: "invalid_input" };
  }
  input(e) {
    if (e === this.raw) return;
    this.archive.cancel(), this.raw = e;
    const t = Number(e);
    this.n = /^\d+$/.test(e) && Number.isSafeInteger(t) && t >= 1 && t <= S.maxKeepRecentN ? t : null, this.invalidate(), this.publish();
  }
  blocked(e, t = this.host.view()) {
    return t.session.kind === "group" ? "group_readonly" : this.archive.protected.has(e) ? "pinned" : this.n ? D(t.messages, e) ? this.data.older.has(e) ? this.excluded.has(e) ? "excluded_in_batch" : this.channel.state.status !== "idle" ? "submission_busy" : t.command.status === "unverified" ? "command_unverified" : t.command.status === "unavailable" ? "command_unavailable" : t.command.status === "ownership_conflict" ? "command_ownership_conflict" : t.idle && this.archive.writable ? null : "host_not_idle" : "in_keep_set" : "ineligible" : "invalid_n";
  }
  open(e) {
    if (!this.live || this.channel.state.status !== "idle") return y("context", "busy");
    const t = this.host.view(), i = t.session;
    this.automatic || this.archive.cancel(), (!this.fresh(t) || this.restore.status !== "idle") && this.invalidate(), this.data = H(t, this.n, this.excluded, this.archive.protected);
    const { first: n, older: r, stats: a } = this.data, o = e !== void 0;
    if (i.kind !== "single" || !this.n || !a || o && (!r.has(e) || this.excluded.has(e))) {
      const f = o ? this.blocked(e, t) : null;
      return this.intent && !this.current(this.intent, t) && this.invalidate(), this.publish(), y(
        "context",
        f === "in_keep_set" || f === "excluded_in_batch" ? f : "invalid_input"
      );
    }
    this.operation++, this.intent = null;
    const c = o ? [e] : n;
    if (!c.length)
      return this.preview = {
        status: "no_candidates",
        previewRevision: ++T,
        stats: a,
        reason: "no_candidates"
      }, this.publish(), y("context", "invalid_input");
    const h = ++T, l = c.map((f) => {
      const d = t.messages[f];
      return {
        originalIndex: f,
        authorName: typeof d.name == "string" ? ie(d.name) : "",
        snippet: ie(String(d.mes))
      };
    }), p = { start: c[0], end: c.at(-1) }, m = new Set(t.messages).size === t.messages.length;
    if (t.command.status !== "verified_native" || !t.idle || !m || !this.archive.writable) {
      const f = m ? M(t) : "ownership_conflict";
      this.preview = {
        status: "readonly_preview",
        mode: o ? "single" : "batch",
        stats: a,
        previewRevision: h,
        items: l,
        targetRange: p,
        error: k("context", f)
      };
    } else {
      const f = {
        stats: a,
        previewRevision: h,
        confirmationToken: Symbol(),
        sessionSummary: {
          kind: "single",
          entityLabel: i.entityId,
          chatFile: i.chatFile,
          loadEpoch: i.loadEpoch
        },
        disclaimerText: x.hideConfirmDisclaimer
      };
      this.preview = o ? {
        ...f,
        status: "ready_single",
        mode: "single",
        targetIndex: e,
        targetRange: p,
        targetCount: 1,
        item: l[0]
      } : {
        ...f,
        status: "ready_batch",
        mode: "batch",
        targetRange: p,
        targetCount: l.length,
        items: l,
        excludedOriginalIndices: [...this.excluded]
      };
    }
    return this.intent = {
      view: t,
      indices: c,
      stamps: t.messages.map(C),
      n: this.n,
      excluded: new Set(this.excluded)
    }, this.last = null, this.automatic || this.publish(), { ok: !0, data: h };
  }
  current(e, t) {
    return this.archive.current(t) && I(e.view, t) && e.view.messages === t.messages && e.n === (this.n ?? 0) && e.excluded.size === this.excluded.size && [...this.excluded].every((i) => e.excluded.has(i)) && e.stamps.length === t.messages.length && e.stamps.every((i, n) => $(i, C(t.messages[n])));
  }
  exclude(e, t) {
    const i = this.preview;
    if (!this.intent || !("previewRevision" in i) || i.previewRevision !== e || !("mode" in i) || i.mode !== "batch" || !this.data.older.has(t) || this.channel.state.status !== "idle")
      return y("context", "stale_expired");
    if (!this.current(this.intent, this.host.view()))
      return this.invalidate(), this.publish(), y("context", "stale_expired");
    if (this.excluded.has(t)) this.excluded.delete(t);
    else if (this.intent.indices.includes(t)) this.excluded.add(t);
    else return y("context", "invalid_input");
    return this.intent = null, this.open();
  }
  cancel(e) {
    "previewRevision" in this.preview && this.preview.previewRevision === e && (this.invalidate(), this.publish());
  }
  async autoStep() {
    if (this.intent || this.automatic || !this.live) return y("context", "busy");
    this.automatic = !0;
    try {
      this.invalidate(), this.n = this.archive.settings.keep, this.raw = String(this.n);
      const e = this.open(), t = this.preview;
      return !e.ok || t.status !== "ready_batch" ? y("context", "access_denied") : await this.submit({
        confirmationToken: t.confirmationToken,
        previewRevision: t.previewRevision
      });
    } finally {
      this.automatic = !1;
    }
  }
  openRestore(e) {
    if (!this.live || this.channel.state.status !== "idle") return y("context", "busy");
    this.archive.cancel(), this.invalidate();
    const t = this.host.view(), i = t.session;
    if (i.kind !== "single") return y("context", "access_denied");
    const n = [];
    for (let o = 1; o < t.messages.length; o++)
      if ((e === void 0 || e === o) && ne(t.messages, o)) n.push(o);
      else if (n.length) break;
    if (!n.length)
      return this.publish(), y("context", "invalid_input");
    const r = ++T, a = {
      previewRevision: r,
      mode: e === void 0 ? "batch" : "single",
      targetRange: { start: n[0], end: n.at(-1) },
      targetCount: n.length,
      chatFile: i.chatFile,
      loadEpoch: i.loadEpoch
    };
    return this.restore = t.idle && t.unhide.status === "verified_native" && new Set(t.messages).size === t.messages.length ? { ...a, status: "ready", confirmationToken: Symbol() } : { ...a, status: "readonly", error: k("context", M({ ...t, command: t.unhide })) }, this.intent = { view: t, indices: n, stamps: t.messages.map(C), n: this.n ?? 0, excluded: /* @__PURE__ */ new Set() }, this.publish(), { ok: !0, data: r };
  }
  async submit(e, t = "hide") {
    if (!e || typeof e != "object") return y("context", "invalid_input");
    const i = Reflect.ownKeys(e).some(
      (d) => d !== "confirmationToken" && d !== "previewRevision"
    ), n = e.confirmationToken, r = e.previewRevision, a = t === "hide" ? this.preview : this.restore, o = this.intent;
    if (!this.live || !o || a.status !== "ready_single" && a.status !== "ready_batch" && a.status !== "ready" || n !== a.confirmationToken || r !== a.previewRevision)
      return V(F("confirmation_consumed"));
    if (i)
      return this.invalidate(), this.publish(), y("context", "invalid_input");
    const c = this.channel.claim(this.owner);
    if (!c) return V(F("busy"));
    this.intent = null, t === "hide" && (this.preview = { status: "expired", expiredRevision: r, reason: "confirmation_consumed" }), this.restore = { status: "idle" }, this.last = null;
    const { start: h, end: l } = a.targetRange;
    let p = F("stale_expired"), m = !1, f = this.operation;
    try {
      const d = this.host.view(), u = H(d, this.n, this.excluded, this.archive.protected), v = a.status === "ready" ? o.indices.every((w, _) => w === h + _ && ne(d.messages, w)) : this.archive.writable && (a.mode === "batch" ? u.first.length === a.targetCount && u.first.every((w, _) => w === h + _) : u.older.has(h) && !this.excluded.has(h) && h === l && h === a.targetIndex);
      if ((t === "hide" ? d.command : d.unhide).status !== "verified_native")
        p = F("command_ownership_conflict");
      else if (this.live && d.idle && this.current(o, d) && v && a.targetCount === l - h + 1) {
        const w = Object.freeze({
          command: t,
          host: this.host,
          view: d,
          id: c,
          start: h,
          end: l,
          validAtDispatch: (R) => this.live && R.idle && (t === "unhide" || this.archive.writable) && this.current(o, R)
        });
        _e.add(w);
        const _ = this.host.dispatch(w);
        if (_.invoked) {
          m = !0;
          const R = a.mode === "single" ? { mode: a.mode, targetRange: a.targetRange, targetCount: 1 } : { mode: a.mode, targetRange: a.targetRange, targetCount: a.targetCount };
          this.channel.sent(c, R), f = this.operation;
          const E = await _.result;
          E === "submitted" ? p = {
            stage: E,
            executorInvoked: !0,
            ...R,
            message: t === "hide" ? "已提交原生 /hide，保存状态以宿主为准" : "已提交原生 /unhide，保存状态以宿主为准"
          } : E === "parse_rejected" || E === "aborted" || E === "thrown" ? p = {
            stage: E,
            executorInvoked: !0,
            error: k(
              "context",
              E === "parse_rejected" ? "parse_rejected" : E === "aborted" ? "user_cancelled" : "unknown_error"
            )
          } : p = {
            stage: "outcome_unknown",
            executorInvoked: !0,
            error: k("context", "dispatched_outcome_unknown"),
            message: "结果未知，请核对当前聊天"
          };
        }
      }
    } catch {
      m && (p = {
        stage: "outcome_unknown",
        executorInvoked: !0,
        error: k("context", "dispatched_outcome_unknown"),
        message: "结果未知，请核对当前聊天"
      });
    } finally {
      this.channel.finish(c, p);
    }
    if (this.live && f === this.operation && I(o.view, this.host.view())) {
      const d = this.host.view();
      a.status !== "ready" && !m && d.command.status !== "verified_native" && this.current(o, d) ? (this.preview = {
        status: "readonly_preview",
        mode: a.mode,
        previewRevision: ++T,
        stats: a.stats,
        items: a.mode === "batch" ? a.items : [a.item],
        targetRange: a.targetRange,
        error: k("context", "command_ownership_conflict")
      }, this.intent = o) : this.invalidate(), p.stage !== "outcome_unknown" && (this.last = p), this.publish();
    }
    return V(p);
  }
  destroy() {
    this.archive.destroy(), this.live = !1, this.intent = null, this.excluded.clear();
  }
}
function Ce() {
  return {
    getContext: () => {
      const s = globalThis.SillyTavern;
      if (!s) throw Error("host_unavailable");
      return s.getContext();
    }
  };
}
function Ke(s, e = Ce().getContext) {
  return {
    getContext: e,
    account: () => ({
      accountsEnabled: s.users.accountsEnabled,
      currentUser: s.users.currentUser
    }),
    generating: () => s.script.isGenerating(),
    activity: () => {
      const t = s.evidence(), i = e().swipe?.state();
      return {
        ...t,
        generating: s.script.isGenerating(),
        swiping: i == null || s.swipeNone == null || i !== s.swipeNone
      };
    },
    ...s.native ? { native: { ...s.native } } : {},
    ...s.isParserError ? { isParserError: s.isParserError } : {}
  };
}
function je(s, e, t) {
  if (!e || !t) return {};
  const i = he(s, e, t, "hide"), n = he(s, e, t, "unhide");
  return {
    ...i,
    ...n.native ? { nativeUnhide: n.native } : {},
    ...n.nativeConflict ? { unhideConflict: !0 } : {}
  };
}
function he(s, e, t, i) {
  const n = s.executeSlashCommandsWithOptions, r = s.SlashCommandParser, a = r?.commands, o = e.parser, c = a?.[i];
  return typeof n != "function" || !r || !a || !g(c) ? {} : n !== e.executeSlashCommandsWithOptions || r !== t.SlashCommandParser || typeof t.SlashCommandParser != "function" || !g(o) || o.commands !== a || !Object.hasOwn(a, i) || c.name !== i || typeof c.callback != "function" || c.isExtension !== !1 || c.isThirdParty !== !1 ? { nativeConflict: !0 } : {
    native: Object.freeze({
      verified1191: !0,
      execute: n,
      parser: r,
      registry: a,
      command: c,
      callback: c.callback,
      consistent: () => e.executeSlashCommandsWithOptions === n && t.SlashCommandParser === r && e.parser === o && o.commands === a
    })
  };
}
function q(s) {
  const e = ye(s), t = e?.querySelector(":scope > .mes > input.del_checkbox");
  if (t && !t.hidden && (s.defaultView?.getComputedStyle(t).display ?? t.style.display) !== "none")
    return !0;
  const i = Se(s, "dialogue_del_mes");
  return i && (s.defaultView?.getComputedStyle(i).display ?? i.style.display) !== "none" ? !0 : !!(s.body?.matches(".delete_mode,.delete-mode") || e?.matches(".delete_mode,.delete-mode") || e?.querySelector(
    ':scope > .mes > input.del_checkbox:checked,:scope > .mes > input.del_checkbox[style*="grid"]'
  ));
}
const le = /* @__PURE__ */ new WeakSet(), ue = /* @__PURE__ */ new WeakMap(), de = /* @__PURE__ */ new WeakSet(), fe = /* @__PURE__ */ new WeakMap();
function we(s) {
  try {
    const e = s.account?.();
    if (e?.accountsEnabled === !1)
      return { status: "single_user_verified", accountKey: "single" };
    if (e?.accountsEnabled === !0) {
      const t = e.currentUser?.handle;
      return typeof t == "string" && t.trim() && t !== "default-user" ? { status: "multi_user_verified", accountKey: "multi:" + t } : {
        status: "unknown",
        reason: t === "default-user" ? "unverified_default_fallback" : "multi_user_load_failed"
      };
    }
  } catch {
    return { status: "unknown", reason: "host_unavailable" };
  }
  return { status: "unknown", reason: "host_unavailable" };
}
function W(s) {
  return s.status === "unknown" ? null : s.accountKey;
}
const pe = /* @__PURE__ */ new WeakMap();
class X {
  autoFuse = null;
  static serial = 0;
  listeners = /* @__PURE__ */ new Set();
  value = { status: "idle", lastOutcome: null };
  get state() {
    return this.value;
  }
  listen(e) {
    return this.listeners.add(e), () => this.listeners.delete(e);
  }
  notify() {
    for (const e of [...this.listeners]) b(e, void 0);
  }
  claim(e) {
    if (this.value.status !== "idle") return null;
    const t = String(++X.serial);
    return this.value = { status: "prechecking", ownerInstanceGeneration: e, submissionId: t }, t;
  }
  sent(e, t) {
    this.value.status === "prechecking" && this.value.submissionId === e && (this.value = {
      ...this.value,
      status: "in_flight",
      ...t
    }, this.notify());
  }
  finish(e, t) {
    const i = this.value;
    i.status === "idle" || i.status === "locked_unknown" || i.submissionId !== e || (this.value = t.stage === "outcome_unknown" ? {
      status: "locked_unknown",
      submissionId: e,
      ownerInstanceGeneration: i.ownerInstanceGeneration,
      lastOutcome: t
    } : { status: "idle", lastOutcome: null }, this.notify());
  }
}
function Te(s) {
  let e = pe.get(s);
  return e || (e = new X(), pe.set(s, e)), e;
}
const ge = /* @__PURE__ */ new WeakMap();
function ke(s) {
  let e = ge.get(s);
  return e || (e = Symbol(), ge.set(s, e)), e;
}
const J = /* @__PURE__ */ new WeakMap();
function ee(s) {
  let e = J.get(s);
  return e || (e = { epoch: 1, phase: "initial", target: null, interrupted: [] }, J.set(s, e)), e;
}
function Z(s, e, t) {
  const i = W(e), n = s.characterId;
  if (!i || s.groupId != null || !s.chatId || typeof s.chatId != "string" || typeof n != "number" && typeof n != "string" || !String(n))
    return null;
  const r = t.currentCharacter, a = r && b(() => r(String(n)), void 0);
  return r && (!g(a) || a.chat !== s.chatId) ? null : {
    account: i,
    character: String(n),
    file: s.chatId,
    actor: g(a) ? ke(a) : null
  };
}
function O(s, e) {
  return !!s && !!e && s.account === e.account && s.character === e.character && s.file === e.file && s.actor === e.actor;
}
function me(s) {
  return s.phase === "pending" || s.phase === "ambiguous";
}
function Oe(s) {
  const e = J.get(s);
  return !!e && e.phase !== "initial" && e.phase !== "ready";
}
const Y = /* @__PURE__ */ new WeakMap(), ve = /* @__PURE__ */ new WeakSet();
function Ne(s, e, t, i) {
  const n = ee(s), r = /* @__PURE__ */ new Set(), a = (f) => {
    for (const d of [...r]) r.has(d) && b(() => d.notify(f), void 0);
  }, o = () => {
    const f = r.values().next().value;
    if (!f) return null;
    const d = f.bindings, u = b(d.getContext, {});
    return { ctx: u, target: Z(u, we(d), d) };
  };
  function c(f) {
    return (d) => {
      if (!g(d) || ve.has(d) || (ve.add(d), !r.size || f !== n.epoch || !me(n))) return;
      const u = o();
      if (!u || !O(n.target, u.target)) {
        n.phase = "blocked";
        return;
      }
      const { ctx: v, target: w } = u, _ = d.detail;
      !g(_) || _.id == null || String(_.id) !== String(v.characterId) || !g(_.character) || _.character.chat !== v.chatId || !Array.isArray(v.chat) || v.eventSource !== e || w?.actor != null && ke(_.character) !== w.actor || (n.phase = n.phase === "ambiguous" ? "blocked" : "ready", n.interrupted && (n.interrupted = n.interrupted.filter((R) => !O(R, w))), a("loaded"));
    };
  }
  let h = c(n.epoch);
  const l = (f) => {
    const d = o();
    if (!d) return;
    const { target: u, ctx: v } = d, w = me(n);
    w && n.target && n.interrupted && !n.interrupted.some((_) => O(_, n.target)) && (n.interrupted.length >= 32 ? n.interrupted = null : n.interrupted.push(n.target)), n.epoch++, n.target = u, !n.interrupted || !i || !u || f !== u.file || v.eventSource !== e ? n.phase = "blocked" : n.phase = w || n.interrupted.some((_) => O(_, u)) ? "ambiguous" : "pending", i && e.removeListener(i, h), h = c(n.epoch), i && e.on(i, h), a("session");
  }, p = () => {
    e.removeListener(t, l), i && e.removeListener(i, h);
  };
  typeof e.makeFirst == "function" ? e.makeFirst(t, l) : e.on(t, l), i && e.on(i, h);
  const m = { source: e, observers: r, detach: p };
  return Y.set(s, m), m;
}
function De(s, e, t, i, n) {
  const r = Y.get(s) ?? Ne(s, e, t, i);
  return r.source !== e && (ee(s).phase = "blocked"), r.observers.add(n), () => {
    !r.observers.delete(n) || r.observers.size || (Y.delete(s), r.detach());
  };
}
const U = /* @__PURE__ */ new WeakMap(), Pe = [
  "GENERATION_STARTED",
  "STREAM_TOKEN_RECEIVED",
  "CHAT_COMPLETION_PROMPT_READY",
  "GENERATE_BEFORE_COMBINE_PROMPTS",
  "GENERATE_AFTER_COMBINE_PROMPTS",
  "GENERATION_ENDED",
  "GENERATION_STOPPED"
];
class Le {
  constructor(e, t) {
    this.bindings = e, this.doc = t, this.gate = ee(t);
  }
  gate;
  deferred = !1;
  baseline;
  restoration;
  starting = !1;
  sawGeneration = !1;
  context() {
    return b(() => this.bindings.getContext(), {});
  }
  account() {
    return we(this.bindings);
  }
  get chatElement() {
    return b(() => this.bindings.chatElement?.(), void 0);
  }
  /** 1.19.1 onErrorStreaming 也广播 RECEIVED/RENDERED，必须核对本轮处理器。 */
  completedReply(e) {
    return b(() => {
      const t = this.bindings.processor?.();
      if (t == null) return !0;
      if (!g(t) || t.messageId !== e || t.type !== "normal" || t.isStopped !== !1 || t.isFinished !== !0)
        return !1;
      const i = t.abortController, n = g(i) ? i.signal : null;
      return g(n) && n.aborted === !1;
    }, !1);
  }
  get processor() {
    return b(() => this.bindings.processor?.(), void 0);
  }
  get more() {
    return this.bindings.more;
  }
  get loadEpoch() {
    return this.gate.epoch;
  }
  generating() {
    return this.deferred || b(() => this.bindings.generating?.() ?? this.bindings.activity?.().generating ?? !0, !0);
  }
  sessionGuard() {
    const { groupId: e, characterId: t, chatId: i } = this.context(), n = this.loadEpoch;
    return () => {
      const r = this.context();
      return this.loadEpoch === n && r.characterId === t && r.groupId === e && !!i && r.chatId === i && Array.isArray(r.chat) && (e != null || this.gate.phase === "initial" || this.gate.phase === "ready");
    };
  }
  loaded() {
    const e = this.context();
    if (!e.chatId || !Array.isArray(e.chat)) return !1;
    if (e.groupId != null && String(e.groupId)) return !0;
    const t = b(() => this.bindings.activity?.(), void 0);
    return (this.gate.phase === "initial" || this.gate.phase === "ready" && O(this.gate.target, Z(e, this.account(), this.bindings))) && t?.loaded === !0 && !t.switching;
  }
  canSplitText() {
    const e = b(() => this.bindings.activity?.(), void 0);
    return !this.deferred && e?.generating === !1 && e.swiping === !1 && e.switching === !1 && e.editing === !1 && this.loaded() && !q(this.doc);
  }
  canPrepend() {
    const e = b(() => this.bindings.activity?.(), void 0);
    return this.loaded() && !!e && !e.swiping && !e.editing && !e.generating && !this.deferred && !q(this.doc);
  }
  // 与 v1/v2 分键。按账户分隔；保存未决时不承认临时授权。
  archiveActor(e) {
    const t = b(() => this.bindings.currentCharacter?.(e), null);
    return g(t) && typeof t.avatar == "string" ? "avatar:" + t.avatar : "id:" + e;
  }
  archiveValue() {
    return b(() => this.bindings.getContext().extensionSettings?.st_lightboat_archive_v1, null);
  }
  async saveArchive(e, t) {
    const i = this.context(), n = i.extensionSettings, r = "st_lightboat_archive_v1";
    if (!n || !i.saveSettingsDebounced || !W(this.account()) || n[r] !== e || this.settings().status !== "known_writable")
      return !1;
    try {
      if (n[r] = t, n[r] !== t || await i.saveSettingsDebounced() === !1 || n[r] !== t)
        throw Error();
      return !0;
    } catch {
      return n[r] === t && (e === void 0 ? delete n[r] : n[r] = e), !1;
    }
  }
  nextSettings() {
    return b(() => {
      const e = this.bindings.getContext().extensionSettings;
      return e ? K(e[A]) : null;
    }, null);
  }
  async saveNext(e) {
    const t = this.context(), i = t.extensionSettings;
    if (!i || !t.saveSettingsDebounced || !W(this.account())) return !1;
    const n = K(e);
    if (!n) return !1;
    try {
      const r = i[A], a = this.settings();
      if (!K(r) || a.status !== "known_writable" || a.preferences.persistedSafeMode)
        return !1;
      i[A] = n;
      try {
        if (await t.saveSettingsDebounced() === !1) throw Error();
        return i[A] === n;
      } catch {
        let o = r;
        for (; o && typeof o == "object" && U.has(o); ) o = U.get(o);
        return U.set(n, o), i[A] === n && (o === void 0 ? delete i[A] : i[A] = o), !1;
      }
    } catch {
      return !1;
    }
  }
  settings() {
    return L(() => {
      const e = this.bindings.getContext().extensionSettings;
      if (!e) throw Error();
      return e[x.settingsKey];
    });
  }
  save(e) {
    const t = this.context(), i = t.extensionSettings;
    try {
      if (!i || typeof t.saveSettingsDebounced != "function" || L(() => i[x.settingsKey]).status !== "known_writable")
        return !1;
      const n = L(() => e);
      if (n.status !== "known_writable") return !1;
      const r = i[x.settingsKey], a = { ...n.preferences }, o = () => (i[x.settingsKey] === a && (r === void 0 ? delete i[x.settingsKey] : i[x.settingsKey] = r), !1);
      i[x.settingsKey] = a;
      try {
        const c = t.saveSettingsDebounced();
        return c === !1 ? o() : c === void 0 ? !0 : Promise.resolve(c).then((h) => h === !1 ? o() : !0, o);
      } catch {
        return o();
      }
    } catch {
      return !1;
    }
  }
  truncation() {
    const e = this.context().powerUserSettings?.chat_truncation;
    return e === 0 ? { status: "unlimited_zero" } : typeof e == "number" && Number.isSafeInteger(e) && e > 0 ? { status: "paginated", count: e } : { status: "unavailable" };
  }
  inspect(e, t = "hide") {
    const i = t === "hide" ? de : le, n = () => (i.add(this.doc), { status: "ownership_conflict", error: k("context", "command_ownership_conflict") });
    if (i.has(this.doc)) return n();
    try {
      const r = t === "hide" ? this.baseline : this.restoration, a = e.SlashCommandParser, o = a?.commands, c = o?.[t];
      return r ? r.verified1191 !== !0 || e.executeSlashCommandsWithOptions !== r.execute || a !== r.parser || o !== r.registry || !Object.hasOwn(o, t) || !g(c) || c !== r.command || c.callback !== r.callback || typeof c.callback != "function" || c.name !== t || c.isExtension !== !1 || c.isThirdParty !== !1 || r.consistent && !r.consistent() ? n() : { status: "verified_native" } : !g(c) || typeof c.callback != "function" || typeof e.executeSlashCommandsWithOptions != "function" ? { status: "unavailable", error: k("context", "command_unavailable") } : { status: "unverified", reason: "missing_baseline" };
    } catch {
      return n();
    }
  }
  start() {
    this.bindings.unhideConflict && le.add(this.doc), this.bindings.nativeUnhide && (this.restoration = ue.get(this.doc) ?? Object.freeze({ ...this.bindings.nativeUnhide }), this.inspect(this.context(), "unhide").status === "verified_native" && this.restoration.consistent && ue.set(this.doc, this.restoration)), this.bindings.nativeConflict && de.add(this.doc), this.bindings.native ? (this.baseline = fe.get(this.doc) ?? Object.freeze({ ...this.bindings.native }), this.inspect(this.context()).status === "verified_native" && this.baseline.consistent && fe.set(this.doc, this.baseline)) : this.inspect(this.context());
  }
  /** 只允许稳定态复核解除缺失结束事件的退让，不在 START 回调栈内猜测完成。 */
  reconcileGeneration() {
    if (!this.deferred || this.starting || this.context().groupId == null && Oe(this.doc))
      return !1;
    const e = b(() => this.bindings.activity?.(), void 0);
    return !e || e.generating !== !1 || e.switching !== !1 || e.swiping !== !1 || !this.sawGeneration && this.bindings.offline && !b(this.bindings.offline, !1) ? !1 : (this.deferred = !1, !0);
  }
  view() {
    const e = this.context(), t = this.account(), i = e.chatId, n = this.gate.epoch, r = b(() => this.bindings.activity?.(), void 0);
    this.deferred && r?.generating === !0 && (this.sawGeneration = !0);
    const a = this.deferred || r?.generating === !0;
    let o = { kind: "none" };
    i && Array.isArray(e.chat) && (e.groupId != null && String(e.groupId) ? o = { kind: "group", groupId: String(e.groupId), chatFile: i, loadEpoch: n } : e.characterId != null && String(e.characterId) && (o = { kind: "single", entityId: String(e.characterId), chatFile: i, loadEpoch: n }));
    const c = o.kind === "single" && (this.gate.phase === "initial" || this.gate.phase === "ready" && O(this.gate.target, Z(e, t, this.bindings))) && t.status !== "unknown" && !a && r?.loaded === !0 && r.switching === !1 && r.editing === !1 && r.generating === !1 && r.swiping === !1 && r.otherWriter === !1 && !q(this.doc) && !ye(this.doc)?.querySelector(
      ".edit_textarea,.reasoning_edit_textarea,#curEditTextarea,[contenteditable=true]"
    ), h = this.inspect(e), l = this.inspect(e, "unhide"), p = h.status === "ownership_conflict" || l.status === "ownership_conflict";
    return {
      account: t,
      session: o,
      streaming: a,
      idle: c && !p,
      command: h,
      unhide: l,
      writerConflict: r?.otherWriter !== !1 || p,
      messages: o.kind === "none" ? [] : e.chat ?? []
    };
  }
  /** 独立开关，不让 token 事件触发聊天重扫。订阅不返回可替换宿主载荷的值。 */
  observeTelemetry(e) {
    const { eventSource: t, eventTypes: i } = this.context();
    if (!t || !i?.GENERATION_STARTED || !i.GENERATION_ENDED || typeof t.on != "function" || typeof t.removeListener != "function")
      return null;
    let n = !0;
    const r = [], a = () => {
      n = !1, te(r);
    };
    try {
      for (const o of Pe) {
        const c = i[o];
        if (!c) continue;
        const h = (...l) => {
          n && b(() => e(o, l), void 0);
        };
        r.push(() => t.removeListener(c, h)), t.on(c, h);
      }
      return a;
    } catch {
      return a(), null;
    }
  }
  observe(e) {
    const t = [], i = (a, o, c) => {
      if ((a === "session" || a === "account") && (this.deferred = !1), a === "start") {
        this.deferred = !0, this.sawGeneration = !1, this.starting = !0;
        try {
          e(a, o, c);
        } finally {
          this.starting = !1;
        }
        return;
      }
      a === "end" && (this.deferred = !1), e(a, o, c);
    }, { eventSource: n, eventTypes: r } = this.context();
    if (n && r) {
      const a = r.CHAT_CHANGED, o = r.CHAT_LOADED;
      a && t.push(
        De(this.doc, n, a, o, {
          bindings: this.bindings,
          notify: i
        })
      );
      const c = {
        MESSAGE_UPDATED: "messages",
        MESSAGE_EDITED: "messages",
        MESSAGE_SWIPED: "messages",
        MESSAGE_RECEIVED: "messages",
        MESSAGE_DELETED: "messages",
        MESSAGE_SENT: "messages",
        GENERATION_STARTED: "start",
        GENERATION_ENDED: "end",
        GENERATION_STOPPED: "end",
        SETTINGS_UPDATED: "layout",
        MORE_MESSAGES_LOADED: "layout",
        CHARACTER_MESSAGE_RENDERED: "layout",
        USER_MESSAGE_RENDERED: "layout"
      };
      for (const [h, l] of Object.entries(c)) {
        const p = r[h], m = (...f) => {
          h === "GENERATION_STARTED" && f[2] === !0 || i(l, h, f);
        };
        p && (n.on(p, m), t.push(() => n.removeListener(p, m)));
      }
    }
    return this.bindings.subscribe && t.push(
      this.bindings.subscribe((a) => {
        (a === "session" || a === "account") && this.gate.epoch++, i(a);
      })
    ), () => te(t);
  }
  /** 仅供已认领当前提交位的核心闭包使用。 */
  dispatch(e) {
    const t = Te(this.doc).state;
    if (!Ae(e, this) || t.status !== "prechecking" || t.submissionId !== e.id)
      return { invoked: !1, result: Promise.resolve("not_invoked") };
    const { start: i, end: n, view: r, command: a } = e, o = a === "unhide" ? this.restoration : this.baseline, c = this.context(), h = c.executeSlashCommandsWithOptions;
    if (!h || h !== o?.execute || !e.validAtDispatch(this.view()) || this.inspect(c, a).status !== "verified_native" || !Number.isSafeInteger(i) || !Number.isSafeInteger(n) || i < 1 || n < i || n >= r.messages.length || c.chat !== r.messages || r.session.kind !== "single" || String(c.characterId) !== r.session.entityId || c.chatId !== r.session.chatFile || c.groupId != null)
      return { invoked: !1, result: Promise.resolve("not_invoked") };
    let l = !1;
    const p = (m) => b(() => this.bindings.isParserError?.(m), !1) === !0 ? "parse_rejected" : "thrown";
    try {
      const m = c.chat.slice(), f = m.slice(i, n + 1), d = h((a === "hide" ? "/hide " : "/unhide ") + i + "-" + n, {
        handleParserErrors: !1,
        handleExecutionErrors: !1,
        onProgress: (u, v) => {
          v === 1 && u === 1 && (l = !0);
        }
      });
      return {
        invoked: !0,
        result: Promise.resolve(d).then((u) => {
          if (g(u)) {
            if (u.isAborted === !0) return "aborted";
            if (u.isError === !0) return "thrown";
            if (l && u.isAborted === !1 && u.isError === !1) {
              const v = this.view();
              return !I(r, v) || v.messages !== r.messages || v.messages.length !== m.length || !m.every((w, _) => v.messages[_] === w) || f.length !== n - i + 1 || !f.every((w) => w.is_system === (a === "hide")) || (a === "unhide" ? v.unhide : v.command).status !== "verified_native" ? "outcome_unknown" : "submitted";
            }
          }
          return "outcome_unknown";
        }, p)
      };
    } catch (m) {
      return { invoked: !0, result: Promise.resolve(p(m)) };
    }
  }
}
export {
  We as H,
  Le as S,
  Oe as a,
  Ke as b,
  W as c,
  Ce as d,
  se as e,
  xe as f,
  q as g,
  $ as h,
  Q as i,
  C as j,
  ie as k,
  j as l,
  Te as p,
  ne as r,
  I as s,
  je as v
};
