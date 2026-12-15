import { a as E, L as S } from "./contract-B6QTWIwH.js";
function y(t, e) {
  const s = [
    "config_unknown_version",
    "config_unreadable",
    "command_unavailable",
    "command_unverified",
    "command_ownership_conflict",
    "access_denied",
    "ownership_conflict",
    "dispatched_outcome_unknown",
    "unsupported"
  ].includes(e);
  return Object.freeze({ scope: t, code: e, message: e, retryable: !1, readonlyFallback: s });
}
function x(t, e) {
  return { ok: !1, error: y(t, e) };
}
const pe = Object.freeze({ ok: !0, data: void 0 });
function se(t) {
  if (t && typeof t == "object" && !Object.isFrozen(t)) {
    for (const e of Object.values(t)) se(e);
    Object.freeze(t);
  }
  return t;
}
function m(t) {
  return typeof t == "object" && t !== null && !Array.isArray(t);
}
function k(t, e) {
  try {
    return t();
  } catch {
    return e;
  }
}
function ne(t) {
  for (const e of t.splice(0).reverse()) k(e, void 0);
}
function W(t) {
  return t.slice(0, 320).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, E.messageSnippetMaxChars);
}
function O(t) {
  const e = t.extra;
  return m(e) && ("tool_invocations" in e || "tool_call_id" in e || "tool_calls" in e);
}
function J(t) {
  const e = t?.is_system === !0 || t?.is_hidden === !0, s = t?.extra, n = t?.swipes, i = t?.swipe_id, r = Array.isArray(n) ? typeof i == "number" && Number.isSafeInteger(i) && i >= 0 && i < n.length && n[i] === t?.mes : n === void 0 && (i === void 0 || i === 0);
  return { ordinary: !!t && (t.is_system === !1 || t.is_system === void 0) && (t.is_hidden === void 0 || t.is_hidden === !1) && typeof t.is_user == "boolean" && typeof t.mes == "string" && !!t.mes.trim() && (s === void 0 || m(s) && s.type == null && !O(t)) && r, hidden: e };
}
function j(t, e) {
  const { ordinary: s, hidden: n } = J(t[e]);
  if (n) return "hidden";
  if (!s) return "special";
  const i = t[e - 1], r = t[e + 1];
  return e > 0 && !(i && O(i)) && !(r && O(r)) ? "eligible" : "visible";
}
function Q(t, e) {
  return j(t, e) === "eligible";
}
function A(t, e) {
  const s = t.session, n = e.session;
  return (t.account.status === "unknown" ? e.account.status === "unknown" : e.account.status !== "unknown" && t.account.accountKey === e.account.accountKey) && s.kind === n.kind && (s.kind === "none" || n.kind !== "none" && s.chatFile === n.chatFile && s.loadEpoch === n.loadEpoch && (s.kind === "single" ? n.kind === "single" && s.entityId === n.entityId : n.kind === "group" && s.groupId === n.groupId));
}
function L(t) {
  const e = m(t?.extra) ? t.extra : void 0, s = typeof t?.swipe_id == "number" ? t.swipe_id : 0;
  return [
    t,
    t?.mes,
    t?.name,
    t?.is_system,
    t?.is_hidden,
    t?.is_user,
    t?.swipe_id,
    t?.swipes,
    Array.isArray(t?.swipes) ? t.swipes[s] : void 0,
    Array.isArray(t?.swipe_info) ? t.swipe_info[s] : void 0,
    e,
    e?.type,
    e?.tool_invocations,
    t && O(t),
    J(t).ordinary
  ];
}
function ie(t, e) {
  return t.length === e.length && t.every((s, n) => Object.is(s, e[n]));
}
function H(t) {
  switch (t.command.status) {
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
function T(t, e, s) {
  const n = /* @__PURE__ */ new Set(), i = [];
  let r = null;
  if (t.session.kind === "single" && e !== null) {
    const a = [];
    for (let u = 1; u < t.messages.length; u++) Q(t.messages, u) && a.push(u);
    const o = Math.max(0, a.length - e);
    for (const u of a.slice(0, o))
      n.add(u), !s.has(u) && (!i.length || i.at(-1) === u - 1) && i.push(u);
    const l = [...s].filter((u) => n.has(u)).length;
    r = {
      eligibleCountM: a.length,
      keepRecentN: e,
      olderTotalCount: o,
      excludedCount: l,
      firstSegmentCountC: i.length,
      unshownOlderCount: o - l - i.length,
      indexZeroPresent: t.messages.length > 0
    };
  }
  return { older: n, first: i, stats: r };
}
const X = /* @__PURE__ */ new WeakSet();
function re(t, e) {
  return X.delete(t) && t.host === e;
}
let C = 0;
const R = (t) => ({ stage: "not_invoked", executorInvoked: !1, error: y("context", t) }), P = (t) => ({ ok: !0, data: t });
class me {
  constructor(e, s, n, i) {
    this.host = e, this.channel = s, this.owner = n, this.publish = i, this.invalidate();
  }
  intent = null;
  excluded = /* @__PURE__ */ new Set();
  last = null;
  live = !0;
  operation = 0;
  snapshot;
  classes = [];
  fresh(e) {
    return !A(this.snapshot, e) || e.session.kind !== "none" && this.snapshot.messages !== e.messages || this.classes.length !== e.messages.length ? !1 : this.intent ? this.current(this.intent, e) : this.classes.every((s, n) => s === j(e.messages, n));
  }
  downgrade(e) {
    const s = this.preview;
    return s.status !== "ready_single" && s.status !== "ready_batch" || e.command.status === "verified_native" && e.idle ? !1 : (this.preview = {
      status: "readonly_preview",
      mode: s.mode,
      previewRevision: ++C,
      stats: s.stats,
      items: s.mode === "batch" ? s.items : [s.item],
      targetRange: s.targetRange,
      error: y("context", H(e))
    }, !0);
  }
  data;
  raw = String(E.defaultKeepRecentN);
  n = E.defaultKeepRecentN;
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
    const s = this.host.view();
    this.intent = null, this.last = null, this.excluded.clear(), this.snapshot = s, this.classes = Array.from(s.messages, (n, i) => j(s.messages, i)), this.data = T(s, this.n, this.excluded), this.preview = s.session.kind === "none" ? { status: "no_chat" } : s.session.kind === "group" ? { status: "group_readonly" } : this.n ? "previewRevision" in this.preview ? { status: "expired", expiredRevision: this.preview.previewRevision, reason: "stale_expired" } : { status: "idle" } : { status: "invalid_n", reason: "invalid_input" };
  }
  input(e) {
    if (e === this.raw) return;
    this.raw = e;
    const s = Number(e);
    this.n = /^\d+$/.test(e) && Number.isSafeInteger(s) && s >= 1 && s <= E.maxKeepRecentN ? s : null, this.invalidate(), this.publish();
  }
  blocked(e, s = this.host.view()) {
    return s.session.kind === "group" ? "group_readonly" : this.n ? Q(s.messages, e) ? this.data.older.has(e) ? this.excluded.has(e) ? "excluded_in_batch" : this.channel.state.status !== "idle" ? "submission_busy" : s.command.status === "unverified" ? "command_unverified" : s.command.status === "unavailable" ? "command_unavailable" : s.command.status === "ownership_conflict" ? "command_ownership_conflict" : s.idle ? null : "host_not_idle" : "in_keep_set" : "ineligible" : "invalid_n";
  }
  open(e) {
    if (!this.live || this.channel.state.status !== "idle") return x("context", "busy");
    const s = this.host.view(), n = s.session;
    this.data = T(s, this.n, this.excluded);
    const { first: i, older: r, stats: a } = this.data, o = e !== void 0;
    if (n.kind !== "single" || !this.n || !a || o && (!r.has(e) || this.excluded.has(e))) {
      const c = o ? this.blocked(e, s) : null;
      return this.intent && !this.current(this.intent, s) && this.invalidate(), this.publish(), x(
        "context",
        c === "in_keep_set" || c === "excluded_in_batch" ? c : "invalid_input"
      );
    }
    this.operation++, this.intent = null;
    const l = o ? [e] : i;
    if (!l.length)
      return this.preview = {
        status: "no_candidates",
        previewRevision: ++C,
        stats: a,
        reason: "no_candidates"
      }, this.publish(), x("context", "invalid_input");
    const u = ++C, h = l.map((c) => {
      const d = s.messages[c];
      return {
        originalIndex: c,
        authorName: typeof d.name == "string" ? W(d.name) : "",
        snippet: W(String(d.mes))
      };
    }), g = { start: l[0], end: l.at(-1) }, v = new Set(s.messages).size === s.messages.length;
    if (s.command.status !== "verified_native" || !s.idle || !v) {
      const c = v ? H(s) : "ownership_conflict";
      this.preview = {
        status: "readonly_preview",
        mode: o ? "single" : "batch",
        stats: a,
        previewRevision: u,
        items: h,
        targetRange: g,
        error: y("context", c)
      };
    } else {
      const c = {
        stats: a,
        previewRevision: u,
        confirmationToken: Symbol(),
        sessionSummary: {
          kind: "single",
          entityLabel: n.entityId,
          chatFile: n.chatFile,
          loadEpoch: n.loadEpoch
        },
        disclaimerText: S.hideConfirmDisclaimer
      };
      this.preview = o ? {
        ...c,
        status: "ready_single",
        mode: "single",
        targetIndex: e,
        targetRange: g,
        targetCount: 1,
        item: h[0]
      } : {
        ...c,
        status: "ready_batch",
        mode: "batch",
        targetRange: g,
        targetCount: h.length,
        items: h,
        excludedOriginalIndices: [...this.excluded]
      };
    }
    return this.intent = {
      view: s,
      indices: l,
      stamps: s.messages.map(L),
      n: this.n,
      excluded: new Set(this.excluded)
    }, this.last = null, this.publish(), { ok: !0, data: u };
  }
  current(e, s) {
    return A(e.view, s) && e.view.messages === s.messages && e.n === this.n && e.excluded.size === this.excluded.size && [...this.excluded].every((n) => e.excluded.has(n)) && e.stamps.length === s.messages.length && e.stamps.every((n, i) => ie(n, L(s.messages[i])));
  }
  exclude(e, s) {
    const n = this.preview;
    if (!this.intent || !("previewRevision" in n) || n.previewRevision !== e || !("mode" in n) || n.mode !== "batch" || !this.data.older.has(s) || this.channel.state.status !== "idle")
      return x("context", "stale_expired");
    if (!this.current(this.intent, this.host.view()))
      return this.invalidate(), this.publish(), x("context", "stale_expired");
    if (this.excluded.has(s)) this.excluded.delete(s);
    else if (this.intent.indices.includes(s)) this.excluded.add(s);
    else return x("context", "invalid_input");
    return this.open();
  }
  cancel(e) {
    "previewRevision" in this.preview && this.preview.previewRevision === e && (this.invalidate(), this.publish());
  }
  async submit(e) {
    if (!e || typeof e != "object") return x("context", "invalid_input");
    const s = Reflect.ownKeys(e).some(
      (c) => c !== "confirmationToken" && c !== "previewRevision"
    ), n = e.confirmationToken, i = e.previewRevision, r = this.preview, a = this.intent;
    if (!this.live || !a || r.status !== "ready_single" && r.status !== "ready_batch" || n !== r.confirmationToken || i !== r.previewRevision)
      return P(R("confirmation_consumed"));
    if (s)
      return this.invalidate(), this.publish(), x("context", "invalid_input");
    const o = this.channel.claim(this.owner);
    if (!o) return P(R("busy"));
    this.intent = null, this.preview = { status: "expired", expiredRevision: i, reason: "confirmation_consumed" }, this.last = null;
    const { start: l, end: u } = r.targetRange;
    let h = R("stale_expired"), g = !1, v = this.operation;
    try {
      const c = this.host.view(), d = T(c, this.n, this.excluded), f = r.mode === "batch" ? d.first.length === r.targetCount && d.first.every((b, _) => b === l + _) : d.older.has(l) && !this.excluded.has(l) && l === u && l === r.targetIndex;
      if (c.command.status !== "verified_native") h = R("command_ownership_conflict");
      else if (this.live && c.idle && this.current(a, c) && f && r.targetCount === u - l + 1) {
        const b = Object.freeze({
          host: this.host,
          view: c,
          id: o,
          start: l,
          end: u,
          validAtDispatch: (p) => this.live && p.idle && this.current(a, p)
        });
        X.add(b);
        const _ = this.host.dispatch(b);
        if (_.invoked) {
          g = !0;
          const p = r.mode === "single" ? { mode: r.mode, targetRange: r.targetRange, targetCount: r.targetCount } : { mode: r.mode, targetRange: r.targetRange, targetCount: r.targetCount };
          this.channel.sent(o, p), v = this.operation;
          const w = await _.result;
          w === "submitted" ? h = {
            stage: w,
            executorInvoked: !0,
            ...p,
            message: "已提交原生 /hide，保存状态以宿主为准"
          } : w === "parse_rejected" || w === "aborted" || w === "thrown" ? h = {
            stage: w,
            executorInvoked: !0,
            error: y(
              "context",
              w === "parse_rejected" ? "parse_rejected" : w === "aborted" ? "user_cancelled" : "unknown_error"
            )
          } : h = {
            stage: "outcome_unknown",
            executorInvoked: !0,
            error: y("context", "dispatched_outcome_unknown"),
            message: "结果未知，请核对当前聊天"
          };
        }
      }
    } catch {
      g && (h = {
        stage: "outcome_unknown",
        executorInvoked: !0,
        error: y("context", "dispatched_outcome_unknown"),
        message: "结果未知，请核对当前聊天"
      });
    } finally {
      this.channel.finish(o, h);
    }
    if (this.live && v === this.operation && A(a.view, this.host.view())) {
      const c = this.host.view();
      !g && c.command.status !== "verified_native" && this.current(a, c) ? (this.preview = {
        status: "readonly_preview",
        mode: r.mode,
        previewRevision: ++C,
        stats: r.stats,
        items: r.mode === "batch" ? r.items : [r.item],
        targetRange: r.targetRange,
        error: y("context", "command_ownership_conflict")
      }, this.intent = a) : this.invalidate(), h.stage !== "outcome_unknown" && (this.last = h), this.publish();
    }
    return P(h);
  }
  destroy() {
    this.live = !1, this.intent = null, this.excluded.clear();
  }
}
const D = Object.freeze({
  schemaVersion: 1,
  persistedSafeMode: !1,
  fluidityEnabled: !1,
  typographyEnabled: !1,
  selectedFontId: null,
  fontSizePx: null,
  lineHeight: null
});
function V(t, e, s) {
  return typeof t == "number" && Number.isFinite(t) && t >= e && t <= s;
}
function ae(t) {
  return typeof t == "string" && /^[A-Za-z0-9_-]{1,96}$/.test(t);
}
function G(t) {
  try {
    const e = t();
    if (e === void 0)
      return {
        status: "known_writable",
        preferences: D,
        pageOnlyFallback: !1,
        lastSaveError: null
      };
    if (!m(e) || e.schemaVersion !== 1)
      return {
        status: "unknown_version_readonly",
        detectedVersion: m(e) && typeof e.schemaVersion == "number" ? e.schemaVersion : null,
        preferences: D
      };
    const s = e.fontSizePx, n = e.lineHeight, i = e.selectedFontId;
    return {
      status: "known_writable",
      pageOnlyFallback: !1,
      lastSaveError: null,
      preferences: {
        schemaVersion: 1,
        persistedSafeMode: e.persistedSafeMode === !0,
        fluidityEnabled: e.fluidityEnabled === !0,
        typographyEnabled: e.typographyEnabled === !0,
        selectedFontId: ae(i) ? i : null,
        fontSizePx: V(s, E.fontSizeMinPx, E.fontSizeMaxPx) ? s : null,
        lineHeight: V(n, E.lineHeightMin, E.lineHeightMax) ? n : null
      }
    };
  } catch {
    return {
      status: "unreadable_readonly",
      error: y("config", "config_unreadable"),
      preferences: D
    };
  }
}
function oe() {
  return {
    getContext: () => {
      const t = globalThis.SillyTavern;
      if (!t) throw Error("host_unavailable");
      return t.getContext();
    }
  };
}
function ve(t, e = oe().getContext) {
  return {
    getContext: e,
    account: () => ({
      accountsEnabled: t.users.accountsEnabled,
      currentUser: t.users.currentUser
    }),
    activity: () => {
      const s = t.evidence(), n = e().swipe?.state();
      return {
        ...s,
        generating: t.script.isGenerating(),
        swiping: n == null || t.swipeNone == null || n !== t.swipeNone
      };
    },
    ...t.native ? { native: { ...t.native } } : {},
    ...t.isParserError ? { isParserError: t.isParserError } : {}
  };
}
function be(t, e, s) {
  if (!e || !s) return {};
  const n = t.executeSlashCommandsWithOptions, i = t.SlashCommandParser, r = i?.commands, a = e.parser, o = r?.hide;
  return typeof n != "function" || !i || !r || !m(o) ? {} : n !== e.executeSlashCommandsWithOptions || i !== s.SlashCommandParser || typeof s.SlashCommandParser != "function" || !m(a) || a.commands !== r || !Object.hasOwn(r, "hide") || o.name !== "hide" || typeof o.callback != "function" || o.isExtension !== !1 || o.isThirdParty !== !1 ? { nativeConflict: !0 } : {
    native: Object.freeze({
      verified1191: !0,
      execute: n,
      parser: i,
      registry: r,
      command: o,
      callback: o.callback,
      consistent: () => e.executeSlashCommandsWithOptions === n && s.SlashCommandParser === i && e.parser === a && a.commands === r
    })
  };
}
function ce(t) {
  const e = t.querySelector("#chat > .mes > input.del_checkbox");
  if (e && !e.hidden && (t.defaultView?.getComputedStyle(e).display ?? e.style.display) !== "none")
    return !0;
  const s = t.getElementById("dialogue_del_mes");
  return s && (t.defaultView?.getComputedStyle(s).display ?? s.style.display) !== "none" ? !0 : !!t.querySelector(
    'body.delete_mode,body.delete-mode,#chat.delete_mode,#chat.delete-mode,#chat > .mes > input.del_checkbox:checked,#chat > .mes > input.del_checkbox[style*="grid"]'
  );
}
const M = /* @__PURE__ */ new WeakSet(), q = /* @__PURE__ */ new WeakMap();
function Y(t) {
  try {
    const e = t.account?.();
    if (e?.accountsEnabled === !1)
      return { status: "single_user_verified", accountKey: "single" };
    if (e?.accountsEnabled === !0) {
      const s = e.currentUser?.handle;
      return typeof s == "string" && s.trim() && s !== "default-user" ? { status: "multi_user_verified", accountKey: "multi:" + s } : {
        status: "unknown",
        reason: s === "default-user" ? "unverified_default_fallback" : "multi_user_load_failed"
      };
    }
  } catch {
    return { status: "unknown", reason: "host_unavailable" };
  }
  return { status: "unknown", reason: "host_unavailable" };
}
function ue(t) {
  return t.status === "unknown" ? null : t.accountKey;
}
const U = /* @__PURE__ */ new WeakMap();
class K {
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
    for (const e of [...this.listeners]) k(e, void 0);
  }
  claim(e) {
    if (this.value.status !== "idle") return null;
    const s = String(++K.serial);
    return this.value = { status: "prechecking", ownerInstanceGeneration: e, submissionId: s }, s;
  }
  sent(e, s) {
    this.value.status === "prechecking" && this.value.submissionId === e && (this.value = {
      ...this.value,
      status: "in_flight",
      ...s
    }, this.notify());
  }
  finish(e, s) {
    const n = this.value;
    n.status === "idle" || n.status === "locked_unknown" || n.submissionId !== e || (this.value = s.stage === "outcome_unknown" ? {
      status: "locked_unknown",
      submissionId: e,
      ownerInstanceGeneration: n.ownerInstanceGeneration,
      lastOutcome: s
    } : { status: "idle", lastOutcome: null }, this.notify());
  }
}
function le(t) {
  let e = U.get(t);
  return e || (e = new K(), U.set(t, e)), e;
}
const B = /* @__PURE__ */ new WeakMap();
function ee(t) {
  let e = B.get(t);
  return e || (e = Symbol(), B.set(t, e)), e;
}
const z = /* @__PURE__ */ new WeakMap();
function F(t) {
  let e = z.get(t);
  return e || (e = { epoch: 1, phase: "initial", target: null, interrupted: [] }, z.set(t, e)), e;
}
function te(t, e, s) {
  const n = ue(e), i = t.characterId;
  if (!n || t.groupId != null || !t.chatId || typeof t.chatId != "string" || typeof i != "number" && typeof i != "string" || !String(i))
    return null;
  const r = s.currentCharacter, a = r && k(() => r(String(i)), void 0);
  return r && (!m(a) || a.chat !== t.chatId) ? null : {
    account: n,
    character: String(i),
    file: t.chatId,
    actor: m(a) ? ee(a) : null
  };
}
function I(t, e) {
  return !!t && !!e && t.account === e.account && t.character === e.character && t.file === e.file && t.actor === e.actor;
}
function Z(t) {
  return t.phase === "pending" || t.phase === "ambiguous";
}
function de(t) {
  const e = z.get(t);
  return !!e && e.phase !== "initial" && e.phase !== "ready";
}
const N = /* @__PURE__ */ new WeakMap(), $ = /* @__PURE__ */ new WeakSet();
function he(t, e, s, n) {
  const i = F(t), r = /* @__PURE__ */ new Set(), a = (c) => {
    for (const d of [...r]) r.has(d) && k(() => d.notify(c), void 0);
  }, o = () => {
    const c = r.values().next().value;
    if (!c) return null;
    const d = c.bindings, f = k(d.getContext, {});
    return { ctx: f, target: te(f, Y(d), d) };
  };
  function l(c) {
    return (d) => {
      if (!m(d) || $.has(d) || ($.add(d), !r.size || c !== i.epoch || !Z(i))) return;
      const f = o();
      if (!f || !I(i.target, f.target)) {
        i.phase = "blocked";
        return;
      }
      const { ctx: b, target: _ } = f, p = d.detail;
      !m(p) || p.id == null || String(p.id) !== String(b.characterId) || !m(p.character) || p.character.chat !== b.chatId || !Array.isArray(b.chat) || b.eventSource !== e || _?.actor != null && ee(p.character) !== _.actor || (i.phase = i.phase === "ambiguous" ? "blocked" : "ready", i.interrupted && (i.interrupted = i.interrupted.filter((w) => !I(w, _))), a("loaded"));
    };
  }
  let u = l(i.epoch);
  const h = (c) => {
    const d = o();
    if (!d) return;
    const { target: f, ctx: b } = d, _ = Z(i);
    _ && i.target && i.interrupted && !i.interrupted.some((p) => I(p, i.target)) && (i.interrupted.length >= 32 ? i.interrupted = null : i.interrupted.push(i.target)), i.epoch++, i.target = f, !i.interrupted || !n || !f || c !== f.file || b.eventSource !== e ? i.phase = "blocked" : i.phase = _ || i.interrupted.some((p) => I(p, f)) ? "ambiguous" : "pending", n && e.removeListener(n, u), u = l(i.epoch), n && e.on(n, u), a("session");
  }, g = () => {
    e.removeListener(s, h), n && e.removeListener(n, u);
  };
  typeof e.makeFirst == "function" ? e.makeFirst(s, h) : e.on(s, h), n && e.on(n, u);
  const v = { source: e, observers: r, detach: g };
  return N.set(t, v), v;
}
function fe(t, e, s, n, i) {
  const r = N.get(t) ?? he(t, e, s, n);
  return r.source !== e && (F(t).phase = "blocked"), r.observers.add(i), () => {
    !r.observers.delete(i) || r.observers.size || (N.delete(t), r.detach());
  };
}
class _e {
  constructor(e, s) {
    this.bindings = e, this.doc = s, this.gate = F(s);
  }
  gate;
  deferred = !1;
  baseline;
  starting = !1;
  sawGeneration = !1;
  context() {
    return k(() => this.bindings.getContext(), {});
  }
  account() {
    return Y(this.bindings);
  }
  settings() {
    return G(() => {
      const e = this.bindings.getContext().extensionSettings;
      if (!e) throw Error();
      return e[S.settingsKey];
    });
  }
  save(e) {
    const s = this.context(), n = s.extensionSettings;
    try {
      if (!n || typeof s.saveSettingsDebounced != "function" || G(() => n[S.settingsKey]).status !== "known_writable")
        return !1;
      const i = G(() => e);
      if (i.status !== "known_writable") return !1;
      const r = n[S.settingsKey], a = { ...i.preferences }, o = () => (n[S.settingsKey] === a && (r === void 0 ? delete n[S.settingsKey] : n[S.settingsKey] = r), !1);
      n[S.settingsKey] = a;
      try {
        const l = s.saveSettingsDebounced();
        return l === !1 ? o() : l === void 0 ? !0 : Promise.resolve(l).then((u) => u === !1 ? o() : !0, o);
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
  inspect(e) {
    const s = () => (M.add(this.doc), { status: "ownership_conflict", error: y("context", "command_ownership_conflict") });
    if (M.has(this.doc)) return s();
    try {
      const n = this.baseline, i = e.SlashCommandParser, r = i?.commands, a = r?.hide;
      return n ? n.verified1191 !== !0 || e.executeSlashCommandsWithOptions !== n.execute || i !== n.parser || r !== n.registry || !Object.hasOwn(r, "hide") || !m(a) || a !== n.command || a.callback !== n.callback || typeof a.callback != "function" || a.name !== "hide" || a.isExtension !== !1 || a.isThirdParty !== !1 || n.consistent && !n.consistent() ? s() : { status: "verified_native" } : !m(a) || typeof a.callback != "function" || typeof e.executeSlashCommandsWithOptions != "function" ? { status: "unavailable", error: y("context", "command_unavailable") } : { status: "unverified", reason: "missing_baseline" };
    } catch {
      return s();
    }
  }
  start() {
    this.bindings.nativeConflict && M.add(this.doc), this.bindings.native ? (this.baseline = q.get(this.doc) ?? Object.freeze({ ...this.bindings.native }), this.inspect(this.context()).status === "verified_native" && this.baseline.consistent && q.set(this.doc, this.baseline)) : this.inspect(this.context());
  }
  /** 只允许稳定态复核解除缺失结束事件的退让，不在 START 回调栈内猜测完成。 */
  reconcileGeneration() {
    if (!this.deferred || this.starting || this.context().groupId == null && de(this.doc))
      return !1;
    const e = k(() => this.bindings.activity?.(), void 0);
    return !e || e.generating !== !1 || e.switching !== !1 || e.swiping !== !1 || !this.sawGeneration && this.bindings.offline && !k(this.bindings.offline, !1) ? !1 : (this.deferred = !1, !0);
  }
  view() {
    const e = this.context(), s = this.account(), n = e.chatId, i = this.gate.epoch, r = k(() => this.bindings.activity?.(), void 0);
    this.deferred && r?.generating === !0 && (this.sawGeneration = !0);
    const a = this.deferred || r?.generating === !0;
    let o = { kind: "none" };
    n && Array.isArray(e.chat) && (e.groupId != null && String(e.groupId) ? o = { kind: "group", groupId: String(e.groupId), chatFile: n, loadEpoch: i } : e.characterId != null && String(e.characterId) && (o = { kind: "single", entityId: String(e.characterId), chatFile: n, loadEpoch: i }));
    const l = o.kind === "single" && (this.gate.phase === "initial" || this.gate.phase === "ready" && I(this.gate.target, te(e, s, this.bindings))) && s.status !== "unknown" && !a && r?.loaded === !0 && r.switching === !1 && r.editing === !1 && r.generating === !1 && r.swiping === !1 && r.otherWriter === !1 && !ce(this.doc) && !this.doc.querySelector(
      "#chat .edit_textarea, #chat .reasoning_edit_textarea, #chat #curEditTextarea, #chat [contenteditable=true]"
    );
    return {
      account: s,
      session: o,
      streaming: a,
      idle: l,
      command: this.inspect(e),
      messages: o.kind === "none" ? [] : e.chat ?? []
    };
  }
  observe(e) {
    const s = [], n = (a) => {
      if ((a === "session" || a === "account") && (this.deferred = !1), a === "start") {
        this.deferred = !0, this.sawGeneration = !1, this.starting = !0;
        try {
          e(a);
        } finally {
          this.starting = !1;
        }
        return;
      }
      a === "end" && (this.deferred = !1), e(a);
    }, { eventSource: i, eventTypes: r } = this.context();
    if (i && r) {
      const a = r.CHAT_CHANGED, o = r.CHAT_LOADED;
      a && s.push(
        fe(this.doc, i, a, o, {
          bindings: this.bindings,
          notify: n
        })
      );
      const l = {
        MESSAGE_UPDATED: "messages",
        MESSAGE_EDITED: "messages",
        MESSAGE_SWIPED: "messages",
        MESSAGE_RECEIVED: "messages",
        MESSAGE_DELETED: "messages",
        MESSAGE_SENT: "messages",
        GENERATION_STARTED: "start",
        GENERATION_ENDED: "end",
        GENERATION_STOPPED: "end",
        MORE_MESSAGES_LOADED: "layout",
        CHARACTER_MESSAGE_RENDERED: "layout",
        USER_MESSAGE_RENDERED: "layout"
      };
      for (const [u, h] of Object.entries(l)) {
        const g = r[u], v = (...c) => {
          u === "GENERATION_STARTED" && c[2] === !0 || n(h);
        };
        g && (i.on(g, v), s.push(() => i.removeListener(g, v)));
      }
    }
    return this.bindings.subscribe && s.push(
      this.bindings.subscribe((a) => {
        (a === "session" || a === "account") && this.gate.epoch++, n(a);
      })
    ), () => ne(s);
  }
  /** 仅供已认领当前提交位的核心闭包使用。 */
  dispatch(e) {
    const s = le(this.doc).state;
    if (!re(e, this) || s.status !== "prechecking" || s.submissionId !== e.id)
      return { invoked: !1, result: Promise.resolve("not_invoked") };
    const { start: n, end: i, view: r } = e, a = this.context(), o = a.executeSlashCommandsWithOptions;
    if (!o || o !== this.baseline?.execute || !e.validAtDispatch(this.view()) || this.inspect(a).status !== "verified_native" || !Number.isSafeInteger(n) || !Number.isSafeInteger(i) || n < 1 || i < n || i >= r.messages.length || a.chat !== r.messages || r.session.kind !== "single" || String(a.characterId) !== r.session.entityId || a.chatId !== r.session.chatFile || a.groupId != null)
      return { invoked: !1, result: Promise.resolve("not_invoked") };
    let l = !1;
    const u = (h) => k(() => this.bindings.isParserError?.(h), !1) === !0 ? "parse_rejected" : "thrown";
    try {
      const h = a.chat.slice(), g = h.slice(n, i + 1), v = o("/hide " + n + "-" + i, {
        handleParserErrors: !1,
        handleExecutionErrors: !1,
        onProgress: (c, d) => {
          d === 1 && c === 1 && (l = !0);
        }
      });
      return {
        invoked: !0,
        result: Promise.resolve(v).then((c) => {
          if (m(c)) {
            if (c.isAborted === !0) return "aborted";
            if (c.isError === !0) return "thrown";
            if (l && c.isAborted === !1 && c.isError === !1) {
              const d = this.view();
              return !A(r, d) || d.messages !== r.messages || d.messages.length !== h.length || !h.every((f, b) => d.messages[b] === f) || g.length !== i - n + 1 || !g.every((f) => f.is_system === !0) ? "outcome_unknown" : "submitted";
            }
          }
          return "outcome_unknown";
        }, u)
      };
    } catch (h) {
      return { invoked: !0, result: Promise.resolve(u(h)) };
    }
  }
}
export {
  me as H,
  _e as S,
  k as a,
  ve as b,
  de as c,
  oe as d,
  y as e,
  ce as f,
  ne as g,
  ie as h,
  J as i,
  L as j,
  W as k,
  ae as l,
  ue as m,
  x as n,
  pe as o,
  le as p,
  se as q,
  m as r,
  A as s,
  V as t,
  D as u,
  be as v
};
