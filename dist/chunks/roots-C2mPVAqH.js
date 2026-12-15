function u(e, t) {
  return t.ownerDocument === e && t.isConnected && !t.closest("#bg_tabs,template,.template_element");
}
function l(e, t, n = e) {
  return Array.from(n.querySelectorAll(t)).filter((s) => u(e, s));
}
function m(e) {
  const t = l(e, "#extensions-settings-button > #rm_extensions_block");
  if (t.length !== 1) return null;
  const n = l(e, "#extensions_settings2", t[0]), s = n.length ? n : l(e, "#extensions_settings", t[0]);
  return s.length === 1 ? s[0] : null;
}
function i(e) {
  const t = l(e, "body > #sheld > #chat");
  return t.length === 1 ? t[0] : !e.defaultView && !e.querySelector("#sheld") ? c(e, "chat") : null;
}
function c(e, t) {
  if (!/^[\w-]+$/.test(t)) return null;
  const n = e.querySelectorAll("#" + t);
  return n.length === 1 && u(e, n[0]) ? n[0] : null;
}
function b(e, t) {
  const n = i(e);
  return n && n.matches("body > #sheld > #chat") && c(e, "chat") === n && e.getElementById("chat") === n && t && typeof t == "object" && Reflect.get(t, "length") === 1 && Reflect.get(t, "0") === n ? n : null;
}
function h(e, t) {
  if (!/^[\w-]+$/.test(t)) return null;
  const n = l(e, "#" + t);
  return n.length === 1 ? n[0] : null;
}
function p(e, t) {
  if (typeof MutationObserver > "u") return () => {
  };
  const n = /* @__PURE__ */ new Set(), s = new MutationObserver((r) => {
    r.some(
      (o) => o.target !== e.body || [...o.addedNodes, ...o.removedNodes].some(
        (a) => a instanceof Element && (a.matches('#bg_tabs,#sheld,#chat,div[name="templatesAndPopupsWrapper"]') || a.querySelector("#bg_tabs,#sheld,#chat"))
      )
    ) && t();
  });
  e.body && s.observe(e.body, { childList: !0 });
  for (const r of [e.getElementById("bg_tabs"), i(e)?.parentElement])
    !r || !r.isConnected || r.ownerDocument !== e || r === e.body || r === e.documentElement || n.has(r) || (n.add(r), s.observe(r, { childList: !0, subtree: r.id === "bg_tabs" }));
  return () => {
    s.disconnect(), n.clear();
  };
}
function f(e) {
  const [t, n] = l(e, 'body > div[name="templatesAndPopupsWrapper"]');
  return t && !n ? t : null;
}
function d(e) {
  const t = Array.from(e.querySelectorAll("#character_template")).filter(
    (s) => s.isConnected && s.ownerDocument === e && !s.closest("#bg_tabs,template")
  ), n = t[0];
  return t.length === 1 && n?.matches("div.template_element") && n.parentElement === f(e) ? n : null;
}
export {
  h as a,
  c as b,
  i as c,
  f as d,
  d as e,
  m as s,
  b as u,
  p as w
};
