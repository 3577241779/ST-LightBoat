import { s as be, a as J } from "./roots-sY3G9w5n.js";
import { f as de } from "./results-Dtife7gz.js";
import { L as S } from "./contract-Chm80AUm.js";
import { f as ye, a as ge } from "./copy-BjhMAs3s.js";
function _e(s, d) {
  let r, e, o = !1, E = 0;
  const k = /* @__PURE__ */ new Set(), C = () => !o && s.mode === "normal", _ = () => {
    ++E, e = void 0, r?.close();
  }, b = s.subscribe((c) => {
    c.mode !== "normal" && _();
  });
  return {
    openPanel(c) {
      if (!C()) return Promise.resolve(!1);
      if (e) return e;
      const i = ++E, y = () => C() && E === i, t = (async () => {
        if (!r) {
          const h = await d();
          if (!y())
            return h.destroy(), !1;
          r = h;
        }
        return y() ? (r.open(c), y() && (r.isOpen?.() ?? !0)) : !1;
      })().catch(() => !1).finally(() => {
        e === t && (e = void 0);
      });
      return y() && (e = t), t;
    },
    closePanel: _,
    async enterSafeMode() {
      if (!C()) return de("runtime", "stale_expired");
      _();
      const c = s.actions;
      return c.kind === "business" ? c.setPersistedSafeMode(!0) : de("runtime", "stale_expired");
    },
    subscribeEntrySummary(c) {
      if (o) return () => {
      };
      const i = s.subscribe((y) => {
        if (o) return;
        const a = y.mode === "normal" ? y.fluidity.perf : null;
        c(
          Object.freeze({
            mode: y.mode,
            generation: y.instanceGeneration,
            preset: a?.preferences.perfPreset ?? null,
            themeMode: a?.preferences.themeMode ?? "auto",
            degraded: !a || Object.values(a.modules).some((t) => t.requested && !!t.reason) || !!a.cards.reason || !!a.stream.reason || !!a.effects.reason || a.persistenceStatus === "save_rejected_page_only"
          })
        );
      });
      return o ? i() : k.add(i), () => {
        k.delete(i) && i();
      };
    },
    destroy() {
      if (!o) {
        o = !0, E++, b();
        for (const c of k) c();
        k.clear(), r?.destroy(), r = void 0, e = void 0;
      }
    }
  };
}
const m = `${S.prefix}-entry-card`, ce = `${S.prefix}-drawer-content`, Q = `data-${S.prefix}-owner`;
function fe(s) {
  return s === "balanced" ? "均衡" : s === "aggressive" ? "极速" : "保守";
}
function we(s, d) {
  if (d) return d.degraded;
  if (s.mode !== "normal") return !0;
  const r = s.fluidity.perf.modules;
  return Object.values(r).some((e) => e.phase === "faulted" || e.reason !== null);
}
function xe(s, d) {
  if (s.mode === "normal") {
    const r = fe(d?.preset ?? s.fluidity.perf.preferences.perfPreset);
    return we(s, d) ? { text: `${r} · 部分退让`, warn: !0 } : { text: `运行中 · ${r}`, warn: !1 };
  }
  return s.mode === "persisted_safe" ? {
    text: s.persistenceStatus === "save_rejected_page_only" ? "安全直通（仅本页）" : "安全直通",
    warn: !0
  } : s.mode === "url_forced_safe" ? { text: "URL 强制直通", warn: !0 } : s.mode === "config_safe" ? { text: "配置只读保护", warn: !0 } : { text: "已停止", warn: !0 };
}
function ve(s) {
  const { container: d, controller: r, doc: e, entryService: o, onOpenPanel: E, formatPersistence: k, formatErrorText: C, styleElement: _ } = s, b = new AbortController(), c = (n) => {
    n.addEventListener(
      "keydown",
      (l) => {
        (l.key === "Enter" || l.keyCode === 229) && (l.stopPropagation(), l.repeat && !l.isComposing && l.keyCode !== 229 && l.preventDefault());
      },
      { signal: b.signal }
    );
  }, i = e.createElement("div");
  i.id = m, i.setAttribute(Q, "1"), i.className = "inline-drawer";
  const a = r.getState().mode !== "normal", t = e.createElement("div");
  t.className = "inline-drawer-toggle inline-drawer-header", t.setAttribute("aria-expanded", a ? "true" : "false"), t.setAttribute("aria-controls", ce);
  const h = e.createElement("span");
  h.className = "st-lb-drawer-head-main";
  const L = e.createElement("b");
  L.textContent = `⛵ ${S.displayName}`;
  const p = e.createElement("span");
  p.className = "st-lb-drawer-status", h.append(L, p);
  const f = e.createElement("div");
  f.className = a ? "inline-drawer-icon fa-solid fa-circle-chevron-up up" : "inline-drawer-icon fa-solid fa-circle-chevron-down down", t.append(h, f);
  const g = e.createElement("div");
  g.id = ce, g.className = "inline-drawer-content", a && (g.style.display = "block"), f.setAttribute("aria-controls", g.id);
  const R = () => {
    const n = f.classList.contains("up") ? "true" : "false";
    for (const l of [t, f])
      l.getAttribute("aria-expanded") !== n && l.setAttribute("aria-expanded", n);
  };
  R();
  let O;
  const u = () => {
    clearTimeout(O), O = setTimeout(R, 0);
  };
  b.signal.addEventListener("abort", () => clearTimeout(O), { once: !0 }), t.addEventListener("click", u, { signal: b.signal }), f.addEventListener(
    "keydown",
    (n) => {
      if (n.key === "Enter" || n.key === " " || n.keyCode === 229) {
        if (n.isComposing || n.keyCode === 229 || n.repeat) {
          n.stopPropagation(), n.repeat && !n.isComposing && n.keyCode !== 229 && n.preventDefault();
          return;
        }
        u();
      }
    },
    { signal: b.signal }
  );
  const W = e.createElement("div");
  W.className = "st-lb-drawer-body", W.setAttribute("role", "region"), W.setAttribute("aria-label", `${S.displayName}扩展入口`);
  const G = e.createElement("div");
  G.className = "st-lb-drawer-summary";
  const V = e.createElement("div");
  V.className = "st-lb-drawer-actions";
  const w = e.createElement("button");
  w.type = "button", w.className = "menu_button st-lb-drawer-btn", w.textContent = "打开轻舟面板", c(w);
  let Y = !1;
  w.addEventListener(
    "click",
    () => {
      if (!(Y || w.hidden || w.disabled)) {
        Y = !0;
        try {
          E(w);
        } finally {
          queueMicrotask(() => {
            Y = !1;
          });
        }
      }
    },
    { signal: b.signal }
  );
  const x = e.createElement("button");
  x.type = "button", x.className = "menu_button st-lb-drawer-btn", c(x);
  const v = e.createElement("div");
  v.className = "st-lb-drawer-confirm", v.setAttribute("role", "region"), v.setAttribute("aria-label", "安全直通确认");
  const F = e.createElement("span");
  F.className = "st-lb-drawer-confirm-text", F.textContent = "确认立即停用本页全部轻舟业务功能，并尝试向宿主请求保存安全直通标记？";
  const K = e.createElement("div");
  K.className = "st-lb-drawer-actions";
  const N = e.createElement("button");
  N.type = "button", N.className = "menu_button st-lb-drawer-btn", N.textContent = "取消", c(N);
  const $ = e.createElement("button");
  $.type = "button", $.className = "menu_button st-lb-drawer-btn st-lb-drawer-btn-danger", $.textContent = "确认进入安全直通", c($), K.append(N, $), v.append(F, K);
  const A = e.createElement("div");
  A.className = "st-lb-drawer-notice", A.setAttribute("role", "status"), A.tabIndex = -1;
  let X = null, Z = null;
  const I = (n, l = "info") => {
    if (!(n === X && (n === null || l === Z))) {
      if (X = n, Z = n === null ? null : l, !n) {
        A.removeAttribute("data-show"), A.textContent = "";
        return;
      }
      A.textContent = n, A.setAttribute("data-tone", l), A.setAttribute("data-show", "1");
    }
  };
  let T = !1;
  N.addEventListener(
    "click",
    () => {
      v.removeAttribute("data-open"), x.focus();
    },
    { signal: b.signal }
  ), $.addEventListener(
    "click",
    async () => {
      if (!(T || r.actions.kind !== "business")) {
        T = !0, $.disabled = !0, N.disabled = !0, I(null);
        try {
          o ? await o.enterSafeMode() : await r.actions.setPersistedSafeMode(!0);
        } finally {
          T = !1, $.disabled = !1, N.disabled = !1, v.removeAttribute("data-open");
        }
      }
    },
    { signal: b.signal }
  ), x.addEventListener(
    "click",
    async () => {
      if (T) return;
      const n = r.actions;
      if (n.kind === "business") {
        v.getAttribute("data-open") === "1" ? v.removeAttribute("data-open") : v.setAttribute("data-open", "1");
        return;
      }
      if (n.kind === "persisted_recovery") {
        T = !0, x.disabled = !0, I(null);
        try {
          const l = await n.exitAndReloadRequired();
          l.ok && l.persistenceStatus === "save_requested_debounced" ? I("已清除本页直通标记并请求宿主防抖保存，请手动刷新页面核对。", "info") : l.ok || I(`退出安全直通失败（宿主保存被拒）：${C(l.error)}`, "danger");
        } finally {
          T = !1, x.disabled = !1;
        }
      }
    },
    { signal: b.signal }
  );
  let ee = null, te = null, ne = "", re = null, se = "", ae = null, ie = "", oe = null;
  const le = () => {
    f.classList.contains("up") || (f.classList.remove("fa-circle-chevron-down", "down"), f.classList.add("fa-circle-chevron-up", "up")), g.style.display !== "block" && (g.style.display = "block"), R();
  }, U = (n) => {
    const l = te === "normal" && n.mode !== "normal";
    te = n.mode;
    const D = xe(n, ee);
    D.text !== ne && (ne = D.text, p.textContent = D.text), D.warn !== re && (re = D.warn, D.warn ? p.setAttribute("data-warn", "1") : p.removeAttribute("data-warn"));
    const j = n.mode === "normal";
    j !== ae && (ae = j, w.hidden = !j, w.disabled = !j, w.style.display = j ? "" : "none");
    let P = "", M = "", B = !1;
    if (n.mode === "normal") {
      const q = n.fluidity.perf;
      P = `v${S.version} · 性能档位：${fe(q.preferences.perfPreset)} · 流畅性能 / 藏楼 / 字体 / 存储体检`, M = "安全直通", B = !1;
    } else if (n.mode === "persisted_safe") {
      le(), v.removeAttribute("data-open"), P = `v${S.version} · 已进入安全直通，全部业务模块已停用`, M = "退出直通（需重载）", B = !1;
      const q = k(n.persistenceStatus);
      I(
        `${q.title}：${q.detail}`,
        n.persistenceStatus === "save_rejected_page_only" ? "danger" : "info"
      );
    } else
      le(), v.removeAttribute("data-open"), P = `v${S.version} · 安全只读保护态`, M = "安全直通已锁定", B = !0;
    P !== se && (se = P, G.textContent = P), M !== ie && (ie = M, x.textContent = M), B !== oe && (oe = B, x.disabled = B), l && i.isConnected && (x.disabled ? A.focus() : x.focus());
  }, pe = o ? o.subscribeEntrySummary((n) => {
    ee = n, U(r.getState());
  }) : () => {
  };
  U(r.getState());
  const me = r.subscribe(U);
  return V.append(w, x), W.append(G, V, v, A), g.append(W), _ && i.append(_), i.append(t, g), d.appendChild(i), {
    element: i,
    unmount() {
      b.abort(), pe(), me(), i.getAttribute(Q) === "1" && i.isConnected && i.remove();
    }
  };
}
const he = m, ue = `${S.prefix}-wand-item`, z = Q, Ee = `
#${m} > .inline-drawer-toggle.inline-drawer-header {
  min-block-size: 44px;
  min-height: 44px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-sizing: border-box;
}
#${m} > .inline-drawer-toggle.inline-drawer-header > .inline-drawer-icon {
  min-width: 44px;
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
#${m} .st-lb-drawer-head-main {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  flex-wrap: wrap;
}
#${m} .st-lb-drawer-status {
  font-size: 11.5px;
  font-weight: 500;
  opacity: 0.85;
}
#${m} .st-lb-drawer-status[data-warn="1"] {
  font-weight: 700;
  text-decoration: underline;
  text-underline-offset: 2px;
}
#${m} .st-lb-drawer-body {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 6px 2px 4px;
}
#${m} .st-lb-drawer-summary {
  font-size: 12px;
  opacity: 0.85;
  line-height: 1.45;
  overflow-wrap: anywhere;
}
#${m} .st-lb-drawer-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
#${m} .st-lb-drawer-btn {
  flex: 1 1 120px;
  min-height: 44px;
  padding: 0 12px;
  margin: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
}
#${m} .st-lb-drawer-btn:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 2px;
}
#${m} .st-lb-drawer-confirm {
  display: none;
  flex-direction: column;
  gap: 8px;
  padding: 8px 10px;
  border-radius: 8px;
  border: 1px solid currentColor;
  font-size: 12px;
  line-height: 1.45;
}
#${m} .st-lb-drawer-confirm[data-open="1"] {
  display: flex;
}
#${m} .st-lb-drawer-notice {
  display: none;
  padding: 8px 10px;
  border-radius: 8px;
  border: 1px solid currentColor;
  font-size: 12px;
  line-height: 1.45;
  overflow-wrap: anywhere;
}
#${m} .st-lb-drawer-notice[data-show="1"] {
  display: block;
}
`;
function H(s, d) {
  if (!s.isConnected || s.hidden || s.hasAttribute("disabled")) return !1;
  let r = s;
  for (; r; ) {
    if (r.hidden || r.inert) return !1;
    const o = d.getComputedStyle(r);
    if (o.display === "none" || o.visibility === "hidden") return !1;
    r = r.parentElement;
  }
  if (typeof d.innerWidth == "number" && d.innerWidth > 0 && typeof s.getClientRects == "function" && s.ownerDocument.body.getBoundingClientRect().width > 0) {
    const o = s.getBoundingClientRect();
    if (o.width <= 0 || o.height <= 0) return !1;
  }
  return !0;
}
function Ne(s) {
  const { controller: d, panel: r, doc: e = document, win: o = window } = s, E = "openPanel" in r ? r : null, k = (a) => {
    E ? E.openPanel(a) : r.open(a);
  }, C = [];
  let _ = !1, b = !1;
  const c = () => {
    for (; C.length > 0; )
      try {
        C.pop()?.();
      } catch {
      }
  }, i = be(e);
  if (i && i.isConnected) {
    const a = i.querySelector("#" + he);
    if (!a || a.getAttribute(z) === "1")
      try {
        a && a.remove();
        const t = e.createElement("style");
        t.textContent = Ee;
        const h = (p) => {
          if (H(p, o)) return p;
          const f = J(e, "extensions-settings-button");
          if (f instanceof HTMLElement) {
            const g = f.querySelector(":scope > .drawer-toggle > .drawer-icon") ?? f.querySelector(":scope > .drawer-toggle, :scope > button") ?? f;
            if (H(g, o)) return g;
          }
          return null;
        }, L = ve({
          container: i,
          controller: d,
          doc: e,
          entryService: E,
          onOpenPanel: (p) => k(() => h(p)),
          formatPersistence: ge,
          formatErrorText: (p) => ye(p),
          styleElement: t
        });
        C.push(() => L.unmount()), _ = !0;
      } catch (t) {
        throw c(), t;
      }
  }
  const y = J(e, "extensionsMenu");
  if (y && y.isConnected && d.getState().mode === "normal") {
    const a = y.querySelector("#" + ue);
    if (!a || a.getAttribute(z) === "1")
      try {
        a && a.remove();
        const t = e.createElement("div");
        t.id = ue, t.setAttribute(z, "1"), t.className = "list-group-item flex-container flexGap5 interactable", t.setAttribute("role", "button"), t.tabIndex = 0, t.style.minHeight = "44px", t.style.display = "flex", t.style.alignItems = "center";
        const h = e.createElement("span");
        h.textContent = `⛵ ${S.displayName}`, t.appendChild(h);
        const L = () => {
          if (H(t, o)) return t;
          const u = J(e, "extensionsMenuButton");
          return u instanceof HTMLElement && H(u, o) ? u : null;
        }, p = () => {
          d.getState().mode === "normal" && k(L);
        }, f = (u) => {
          if (u.key === "Enter" || u.key === " " || u.keyCode === 229) {
            if (u.isComposing || u.keyCode === 229) {
              u.stopPropagation();
              return;
            }
            u.preventDefault(), u.stopPropagation(), u.repeat || p();
          }
        };
        t.addEventListener("click", p), t.addEventListener("keydown", f), y.appendChild(t), b = !0;
        let g = !1;
        const R = () => {
          g || (g = !0, t.removeEventListener("click", p), t.removeEventListener("keydown", f), t.getAttribute(z) === "1" && t.isConnected && t.remove());
        }, O = d.subscribe((u) => {
          u.mode !== "normal" && R();
        });
        C.push(() => {
          O(), R();
        });
      } catch {
        b = !1;
      }
  }
  return {
    settingsCardMounted: _,
    wandItemMounted: b,
    unmount: c
  };
}
export {
  he as ENTRY_CARD_ID,
  z as OWNER_ATTR,
  ue as WAND_ITEM_ID,
  _e as createEntryService,
  Ne as mountLightBoatEntries
};
