import { s as h } from "./roots-sY3G9w5n.js";
function k(l, t = document) {
  const c = h(t), n = t.createElement("div");
  if (n.id = "st-lightboat-entry-card", c?.querySelector("#" + n.id)) return () => {
  };
  n.dataset.stLightboatOwner = "1", n.className = "inline-drawer";
  const d = new AbortController(), w = l.kind === "url_forced_safe_only" ? "URL 强制安全直通" : l.kind === "persisted_safe" ? "持久安全直通" : "配置只读保护", a = t.createElement("div");
  a.className = "inline-drawer-toggle inline-drawer-header", a.setAttribute("aria-expanded", "true"), a.setAttribute("aria-controls", "st-lightboat-drawer-content"), a.style.cssText = "min-block-size:44px;min-height:44px;display:flex;align-items:center;justify-content:space-between;box-sizing:border-box";
  const x = t.createElement("span");
  x.style.cssText = "display:inline-flex;align-items:center;gap:6px;min-width:0;flex-wrap:wrap";
  const f = t.createElement("b");
  f.textContent = "⛵ 轻舟";
  const p = t.createElement("span");
  p.className = "st-lb-drawer-status", p.setAttribute("data-warn", "1"), p.style.cssText = "font-size:12px;opacity:.9", p.textContent = w, x.append(f, p);
  const r = t.createElement("div");
  r.className = "inline-drawer-icon fa-solid fa-circle-chevron-up up", r.style.cssText = "min-width:44px;min-height:44px;display:inline-flex;align-items:center;justify-content:center", a.append(x, r);
  const o = t.createElement("div");
  o.id = "st-lightboat-drawer-content", o.className = "inline-drawer-content", o.style.cssText = "display:block;padding:8px 4px", r.setAttribute("aria-controls", o.id);
  const y = () => {
    const e = r.classList.contains("up") ? "true" : "false";
    for (const s of [a, r])
      s.getAttribute("aria-expanded") !== e && s.setAttribute("aria-expanded", e);
  };
  y();
  let m;
  const b = () => {
    clearTimeout(m), m = setTimeout(y, 0);
  };
  d.signal.addEventListener("abort", () => clearTimeout(m), { once: !0 }), a.addEventListener("click", b, { signal: d.signal }), r.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Enter" || e.key === " " || e.keyCode === 229) {
        if (e.isComposing || e.keyCode === 229 || e.repeat) {
          e.stopPropagation(), e.repeat && !e.isComposing && e.keyCode !== 229 && e.preventDefault();
          return;
        }
        b();
      }
    },
    { signal: d.signal }
  );
  const u = t.createElement("p");
  if (u.setAttribute("role", "status"), u.style.cssText = "margin:0 0 8px;font-size:12.5px;line-height:1.5", u.textContent = l.getRecoveryInstructions(), o.append(u), c && l.kind === "persisted_safe" && l.exitAndReloadRequired) {
    const e = l.exitAndReloadRequired, s = t.createElement("button");
    s.type = "button", s.className = "menu_button", s.textContent = "退出直通（需重载）", s.style.cssText = "min-height:44px;padding:0 12px";
    let g = !1;
    s.addEventListener(
      "keydown",
      (i) => {
        (i.key === "Enter" || i.keyCode === 229) && (i.stopPropagation(), i.repeat && !i.isComposing && i.keyCode !== 229 && i.preventDefault());
      },
      { signal: d.signal }
    ), s.addEventListener(
      "click",
      async () => {
        if (!(g || s.disabled || !n.isConnected || h(t) !== c)) {
          g = !0, s.disabled = !0;
          try {
            const i = await e();
            n.isConnected && (u.textContent = i.ok ? "已请求宿主保存，重载核对。" : "未确认保存，请检查配置。");
          } finally {
            g = !1;
          }
        }
      },
      { signal: d.signal }
    ), o.append(s);
  }
  return n.append(a, o), c || (n.style.cssText = "margin:8px;padding:8px;border:1px solid currentColor;border-radius:8px"), (c ?? t.body).append(n), () => {
    d.abort(), n.dataset.stLightboatOwner === "1" && n.isConnected && n.remove();
  };
}
export {
  k as mountColdSafeRecoveryCard
};
