import { s as ge, a as Q } from "./roots-sY3G9w5n.js";
import { f as ce } from "./results-Dtife7gz.js";
import { L as S } from "./contract-Chm80AUm.js";
import { f as we, a as xe } from "./copy-CHAe59Fl.js";
function $e(a, d) {
  let r, t, o = !1, E = 0;
  const k = /* @__PURE__ */ new Set(), C = () => !o && a.mode === "normal", _ = () => {
    ++E, t = void 0, r?.close();
  }, y = a.subscribe((c) => {
    c.mode !== "normal" && _();
  });
  return {
    openPanel(c) {
      if (!C()) return Promise.resolve(!1);
      if (t) return t;
      const i = ++E, f = () => C() && E === i, n = (async () => {
        if (!r) {
          const h = await d();
          if (!f())
            return h.destroy(), !1;
          r = h;
        }
        return f() ? (r.open(c), f() && (r.isOpen?.() ?? !0)) : !1;
      })().catch(() => !1).finally(() => {
        t === n && (t = void 0);
      });
      return f() && (t = n), n;
    },
    closePanel: _,
    async enterSafeMode() {
      if (!C()) return ce("runtime", "stale_expired");
      _();
      const c = a.actions;
      return c.kind === "business" ? c.setPersistedSafeMode(!0) : ce("runtime", "stale_expired");
    },
    subscribeEntrySummary(c) {
      if (o) return () => {
      };
      const i = a.subscribe((f) => {
        if (o) return;
        const s = f.mode === "normal" ? f.fluidity.perf : null;
        c(
          Object.freeze({
            mode: f.mode,
            archiveReminderCount: f.mode === "normal" ? f.context.archive.reminderCount : 0,
            generation: f.instanceGeneration,
            preset: s?.preferences.perfPreset ?? null,
            themeMode: s?.preferences.themeMode ?? "auto",
            degraded: !s || Object.values(s.modules).some((n) => n.requested && !!n.reason) || !!s.cards.reason || !!s.stream.reason || !!s.effects.reason || s.persistenceStatus === "save_rejected_page_only"
          })
        );
      });
      return o ? i() : k.add(i), () => {
        k.delete(i) && i();
      };
    },
    destroy() {
      if (!o) {
        o = !0, E++, y();
        for (const c of k) c();
        k.clear(), r?.destroy(), r = void 0, t = void 0;
      }
    }
  };
}
const b = `${S.prefix}-entry-card`, ue = `${S.prefix}-drawer-content`, X = `data-${S.prefix}-owner`;
function pe(a) {
  return a === "balanced" ? "均衡" : a === "aggressive" ? "极速" : "保守";
}
function ve(a, d) {
  if (d) return d.degraded;
  if (a.mode !== "normal") return !0;
  const r = a.fluidity.perf.modules;
  return Object.values(r).some((t) => t.phase === "faulted" || t.reason !== null);
}
function he(a, d) {
  if (a.mode === "normal") {
    const r = pe(d?.preset ?? a.fluidity.perf.preferences.perfPreset);
    return ve(a, d) ? { text: `${r} · 部分退让`, warn: !0 } : { text: `运行中 · ${r}`, warn: !1 };
  }
  return a.mode === "persisted_safe" ? {
    text: a.persistenceStatus === "save_rejected_page_only" ? "安全直通（仅本页）" : "安全直通",
    warn: !0
  } : a.mode === "url_forced_safe" ? { text: "URL 强制直通", warn: !0 } : a.mode === "config_safe" ? { text: "配置只读保护", warn: !0 } : { text: "已停止", warn: !0 };
}
function Ee(a) {
  const { container: d, controller: r, doc: t, entryService: o, onOpenPanel: E, formatPersistence: k, formatErrorText: C, styleElement: _ } = a, y = new AbortController(), c = (e) => {
    e.addEventListener(
      "keydown",
      (l) => {
        (l.key === "Enter" || l.keyCode === 229) && (l.stopPropagation(), l.repeat && !l.isComposing && l.keyCode !== 229 && l.preventDefault());
      },
      { signal: y.signal }
    );
  }, i = t.createElement("div");
  i.id = b, i.setAttribute(X, "1"), i.className = "inline-drawer";
  const s = r.getState().mode !== "normal", n = t.createElement("div");
  n.className = "inline-drawer-toggle inline-drawer-header", n.setAttribute("aria-expanded", s ? "true" : "false"), n.setAttribute("aria-controls", ue);
  const h = t.createElement("span");
  h.className = "st-lb-drawer-head-main";
  const R = t.createElement("b");
  R.textContent = `⛵ ${S.displayName}`;
  const m = t.createElement("span");
  m.className = "st-lb-drawer-status", h.append(R, m);
  const p = t.createElement("div");
  p.className = s ? "inline-drawer-icon fa-solid fa-circle-chevron-up up" : "inline-drawer-icon fa-solid fa-circle-chevron-down down", n.append(h, p);
  const g = t.createElement("div");
  g.id = ue, g.className = "inline-drawer-content", s && (g.style.display = "block"), p.setAttribute("aria-controls", g.id);
  const L = () => {
    const e = p.classList.contains("up") ? "true" : "false";
    for (const l of [n, p])
      l.getAttribute("aria-expanded") !== e && l.setAttribute("aria-expanded", e);
  };
  L();
  let O;
  const u = () => {
    clearTimeout(O), O = setTimeout(L, 0);
  };
  y.signal.addEventListener("abort", () => clearTimeout(O), { once: !0 }), n.addEventListener("click", u, { signal: y.signal }), p.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Enter" || e.key === " " || e.keyCode === 229) {
        if (e.isComposing || e.keyCode === 229 || e.repeat) {
          e.stopPropagation(), e.repeat && !e.isComposing && e.keyCode !== 229 && e.preventDefault();
          return;
        }
        u();
      }
    },
    { signal: y.signal }
  );
  const W = t.createElement("div");
  W.className = "st-lb-drawer-body", W.setAttribute("role", "region"), W.setAttribute("aria-label", `${S.displayName}扩展入口`);
  const G = t.createElement("div");
  G.className = "st-lb-drawer-summary";
  const V = t.createElement("div");
  V.className = "st-lb-drawer-actions";
  const w = t.createElement("button");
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
    { signal: y.signal }
  );
  const x = t.createElement("button");
  x.type = "button", x.className = "menu_button st-lb-drawer-btn", c(x);
  const v = t.createElement("div");
  v.className = "st-lb-drawer-confirm", v.setAttribute("role", "region"), v.setAttribute("aria-label", "安全直通确认");
  const F = t.createElement("span");
  F.className = "st-lb-drawer-confirm-text", F.textContent = "确认立即停用本页全部轻舟业务功能，并尝试向宿主请求保存安全直通标记？";
  const K = t.createElement("div");
  K.className = "st-lb-drawer-actions";
  const N = t.createElement("button");
  N.type = "button", N.className = "menu_button st-lb-drawer-btn", N.textContent = "取消", c(N);
  const $ = t.createElement("button");
  $.type = "button", $.className = "menu_button st-lb-drawer-btn st-lb-drawer-btn-danger", $.textContent = "确认进入安全直通", c($), K.append(N, $), v.append(F, K);
  const A = t.createElement("div");
  A.className = "st-lb-drawer-notice", A.setAttribute("role", "status"), A.tabIndex = -1;
  let Z = null, ee = null;
  const I = (e, l = "info") => {
    if (!(e === Z && (e === null || l === ee))) {
      if (Z = e, ee = e === null ? null : l, !e) {
        A.removeAttribute("data-show"), A.textContent = "";
        return;
      }
      A.textContent = e, A.setAttribute("data-tone", l), A.setAttribute("data-show", "1");
    }
  };
  let T = !1;
  N.addEventListener(
    "click",
    () => {
      v.removeAttribute("data-open"), x.focus();
    },
    { signal: y.signal }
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
    { signal: y.signal }
  ), x.addEventListener(
    "click",
    async () => {
      if (T) return;
      const e = r.actions;
      if (e.kind === "business") {
        v.getAttribute("data-open") === "1" ? v.removeAttribute("data-open") : v.setAttribute("data-open", "1");
        return;
      }
      if (e.kind === "persisted_recovery") {
        T = !0, x.disabled = !0, I(null);
        try {
          const l = await e.exitAndReloadRequired();
          l.ok && l.persistenceStatus === "save_requested_debounced" ? I("已清除本页直通标记并请求宿主防抖保存，请手动刷新页面核对。", "info") : l.ok || I(`退出安全直通失败（宿主保存被拒）：${C(l.error)}`, "danger");
        } finally {
          T = !1, x.disabled = !1;
        }
      }
    },
    { signal: y.signal }
  );
  let U = null, te = null, ne = "", re = null, ae = "", se = null, ie = "", oe = null;
  const le = () => {
    p.classList.contains("up") || (p.classList.remove("fa-circle-chevron-down", "down"), p.classList.add("fa-circle-chevron-up", "up")), g.style.display !== "block" && (g.style.display = "block"), L();
  }, J = (e) => {
    const l = te === "normal" && e.mode !== "normal";
    te = e.mode;
    const D = he(e, U);
    D.text !== ne && (ne = D.text, m.textContent = D.text), D.warn !== re && (re = D.warn, D.warn ? m.setAttribute("data-warn", "1") : m.removeAttribute("data-warn"));
    const j = e.mode === "normal";
    j !== se && (se = j, w.hidden = !j, w.disabled = !j, w.style.display = j ? "" : "none");
    let P = "", M = "", B = !1;
    if (e.mode === "normal") {
      const q = e.fluidity.perf, de = U?.archiveReminderCount ?? e.context.archive.reminderCount, ye = de > 0 ? ` · 可归档 ${de} 条` : "";
      P = `v${S.version} · 性能档位：${pe(q.preferences.perfPreset)}${ye} · 流畅性能 / 藏楼 / 字体 / 存储清理`, M = "安全直通", B = !1;
    } else if (e.mode === "persisted_safe") {
      le(), v.removeAttribute("data-open"), P = `v${S.version} · 已进入安全直通，全部业务模块已停用`, M = "退出直通（需重载）", B = !1;
      const q = k(e.persistenceStatus);
      I(
        `${q.title}：${q.detail}`,
        e.persistenceStatus === "save_rejected_page_only" ? "danger" : "info"
      );
    } else
      le(), v.removeAttribute("data-open"), P = `v${S.version} · 安全只读保护态`, M = "安全直通已锁定", B = !0;
    P !== ae && (ae = P, G.textContent = P), M !== ie && (ie = M, x.textContent = M), B !== oe && (oe = B, x.disabled = B), l && i.isConnected && (x.disabled ? A.focus() : x.focus());
  }, me = o ? o.subscribeEntrySummary((e) => {
    U = e, J(r.getState());
  }) : () => {
  };
  J(r.getState());
  const be = r.subscribe(J);
  return V.append(w, x), W.append(G, V, v, A), g.append(W), _ && i.append(_), i.append(n, g), d.appendChild(i), {
    element: i,
    unmount() {
      y.abort(), me(), be(), i.getAttribute(X) === "1" && i.isConnected && i.remove();
    }
  };
}
const Ce = b, fe = `${S.prefix}-wand-item`, z = X, Ae = `
#${b} > .inline-drawer-toggle.inline-drawer-header {
  min-block-size: 44px;
  min-height: 44px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-sizing: border-box;
}
#${b} > .inline-drawer-toggle.inline-drawer-header > .inline-drawer-icon {
  min-width: 44px;
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
#${b} .st-lb-drawer-head-main {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  flex-wrap: wrap;
}
#${b} .st-lb-drawer-status {
  font-size: 11.5px;
  font-weight: 500;
  opacity: 0.85;
}
#${b} .st-lb-drawer-status[data-warn="1"] {
  font-weight: 700;
  text-decoration: underline;
  text-underline-offset: 2px;
}
#${b} .st-lb-drawer-body {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 6px 2px 4px;
}
#${b} .st-lb-drawer-summary {
  font-size: 12px;
  opacity: 0.85;
  line-height: 1.45;
  overflow-wrap: anywhere;
}
#${b} .st-lb-drawer-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
#${b} .st-lb-drawer-btn {
  flex: 1 1 120px;
  min-height: 44px;
  padding: 0 12px;
  margin: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
}
#${b} .st-lb-drawer-btn:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 2px;
}
#${b} .st-lb-drawer-confirm {
  display: none;
  flex-direction: column;
  gap: 8px;
  padding: 8px 10px;
  border-radius: 8px;
  border: 1px solid currentColor;
  font-size: 12px;
  line-height: 1.45;
}
#${b} .st-lb-drawer-confirm[data-open="1"] {
  display: flex;
}
#${b} .st-lb-drawer-notice {
  display: none;
  padding: 8px 10px;
  border-radius: 8px;
  border: 1px solid currentColor;
  font-size: 12px;
  line-height: 1.45;
  overflow-wrap: anywhere;
}
#${b} .st-lb-drawer-notice[data-show="1"] {
  display: block;
}
`;
function H(a, d) {
  if (!a.isConnected || a.hidden || a.hasAttribute("disabled")) return !1;
  let r = a;
  for (; r; ) {
    if (r.hidden || r.inert) return !1;
    const o = d.getComputedStyle(r);
    if (o.display === "none" || o.visibility === "hidden") return !1;
    r = r.parentElement;
  }
  if (typeof d.innerWidth == "number" && d.innerWidth > 0 && typeof a.getClientRects == "function" && a.ownerDocument.body.getBoundingClientRect().width > 0) {
    const o = a.getBoundingClientRect();
    if (o.width <= 0 || o.height <= 0) return !1;
  }
  return !0;
}
function Re(a) {
  const { controller: d, panel: r, doc: t = document, win: o = window } = a, E = "openPanel" in r ? r : null, k = (s) => {
    E ? E.openPanel(s) : r.open(s);
  }, C = [];
  let _ = !1, y = !1;
  const c = () => {
    for (; C.length > 0; )
      try {
        C.pop()?.();
      } catch {
      }
  }, i = ge(t);
  if (i && i.isConnected) {
    const s = i.querySelector("#" + Ce);
    if (!s || s.getAttribute(z) === "1")
      try {
        s && s.remove();
        const n = t.createElement("style");
        n.textContent = Ae;
        const h = (m) => {
          if (H(m, o)) return m;
          const p = Q(t, "extensions-settings-button");
          if (p instanceof HTMLElement) {
            const g = p.querySelector(":scope > .drawer-toggle > .drawer-icon") ?? p.querySelector(":scope > .drawer-toggle, :scope > button") ?? p;
            if (H(g, o)) return g;
          }
          return null;
        }, R = Ee({
          container: i,
          controller: d,
          doc: t,
          entryService: E,
          onOpenPanel: (m) => k(() => h(m)),
          formatPersistence: xe,
          formatErrorText: (m) => we(m),
          styleElement: n
        });
        C.push(() => R.unmount()), _ = !0;
      } catch (n) {
        throw c(), n;
      }
  }
  const f = Q(t, "extensionsMenu");
  if (f && f.isConnected && d.getState().mode === "normal") {
    const s = f.querySelector("#" + fe);
    if (!s || s.getAttribute(z) === "1")
      try {
        s && s.remove();
        const n = t.createElement("div");
        n.id = fe, n.setAttribute(z, "1"), n.className = "list-group-item flex-container flexGap5 interactable", n.setAttribute("role", "button"), n.tabIndex = 0, n.style.minHeight = "44px", n.style.display = "flex", n.style.alignItems = "center";
        const h = t.createElement("span");
        h.textContent = `⛵ ${S.displayName}`, n.appendChild(h);
        const R = () => {
          if (H(n, o)) return n;
          const u = Q(t, "extensionsMenuButton");
          return u instanceof HTMLElement && H(u, o) ? u : null;
        }, m = () => {
          d.getState().mode === "normal" && k(R);
        }, p = (u) => {
          if (u.key === "Enter" || u.key === " " || u.keyCode === 229) {
            if (u.isComposing || u.keyCode === 229) {
              u.stopPropagation();
              return;
            }
            u.preventDefault(), u.stopPropagation(), u.repeat || m();
          }
        };
        n.addEventListener("click", m), n.addEventListener("keydown", p), f.appendChild(n), y = !0;
        let g = !1;
        const L = () => {
          g || (g = !0, n.removeEventListener("click", m), n.removeEventListener("keydown", p), n.getAttribute(z) === "1" && n.isConnected && n.remove());
        }, O = d.subscribe((u) => {
          u.mode !== "normal" && L();
        });
        C.push(() => {
          O(), L();
        });
      } catch {
        y = !1;
      }
  }
  return {
    settingsCardMounted: _,
    wandItemMounted: y,
    unmount: c
  };
}
export {
  Ce as ENTRY_CARD_ID,
  z as OWNER_ATTR,
  fe as WAND_ITEM_ID,
  $e as createEntryService,
  Re as mountLightBoatEntries
};
