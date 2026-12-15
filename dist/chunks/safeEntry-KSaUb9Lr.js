import { L as a } from "./contract-B6QTWIwH.js";
const m = `${a.prefix}-entry-card`, l = `data-${a.prefix}-owner`;
function x(f, e = document) {
  const d = e.getElementById("extensions_settings2") ?? e.getElementById("extensions_settings");
  if (!d) return () => {
  };
  const s = e.getElementById(m);
  if (s && s.getAttribute(l) !== "1")
    return () => {
    };
  s && s.remove();
  const t = e.createElement("div");
  t.id = m, t.setAttribute(l, "1");
  const c = t.attachShadow({ mode: "open" }), p = e.createElement("style");
  p.textContent = `
    :host { display: block; margin: 8px 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
    .card {
      background: rgba(24, 30, 46, 0.96);
      color: #f1f5f9;
      border: 1px solid rgba(251, 191, 36, 0.55);
      border-radius: 12px;
      padding: 12px 14px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      font-size: 13px;
      line-height: 1.5;
    }
    .head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .title { font-weight: 700; font-size: 14px; color: #fbbf24; }
    .desc { color: #cbd5e1; margin: 0; }
  `;
  const n = e.createElement("div");
  n.className = "card", n.setAttribute("role", "region"), n.setAttribute("aria-label", `${a.displayName} 安全直通恢复入口`);
  const i = e.createElement("div");
  i.className = "head";
  const r = e.createElement("span");
  r.className = "title", r.textContent = `🛡️ ${a.displayName} v${a.version} · URL 强制安全直通`;
  const o = e.createElement("p");
  return o.className = "desc", o.textContent = f.getRecoveryInstructions(), i.appendChild(r), n.appendChild(i), n.appendChild(o), c.appendChild(p), c.appendChild(n), d.appendChild(t), () => {
    t.getAttribute(l) === "1" && t.isConnected && t.remove();
  };
}
export {
  x as mountColdSafeRecoveryCard
};
