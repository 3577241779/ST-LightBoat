import { c as te, b as ce } from "./roots-sY3G9w5n.js";
import { a as E, L as S } from "./contract-Chm80AUm.js";
import { r as v, e as x, f as k, a as m, b as ue } from "./results-Dtife7gz.js";
import { p as P, n as I } from "./nextPreferences-ukoG65SH.js";
const D = Object.freeze({
  schemaVersion: 1,
  persistedSafeMode: !1,
  fluidityEnabled: !1,
  typographyEnabled: !1,
  selectedFontId: null,
  fontSizePx: null,
  lineHeight: null
});
function q(s, e, t) {
  return typeof s == "number" && Number.isFinite(s) && s >= e && s <= t;
}
function le(s) {
  return typeof s == "string" && /^[A-Za-z0-9_-]{1,96}$/.test(s);
}
function G(s) {
  try {
    const e = s();
    if (e === void 0)
      return {
        status: "known_writable",
        preferences: D,
        pageOnlyFallback: !1,
        lastSaveError: null
      };
    if (!v(e) || e.schemaVersion !== 1)
      return {
        status: "unknown_version_readonly",
        detectedVersion: v(e) && typeof e.schemaVersion == "number" ? e.schemaVersion : null,
        preferences: D
      };
    const t = e.fontSizePx, n = e.lineHeight, i = e.selectedFontId;
    return {
      status: "known_writable",
      pageOnlyFallback: !1,
      lastSaveError: null,
      preferences: {
        schemaVersion: 1,
        persistedSafeMode: e.persistedSafeMode === !0,
        fluidityEnabled: e.fluidityEnabled === !0,
        typographyEnabled: e.typographyEnabled === !0,
        selectedFontId: le(i) ? i : null,
        fontSizePx: q(t, E.fontSizeMinPx, E.fontSizeMaxPx) ? t : null,
        lineHeight: q(n, E.lineHeightMin, E.lineHeightMax) ? n : null
      }
    };
  } catch {
    return {
      status: "unreadable_readonly",
      error: x("config", "config_unreadable"),
      preferences: D
    };
  }
}
function U(s) {
  return s.slice(0, 320).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, E.messageSnippetMaxChars);
}
function O(s) {
  const e = s.extra;
  return v(e) && ("tool_invocations" in e || "tool_call_id" in e || "tool_calls" in e);
}
function se(s) {
  const e = s?.is_system === !0 || s?.is_hidden === !0, t = s?.extra, n = s?.swipes, i = s?.swipe_id, r = Array.isArray(n) ? typeof i == "number" && Number.isSafeInteger(i) && i >= 0 && i < n.length && n[i] === s?.mes : n === void 0 && (i === void 0 || i === 0);
  return { ordinary: !!s && (s.is_system === !1 || s.is_system === void 0) && (s.is_hidden === void 0 || s.is_hidden === !1) && typeof s.is_user == "boolean" && typeof s.mes == "string" && !!s.mes.trim() && (t === void 0 || v(t) && t.type == null && !O(s)) && r, hidden: e };
}
function z(s, e) {
  const { ordinary: t, hidden: n } = se(s[e]);
  if (n) return "hidden";
  if (!t) return "special";
  const i = s[e - 1], r = s[e + 1];
  return e > 0 && !(i && O(i)) && !(r && O(r)) ? "eligible" : "visible";
}
function ne(s, e) {
  return z(s, e) === "eligible";
}
function T(s, e) {
  const t = s.session, n = e.session;
  return (s.account.status === "unknown" ? e.account.status === "unknown" : e.account.status !== "unknown" && s.account.accountKey === e.account.accountKey) && t.kind === n.kind && (t.kind === "none" || n.kind !== "none" && t.chatFile === n.chatFile && t.loadEpoch === n.loadEpoch && (t.kind === "single" ? n.kind === "single" && t.entityId === n.entityId : n.kind === "group" && t.groupId === n.groupId));
}
function B(s) {
  const e = v(s?.extra) ? s.extra : void 0, t = typeof s?.swipe_id == "number" ? s.swipe_id : 0;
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
    e?.tool_invocations,
    s && O(s),
    se(s).ordinary
  ];
}
function de(s, e) {
  return s.length === e.length && s.every((t, n) => Object.is(t, e[n]));
}
function Z(s) {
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
function M(s, e, t) {
  const n = /* @__PURE__ */ new Set(), i = [];
  let r = null;
  if (s.session.kind === "single" && e !== null) {
    const a = [];
    for (let u = 1; u < s.messages.length; u++) ne(s.messages, u) && a.push(u);
    const o = Math.max(0, a.length - e);
    for (const u of a.slice(0, o))
      n.add(u), !t.has(u) && (!i.length || i.at(-1) === u - 1) && i.push(u);
    const l = [...t].filter((u) => n.has(u)).length;
    r = {
      eligibleCountM: a.length,
      keepRecentN: e,
      olderTotalCount: o,
      excludedCount: l,
      firstSegmentCountC: i.length,
      unshownOlderCount: o - l - i.length,
      indexZeroPresent: s.messages.length > 0
    };
  }
  return { older: n, first: i, stats: r };
}
const ie = /* @__PURE__ */ new WeakSet();
function he(s, e) {
  return ie.delete(s) && s.host === e;
}
let A = 0;
const R = (s) => ({ stage: "not_invoked", executorInvoked: !1, error: x("context", s) }), N = (s) => ({ ok: !0, data: s });
class xe {
  constructor(e, t, n, i) {
    this.host = e, this.channel = t, this.owner = n, this.publish = i, this.invalidate();
  }
  intent = null;
  excluded = /* @__PURE__ */ new Set();
  last = null;
  live = !0;
  operation = 0;
  snapshot;
  classes = [];
  fresh(e) {
    return !T(this.snapshot, e) || e.session.kind !== "none" && this.snapshot.messages !== e.messages || this.classes.length !== e.messages.length ? !1 : this.intent ? this.current(this.intent, e) : this.classes.every((t, n) => t === z(e.messages, n));
  }
  downgrade(e) {
    const t = this.preview;
    return t.status !== "ready_single" && t.status !== "ready_batch" || e.command.status === "verified_native" && e.idle ? !1 : (this.preview = {
      status: "readonly_preview",
      mode: t.mode,
      previewRevision: ++A,
      stats: t.stats,
      items: t.mode === "batch" ? t.items : [t.item],
      targetRange: t.targetRange,
      error: x("context", Z(e))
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
    const t = this.host.view();
    this.intent = null, this.last = null, this.excluded.clear(), this.snapshot = t, this.classes = Array.from(t.messages, (n, i) => z(t.messages, i)), this.data = M(t, this.n, this.excluded), this.preview = t.session.kind === "none" ? { status: "no_chat" } : t.session.kind === "group" ? { status: "group_readonly" } : this.n ? "previewRevision" in this.preview ? { status: "expired", expiredRevision: this.preview.previewRevision, reason: "stale_expired" } : { status: "idle" } : { status: "invalid_n", reason: "invalid_input" };
  }
  input(e) {
    if (e === this.raw) return;
    this.raw = e;
    const t = Number(e);
    this.n = /^\d+$/.test(e) && Number.isSafeInteger(t) && t >= 1 && t <= E.maxKeepRecentN ? t : null, this.invalidate(), this.publish();
  }
  blocked(e, t = this.host.view()) {
    return t.session.kind === "group" ? "group_readonly" : this.n ? ne(t.messages, e) ? this.data.older.has(e) ? this.excluded.has(e) ? "excluded_in_batch" : this.channel.state.status !== "idle" ? "submission_busy" : t.command.status === "unverified" ? "command_unverified" : t.command.status === "unavailable" ? "command_unavailable" : t.command.status === "ownership_conflict" ? "command_ownership_conflict" : t.idle ? null : "host_not_idle" : "in_keep_set" : "ineligible" : "invalid_n";
  }
  open(e) {
    if (!this.live || this.channel.state.status !== "idle") return k("context", "busy");
    const t = this.host.view(), n = t.session;
    this.data = M(t, this.n, this.excluded);
    const { first: i, older: r, stats: a } = this.data, o = e !== void 0;
    if (n.kind !== "single" || !this.n || !a || o && (!r.has(e) || this.excluded.has(e))) {
      const c = o ? this.blocked(e, t) : null;
      return this.intent && !this.current(this.intent, t) && this.invalidate(), this.publish(), k(
        "context",
        c === "in_keep_set" || c === "excluded_in_batch" ? c : "invalid_input"
      );
    }
    this.operation++, this.intent = null;
    const l = o ? [e] : i;
    if (!l.length)
      return this.preview = {
        status: "no_candidates",
        previewRevision: ++A,
        stats: a,
        reason: "no_candidates"
      }, this.publish(), k("context", "invalid_input");
    const u = ++A, h = l.map((c) => {
      const d = t.messages[c];
      return {
        originalIndex: c,
        authorName: typeof d.name == "string" ? U(d.name) : "",
        snippet: U(String(d.mes))
      };
    }), g = { start: l[0], end: l.at(-1) }, b = new Set(t.messages).size === t.messages.length;
    if (t.command.status !== "verified_native" || !t.idle || !b) {
      const c = b ? Z(t) : "ownership_conflict";
      this.preview = {
        status: "readonly_preview",
        mode: o ? "single" : "batch",
        stats: a,
        previewRevision: u,
        items: h,
        targetRange: g,
        error: x("context", c)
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
      view: t,
      indices: l,
      stamps: t.messages.map(B),
      n: this.n,
      excluded: new Set(this.excluded)
    }, this.last = null, this.publish(), { ok: !0, data: u };
  }
  current(e, t) {
    return T(e.view, t) && e.view.messages === t.messages && e.n === this.n && e.excluded.size === this.excluded.size && [...this.excluded].every((n) => e.excluded.has(n)) && e.stamps.length === t.messages.length && e.stamps.every((n, i) => de(n, B(t.messages[i])));
  }
  exclude(e, t) {
    const n = this.preview;
    if (!this.intent || !("previewRevision" in n) || n.previewRevision !== e || !("mode" in n) || n.mode !== "batch" || !this.data.older.has(t) || this.channel.state.status !== "idle")
      return k("context", "stale_expired");
    if (!this.current(this.intent, this.host.view()))
      return this.invalidate(), this.publish(), k("context", "stale_expired");
    if (this.excluded.has(t)) this.excluded.delete(t);
    else if (this.intent.indices.includes(t)) this.excluded.add(t);
    else return k("context", "invalid_input");
    return this.open();
  }
  cancel(e) {
    "previewRevision" in this.preview && this.preview.previewRevision === e && (this.invalidate(), this.publish());
  }
  async submit(e) {
    if (!e || typeof e != "object") return k("context", "invalid_input");
    const t = Reflect.ownKeys(e).some(
      (c) => c !== "confirmationToken" && c !== "previewRevision"
    ), n = e.confirmationToken, i = e.previewRevision, r = this.preview, a = this.intent;
    if (!this.live || !a || r.status !== "ready_single" && r.status !== "ready_batch" || n !== r.confirmationToken || i !== r.previewRevision)
      return N(R("confirmation_consumed"));
    if (t)
      return this.invalidate(), this.publish(), k("context", "invalid_input");
    const o = this.channel.claim(this.owner);
    if (!o) return N(R("busy"));
    this.intent = null, this.preview = { status: "expired", expiredRevision: i, reason: "confirmation_consumed" }, this.last = null;
    const { start: l, end: u } = r.targetRange;
    let h = R("stale_expired"), g = !1, b = this.operation;
    try {
      const c = this.host.view(), d = M(c, this.n, this.excluded), f = r.mode === "batch" ? d.first.length === r.targetCount && d.first.every((y, _) => y === l + _) : d.older.has(l) && !this.excluded.has(l) && l === u && l === r.targetIndex;
      if (c.command.status !== "verified_native") h = R("command_ownership_conflict");
      else if (this.live && c.idle && this.current(a, c) && f && r.targetCount === u - l + 1) {
        const y = Object.freeze({
          host: this.host,
          view: c,
          id: o,
          start: l,
          end: u,
          validAtDispatch: (p) => this.live && p.idle && this.current(a, p)
        });
        ie.add(y);
        const _ = this.host.dispatch(y);
        if (_.invoked) {
          g = !0;
          const p = r.mode === "single" ? { mode: r.mode, targetRange: r.targetRange, targetCount: r.targetCount } : { mode: r.mode, targetRange: r.targetRange, targetCount: r.targetCount };
          this.channel.sent(o, p), b = this.operation;
          const w = await _.result;
          w === "submitted" ? h = {
            stage: w,
            executorInvoked: !0,
            ...p,
            message: "已提交原生 /hide，保存状态以宿主为准"
          } : w === "parse_rejected" || w === "aborted" || w === "thrown" ? h = {
            stage: w,
            executorInvoked: !0,
            error: x(
              "context",
              w === "parse_rejected" ? "parse_rejected" : w === "aborted" ? "user_cancelled" : "unknown_error"
            )
          } : h = {
            stage: "outcome_unknown",
            executorInvoked: !0,
            error: x("context", "dispatched_outcome_unknown"),
            message: "结果未知，请核对当前聊天"
          };
        }
      }
    } catch {
      g && (h = {
        stage: "outcome_unknown",
        executorInvoked: !0,
        error: x("context", "dispatched_outcome_unknown"),
        message: "结果未知，请核对当前聊天"
      });
    } finally {
      this.channel.finish(o, h);
    }
    if (this.live && b === this.operation && T(a.view, this.host.view())) {
      const c = this.host.view();
      !g && c.command.status !== "verified_native" && this.current(a, c) ? (this.preview = {
        status: "readonly_preview",
        mode: r.mode,
        previewRevision: ++A,
        stats: r.stats,
        items: r.mode === "batch" ? r.items : [r.item],
        targetRange: r.targetRange,
        error: x("context", "command_ownership_conflict")
      }, this.intent = a) : this.invalidate(), h.stage !== "outcome_unknown" && (this.last = h), this.publish();
    }
    return N(h);
  }
  destroy() {
    this.live = !1, this.intent = null, this.excluded.clear();
  }
}
function fe() {
  return {
    getContext: () => {
      const s = globalThis.SillyTavern;
      if (!s) throw Error("host_unavailable");
      return s.getContext();
    }
  };
}
function ke(s, e = fe().getContext) {
  return {
    getContext: e,
    account: () => ({
      accountsEnabled: s.users.accountsEnabled,
      currentUser: s.users.currentUser
    }),
    generating: () => s.script.isGenerating(),
    activity: () => {
      const t = s.evidence(), n = e().swipe?.state();
      return {
        ...t,
        generating: s.script.isGenerating(),
        swiping: n == null || s.swipeNone == null || n !== s.swipeNone
      };
    },
    ...s.native ? { native: { ...s.native } } : {},
    ...s.isParserError ? { isParserError: s.isParserError } : {}
  };
}
function Se(s, e, t) {
  if (!e || !t) return {};
  const n = s.executeSlashCommandsWithOptions, i = s.SlashCommandParser, r = i?.commands, a = e.parser, o = r?.hide;
  return typeof n != "function" || !i || !r || !v(o) ? {} : n !== e.executeSlashCommandsWithOptions || i !== t.SlashCommandParser || typeof t.SlashCommandParser != "function" || !v(a) || a.commands !== r || !Object.hasOwn(r, "hide") || o.name !== "hide" || typeof o.callback != "function" || o.isExtension !== !1 || o.isThirdParty !== !1 ? { nativeConflict: !0 } : {
    native: Object.freeze({
      verified1191: !0,
      execute: n,
      parser: i,
      registry: r,
      command: o,
      callback: o.callback,
      consistent: () => e.executeSlashCommandsWithOptions === n && t.SlashCommandParser === i && e.parser === a && a.commands === r
    })
  };
}
function $(s) {
  const e = te(s), t = e?.querySelector(":scope > .mes > input.del_checkbox");
  if (t && !t.hidden && (s.defaultView?.getComputedStyle(t).display ?? t.style.display) !== "none")
    return !0;
  const n = ce(s, "dialogue_del_mes");
  return n && (s.defaultView?.getComputedStyle(n).display ?? n.style.display) !== "none" ? !0 : !!(s.body?.matches(".delete_mode,.delete-mode") || e?.matches(".delete_mode,.delete-mode") || e?.querySelector(
    ':scope > .mes > input.del_checkbox:checked,:scope > .mes > input.del_checkbox[style*="grid"]'
  ));
}
const j = /* @__PURE__ */ new WeakSet(), J = /* @__PURE__ */ new WeakMap();
function re(s) {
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
function ae(s) {
  return s.status === "unknown" ? null : s.accountKey;
}
const Q = /* @__PURE__ */ new WeakMap();
class H {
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
    for (const e of [...this.listeners]) m(e, void 0);
  }
  claim(e) {
    if (this.value.status !== "idle") return null;
    const t = String(++H.serial);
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
    const n = this.value;
    n.status === "idle" || n.status === "locked_unknown" || n.submissionId !== e || (this.value = t.stage === "outcome_unknown" ? {
      status: "locked_unknown",
      submissionId: e,
      ownerInstanceGeneration: n.ownerInstanceGeneration,
      lastOutcome: t
    } : { status: "idle", lastOutcome: null }, this.notify());
  }
}
function ge(s) {
  let e = Q.get(s);
  return e || (e = new H(), Q.set(s, e)), e;
}
const X = /* @__PURE__ */ new WeakMap();
function oe(s) {
  let e = X.get(s);
  return e || (e = Symbol(), X.set(s, e)), e;
}
const W = /* @__PURE__ */ new WeakMap();
function V(s) {
  let e = W.get(s);
  return e || (e = { epoch: 1, phase: "initial", target: null, interrupted: [] }, W.set(s, e)), e;
}
function L(s, e, t) {
  const n = ae(e), i = s.characterId;
  if (!n || s.groupId != null || !s.chatId || typeof s.chatId != "string" || typeof i != "number" && typeof i != "string" || !String(i))
    return null;
  const r = t.currentCharacter, a = r && m(() => r(String(i)), void 0);
  return r && (!v(a) || a.chat !== s.chatId) ? null : {
    account: n,
    character: String(i),
    file: s.chatId,
    actor: v(a) ? oe(a) : null
  };
}
function C(s, e) {
  return !!s && !!e && s.account === e.account && s.character === e.character && s.file === e.file && s.actor === e.actor;
}
function Y(s) {
  return s.phase === "pending" || s.phase === "ambiguous";
}
function pe(s) {
  const e = W.get(s);
  return !!e && e.phase !== "initial" && e.phase !== "ready";
}
const F = /* @__PURE__ */ new WeakMap(), ee = /* @__PURE__ */ new WeakSet();
function me(s, e, t, n) {
  const i = V(s), r = /* @__PURE__ */ new Set(), a = (c) => {
    for (const d of [...r]) r.has(d) && m(() => d.notify(c), void 0);
  }, o = () => {
    const c = r.values().next().value;
    if (!c) return null;
    const d = c.bindings, f = m(d.getContext, {});
    return { ctx: f, target: L(f, re(d), d) };
  };
  function l(c) {
    return (d) => {
      if (!v(d) || ee.has(d) || (ee.add(d), !r.size || c !== i.epoch || !Y(i))) return;
      const f = o();
      if (!f || !C(i.target, f.target)) {
        i.phase = "blocked";
        return;
      }
      const { ctx: y, target: _ } = f, p = d.detail;
      !v(p) || p.id == null || String(p.id) !== String(y.characterId) || !v(p.character) || p.character.chat !== y.chatId || !Array.isArray(y.chat) || y.eventSource !== e || _?.actor != null && oe(p.character) !== _.actor || (i.phase = i.phase === "ambiguous" ? "blocked" : "ready", i.interrupted && (i.interrupted = i.interrupted.filter((w) => !C(w, _))), a("loaded"));
    };
  }
  let u = l(i.epoch);
  const h = (c) => {
    const d = o();
    if (!d) return;
    const { target: f, ctx: y } = d, _ = Y(i);
    _ && i.target && i.interrupted && !i.interrupted.some((p) => C(p, i.target)) && (i.interrupted.length >= 32 ? i.interrupted = null : i.interrupted.push(i.target)), i.epoch++, i.target = f, !i.interrupted || !n || !f || c !== f.file || y.eventSource !== e ? i.phase = "blocked" : i.phase = _ || i.interrupted.some((p) => C(p, f)) ? "ambiguous" : "pending", n && e.removeListener(n, u), u = l(i.epoch), n && e.on(n, u), a("session");
  }, g = () => {
    e.removeListener(t, h), n && e.removeListener(n, u);
  };
  typeof e.makeFirst == "function" ? e.makeFirst(t, h) : e.on(t, h), n && e.on(n, u);
  const b = { source: e, observers: r, detach: g };
  return F.set(s, b), b;
}
function ve(s, e, t, n, i) {
  const r = F.get(s) ?? me(s, e, t, n);
  return r.source !== e && (V(s).phase = "blocked"), r.observers.add(i), () => {
    !r.observers.delete(i) || r.observers.size || (F.delete(s), r.detach());
  };
}
const K = /* @__PURE__ */ new WeakMap();
class Ee {
  constructor(e, t) {
    this.bindings = e, this.doc = t, this.gate = V(t);
  }
  gate;
  deferred = !1;
  baseline;
  starting = !1;
  sawGeneration = !1;
  context() {
    return m(() => this.bindings.getContext(), {});
  }
  account() {
    return re(this.bindings);
  }
  get chatElement() {
    return m(() => this.bindings.chatElement?.(), void 0);
  }
  get processor() {
    return m(() => this.bindings.processor?.(), void 0);
  }
  get more() {
    return this.bindings.more;
  }
  get loadEpoch() {
    return this.gate.epoch;
  }
  generating() {
    return this.deferred || m(() => this.bindings.generating?.() ?? this.bindings.activity?.().generating ?? !0, !0);
  }
  sessionGuard() {
    const { groupId: e, characterId: t, chatId: n } = this.context(), i = this.loadEpoch;
    return () => {
      const r = this.context();
      return this.loadEpoch === i && r.characterId === t && r.groupId === e && !!n && r.chatId === n && Array.isArray(r.chat) && (e != null || this.gate.phase === "initial" || this.gate.phase === "ready");
    };
  }
  loaded() {
    const e = this.context();
    if (!e.chatId || !Array.isArray(e.chat)) return !1;
    if (e.groupId != null && String(e.groupId)) return !0;
    const t = m(() => this.bindings.activity?.(), void 0);
    return (this.gate.phase === "initial" || this.gate.phase === "ready" && C(this.gate.target, L(e, this.account(), this.bindings))) && t?.loaded === !0 && !t.switching;
  }
  canPrepend() {
    const e = m(() => this.bindings.activity?.(), void 0);
    return this.loaded() && !!e && !e.swiping && !e.editing && !e.generating && !this.deferred && !$(this.doc);
  }
  nextSettings() {
    return m(() => {
      const e = this.bindings.getContext().extensionSettings;
      return e ? P(e[I]) : null;
    }, null);
  }
  async saveNext(e) {
    const t = this.context(), n = t.extensionSettings;
    if (!n || !t.saveSettingsDebounced || !ae(this.account())) return !1;
    const i = P(e);
    if (!i) return !1;
    try {
      const r = n[I], a = this.settings();
      if (!P(r) || a.status !== "known_writable" || a.preferences.persistedSafeMode)
        return !1;
      n[I] = i;
      try {
        if (await t.saveSettingsDebounced() === !1) throw Error();
        return n[I] === i;
      } catch {
        let o = r;
        for (; o && typeof o == "object" && K.has(o); ) o = K.get(o);
        return K.set(i, o), n[I] === i && (o === void 0 ? delete n[I] : n[I] = o), !1;
      }
    } catch {
      return !1;
    }
  }
  settings() {
    return G(() => {
      const e = this.bindings.getContext().extensionSettings;
      if (!e) throw Error();
      return e[S.settingsKey];
    });
  }
  save(e) {
    const t = this.context(), n = t.extensionSettings;
    try {
      if (!n || typeof t.saveSettingsDebounced != "function" || G(() => n[S.settingsKey]).status !== "known_writable")
        return !1;
      const i = G(() => e);
      if (i.status !== "known_writable") return !1;
      const r = n[S.settingsKey], a = { ...i.preferences }, o = () => (n[S.settingsKey] === a && (r === void 0 ? delete n[S.settingsKey] : n[S.settingsKey] = r), !1);
      n[S.settingsKey] = a;
      try {
        const l = t.saveSettingsDebounced();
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
    const t = () => (j.add(this.doc), { status: "ownership_conflict", error: x("context", "command_ownership_conflict") });
    if (j.has(this.doc)) return t();
    try {
      const n = this.baseline, i = e.SlashCommandParser, r = i?.commands, a = r?.hide;
      return n ? n.verified1191 !== !0 || e.executeSlashCommandsWithOptions !== n.execute || i !== n.parser || r !== n.registry || !Object.hasOwn(r, "hide") || !v(a) || a !== n.command || a.callback !== n.callback || typeof a.callback != "function" || a.name !== "hide" || a.isExtension !== !1 || a.isThirdParty !== !1 || n.consistent && !n.consistent() ? t() : { status: "verified_native" } : !v(a) || typeof a.callback != "function" || typeof e.executeSlashCommandsWithOptions != "function" ? { status: "unavailable", error: x("context", "command_unavailable") } : { status: "unverified", reason: "missing_baseline" };
    } catch {
      return t();
    }
  }
  start() {
    this.bindings.nativeConflict && j.add(this.doc), this.bindings.native ? (this.baseline = J.get(this.doc) ?? Object.freeze({ ...this.bindings.native }), this.inspect(this.context()).status === "verified_native" && this.baseline.consistent && J.set(this.doc, this.baseline)) : this.inspect(this.context());
  }
  /** 只允许稳定态复核解除缺失结束事件的退让，不在 START 回调栈内猜测完成。 */
  reconcileGeneration() {
    if (!this.deferred || this.starting || this.context().groupId == null && pe(this.doc))
      return !1;
    const e = m(() => this.bindings.activity?.(), void 0);
    return !e || e.generating !== !1 || e.switching !== !1 || e.swiping !== !1 || !this.sawGeneration && this.bindings.offline && !m(this.bindings.offline, !1) ? !1 : (this.deferred = !1, !0);
  }
  view() {
    const e = this.context(), t = this.account(), n = e.chatId, i = this.gate.epoch, r = m(() => this.bindings.activity?.(), void 0);
    this.deferred && r?.generating === !0 && (this.sawGeneration = !0);
    const a = this.deferred || r?.generating === !0;
    let o = { kind: "none" };
    n && Array.isArray(e.chat) && (e.groupId != null && String(e.groupId) ? o = { kind: "group", groupId: String(e.groupId), chatFile: n, loadEpoch: i } : e.characterId != null && String(e.characterId) && (o = { kind: "single", entityId: String(e.characterId), chatFile: n, loadEpoch: i }));
    const l = o.kind === "single" && (this.gate.phase === "initial" || this.gate.phase === "ready" && C(this.gate.target, L(e, t, this.bindings))) && t.status !== "unknown" && !a && r?.loaded === !0 && r.switching === !1 && r.editing === !1 && r.generating === !1 && r.swiping === !1 && r.otherWriter === !1 && !$(this.doc) && !te(this.doc)?.querySelector(
      ".edit_textarea,.reasoning_edit_textarea,#curEditTextarea,[contenteditable=true]"
    );
    return {
      account: t,
      session: o,
      streaming: a,
      idle: l,
      command: this.inspect(e),
      messages: o.kind === "none" ? [] : e.chat ?? []
    };
  }
  observe(e) {
    const t = [], n = (a) => {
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
      a && t.push(
        ve(this.doc, i, a, o, {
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
        SETTINGS_UPDATED: "layout",
        MORE_MESSAGES_LOADED: "layout",
        CHARACTER_MESSAGE_RENDERED: "layout",
        USER_MESSAGE_RENDERED: "layout"
      };
      for (const [u, h] of Object.entries(l)) {
        const g = r[u], b = (...c) => {
          u === "GENERATION_STARTED" && c[2] === !0 || n(h);
        };
        g && (i.on(g, b), t.push(() => i.removeListener(g, b)));
      }
    }
    return this.bindings.subscribe && t.push(
      this.bindings.subscribe((a) => {
        (a === "session" || a === "account") && this.gate.epoch++, n(a);
      })
    ), () => ue(t);
  }
  /** 仅供已认领当前提交位的核心闭包使用。 */
  dispatch(e) {
    const t = ge(this.doc).state;
    if (!he(e, this) || t.status !== "prechecking" || t.submissionId !== e.id)
      return { invoked: !1, result: Promise.resolve("not_invoked") };
    const { start: n, end: i, view: r } = e, a = this.context(), o = a.executeSlashCommandsWithOptions;
    if (!o || o !== this.baseline?.execute || !e.validAtDispatch(this.view()) || this.inspect(a).status !== "verified_native" || !Number.isSafeInteger(n) || !Number.isSafeInteger(i) || n < 1 || i < n || i >= r.messages.length || a.chat !== r.messages || r.session.kind !== "single" || String(a.characterId) !== r.session.entityId || a.chatId !== r.session.chatFile || a.groupId != null)
      return { invoked: !1, result: Promise.resolve("not_invoked") };
    let l = !1;
    const u = (h) => m(() => this.bindings.isParserError?.(h), !1) === !0 ? "parse_rejected" : "thrown";
    try {
      const h = a.chat.slice(), g = h.slice(n, i + 1), b = o("/hide " + n + "-" + i, {
        handleParserErrors: !1,
        handleExecutionErrors: !1,
        onProgress: (c, d) => {
          d === 1 && c === 1 && (l = !0);
        }
      });
      return {
        invoked: !0,
        result: Promise.resolve(b).then((c) => {
          if (v(c)) {
            if (c.isAborted === !0) return "aborted";
            if (c.isError === !0) return "thrown";
            if (l && c.isAborted === !1 && c.isError === !1) {
              const d = this.view();
              return !T(r, d) || d.messages !== r.messages || d.messages.length !== h.length || !h.every((f, y) => d.messages[y] === f) || g.length !== i - n + 1 || !g.every((f) => f.is_system === !0) ? "outcome_unknown" : "submitted";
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
  xe as H,
  Ee as S,
  pe as a,
  ke as b,
  ae as c,
  fe as d,
  $ as e,
  de as f,
  B as g,
  U as h,
  se as i,
  le as j,
  q as k,
  D as l,
  ge as p,
  T as s,
  Se as v
};
