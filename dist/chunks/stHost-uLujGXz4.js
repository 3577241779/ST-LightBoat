import { c as Fe, b as Be } from "./roots-C2mPVAqH.js";
import { a as E, L as x } from "./contract-DAptxm-C.js";
import { r as m, e as k, a as v, f as b, d as He, b as pe } from "./results-Dtife7gz.js";
import { p as $, n as N } from "./nextPreferences-ukoG65SH.js";
const Y = Object.freeze({
  schemaVersion: 1,
  persistedSafeMode: !1,
  fluidityEnabled: !1,
  typographyEnabled: !1,
  selectedFontId: null,
  fontSizePx: null,
  lineHeight: null
});
function H(s, e, t) {
  return typeof s == "number" && Number.isFinite(s) && s >= e && s <= t;
}
function De(s) {
  return typeof s == "string" && /^[A-Za-z0-9_-]{1,96}$/.test(s);
}
function X(s) {
  try {
    const e = s();
    if (e === void 0)
      return {
        status: "known_writable",
        preferences: Y,
        pageOnlyFallback: !1,
        lastSaveError: null
      };
    if (!m(e) || e.schemaVersion !== 1)
      return {
        status: "unknown_version_readonly",
        detectedVersion: m(e) && typeof e.schemaVersion == "number" ? e.schemaVersion : null,
        preferences: Y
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
        selectedFontId: De(n) ? n : null,
        fontSizePx: H(t, E.fontSizeMinPx, E.fontSizeMaxPx) ? t : null,
        lineHeight: H(i, E.lineHeightMin, E.lineHeightMax) ? i : null
      }
    };
  } catch {
    return {
      status: "unreadable_readonly",
      error: k("config", "config_unreadable"),
      preferences: Y
    };
  }
}
const G = { kind: "system", stack: "sans" }, ge = { kind: "system", stack: "serif" };
function qe(s, e) {
  let t = !1;
  const i = (r) => r.kind !== "local" || e.has(r.id) ? r : (t = !0, G);
  return { layers: {
    global: { ...s.global, font: i(s.global.font) },
    body: { ...s.body, font: s.body.font && i(s.body.font) },
    dialogue: { ...s.dialogue, font: i(s.dialogue.font) },
    unicode: {
      ...s.unicode,
      cjk: i(s.unicode.cjk),
      latin: i(s.unicode.latin),
      digits: i(s.unicode.digits)
    },
    custom: { ...s.custom, font: i(s.custom.font) }
  }, missing: t };
}
function _t(s, e, t) {
  const i = new Map(ve(e, !0).map(({ slot: n, id: r }) => [n, r]));
  return ve(s, !0).some(({ slot: n, id: r }) => !t.has(r) && i.get(n) !== r) ? null : qe(s, t);
}
function Je() {
  return {
    global: { enabled: !1, font: G },
    body: { enabled: !0, font: null },
    dialogue: { enabled: !1, font: ge, bold: !0 },
    unicode: { enabled: !1, cjk: G, latin: G, digits: G },
    custom: { enabled: !1, font: ge, open: "【", close: "】" }
  };
}
function je(s) {
  const e = {
    preset: s,
    gapEm: null,
    indent: !1,
    maxWidthPx: null,
    compactAvatar: !1,
    hideTimestamp: !1,
    softBorder: !1
  };
  switch (s) {
    case "default":
      return e;
    case "novel":
      return {
        ...e,
        gapEm: 1.2,
        indent: !0,
        maxWidthPx: 720,
        compactAvatar: !0,
        hideTimestamp: !0,
        softBorder: !0
      };
    case "soft_eye":
      return { ...e, gapEm: 1.45, maxWidthPx: 680, softBorder: !0 };
    case "compact_mobile":
      return { ...e, gapEm: 0.55, compactAvatar: !0, hideTimestamp: !0 };
    default:
      return null;
  }
}
function $e(s, e) {
  if (!m(e) || Object.keys(e).some((l) => l === "preset" || !Object.hasOwn(s, l)))
    return null;
  const { preset: t, gapEm: i, maxWidthPx: n, indent: r, compactAvatar: o, hideTimestamp: a, softBorder: c } = {
    ...s,
    ...e
  };
  return i !== null && !H(i, 0.4, 2) || n !== null && !H(n, 560, 960) || ![r, o, a, c].every((l) => typeof l == "boolean") ? null : { preset: t, gapEm: i, maxWidthPx: n, indent: r, compactAvatar: o, hideTimestamp: a, softBorder: c };
}
function R(s) {
  const { kind: e } = s;
  if (e === "local") {
    const t = s.id;
    if (De(t)) return { kind: e, id: t };
  }
  if (e === "system") {
    const t = s.stack;
    if (t === "serif" || t === "sans" || t === "mono") return { kind: e, stack: t };
  }
  throw Error();
}
function P(s) {
  if (typeof s != "boolean") throw Error();
  return s;
}
function me(s) {
  if (typeof s != "string" || !s || s.length > 16 || !/^[\p{P}\p{S}]+$/u.test(s) || /[<>\\]/.test(s))
    throw Error();
  return s;
}
function Ye(s) {
  return v(() => {
    const { global: e, body: t, dialogue: i, unicode: n, custom: r } = s;
    return {
      global: { enabled: P(e.enabled), font: R(e.font) },
      body: { enabled: P(t.enabled), font: t.font === null ? null : R(t.font) },
      dialogue: { enabled: P(i.enabled), font: R(i.font), bold: P(i.bold) },
      unicode: {
        enabled: P(n.enabled),
        cjk: R(n.cjk),
        latin: R(n.latin),
        digits: R(n.digits)
      },
      custom: {
        enabled: P(r.enabled),
        font: R(r.font),
        open: me(r.open),
        close: me(r.close)
      }
    };
  }, null);
}
const ce = {
  cjk: "U+2E80-2FFF,U+3040-30FF,U+3100-312F,U+3400-4DBF,U+4E00-9FFF,U+AC00-D7AF,U+F900-FAFF,U+20000-323AF",
  latin: "U+0041-005A,U+0061-007A,U+00C0-024F,U+1E00-1EFF,U+FF21-FF3A,U+FF41-FF5A",
  digits: "U+0021-0040,U+005B-0060,U+007B-007E,U+2000-206F,U+3000-303F,U+FF01-FF20,U+FF3B-FF40,U+FF5B-FF65"
}, Xe = { sans: "system-ui,sans-serif", serif: "Georgia,serif", mono: "ui-monospace,monospace" }, Ze = {
  sans: 'local("Arial"),local("Microsoft YaHei"),local("PingFang SC"),local("Noto Sans CJK SC")',
  serif: 'local("Georgia"),local("SimSun"),local("Songti SC"),local("Noto Serif CJK SC")',
  mono: 'local("Consolas"),local("Menlo"),local("Noto Sans Mono CJK SC")'
}, le = ["cjk", "latin", "digits"];
function ve(s, e = !1) {
  const t = [];
  for (const i of ["global", "body", "dialogue", "custom", ...le]) {
    const n = i === "cjk" || i === "digits" || i === "latin", r = n ? s.unicode[i] : s[i].font;
    r?.kind === "local" && (e || (n ? s.unicode.enabled : s[i].enabled)) && t.push({ slot: i, id: r.id, family: j(i, r), ...n ? { range: ce[i] } : {} });
  }
  return t;
}
function j(s, e) {
  return e.kind === "local" ? "st-lightboat-layer-" + (s in ce ? s : "full") + "-" + e.id : Xe[e.stack];
}
function Me(s, e) {
  return e.kind === "local" ? j(s, e) : "st-lightboat-" + s + "-" + e.stack;
}
function wt(s) {
  const { unicode: e, body: t, global: i } = s.layers, n = e.enabled ? le.map((r) => Me(r, e[r])) : [];
  return t.enabled && (t.font ? n.push(j("body", t.font)) : s.appliedFontId && n.push("st-lightboat-font-" + s.appliedFontId)), i.enabled && n.length && n.push("var(--lb-safe-font)"), e.enabled && !i.enabled && (!t.enabled || !t.font && !s.appliedFontId) && n.push("sans-serif"), n.join(",");
}
function kt(s, e) {
  try {
    const t = '32px "' + e + '"';
    if (!s.fonts?.check) return "registered_unverified";
    if (!s.fonts.check(t, "汉字Aa中iiiWWW09")) return "fallback_suspected";
    const i = s.createElement("canvas").getContext("2d");
    if (!i) return "registered_unverified";
    let n = 0;
    for (const r of ["汉字", "中文", "Aa", "iii", "WWW", "012", "789"]) {
      i.font = "32px sans-serif";
      const o = i.measureText(r).width;
      i.font = t + ", sans-serif";
      const a = i.measureText(r).width;
      if (!Number.isFinite(a) || a <= 0 || !(o > 0)) return "registered_unverified";
      Math.abs(a - o) > 0.1 && n++;
    }
    return n >= 2 ? "verified_glyphs" : "registered_unverified";
  } catch {
    return "registered_unverified";
  }
}
const T = "data-lb-typo-scope", q = "data-lb-typo-layer";
function Qe(s, e) {
  const { global: t, dialogue: i, unicode: n, custom: r } = s.layers, o = s.reading, a = "#chat > .mes[" + T + '="' + e + '"]:not(#bg_tabs *)', c = a + " > .mes_block > .mes_text", l = c + " > p", u = [];
  if (t.enabled) {
    const h = a + ' > .mes_block > .ch_name .name_text[class="name_text"]', p = "#top-settings-holder .inline-drawer-header > b[data-i18n]:not([class]):not(#bg_tabs *):not(#chat *)", d = ':not(:has(*)):not([role],[contenteditable],[tabindex],button *,a *,[class*="fa-"] *,[class*="material-icons"] *,.TH-render *,[data-th-render] *)';
    u.push(
      h + d + "," + p + d + "," + l + "{--lb-safe-font:" + j("global", t.font) + ";font-family:var(--lb-safe-font)}"
    );
  }
  if (n.enabled)
    for (const h of le) {
      const p = n[h];
      p.kind === "system" && u.push(
        "@font-face{font-family:" + Me(h, p) + ";src:" + Ze[p.stack] + ";unicode-range:" + ce[h] + ";font-display:swap}"
      );
    }
  return i.enabled && u.push(
    l + " > span[" + q + '="dialogue"]{font-family:' + j("dialogue", i.font) + (i.bold ? ";font-weight:600" : "") + "}"
  ), r.enabled && u.push(l + " > span[" + q + '="custom"]{font-family:' + j("custom", r.font) + "}"), o.maxWidthPx !== null && u.push(c + "{max-width:" + o.maxWidthPx + "px;margin-inline:auto}"), o.gapEm !== null && u.push(l + "{margin-block:" + o.gapEm + "em}"), o.indent && u.push(l + "{text-indent:2em}"), o.compactAvatar && u.push(a + " > .mesAvatarWrapper > .avatar{max-width:32px;max-height:32px}"), o.hideTimestamp && u.push(
    a + ' > .mes_block > .ch_name .timestamp:is(small[class="timestamp"]:not(:has(*))):not([role],[tabindex],[contenteditable]){display:none}'
  ), o.softBorder && u.push(a + "{border-color:transparent}"), u.join(`
`);
}
const et = [
  ["“", "”"],
  ["‘", "’"],
  ["「", "」"],
  ["『", "』"],
  ["«", "»"]
];
function tt(s, e) {
  const t = [];
  if (s.length > 16384) return t;
  const i = (n, r, o) => {
    let a = 0;
    for (; a < s.length && t.length <= 96; ) {
      const c = s.indexOf(n, a);
      if (c < 0) break;
      const l = s.indexOf(r, c + n.length);
      if (l < 0) break;
      a = l + r.length, l > c + n.length && t.push({ from: c, to: a, kind: o });
    }
  };
  if (e.custom.enabled && i(e.custom.open, e.custom.close, "custom"), e.dialogue.enabled) for (const [n, r] of et) i(n, r, "dialogue");
  return t.length > 96 ? [] : t.sort((n, r) => n.from - r.from);
}
function st(s, e) {
  const t = s.firstChild;
  if (!(t instanceof Text) || t.nextSibling) return;
  const i = t.data, n = tt(i, e);
  if (!n.length) return;
  const r = s.ownerDocument, o = [], a = r.createDocumentFragment();
  let c = 0;
  for (const { from: u, to: h, kind: p } of n) {
    if (u < c) continue;
    u > c && a.append(i.slice(c, u));
    const d = r.createElement("span");
    d.setAttribute(q, p), d.textContent = i.slice(u, h), o.push(d), a.append(d), c = h;
  }
  c < i.length && a.append(i.slice(c));
  const l = Array.from(a.childNodes);
  return s.replaceChild(a, t), { p: s, original: t, nodes: l, wraps: o };
}
function Ge(s, e) {
  return s.length === e.length && e.every((t, i) => s[i] === t);
}
function it({ p: s, original: e, nodes: t, wraps: i }) {
  if (!e.parentNode && Ge(s.childNodes, t) && s.textContent === e.data && i.every((n) => n.childNodes.length === 1 && n.firstChild instanceof Text)) {
    let n = function(l, u) {
      if (!l) return null;
      if (!s.contains(l)) return [l, u];
      const h = s.ownerDocument.createRange();
      return h.selectNodeContents(s), h.setEnd(l, u), [e, h.toString().length];
    };
    const r = s.ownerDocument.getSelection(), o = r && !r.isCollapsed && (s.contains(r.anchorNode) || s.contains(r.focusNode)), a = o && n(r.anchorNode, r.anchorOffset), c = o && n(r.focusNode, r.focusOffset);
    s.replaceChildren(e), s.normalize(), a && c && v(() => r?.setBaseAndExtent(...a, ...c), void 0);
  } else {
    for (const n of i) n.parentNode && n.replaceWith(...Array.from(n.childNodes));
    s.childElementCount || s.normalize();
  }
}
class Et {
  rows = /* @__PURE__ */ new Map();
  owned = /* @__PURE__ */ new WeakSet();
  pending = /* @__PURE__ */ new WeakMap();
  sheet;
  token = "lb-" + Math.random().toString(36).slice(2);
  css = "";
  profile = null;
  splitting = !1;
  owns(e) {
    return this.owned.has(e) && e.localName === "span" && e.attributes.length === 1 && e.hasAttribute(q) && !e.childElementCount;
  }
  consumes(e) {
    if (e.attributeName === T && e.target instanceof HTMLElement)
      return e.target.getAttribute(T) === (this.rows.has(e.target) ? this.token : null);
    if (e.type !== "childList") return !1;
    const t = this.pending.get(e.target);
    return !t || e.removedNodes.length !== 1 || e.removedNodes[0] !== t.original || !Ge(e.addedNodes, t.nodes) ? !1 : (this.pending.delete(e.target), !0);
  }
  prepare(e, t, i) {
    e.userEnabled && (this.splitting !== i && (this.clear(), this.splitting = i), this.profile !== e.layers && (this.css = Qe(e, this.token), this.profile = e.layers), e.layers.global.enabled && this.attach(t));
  }
  attach(e) {
    if (this.sheet) return;
    const t = e.createElement("style");
    t.setAttribute("data-lb-typography", this.token), t.textContent = this.css, this.sheet = t, e.head.append(t);
  }
  apply(e, t) {
    const i = this.profile;
    if (!t.length || !this.css || !i) {
      this.release(e);
      return;
    }
    if (this.rows.has(e) || e.hasAttribute(T)) return;
    const n = [];
    if (this.rows.set(e, n), this.attach(e.ownerDocument), e.setAttribute(T, this.token), !this.splitting) return;
    let r = 256, o = 32768;
    for (const a of t) {
      if (o -= a.textContent?.length ?? 0, o < 0 || r < 96) break;
      const c = st(a, i);
      if (c) {
        r -= c.wraps.length, this.pending.set(a, c), n.push(c);
        for (const l of c.wraps) this.owned.add(l);
      }
    }
  }
  release(e) {
    const t = this.rows.get(e);
    if (t) {
      this.rows.delete(e), e.getAttribute(T) === this.token && e.removeAttribute(T);
      for (const i of t) {
        this.pending.delete(i.p);
        for (const n of i.wraps) this.owned.delete(n);
        it(i);
      }
      !this.rows.size && !this.profile?.global.enabled && (this.sheet?.remove(), this.sheet = void 0);
    }
  }
  clear() {
    for (const e of this.rows.keys()) this.release(e);
    this.profile = null, this.css = "", this.sheet?.remove(), this.sheet = void 0;
  }
}
const W = "st_lightboat_profile_v3", St = (s) => ({
  accountKey: s,
  defaultsRevision: 0,
  onboardingVersion: 0,
  avatarPolicy: "inherit",
  reading: { layers: Je(), options: je("default") }
});
function nt(s) {
  return s === "inherit" || s === "off" || s === "on";
}
function We(s, e = 0) {
  if (s === null || typeof s == "boolean") return !0;
  if (typeof s == "number") return Number.isFinite(s);
  if (typeof s == "string") return s.length <= 256;
  if (!s || typeof s != "object" || e > 9) return !1;
  const t = Array.isArray(s), i = Object.getPrototypeOf(s);
  if (t ? s.length > 64 || i !== Object.getPrototypeOf([]) : i !== Object.getPrototypeOf({}) && i !== null)
    return !1;
  const n = Reflect.ownKeys(s);
  return (t ? n.length !== s.length + 1 : n.length > 12) ? !1 : n.every((r) => {
    if (typeof r != "string" || ["__proto__", "constructor", "prototype"].includes(r)) return !1;
    if (t && r === "length") return !0;
    const o = Object.getOwnPropertyDescriptor(s, r);
    return !!o?.enumerable && "value" in o && We(o.value, e + 1);
  });
}
function ue(s, e) {
  if (s === e) return !0;
  if (!s || !e || typeof s != "object" || typeof e != "object" || Array.isArray(s) !== Array.isArray(e))
    return !1;
  const t = Object.keys(s);
  return t.length === Object.keys(e).length && t.every((i) => Object.hasOwn(e, i) && ue(Reflect.get(s, i), Reflect.get(e, i)));
}
function se(s) {
  return v(() => {
    if (!We(s) || !m(s) || s.schemaVersion !== 3 || !Array.isArray(s.accounts))
      return null;
    const e = s.revision;
    if (typeof e != "number" || !Number.isSafeInteger(e) || e < 0) return null;
    const t = [];
    for (const n of s.accounts) {
      if (!m(n) || !m(n.reading)) return null;
      const r = n.accountKey, o = n.avatarPolicy;
      if (typeof r != "string" || !(r === "single" || /^multi:[^\r\n]+$/.test(r) && r.slice(6) === r.slice(6).trim() && r !== "multi:default-user") || t.some((g) => g.accountKey === r) || !nt(o))
        return null;
      const a = Ye(n.reading.layers), c = n.reading.options;
      if (!a || !m(c)) return null;
      const { preset: l, ...u } = c, h = je(l), p = h && $e(h, u);
      if (!p) return null;
      const d = n.defaultsRevision, f = n.onboardingVersion;
      if (d !== 0 && d !== 1 || f !== 0 && f !== 1)
        return null;
      t.push({
        accountKey: r,
        defaultsRevision: d,
        onboardingVersion: f,
        avatarPolicy: o,
        reading: { layers: a, options: p }
      });
    }
    const i = { schemaVersion: 3, revision: e, accounts: t };
    return ue(i, s) ? i : null;
  }, null);
}
function Ke(s) {
  return s ? v(() => {
    const e = Object.getOwnPropertyDescriptor(s, W);
    if (e && (!("value" in e) || !e.enumerable) || !e && W in s) return null;
    const t = e ? se(e.value) : { schemaVersion: 3, revision: 0, accounts: [] };
    return t ? {
      bag: s,
      ref: e?.value,
      value: t,
      existing: !!e || ["st_lightboat", "st_lightboat_next_v1", "st_lightboat_archive_v1"].some((i) => i in s)
    } : null;
  }, null) : null;
}
function ye(s, e) {
  if (e !== s.bag) return !1;
  const t = Ke(e);
  return t !== null && t.ref === s.ref && ue(s.value, t.value);
}
function be(s) {
  return s.slice(0, 320).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, E.messageSnippetMaxChars);
}
function M(s) {
  const e = s.extra;
  return m(e) && ("tool_invocations" in e || "tool_call_id" in e || "tool_calls" in e);
}
function he(s, e = !1) {
  const t = s?.is_system === !0 || s?.is_hidden === !0, i = s?.extra, n = s?.swipes, r = s?.swipe_id, o = Array.isArray(n) ? typeof r == "number" && Number.isSafeInteger(r) && r >= 0 && r < n.length && n[r] === s?.mes : n === void 0 && (r === void 0 || r === 0);
  return { ordinary: !!s && (e ? s.is_system === !0 : s.is_system === !1 || s.is_system === void 0) && (s.is_hidden === void 0 || s.is_hidden === !1) && typeof s.is_user == "boolean" && typeof s.mes == "string" && !!s.mes.trim() && (i === void 0 || m(i) && i.type == null && !M(s)) && o, hidden: t };
}
function ie(s, e) {
  const { ordinary: t, hidden: i } = he(s[e]);
  if (i) return "hidden";
  if (!t) return "special";
  const n = s[e - 1], r = s[e + 1];
  return e > 0 && !(n && M(n)) && !(r && M(r)) ? "eligible" : "visible";
}
function K(s, e) {
  return ie(s, e) === "eligible";
}
function _e(s, e) {
  const t = s[e], i = s[e - 1], n = s[e + 1], r = t?.extra;
  return e > 0 && t?.is_system === !0 && t.name !== "SillyTavern System" && !(m(r) && (r.swipeable === !1 || r.uses_system_ui === !0 || r.isSmallSys === !0)) && he(t, !0).ordinary && !(i && M(i)) && !(n && M(n));
}
function A(s, e) {
  const t = s.session, i = e.session;
  return (s.account.status === "unknown" ? e.account.status === "unknown" : e.account.status !== "unknown" && s.account.accountKey === e.account.accountKey) && t.kind === i.kind && (t.kind === "none" || i.kind !== "none" && t.chatFile === i.chatFile && t.loadEpoch === i.loadEpoch && (t.kind === "single" ? i.kind === "single" && t.entityId === i.entityId : i.kind === "group" && t.groupId === i.groupId));
}
function O(s) {
  const e = m(s?.extra) ? s.extra : void 0, t = typeof s?.swipe_id == "number" ? s.swipe_id : 0;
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
    s && M(s),
    he(s).ordinary
  ];
}
function ne(s, e) {
  return s.length === e.length && s.every((t, i) => Object.is(t, e[i]));
}
const we = { mode: "manual_remind", keep: E.defaultKeepRecentN, threshold: 10 };
function J(s) {
  return typeof s == "number" && Number.isSafeInteger(s) && s >= 1 && s <= E.maxKeepRecentN;
}
function Ue(s, e) {
  return m(s) && J(s.keep) && J(s.threshold) && (s.mode === "manual_remind" || e && s.mode === "auto_step");
}
function ke(s, e) {
  return m(s) && Object.keys(s).length === 3 && Ue(s, e);
}
function Ee(s) {
  return Array.isArray(s) && s.every((e) => m(e) && typeof e.id == "string") && new Set(s.map((e) => e.id)).size === s.length;
}
function rt(s) {
  return !m(s) || s.version !== 1 || !Ee(s.people) ? !1 : s.people.every(
    (e) => ke(e.defaults, !1) && Ee(e.chats) && e.chats.every(
      (t) => (t.profile === null || ke(t.profile, !0)) && Array.isArray(t.pins) && t.pins.every(
        (i) => m(i) && typeof i.fingerprint == "string" && /^\d+:[01]:[a-f0-9]{32}$/.test(i.fingerprint) && typeof i.originalIndex == "number" && Number.isSafeInteger(i.originalIndex) && i.originalIndex > 0
      )
    )
  );
}
function L(s, e) {
  let t = e;
  for (let i = 0; i < s.length; i++) t = Math.imul(t ^ s.charCodeAt(i), 16777619);
  return (t >>> 0).toString(16).padStart(8, "0");
}
function Se(s) {
  const e = typeof s.mes == "string" ? s.mes : "", t = typeof s.name == "string" ? s.name : "";
  return e.length + ":" + (s.is_user ? "1" : "0") + ":" + L(t, 2166136261) + L(e.slice(0, 96), 7) + L(e.slice(-96), 13) + L(e, 31);
}
const z = /* @__PURE__ */ new WeakSet();
class ot {
  constructor(e, t, i, n, r) {
    this.host = e, this.channel = t, this.notify = i, this.run = n, this.occupied = r;
  }
  scope = null;
  target = "";
  source;
  data = { version: 1, people: [] };
  person = { id: "", defaults: we, chats: [] };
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
    return this.valid && !!this.scope && !z.has(this.host.doc);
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
    const t = this.key(e), i = this.settings, n = !this.before, r = t !== this.target, o = !!this.chat.profile, a = !this.before || !A(this.before, e) || t !== this.target || this.before.messages !== e.messages;
    this.before = e, a && (this.cancel(), this.known = new WeakSet(e.messages.filter(m)), this.scope = t ? Symbol() : null, this.stage = null), this.target = t;
    const c = this.host.archiveValue();
    this.source = c;
    const l = rt(c) ? c : null;
    this.valid = c === void 0 || !!l, this.data = l ?? { version: 1, people: [] };
    const u = U(e.account) ?? "";
    this.person = this.data.people.find((g) => g.id === u) ?? { id: u, defaults: we, chats: [] }, this.chat = this.person.chats.find((g) => g.id === t) ?? { id: t, profile: null, pins: [] };
    let h = "";
    try {
      h = this.currentStamp(e);
    } catch {
      this.valid = !1;
    }
    this.revision !== h && (this.cancel(), !a && t && (this.scope = Symbol()), this.settings.mode === "auto_step" && (this.known = new WeakSet(e.messages.filter(m)))), this.revision = h;
    const p = new Set(this.chat.pins.map((g) => g.fingerprint));
    this.pinned = /* @__PURE__ */ new Set();
    let d = this.settings.keep;
    this.count = 0;
    const f = new Set(this.chat.pins.map((g) => Number(g.fingerprint.split(":", 1)[0])));
    for (let g = e.messages.length - 1; g > 0; g--) {
      if (!K(e.messages, g)) continue;
      const y = e.messages[g];
      typeof y.mes == "string" && f.has(y.mes.length) && p.has(Se(y)) && this.pinned.add(g), d > 0 ? d-- : this.pinned.has(g) || this.count++;
    }
    return n || i.keep !== this.settings.keep || o !== !!this.chat.profile || i.mode !== this.settings.mode || r && (o || !!this.chat.profile || !!this.source);
  }
  state(e) {
    const t = this.scope && e.session.kind === "single" && this.before && A(this.before, e), i = t && this.valid ? this.count : 0;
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
      saving: z.has(this.host.doc),
      pending: !!this.reply || this.busy,
      autoFuse: this.channel.autoFuse,
      lastAutoStage: this.stage
    };
  }
  async update(e, t, i = this.person.defaults) {
    const n = this.host.view(), r = this.settings.mode === "auto_step" && t.profile?.mode !== "auto_step";
    if (!this.live || !e || this.scope !== e || !this.writable || !this.current(n) || !n.idle && !r || this.channel.state.status !== "idle" || this.busy)
      return b("context", "stale_expired");
    this.cancel();
    const o = {
      ...this.person,
      defaults: i,
      chats: [...this.person.chats.filter((c) => c.id !== t.id), t]
    }, a = {
      version: 1,
      people: [...this.data.people.filter((c) => c.id !== o.id), o]
    };
    z.add(this.host.doc);
    try {
      const c = this.host.saveArchive(this.source, a);
      return this.notify(!0), await c ? this.live && A(n, this.host.view()) ? He : b("context", "stale_expired") : (r && this.fuse("access_denied"), b("context", "access_denied"));
    } catch {
      return r && this.fuse("access_denied"), b("context", "access_denied");
    } finally {
      z.delete(this.host.doc), this.live && this.notify(!0);
    }
  }
  pin(e, t) {
    if (!K(t.messages, e)) return Promise.resolve(b("context", "invalid_input"));
    const i = Se(t.messages[e]), n = this.chat.pins.filter((r) => r.fingerprint !== i);
    return n.length === this.chat.pins.length && n.push({ fingerprint: i, originalIndex: e }), this.update(this.scope, { ...this.chat, pins: n });
  }
  clear(e) {
    return this.update(e, { ...this.chat, pins: [] });
  }
  defaults(e) {
    return !e || !J(e.keep) || !J(e.threshold) || "mode" in e ? Promise.resolve(b("context", "invalid_input")) : this.update(this.scope, this.chat, {
      mode: "manual_remind",
      keep: e.keep,
      threshold: e.threshold
    });
  }
  configure(e) {
    if (!e) return Promise.resolve(b("context", "invalid_input"));
    if (e.mode === "inherit") return this.update(e.scope, { ...this.chat, profile: null });
    const { mode: t, keep: i, threshold: n } = e;
    return !Ue(e, !0) || t === "auto_step" && (e.authorized !== !0 || this.channel.autoFuse || this.host.view().command.status !== "verified_native") ? Promise.resolve(b("context", "access_denied")) : this.update(e.scope, { ...this.chat, profile: { mode: t, keep: i, threshold: n } });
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
    const r = n.messages.length - 1, o = n.messages[r];
    if (t === "MESSAGE_RECEIVED") {
      if (this.cancel(), !o || i?.[0] !== r || i[1] !== "normal" || o.is_user !== !1 || !K(n.messages, r) || this.known.has(o))
        return;
      if (this.known.add(o), !this.host.completedReply(r)) return this.fuse("user_cancelled");
      this.reply = {
        expires: Date.now() + 3e4,
        view: n,
        id: r,
        signature: n.messages.map(O),
        token: this.scope,
        received: !0
      };
      const a = this.reply;
      this.timer = setTimeout(() => {
        this.reply === a && (this.cancel(), this.live && this.notify());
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
        if (Date.now() >= e.expires || this.scope !== e.token || !A(e.view, t) || e.view.messages !== t.messages || t.messages.length !== e.id + 1 || !i || !e.signature.every((r, o) => ne(r, O(t.messages[o]))) || this.channel.autoFuse || this.settings.mode !== "auto_step" || this.occupied()) return;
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
function V(s) {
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
function Z(s, e, t, i = /* @__PURE__ */ new Set()) {
  const n = /* @__PURE__ */ new Set(), r = [];
  let o = null;
  if (s.session.kind === "single" && e !== null) {
    const a = [];
    for (let u = 1; u < s.messages.length; u++) K(s.messages, u) && a.push(u);
    const c = Math.max(0, a.length - e);
    for (const u of a.slice(0, c))
      i.has(u) || (n.add(u), !t.has(u) && (!r.length || r.at(-1) === u - 1) && r.push(u));
    const l = [...t].filter((u) => n.has(u)).length;
    o = {
      eligibleCountM: a.length,
      keepRecentN: e,
      olderTotalCount: n.size,
      excludedCount: l,
      firstSegmentCountC: r.length,
      unshownOlderCount: n.size - l - r.length,
      indexZeroPresent: s.messages.length > 0
    };
  }
  return { older: n, first: r, stats: o };
}
const Le = /* @__PURE__ */ new WeakSet();
function at(s, e) {
  return Le.delete(s) && s.host === e;
}
let F = 0;
const B = (s) => ({ stage: "not_invoked", executorInvoked: !1, error: k("context", s) }), Q = (s) => ({ ok: !0, data: s });
class xt {
  constructor(e, t, i, n) {
    this.host = e, this.channel = t, this.owner = i, this.publish = n, this.archive = new ot(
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
    return !this.archive.current(e) || !A(this.snapshot, e) || e.session.kind !== "none" && this.snapshot.messages !== e.messages || this.classes.length !== e.messages.length ? !1 : this.intent ? this.current(this.intent, e) : this.classes.every((t, i) => t === ie(e.messages, i)) && (!this.stamps.length || this.stamps.every((t, i) => ne(t, O(e.messages[i]))));
  }
  downgrade(e) {
    if (this.restore.status === "ready" && (!e.idle || e.unhide.status !== "verified_native")) {
      const { confirmationToken: i, ...n } = this.restore;
      return this.restore = {
        ...n,
        status: "readonly",
        previewRevision: ++F,
        error: k("context", V({ ...e, command: e.unhide }))
      }, !0;
    }
    const t = this.preview;
    return t.status !== "ready_single" && t.status !== "ready_batch" || e.command.status === "verified_native" && e.idle && this.archive.writable ? !1 : (this.preview = {
      status: "readonly_preview",
      mode: t.mode,
      previewRevision: ++F,
      stats: t.stats,
      items: t.mode === "batch" ? t.items : [t.item],
      targetRange: t.targetRange,
      error: k("context", V(e))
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
    this.intent = null, this.last = null, this.excluded.clear(), this.archive.sync(t) && (this.n = this.archive.settings.keep, this.raw = String(this.n)), this.restore = { status: "idle" }, this.stamps = this.archive.protected.size || this.archive.state(t).pinCount ? t.messages.map(O) : [], this.snapshot = t, this.classes = Array.from(t.messages, (i, n) => ie(t.messages, n)), this.data = Z(t, this.n, this.excluded, this.archive.protected), this.preview = t.session.kind === "none" ? { status: "no_chat" } : t.session.kind === "group" ? { status: "group_readonly" } : this.n ? "previewRevision" in this.preview ? { status: "expired", expiredRevision: this.preview.previewRevision, reason: "stale_expired" } : { status: "idle" } : { status: "invalid_n", reason: "invalid_input" };
  }
  input(e) {
    if (e === this.raw) return;
    this.archive.cancel(), this.raw = e;
    const t = Number(e);
    this.n = /^\d+$/.test(e) && Number.isSafeInteger(t) && t >= 1 && t <= E.maxKeepRecentN ? t : null, this.invalidate(), this.publish();
  }
  blocked(e, t = this.host.view()) {
    return t.session.kind === "group" ? "group_readonly" : this.archive.protected.has(e) ? "pinned" : this.n ? K(t.messages, e) ? this.data.older.has(e) ? this.excluded.has(e) ? "excluded_in_batch" : this.channel.state.status !== "idle" ? "submission_busy" : t.command.status === "unverified" ? "command_unverified" : t.command.status === "unavailable" ? "command_unavailable" : t.command.status === "ownership_conflict" ? "command_ownership_conflict" : t.idle && this.archive.writable ? null : "host_not_idle" : "in_keep_set" : "ineligible" : "invalid_n";
  }
  open(e) {
    if (!this.live || this.channel.state.status !== "idle") return b("context", "busy");
    const t = this.host.view(), i = t.session;
    this.automatic || this.archive.cancel(), (!this.fresh(t) || this.restore.status !== "idle") && this.invalidate(), this.data = Z(t, this.n, this.excluded, this.archive.protected);
    const { first: n, older: r, stats: o } = this.data, a = e !== void 0;
    if (i.kind !== "single" || !this.n || !o || a && (!r.has(e) || this.excluded.has(e))) {
      const d = a ? this.blocked(e, t) : null;
      return this.intent && !this.current(this.intent, t) && this.invalidate(), this.publish(), b(
        "context",
        d === "in_keep_set" || d === "excluded_in_batch" ? d : "invalid_input"
      );
    }
    this.operation++, this.intent = null;
    const c = a ? [e] : n;
    if (!c.length)
      return this.preview = {
        status: "no_candidates",
        previewRevision: ++F,
        stats: o,
        reason: "no_candidates"
      }, this.publish(), b("context", "invalid_input");
    const l = ++F, u = c.map((d) => {
      const f = t.messages[d];
      return {
        originalIndex: d,
        authorName: typeof f.name == "string" ? be(f.name) : "",
        snippet: be(String(f.mes))
      };
    }), h = { start: c[0], end: c.at(-1) }, p = new Set(t.messages).size === t.messages.length;
    if (t.command.status !== "verified_native" || !t.idle || !p || !this.archive.writable) {
      const d = p ? V(t) : "ownership_conflict";
      this.preview = {
        status: "readonly_preview",
        mode: a ? "single" : "batch",
        stats: o,
        previewRevision: l,
        items: u,
        targetRange: h,
        error: k("context", d)
      };
    } else {
      const d = {
        stats: o,
        previewRevision: l,
        confirmationToken: Symbol(),
        sessionSummary: {
          kind: "single",
          entityLabel: i.entityId,
          chatFile: i.chatFile,
          loadEpoch: i.loadEpoch
        },
        disclaimerText: x.hideConfirmDisclaimer
      };
      this.preview = a ? {
        ...d,
        status: "ready_single",
        mode: "single",
        targetIndex: e,
        targetRange: h,
        targetCount: 1,
        item: u[0]
      } : {
        ...d,
        status: "ready_batch",
        mode: "batch",
        targetRange: h,
        targetCount: u.length,
        items: u,
        excludedOriginalIndices: [...this.excluded]
      };
    }
    return this.intent = {
      view: t,
      indices: c,
      stamps: t.messages.map(O),
      n: this.n,
      excluded: new Set(this.excluded)
    }, this.last = null, this.automatic || this.publish(), { ok: !0, data: l };
  }
  current(e, t) {
    return this.archive.current(t) && A(e.view, t) && e.view.messages === t.messages && e.n === (this.n ?? 0) && e.excluded.size === this.excluded.size && [...this.excluded].every((i) => e.excluded.has(i)) && e.stamps.length === t.messages.length && e.stamps.every((i, n) => ne(i, O(t.messages[n])));
  }
  exclude(e, t) {
    const i = this.preview;
    if (!this.intent || !("previewRevision" in i) || i.previewRevision !== e || !("mode" in i) || i.mode !== "batch" || !this.data.older.has(t) || this.channel.state.status !== "idle")
      return b("context", "stale_expired");
    if (!this.current(this.intent, this.host.view()))
      return this.invalidate(), this.publish(), b("context", "stale_expired");
    if (this.excluded.has(t)) this.excluded.delete(t);
    else if (this.intent.indices.includes(t)) this.excluded.add(t);
    else return b("context", "invalid_input");
    return this.intent = null, this.open();
  }
  cancel(e) {
    "previewRevision" in this.preview && this.preview.previewRevision === e && (this.invalidate(), this.publish());
  }
  async autoStep() {
    if (this.intent || this.automatic || !this.live) return b("context", "busy");
    this.automatic = !0;
    try {
      this.invalidate(), this.n = this.archive.settings.keep, this.raw = String(this.n);
      const e = this.open(), t = this.preview;
      return !e.ok || t.status !== "ready_batch" ? b("context", "access_denied") : await this.submit({
        confirmationToken: t.confirmationToken,
        previewRevision: t.previewRevision
      });
    } finally {
      this.automatic = !1;
    }
  }
  openRestore(e) {
    if (!this.live || this.channel.state.status !== "idle") return b("context", "busy");
    this.archive.cancel(), this.invalidate();
    const t = this.host.view(), i = t.session;
    if (i.kind !== "single") return b("context", "access_denied");
    const n = [];
    for (let a = 1; a < t.messages.length; a++)
      if ((e === void 0 || e === a) && _e(t.messages, a)) n.push(a);
      else if (n.length) break;
    if (!n.length)
      return this.publish(), b("context", "invalid_input");
    const r = ++F, o = {
      previewRevision: r,
      mode: e === void 0 ? "batch" : "single",
      targetRange: { start: n[0], end: n.at(-1) },
      targetCount: n.length,
      chatFile: i.chatFile,
      loadEpoch: i.loadEpoch
    };
    return this.restore = t.idle && t.unhide.status === "verified_native" && new Set(t.messages).size === t.messages.length ? { ...o, status: "ready", confirmationToken: Symbol() } : { ...o, status: "readonly", error: k("context", V({ ...t, command: t.unhide })) }, this.intent = { view: t, indices: n, stamps: t.messages.map(O), n: this.n ?? 0, excluded: /* @__PURE__ */ new Set() }, this.publish(), { ok: !0, data: r };
  }
  async submit(e, t = "hide") {
    if (!e || typeof e != "object") return b("context", "invalid_input");
    const i = Reflect.ownKeys(e).some(
      (f) => f !== "confirmationToken" && f !== "previewRevision"
    ), n = e.confirmationToken, r = e.previewRevision, o = t === "hide" ? this.preview : this.restore, a = this.intent;
    if (!this.live || !a || o.status !== "ready_single" && o.status !== "ready_batch" && o.status !== "ready" || n !== o.confirmationToken || r !== o.previewRevision)
      return Q(B("confirmation_consumed"));
    if (i)
      return this.invalidate(), this.publish(), b("context", "invalid_input");
    const c = this.channel.claim(this.owner);
    if (!c) return Q(B("busy"));
    this.intent = null, t === "hide" && (this.preview = { status: "expired", expiredRevision: r, reason: "confirmation_consumed" }), this.restore = { status: "idle" }, this.last = null;
    const { start: l, end: u } = o.targetRange;
    let h = B("stale_expired"), p = !1, d = this.operation;
    try {
      const f = this.host.view(), g = Z(f, this.n, this.excluded, this.archive.protected), y = o.status === "ready" ? a.indices.every((w, _) => w === l + _ && _e(f.messages, w)) : this.archive.writable && (o.mode === "batch" ? g.first.length === o.targetCount && g.first.every((w, _) => w === l + _) : g.older.has(l) && !this.excluded.has(l) && l === u && l === o.targetIndex);
      if ((t === "hide" ? f.command : f.unhide).status !== "verified_native")
        h = B("command_ownership_conflict");
      else if (this.live && f.idle && this.current(a, f) && y && o.targetCount === u - l + 1) {
        const w = Object.freeze({
          command: t,
          host: this.host,
          view: f,
          id: c,
          start: l,
          end: u,
          validAtDispatch: (I) => this.live && I.idle && (t === "unhide" || this.archive.writable) && this.current(a, I)
        });
        Le.add(w);
        const _ = this.host.dispatch(w);
        if (_.invoked) {
          p = !0;
          const I = o.mode === "single" ? { mode: o.mode, targetRange: o.targetRange, targetCount: 1 } : { mode: o.mode, targetRange: o.targetRange, targetCount: o.targetCount };
          this.channel.sent(c, I), d = this.operation;
          const S = await _.result;
          S === "submitted" ? h = {
            stage: S,
            executorInvoked: !0,
            ...I,
            message: t === "hide" ? "已提交原生 /hide，保存状态以宿主为准" : "已提交原生 /unhide，保存状态以宿主为准"
          } : S === "parse_rejected" || S === "aborted" || S === "thrown" ? h = {
            stage: S,
            executorInvoked: !0,
            error: k(
              "context",
              S === "parse_rejected" ? "parse_rejected" : S === "aborted" ? "user_cancelled" : "unknown_error"
            )
          } : h = {
            stage: "outcome_unknown",
            executorInvoked: !0,
            error: k("context", "dispatched_outcome_unknown"),
            message: "结果未知，请核对当前聊天"
          };
        }
      }
    } catch {
      p && (h = {
        stage: "outcome_unknown",
        executorInvoked: !0,
        error: k("context", "dispatched_outcome_unknown"),
        message: "结果未知，请核对当前聊天"
      });
    } finally {
      this.channel.finish(c, h);
    }
    if (this.live && d === this.operation && A(a.view, this.host.view())) {
      const f = this.host.view();
      o.status !== "ready" && !p && f.command.status !== "verified_native" && this.current(a, f) ? (this.preview = {
        status: "readonly_preview",
        mode: o.mode,
        previewRevision: ++F,
        stats: o.stats,
        items: o.mode === "batch" ? o.items : [o.item],
        targetRange: o.targetRange,
        error: k("context", "command_ownership_conflict")
      }, this.intent = a) : this.invalidate(), h.stage !== "outcome_unknown" && (this.last = h), this.publish();
    }
    return Q(h);
  }
  destroy() {
    this.archive.destroy(), this.live = !1, this.intent = null, this.excluded.clear();
  }
}
function ct() {
  return {
    getContext: () => {
      const s = globalThis.SillyTavern;
      if (!s) throw Error("host_unavailable");
      return s.getContext();
    }
  };
}
function At(s, e = ct().getContext) {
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
function It(s, e, t) {
  if (!e || !t) return {};
  const i = xe(s, e, t, "hide"), n = xe(s, e, t, "unhide");
  return {
    ...i,
    ...n.native ? { nativeUnhide: n.native } : {},
    ...n.nativeConflict ? { unhideConflict: !0 } : {}
  };
}
function xe(s, e, t, i) {
  const n = s.executeSlashCommandsWithOptions, r = s.SlashCommandParser, o = r?.commands, a = e.parser, c = o?.[i];
  return typeof n != "function" || !r || !o || !m(c) ? {} : n !== e.executeSlashCommandsWithOptions || r !== t.SlashCommandParser || typeof t.SlashCommandParser != "function" || !m(a) || a.commands !== o || !Object.hasOwn(o, i) || c.name !== i || typeof c.callback != "function" || c.isExtension !== !1 || c.isThirdParty !== !1 ? { nativeConflict: !0 } : {
    native: Object.freeze({
      verified1191: !0,
      execute: n,
      parser: r,
      registry: o,
      command: c,
      callback: c.callback,
      consistent: () => e.executeSlashCommandsWithOptions === n && t.SlashCommandParser === r && e.parser === a && a.commands === o
    })
  };
}
function ee(s) {
  const e = Fe(s), t = e?.querySelector(":scope > .mes > input.del_checkbox");
  if (t && !t.hidden && (s.defaultView?.getComputedStyle(t).display ?? t.style.display) !== "none")
    return !0;
  const i = Be(s, "dialogue_del_mes");
  return i && (s.defaultView?.getComputedStyle(i).display ?? i.style.display) !== "none" ? !0 : !!(s.body?.matches(".delete_mode,.delete-mode") || e?.matches(".delete_mode,.delete-mode") || e?.querySelector(
    ':scope > .mes > input.del_checkbox:checked,:scope > .mes > input.del_checkbox[style*="grid"]'
  ));
}
const Ae = /* @__PURE__ */ new WeakSet(), Ie = /* @__PURE__ */ new WeakMap(), Re = /* @__PURE__ */ new WeakSet(), Ce = /* @__PURE__ */ new WeakMap();
function ze(s) {
  try {
    const e = s.account?.();
    if (e?.accountsEnabled === !1)
      return { status: "single_user_verified", accountKey: "single" };
    if (e?.accountsEnabled === !0) {
      const t = e.currentUser?.handle;
      return typeof t == "string" && t && t.length <= 250 && t === t.trim() && !/[\r\n]/.test(t) && t !== "default-user" ? { status: "multi_user_verified", accountKey: "multi:" + t } : {
        status: "unknown",
        reason: t === "default-user" ? "unverified_default_fallback" : "multi_user_load_failed"
      };
    }
  } catch {
    return { status: "unknown", reason: "host_unavailable" };
  }
  return { status: "unknown", reason: "host_unavailable" };
}
function U(s) {
  return s.status === "unknown" ? null : s.accountKey;
}
const Te = /* @__PURE__ */ new WeakMap();
class de {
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
    for (const e of [...this.listeners]) v(e, void 0);
  }
  claim(e) {
    if (this.value.status !== "idle") return null;
    const t = String(++de.serial);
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
function lt(s) {
  let e = Te.get(s);
  return e || (e = new de(), Te.set(s, e)), e;
}
const Oe = /* @__PURE__ */ new WeakMap();
function Ve(s) {
  let e = Oe.get(s);
  return e || (e = Symbol(), Oe.set(s, e)), e;
}
const re = /* @__PURE__ */ new WeakMap();
function fe(s) {
  let e = re.get(s);
  return e || (e = { epoch: 1, phase: "initial", target: null, interrupted: [] }, re.set(s, e)), e;
}
function oe(s, e, t) {
  const i = U(e), n = s.characterId;
  if (!i || s.groupId != null || !s.chatId || typeof s.chatId != "string" || typeof n != "number" && typeof n != "string" || !String(n))
    return null;
  const r = t.currentCharacter, o = r && v(() => r(String(n)), void 0);
  return r && (!m(o) || o.chat !== s.chatId) ? null : {
    account: i,
    character: String(n),
    file: s.chatId,
    actor: m(o) ? Ve(o) : null
  };
}
function D(s, e) {
  return !!s && !!e && s.account === e.account && s.character === e.character && s.file === e.file && s.actor === e.actor;
}
function Ne(s) {
  return s.phase === "pending" || s.phase === "ambiguous";
}
function ut(s) {
  const e = re.get(s);
  return !!e && e.phase !== "initial" && e.phase !== "ready";
}
const ae = /* @__PURE__ */ new WeakMap(), Pe = /* @__PURE__ */ new WeakSet();
function ht(s, e, t, i) {
  const n = fe(s), r = /* @__PURE__ */ new Set(), o = (d) => {
    for (const f of [...r]) r.has(f) && v(() => f.notify(d), void 0);
  }, a = () => {
    const d = r.values().next().value;
    if (!d) return null;
    const f = d.bindings, g = v(f.getContext, {});
    return { ctx: g, target: oe(g, ze(f), f) };
  };
  function c(d) {
    return (f) => {
      if (!m(f) || Pe.has(f) || (Pe.add(f), !r.size || d !== n.epoch || !Ne(n))) return;
      const g = a();
      if (!g || !D(n.target, g.target)) {
        n.phase = "blocked";
        return;
      }
      const { ctx: y, target: w } = g, _ = f.detail;
      !m(_) || _.id == null || String(_.id) !== String(y.characterId) || !m(_.character) || _.character.chat !== y.chatId || !Array.isArray(y.chat) || y.eventSource !== e || w?.actor != null && Ve(_.character) !== w.actor || (n.phase = n.phase === "ambiguous" ? "blocked" : "ready", n.interrupted && (n.interrupted = n.interrupted.filter((I) => !D(I, w))), o("loaded"));
    };
  }
  let l = c(n.epoch);
  const u = (d) => {
    const f = a();
    if (!f) return;
    const { target: g, ctx: y } = f, w = Ne(n);
    w && n.target && n.interrupted && !n.interrupted.some((_) => D(_, n.target)) && (n.interrupted.length >= 32 ? n.interrupted = null : n.interrupted.push(n.target)), n.epoch++, n.target = g, !n.interrupted || !i || !g || d !== g.file || y.eventSource !== e ? n.phase = "blocked" : n.phase = w || n.interrupted.some((_) => D(_, g)) ? "ambiguous" : "pending", i && e.removeListener(i, l), l = c(n.epoch), i && e.on(i, l), o("session");
  }, h = () => {
    e.removeListener(t, u), i && e.removeListener(i, l);
  };
  typeof e.makeFirst == "function" ? e.makeFirst(t, u) : e.on(t, u), i && e.on(i, l);
  const p = { source: e, observers: r, detach: h };
  return ae.set(s, p), p;
}
function dt(s, e, t, i, n) {
  const r = ae.get(s) ?? ht(s, e, t, i);
  return r.source !== e && (fe(s).phase = "blocked"), r.observers.add(n), () => {
    !r.observers.delete(n) || r.observers.size || (ae.delete(s), r.detach());
  };
}
const te = /* @__PURE__ */ new WeakMap(), C = /* @__PURE__ */ new WeakMap(), ft = [
  "GENERATION_STARTED",
  "WORLDINFO_ENTRIES_LOADED",
  "WORLD_INFO_ACTIVATED",
  "GENERATION_ENDED",
  "GENERATION_STOPPED"
], pt = [
  "APP_READY",
  "SETTINGS_UPDATED",
  "EXTENSIONS_FIRST_LOAD",
  "EXTENSION_SETTINGS_LOADED"
], gt = [
  "GENERATION_STARTED",
  "STREAM_TOKEN_RECEIVED",
  "CHAT_COMPLETION_PROMPT_READY",
  "GENERATE_BEFORE_COMBINE_PROMPTS",
  "GENERATE_AFTER_COMBINE_PROMPTS",
  "GENERATION_ENDED",
  "GENERATION_STOPPED"
];
class Rt {
  constructor(e, t) {
    this.bindings = e, this.doc = t, this.gate = fe(t);
  }
  gate;
  deferred = !1;
  baseline;
  restoration;
  starting = !1;
  sawGeneration = !1;
  context() {
    return v(() => this.bindings.getContext(), {});
  }
  get extensions() {
    return this.bindings.extensions;
  }
  overviewRegex() {
    return v(() => this.bindings.overviewRegex?.(), void 0);
  }
  profileSnapshot() {
    return v(() => {
      const e = this.context().extensionSettings;
      return e && !C.has(e) ? Ke(e) : null;
    }, null);
  }
  pendingProfile = null;
  cancelProfile() {
    this.pendingProfile?.();
  }
  async saveProfile(e, t, i, n) {
    const r = this.context(), o = r.extensionSettings, a = () => {
      const f = this.settings();
      return i() && this.context().extensionSettings === o && U(this.account()) === t.accountKey && f.status === "known_writable" && !f.preferences.persistedSafeMode && !!this.nextSettings();
    };
    if (!o || C.has(o) || !a() || !ye(e, o)) return "conflict";
    const c = Object.getOwnPropertyDescriptor(r, "saveSettingsDebounced")?.value;
    if (typeof c != "function") return "rejected";
    const l = e.value, u = se({
      schemaVersion: 3,
      revision: l.revision + 1,
      accounts: [...l.accounts.filter((f) => f.accountKey !== t.accountKey), t]
    });
    if (!u) return "rejected";
    const h = { bag: o, ref: u, value: se(u), existing: !0 }, p = () => C.get(o) === d && ye(h, o), d = () => {
      if (C.get(o) === d)
        try {
          p() && (e.ref === void 0 ? delete o[W] : o[W] = e.ref);
        } finally {
          C.delete(o), this.pendingProfile = null;
        }
    };
    try {
      if (C.set(o, d), this.pendingProfile = d, n(h), o[W] = u, !p() || !a()) return "conflict";
      const f = await c.call(r);
      return !p() || !a() ? "conflict" : f === !1 ? "rejected" : (C.delete(o), this.pendingProfile = null, h);
    } catch {
      return p() ? "rejected" : "conflict";
    } finally {
      v(d, void 0);
    }
  }
  account() {
    return ze(this.bindings);
  }
  get chatElement() {
    return v(() => this.bindings.chatElement?.(), void 0);
  }
  /** 1.19.1 onErrorStreaming 也广播 RECEIVED/RENDERED，必须核对本轮处理器。 */
  completedReply(e) {
    return v(() => {
      const t = this.bindings.processor?.();
      if (t == null) return !0;
      if (!m(t) || t.messageId !== e || t.type !== "normal" || t.isStopped !== !1 || t.isFinished !== !0)
        return !1;
      const i = t.abortController, n = m(i) ? i.signal : null;
      return m(n) && n.aborted === !1;
    }, !1);
  }
  get processor() {
    return v(() => this.bindings.processor?.(), void 0);
  }
  get more() {
    return this.bindings.more;
  }
  get loadEpoch() {
    return this.gate.epoch;
  }
  generating() {
    return this.deferred || v(() => this.bindings.generating?.() ?? this.bindings.activity?.().generating ?? !0, !0);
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
    const t = v(() => this.bindings.activity?.(), void 0);
    return (this.gate.phase === "initial" || this.gate.phase === "ready" && D(this.gate.target, oe(e, this.account(), this.bindings))) && t?.loaded === !0 && !t.switching;
  }
  canSplitText() {
    const e = v(() => this.bindings.activity?.(), void 0);
    return !this.deferred && e?.generating === !1 && e.swiping === !1 && e.switching === !1 && e.editing === !1 && this.loaded() && !ee(this.doc);
  }
  canPrepend() {
    const e = v(() => this.bindings.activity?.(), void 0);
    return this.loaded() && !!e && !e.swiping && !e.editing && !e.generating && !this.deferred && !ee(this.doc);
  }
  // 与 v1/v2 分键。按账户分隔；保存未决时不承认临时授权。
  archiveActor(e) {
    const t = v(() => this.bindings.currentCharacter?.(e), null);
    return m(t) && typeof t.avatar == "string" ? "avatar:" + t.avatar : "id:" + e;
  }
  archiveValue() {
    return v(() => this.bindings.getContext().extensionSettings?.st_lightboat_archive_v1, null);
  }
  async saveArchive(e, t) {
    const i = this.context(), n = i.extensionSettings, r = "st_lightboat_archive_v1";
    if (!n || !i.saveSettingsDebounced || !U(this.account()) || n[r] !== e || this.settings().status !== "known_writable")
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
    return v(() => {
      const e = this.bindings.getContext().extensionSettings;
      return e ? $(e[N]) : null;
    }, null);
  }
  async saveNext(e, t = () => !0) {
    const i = this.context(), n = i.extensionSettings;
    if (!n || !i.saveSettingsDebounced || !U(this.account())) return !1;
    const r = $(e);
    if (!r) return !1;
    const o = () => n[N] === r && Reflect.ownKeys(r).length === Object.keys(e).length && Object.entries(e).every(
      ([a, c]) => Object.getOwnPropertyDescriptor(r, a)?.value === c
    );
    try {
      const a = n[N], c = this.settings();
      if (!$(a) || c.status !== "known_writable" || c.preferences.persistedSafeMode || !t()) return !1;
      n[N] = r;
      try {
        if (await i.saveSettingsDebounced() === !1 || !t()) throw Error();
        return o() && this.context().extensionSettings === n;
      } catch {
        let l = a;
        for (; l && typeof l == "object" && te.has(l); ) l = te.get(l);
        return te.set(r, l), o() && (l === void 0 ? delete n[N] : n[N] = l), !1;
      }
    } catch {
      return !1;
    }
  }
  settings() {
    return X(() => {
      const e = this.bindings.getContext().extensionSettings;
      if (!e) throw Error();
      return e[x.settingsKey];
    });
  }
  save(e) {
    const t = this.context(), i = t.extensionSettings;
    try {
      if (!i || typeof t.saveSettingsDebounced != "function" || X(() => i[x.settingsKey]).status !== "known_writable")
        return !1;
      const n = X(() => e);
      if (n.status !== "known_writable") return !1;
      const r = i[x.settingsKey], o = { ...n.preferences }, a = () => (i[x.settingsKey] === o && (r === void 0 ? delete i[x.settingsKey] : i[x.settingsKey] = r), !1);
      i[x.settingsKey] = o;
      try {
        const c = t.saveSettingsDebounced();
        return c === !1 ? a() : c === void 0 ? !0 : Promise.resolve(c).then((l) => l === !1 ? a() : !0, a);
      } catch {
        return a();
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
    const i = t === "hide" ? Re : Ae, n = () => (i.add(this.doc), { status: "ownership_conflict", error: k("context", "command_ownership_conflict") });
    if (i.has(this.doc)) return n();
    try {
      const r = t === "hide" ? this.baseline : this.restoration, o = e.SlashCommandParser, a = o?.commands, c = a?.[t];
      return r ? r.verified1191 !== !0 || e.executeSlashCommandsWithOptions !== r.execute || o !== r.parser || a !== r.registry || !Object.hasOwn(a, t) || !m(c) || c !== r.command || c.callback !== r.callback || typeof c.callback != "function" || c.name !== t || c.isExtension !== !1 || c.isThirdParty !== !1 || r.consistent && !r.consistent() ? n() : { status: "verified_native" } : !m(c) || typeof c.callback != "function" || typeof e.executeSlashCommandsWithOptions != "function" ? { status: "unavailable", error: k("context", "command_unavailable") } : { status: "unverified", reason: "missing_baseline" };
    } catch {
      return n();
    }
  }
  start() {
    this.bindings.unhideConflict && Ae.add(this.doc), this.bindings.nativeUnhide && (this.restoration = Ie.get(this.doc) ?? Object.freeze({ ...this.bindings.nativeUnhide }), this.inspect(this.context(), "unhide").status === "verified_native" && this.restoration.consistent && Ie.set(this.doc, this.restoration)), this.bindings.nativeConflict && Re.add(this.doc), this.bindings.native ? (this.baseline = Ce.get(this.doc) ?? Object.freeze({ ...this.bindings.native }), this.inspect(this.context()).status === "verified_native" && this.baseline.consistent && Ce.set(this.doc, this.baseline)) : this.inspect(this.context());
  }
  /** 只允许稳定态复核解除缺失结束事件的退让，不在 START 回调栈内猜测完成。 */
  reconcileGeneration() {
    if (!this.deferred || this.starting || this.context().groupId == null && ut(this.doc))
      return !1;
    const e = v(() => this.bindings.activity?.(), void 0);
    return !e || e.generating !== !1 || e.switching !== !1 || e.swiping !== !1 || !this.sawGeneration && this.bindings.offline && !v(this.bindings.offline, !1) ? !1 : (this.deferred = !1, !0);
  }
  view() {
    const e = this.context(), t = this.account(), i = e.chatId, n = this.gate.epoch, r = v(() => this.bindings.activity?.(), void 0);
    this.deferred && r?.generating === !0 && (this.sawGeneration = !0);
    const o = this.deferred || r?.generating === !0;
    let a = { kind: "none" };
    i && Array.isArray(e.chat) && (e.groupId != null && String(e.groupId) ? a = { kind: "group", groupId: String(e.groupId), chatFile: i, loadEpoch: n } : e.characterId != null && String(e.characterId) && (a = { kind: "single", entityId: String(e.characterId), chatFile: i, loadEpoch: n }));
    const c = a.kind === "single" && (this.gate.phase === "initial" || this.gate.phase === "ready" && D(this.gate.target, oe(e, t, this.bindings))) && t.status !== "unknown" && !o && r?.loaded === !0 && r.switching === !1 && r.editing === !1 && r.generating === !1 && r.swiping === !1 && r.otherWriter === !1 && !ee(this.doc) && !Fe(this.doc)?.querySelector(
      ".edit_textarea,.reasoning_edit_textarea,#curEditTextarea,[contenteditable=true]"
    ), l = this.inspect(e), u = this.inspect(e, "unhide"), h = l.status === "ownership_conflict" || u.status === "ownership_conflict";
    return {
      account: t,
      session: a,
      streaming: o,
      idle: c && !h,
      command: l,
      unhide: u,
      writerConflict: r?.otherWriter !== !1 || h,
      messages: a.kind === "none" ? [] : e.chat ?? []
    };
  }
  /** 独立开关，不让 token 事件触发聊天重扫。订阅不返回可替换宿主载荷的值。 */
  observeTelemetry(e) {
    return this.observeEvents(gt, e, !0);
  }
  observeOverview(e) {
    return this.observeEvents(ft, e);
  }
  observePeers(e) {
    return this.observeEvents(pt, e);
  }
  observeEvents(e, t, i = !1) {
    const { eventSource: n, eventTypes: r } = this.context();
    if (!n || !r || i && (!r.GENERATION_STARTED || !r.GENERATION_ENDED) || typeof n.on != "function" || typeof n.removeListener != "function")
      return null;
    let o = !0;
    const a = [], c = () => {
      o = !1, pe(a);
    };
    try {
      for (const l of e) {
        const u = r[l];
        if (!u) continue;
        const h = (...p) => {
          o && v(() => t(l, p), void 0);
        };
        a.push(() => n.removeListener(u, h)), n.on(u, h);
      }
      return c;
    } catch {
      return c(), null;
    }
  }
  observe(e) {
    const t = [], i = (o, a, c) => {
      if ((o === "session" || o === "account") && (this.deferred = !1), o === "start") {
        this.deferred = !0, this.sawGeneration = !1, this.starting = !0;
        try {
          e(o, a, c);
        } finally {
          this.starting = !1;
        }
        return;
      }
      o === "end" && (this.deferred = !1), e(o, a, c);
    }, { eventSource: n, eventTypes: r } = this.context();
    if (n && r) {
      const o = r.CHAT_CHANGED, a = r.CHAT_LOADED;
      o && t.push(
        dt(this.doc, n, o, a, {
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
      for (const [l, u] of Object.entries(c)) {
        const h = r[l], p = (...d) => {
          l === "GENERATION_STARTED" && d[2] === !0 || i(u, l, d);
        };
        h && (n.on(h, p), t.push(() => n.removeListener(h, p)));
      }
    }
    return this.bindings.subscribe && t.push(
      this.bindings.subscribe((o) => {
        (o === "session" || o === "account") && this.gate.epoch++, i(o);
      })
    ), () => pe(t);
  }
  /** 仅供已认领当前提交位的核心闭包使用。 */
  dispatch(e) {
    const t = lt(this.doc).state;
    if (!at(e, this) || t.status !== "prechecking" || t.submissionId !== e.id)
      return { invoked: !1, result: Promise.resolve("not_invoked") };
    const { start: i, end: n, view: r, command: o } = e, a = o === "unhide" ? this.restoration : this.baseline, c = this.context(), l = c.executeSlashCommandsWithOptions;
    if (!l || l !== a?.execute || !e.validAtDispatch(this.view()) || this.inspect(c, o).status !== "verified_native" || !Number.isSafeInteger(i) || !Number.isSafeInteger(n) || i < 1 || n < i || n >= r.messages.length || c.chat !== r.messages || r.session.kind !== "single" || String(c.characterId) !== r.session.entityId || c.chatId !== r.session.chatFile || c.groupId != null)
      return { invoked: !1, result: Promise.resolve("not_invoked") };
    let u = !1;
    const h = (p) => v(() => this.bindings.isParserError?.(p), !1) === !0 ? "parse_rejected" : "thrown";
    try {
      const p = c.chat.slice(), d = p.slice(i, n + 1), f = l((o === "hide" ? "/hide " : "/unhide ") + i + "-" + n, {
        handleParserErrors: !1,
        handleExecutionErrors: !1,
        onProgress: (g, y) => {
          y === 1 && g === 1 && (u = !0);
        }
      });
      return {
        invoked: !0,
        result: Promise.resolve(f).then((g) => {
          if (m(g)) {
            if (g.isAborted === !0) return "aborted";
            if (g.isError === !0) return "thrown";
            if (u && g.isAborted === !1 && g.isError === !1) {
              const y = this.view();
              return !A(r, y) || y.messages !== r.messages || y.messages.length !== p.length || !p.every((w, _) => y.messages[_] === w) || d.length !== n - i + 1 || !d.every((w) => w.is_system === (o === "hide")) || (o === "unhide" ? y.unhide : y.command).status !== "verified_native" ? "outcome_unknown" : "submitted";
            }
          }
          return "outcome_unknown";
        }, h)
      };
    } catch (p) {
      return { invoked: !0, result: Promise.resolve(h(p)) };
    }
  }
}
export {
  H as A,
  Y as B,
  $e as C,
  xt as H,
  Et as S,
  ut as a,
  At as b,
  U as c,
  ct as d,
  nt as e,
  St as f,
  ee as g,
  wt as h,
  he as i,
  ne as j,
  O as k,
  be as l,
  ye as m,
  _e as n,
  De as o,
  Je as p,
  qe as q,
  je as r,
  A as s,
  Ye as t,
  ve as u,
  It as v,
  _t as w,
  kt as x,
  Rt as y,
  lt as z
};
