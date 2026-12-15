import { L as f } from "./contract-B6QTWIwH.js";
import { t as P, r as W, f as q, a as F } from "./viewport-NMMQ8dvj.js";
const O = `${f.prefix}-entry-card`, H = `${f.prefix}-wand-item`, y = `data-${f.prefix}-owner`;
function G(A) {
  switch (A.mode) {
    case "normal":
      return { label: "运行中", warn: !1 };
    case "persisted_safe":
      return {
        label: A.persistenceStatus === "save_rejected_page_only" ? "安全直通（仅本页）" : "安全直通",
        warn: !0
      };
    case "url_forced_safe":
      return { label: "URL 强制直通", warn: !0 };
    case "config_safe":
      return { label: "配置只读保护", warn: !0 };
    case "destroyed":
      return { label: "已停止", warn: !0 };
  }
}
function K(A) {
  const { controller: h, panel: S, doc: t = document, win: L = window } = A, _ = [];
  let $ = !1, M = !1;
  const R = () => {
    for (; _.length > 0; )
      try {
        _.pop()?.();
      } catch {
      }
  }, T = t.getElementById("extensions_settings2") ?? t.getElementById("extensions_settings");
  if (T && T.isConnected) {
    const d = t.getElementById(O);
    if (!d || d.getAttribute(y) === "1")
      try {
        d && d.remove();
        const e = t.createElement("div");
        e.id = O, e.setAttribute(y, "1");
        const u = () => {
          const n = P(W(L, t));
          for (const [s, I] of Object.entries(n))
            e.style.setProperty(s, I);
        };
        u();
        const w = e.attachShadow({ mode: "open" }), E = t.createElement("style");
        E.textContent = `
        :host {
          display: block;
          margin: 8px 0;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
        }
        * { box-sizing: border-box; }
        .card {
          background: var(--lb-surface, #111622);
          color: var(--lb-text, #f1f5f9);
          border: 1px solid var(--lb-border, #334155);
          border-radius: 12px;
          padding: 12px 14px;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          flex-wrap: wrap;
        }
        .title {
          font-size: 14px;
          font-weight: 700;
          color: var(--lb-text, #f1f5f9);
        }
        .badge {
          font-size: 11.5px;
          font-weight: 600;
          padding: 2px 8px;
          border-radius: 999px;
          background: var(--lb-accent-soft, #102a43);
          color: var(--lb-accent, #38bdf8);
        }
        .badge[data-warn="1"] {
          background: var(--lb-warn-soft, #332508);
          color: var(--lb-warn, #fcd34d);
        }
        .desc {
          margin: 0;
          font-size: 12px;
          color: var(--lb-muted, #9fb0c7);
          line-height: 1.5;
        }
        .actions {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }
        .btn {
          appearance: none;
          flex: 1 1 130px;
          min-height: 44px;
          padding: 0 12px;
          border-radius: 10px;
          border: 1px solid var(--lb-border, #334155);
          background: var(--lb-card-alt, #0f1522);
          color: var(--lb-text, #f1f5f9);
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
        }
        .btn.primary {
          border-color: var(--lb-accent, #38bdf8);
          background: var(--lb-accent, #38bdf8);
          color: var(--lb-accent-text, #062033);
          font-weight: 700;
        }
        .btn.danger {
          border-color: var(--lb-danger, #fda4af);
          background: var(--lb-danger-soft, #3b101b);
          color: var(--lb-danger, #fda4af);
        }
        .btn:disabled {
          opacity: 0.48;
          cursor: not-allowed;
        }
        .btn:focus-visible {
          outline: 2px solid var(--lb-accent, #38bdf8);
          outline-offset: 2px;
        }
        .confirm-bar {
          display: none;
          flex-direction: column;
          gap: 8px;
          padding: 10px;
          border-radius: 10px;
          border: 1px solid var(--lb-warn, #fcd34d);
          background: var(--lb-warn-soft, #332508);
          color: var(--lb-text, #f1f5f9);
          font-size: 12px;
          line-height: 1.5;
        }
        .confirm-bar[data-open="1"] {
          display: flex;
        }
        .notice {
          display: none;
          padding: 8px 10px;
          border-radius: 8px;
          font-size: 12px;
          line-height: 1.5;
          border: 1px solid var(--lb-border, #334155);
          background: var(--lb-card-alt, #0f1522);
          color: var(--lb-text, #f1f5f9);
        }
        .notice[data-show="1"] {
          display: block;
        }
        .notice[data-tone="danger"] {
          border-color: var(--lb-danger, #fda4af);
          background: var(--lb-danger-soft, #3b101b);
        }
      `;
        const o = t.createElement("div");
        o.className = "card", o.setAttribute("role", "region"), o.setAttribute("aria-label", `${f.displayName}扩展入口`);
        const i = t.createElement("div");
        i.className = "head";
        const c = t.createElement("span");
        c.className = "title", c.textContent = `⛵ ${f.displayName} v${f.version}`;
        const m = t.createElement("span");
        m.className = "badge";
        const g = t.createElement("p");
        g.className = "desc", g.textContent = "流畅减绘 · 藏楼整理 · 安心字体 · 存储体检（纯前端只读体检与零宿主改写）";
        const N = t.createElement("div");
        N.className = "actions";
        const x = t.createElement("button");
        x.type = "button", x.className = "btn primary", x.textContent = "打开轻舟面板", x.addEventListener("click", () => {
          u(), S.open(x);
        });
        const a = t.createElement("button");
        a.type = "button", a.className = "btn";
        const r = t.createElement("div");
        r.className = "confirm-bar", r.setAttribute("role", "region"), r.setAttribute("aria-label", "安全直通确认");
        const z = t.createElement("span");
        z.textContent = "确认立即停用本页全部轻舟业务功能，并尝试向宿主请求保存安全直通标记？";
        const B = t.createElement("div");
        B.className = "actions";
        const p = t.createElement("button");
        p.type = "button", p.className = "btn", p.textContent = "取消";
        const b = t.createElement("button");
        b.type = "button", b.className = "btn danger", b.textContent = "确认进入安全直通", B.appendChild(p), B.appendChild(b), r.appendChild(z), r.appendChild(B);
        const l = t.createElement("div");
        l.className = "notice", l.setAttribute("role", "status");
        let v = !1;
        const k = (n, s = "info") => {
          if (!n) {
            l.removeAttribute("data-show"), l.textContent = "";
            return;
          }
          l.textContent = n, l.setAttribute("data-tone", s), l.setAttribute("data-show", "1");
        };
        p.addEventListener("click", () => {
          r.removeAttribute("data-open"), a.focus();
        }), b.addEventListener("click", async () => {
          if (!(v || h.actions.kind !== "business")) {
            v = !0, b.disabled = !0, p.disabled = !0, k(null);
            try {
              await h.actions.setPersistedSafeMode(!0);
            } finally {
              v = !1, b.disabled = !1, p.disabled = !1, r.removeAttribute("data-open");
            }
          }
        }), a.addEventListener("click", async () => {
          if (v) return;
          const n = h.actions;
          if (n.kind === "business") {
            r.getAttribute("data-open") === "1" ? r.removeAttribute("data-open") : r.setAttribute("data-open", "1");
            return;
          }
          if (n.kind === "persisted_recovery") {
            v = !0, a.disabled = !0, k(null);
            try {
              const s = await n.exitAndReloadRequired();
              s.ok && s.persistenceStatus === "save_requested_debounced" ? k("已清除本页直通标记并请求宿主防抖保存，请手动刷新页面核对。", "info") : s.ok || k(`退出安全直通失败（宿主保存被拒）：${q(s.error)}`, "danger");
            } finally {
              v = !1, a.disabled = !1;
            }
          }
        });
        const D = (n) => {
          u();
          const s = G(n);
          if (m.textContent = s.label, s.warn ? m.setAttribute("data-warn", "1") : m.removeAttribute("data-warn"), n.mode === "normal")
            a.textContent = "安全直通", a.disabled = !1;
          else if (n.mode === "persisted_safe") {
            r.removeAttribute("data-open"), a.textContent = "退出直通（需重载）", a.disabled = !1;
            const I = F(n.persistenceStatus);
            k(
              `${I.title}：${I.detail}`,
              n.persistenceStatus === "save_rejected_page_only" ? "danger" : "info"
            );
          } else
            r.removeAttribute("data-open"), a.textContent = "安全直通已锁定", a.disabled = !0;
        };
        D(h.getState());
        const j = h.subscribe(D);
        _.push(() => {
          j(), e.getAttribute(y) === "1" && e.isConnected && e.remove();
        }), N.appendChild(x), N.appendChild(a), i.appendChild(c), i.appendChild(m), o.appendChild(i), o.appendChild(g), o.appendChild(N), o.appendChild(r), o.appendChild(l), w.appendChild(E), w.appendChild(o), T.appendChild(e), $ = !0;
      } catch (e) {
        throw R(), e;
      }
  }
  const C = t.getElementById("extensionsMenu");
  if (C && C.isConnected) {
    const d = t.getElementById(H);
    if (!d || d.getAttribute(y) === "1")
      try {
        d && d.remove();
        const e = t.createElement("div");
        e.id = H, e.setAttribute(y, "1"), e.className = "list-group-item flex-container flexGap5 interactable", e.setAttribute("role", "button"), e.tabIndex = 0, e.style.minHeight = "44px", e.style.display = "flex", e.style.alignItems = "center";
        const u = t.createElement("span");
        u.textContent = `⛵ ${f.displayName}`, e.appendChild(u);
        const w = () => {
          const i = L.getComputedStyle(e), c = C.isConnected ? L.getComputedStyle(C) : null;
          if (e.isConnected && i.display !== "none" && i.visibility !== "hidden" && (!c || c.display !== "none" && c.visibility !== "hidden")) return e;
          const g = t.getElementById("extensionsMenuButton");
          return g instanceof HTMLElement ? g : null;
        }, E = () => S.open(w), o = (i) => {
          (i.key === "Enter" || i.key === " ") && (i.preventDefault(), S.open(w));
        };
        e.addEventListener("click", E), e.addEventListener("keydown", o), C.appendChild(e), M = !0, _.push(() => {
          e.removeEventListener("click", E), e.removeEventListener("keydown", o), e.getAttribute(y) === "1" && e.isConnected && e.remove();
        });
      } catch {
        M = !1;
      }
  }
  return {
    settingsCardMounted: $,
    wandItemMounted: M,
    unmount: R
  };
}
export {
  O as ENTRY_CARD_ID,
  y as OWNER_ATTR,
  H as WAND_ITEM_ID,
  K as mountLightBoatEntries
};
