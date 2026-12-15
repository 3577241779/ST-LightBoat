function i(e, t) {
  return t.ownerDocument === e && t.isConnected && !t.closest("#bg_tabs,template,.template_element");
}
function l(e, t, n = e) {
  return Array.from(n.querySelectorAll(t)).filter((r) => i(e, r));
}
function f(e) {
  const t = l(e, "#extensions-settings-button > #rm_extensions_block");
  if (t.length !== 1) return null;
  const n = l(e, "#extensions_settings2", t[0]), r = n.length ? n : l(e, "#extensions_settings", t[0]);
  return r.length === 1 ? r[0] : null;
}
function a(e) {
  const t = l(e, "body > #sheld > #chat");
  return t.length === 1 ? t[0] : !e.defaultView && !e.querySelector("#sheld") ? c(e, "chat") : null;
}
function c(e, t) {
  if (!/^[\w-]+$/.test(t)) return null;
  const n = e.querySelectorAll("#" + t);
  return n.length === 1 && i(e, n[0]) ? n[0] : null;
}
function b(e, t) {
  const n = a(e);
  return n && n.matches("body > #sheld > #chat") && c(e, "chat") === n && e.getElementById("chat") === n && t && typeof t == "object" && Reflect.get(t, "length") === 1 && Reflect.get(t, "0") === n ? n : null;
}
function h(e, t) {
  if (!/^[\w-]+$/.test(t)) return null;
  const n = l(e, "#" + t);
  return n.length === 1 ? n[0] : null;
}
function m(e, t) {
  if (typeof MutationObserver > "u") return () => {
  };
  const n = /* @__PURE__ */ new Set(), r = new MutationObserver((s) => {
    s.some(
      (o) => o.target !== e.body || [...o.addedNodes, ...o.removedNodes].some(
        (u) => u instanceof Element && (u.matches("#bg_tabs,#sheld,#chat") || u.querySelector("#bg_tabs,#sheld,#chat"))
      )
    ) && t();
  });
  e.body && r.observe(e.body, { childList: !0 });
  for (const s of [e.getElementById("bg_tabs"), a(e)?.parentElement])
    !s || !s.isConnected || s.ownerDocument !== e || s === e.body || s === e.documentElement || n.has(s) || (n.add(s), r.observe(s, { childList: !0, subtree: s.id === "bg_tabs" }));
  return () => {
    r.disconnect(), n.clear();
  };
}
export {
  h as a,
  c as b,
  a as c,
  f as s,
  b as u,
  m as w
};
