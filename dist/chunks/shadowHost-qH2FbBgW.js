import { a as et } from "./roots-C2mPVAqH.js";
import { a as se, L as mt } from "./contract-DAptxm-C.js";
import { f as V, a as tl, b as en, c as Ve, d as vt, e as Ge, g as nl, h as ll, i as rl, j as Rt, k as al, l as sl, m as Rn, n as tn, o as nn, p as Mn, q as ln, r as Pn, s as il, t as He, u as Se, v as rn, w as ol, x as cl, y as dl, z as ul, A as nt, B as bl, C as pl, D as hl, E as fl } from "./copy-DguuLwXu.js";
var kt, ae, $n, Ke, an, An, Bn, Mt, bt, at, In, Gt, Ht, Ft, gt = {}, yt = [], ml = /acit|ex(?:s|g|n|p|$)|rph|grid|ows|mnc|ntw|ine[ch]|zoo|^ord|itera/i, Ct = Array.isArray;
function Le(n, t) {
  for (var l in t) n[l] = t[l];
  return n;
}
function Wt(n) {
  n && n.parentNode && n.parentNode.removeChild(n);
}
function Ln(n, t, l) {
  var r, u, s, c = {};
  for (s in t) s == "key" ? r = t[s] : s == "ref" ? u = t[s] : c[s] = t[s];
  if (arguments.length > 2 && (c.children = arguments.length > 3 ? kt.call(arguments, 2) : l), typeof n == "function" && n.defaultProps != null) for (s in n.defaultProps) c[s] === void 0 && (c[s] = n.defaultProps[s]);
  return pt(n, c, r, u, null);
}
function pt(n, t, l, r, u) {
  var s = { type: n, props: t, key: l, ref: r, __k: null, __: null, __b: 0, __e: null, __c: null, constructor: void 0, __v: u ?? ++$n, __i: -1, __u: 0 };
  return u == null && ae.vnode != null && ae.vnode(s), s;
}
function ce(n) {
  return n.children;
}
function ht(n, t) {
  this.props = n, this.context = t;
}
function Qe(n, t) {
  if (t == null) return n.__ ? Qe(n.__, n.__i + 1) : null;
  for (var l; t < n.__k.length; t++) if ((l = n.__k[t]) != null && l.__e != null) return l.__e;
  return typeof n.type == "function" ? Qe(n) : null;
}
function vl(n) {
  if (n.__P && n.__d) {
    var t = n.__v, l = t.__e, r = [], u = [], s = Le({}, t);
    s.__v = t.__v + 1, ae.vnode && ae.vnode(s), Qt(n.__P, s, t, n.__n, n.__P.namespaceURI, 32 & t.__u ? [l] : null, r, l ?? Qe(t), !!(32 & t.__u), u), s.__v = t.__v, s.__.__k[s.__i] = s, On(r, s, u), t.__e = t.__ = null, s.__e != l && Dn(s);
  }
}
function Dn(n) {
  if ((n = n.__) != null && n.__c != null) return n.__e = n.__c.base = null, n.__k.some(function(t) {
    if (t != null && t.__e != null) return n.__e = n.__c.base = t.__e;
  }), Dn(n);
}
function sn(n) {
  (!n.__d && (n.__d = !0) && Ke.push(n) && !xt.__r++ || an != ae.debounceRendering) && ((an = ae.debounceRendering) || An)(xt);
}
function xt() {
  try {
    for (var n, t = 1; Ke.length; ) Ke.length > t && Ke.sort(Bn), n = Ke.shift(), t = Ke.length, vl(n);
  } finally {
    Ke.length = xt.__r = 0;
  }
}
function Nn(n, t, l, r, u, s, c, i, o, b, p) {
  var h, d, v, a, x, y, P = r && r.__k || yt, T = t.length;
  for (o = gl(l, t, P, o, T), h = 0; h < T; h++) (v = l.__k[h]) != null && (d = v.__i != -1 && P[v.__i] || gt, v.__i = h, y = Qt(n, v, d, u, s, c, i, o, b, p), a = v.__e, v.ref && d.ref != v.ref && (d.ref && Yt(d.ref, null, v), p.push(v.ref, v.__c || a, v)), x == null && a != null && (x = a), 4 & v.__u ? (o = Hn(v, o, n), d.__e && (d.__e = null)) : typeof v.type == "function" && y !== void 0 ? o = y : a && (o = a.nextSibling), v.__u &= -7);
  return l.__e = x, o;
}
function gl(n, t, l, r, u) {
  var s, c, i, o, b, p = l.length, h = p, d = 0;
  for (n.__k = new Array(u), s = 0; s < u; s++) (c = t[s]) != null && typeof c != "boolean" && typeof c != "function" ? (typeof c == "string" || typeof c == "number" || typeof c == "bigint" || c.constructor == String ? c = n.__k[s] = pt(null, c, null, null, null) : Ct(c) ? c = n.__k[s] = pt(ce, { children: c }, null, null, null) : c.constructor === void 0 && c.__b > 0 ? c = n.__k[s] = pt(c.type, c.props, c.key, c.ref ? c.ref : null, c.__v) : n.__k[s] = c, o = s + d, c.__ = n, c.__b = n.__b + 1, i = null, (b = c.__i = yl(c, l, o, h)) != -1 && (h--, (i = l[b]) && (i.__u |= 2)), i == null || i.__v == null ? (b == -1 && (u > p ? d-- : u < p && d++), typeof c.type != "function" && (c.__u |= 4)) : b != o && (b == o - 1 ? d-- : b == o + 1 ? d++ : (b > o ? d-- : d++, c.__u |= 4))) : n.__k[s] = null;
  if (h) for (s = 0; s < p; s++) (i = l[s]) != null && (2 & i.__u) == 0 && (i.__e == r && (r = Qe(i)), zn(i, i));
  return r;
}
function Hn(n, t, l) {
  var r, u;
  if (typeof n.type == "function") {
    for (r = n.__k, u = 0; r && u < r.length; u++) r[u] && (r[u].__ = n, t = Hn(r[u], t, l));
    return t;
  }
  n.__e != t && (t && n.type && !t.parentNode && (t = Qe(n)), t = l.insertBefore(n.__e, t || null));
  do
    t = t && t.nextSibling;
  while (t != null && t.nodeType == 8);
  return t;
}
function yl(n, t, l, r) {
  var u, s, c, i = n.key, o = n.type, b = t[l], p = b != null && (2 & b.__u) == 0;
  if (b === null && i == null || p && i == b.key && o == b.type) return l;
  if (r > (p ? 1 : 0)) {
    for (u = l - 1, s = l + 1; u >= 0 || s < t.length; ) if ((b = t[c = u >= 0 ? u-- : s++]) != null && (2 & b.__u) == 0 && i == b.key && o == b.type) return c;
  }
  return -1;
}
function on(n, t, l) {
  t[0] == "-" ? n.setProperty(t, l ?? "") : n[t] = l == null ? "" : typeof l != "number" || ml.test(t) ? l : l + "px";
}
function ct(n, t, l, r, u) {
  var s, c;
  e: if (t == "style") if (typeof l == "string") n.style.cssText = l;
  else {
    if (typeof r == "string" && (n.style.cssText = r = ""), r) for (t in r) l && t in l || on(n.style, t, "");
    if (l) for (t in l) r && l[t] == r[t] || on(n.style, t, l[t]);
  }
  else if (t[0] == "o" && t[1] == "n") s = t != (t = t.replace(In, "$1")), c = t.toLowerCase(), t = c in n || t == "onFocusOut" || t == "onFocusIn" ? c.slice(2) : t.slice(2), n.l || (n.l = {}), n.l[t + s] = l, l ? r ? l[at] = r[at] : (l[at] = Gt, n.addEventListener(t, s ? Ft : Ht, s)) : n.removeEventListener(t, s ? Ft : Ht, s);
  else {
    if (u == "http://www.w3.org/2000/svg") t = t.replace(/xlink(H|:h)/, "h").replace(/sName$/, "s");
    else if (t != "width" && t != "height" && t != "href" && t != "list" && t != "form" && t != "tabIndex" && t != "download" && t != "rowSpan" && t != "colSpan" && t != "role" && t != "popover" && t in n) try {
      n[t] = l ?? "";
      break e;
    } catch {
    }
    typeof l == "function" || (l == null || l === !1 && t[4] != "-" ? n.removeAttribute(t) : n.setAttribute(t, t == "popover" && l == 1 ? "" : l));
  }
}
function cn(n) {
  return function(t) {
    if (this.l) {
      var l = this.l[t.type + n];
      if (t[bt] == null) t[bt] = Gt++;
      else if (t[bt] < l[at]) return;
      return l(ae.event ? ae.event(t) : t);
    }
  };
}
function Qt(n, t, l, r, u, s, c, i, o, b) {
  var p, h, d, v, a, x, y, P, T, E, _, H, F, J, k, A, B = t.type;
  if (t.constructor !== void 0) return null;
  128 & l.__u && (o = !!(32 & l.__u), s = [i = t.__e = l.__e]), (p = ae.__b) && p(t);
  e: if (typeof B == "function") {
    h = c.length;
    try {
      if (T = t.props, E = B.prototype && B.prototype.render, _ = (p = B.contextType) && r[p.__c], H = p ? _ ? _.props.value : p.__ : r, l.__c ? P = (d = t.__c = l.__c).__ = d.__E : (E ? t.__c = d = new B(T, H) : (t.__c = d = new ht(T, H), d.constructor = B, d.render = wl), _ && _.sub(d), d.state || (d.state = {}), d.__n = r, v = d.__d = !0, d.__h = [], d._sb = []), E && d.__s == null && (d.__s = d.state), E && B.getDerivedStateFromProps != null && (d.__s == d.state && (d.__s = Le({}, d.__s)), Le(d.__s, B.getDerivedStateFromProps(T, d.__s))), a = d.props, x = d.state, d.__v = t, v) E && B.getDerivedStateFromProps == null && d.componentWillMount != null && d.componentWillMount(), E && d.componentDidMount != null && d.__h.push(d.componentDidMount);
      else {
        if (E && B.getDerivedStateFromProps == null && T !== a && d.componentWillReceiveProps != null && d.componentWillReceiveProps(T, H), t.__v == l.__v || !d.__e && d.shouldComponentUpdate != null && d.shouldComponentUpdate(T, d.__s, H) === !1) {
          t.__v != l.__v && (d.props = T, d.state = d.__s, d.__d = !1), t.__e = l.__e, t.__k = l.__k, t.__k.some(function($) {
            $ && ($.__ = t);
          }), yt.push.apply(d.__h, d._sb), d._sb = [], d.__h.length && c.push(d), i = Qe(l);
          break e;
        }
        d.componentWillUpdate != null && d.componentWillUpdate(T, d.__s, H), E && d.componentDidUpdate != null && d.__h.push(function() {
          d.componentDidUpdate(a, x, y);
        });
      }
      if (d.context = H, d.props = T, d.__P = n, d.__e = !1, F = ae.__r, J = 0, E) d.state = d.__s, d.__d = !1, F && F(t), p = d.render(d.props, d.state, d.context), yt.push.apply(d.__h, d._sb), d._sb = [];
      else do
        d.__d = !1, F && F(t), p = d.render(d.props, d.state, d.context), d.state = d.__s;
      while (d.__d && ++J < 25);
      d.state = d.__s, d.getChildContext != null && (r = Le(Le({}, r), d.getChildContext())), E && !v && d.getSnapshotBeforeUpdate != null && (y = d.getSnapshotBeforeUpdate(a, x)), k = p != null && p.type === ce && p.key == null ? Kn(p.props.children) : p, i = Nn(n, Ct(k) ? k : [k], t, l, r, u, s, c, i, o, b), d.base = t.__e, t.__u &= -161, d.__h.length && c.push(d), P && (d.__E = d.__ = null);
    } catch ($) {
      if (c.length = h, t.__v = null, o || s != null) {
        if ($.then) {
          for (t.__u |= o ? 160 : 128; i && i.nodeType == 8 && i.nextSibling; ) i = i.nextSibling;
          s != null && (s[s.indexOf(i)] = null), t.__e = i;
        } else if (s != null) for (A = s.length; A--; ) Wt(s[A]);
      } else t.__e = l.__e;
      t.__k == null && (t.__k = l.__k || []), $.then || Fn(t), ae.__e($, t, l);
    }
  } else s == null && t.__v == l.__v ? (t.__k = l.__k, t.__e = l.__e) : i = t.__e = xl(l.__e, t, l, r, u, s, c, o, b);
  return (p = ae.diffed) && p(t), 128 & t.__u ? void 0 : i;
}
function Fn(n) {
  n && (n.__c && (n.__c.__e = !0), n.__k && n.__k.some(Fn));
}
function On(n, t, l) {
  for (var r = 0; r < l.length; r++) Yt(l[r], l[++r], l[++r]);
  ae.__c && ae.__c(t, n), n.some(function(u) {
    try {
      n = u.__h, u.__h = [], n.some(function(s) {
        s.call(u);
      });
    } catch (s) {
      ae.__e(s, u.__v);
    }
  });
}
function Kn(n) {
  return typeof n != "object" || n == null || n.__b > 0 ? n : Ct(n) ? n.map(Kn) : n.constructor !== void 0 ? null : Le({}, n);
}
function xl(n, t, l, r, u, s, c, i, o) {
  var b, p, h, d, v, a, x, y = l.props || gt, P = t.props, T = t.type;
  if (T == "svg" ? u = "http://www.w3.org/2000/svg" : T == "math" ? u = "http://www.w3.org/1998/Math/MathML" : u || (u = "http://www.w3.org/1999/xhtml"), s != null) {
    for (b = 0; b < s.length; b++) if ((v = s[b]) && "setAttribute" in v == !!T && (T ? v.localName == T : v.nodeType == 3)) {
      n = v, s[b] = null;
      break;
    }
  }
  if (n == null) {
    if (T == null) return document.createTextNode(P);
    n = document.createElementNS(u, T, P.is && P), i && (ae.__m && ae.__m(t, s), i = !1), s = null;
  }
  if (T == null) y === P || i && n.data == P || (n.data = P);
  else {
    if (s = T == "textarea" && P.defaultValue != null ? null : s && kt.call(n.childNodes), !i && s != null) for (y = {}, b = 0; b < n.attributes.length; b++) y[(v = n.attributes[b]).name] = v.value;
    for (b in y) v = y[b], b == "dangerouslySetInnerHTML" ? h = v : b == "children" || b in P || b == "value" && "defaultValue" in P || b == "checked" && "defaultChecked" in P || ct(n, b, null, v, u);
    for (b in P) v = P[b], b == "children" ? d = v : b == "dangerouslySetInnerHTML" ? p = v : b == "value" ? a = v : b == "checked" ? x = v : i && typeof v != "function" || y[b] === v || ct(n, b, v, y[b], u);
    if (p) i || h && (p.__html == h.__html || p.__html == n.innerHTML) || (n.innerHTML = p.__html), t.__k = [];
    else if (h && (n.innerHTML = ""), Nn(t.type == "template" ? n.content : n, Ct(d) ? d : [d], t, l, r, T == "foreignObject" ? "http://www.w3.org/1999/xhtml" : u, s, c, s ? s[0] : l.__k && Qe(l, 0), i, o), s != null) for (b = s.length; b--; ) Wt(s[b]);
    i && T != "textarea" || (b = "value", T == "progress" && a == null ? n.removeAttribute("value") : a != null && (a !== n[b] || T == "progress" && !a || T == "option" && a != y[b]) && ct(n, b, a, y[b], u), b = "checked", x != null && x != n[b] && ct(n, b, x, y[b], u));
  }
  return n;
}
function Yt(n, t, l) {
  try {
    if (typeof n == "function") {
      var r = typeof n.__u == "function";
      r && n.__u(), r && t == null || (n.__u = n(t));
    } else n.current = t;
  } catch (u) {
    ae.__e(u, l);
  }
}
function zn(n, t, l) {
  var r, u;
  if (ae.unmount && ae.unmount(n), (r = n.ref) && (r.current && r.current != n.__e || Yt(r, null, t)), (r = n.__c) != null) {
    if (r.componentWillUnmount) try {
      r.componentWillUnmount();
    } catch (s) {
      ae.__e(s, t);
    }
    r.base = r.__P = r.__n = null;
  }
  if (r = n.__k) for (u = 0; u < r.length; u++) r[u] && zn(r[u], t, l || typeof n.type != "function");
  l || Wt(n.__e), n.__c = n.__ = n.__e = void 0;
}
function wl(n, t, l) {
  return this.constructor(n, l);
}
function dn(n, t, l) {
  var r, u, s, c;
  t == document && (t = document.documentElement), ae.__ && ae.__(n, t), u = (r = !1) ? null : t.__k, s = [], c = [], Qt(t, n = t.__k = Ln(ce, null, [n]), u || gt, gt, t.namespaceURI, u ? null : t.firstChild ? kt.call(t.childNodes) : null, s, u ? u.__e : t.firstChild, r, c), On(s, n, c), n.props.children = null;
}
kt = yt.slice, ae = { __e: function(n, t, l, r) {
  for (var u, s, c; t = t.__; ) if ((u = t.__c) && !u.__) try {
    if ((s = u.constructor) && s.getDerivedStateFromError != null && (u.setState(s.getDerivedStateFromError(n)), c = u.__d), u.componentDidCatch != null && (u.componentDidCatch(n, r || {}), c = u.__d), c) return u.__E = u;
  } catch (i) {
    n = i;
  }
  throw n;
} }, $n = 0, ht.prototype.setState = function(n, t) {
  var l;
  l = this.__s != null && this.__s != this.state ? this.__s : this.__s = Le({}, this.state), typeof n == "function" && (n = n(Le({}, l), this.props)), n && Le(l, n), n != null && this.__v && (t && this._sb.push(t), sn(this));
}, ht.prototype.forceUpdate = function(n) {
  this.__v && (this.__e = !0, n && this.__h.push(n), sn(this));
}, ht.prototype.render = ce, Ke = [], An = typeof Promise == "function" ? Promise.prototype.then.bind(Promise.resolve()) : setTimeout, Bn = function(n, t) {
  return n.__v.__b - t.__v.__b;
}, xt.__r = 0, Mt = Math.random().toString(8), bt = "__d" + Mt, at = "__a" + Mt, In = /(PointerCapture)$|Capture$/i, Gt = 0, Ht = cn(!1), Ft = cn(!0);
var _l = 0;
function e(n, t, l, r, u, s) {
  t || (t = {});
  var c, i, o = t;
  if ("ref" in o) for (i in o = {}, t) i == "ref" ? c = t[i] : o[i] = t[i];
  var b = { type: n, props: o, key: l, ref: c, __k: null, __: null, __b: 0, __e: null, __c: null, constructor: void 0, __v: --_l, __i: -1, __u: 0, __source: u, __self: s };
  if (typeof n == "function" && (c = n.defaultProps)) for (i in c) o[i] === void 0 && (o[i] = c[i]);
  return ae.vnode && ae.vnode(b), b;
}
var tt, be, Pt, un, st = 0, qn = [], fe = ae, bn = fe.__b, pn = fe.__r, hn = fe.diffed, fn = fe.__c, mn = fe.unmount, vn = fe.__;
function St(n, t) {
  fe.__h && fe.__h(be, n, st || t), st = 0;
  var l = be.__H || (be.__H = { __: [], __h: [] });
  return n >= l.__.length && l.__.push({}), l.__[n];
}
function K(n) {
  return st = 1, kl(jn, n);
}
function kl(n, t, l) {
  var r = St(tt++, 2);
  if (r.t = n, !r.__c && (r.__ = [jn(void 0, t), function(i) {
    var o = r.__N ? r.__N[0] : r.__[0], b = r.t(o, i);
    o !== b && (r.__N = [b, r.__[1]], r.__c.setState({}));
  }], r.__c = be, !be.__f)) {
    var u = function(i, o, b) {
      if (!r.__c.__H) return !0;
      var p = !1, h = r.__c.props !== i;
      if (r.__c.__H.__.some(function(v) {
        if (v.__N) {
          p = !0;
          var a = v.__[0];
          v.__ = v.__N, v.__N = void 0, a !== v.__[0] && (h = !0);
        }
      }), s) {
        var d = s.call(this, i, o, b);
        return p ? d || h : d;
      }
      return !p || h;
    };
    be.__f = !0;
    var s = be.shouldComponentUpdate, c = be.componentWillUpdate;
    be.componentWillUpdate = function(i, o, b) {
      if (this.__e) {
        var p = s;
        s = void 0, u(i, o, b), s = p;
      }
      c && c.call(this, i, o, b);
    }, be.shouldComponentUpdate = u;
  }
  return r.__N || r.__;
}
function X(n, t) {
  var l = St(tt++, 3);
  !fe.__s && Xt(l.__H, t) && (l.__ = n, l.u = t, be.__H.__h.push(l));
}
function Ot(n, t) {
  var l = St(tt++, 4);
  !fe.__s && Xt(l.__H, t) && (l.__ = n, l.u = t, be.__h.push(l));
}
function M(n) {
  return st = 5, Jt(function() {
    return { current: n };
  }, []);
}
function Jt(n, t) {
  var l = St(tt++, 7);
  return Xt(l.__H, t) && (l.__ = n(), l.__H = t, l.__h = n), l.__;
}
function Kt(n, t) {
  return st = 8, Jt(function() {
    return n;
  }, t);
}
function Cl() {
  for (var n; n = qn.shift(); ) {
    var t = n.__H;
    if (n.__P && t) try {
      t.__h.some(ft), t.__h.some(zt), t.__h = [];
    } catch (l) {
      t.__h = [], fe.__e(l, n.__v);
    }
  }
}
fe.__b = function(n) {
  be = null, bn && bn(n);
}, fe.__ = function(n, t) {
  n && t.__k && t.__k.__m && (n.__m = t.__k.__m), vn && vn(n, t);
}, fe.__r = function(n) {
  pn && pn(n), tt = 0;
  var t = (be = n.__c).__H;
  t && (Pt === be ? (t.__h = [], be.__h = [], t.__.some(function(l) {
    l.__N && (l.__ = l.__N), l.u = l.__N = void 0;
  })) : (t.__h.some(ft), t.__h.some(zt), t.__h = [], tt = 0)), Pt = be;
}, fe.diffed = function(n) {
  hn && hn(n);
  var t = n.__c;
  t && t.__H && (t.__H.__h.length && (qn.push(t) !== 1 && un === fe.requestAnimationFrame || ((un = fe.requestAnimationFrame) || Sl)(Cl)), t.__H.__.some(function(l) {
    l.u && (l.__H = l.u, l.u = void 0);
  })), Pt = be = null;
}, fe.__c = function(n, t) {
  t.some(function(l) {
    try {
      l.__h.some(ft), l.__h = l.__h.filter(function(r) {
        return !r.__ || zt(r);
      });
    } catch (r) {
      t.some(function(u) {
        u.__h && (u.__h = []);
      }), t = [], fe.__e(r, l.__v);
    }
  }), fn && fn(n, t);
}, fe.unmount = function(n) {
  mn && mn(n);
  var t, l = n.__c;
  l && l.__H && (l.__H.__.some(function(r) {
    try {
      ft(r);
    } catch (u) {
      t = u;
    }
  }), l.__H = void 0, t && fe.__e(t, l.__v));
};
var gn = typeof requestAnimationFrame == "function";
function Sl(n) {
  var t, l = function() {
    clearTimeout(r), gn && cancelAnimationFrame(t), setTimeout(n);
  }, r = setTimeout(l, 35);
  gn && (t = requestAnimationFrame(l));
}
function ft(n) {
  var t = be, l = n.__c;
  typeof l == "function" && (n.__c = void 0, l()), be = t;
}
function zt(n) {
  var t = be;
  n.__c = n.__(), be = t;
}
function Xt(n, t) {
  return !n || n.length !== t.length || t.some(function(l, r) {
    return l !== n[r];
  });
}
function jn(n, t) {
  return typeof t == "function" ? t(n) : t;
}
function Tl(n) {
  switch (n) {
    case "recycle":
      return {
        title: "确认移入安全回收站（SafeVault）",
        tone: "warn",
        risk: "分类仅为启发式提示，并非垃圾证明。确认后将先完整写入本地 SafeVault 并往返核对 SHA-256 与原文，全部核对通过后才从 LocalStorage 移除；任何校验失败整批不删。",
        primaryLabel: "确认备份并清理"
      };
    case "restore":
      return {
        title: "确认从回收站还原键值",
        tone: "info",
        risk: "将校验 SafeVault 备份完整性并写回 LocalStorage，原备份条目继续保留。若目标键已存在新值，可选择覆盖（先备份被替换值）或跳过。",
        primaryLabel: "确认还原"
      };
    case "purge":
      return {
        title: "确认永久删除回收站记录",
        tone: "danger",
        risk: "此操作将从同站 SafeVault 永久删除所选备份条目且不可撤销；如需长期留存请先导出站外备份。",
        primaryLabel: "确认永久删除"
      };
    case "clear_bucket":
      return {
        title: "确认清理 CacheStorage 缓存桶（不可逆）",
        tone: "danger",
        risk: "缓存桶清理不进入回收站、无法从 SafeVault 恢复。提交前将再次复核桶内容校验和，请暂停其他标签页对该站点的缓存写入。",
        primaryLabel: "确认清理缓存桶"
      };
    case "export":
      return {
        title: "确认准备站外备份导出载荷",
        tone: "info",
        risk: "导出包包含明文键值，请妥善保管且勿公开分享。生成载荷本身不等于已保存到站外，请在下一步执行下载或分享。",
        primaryLabel: "准备导出载荷"
      };
    case "import":
      return {
        title: "确认导入备份至回收站",
        tone: "warn",
        risk: "导入会校验格式、站点、账户与逐条校验和，并仅写入 SafeVault（不会直接覆盖 LocalStorage；需在回收站另行发起还原）。请只导入你自己可信的备份。",
        primaryLabel: "确认导入回收站"
      };
  }
}
function El(n) {
  const { preview: t, busy: l, onCancel: r, onConfirm: u } = n, s = M(null), c = M(null), i = M(!1), o = Tl(t.kind);
  X(() => {
    i.current = !1, c.current?.focus();
  }, [t.token]);
  const b = (v) => {
    l || i.current || (i.current = !0, u(t.token, v));
  }, p = (v) => {
    if (v.key === "Escape") {
      v.preventDefault(), v.stopPropagation(), l || r(t.token);
      return;
    }
    if (v.key === "Tab" && s.current) {
      const a = Array.from(
        s.current.querySelectorAll(
          'button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      );
      if (a.length === 0) return;
      const x = a[0], y = a[a.length - 1], P = s.current.getRootNode().activeElement;
      v.shiftKey && (P === x || P === s.current) ? (v.preventDefault(), y.focus()) : !v.shiftKey && P === y && (v.preventDefault(), x.focus());
    }
  }, h = t.names.slice(0, 30), d = t.names.length - h.length;
  return /* @__PURE__ */ e(
    "div",
    {
      class: "lb-dialog-backdrop",
      role: "presentation",
      onClick: (v) => {
        v.target === v.currentTarget && !l && r(t.token);
      },
      children: /* @__PURE__ */ e(
        "div",
        {
          ref: s,
          class: "lb-dialog",
          role: "alertdialog",
          "aria-modal": "true",
          "aria-labelledby": "lb-cleanup-confirm-title",
          onKeyDown: p,
          children: [
            /* @__PURE__ */ e("div", { class: "lb-dialog-head", children: [
              /* @__PURE__ */ e("div", { children: [
                /* @__PURE__ */ e("h2", { id: "lb-cleanup-confirm-title", class: "lb-dialog-title", tabIndex: -1, children: o.title }),
                /* @__PURE__ */ e("p", { class: "lb-card-desc", children: [
                  "站点：",
                  t.origin || "当前站点",
                  " · 涉及条目数：",
                  /* @__PURE__ */ e("span", { class: "lb-num", children: t.entries })
                ] })
              ] }),
              /* @__PURE__ */ e(
                "button",
                {
                  type: "button",
                  class: "lb-btn",
                  "data-variant": "ghost",
                  "aria-label": "关闭清理确认弹窗",
                  disabled: l,
                  onClick: () => r(t.token),
                  children: "✕"
                }
              )
            ] }),
            /* @__PURE__ */ e("div", { class: "lb-dialog-body", children: [
              /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": o.tone, children: [
                /* @__PURE__ */ e("span", { class: "lb-banner-title", children: "操作范围与风险说明" }),
                /* @__PURE__ */ e("span", { children: o.risk })
              ] }),
              t.kind === "restore" && t.conflict ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "warn", role: "status", children: [
                /* @__PURE__ */ e("span", { class: "lb-banner-title", children: "检测到同名键值冲突" }),
                /* @__PURE__ */ e("span", { children: "当前 LocalStorage 中已存在该键。选择「覆盖恢复」会先将现有值备份入 SafeVault 再写入；选择「跳过冲突」则保留现有值不动。" })
              ] }) : null,
              h.length > 0 ? /* @__PURE__ */ e("div", { class: "lb-list", role: "list", "aria-label": "本次受影响名称清单", children: [
                h.map((v, a) => /* @__PURE__ */ e("div", { class: "lb-row", role: "listitem", children: /* @__PURE__ */ e("span", { class: "lb-row-key", children: v }) }, `${v}:${a}`)),
                d > 0 ? /* @__PURE__ */ e("div", { class: "lb-hint lb-num", children: [
                  "……以及其余 ",
                  d,
                  " 项（本批共 ",
                  t.entries,
                  " 项）"
                ] }) : null
              ] }) : null,
              l ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "info", role: "status", children: "正在执行并核对事务完整性，请勿关闭页面…" }) : null
            ] }),
            /* @__PURE__ */ e("div", { class: "lb-dialog-foot", children: [
              /* @__PURE__ */ e(
                "button",
                {
                  ref: c,
                  type: "button",
                  class: "lb-btn",
                  disabled: l,
                  onClick: () => r(t.token),
                  children: "取消"
                }
              ),
              t.kind === "restore" && t.conflict ? /* @__PURE__ */ e(ce, { children: [
                /* @__PURE__ */ e(
                  "button",
                  {
                    type: "button",
                    class: "lb-btn",
                    disabled: l,
                    onClick: () => b("skip"),
                    children: "跳过冲突"
                  }
                ),
                /* @__PURE__ */ e(
                  "button",
                  {
                    type: "button",
                    class: "lb-btn",
                    "data-variant": "danger",
                    disabled: l,
                    onClick: () => b("overwrite"),
                    children: l ? "处理中…" : "覆盖恢复（先备份现值）"
                  }
                )
              ] }) : /* @__PURE__ */ e(
                "button",
                {
                  type: "button",
                  class: "lb-btn",
                  "data-variant": o.tone === "danger" ? "danger" : "primary",
                  disabled: l,
                  onClick: () => b(void 0),
                  children: l ? "处理中…" : o.primaryLabel
                }
              )
            ] })
          ]
        }
      )
    }
  );
}
function Rl(n) {
  const { commands: t, onClose: l } = n, [r, u] = K(""), [s, c] = K(0), i = M(null), o = M(null), b = M(!1);
  X(() => {
    const a = o.current;
    if (a?.focus(), !a) return;
    const x = () => {
      b.current = !0;
    }, y = () => {
      b.current = !1;
    };
    return a.addEventListener("compositionstart", x), a.addEventListener("compositionend", y), () => {
      a.removeEventListener("compositionstart", x), a.removeEventListener("compositionend", y);
    };
  }, []);
  const p = Jt(() => {
    const a = r.trim().toLowerCase();
    return a ? t.filter(
      (x) => x.title.toLowerCase().includes(a) || x.group.toLowerCase().includes(a) || x.hint.toLowerCase().includes(a) || x.keywords.toLowerCase().includes(a)
    ) : t;
  }, [t, r]);
  X(() => {
    c(0);
  }, [r]);
  const h = (a) => {
    a && (l(), a.run());
  };
  return /* @__PURE__ */ e(
    "div",
    {
      class: "lb-dialog-backdrop",
      role: "presentation",
      onClick: (a) => {
        a.target === a.currentTarget && l();
      },
      children: /* @__PURE__ */ e(
        "div",
        {
          ref: i,
          class: "lb-dialog",
          role: "dialog",
          "aria-modal": "true",
          "aria-labelledby": "lb-palette-title",
          onKeyDown: (a) => {
            if (a.stopPropagation(), !(a.isComposing || a.keyCode === 229 || b.current)) {
              if (a.key === "Escape") {
                a.preventDefault(), l();
                return;
              }
              if (a.key === "Tab" && i.current) {
                const x = Array.from(
                  i.current.querySelectorAll(
                    'button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
                  )
                );
                if (x.length > 0) {
                  const y = x[0], P = x[x.length - 1], E = i.current.getRootNode().activeElement;
                  a.shiftKey && (E === y || E === i.current || E === null) ? (a.preventDefault(), P.focus()) : !a.shiftKey && E === P && (a.preventDefault(), y.focus());
                }
                return;
              }
              if (a.key === "ArrowDown") {
                a.preventDefault(), p.length > 0 && c((x) => (x + 1) % p.length);
                return;
              }
              if (a.key === "ArrowUp") {
                a.preventDefault(), p.length > 0 && c((x) => (x - 1 + p.length) % p.length);
                return;
              }
              a.repeat && (a.key === "Enter" || a.key === " ") && a.preventDefault();
            }
          },
          children: [
            /* @__PURE__ */ e("div", { class: "lb-dialog-head", children: [
              /* @__PURE__ */ e("div", { children: [
                /* @__PURE__ */ e("h2", { id: "lb-palette-title", class: "lb-dialog-title", children: "快捷命令面板" }),
                /* @__PURE__ */ e("p", { class: "lb-card-desc", children: "仅导航与安全动作触发；藏楼与存储清理均严格进入现有预览确认流程，绝不绕过令牌。" })
              ] }),
              /* @__PURE__ */ e(
                "button",
                {
                  type: "button",
                  class: "lb-btn",
                  "data-variant": "ghost",
                  "aria-label": "关闭快捷命令面板",
                  onClick: l,
                  children: "✕"
                }
              )
            ] }),
            /* @__PURE__ */ e("div", { class: "lb-dialog-body", children: [
              /* @__PURE__ */ e(
                "input",
                {
                  ref: o,
                  id: "lb-palette-input",
                  type: "search",
                  class: "lb-input",
                  placeholder: "输入关键词筛选（如：极速 / 网文 / 藏楼 / 回收站 / 高级诊断）",
                  value: r,
                  "aria-label": "搜索快捷命令",
                  onKeyDown: (a) => {
                    if (!(a.isComposing || a.keyCode === 229 || b.current) && a.key === "Enter") {
                      if (a.preventDefault(), a.stopPropagation(), a.repeat) return;
                      h(p[s]);
                    }
                  },
                  onInput: (a) => u(a.currentTarget.value)
                }
              ),
              p.length === 0 ? /* @__PURE__ */ e("div", { class: "lb-empty", children: "未找到匹配的快捷命令。" }) : /* @__PURE__ */ e("div", { class: "lb-list", role: "listbox", "aria-label": "快捷命令列表", children: p.map((a, x) => {
                const y = x === s;
                return /* @__PURE__ */ e(
                  "button",
                  {
                    type: "button",
                    role: "option",
                    "aria-selected": y,
                    class: "lb-row",
                    style: {
                      width: "100%",
                      textAlign: "left",
                      cursor: "pointer",
                      borderColor: y ? "var(--lb-accent)" : void 0,
                      background: y ? "var(--lb-accent-soft)" : void 0
                    },
                    onMouseEnter: () => c(x),
                    onClick: () => h(a),
                    children: /* @__PURE__ */ e("div", { class: "lb-row-main", children: [
                      /* @__PURE__ */ e("div", { class: "lb-row-top", children: [
                        /* @__PURE__ */ e("span", { class: "lb-badge", "data-tone": y ? "accent" : void 0, children: a.group }),
                        /* @__PURE__ */ e("span", { class: "lb-row-name", children: a.title })
                      ] }),
                      /* @__PURE__ */ e("span", { class: "lb-hint", children: a.hint })
                    ] })
                  },
                  a.id
                );
              }) })
            ] }),
            /* @__PURE__ */ e("div", { class: "lb-dialog-foot", children: [
              /* @__PURE__ */ e("span", { class: "lb-hint", children: "↑↓ 选择 · Enter 执行 · Esc 关闭" }),
              /* @__PURE__ */ e("button", { type: "button", class: "lb-btn", onClick: l, children: "关闭" })
            ] })
          ]
        }
      )
    }
  );
}
function Ml(n) {
  const t = [
    "button:not([disabled])",
    "input:not([disabled])",
    "select:not([disabled])",
    "textarea:not([disabled])",
    '[tabindex]:not([tabindex="-1"])'
  ].join(",");
  return Array.from(n.querySelectorAll(t)).filter(
    (l) => l.offsetParent !== null || l.getClientRects().length > 0
  );
}
function Pl(n) {
  const {
    open: t,
    title: l,
    description: r,
    note: u,
    confirmLabel: s,
    cancelLabel: c = "取消",
    tone: i = "primary",
    busy: o = !1,
    onConfirm: b,
    onCancel: p
  } = n, h = M(null), d = M(null), v = M(null);
  return X(() => {
    if (!t) return;
    ((o ? null : v.current) ?? d.current ?? h.current)?.focus();
  }, [t, o]), t ? /* @__PURE__ */ e(
    "div",
    {
      class: "lb-dialog-backdrop",
      role: "presentation",
      onClick: (x) => {
        x.target === x.currentTarget && !o && p();
      },
      children: /* @__PURE__ */ e(
        "div",
        {
          ref: h,
          class: "lb-dialog",
          role: "alertdialog",
          "aria-modal": "true",
          "aria-labelledby": "lb-confirm-title",
          tabIndex: -1,
          onKeyDown: (x) => {
            if (x.stopPropagation(), !(x.isComposing || x.keyCode === 229)) {
              if (x.key === "Escape") {
                x.preventDefault(), o || p();
                return;
              }
              if (x.key === "Tab" && h.current) {
                const y = Ml(h.current);
                if (y.length === 0) {
                  x.preventDefault(), (d.current ?? h.current).focus();
                  return;
                }
                const P = y[0], T = y[y.length - 1], E = h.current.getRootNode().activeElement;
                x.shiftKey && (E === P || E === h.current || E === d.current) ? (x.preventDefault(), T.focus()) : !x.shiftKey && E === T && (x.preventDefault(), P.focus());
              }
            }
          },
          children: [
            /* @__PURE__ */ e("div", { class: "lb-dialog-head", children: [
              /* @__PURE__ */ e("div", { children: /* @__PURE__ */ e("h3", { ref: d, id: "lb-confirm-title", class: "lb-dialog-title", tabIndex: -1, children: l }) }),
              /* @__PURE__ */ e(
                "button",
                {
                  ref: v,
                  type: "button",
                  class: "lb-btn",
                  "data-variant": "ghost",
                  "aria-label": "关闭确认框",
                  disabled: o,
                  onClick: p,
                  children: "✕"
                }
              )
            ] }),
            /* @__PURE__ */ e("div", { class: "lb-dialog-body", children: [
              /* @__PURE__ */ e("p", { class: "lb-card-desc", style: { margin: 0, color: "var(--lb-text)" }, children: r }),
              u ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": i === "danger" ? "danger" : "warn", children: u }) : null
            ] }),
            /* @__PURE__ */ e("div", { class: "lb-dialog-foot", children: /* @__PURE__ */ e("div", { class: "lb-dialog-btns", children: [
              /* @__PURE__ */ e("button", { type: "button", class: "lb-btn", disabled: o, onClick: p, children: c }),
              /* @__PURE__ */ e(
                "button",
                {
                  type: "button",
                  class: "lb-btn",
                  "data-variant": i === "danger" ? "danger" : "primary",
                  disabled: o,
                  onClick: () => void b(),
                  children: o ? "处理中…" : s
                }
              )
            ] }) })
          ]
        }
      )
    }
  ) : null;
}
const $t = 25;
function wt(n) {
  return n.status === "ready_batch" || n.status === "ready_single" || n.status === "readonly_preview";
}
function $l(n) {
  const t = [
    "button:not([disabled])",
    "input:not([disabled])",
    "select:not([disabled])",
    "textarea:not([disabled])",
    '[tabindex]:not([tabindex="-1"])'
  ].join(",");
  return Array.from(n.querySelectorAll(t)).filter(
    (l) => l.offsetParent !== null || l.getClientRects().length > 0
  );
}
function Al(n) {
  const {
    preview: t,
    submission: l,
    isActivationBlockedByHeldKey: r,
    onToggleExclude: u,
    onCancel: s,
    onCloseOnly: c,
    onConfirm: i
  } = n, o = M(null), b = M(null), p = M(null), h = M(
    null
  ), [d, v] = K(1), a = wt(t), x = a ? t.previewRevision : null;
  if (X(() => {
    h.current = null, v(1), a && (p.current ?? b.current ?? o.current)?.focus();
  }, [a, x]), !wt(t)) return null;
  const y = l.status === "prechecking" || l.status === "in_flight", P = l.status === "locked_unknown", T = (t.status === "ready_batch" || t.status === "ready_single") && !y && !P, E = () => {
    if (h.current = null, y) {
      c();
      return;
    }
    s(t.previewRevision);
  }, _ = (S) => {
    if (S.stopPropagation(), !(S.isComposing || S.keyCode === 229)) {
      if (S.key === "Escape") {
        S.preventDefault(), E();
        return;
      }
      if (S.key === "Tab" && o.current) {
        const z = $l(o.current);
        if (z.length === 0) {
          S.preventDefault(), (b.current ?? o.current).focus();
          return;
        }
        const Z = z[0], oe = z[z.length - 1], Q = o.current.getRootNode().activeElement;
        S.shiftKey && (Q === Z || Q === o.current || Q === b.current) ? (S.preventDefault(), oe.focus()) : !S.shiftKey && Q === oe && (S.preventDefault(), Z.focus());
      }
    }
  }, H = t.status === "ready_batch" ? "确认批量隐藏（最早连续段）" : t.status === "ready_single" ? `确认单楼隐藏（#${t.targetIndex}）` : t.mode === "single" ? "单楼隐藏只读预览" : "批量隐藏只读预览", F = t.status === "ready_single" ? [t.item] : t.items, J = t.status === "ready_single" ? 1 : F.length, k = Math.max(1, Math.ceil(F.length / $t)), A = Math.min(d, k), B = F.slice((A - 1) * $t, A * $t), $ = `#${t.targetRange.start}–#${t.targetRange.end}`, w = t.status === "ready_batch" || t.status === "ready_single" ? `${t.sessionSummary.entityLabel} · ${t.sessionSummary.chatFile}` : "当前单聊", O = (S) => {
    if (!T || t.status !== "ready_batch" && t.status !== "ready_single") return;
    if (r?.()) {
      h.current = null;
      return;
    }
    const z = h.current;
    h.current = null;
    const Z = S.currentTarget;
    z !== null && (z.rev !== t.previewRevision || z.btn !== Z) || i(t.confirmationToken, t.previewRevision);
  };
  return /* @__PURE__ */ e(
    "div",
    {
      class: "lb-dialog-backdrop",
      role: "presentation",
      onClick: (S) => {
        S.target === S.currentTarget && E();
      },
      children: /* @__PURE__ */ e(
        "div",
        {
          ref: o,
          class: "lb-dialog",
          role: "dialog",
          "aria-modal": "true",
          "aria-labelledby": "lb-hide-preview-title",
          tabIndex: -1,
          onKeyDown: _,
          children: [
            /* @__PURE__ */ e("div", { class: "lb-dialog-head", children: [
              /* @__PURE__ */ e("div", { children: [
                /* @__PURE__ */ e("h3", { ref: b, id: "lb-hide-preview-title", class: "lb-dialog-title", tabIndex: -1, children: H }),
                /* @__PURE__ */ e("p", { class: "lb-card-desc lb-num", style: { margin: "2px 0 0" }, children: [
                  "会话：",
                  w,
                  " · 冻结范围 ",
                  $,
                  " · 本次共 ",
                  J,
                  " 条"
                ] })
              ] }),
              /* @__PURE__ */ e(
                "button",
                {
                  ref: p,
                  type: "button",
                  class: "lb-btn",
                  "data-variant": "ghost",
                  "aria-label": "关闭预览弹窗",
                  onClick: E,
                  children: "✕"
                }
              )
            ] }),
            /* @__PURE__ */ e("div", { class: "lb-dialog-body", children: [
              t.status === "readonly_preview" ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "warn", children: [
                /* @__PURE__ */ e("span", { class: "lb-banner-title", children: "当前仅提供只读预览（已禁用隐藏提交）" }),
                /* @__PURE__ */ e("span", { children: V(t.error) })
              ] }) : null,
              t.status === "ready_batch" && t.stats.unshownOlderCount > 0 ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "info", children: /* @__PURE__ */ e("span", { class: "lb-num", children: [
                "较老合格消息共 ",
                t.stats.olderTotalCount,
                " 条；本次仅针对最早连续段 ",
                $,
                "（",
                J,
                " ",
                "条），其余 ",
                t.stats.unshownOlderCount,
                " 条需待后续分批处理。"
              ] }) }) : null,
              k > 1 ? /* @__PURE__ */ e("div", { class: "lb-pager", children: [
                /* @__PURE__ */ e(
                  "button",
                  {
                    type: "button",
                    class: "lb-btn",
                    disabled: A <= 1,
                    onClick: () => v((S) => Math.max(1, S - 1)),
                    children: "上一页"
                  }
                ),
                /* @__PURE__ */ e("span", { class: "lb-pager-info lb-num", children: [
                  "清单第 ",
                  A,
                  " / ",
                  k,
                  " 页（共 ",
                  J,
                  " 条，确认针对整段 ",
                  $,
                  "）"
                ] }),
                /* @__PURE__ */ e(
                  "button",
                  {
                    type: "button",
                    class: "lb-btn",
                    disabled: A >= k,
                    onClick: () => v((S) => Math.min(k, S + 1)),
                    children: "下一页"
                  }
                )
              ] }) : null,
              t.status === "ready_batch" ? /* @__PURE__ */ e("div", { class: "lb-list", role: "list", "aria-label": "本次拟隐藏消息清单", children: B.map((S) => /* @__PURE__ */ e("label", { class: "lb-check-row", children: [
                /* @__PURE__ */ e(
                  "input",
                  {
                    type: "checkbox",
                    checked: !0,
                    disabled: y,
                    "aria-label": `包含第 ${S.originalIndex} 楼，取消勾选将在本次排除`,
                    onChange: () => {
                      h.current = null, u(t.previewRevision, S.originalIndex);
                    }
                  }
                ),
                /* @__PURE__ */ e("div", { class: "lb-row-main", children: [
                  /* @__PURE__ */ e("div", { class: "lb-row-top", children: [
                    /* @__PURE__ */ e("span", { class: "lb-badge lb-num", "data-tone": "accent", children: [
                      "#",
                      S.originalIndex
                    ] }),
                    /* @__PURE__ */ e("span", { class: "lb-row-name", children: S.authorName })
                  ] }),
                  /* @__PURE__ */ e("div", { class: "lb-row-snippet", children: S.snippet || "（空文本）" })
                ] })
              ] }, S.originalIndex)) }) : /* @__PURE__ */ e("div", { class: "lb-list", role: "list", "aria-label": "预览消息清单", children: B.map((S) => /* @__PURE__ */ e("div", { class: "lb-row", children: /* @__PURE__ */ e("div", { class: "lb-row-main", children: [
                /* @__PURE__ */ e("div", { class: "lb-row-top", children: [
                  /* @__PURE__ */ e("span", { class: "lb-badge lb-num", "data-tone": "accent", children: [
                    "#",
                    S.originalIndex
                  ] }),
                  /* @__PURE__ */ e("span", { class: "lb-row-name", children: S.authorName })
                ] }),
                /* @__PURE__ */ e("div", { class: "lb-row-snippet", children: S.snippet || "（空文本）" })
              ] }) }, S.originalIndex)) })
            ] }),
            /* @__PURE__ */ e("div", { class: "lb-dialog-foot", children: [
              t.status === "ready_batch" || t.status === "ready_single" ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "warn", children: t.disclaimerText }) : null,
              P ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "danger", children: "上一次隐藏调用结果未知，本页已保守锁定隐藏提交，请核对当前聊天后刷新页面。" }) : null,
              /* @__PURE__ */ e("div", { class: "lb-dialog-btns", children: [
                /* @__PURE__ */ e("button", { type: "button", class: "lb-btn", onClick: E, children: y ? "关闭界面（不取消已派发命令）" : "取消" }),
                t.status === "ready_batch" || t.status === "ready_single" ? /* @__PURE__ */ e(
                  "button",
                  {
                    type: "button",
                    class: "lb-btn",
                    "data-variant": "primary",
                    "data-preview-rev": String(t.previewRevision),
                    disabled: !T,
                    onPointerDown: (S) => {
                      h.current = {
                        rev: t.previewRevision,
                        btn: S.currentTarget
                      };
                    },
                    onMouseDown: (S) => {
                      h.current = {
                        rev: t.previewRevision,
                        btn: S.currentTarget
                      };
                    },
                    onPointerCancel: () => {
                      h.current = null;
                    },
                    onBlur: () => {
                      h.current = null;
                    },
                    onKeyDown: (S) => {
                      if (S.key === " " || S.key === "Enter") {
                        if (S.repeat) {
                          S.preventDefault(), S.stopPropagation();
                          return;
                        }
                        h.current = {
                          rev: t.previewRevision,
                          btn: S.currentTarget
                        };
                      }
                    },
                    onClick: O,
                    children: y ? "处理中…" : `确认隐藏 (${J} 条)`
                  },
                  `confirm-${t.previewRevision}`
                ) : null
              ] })
            ] })
          ]
        }
      )
    }
  );
}
function Bl(n) {
  const { state: t, actions: l } = n, [r, u] = K(!1), [s, c] = K(
    null
  ), i = t.mode === "persisted_safe" ? tl(t.persistenceStatus) : null, o = t.mode === "url_forced_safe" ? "URL 强制安全直通已生效" : i ? i.title : t.mode === "config_safe" ? "配置只读安全保护已生效" : "轻舟实例已销毁", b = i ? i.detail : "所有轻舟业务观察器、减绘样式与本地字体注册均已停止，不会改动宿主文件或聊天内容。", p = l.kind === "url_forced_safe_only" || l.kind === "persisted_recovery" ? l.getRecoveryInstructions() : "请刷新页面后重新进入。", h = async () => {
    if (l.kind !== "persisted_recovery" || r) return;
    u(!0), c(null);
    const d = await l.exitAndReloadRequired();
    u(!1), d.ok && d.persistenceStatus === "save_requested_debounced" ? c({
      tone: "warn",
      text: "已清除本页直通标记并请求酒馆保存，请刷新后核对是否恢复正常模式。"
    }) : d.ok || c({
      tone: "danger",
      text: `清除持久直通标记失败（宿主保存被拒，仍停留在恢复视图）：${V(d.error)}`
    });
  };
  return /* @__PURE__ */ e("div", { class: "lb-card", children: [
    /* @__PURE__ */ e("div", { class: "lb-card-head", children: [
      /* @__PURE__ */ e("div", { children: [
        /* @__PURE__ */ e("h2", { class: "lb-card-title", children: [
          "🛡️ ",
          o
        ] }),
        /* @__PURE__ */ e("p", { class: "lb-card-desc", children: b })
      ] }),
      /* @__PURE__ */ e("span", { class: "lb-badge", "data-tone": i?.tone ?? "warn", children: t.mode })
    ] }),
    /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": i?.tone ?? "warn", children: [
      /* @__PURE__ */ e("span", { class: "lb-banner-title", children: "恢复指引" }),
      /* @__PURE__ */ e("span", { children: p })
    ] }),
    t.error ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "danger", children: [
      /* @__PURE__ */ e("span", { class: "lb-banner-title", children: "触发原因" }),
      /* @__PURE__ */ e("span", { children: V(t.error) })
    ] }) : null,
    l.kind === "persisted_recovery" ? /* @__PURE__ */ e("div", { class: "lb-toolbar", children: /* @__PURE__ */ e(
      "button",
      {
        type: "button",
        class: "lb-btn",
        "data-variant": "primary",
        disabled: r,
        onClick: () => void h(),
        children: r ? "正在请求退出…" : "退出安全直通（需手动重载核对）"
      }
    ) }) : null,
    s ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": s.tone, children: s.text }) : null
  ] });
}
function Il(n) {
  const { preview: t, submission: l, isActivationBlockedByHeldKey: r, onCancel: u, onConfirm: s } = n, c = M(null), i = M(null), o = M(null), b = M(!1), p = l.status === "prechecking" || l.status === "in_flight", h = l.status === "locked_unknown", d = t.status === "ready" && !p && !h;
  X(() => {
    b.current = !1, (o.current ?? i.current)?.focus();
  }, [t.previewRevision]);
  const v = (y) => {
    if (!(!d || t.status !== "ready") && !b.current) {
      if (y.detail === 0 && r()) {
        y.preventDefault();
        return;
      }
      b.current = !0, s(t.confirmationToken, t.previewRevision);
    }
  }, a = (y) => {
    (y.key === "Enter" || y.key === " ") && (y.repeat || r()) && (y.preventDefault(), y.stopPropagation());
  };
  return /* @__PURE__ */ e(
    "div",
    {
      class: "lb-dialog-backdrop",
      role: "presentation",
      onClick: (y) => {
        y.target === y.currentTarget && !p && u(t.previewRevision);
      },
      children: /* @__PURE__ */ e(
        "div",
        {
          ref: c,
          class: "lb-dialog",
          role: "dialog",
          "aria-modal": "true",
          "aria-labelledby": "lb-unhide-title",
          onKeyDown: (y) => {
            if (y.key === "Escape") {
              y.preventDefault(), y.stopPropagation(), p || u(t.previewRevision);
              return;
            }
            if (y.key === "Tab" && c.current) {
              const P = Array.from(
                c.current.querySelectorAll(
                  'button:not([disabled]), [tabindex]:not([tabindex="-1"])'
                )
              );
              if (P.length === 0) return;
              const T = P[0], E = P[P.length - 1], _ = c.current.getRootNode().activeElement;
              y.shiftKey && (_ === T || _ === c.current) ? (y.preventDefault(), E.focus()) : !y.shiftKey && _ === E && (y.preventDefault(), T.focus());
            }
          },
          children: [
            /* @__PURE__ */ e("div", { class: "lb-dialog-head", children: [
              /* @__PURE__ */ e("div", { children: [
                /* @__PURE__ */ e("h2", { ref: i, id: "lb-unhide-title", class: "lb-dialog-title", tabIndex: -1, children: t.status === "readonly" ? "拟解藏范围（只读预览）" : t.mode === "single" ? "确认单楼解藏" : "确认批量解藏（最早连续段）" }),
                /* @__PURE__ */ e("p", { class: "lb-card-desc", children: [
                  "会话文件：",
                  t.chatFile || "当前单聊",
                  " · 代次 #",
                  t.loadEpoch,
                  " · 范围",
                  " ",
                  /* @__PURE__ */ e("span", { class: "lb-num", children: [
                    "#",
                    t.targetRange.start,
                    "–#",
                    t.targetRange.end
                  ] }),
                  " ",
                  "（共 ",
                  t.targetCount,
                  " 条）"
                ] })
              ] }),
              /* @__PURE__ */ e(
                "button",
                {
                  type: "button",
                  class: "lb-btn",
                  "data-variant": "ghost",
                  "aria-label": "关闭解藏预览弹窗",
                  disabled: p,
                  onClick: () => u(t.previewRevision),
                  children: "✕"
                }
              )
            ] }),
            /* @__PURE__ */ e("div", { class: "lb-dialog-body", children: [
              /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": t.status === "readonly" ? "warn" : "info", children: [
                /* @__PURE__ */ e("span", { class: "lb-banner-title", children: t.status === "readonly" ? "只读提示（不可提交）" : "解藏安全声明" }),
                /* @__PURE__ */ e("span", { children: t.status === "readonly" ? V(t.error) : "解藏会重新纳入上下文，执行期间不要切聊或改楼，保存结果以宿主为准。隐藏内容正文不会在预览中展示。" })
              ] }),
              p ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "info", role: "status", children: "正在调用原生 /unhide，请勿切换聊天或关闭页面…" }) : null
            ] }),
            /* @__PURE__ */ e("div", { class: "lb-dialog-foot", children: [
              /* @__PURE__ */ e(
                "button",
                {
                  ref: o,
                  type: "button",
                  class: "lb-btn",
                  disabled: p,
                  onClick: () => u(t.previewRevision),
                  children: "取消"
                }
              ),
              t.status === "ready" ? /* @__PURE__ */ e(
                "button",
                {
                  type: "button",
                  class: "lb-btn",
                  "data-variant": "primary",
                  "data-unhide-rev": t.previewRevision,
                  disabled: !d,
                  onKeyDown: a,
                  onClick: v,
                  children: p ? "解藏提交中…" : `确认解藏 #${t.targetRange.start}–#${t.targetRange.end}`
                },
                `unhide-confirm-${t.previewRevision}`
              ) : null
            ] })
          ]
        }
      )
    }
  );
}
const Ll = [
  { id: "conservative", title: "保守", desc: "其余增强全关，手动按需开启" },
  { id: "balanced", title: "均衡", desc: "生成不抢滚动 + 旧卡片折叠" },
  { id: "aggressive", title: "极速", desc: "自动加载 + 协作暂停 + 折叠长代码/减特效" }
], Dl = ["auto", "dark", "warm", "high-contrast"], Nl = ["history", "truncation", "stream", "cards", "effects"], Hl = [1, 2, 3, 4, 5];
function Fl(n) {
  const { state: t, coexistence: l, trials: r, instanceGeneration: u, onNavigateOverview: s, getActions: c } = n, i = t.perf, o = i.preferences, b = ["coverCards", "streamGuard", "foldCode"].filter(
    (w) => r[w].phase !== "idle"
  ), p = ["fluidity", "autoHistory", "foldCode", "avatar"].map((w) => l.blocked[w] ? [w, l.blocked[w]] : null).filter((w) => w !== null), [h, d] = K(null), [v, a] = K(null), [x, y] = K(
    () => i.truncation.applied !== null ? String(i.truncation.applied) : t.hostTruncation.status === "paginated" ? String(Math.min(1e3, Math.max(5, Math.round(t.hostTruncation.count / 5) * 5))) : "40"
  ), P = M(!0), T = M(u), E = M(c), _ = M(!1);
  T.current = u, E.current = c, X(() => (P.current = !0, E.current()?.refreshHostTruncation(), () => {
    P.current = !1;
  }), [u]);
  const H = async (w, O) => {
    if (_.current) return;
    const S = E.current();
    if (!S) return;
    const z = T.current;
    _.current = !0, d(w), a(null);
    try {
      const Z = await O(S);
      if (!P.current || T.current !== z) return;
      Z.ok || (Z.error?.code === "busy" && b.length > 0 ? a("当前有总览试用生效中，暂不能直接切换长期档位；请先回「总览」撤销或保留试用。") : a(V(Z.error)));
    } finally {
      _.current = !1, P.current && T.current === z && d(null);
    }
  }, F = t.skipped.interactiveOrMedia + t.skipped.tailProtected + t.skipped.editingOrFocusedOrSelected + t.skipped.foreignContainment + t.skipped.unsupportedOrUnknown, J = o.perfPreset !== "conservative", k = o.perfPreset === "aggressive" && o.coverCards, A = (w, O) => {
    H(`feat:${w}`, (S) => S.setPerfFeature(w, O));
  }, B = Number(x), $ = Number.isInteger(B) && B >= 5 && B <= 1e3 && B % 5 === 0;
  return /* @__PURE__ */ e(ce, { children: [
    /* @__PURE__ */ e("section", { class: "lb-card", "aria-label": "流畅档位与模块状态", children: [
      /* @__PURE__ */ e("div", { class: "lb-card-head", children: [
        /* @__PURE__ */ e("div", { children: [
          /* @__PURE__ */ e("h2", { class: "lb-card-title", children: "流畅档位" }),
          /* @__PURE__ */ e("p", { class: "lb-card-desc", children: "切换档位只调整下面的增强开关，不会隐藏消息、不会删除图片，也不会自动开启屏幕外大图卸载。" })
        ] }),
        /* @__PURE__ */ e("span", { class: "lb-badge", "data-tone": "accent", children: [
          "当前：",
          en(o.perfPreset)
        ] })
      ] }),
      b.length > 0 ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "warn", role: "status", children: [
        /* @__PURE__ */ e("span", { class: "lb-banner-title", children: [
          "当前有 ",
          b.length,
          " 项本页试用正在运行（长期档位仍为「",
          en(o.perfPreset),
          "」）"
        ] }),
        /* @__PURE__ */ e("span", { children: [
          "本页试用：",
          b.map((w) => `「${Ve(w)}」`).join("、"),
          "。试用期间需先处理试用后再调整长期档位。"
        ] }),
        s ? /* @__PURE__ */ e("div", { class: "lb-toolbar", children: /* @__PURE__ */ e("button", { type: "button", class: "lb-btn", onClick: s, children: "回总览处理试用" }) }) : null
      ] }) : null,
      p.length > 0 ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "info", role: "status", children: [
        /* @__PURE__ */ e("span", { class: "lb-banner-title", children: "已自动让开其他插件接管的功能" }),
        /* @__PURE__ */ e("span", { children: p.map(([w, O]) => `「${vt(w)}」已由${Ge(O)}接管`).join("；") })
      ] }) : null,
      /* @__PURE__ */ e("div", { class: "lb-preset-grid", role: "group", "aria-label": "性能总档位选择", children: Ll.map((w) => /* @__PURE__ */ e(
        "button",
        {
          type: "button",
          class: "lb-preset-card",
          "aria-pressed": o.perfPreset === w.id,
          "aria-disabled": h !== null ? "true" : void 0,
          onClick: () => void H(`preset:${w.id}`, (O) => O.setPerfPreset(w.id)),
          children: [
            /* @__PURE__ */ e("span", { class: "lb-preset-title", children: w.title }),
            /* @__PURE__ */ e("span", { class: "lb-preset-sub", children: w.desc })
          ]
        },
        w.id
      )) }),
      i.persistenceStatus === "save_rejected_page_only" ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "danger", role: "status", children: [
        /* @__PURE__ */ e("span", { class: "lb-banner-title", children: "增强偏好仅本页生效（宿主保存被拒）" }),
        /* @__PURE__ */ e("span", { children: "刷新页面后不会保留本次增强档位改动。" })
      ] }) : i.persistenceStatus === "save_requested_debounced" ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "info", role: "status", children: /* @__PURE__ */ e("span", { children: "增强偏好已请求酒馆保存（是否写入磁盘以酒馆实际保存为准，刷新后请核对）。" }) }) : null,
      v ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "warn", role: "alert", children: /* @__PURE__ */ e("span", { children: v }) }) : null,
      /* @__PURE__ */ e("div", { class: "lb-mod-grid", "aria-label": "模块实时状态", children: Nl.map((w) => {
        const O = i.modules[w], S = O.phase === "faulted" ? "danger" : O.reason ? "warn" : O.phase === "active" ? "success" : "default";
        return /* @__PURE__ */ e("div", { class: "lb-mod-pill", "data-lb-module": w, "data-lb-phase": O.phase, children: [
          /* @__PURE__ */ e("div", { class: "lb-row-top", children: [
            /* @__PURE__ */ e("span", { class: "lb-metric-label", children: nl(w) }),
            /* @__PURE__ */ e("span", { class: "lb-badge", "data-tone": S, children: ll(O.phase) })
          ] }),
          /* @__PURE__ */ e("span", { class: "lb-hint", children: O.reason ? rl(O.reason) : O.requested ? "已申请" : "未开启" })
        ] }, w);
      }) })
    ] }),
    /* @__PURE__ */ e("section", { class: "lb-card", "aria-label": "历史纯文本离屏减负设置", children: [
      /* @__PURE__ */ e("div", { class: "lb-switch-row", children: [
        /* @__PURE__ */ e("div", { children: [
          /* @__PURE__ */ e("h2", { class: "lb-card-title", children: "屏幕外纯文字减负（默认关闭）" }),
          /* @__PURE__ */ e("p", { class: "lb-card-desc", children: "对远离屏幕、非最新 4 条的纯文字旧消息减少绘制；带互动卡片、图片或正在编辑的消息自动跳过。纯文字长聊实测收益不稳定，默认关闭；手动开启后会记住本次选择并请求保存。" })
        ] }),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            class: "lb-switch",
            role: "switch",
            "aria-label": "启用历史纯文本减绘",
            "aria-checked": t.userEnabled,
            disabled: !t.browserSupported,
            "aria-disabled": h !== null ? "true" : void 0,
            onClick: () => void H("fluidity", (w) => w.setFluidityEnabled(!t.userEnabled)),
            children: /* @__PURE__ */ e("span", { class: "lb-switch-track", children: /* @__PURE__ */ e("span", { class: "lb-switch-thumb" }) })
          }
        )
      ] }),
      /* @__PURE__ */ e("div", { class: "lb-row-top", children: [
        /* @__PURE__ */ e("span", { class: "lb-badge", "data-tone": t.browserSupported ? "success" : "warn", children: t.browserSupported ? "浏览器支持" : "当前浏览器不支持" }),
        t.streamingDeferred ? /* @__PURE__ */ e("span", { class: "lb-badge", "data-tone": "warn", children: "生成中，暂时停用" }) : null
      ] }),
      t.disabledReason ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "warn", children: [
        /* @__PURE__ */ e("span", { class: "lb-banner-title", children: "已安全停用" }),
        /* @__PURE__ */ e("span", { children: V(t.disabledReason) })
      ] }) : null,
      /* @__PURE__ */ e("div", { class: "lb-metrics", children: [
        /* @__PURE__ */ e("div", { class: "lb-metric", children: [
          /* @__PURE__ */ e("span", { class: "lb-metric-label", children: "已挂载合格静态候选" }),
          /* @__PURE__ */ e("span", { class: "lb-metric-val lb-num", children: t.mountedEligibleCount })
        ] }),
        /* @__PURE__ */ e("div", { class: "lb-metric", children: [
          /* @__PURE__ */ e("span", { class: "lb-metric-label", children: "当前实际减绘楼层" }),
          /* @__PURE__ */ e("span", { class: "lb-metric-val lb-num", children: t.activelyManagedCount })
        ] }),
        /* @__PURE__ */ e("div", { class: "lb-metric", children: [
          /* @__PURE__ */ e("span", { class: "lb-metric-label", children: "安全跳过楼层" }),
          /* @__PURE__ */ e("span", { class: "lb-metric-val lb-num", children: F }),
          /* @__PURE__ */ e("span", { class: "lb-metric-sub lb-num", children: [
            "互动/媒体 ",
            t.skipped.interactiveOrMedia,
            " · 尾4楼 ",
            t.skipped.tailProtected,
            " · 编辑/聚焦",
            " ",
            t.skipped.editingOrFocusedOrSelected
          ] })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e("section", { class: "lb-card", "aria-label": "历史卡片与媒体分层减负", children: [
      /* @__PURE__ */ e("div", { class: "lb-card-head", children: [
        /* @__PURE__ */ e("div", { children: [
          /* @__PURE__ */ e("h2", { class: "lb-card-title", children: "历史卡片与静态媒体减负" }),
          /* @__PURE__ */ e("p", { class: "lb-card-desc", children: "#0 开场白与末尾 K 楼始终受保护。未知第三方/酒馆助手 iframe 绝不销毁，仅做不丢状态的视觉折叠。" })
        ] }),
        /* @__PURE__ */ e("div", { class: "lb-seg", role: "group", "aria-label": "末尾保留卡片楼数 K", children: Hl.map((w) => /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            class: "lb-seg-btn lb-num",
            "aria-pressed": o.keep === w,
            "aria-disabled": h !== null ? "true" : void 0,
            onClick: () => void H(`keep:${w}`, (O) => O.setCardKeep(w)),
            children: [
              "末 ",
              w,
              " 楼"
            ]
          },
          w
        )) })
      ] }),
      /* @__PURE__ */ e("div", { class: "lb-switch-row", children: [
        /* @__PURE__ */ e("div", { children: [
          /* @__PURE__ */ e("div", { class: "lb-row-name", children: [
            "均衡 · 历史独立卡片视觉折叠",
            r.coverCards.phase !== "idle" ? "（本页试用中）" : ""
          ] }),
          /* @__PURE__ */ e("p", { class: "lb-card-desc", children: "离开两屏且稳定后在安全兄弟位展示占位条，原节点留在原位保留表单与高度；保守档下关闭。" })
        ] }),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            class: "lb-switch",
            role: "switch",
            "aria-label": "历史独立卡片视觉折叠",
            "aria-checked": o.coverCards,
            disabled: !J,
            "aria-disabled": h !== null ? "true" : void 0,
            onClick: () => A("coverCards", !o.coverCards),
            children: /* @__PURE__ */ e("span", { class: "lb-switch-track", children: /* @__PURE__ */ e("span", { class: "lb-switch-thumb" }) })
          }
        )
      ] }),
      /* @__PURE__ */ e("div", { class: "lb-switch-row", children: [
        /* @__PURE__ */ e("div", { children: [
          /* @__PURE__ */ e("div", { class: "lb-row-name", children: "极速 A · 协作卡片暂停协议" }),
          /* @__PURE__ */ e("p", { class: "lb-card-desc", children: "仅向明确声明协作协议的卡片请求暂停，在对方已确认暂停后生效，恢复时交还原卡片；需极速档且开启视觉折叠。" })
        ] }),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            class: "lb-switch",
            role: "switch",
            "aria-label": "协作卡片暂停协议",
            "aria-checked": o.cooperate,
            disabled: !k,
            "aria-disabled": h !== null ? "true" : void 0,
            onClick: () => A("cooperate", !o.cooperate),
            children: /* @__PURE__ */ e("span", { class: "lb-switch-track", children: /* @__PURE__ */ e("span", { class: "lb-switch-thumb" }) })
          }
        )
      ] }),
      /* @__PURE__ */ e("div", { class: "lb-switch-row", children: [
        /* @__PURE__ */ e("div", { children: [
          /* @__PURE__ */ e("div", { class: "lb-row-name", children: "极速 B · 可重取静态大图释放（需单独显式授权）" }),
          /* @__PURE__ */ e("p", { class: "lb-card-desc", children: "仅对同源静态大 JPEG 临时卸载大图地址以减轻离屏负载，展开或回看时将重新加载原图；切档不会自动勾选。" })
        ] }),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            class: "lb-switch",
            role: "switch",
            "aria-label": "可重取静态大图释放",
            "aria-checked": o.releaseMedia,
            disabled: !k,
            "aria-disabled": h !== null ? "true" : void 0,
            onClick: () => A("releaseMedia", !o.releaseMedia),
            children: /* @__PURE__ */ e("span", { class: "lb-switch-track", children: /* @__PURE__ */ e("span", { class: "lb-switch-thumb" }) })
          }
        )
      ] }),
      /* @__PURE__ */ e("div", { class: "lb-metrics", children: [
        /* @__PURE__ */ e("div", { class: "lb-metric", children: [
          /* @__PURE__ */ e("span", { class: "lb-metric-label", children: "视觉折叠" }),
          /* @__PURE__ */ e("span", { class: "lb-metric-val lb-num", children: i.cards.covered })
        ] }),
        /* @__PURE__ */ e("div", { class: "lb-metric", children: [
          /* @__PURE__ */ e("span", { class: "lb-metric-label", children: "对方已确认暂停" }),
          /* @__PURE__ */ e("span", { class: "lb-metric-val lb-num", children: i.cards.suspended })
        ] }),
        /* @__PURE__ */ e("div", { class: "lb-metric", children: [
          /* @__PURE__ */ e("span", { class: "lb-metric-label", children: "静态媒体已释放" }),
          /* @__PURE__ */ e("span", { class: "lb-metric-val lb-num", children: i.cards.released })
        ] }),
        /* @__PURE__ */ e("div", { class: "lb-metric", children: [
          /* @__PURE__ */ e("span", { class: "lb-metric-label", children: "正在唤醒" }),
          /* @__PURE__ */ e("span", { class: "lb-metric-val lb-num", children: i.cards.waking })
        ] })
      ] }),
      i.cards.thUnmanaged > 0 ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "info", role: "status", children: [
        /* @__PURE__ */ e("span", { class: "lb-banner-title", children: [
          "酒馆助手卡片提示（",
          i.cards.thUnmanaged,
          " 张未接入协作暂停）"
        ] }),
        /* @__PURE__ */ e("span", { children: "未接入协作暂停，可前往酒馆助手设置调整其原生渲染深度（轻舟绝不代改酒馆助手配置或强拆卡片）。" })
      ] }) : null,
      i.cards.reason ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "warn", role: "status", children: /* @__PURE__ */ e("span", { children: [
        "卡片减负退让说明：",
        Rt(i.cards.reason)
      ] }) }) : null
    ] }),
    /* @__PURE__ */ e("section", { class: "lb-card", "aria-label": "流式防抢滚与局部特效", children: [
      /* @__PURE__ */ e("div", { class: "lb-switch-row", children: [
        /* @__PURE__ */ e("div", { children: [
          /* @__PURE__ */ e("h2", { class: "lb-card-title", children: [
            "流式防抢滚保护",
            r.streamGuard.phase !== "idle" ? "（本页试用中）" : ""
          ] }),
          /* @__PURE__ */ e("p", { class: "lb-card-desc", children: "优先配合酒馆原生滚动锁；仅在你主动上翻阅读并与自动滚底冲突时临时护住滚动位置，不修改浏览器原生对象。" })
        ] }),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            class: "lb-switch",
            role: "switch",
            "aria-label": "流式防抢滚保护",
            "aria-checked": o.streamGuard,
            "aria-disabled": h !== null ? "true" : void 0,
            onClick: () => A("streamGuard", !o.streamGuard),
            children: /* @__PURE__ */ e("span", { class: "lb-switch-track", children: /* @__PURE__ */ e("span", { class: "lb-switch-thumb" }) })
          }
        )
      ] }),
      /* @__PURE__ */ e("div", { class: "lb-row-top", children: [
        /* @__PURE__ */ e("span", { class: "lb-badge", "data-tone": i.stream.active ? "accent" : "default", children: i.stream.active ? "流式生成中" : "非流式态" }),
        i.stream.reading && !i.stream.reason ? /* @__PURE__ */ e("span", { class: "lb-badge", "data-tone": "success", children: "阅读位置保护中" }) : i.stream.reading && i.stream.reason ? /* @__PURE__ */ e("span", { class: "lb-badge", "data-tone": "warn", children: "用户上滑阅读中（短窗保护已退让）" }) : null,
        i.stream.leased ? /* @__PURE__ */ e("span", { class: "lb-badge", "data-tone": "warn", children: "临时防回底保护中" }) : null,
        /* @__PURE__ */ e("span", { class: "lb-badge lb-num", children: [
          "已拦回底 ",
          i.stream.blockedWrites,
          " 次"
        ] }),
        i.stream.showFollow ? /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            class: "lb-btn",
            "data-variant": "primary",
            onClick: () => {
              const w = c();
              if (!w) return;
              const O = w.followChat();
              O.ok || a(V(O.error));
            },
            children: "回到底部"
          }
        ) : null
      ] }),
      /* @__PURE__ */ e("p", { class: "lb-hint", style: { margin: 0 }, children: "说明：拦回底次数仅反映手势冲突防护，不等同于帧率提升。" }),
      i.stream.reason ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "warn", role: "status", children: /* @__PURE__ */ e("span", { children: [
        "防抢滚说明：",
        Rt(i.stream.reason)
      ] }) }) : null,
      /* @__PURE__ */ e("div", { class: "lb-divider" }),
      /* @__PURE__ */ e("div", { class: "lb-switch-row", children: [
        /* @__PURE__ */ e("div", { children: [
          /* @__PURE__ */ e("div", { class: "lb-row-name", children: [
            "折叠超长稳定代码块（>260px，保留复制与键盘展开）",
            r.foldCode.phase !== "idle" ? "（本页试用中）" : ""
          ] }),
          /* @__PURE__ */ e("span", { class: "lb-hint lb-num", children: [
            "当前已折叠：",
            i.effects.folded,
            " 块"
          ] })
        ] }),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            class: "lb-switch",
            role: "switch",
            "aria-label": "折叠超长稳定代码块",
            "aria-checked": o.foldCode,
            "aria-disabled": h !== null ? "true" : void 0,
            onClick: () => A("foldCode", !o.foldCode),
            children: /* @__PURE__ */ e("span", { class: "lb-switch-track", children: /* @__PURE__ */ e("span", { class: "lb-switch-thumb" }) })
          }
        )
      ] }),
      /* @__PURE__ */ e("div", { class: "lb-switch-row", children: [
        /* @__PURE__ */ e("div", { children: [
          /* @__PURE__ */ e("div", { class: "lb-row-name", children: "局部降级高半径毛玻璃（blur ≥ 4px）" }),
          /* @__PURE__ */ e("span", { class: "lb-hint", children: [
            "实际生效：",
            i.effects.blur ? "已接管局部样式" : "未接管"
          ] })
        ] }),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            class: "lb-switch",
            role: "switch",
            "aria-label": "局部降级高半径毛玻璃",
            "aria-checked": o.reduceBlur,
            "aria-disabled": h !== null ? "true" : void 0,
            onClick: () => A("reduceBlur", !o.reduceBlur),
            children: /* @__PURE__ */ e("span", { class: "lb-switch-track", children: /* @__PURE__ */ e("span", { class: "lb-switch-thumb" }) })
          }
        )
      ] }),
      /* @__PURE__ */ e("div", { class: "lb-switch-row", children: [
        /* @__PURE__ */ e("div", { children: [
          /* @__PURE__ */ e("div", { class: "lb-row-name", children: "局部降级高半径阴影（模糊半径 ≥ 12px）" }),
          /* @__PURE__ */ e("span", { class: "lb-hint", children: [
            "实际生效：",
            i.effects.shadows ? "已接管局部样式" : "未接管"
          ] })
        ] }),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            class: "lb-switch",
            role: "switch",
            "aria-label": "局部降级高半径阴影",
            "aria-checked": o.reduceShadows,
            "aria-disabled": h !== null ? "true" : void 0,
            onClick: () => A("reduceShadows", !o.reduceShadows),
            children: /* @__PURE__ */ e("span", { class: "lb-switch-track", children: /* @__PURE__ */ e("span", { class: "lb-switch-thumb" }) })
          }
        )
      ] }),
      i.effects.reason ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "warn", role: "status", children: /* @__PURE__ */ e("span", { children: [
        "局部特效说明：",
        Rt(i.effects.reason)
      ] }) }) : null
    ] }),
    /* @__PURE__ */ e("section", { class: "lb-card", "aria-label": "补楼与宿主首屏加载量", children: [
      /* @__PURE__ */ e("div", { class: "lb-switch-row", children: [
        /* @__PURE__ */ e("div", { children: [
          /* @__PURE__ */ e("h2", { class: "lb-card-title", children: "触顶无感自适应补楼" }),
          /* @__PURE__ */ e("p", { class: "lb-card-desc", children: "上滑距顶 400px 内单飞触发并按耗时自适应选批，仅补原可见锚点残差；保留酒馆原生「加载更多」按钮。" })
        ] }),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            class: "lb-switch",
            role: "switch",
            "aria-label": "触顶无感自适应补楼",
            "aria-checked": o.autoHistory,
            "aria-disabled": h !== null ? "true" : void 0,
            onClick: () => A("autoHistory", !o.autoHistory),
            children: /* @__PURE__ */ e("span", { class: "lb-switch-track", children: /* @__PURE__ */ e("span", { class: "lb-switch-thumb" }) })
          }
        )
      ] }),
      /* @__PURE__ */ e("div", { class: "lb-toolbar", children: [
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            class: "lb-btn",
            "aria-disabled": h !== null || i.history.phase === "loading" ? "true" : void 0,
            onClick: () => void H("history:more", (w) => w.loadMoreHistory(20)),
            children: i.history.phase === "loading" ? "补楼中…" : "分批补一页（20 条）"
          }
        ),
        /* @__PURE__ */ e("span", { class: "lb-badge lb-num", children: [
          "最近已补 ",
          i.history.loaded,
          " 条 · 批量 ",
          i.history.batch || "—"
        ] })
      ] }),
      i.history.reason ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "info", role: "status", children: /* @__PURE__ */ e("span", { children: [
        "补楼状态：",
        al(i.history.reason)
      ] }) }) : null,
      /* @__PURE__ */ e("div", { class: "lb-divider" }),
      /* @__PURE__ */ e("div", { class: "lb-card-head", children: [
        /* @__PURE__ */ e("div", { children: [
          /* @__PURE__ */ e("div", { class: "lb-row-name", children: "SillyTavern 原生首屏加载量" }),
          /* @__PURE__ */ e("p", { class: "lb-card-desc", children: "默认只读展示，不偷偷改写。仅在你主动点击「应用首屏条数」时执行一次受控设置；发现外部修改立即放权。" })
        ] }),
        /* @__PURE__ */ e("span", { class: "lb-badge lb-num", "data-tone": "accent", children: [
          "当前：",
          sl(t.hostTruncation)
        ] })
      ] }),
      /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "info", children: [
        /* @__PURE__ */ e("span", { class: "lb-banner-title", children: "宿主原生路径" }),
        /* @__PURE__ */ e("span", { children: t.hostTruncationGuide })
      ] }),
      /* @__PURE__ */ e("div", { class: "lb-toolbar", children: [
        /* @__PURE__ */ e(
          "input",
          {
            type: "number",
            min: 5,
            max: 1e3,
            step: 5,
            class: "lb-input lb-num",
            "aria-label": "下次加载起首屏条数",
            "aria-invalid": !$,
            value: x,
            onInput: (w) => y(w.target.value)
          }
        ),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            class: "lb-btn",
            disabled: !$,
            "aria-disabled": h !== null ? "true" : void 0,
            onClick: () => void H("trunc:apply", (w) => w.applyHostTruncation(B)),
            children: "下次加载起设为 N"
          }
        ),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            class: "lb-btn",
            disabled: i.truncation.phase !== "owned",
            "aria-disabled": h !== null ? "true" : void 0,
            onClick: () => void H("trunc:release", (w) => w.releaseHostTruncation()),
            children: "归还原值"
          }
        )
      ] }),
      /* @__PURE__ */ e("div", { class: "lb-row-top", children: [
        /* @__PURE__ */ e("span", { class: "lb-badge", "data-tone": i.truncation.phase === "owned" ? "success" : "default", children: i.truncation.phase === "owned" ? "托管中" : i.truncation.phase === "released" ? "已释放托管" : i.truncation.phase === "blocked" ? "已退让" : "未托管" }),
        i.truncation.previous !== null ? /* @__PURE__ */ e("span", { class: "lb-badge lb-num", children: [
          "原值 ",
          i.truncation.previous
        ] }) : null,
        i.truncation.applied !== null ? /* @__PURE__ */ e("span", { class: "lb-badge lb-num", children: [
          "已设 ",
          i.truncation.applied
        ] }) : null,
        i.truncation.revision > 0 ? /* @__PURE__ */ e("span", { class: "lb-badge lb-num", children: [
          "修订 #",
          i.truncation.revision
        ] }) : null
      ] }),
      i.truncation.reason ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "warn", role: "status", children: /* @__PURE__ */ e("span", { children: [
        "首屏托管说明：",
        Rn(i.truncation.reason)
      ] }) }) : null
    ] }),
    /* @__PURE__ */ e("section", { class: "lb-card", "aria-label": "面板外观主题设置", children: [
      /* @__PURE__ */ e("div", { class: "lb-card-head", children: [
        /* @__PURE__ */ e("div", { children: [
          /* @__PURE__ */ e("h2", { class: "lb-card-title", children: "面板外观主题（变色龙实底引擎）" }),
          /* @__PURE__ */ e("p", { class: "lb-card-desc", children: "默认采样酒馆主色并混入 100% 不透明实底，所有文字与按钮态均通过 WCAG 4.5:1 对比度校验；换主题不重挂首屏托管。" })
        ] }),
        /* @__PURE__ */ e("span", { class: "lb-badge", "data-tone": "accent", children: tn(o.themeMode) })
      ] }),
      /* @__PURE__ */ e("div", { class: "lb-seg", role: "group", "aria-label": "选择轻舟面板外观主题", children: Dl.map((w) => /* @__PURE__ */ e(
        "button",
        {
          type: "button",
          class: "lb-seg-btn",
          "aria-pressed": o.themeMode === w,
          "aria-disabled": h !== null ? "true" : void 0,
          onClick: () => void H(`theme:${w}`, (O) => O.setThemeMode(w)),
          children: tn(w)
        },
        w
      )) })
    ] })
  ] });
}
function yn(n) {
  const t = n.trim();
  if (!/^\d+$/.test(t)) return null;
  const l = Number(t);
  return !Number.isSafeInteger(l) || l < se.minKeepRecentN || l > se.maxKeepRecentN ? null : l;
}
function Ol(n) {
  const { state: t, coexistence: l, getActions: r, onRecoverLostFocus: u, onRequestClearPins: s, onRequestAutoStepAuth: c } = n, i = l.blocked.autoHide, {
    session: o,
    eligibilityStats: b,
    preview: p,
    submission: h,
    navigator: d,
    commandStatus: v,
    archive: a,
    unhideCommandStatus: x
  } = t, y = o.kind === "none" ? "none" : `${o.kind}:${o.loadEpoch}`, [P, T] = K(d.query), [E, _] = K(null), [H, F] = K(String(a.profile.keep)), [J, k] = K(String(a.profile.threshold)), [A, B] = K(!1), $ = M(null), w = M(!1), O = M(null), S = M(null), z = M(r), Z = M(y), oe = M(0), Q = M(null), pe = M(d.query), Te = M(y), de = M(u), I = M(!0);
  z.current = r, Z.current = y, de.current = u;
  const W = () => {
    S.current !== null && (window.clearTimeout(S.current), S.current = null);
  };
  X(() => (I.current = !0, z.current()?.refreshContextSnapshot(), () => {
    I.current = !1, W();
  }), []), Ot(() => {
    Te.current !== y && (Te.current = y, W(), oe.current++, Q.current = null, w.current = !1, O.current = null, _(null), F(String(a.profile.keep)), k(String(a.profile.threshold)), pe.current !== d.query && (pe.current = d.query), T(d.query), de.current?.());
  }, [y, d.query, a.profile.keep, a.profile.threshold]), X(() => {
    pe.current !== d.query && (pe.current = d.query, w.current || T(d.query));
  }, [d.query]);
  const G = Kt((C) => {
    W();
    const q = Z.current, ne = ++oe.current;
    S.current = window.setTimeout(() => {
      S.current = null, !(w.current || Z.current !== q || oe.current !== ne) && (Q.current = C, z.current()?.setNavigatorQuery(C));
    }, 200);
  }, []), g = Kt(
    (C) => {
      if ($.current?.(), $.current = null, !C) return;
      const q = Z.current, ne = () => {
        !C.isConnected || Z.current !== q || (w.current = !0, O.current = q, W(), oe.current++);
      }, le = () => {
        const De = O.current;
        if (w.current = !1, O.current = null, !C.isConnected || Z.current !== q || De !== null && De !== Z.current) return;
        const Me = C.value;
        T(Me), G(Me);
      };
      C.addEventListener("compositionstart", ne), C.addEventListener("compositionend", le), $.current = () => {
        C.removeEventListener("compositionstart", ne), C.removeEventListener("compositionend", le);
      };
    },
    [G]
  ), N = Math.max(1, Math.ceil(d.totalMatched / d.pageSize)), U = o.kind === "single", ye = o.kind === "group", xe = h.status === "prechecking" || h.status === "in_flight", ee = h.status === "locked_unknown", he = U && t.validKeepRecentN !== null && b !== null && b.firstSegmentCountC > 0 && !xe && !ee, ue = yn(H), ge = yn(J), we = ue !== null && ge !== null, ie = async (C, q) => {
    if (A) return;
    const ne = z.current();
    if (ne) {
      B(!0), _(null);
      try {
        const le = await C(ne);
        if (!I.current) return;
        le.ok ? q && _(q) : _(V(le.error));
      } finally {
        I.current && B(!1);
      }
    }
  }, Ee = async (C) => {
    if (o.kind === "none") return;
    const q = z.current();
    if (!q) return;
    _(null);
    const ne = await q.locateMountedMessage({
      queryGeneration: d.queryGeneration,
      originalIndex: C,
      chatLoadEpoch: o.loadEpoch
    });
    if (I.current) {
      if (!ne.ok) {
        _(V(ne.error));
        return;
      }
      if (ne.data.located) {
        _(`已定位至第 #${C} 楼。`);
        return;
      }
      if (ne.data.reason === "unmounted") {
        const le = ne.data.unmountedApproxGap;
        _(
          le !== void 0 ? `#${C} 尚未挂载到当前页面（距已挂载区约差 ${le} 条），请使用酒馆原生「加载更多」后再定位。` : `#${C} 尚未挂载到当前页面，请使用酒馆原生「加载更多」后再定位。`
        );
      }
    }
  }, _e = (C, q) => {
    if (o.kind !== "single") return;
    const ne = z.current();
    if (!ne) return;
    const le = ne.requestSingleHidePreview({
      rowToken: C,
      originalIndex: q,
      chatLoadEpoch: o.loadEpoch
    });
    le.ok || _(V(le.error));
  }, Be = (C, q) => {
    if (o.kind !== "single") return;
    const ne = o.loadEpoch;
    ie(
      (le) => le.togglePinMessage({ originalIndex: q, rowToken: C, chatLoadEpoch: ne })
    );
  }, $e = (C, q) => {
    if (o.kind !== "single") return;
    const ne = z.current();
    if (!ne) return;
    const le = ne.requestSingleUnhidePreview({
      originalIndex: q,
      rowToken: C,
      chatLoadEpoch: o.loadEpoch
    });
    le.ok || _(V(le.error));
  }, Ae = () => {
    const C = z.current();
    if (!C) return;
    C.setKeepRecentInput(String(a.profile.keep));
    const q = C.openBatchHidePreview();
    q.ok || _(V(q.error));
  }, Re = h.status === "idle" && h.lastOutcome ? nn(h.lastOutcome) : h.status === "locked_unknown" ? nn(h.lastOutcome) : null;
  return /* @__PURE__ */ e(ce, { children: [
    /* @__PURE__ */ e("section", { class: "lb-card", "aria-label": "藏楼整理控制", children: [
      /* @__PURE__ */ e("div", { class: "lb-card-head", children: [
        /* @__PURE__ */ e("div", { children: [
          /* @__PURE__ */ e("h2", { class: "lb-card-title", children: "藏楼整理" }),
          /* @__PURE__ */ e("p", { class: "lb-card-desc", children: "仅统计当前单聊明确可见的普通消息（固定跳过 #0、已钉选楼层、已隐藏/系统与工具关联项）；保留最近 N 条，仅预览并确认最早一段连续范围。" })
        ] }),
        ye ? /* @__PURE__ */ e("span", { class: "lb-badge", "data-tone": "warn", children: "群聊只读" }) : U ? /* @__PURE__ */ e("span", { class: "lb-badge", "data-tone": v.status === "verified_native" ? "success" : "warn", children: v.status === "verified_native" ? "原生 /hide 已核验" : "仅只读预览" }) : /* @__PURE__ */ e("span", { class: "lb-badge", children: "未打开聊天" })
      ] }),
      i ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "warn", role: "status", children: [
        /* @__PURE__ */ e("span", { class: "lb-banner-title", children: [
          "已为「",
          Ge(i),
          "」让出自动藏楼"
        ] }),
        /* @__PURE__ */ e("span", { children: [
          "检测到「",
          Ge(i),
          "」已启用，为避免两边重复藏楼，轻舟已自动关闭本页的自动藏楼；你仍可手动预览和整理。"
        ] })
      ] }) : null,
      U && a.reminderCount > 0 ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "info", role: "status", children: [
        /* @__PURE__ */ e("span", { class: "lb-banner-title", children: [
          "归档提醒：共有 ",
          a.reminderCount,
          " 条较老未隐藏楼层可整理（按保留 ",
          a.profile.keep,
          " 条计，已跳过 #0 与已钉选）"
        ] }),
        /* @__PURE__ */ e("div", { class: "lb-toolbar", children: /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            class: "lb-btn",
            "data-variant": "primary",
            disabled: xe || ee,
            onClick: Ae,
            children: [
              "按保留 ",
              a.profile.keep,
              " 条预览归档"
            ]
          }
        ) })
      ] }) : null,
      v.status === "unavailable" || v.status === "ownership_conflict" ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "warn", children: V(v.error) }) : v.status === "unverified" ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "warn", children: "尚未核验 ST 1.19.1 原生 /hide 命令，当前仅开放只读预览，不执行隐藏提交。" }) : null,
      xe ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "info", children: [
        /* @__PURE__ */ e("span", { class: "lb-banner-title", children: "处理中…" }),
        /* @__PURE__ */ e("span", { children: "正在校验或调用原生命令，执行期间请勿切换聊天或运行其他自动改楼扩展。" })
      ] }) : null,
      Re ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": Re.tone, children: [
        /* @__PURE__ */ e("span", { class: "lb-banner-title", children: Re.title }),
        /* @__PURE__ */ e("span", { children: Re.detail })
      ] }) : null,
      p.status === "expired" ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "warn", children: [
        "上一次预览已过期（",
        p.reason === "confirmation_consumed" ? "一次性确认已消费" : "聊天状态已变化",
        "），请重新点击预览。"
      ] }) : null,
      o.kind === "none" ? /* @__PURE__ */ e("div", { class: "lb-empty", children: "请先在 SillyTavern 中打开一段单聊或群聊。" }) : ye ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "warn", children: "群聊只支持查找和定位已显示的消息，不支持隐藏、取消隐藏或自动藏楼。" }) : /* @__PURE__ */ e(ce, { children: [
        /* @__PURE__ */ e("div", { class: "lb-metrics", children: [
          /* @__PURE__ */ e("div", { class: "lb-metric", children: [
            /* @__PURE__ */ e("span", { class: "lb-metric-label", children: "合格可见普通消息 (M)" }),
            /* @__PURE__ */ e("span", { class: "lb-metric-val lb-num", children: b ? b.eligibleCountM : "—" }),
            /* @__PURE__ */ e("span", { class: "lb-metric-sub", children: b?.indexZeroPresent ? "首项 #0 单列不计入" : "不含特殊/系统项" })
          ] }),
          /* @__PURE__ */ e("div", { class: "lb-metric", children: [
            /* @__PURE__ */ e("span", { class: "lb-metric-label", children: "较老待整理总数" }),
            /* @__PURE__ */ e("span", { class: "lb-metric-val lb-num", children: b ? b.olderTotalCount : "—" }),
            /* @__PURE__ */ e("span", { class: "lb-metric-sub lb-num", children: [
              "已钉选保护 ",
              a.protectedCount,
              " 楼"
            ] })
          ] }),
          /* @__PURE__ */ e("div", { class: "lb-metric", children: [
            /* @__PURE__ */ e("span", { class: "lb-metric-label", children: "最早连续安全段 (C)" }),
            /* @__PURE__ */ e("span", { class: "lb-metric-val lb-num", children: b ? b.firstSegmentCountC : "—" }),
            /* @__PURE__ */ e("span", { class: "lb-metric-sub lb-num", children: b && b.unshownOlderCount > 0 ? `另有后续段 ${b.unshownOlderCount} 条` : "无后续分段" })
          ] })
        ] }),
        /* @__PURE__ */ e("div", { class: "lb-toolbar", style: { alignItems: "flex-end" }, children: [
          /* @__PURE__ */ e("div", { class: "lb-field", style: { flex: "1 1 180px" }, children: [
            /* @__PURE__ */ e("label", { class: "lb-label", for: "lb-keep-n", children: [
              /* @__PURE__ */ e("span", { children: "保留最近 N 条（本页临时）" }),
              /* @__PURE__ */ e("span", { class: "lb-hint lb-num", children: [
                se.minKeepRecentN,
                "–",
                se.maxKeepRecentN
              ] })
            ] }),
            /* @__PURE__ */ e(
              "input",
              {
                id: "lb-keep-n",
                type: "text",
                inputMode: "numeric",
                class: "lb-input lb-num",
                value: t.keepRecentInput,
                "aria-invalid": t.validKeepRecentN === null,
                onInput: (C) => z.current()?.setKeepRecentInput(C.currentTarget.value)
              }
            )
          ] }),
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              class: "lb-btn",
              "data-variant": "primary",
              disabled: !he,
              onClick: () => {
                const C = z.current()?.openBatchHidePreview();
                C && !C.ok && _(V(C.error));
              },
              children: "预览拟隐藏项"
            }
          )
        ] }),
        t.validKeepRecentN === null ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "danger", children: [
          "请输入 ",
          se.minKeepRecentN,
          " 至 ",
          se.maxKeepRecentN,
          " 之间的正整数。"
        ] }) : null
      ] })
    ] }),
    U ? /* @__PURE__ */ e("section", { class: "lb-card", "aria-label": "钉选保护与自动藏楼策略", children: [
      /* @__PURE__ */ e("div", { class: "lb-card-head", children: [
        /* @__PURE__ */ e("div", { children: [
          /* @__PURE__ */ e("h2", { class: "lb-card-title", children: "重要楼层固定与自动藏楼" }),
          /* @__PURE__ */ e("p", { class: "lb-card-desc", children: "批量和自动藏楼会跳过与固定记录匹配的消息，楼号变化不影响识别。编辑消息后请重新核对。自动藏楼只对当前单聊生效。" })
        ] }),
        /* @__PURE__ */ e("div", { class: "lb-row-top", children: [
          /* @__PURE__ */ e(
            "span",
            {
              class: "lb-badge",
              "data-tone": a.autoFuse ? "danger" : a.profile.mode === "auto_step" ? "success" : "accent",
              children: a.autoFuse ? "本页自动藏楼已暂停退让" : a.profile.mode === "auto_step" ? "本聊：自动藏楼（已授权）" : "本聊：手动提醒"
            }
          ),
          /* @__PURE__ */ e("span", { class: "lb-badge", children: a.hasOverride ? "本聊独立规则" : "继承账户默认" }),
          a.pending ? /* @__PURE__ */ e("span", { class: "lb-badge", "data-tone": "warn", children: "自动藏楼等待空闲…" }) : null,
          a.saving ? /* @__PURE__ */ e("span", { class: "lb-badge", children: "保存请求中…" }) : null
        ] })
      ] }),
      a.autoFuse ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "danger", role: "status", children: [
        /* @__PURE__ */ e("span", { class: "lb-banner-title", children: "本页自动藏楼已暂停退让" }),
        /* @__PURE__ */ e("span", { children: [
          "原因：",
          Mn(a.autoFuse),
          "。本页不再自动派发 /hide，请核对聊天后手动处理或切回手动提醒。"
        ] })
      ] }) : null,
      a.writable ? null : /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "warn", role: "status", children: "当前账户未核验或配置为只读保护，固定保护与归档策略设置已锁定。" }),
      /* @__PURE__ */ e("div", { class: "lb-metrics", children: [
        /* @__PURE__ */ e("div", { class: "lb-metric", children: [
          /* @__PURE__ */ e("span", { class: "lb-metric-label", children: "本聊固定记录 / 命中楼数" }),
          /* @__PURE__ */ e("span", { class: "lb-metric-val lb-num", children: [
            a.pinCount,
            " 条 / ",
            a.protectedCount,
            " 楼"
          ] }),
          /* @__PURE__ */ e("span", { class: "lb-metric-sub", children: "编辑正文或切换分支可能改变指纹命中" })
        ] }),
        /* @__PURE__ */ e("div", { class: "lb-metric", children: [
          /* @__PURE__ */ e("span", { class: "lb-metric-label", children: "账户默认模板（仅手动）" }),
          /* @__PURE__ */ e("span", { class: "lb-metric-val lb-num", children: [
            "保留 ",
            a.defaults.keep,
            " · 提醒 ≥",
            a.defaults.threshold
          ] }),
          /* @__PURE__ */ e("span", { class: "lb-metric-sub", children: a.lastAutoStage ? `上次自动藏楼阶段：${a.lastAutoStage}` : "尚未触发自动藏楼" })
        ] })
      ] }),
      /* @__PURE__ */ e("div", { class: "lb-form-grid", children: [
        /* @__PURE__ */ e("div", { class: "lb-field", children: [
          /* @__PURE__ */ e("label", { class: "lb-label", for: "lb-archive-keep", children: /* @__PURE__ */ e("span", { children: "策略保留最近 N 条" }) }),
          /* @__PURE__ */ e(
            "input",
            {
              id: "lb-archive-keep",
              type: "text",
              inputMode: "numeric",
              class: "lb-input lb-num",
              "aria-invalid": ue === null,
              value: H,
              onInput: (C) => F(C.currentTarget.value)
            }
          )
        ] }),
        /* @__PURE__ */ e("div", { class: "lb-field", children: [
          /* @__PURE__ */ e("label", { class: "lb-label", for: "lb-archive-threshold", children: /* @__PURE__ */ e("span", { children: "提醒阈值（仅控制手动提醒）" }) }),
          /* @__PURE__ */ e(
            "input",
            {
              id: "lb-archive-threshold",
              type: "text",
              inputMode: "numeric",
              class: "lb-input lb-num",
              "aria-invalid": ge === null,
              value: J,
              onInput: (C) => k(C.currentTarget.value)
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ e("div", { class: "lb-toolbar", children: [
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            class: "lb-btn",
            disabled: !a.writable || !we || A,
            onClick: () => {
              ue === null || ge === null || ie(
                (C) => C.setArchiveDefaults({
                  keep: ue,
                  threshold: ge
                }),
                "已更新账户默认手动提醒模板（已请求酒馆自动保存）。"
              );
            },
            children: "设为账户默认"
          }
        ),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            class: "lb-btn",
            disabled: !a.writable || !a.scope || !we || A,
            onClick: () => {
              const C = a.scope;
              !C || ue === null || ge === null || ie(
                (q) => q.setChatArchive({
                  scope: C,
                  mode: "manual_remind",
                  keep: ue,
                  threshold: ge
                }),
                "已将当前单聊设为「手动提醒」模式。"
              );
            },
            children: "设为本聊手动提醒"
          }
        ),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            class: "lb-btn",
            "data-variant": "primary",
            disabled: !a.writable || !a.scope || !we || A || v.status !== "verified_native",
            onClick: () => {
              const C = a.scope;
              !C || ue === null || ge === null || c?.({
                scope: C,
                keep: ue,
                threshold: ge
              });
            },
            children: "开启本聊自动藏楼…"
          }
        ),
        a.hasOverride ? /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            class: "lb-btn",
            disabled: !a.writable || !a.scope || A,
            onClick: () => {
              const C = a.scope;
              C && ie(
                (q) => q.setChatArchive({ scope: C, mode: "inherit" }),
                "已恢复继承账户默认手动模板。"
              );
            },
            children: "恢复继承默认"
          }
        ) : null,
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            class: "lb-btn",
            "data-variant": "danger",
            disabled: !a.writable || !a.scope || a.pinCount === 0 || A,
            onClick: () => {
              const C = a.scope;
              C && s?.({
                scope: C,
                pinCount: a.pinCount,
                protectedCount: a.protectedCount
              });
            },
            children: "清空本聊固定保护"
          }
        )
      ] })
    ] }) : null,
    /* @__PURE__ */ e("section", { class: "lb-card", "aria-label": "当前聊天导航与查找", children: [
      /* @__PURE__ */ e("div", { class: "lb-card-head", children: [
        /* @__PURE__ */ e("div", { children: [
          /* @__PURE__ */ e("h2", { class: "lb-card-title", children: [
            "当前聊天导航（每页 ",
            d.pageSize,
            " 条）"
          ] }),
          /* @__PURE__ */ e("p", { class: "lb-card-desc", children: "仅检索合格可见正文与原索引号；隐藏或系统消息仅显编号与状态，绝不泄露正文摘要。" })
        ] }),
        d.truncated ? /* @__PURE__ */ e("span", { class: "lb-badge lb-num", "data-tone": "warn", children: [
          "结果已截断至前 ",
          se.searchMaxResults,
          " 条"
        ] }) : null
      ] }),
      /* @__PURE__ */ e("div", { class: "lb-field", children: [
        /* @__PURE__ */ e("label", { class: "lb-label", for: "lb-nav-search", children: /* @__PURE__ */ e("span", { children: "搜索当前聊天（可见正文或纯数字楼层号）" }) }),
        /* @__PURE__ */ e("div", { class: "lb-toolbar", children: [
          /* @__PURE__ */ e(
            "input",
            {
              ref: g,
              id: "lb-nav-search",
              type: "search",
              class: "lb-input",
              placeholder: "输入关键词，或输入纯数字楼层号…",
              value: P,
              onInput: (C) => {
                const q = C.currentTarget;
                if (!q.isConnected) return;
                const ne = q.value;
                T(ne), !w.current && !C.isComposing && (ne !== Q.current || S.current !== null) && G(ne);
              }
            },
            y
          ),
          /* @__PURE__ */ e("div", { class: "lb-seg", role: "group", "aria-label": "楼层筛选", children: [
            /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                class: "lb-seg-btn",
                "aria-pressed": d.filter === "all",
                onClick: () => z.current()?.setNavigatorFilter("all"),
                children: "全部"
              }
            ),
            /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                class: "lb-seg-btn",
                "aria-pressed": d.filter === "hidden_or_system",
                onClick: () => z.current()?.setNavigatorFilter("hidden_or_system"),
                children: "隐藏或系统标记"
              }
            )
          ] })
        ] })
      ] }),
      d.filter === "hidden_or_system" && U ? /* @__PURE__ */ e("div", { class: "lb-toolbar", children: [
        /* @__PURE__ */ e(
          "span",
          {
            class: "lb-badge",
            "data-tone": x.status === "verified_native" ? "success" : "warn",
            children: x.status === "verified_native" ? "原生 /unhide 已核验" : "解藏仅只读预览"
          }
        ),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            class: "lb-btn",
            disabled: !a.scope || xe || ee,
            onClick: () => {
              const C = a.scope;
              if (!C) return;
              const q = z.current()?.openBatchUnhidePreview(C);
              q && !q.ok && _(V(q.error));
            },
            children: "批量预览解藏最早一段"
          }
        )
      ] }) : null,
      E ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "info", role: "status", children: E }) : null,
      d.error ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "danger", children: V(d.error) }) : null,
      d.items.length === 0 ? /* @__PURE__ */ e("div", { class: "lb-empty", children: d.busy ? "检索中…" : "当前筛选下没有匹配楼层。" }) : /* @__PURE__ */ e("div", { class: "lb-list", role: "list", children: d.items.map(
        (C) => C.kind === "eligible_visible" ? /* @__PURE__ */ e("div", { class: "lb-row", role: "listitem", children: [
          /* @__PURE__ */ e("div", { class: "lb-row-main", children: [
            /* @__PURE__ */ e("div", { class: "lb-row-top", children: [
              /* @__PURE__ */ e("span", { class: "lb-badge lb-num", "data-tone": "accent", children: [
                "#",
                C.originalIndex
              ] }),
              /* @__PURE__ */ e("span", { class: "lb-row-name", children: C.authorName }),
              C.pinned ? /* @__PURE__ */ e("span", { class: "lb-badge", "data-tone": "success", children: "📌 已钉选" }) : null,
              C.isMounted ? null : /* @__PURE__ */ e("span", { class: "lb-badge", children: "未挂载" }),
              C.singleHideBlockedReason ? /* @__PURE__ */ e("span", { class: "lb-badge", "data-tone": "warn", children: ln(C.singleHideBlockedReason) }) : null
            ] }),
            /* @__PURE__ */ e("div", { class: "lb-row-snippet", children: C.snippet || "（空文本）" })
          ] }),
          /* @__PURE__ */ e("div", { class: "lb-row-actions", children: [
            /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                class: "lb-btn",
                onClick: () => void Ee(C.originalIndex),
                children: "定位"
              }
            ),
            C.canPin ? /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                class: "lb-btn",
                "aria-pressed": C.pinned,
                disabled: A,
                onClick: () => Be(C.rowToken, C.originalIndex),
                children: C.pinned ? "取消钉选" : "📌 钉选"
              }
            ) : null,
            /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                class: "lb-btn",
                disabled: !C.canRequestSingleHide,
                title: ln(C.singleHideBlockedReason),
                onClick: () => _e(C.rowToken, C.originalIndex),
                children: C.canRequestSingleHide && C.singleHideBlockedReason !== null ? "预览" : "隐藏"
              }
            )
          ] })
        ] }, C.originalIndex) : /* @__PURE__ */ e("div", { class: "lb-row", role: "listitem", style: { opacity: 0.85 }, children: [
          /* @__PURE__ */ e("div", { class: "lb-row-main", children: /* @__PURE__ */ e("div", { class: "lb-row-top", children: [
            /* @__PURE__ */ e("span", { class: "lb-badge lb-num", children: [
              "#",
              C.originalIndex
            ] }),
            /* @__PURE__ */ e("span", { class: "lb-badge", "data-tone": "warn", children: [
              C.isIndexZero ? "首项 #0 · " : "",
              C.statusLabel
            ] }),
            C.isMounted ? null : /* @__PURE__ */ e("span", { class: "lb-badge", children: "未挂载" })
          ] }) }),
          /* @__PURE__ */ e("div", { class: "lb-row-actions", children: [
            /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                class: "lb-btn",
                onClick: () => void Ee(C.originalIndex),
                children: "定位"
              }
            ),
            C.restoreRowToken ? /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                class: "lb-btn",
                disabled: xe || ee,
                onClick: () => $e(C.restoreRowToken, C.originalIndex),
                children: "预览解藏"
              }
            ) : null
          ] })
        ] }, C.originalIndex)
      ) }),
      /* @__PURE__ */ e("div", { class: "lb-pager", children: [
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            class: "lb-btn",
            disabled: d.page <= 1,
            onClick: () => z.current()?.setNavigatorPage(d.page - 1),
            children: "上一页"
          }
        ),
        /* @__PURE__ */ e("span", { class: "lb-pager-info lb-num", children: [
          "第 ",
          d.page,
          " / ",
          N,
          " 页 · 共 ",
          d.totalMatched,
          " 条"
        ] }),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            class: "lb-btn",
            disabled: d.page >= N,
            onClick: () => z.current()?.setNavigatorPage(d.page + 1),
            children: "下一页"
          }
        )
      ] })
    ] })
  ] });
}
const Kl = [
  { id: "default", desc: "撤除阅读调整，恢复酒馆默认" },
  { id: "novel", desc: "段距 1.2em · 首行缩进 · 宽 720px" },
  { id: "soft_eye", desc: "段距 1.45em · 宽 680px（不改酒馆配色）" },
  { id: "compact_mobile", desc: "段距 0.55em · 紧凑手机排布" }
];
function je(n) {
  return n ? n.kind === "system" ? `system:${n.stack}` : `local:${n.id}` : "";
}
function Ue(n, t) {
  return !n && t ? null : n === "system:sans" || n === "system:serif" || n === "system:mono" ? { kind: "system", stack: n.slice(7) } : n.startsWith("local:") ? { kind: "local", id: n.slice(6) } : t ? null : { kind: "system", stack: "sans" };
}
function zl(n) {
  return {
    global: { enabled: n.global.enabled, font: { ...n.global.font } },
    body: { enabled: n.body.enabled, font: n.body.font ? { ...n.body.font } : null },
    dialogue: { enabled: n.dialogue.enabled, font: { ...n.dialogue.font }, bold: n.dialogue.bold },
    unicode: {
      enabled: n.unicode.enabled,
      cjk: { ...n.unicode.cjk },
      latin: { ...n.unicode.latin },
      digits: { ...n.unicode.digits }
    },
    custom: {
      enabled: n.custom.enabled,
      font: { ...n.custom.font },
      open: n.custom.open,
      close: n.custom.close
    }
  };
}
function ql(n, t) {
  return [
    n.global.font,
    n.body.font,
    n.dialogue.font,
    n.unicode.cjk,
    n.unicode.latin,
    n.unicode.digits,
    n.custom.font
  ].some((r) => r !== null && r.kind === "local" && r.id === t);
}
function jl(n) {
  const { state: t, profileStatus: l, coexistence: r, instanceGeneration: u, getActions: s, onRequestDeleteFont: c } = n, i = l.reading.layers, o = l.reading.options, b = l.persistence !== "readonly" && l.persistence !== "conflict", p = t.userEnabled && b, h = M(null), d = M(s), v = M(u), a = M(!0);
  d.current = s, v.current = u;
  const [x, y] = K(t.fontSizePx !== null ? String(t.fontSizePx) : ""), [P, T] = K(t.lineHeight !== null ? String(t.lineHeight) : ""), [E, _] = K(null), [H, F] = K(null), [J, k] = K(null), [A, B] = K(null), [$, w] = K(!1), [O, S] = K(null), [z, Z] = K(null), [oe, Q] = K(!1), [pe, Te] = K(!1), [de, I] = K(i.custom.open), [W, G] = K(i.custom.close), [g, N] = K(o.gapEm !== null ? String(o.gapEm) : ""), [U, ye] = K(
    o.maxWidthPx !== null ? String(o.maxWidthPx) : ""
  ), xe = M(t.fontSizePx), ee = M(t.lineHeight), he = M(t.txStatus), ue = M(`${i.custom.open}\0${i.custom.close}`), ge = M(`${o.gapEm}\0${o.maxWidthPx}`);
  X(() => (a.current = !0, () => {
    a.current = !1;
  }), []), X(() => {
    k(null), B(null), S(null), Z(null);
  }, [u]), X(() => {
    he.current !== t.txStatus && (he.current = t.txStatus, Z(null));
  }, [t.txStatus]), X(() => {
    xe.current !== t.fontSizePx && (xe.current = t.fontSizePx, y(t.fontSizePx !== null ? String(t.fontSizePx) : ""), _(null));
  }, [t.fontSizePx]), X(() => {
    ee.current !== t.lineHeight && (ee.current = t.lineHeight, T(t.lineHeight !== null ? String(t.lineHeight) : ""), F(null));
  }, [t.lineHeight]), X(() => {
    const m = `${i.custom.open}\0${i.custom.close}`;
    ue.current !== m && (ue.current = m, I(i.custom.open), G(i.custom.close));
  }, [i.custom.open, i.custom.close]), X(() => {
    const m = `${o.gapEm}\0${o.maxWidthPx}`;
    ge.current !== m && (ge.current = m, N(o.gapEm !== null ? String(o.gapEm) : ""), ye(o.maxWidthPx !== null ? String(o.maxWidthPx) : ""));
  }, [o.gapEm, o.maxWidthPx]);
  const we = t.account.status !== "unknown", ie = t.fonts.find((m) => m.id === t.appliedFontId) ?? null, Ee = t.fonts.find((m) => m.id === t.requestedFontId) ?? null, _e = Pn(l.persistence), Be = ["typography", "dialogue", "reading"].map((m) => r.blocked[m] ? [m, r.blocked[m]] : null).filter((m) => m !== null), $e = async (m) => {
    const R = d.current();
    if (!R) return;
    const D = m.trim();
    if (D === "") {
      _(null), k(null);
      const Ne = await R.setFontSizePx(null);
      if (!a.current) return;
      Ne.ok || _(V(Ne.error));
      return;
    }
    const re = Number(D);
    if (!Number.isFinite(re) || re < se.fontSizeMinPx || re > se.fontSizeMaxPx) {
      _(`字号需在 ${se.fontSizeMinPx}–${se.fontSizeMaxPx} px 之间`);
      return;
    }
    _(null), k(null);
    const me = await R.setFontSizePx(re);
    a.current && (me.ok || _(V(me.error)));
  }, Ae = async (m) => {
    const R = d.current();
    if (!R) return;
    const D = m.trim();
    if (D === "") {
      F(null), k(null);
      const Ne = await R.setLineHeight(null);
      if (!a.current) return;
      Ne.ok || F(V(Ne.error));
      return;
    }
    const re = Number(D);
    if (!Number.isFinite(re) || re < se.lineHeightMin || re > se.lineHeightMax) {
      F(`行高需在 ${se.lineHeightMin}–${se.lineHeightMax} 之间`);
      return;
    }
    F(null), k(null);
    const me = await R.setLineHeight(re);
    a.current && (me.ok || F(V(me.error)));
  }, Re = async (m) => {
    const R = d.current(), D = m.currentTarget, re = D.files?.[0];
    if (D.value = "", !re || !R) return;
    Z(null);
    const me = await R.uploadLocalFont(re);
    a.current && !me.ok && (me.error.code === "access_denied" || me.error.code === "busy") && Z(`上传「${re.name}」未受理：${V(me.error)}`);
  }, C = async (m) => {
    const R = d.current();
    if (!R) return;
    const D = m.currentTarget, re = D.value;
    k(null);
    const me = await R.selectBodyFont(re || null);
    a.current && (me.ok || (k(V(me.error)), D.value = t.requestedFontId ?? ""));
  }, q = async (m) => {
    if (!b) {
      B(_e.detail);
      return;
    }
    const R = d.current();
    if (!R) return;
    const D = v.current;
    B(null), w(!0);
    const re = m(zl(i)), me = await R.setTypographyLayers(re);
    !a.current || v.current !== D || (w(!1), !me.ok && me.error.code !== "stale_expired" && (B(
      me.error.code === "invalid_input" ? "自定义符号不符合要求（前后各填 1–16 个标点或符号，不能用 < > \\），已保留之前的设置。" : V(me.error)
    ), I(i.custom.open), G(i.custom.close)));
  }, ne = (m) => {
    if (!b) {
      S(_e.detail);
      return;
    }
    const R = d.current();
    if (!R) return;
    S(null);
    const D = R.setReadingPreset(m);
    D.ok || S(V(D.error));
  }, le = (m) => {
    if (!b) {
      S(_e.detail);
      return;
    }
    const R = d.current();
    if (!R) return;
    S(null);
    const D = R.setReadingOptions(m);
    D.ok || (S(V(D.error)), N(o.gapEm !== null ? String(o.gapEm) : ""), ye(o.maxWidthPx !== null ? String(o.maxWidthPx) : ""));
  }, De = (m) => {
    const R = m.trim();
    if (R === "") {
      le({ gapEm: null });
      return;
    }
    const D = Number(R);
    if (!Number.isFinite(D) || D < 0.4 || D > 2) {
      S("段落间距需在 0.4–2.0 em 之间，留空跟随酒馆。");
      return;
    }
    le({ gapEm: D });
  }, Me = (m) => {
    const R = m.trim();
    if (R === "") {
      le({ maxWidthPx: null });
      return;
    }
    const D = Number(R);
    if (!Number.isFinite(D) || D < 560 || D > 960) {
      S("最大阅读宽需在 560–960 px 之间，留空跟随酒馆。");
      return;
    }
    le({ maxWidthPx: D });
  }, Ie = (m, R) => {
    const D = R && R.kind === "local" && !t.fonts.some((re) => re.id === R.id) ? R.id : null;
    return /* @__PURE__ */ e(ce, { children: [
      m ? /* @__PURE__ */ e("option", { value: "", children: "跟随上方正文字体" }) : null,
      /* @__PURE__ */ e("option", { value: "system:sans", children: "系统无衬线" }),
      /* @__PURE__ */ e("option", { value: "system:serif", children: "系统衬线" }),
      /* @__PURE__ */ e("option", { value: "system:mono", children: "系统等宽" }),
      D ? /* @__PURE__ */ e("option", { value: `local:${D}`, children: "（已缺失的本地字体，当前使用备用）" }) : null,
      t.fonts.map((re) => /* @__PURE__ */ e("option", { value: `local:${re.id}`, children: [
        "本地：",
        re.displayName,
        " (",
        re.format.toUpperCase(),
        ")"
      ] }, re.id))
    ] });
  }, Tt = t.registrationStatus === "registered" ? "success" : t.registrationStatus === "loading" ? "accent" : t.registrationStatus === "unselected" ? void 0 : "danger", ze = {};
  return t.userEnabled && ie && (ze.fontFamily = `"${ie.internalFamily}", system-ui, -apple-system, sans-serif`), t.userEnabled && t.fontSizePx !== null && (ze.fontSize = `${t.fontSizePx}px`), t.userEnabled && t.lineHeight !== null && (ze.lineHeight = String(t.lineHeight)), /* @__PURE__ */ e(ce, { children: [
    /* @__PURE__ */ e("section", { class: "lb-card", "aria-label": "阅读排版与字体总开关", children: [
      /* @__PURE__ */ e("div", { class: "lb-switch-row", children: [
        /* @__PURE__ */ e("div", { children: [
          /* @__PURE__ */ e("h2", { class: "lb-card-title", children: "开启阅读排版与字体" }),
          /* @__PURE__ */ e("p", { class: "lb-card-desc", children: "只改普通聊天文字，不会动图标、代码、表格或互动卡片。关闭后马上恢复原样，设置会按当前账户自动请求保存。" })
        ] }),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            class: "lb-switch",
            role: "switch",
            "aria-label": "启用安心字体",
            "aria-checked": t.userEnabled,
            disabled: oe,
            onClick: async () => {
              const m = d.current();
              if (oe || !m) return;
              Q(!0), k(null);
              const R = await m.setTypographyEnabled(!t.userEnabled);
              a.current && (R.ok || k(V(R.error)), Q(!1));
            },
            children: /* @__PURE__ */ e("span", { class: "lb-switch-track", children: /* @__PURE__ */ e("span", { class: "lb-switch-thumb" }) })
          }
        )
      ] }),
      /* @__PURE__ */ e("div", { class: "lb-row-top", children: [
        /* @__PURE__ */ e("span", { class: "lb-badge lb-num", "data-tone": "accent", children: [
          "已调整 ",
          t.appliedParagraphCount,
          " 段文字"
        ] }),
        /* @__PURE__ */ e("span", { class: "lb-badge lb-num", children: [
          "安全跳过 ",
          t.skippedMessageCount,
          " 条"
        ] }),
        /* @__PURE__ */ e("span", { class: "lb-badge", "data-tone": Tt, children: il(t.registrationStatus) }),
        /* @__PURE__ */ e("span", { class: "lb-badge", children: [
          "字体状态：",
          He(t.glyphEvidence)
        ] }),
        /* @__PURE__ */ e("span", { class: "lb-badge", "data-tone": _e.tone, children: [
          "保存：",
          _e.label
        ] })
      ] }),
      /* @__PURE__ */ e(
        "div",
        {
          class: "lb-banner",
          "data-tone": l.persistence === "conflict" ? "danger" : l.persistence === "page_only" || l.persistence === "readonly" ? "warn" : "success",
          children: [
            /* @__PURE__ */ e("span", { children: _e.detail }),
            l.persistence === "page_only" ? /* @__PURE__ */ e("div", { class: "lb-toolbar", children: /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                class: "lb-btn",
                disabled: pe,
                onClick: async () => {
                  const m = d.current();
                  if (!m || pe) return;
                  Te(!0);
                  const R = await m.retryProfileSave();
                  a.current && (Te(!1), R.ok || k(V(R.error)));
                },
                children: pe ? "正在重试…" : "重试保存"
              }
            ) }) : null
          ]
        }
      ),
      l.missingFont ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "warn", role: "status", children: "部分已选的本地字体不可用，当前正使用备用字体（原绑定已保留；如需改用其他字体请在下方重新选择，重新上传文件会生成新编号，也需重新绑定）。" }) : null,
      Be.length > 0 ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "info", role: "status", children: Be.map(([m, R]) => `「${vt(m)}」已由${Ge(R)}接管，轻舟已自动让开`).join("；") }) : null,
      /* @__PURE__ */ e("div", { class: "lb-field", children: [
        /* @__PURE__ */ e("label", { class: "lb-label", for: "lb-body-font", children: [
          /* @__PURE__ */ e("span", { children: "正文字体（我的字体）" }),
          /* @__PURE__ */ e("span", { class: "lb-hint", children: [
            "当前生效：",
            t.userEnabled && ie ? ie.displayName : "跟随酒馆主题"
          ] })
        ] }),
        /* @__PURE__ */ e(
          "select",
          {
            id: "lb-body-font",
            class: "lb-select",
            value: t.requestedFontId ?? "",
            disabled: !we || !t.userEnabled,
            onChange: (m) => void C(m),
            children: [
              /* @__PURE__ */ e("option", { value: "", children: "跟随酒馆主题" }),
              t.fonts.map((m) => /* @__PURE__ */ e("option", { value: m.id, children: [
                m.displayName,
                " (",
                m.format.toUpperCase(),
                " · ",
                Se(m.sizeBytes),
                ")"
              ] }, m.id))
            ]
          }
        ),
        t.userEnabled ? null : /* @__PURE__ */ e("span", { class: "lb-hint", children: "请先打开上方总开关，再调整字体、分区字体和阅读预设。" })
      ] }),
      t.registrationError ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "danger", children: [
        /* @__PURE__ */ e("span", { class: "lb-banner-title", children: ie && Ee && ie.id !== Ee.id ? `切换到「${Ee.displayName}」失败，仍保留「${ie.displayName}」` : "字体加载未成功" }),
        /* @__PURE__ */ e("span", { children: V(t.registrationError) })
      ] }) : null,
      J ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "danger", role: "alert", children: [
        /* @__PURE__ */ e("span", { class: "lb-banner-title", children: "排版操作未成功" }),
        /* @__PURE__ */ e("span", { children: J })
      ] }) : null,
      /* @__PURE__ */ e("div", { class: "lb-form-grid", children: [
        /* @__PURE__ */ e("div", { class: "lb-field", children: [
          /* @__PURE__ */ e("label", { class: "lb-label", for: "lb-font-size", children: [
            /* @__PURE__ */ e("span", { children: "正文字号 (px)" }),
            /* @__PURE__ */ e("span", { class: "lb-hint lb-num", children: [
              se.fontSizeMinPx,
              "–",
              se.fontSizeMaxPx,
              "，留空跟随主题"
            ] })
          ] }),
          /* @__PURE__ */ e(
            "input",
            {
              id: "lb-font-size",
              type: "number",
              inputMode: "decimal",
              min: se.fontSizeMinPx,
              max: se.fontSizeMaxPx,
              step: "0.5",
              class: "lb-input lb-num",
              placeholder: "跟随主题",
              value: x,
              "aria-invalid": E !== null,
              onInput: (m) => y(m.currentTarget.value),
              onBlur: () => void $e(x),
              onKeyDown: (m) => {
                m.key === "Enter" && $e(x);
              }
            }
          ),
          E ? /* @__PURE__ */ e("span", { class: "lb-hint", style: { color: "var(--lb-danger)" }, children: E }) : null
        ] }),
        /* @__PURE__ */ e("div", { class: "lb-field", children: [
          /* @__PURE__ */ e("label", { class: "lb-label", for: "lb-line-height", children: [
            /* @__PURE__ */ e("span", { children: "正文行高 (倍)" }),
            /* @__PURE__ */ e("span", { class: "lb-hint lb-num", children: [
              se.lineHeightMin,
              "–",
              se.lineHeightMax,
              "，留空跟随主题"
            ] })
          ] }),
          /* @__PURE__ */ e(
            "input",
            {
              id: "lb-line-height",
              type: "number",
              inputMode: "decimal",
              min: se.lineHeightMin,
              max: se.lineHeightMax,
              step: "0.05",
              class: "lb-input lb-num",
              placeholder: "跟随主题",
              value: P,
              "aria-invalid": H !== null,
              onInput: (m) => T(m.currentTarget.value),
              onBlur: () => void Ae(P),
              onKeyDown: (m) => {
                m.key === "Enter" && Ae(P);
              }
            }
          ),
          H ? /* @__PURE__ */ e("span", { class: "lb-hint", style: { color: "var(--lb-danger)" }, children: H }) : null
        ] })
      ] }),
      /* @__PURE__ */ e("div", { class: "lb-field", children: [
        /* @__PURE__ */ e("div", { class: "lb-label", children: [
          /* @__PURE__ */ e("span", { children: "纯文字预览" }),
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              class: "lb-btn",
              onClick: async () => {
                const m = d.current();
                if (!m) return;
                k(null);
                const R = await m.resetTypographyStyle();
                a.current && (R.ok || k(V(R.error)));
              },
              children: "重置排版"
            }
          )
        ] }),
        /* @__PURE__ */ e("div", { class: "lb-preview-box", style: ze, children: t.previewText })
      ] })
    ] }),
    /* @__PURE__ */ e("section", { class: "lb-card", "aria-label": "分区字体设置", children: [
      /* @__PURE__ */ e("div", { class: "lb-card-head", children: [
        /* @__PURE__ */ e("div", { children: [
          /* @__PURE__ */ e("h2", { class: "lb-card-title", children: "分区字体（按账户保存）" }),
          /* @__PURE__ */ e("p", { class: "lb-card-desc", children: "对话与自定义符号字体只在消息生成完后生效；正在生成、编辑或带卡片的消息会自动跳过。" })
        ] }),
        $ ? /* @__PURE__ */ e("span", { class: "lb-badge", "data-tone": "accent", children: "应用中…" }) : null
      ] }),
      b ? null : /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "warn", role: "status", children: "当前配置处于只读或冲突保护状态，分区字体编辑已禁用（不会改动页面排版，也不会覆盖原配置）。" }),
      A ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "danger", role: "alert", children: A }) : null,
      /* @__PURE__ */ e("div", { class: "lb-list", role: "list", children: [
        /* @__PURE__ */ e("div", { class: "lb-row", role: "listitem", children: [
          /* @__PURE__ */ e("div", { class: "lb-row-main", children: [
            /* @__PURE__ */ e("div", { class: "lb-row-top", children: [
              /* @__PURE__ */ e("label", { style: { display: "inline-flex", alignItems: "center", gap: "6px", cursor: "pointer" }, children: [
                /* @__PURE__ */ e(
                  "input",
                  {
                    type: "checkbox",
                    checked: i.global.enabled,
                    disabled: !p || $,
                    onChange: (m) => void q((R) => ({
                      ...R,
                      global: { ...R.global, enabled: m.currentTarget.checked }
                    }))
                  }
                ),
                /* @__PURE__ */ e("span", { class: "lb-row-name", children: "标题与名字" })
              ] }),
              i.global.font.kind === "local" ? /* @__PURE__ */ e("span", { class: "lb-badge", children: [
                "状态：",
                He(t.layerEvidence.global)
              ] }) : null
            ] }),
            /* @__PURE__ */ e("span", { class: "lb-hint", children: "只改标题、角色名和聊天文字，不改按钮和图标。" })
          ] }),
          /* @__PURE__ */ e("div", { class: "lb-row-actions", children: /* @__PURE__ */ e(
            "select",
            {
              "aria-label": "标题与名字字体",
              class: "lb-select",
              value: je(i.global.font),
              disabled: !p || $,
              onChange: (m) => {
                const R = Ue(m.currentTarget.value, !1);
                q((D) => ({ ...D, global: { ...D.global, font: R } }));
              },
              children: Ie(!1, i.global.font)
            }
          ) })
        ] }),
        /* @__PURE__ */ e("div", { class: "lb-row", role: "listitem", children: [
          /* @__PURE__ */ e("div", { class: "lb-row-main", children: [
            /* @__PURE__ */ e("div", { class: "lb-row-top", children: [
              /* @__PURE__ */ e("label", { style: { display: "inline-flex", alignItems: "center", gap: "6px", cursor: "pointer" }, children: [
                /* @__PURE__ */ e(
                  "input",
                  {
                    type: "checkbox",
                    checked: i.body.enabled,
                    disabled: !p || $,
                    onChange: (m) => void q((R) => ({
                      ...R,
                      body: { ...R.body, enabled: m.currentTarget.checked }
                    }))
                  }
                ),
                /* @__PURE__ */ e("span", { class: "lb-row-name", children: "聊天正文" })
              ] }),
              i.body.font?.kind === "local" ? /* @__PURE__ */ e("span", { class: "lb-badge", children: [
                "状态：",
                He(t.layerEvidence.body)
              ] }) : null
            ] }),
            /* @__PURE__ */ e("span", { class: "lb-hint", children: "默认开启，字号和行高只在这里生效。" })
          ] }),
          /* @__PURE__ */ e("div", { class: "lb-row-actions", children: /* @__PURE__ */ e(
            "select",
            {
              "aria-label": "聊天正文字体绑定",
              class: "lb-select",
              value: je(i.body.font),
              disabled: !p || $,
              onChange: (m) => {
                const R = Ue(m.currentTarget.value, !0);
                q((D) => ({ ...D, body: { ...D.body, font: R } }));
              },
              children: Ie(!0, i.body.font)
            }
          ) })
        ] }),
        /* @__PURE__ */ e("div", { class: "lb-row", role: "listitem", children: [
          /* @__PURE__ */ e("div", { class: "lb-row-main", children: [
            /* @__PURE__ */ e("div", { class: "lb-row-top", children: [
              /* @__PURE__ */ e("label", { style: { display: "inline-flex", alignItems: "center", gap: "6px", cursor: "pointer" }, children: [
                /* @__PURE__ */ e(
                  "input",
                  {
                    type: "checkbox",
                    checked: i.dialogue.enabled,
                    disabled: !p || $,
                    onChange: (m) => void q((R) => ({
                      ...R,
                      dialogue: { ...R.dialogue, enabled: m.currentTarget.checked }
                    }))
                  }
                ),
                /* @__PURE__ */ e("span", { class: "lb-row-name", children: "对话（引号内文字）" })
              ] }),
              /* @__PURE__ */ e("label", { style: { display: "inline-flex", alignItems: "center", gap: "4px", fontSize: "12px" }, children: [
                /* @__PURE__ */ e(
                  "input",
                  {
                    type: "checkbox",
                    checked: i.dialogue.bold,
                    disabled: !p || $,
                    onChange: (m) => void q((R) => ({
                      ...R,
                      dialogue: { ...R.dialogue, bold: m.currentTarget.checked }
                    }))
                  }
                ),
                "加粗"
              ] }),
              i.dialogue.font.kind === "local" ? /* @__PURE__ */ e("span", { class: "lb-badge", children: [
                "状态：",
                He(t.layerEvidence.dialogue)
              ] }) : null
            ] }),
            /* @__PURE__ */ e("span", { class: "lb-hint", children: "支持 “” ‘’ 「」 『』 «»；特别长的段落会自动跳过。" })
          ] }),
          /* @__PURE__ */ e("div", { class: "lb-row-actions", children: /* @__PURE__ */ e(
            "select",
            {
              "aria-label": "对话引号字体",
              class: "lb-select",
              value: je(i.dialogue.font),
              disabled: !p || $,
              onChange: (m) => {
                const R = Ue(m.currentTarget.value, !1);
                q((D) => ({ ...D, dialogue: { ...D.dialogue, font: R } }));
              },
              children: Ie(!1, i.dialogue.font)
            }
          ) })
        ] }),
        /* @__PURE__ */ e("div", { class: "lb-row", role: "listitem", style: { flexDirection: "column", alignItems: "stretch" }, children: [
          /* @__PURE__ */ e("div", { class: "lb-row-top", children: [
            /* @__PURE__ */ e("label", { style: { display: "inline-flex", alignItems: "center", gap: "6px", cursor: "pointer" }, children: [
              /* @__PURE__ */ e(
                "input",
                {
                  type: "checkbox",
                  checked: i.unicode.enabled,
                  disabled: !p || $,
                  onChange: (m) => void q((R) => ({
                    ...R,
                    unicode: { ...R.unicode, enabled: m.currentTarget.checked }
                  }))
                }
              ),
              /* @__PURE__ */ e("span", { class: "lb-row-name", children: "中英数字分开设置" })
            ] }),
            /* @__PURE__ */ e("span", { class: "lb-hint", children: "中文、英文和数字分别指定字体，不拆分段落。" })
          ] }),
          /* @__PURE__ */ e("div", { class: "lb-form-grid", style: { marginTop: "6px" }, children: [
            /* @__PURE__ */ e("div", { class: "lb-field", children: [
              /* @__PURE__ */ e("label", { class: "lb-label", for: "lb-u-cjk", children: [
                /* @__PURE__ */ e("span", { children: "中文" }),
                i.unicode.cjk.kind === "local" ? /* @__PURE__ */ e("span", { class: "lb-hint", children: He(t.layerEvidence.cjk) }) : null
              ] }),
              /* @__PURE__ */ e(
                "select",
                {
                  id: "lb-u-cjk",
                  class: "lb-select",
                  value: je(i.unicode.cjk),
                  disabled: !p || $,
                  onChange: (m) => {
                    const R = Ue(m.currentTarget.value, !1);
                    q((D) => ({ ...D, unicode: { ...D.unicode, cjk: R } }));
                  },
                  children: Ie(!1, i.unicode.cjk)
                }
              )
            ] }),
            /* @__PURE__ */ e("div", { class: "lb-field", children: [
              /* @__PURE__ */ e("label", { class: "lb-label", for: "lb-u-latin", children: [
                /* @__PURE__ */ e("span", { children: "英文" }),
                i.unicode.latin.kind === "local" ? /* @__PURE__ */ e("span", { class: "lb-hint", children: He(t.layerEvidence.latin) }) : null
              ] }),
              /* @__PURE__ */ e(
                "select",
                {
                  id: "lb-u-latin",
                  class: "lb-select",
                  value: je(i.unicode.latin),
                  disabled: !p || $,
                  onChange: (m) => {
                    const R = Ue(m.currentTarget.value, !1);
                    q((D) => ({ ...D, unicode: { ...D.unicode, latin: R } }));
                  },
                  children: Ie(!1, i.unicode.latin)
                }
              )
            ] }),
            /* @__PURE__ */ e("div", { class: "lb-field", children: [
              /* @__PURE__ */ e("label", { class: "lb-label", for: "lb-u-digits", children: [
                /* @__PURE__ */ e("span", { children: "数字与标点" }),
                i.unicode.digits.kind === "local" ? /* @__PURE__ */ e("span", { class: "lb-hint", children: He(t.layerEvidence.digits) }) : null
              ] }),
              /* @__PURE__ */ e(
                "select",
                {
                  id: "lb-u-digits",
                  class: "lb-select",
                  value: je(i.unicode.digits),
                  disabled: !p || $,
                  onChange: (m) => {
                    const R = Ue(m.currentTarget.value, !1);
                    q((D) => ({ ...D, unicode: { ...D.unicode, digits: R } }));
                  },
                  children: Ie(!1, i.unicode.digits)
                }
              )
            ] })
          ] })
        ] }),
        /* @__PURE__ */ e("div", { class: "lb-row", role: "listitem", style: { flexDirection: "column", alignItems: "stretch" }, children: [
          /* @__PURE__ */ e("div", { class: "lb-row-top", children: [
            /* @__PURE__ */ e("label", { style: { display: "inline-flex", alignItems: "center", gap: "6px", cursor: "pointer" }, children: [
              /* @__PURE__ */ e(
                "input",
                {
                  type: "checkbox",
                  checked: i.custom.enabled,
                  disabled: !p || $,
                  onChange: (m) => void q((R) => ({
                    ...R,
                    custom: {
                      ...R.custom,
                      enabled: m.currentTarget.checked,
                      open: de,
                      close: W
                    }
                  }))
                }
              ),
              /* @__PURE__ */ e("span", { class: "lb-row-name", children: "自定义符号（如【】或 *）" })
            ] }),
            i.custom.font.kind === "local" ? /* @__PURE__ */ e("span", { class: "lb-badge", children: [
              "状态：",
              He(t.layerEvidence.custom)
            ] }) : null
          ] }),
          /* @__PURE__ */ e("div", { class: "lb-toolbar", style: { marginTop: "6px" }, children: [
            /* @__PURE__ */ e(
              "input",
              {
                type: "text",
                class: "lb-input lb-num",
                "aria-label": "自定义起始符号",
                placeholder: "起始符（如 【）",
                maxLength: 16,
                style: { width: "110px", flex: "0 0 auto" },
                value: de,
                disabled: !p || $,
                onInput: (m) => I(m.currentTarget.value)
              }
            ),
            /* @__PURE__ */ e(
              "input",
              {
                type: "text",
                class: "lb-input lb-num",
                "aria-label": "自定义结束符号",
                placeholder: "结束符（如 】）",
                maxLength: 16,
                style: { width: "110px", flex: "0 0 auto" },
                value: W,
                disabled: !p || $,
                onInput: (m) => G(m.currentTarget.value)
              }
            ),
            /* @__PURE__ */ e(
              "select",
              {
                "aria-label": "自定义符号字体",
                class: "lb-select",
                style: { flex: "1 1 140px" },
                value: je(i.custom.font),
                disabled: !p || $,
                onChange: (m) => {
                  const R = Ue(m.currentTarget.value, !1);
                  q((D) => ({
                    ...D,
                    custom: { ...D.custom, font: R, open: de, close: W }
                  }));
                },
                children: Ie(!1, i.custom.font)
              }
            ),
            /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                class: "lb-btn",
                disabled: !p || $,
                onClick: () => void q((m) => ({
                  ...m,
                  custom: { ...m.custom, open: de, close: W }
                })),
                children: "应用符号"
              }
            )
          ] }),
          /* @__PURE__ */ e("span", { class: "lb-hint", children: "前后各填 1–16 个标点或符号，不能用 < > \\。" })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e("section", { class: "lb-card", "aria-label": "沉浸阅读模式与预设", children: [
      /* @__PURE__ */ e("div", { class: "lb-card-head", children: [
        /* @__PURE__ */ e("div", { children: [
          /* @__PURE__ */ e("h2", { class: "lb-card-title", children: "沉浸阅读（按账户保存）" }),
          /* @__PURE__ */ e("p", { class: "lb-card-desc", children: "只调整间距和排布，不删除任何内容，也不改酒馆原本配色；关闭上方总开关即恢复原样。" })
        ] }),
        /* @__PURE__ */ e("span", { class: "lb-badge", "data-tone": o.preset !== "default" ? "accent" : void 0, children: [
          "基准预设：",
          rn(o.preset)
        ] })
      ] }),
      b ? null : /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "warn", role: "status", children: "当前配置处于只读或冲突保护状态，沉浸阅读编辑已禁用（页面排布与配置均保持原样）。" }),
      O ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "danger", role: "alert", children: O }) : null,
      /* @__PURE__ */ e("div", { class: "lb-toolbar", role: "group", "aria-label": "沉浸阅读预设", children: Kl.map((m) => /* @__PURE__ */ e(
        "button",
        {
          type: "button",
          class: "lb-btn",
          "data-variant": o.preset === m.id ? "primary" : void 0,
          "aria-pressed": o.preset === m.id,
          title: m.desc,
          disabled: !p,
          onClick: () => ne(m.id),
          children: rn(m.id)
        },
        m.id
      )) }),
      /* @__PURE__ */ e("div", { class: "lb-form-grid", children: [
        /* @__PURE__ */ e("div", { class: "lb-field", children: [
          /* @__PURE__ */ e("label", { class: "lb-label", for: "lb-reading-gap", children: [
            /* @__PURE__ */ e("span", { children: "段落间距 (em)" }),
            /* @__PURE__ */ e("span", { class: "lb-hint lb-num", children: "0.4–2.0，留空跟随酒馆" })
          ] }),
          /* @__PURE__ */ e(
            "input",
            {
              id: "lb-reading-gap",
              type: "number",
              inputMode: "decimal",
              min: 0.4,
              max: 2,
              step: "0.05",
              class: "lb-input lb-num",
              placeholder: "跟随酒馆",
              value: g,
              disabled: !p,
              onInput: (m) => N(m.currentTarget.value),
              onBlur: () => De(g),
              onKeyDown: (m) => {
                m.key === "Enter" && De(g);
              }
            }
          )
        ] }),
        /* @__PURE__ */ e("div", { class: "lb-field", children: [
          /* @__PURE__ */ e("label", { class: "lb-label", for: "lb-reading-width", children: [
            /* @__PURE__ */ e("span", { children: "最大阅读宽 (px)" }),
            /* @__PURE__ */ e("span", { class: "lb-hint lb-num", children: "560–960，留空跟随酒馆" })
          ] }),
          /* @__PURE__ */ e(
            "input",
            {
              id: "lb-reading-width",
              type: "number",
              inputMode: "numeric",
              min: 560,
              max: 960,
              step: "10",
              class: "lb-input lb-num",
              placeholder: "跟随酒馆",
              value: U,
              disabled: !p,
              onInput: (m) => ye(m.currentTarget.value),
              onBlur: () => Me(U),
              onKeyDown: (m) => {
                m.key === "Enter" && Me(U);
              }
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ e("div", { class: "lb-toolbar", children: [
        /* @__PURE__ */ e("label", { style: { display: "inline-flex", alignItems: "center", gap: "6px", cursor: "pointer" }, children: [
          /* @__PURE__ */ e(
            "input",
            {
              type: "checkbox",
              checked: o.indent,
              disabled: !p,
              onChange: (m) => le({ indent: m.currentTarget.checked })
            }
          ),
          /* @__PURE__ */ e("span", { children: "首行缩进 2em" })
        ] }),
        /* @__PURE__ */ e("label", { style: { display: "inline-flex", alignItems: "center", gap: "6px", cursor: "pointer" }, children: [
          /* @__PURE__ */ e(
            "input",
            {
              type: "checkbox",
              checked: o.compactAvatar,
              disabled: !p,
              onChange: (m) => le({ compactAvatar: m.currentTarget.checked })
            }
          ),
          /* @__PURE__ */ e("span", { children: "紧凑头像" })
        ] }),
        /* @__PURE__ */ e("label", { style: { display: "inline-flex", alignItems: "center", gap: "6px", cursor: "pointer" }, children: [
          /* @__PURE__ */ e(
            "input",
            {
              type: "checkbox",
              checked: o.hideTimestamp,
              disabled: !p,
              onChange: (m) => le({ hideTimestamp: m.currentTarget.checked })
            }
          ),
          /* @__PURE__ */ e("span", { children: "隐藏非必要时间戳" })
        ] }),
        /* @__PURE__ */ e("label", { style: { display: "inline-flex", alignItems: "center", gap: "6px", cursor: "pointer" }, children: [
          /* @__PURE__ */ e(
            "input",
            {
              type: "checkbox",
              checked: o.softBorder,
              disabled: !p,
              onChange: (m) => le({ softBorder: m.currentTarget.checked })
            }
          ),
          /* @__PURE__ */ e("span", { children: "弱化消息边框" })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e("section", { id: "lb-font-library", class: "lb-card", "aria-label": "我的字体库", children: [
      /* @__PURE__ */ e("div", { class: "lb-card-head", children: [
        /* @__PURE__ */ e("div", { children: [
          /* @__PURE__ */ e("h2", { class: "lb-card-title", children: "我的字体（只存当前账户）" }),
          /* @__PURE__ */ e("p", { class: "lb-card-desc", children: [
            "支持 ",
            se.fontAllowedExtensions.join(" / "),
            "，单个不超过 30 MiB，关闭总开关后立刻释放占用。"
          ] })
        ] }),
        /* @__PURE__ */ e("div", { children: [
          /* @__PURE__ */ e(
            "input",
            {
              ref: h,
              type: "file",
              accept: se.fontAllowedExtensions.join(","),
              class: "lb-sr-only",
              tabIndex: -1,
              onChange: (m) => void Re(m)
            }
          ),
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              class: "lb-btn",
              "data-variant": "primary",
              disabled: !we || t.txStatus.status === "uploading" || t.txStatus.status === "deleting",
              onClick: () => h.current?.click(),
              children: t.txStatus.status === "uploading" ? "上传中…" : "上传字体"
            }
          )
        ] })
      ] }),
      we ? null : /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "warn", children: ol(t.account) }),
      z ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "danger", role: "alert", children: [
        /* @__PURE__ */ e("span", { class: "lb-banner-title", children: "字体操作未受理" }),
        /* @__PURE__ */ e("span", { children: z })
      ] }) : t.txStatus.status === "failed" ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "danger", role: "alert", children: [
        /* @__PURE__ */ e("span", { class: "lb-banner-title", children: t.txStatus.action === "upload" ? "上传字体失败" : "删除字体失败" }),
        /* @__PURE__ */ e("span", { children: V(t.txStatus.error) })
      ] }) : t.txStatus.status === "succeeded" ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "success", children: t.txStatus.action === "upload" ? "字体已上传，打开上方总开关后即可在下拉菜单中选用。" : "已从我的字体库删除该字体。" }) : null,
      t.fonts.length === 0 ? /* @__PURE__ */ e("div", { class: "lb-empty", children: "当前账户尚未上传字体文件。" }) : /* @__PURE__ */ e("div", { class: "lb-list", role: "list", children: t.fonts.map((m) => {
        const R = ql(i, m.id);
        return /* @__PURE__ */ e("div", { class: "lb-row", role: "listitem", children: [
          /* @__PURE__ */ e("div", { class: "lb-row-main", children: /* @__PURE__ */ e("div", { class: "lb-row-top", children: [
            /* @__PURE__ */ e("span", { class: "lb-row-name", children: m.displayName }),
            /* @__PURE__ */ e("span", { class: "lb-badge", children: m.format.toUpperCase() }),
            /* @__PURE__ */ e("span", { class: "lb-badge lb-num", children: Se(m.sizeBytes) }),
            t.appliedFontId === m.id && t.userEnabled ? /* @__PURE__ */ e("span", { class: "lb-badge", "data-tone": "success", children: "当前生效" }) : null,
            R ? /* @__PURE__ */ e("span", { class: "lb-badge", "data-tone": "accent", children: "分区已选用" }) : null
          ] }) }),
          /* @__PURE__ */ e("div", { class: "lb-row-actions", children: /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              class: "lb-btn",
              "data-variant": "danger",
              disabled: !we || t.txStatus.status === "deleting",
              onClick: () => c(m, R),
              children: "删除"
            }
          ) })
        ] }, m.id);
      }) })
    ] })
  ] });
}
function qt(n) {
  const t = (l) => String(l).padStart(2, "0");
  return `${t(n.getHours())}:${t(n.getMinutes())}:${t(n.getSeconds())}`;
}
function Ul(n) {
  const t = new Date(n), l = (r) => String(r).padStart(2, "0");
  return `${t.getFullYear()}-${l(t.getMonth() + 1)}-${l(t.getDate())} ${qt(t)}`;
}
function At(n) {
  switch (n) {
    case "idle":
      return "未扫描";
    case "scanning":
      return "扫描中…";
    case "ready":
      return "就绪";
    case "blocked":
      return "受限";
    case "timeout":
      return "超时熔断";
    case "error":
      return "扫描失败";
  }
}
function Vl(n) {
  return n === "overwrite" ? "覆盖前备份" : n === "import" ? "导入备份" : "清理备份";
}
function Gl(n) {
  const l = [`${{
    recycle: "移入回收站",
    restore: "从回收站还原",
    purge: "永久删除回收站记录",
    clear_bucket: "清理缓存桶",
    export: "准备导出",
    import: "导入回收站"
  }[n.kind]}：完成 ${n.completed}/${n.requested}`];
  return n.backedUp > 0 && l.push(`已校验备份 ${n.backedUp} 条`), n.skipped && l.push("冲突项已跳过"), n.failed && l.push(`失败原因：${Mn(n.failed)}`), l.join(" · ");
}
function Wl(n) {
  const { state: t, getActions: l, exportPayload: r, onClearExportPayload: u } = n, [s, c] = K("localStorage"), [i, o] = K(t.searchQuery), [b, p] = K([]), [h, d] = K([]), [v, a] = K(!1), [x, y] = K(""), [P, T] = K(!1), [E, _] = K(
    null
  ), H = M(null), F = M(!1), J = M(!1), k = M(l), A = M(t.searchQuery), B = M(t.scanGeneration), $ = M(u), w = M(!0);
  k.current = l, $.current = u, X(() => (w.current = !0, () => {
    w.current = !1, y(""), $.current();
  }), []), X(() => {
    B.current !== t.scanGeneration && (B.current = t.scanGeneration, p([]));
  }, [t.scanGeneration]), X(() => {
    const g = new Set(t.vault.map((N) => N.id));
    d((N) => N.filter((U) => g.has(U)));
  }, [t.vault]), X(() => {
    A.current !== t.searchQuery && (A.current = t.searchQuery, F.current || o(t.searchQuery));
  }, [t.searchQuery]);
  const O = Kt((g) => {
    if (H.current?.(), H.current = null, !g) return;
    const N = () => {
      F.current = !0;
    }, U = () => {
      F.current = !1;
      const ye = g.value;
      o(ye), k.current()?.setStorageSearchQuery(ye);
    };
    g.addEventListener("compositionstart", N), g.addEventListener("compositionend", U), H.current = () => {
      g.removeEventListener("compositionstart", N), g.removeEventListener("compositionend", U);
    };
  }, []);
  X(() => {
    !J.current && t.scanStatus === "idle" && (J.current = !0, k.current()?.rescanStorageCheckup());
  }, [t.scanStatus]);
  const S = async (g) => {
    const N = k.current();
    if (!N) return;
    _(null);
    const U = await N.inspectDomain(g);
    w.current && (U.ok || _({ tone: "warn", text: V(U.error) }));
  }, z = (g) => {
    c(g), _(null), g === "databases" && t.phases.databases === "idle" && S("databases"), g === "buckets" && t.phases.buckets === "idle" && S("buckets"), g === "vault" && t.phases.vault === "idle" && S("vault");
  }, Z = (g) => {
    p((N) => N.includes(g) ? N.filter((U) => U !== g) : [...N, g]);
  }, oe = (g) => {
    d((N) => N.includes(g) ? N.filter((U) => U !== g) : [...N, g]);
  }, Q = async (g) => {
    const N = k.current();
    if (!N) return;
    _(null);
    const U = await N.previewCleanup(g);
    w.current && (U.ok ? g.kind === "import" && (y(""), a(!1)) : _({ tone: "danger", text: V(U.error) }));
  }, pe = () => {
    if (r)
      try {
        const g = new Blob([r.json], { type: r.mime }), N = URL.createObjectURL(g), U = document.createElement("a");
        U.href = N, U.download = r.fileName, U.rel = "noopener", U.style.display = "none", document.body.appendChild(U), U.click(), U.remove(), URL.revokeObjectURL(N), _({ tone: "info", text: `已发起文件下载（${r.fileName}），请在浏览器下载记录确认。` });
      } catch {
        _({ tone: "warn", text: "浏览器拦截了下载，请改用「系统分享」「复制 JSON」或「纯文本预览」。" });
      }
  }, Te = async () => {
    if (!r) return;
    const g = typeof navigator < "u" ? navigator : null;
    if (!g || typeof g.share != "function") {
      _({ tone: "warn", text: "当前浏览器不支持系统分享，请改用文件下载或复制 JSON。" });
      return;
    }
    try {
      const N = new File([r.json], r.fileName, { type: r.mime });
      typeof g.canShare == "function" && g.canShare({ files: [N] }) ? await g.share({ files: [N], title: r.fileName }) : await g.share({ title: r.fileName, text: r.json }), w.current && _({ tone: "info", text: "系统分享面板已完成交接，请核对目标应用是否已保存文件。" });
    } catch (N) {
      if (!w.current) return;
      const U = N instanceof Error && N.name === "AbortError";
      _({
        tone: "warn",
        text: U ? "已取消系统分享（未保存至站外）。" : "系统分享失败，请改用文件下载或复制 JSON。"
      });
    }
  }, de = async () => {
    if (r)
      try {
        await navigator.clipboard.writeText(r.json), w.current && _({ tone: "info", text: "已复制备份 JSON 到剪贴板，请自行粘贴保存至备忘录或文件。" });
      } catch {
        w.current && _({ tone: "warn", text: "剪贴板写入受限，请点「展开纯文本」手动全选复制。" });
      }
  }, I = t.filteredItems.filter((g) => !g.protected).map((g) => g.key), W = new Set(b), G = new Set(h);
  return /* @__PURE__ */ e(ce, { children: [
    /* @__PURE__ */ e("section", { class: "lb-card", "aria-label": "站点存储体检与安全大扫除", children: [
      /* @__PURE__ */ e("div", { class: "lb-card-head", children: [
        /* @__PURE__ */ e("div", { children: [
          /* @__PURE__ */ e("h2", { class: "lb-card-title", children: "存储体检与安全大扫除" }),
          /* @__PURE__ */ e("p", { class: "lb-card-desc", children: "扫描只读、清理经二次确认与 SafeVault 往返校验；分类仅为启发式参考，不作垃圾证明。" })
        ] }),
        /* @__PURE__ */ e("div", { class: "lb-row-actions", children: [
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              class: "lb-btn",
              disabled: t.scanStatus === "scanning",
              onClick: () => void k.current()?.rescanStorageCheckup(),
              children: t.scanStatus === "scanning" ? "扫描中…" : "重新扫描"
            }
          ),
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              class: "lb-btn",
              disabled: t.phases.dom === "scanning",
              onClick: () => void S("dom"),
              children: t.phases.dom === "scanning" ? "统计中…" : "页面 DOM 统计"
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ e("div", { class: "lb-metrics", children: [
        /* @__PURE__ */ e("div", { class: "lb-metric", children: [
          /* @__PURE__ */ e("span", { class: "lb-metric-label", children: "LocalStorage（键数与文本估值）" }),
          t.localStorageMetric.status === "ready" ? /* @__PURE__ */ e(ce, { children: [
            /* @__PURE__ */ e("span", { class: "lb-metric-val lb-num", children: [
              "约 ",
              Se(t.localStorageMetric.approxTextBytes)
            ] }),
            /* @__PURE__ */ e("span", { class: "lb-metric-sub lb-num", children: [
              "共 ",
              t.localStorageMetric.keyCount,
              " 个键"
            ] })
          ] }) : /* @__PURE__ */ e(ce, { children: [
            /* @__PURE__ */ e("span", { class: "lb-metric-val", style: { color: "var(--lb-danger)" }, children: "读取受限" }),
            /* @__PURE__ */ e("span", { class: "lb-metric-sub", children: V(t.localStorageMetric.error) })
          ] })
        ] }),
        /* @__PURE__ */ e("div", { class: "lb-metric", children: [
          /* @__PURE__ */ e("span", { class: "lb-metric-label", children: "站点总存储估算（浏览器 StorageManager）" }),
          t.siteEstimateMetric.status === "ready" ? /* @__PURE__ */ e(ce, { children: [
            /* @__PURE__ */ e("span", { class: "lb-metric-val lb-num", children: Se(t.siteEstimateMetric.usageBytes) }),
            /* @__PURE__ */ e("span", { class: "lb-metric-sub lb-num", children: t.siteEstimateMetric.quotaBytes !== null ? `配额估算 ${Se(t.siteEstimateMetric.quotaBytes)}` : "浏览器未提供总配额" })
          ] }) : /* @__PURE__ */ e(ce, { children: [
            /* @__PURE__ */ e("span", { class: "lb-metric-val", children: "不可用" }),
            /* @__PURE__ */ e("span", { class: "lb-metric-sub", children: t.siteEstimateMetric.error ? V(t.siteEstimateMetric.error) : "当前环境未开放接口" })
          ] })
        ] }),
        t.dom ? /* @__PURE__ */ e("div", { class: "lb-metric", children: [
          /* @__PURE__ */ e("span", { class: "lb-metric-label", children: "页面 DOM 统计（非内存计量）" }),
          /* @__PURE__ */ e("span", { class: "lb-metric-val lb-num", children: [
            "楼层 ",
            t.dom.chatRows ?? "—",
            " · 遮罩 ",
            t.dom.covered ?? "—"
          ] }),
          /* @__PURE__ */ e("span", { class: "lb-metric-sub lb-num", children: [
            "图片 ",
            t.dom.images,
            " · iframe ",
            t.dom.frames
          ] })
        ] }) : null
      ] }),
      /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "info", children: /* @__PURE__ */ e("span", { children: [
        t.origin ? `当前站点：${t.origin} · ` : "",
        t.scannedAtMs !== null ? t.scanStatus === "error" || t.lastError !== null ? `上次成功扫描：${qt(new Date(t.scannedAtMs))} · ` : `快照时间：${qt(new Date(t.scannedAtMs))}（点「重新扫描」更新） · ` : "",
        t.scopeNote
      ] }) }),
      /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "warn", role: "note", children: [
        /* @__PURE__ */ e("span", { class: "lb-banner-title", children: "安全回收站（SafeVault）边界提示" }),
        /* @__PURE__ */ e("span", { children: "回收站位于同站 IndexedDB。清空浏览器站点数据会连同保险箱一起删除，重要数据请导出并妥善保管。" })
      ] }),
      t.lastError ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "danger", children: V(t.lastError) }) : null,
      t.lastReceipt ? /* @__PURE__ */ e(
        "div",
        {
          class: "lb-banner",
          "data-tone": t.lastReceipt.failed ? "warn" : "success",
          role: "status",
          children: [
            /* @__PURE__ */ e("span", { class: "lb-banner-title", children: "最近一次操作回执" }),
            /* @__PURE__ */ e("span", { children: [
              Gl(t.lastReceipt),
              "（请按需手动刷新受影响域以核对最新状态）。"
            ] })
          ]
        }
      ) : null,
      E ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": E.tone, role: "status", children: E.text }) : null
    ] }),
    r ? /* @__PURE__ */ e("section", { class: "lb-card", "aria-label": "站外备份导出通道", children: [
      /* @__PURE__ */ e("div", { class: "lb-card-head", children: [
        /* @__PURE__ */ e("div", { children: [
          /* @__PURE__ */ e("h2", { class: "lb-card-title", children: [
            "导出载荷已就绪（",
            r.fileName,
            "）"
          ] }),
          /* @__PURE__ */ e("p", { class: "lb-card-desc", children: "载荷仅暂存于当前视图内存，尚未保存到站外；请通过下方任一方式另存，用完点击「释放载荷」。" })
        ] }),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            class: "lb-btn",
            onClick: () => {
              T(!1), u();
            },
            children: "释放导出载荷"
          }
        )
      ] }),
      /* @__PURE__ */ e("div", { class: "lb-toolbar", children: [
        /* @__PURE__ */ e("button", { type: "button", class: "lb-btn", "data-variant": "primary", onClick: pe, children: "下载备份文件" }),
        /* @__PURE__ */ e("button", { type: "button", class: "lb-btn", onClick: () => void Te(), children: "系统分享" }),
        /* @__PURE__ */ e("button", { type: "button", class: "lb-btn", onClick: () => void de(), children: "复制 JSON" }),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            class: "lb-btn",
            onClick: () => T((g) => !g),
            children: P ? "收起纯文本" : "展开纯文本预览"
          }
        )
      ] }),
      P ? /* @__PURE__ */ e(
        "textarea",
        {
          readOnly: !0,
          class: "lb-input",
          style: { minHeight: "140px", padding: "10px", fontFamily: "ui-monospace, monospace", fontSize: "12px" },
          "aria-label": "导出备份纯文本预览",
          value: r.json
        }
      ) : null
    ] }) : null,
    /* @__PURE__ */ e("section", { class: "lb-card", "aria-label": "四域存储视图", children: [
      /* @__PURE__ */ e("div", { class: "lb-seg", role: "tablist", "aria-label": "存储域切换", children: [
        { id: "localStorage", label: "LocalStorage" },
        { id: "databases", label: "IndexedDB" },
        { id: "buckets", label: "CacheStorage" },
        { id: "vault", label: `回收站 (${t.vault.length})` }
      ].map((g) => /* @__PURE__ */ e(
        "button",
        {
          type: "button",
          role: "tab",
          "aria-selected": s === g.id,
          "aria-pressed": s === g.id,
          class: "lb-seg-btn",
          onClick: () => z(g.id),
          children: g.label
        },
        g.id
      )) }),
      s === "localStorage" ? /* @__PURE__ */ e(ce, { children: [
        /* @__PURE__ */ e("div", { class: "lb-field", children: [
          /* @__PURE__ */ e("label", { class: "lb-label", for: "lb-storage-search", children: [
            /* @__PURE__ */ e("span", { children: "按键名筛选 LocalStorage（勾选非保护项可备份后移入回收站）" }),
            t.totalItemsCount !== null ? /* @__PURE__ */ e("span", { class: "lb-badge lb-num", children: [
              "显示 ",
              t.filteredItems.length,
              " / ",
              t.totalItemsCount
            ] }) : null
          ] }),
          /* @__PURE__ */ e("div", { class: "lb-toolbar", children: /* @__PURE__ */ e(
            "input",
            {
              ref: O,
              id: "lb-storage-search",
              type: "search",
              class: "lb-input",
              placeholder: "输入键名片段筛选…",
              value: i,
              onInput: (g) => {
                const N = g.currentTarget.value;
                o(N), !F.current && !g.isComposing && k.current()?.setStorageSearchQuery(N);
              }
            }
          ) })
        ] }),
        I.length > 0 ? /* @__PURE__ */ e("div", { class: "lb-toolbar", children: [
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              class: "lb-btn",
              onClick: () => p(I.slice(0, 1e3)),
              children: [
                "全选当前可删项（",
                I.length,
                "）"
              ]
            }
          ),
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              class: "lb-btn",
              disabled: b.length === 0,
              onClick: () => p([]),
              children: "清空勾选"
            }
          ),
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              class: "lb-btn",
              "data-variant": "danger",
              disabled: b.length === 0 || t.busy || t.scanStatus !== "ready",
              onClick: () => void Q({
                kind: "recycle",
                keys: b,
                scanGeneration: t.scanGeneration
              }),
              children: [
                "备份并移入回收站（已选 ",
                b.length,
                "）"
              ]
            }
          )
        ] }) : null,
        t.scanStatus === "scanning" ? /* @__PURE__ */ e("div", { class: "lb-empty", children: "正在读取站点键名快照…" }) : t.filteredItems.length === 0 ? /* @__PURE__ */ e("div", { class: "lb-empty", children: t.localStorageMetric.status !== "ready" ? "当前无法读取 LocalStorage。" : "没有匹配的键名记录。" }) : /* @__PURE__ */ e("div", { class: "lb-list", role: "list", children: t.filteredItems.map((g) => /* @__PURE__ */ e("div", { class: "lb-row", role: "listitem", children: [
          /* @__PURE__ */ e("div", { class: "lb-row-main", children: /* @__PURE__ */ e("div", { class: "lb-row-top", children: [
            g.protected ? /* @__PURE__ */ e("span", { class: "lb-badge", "data-tone": "warn", children: "受保护" }) : /* @__PURE__ */ e(
              "input",
              {
                type: "checkbox",
                "aria-label": `选择键 ${g.key}`,
                checked: W.has(g.key),
                onChange: () => Z(g.key)
              }
            ),
            /* @__PURE__ */ e("span", { class: "lb-row-key", children: g.key })
          ] }) }),
          /* @__PURE__ */ e("div", { class: "lb-row-actions", children: [
            /* @__PURE__ */ e("span", { class: "lb-badge", children: cl(g.suspectedCategory) }),
            /* @__PURE__ */ e("span", { class: "lb-badge lb-num", "data-tone": "accent", children: [
              "约 ",
              Se(g.approxTextBytes)
            ] })
          ] })
        ] }, g.key)) })
      ] }) : null,
      s === "databases" ? /* @__PURE__ */ e(ce, { children: [
        /* @__PURE__ */ e("div", { class: "lb-toolbar", children: [
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              class: "lb-btn",
              disabled: t.phases.databases === "scanning",
              onClick: () => void S("databases"),
              children: t.phases.databases === "scanning" ? "扫描中…" : "扫描 IndexedDB（3 秒超时保护）"
            }
          ),
          /* @__PURE__ */ e("span", { class: "lb-badge", children: [
            "状态：",
            At(t.phases.databases)
          ] })
        ] }),
        /* @__PURE__ */ e("p", { class: "lb-hint", style: { margin: 0 }, children: "IndexedDB 仅做只读抽样估算（每表最多前 8 条外推），轻舟字体库与 SafeVault 保险箱受保护不抽样，不提供删库操作。" }),
        t.databases.length === 0 ? /* @__PURE__ */ e("div", { class: "lb-empty", children: t.phases.databases === "idle" ? "点击上方按钮开始抽样扫描。" : "未列出可读 IndexedDB 数据库。" }) : /* @__PURE__ */ e("div", { class: "lb-list", role: "list", children: t.databases.map((g) => /* @__PURE__ */ e("div", { class: "lb-row", role: "listitem", children: [
          /* @__PURE__ */ e("div", { class: "lb-row-main", children: [
            /* @__PURE__ */ e("span", { class: "lb-row-key", children: g.name }),
            /* @__PURE__ */ e("span", { class: "lb-hint", children: g.method === "protected" ? "受轻舟保护（未抽样，不可删除）" : g.method === "unavailable" ? "当前浏览器不可读取（非 0 字节）" : `抽样估算（样本 ${g.sampleCount} 条外推）` })
          ] }),
          /* @__PURE__ */ e("div", { class: "lb-row-actions", children: g.method === "sample" && g.approximateBytes !== null ? /* @__PURE__ */ e("span", { class: "lb-badge lb-num", "data-tone": "accent", children: [
            "抽样约 ",
            Se(g.approximateBytes)
          ] }) : /* @__PURE__ */ e("span", { class: "lb-badge", "data-tone": g.protected ? "warn" : "default", children: g.protected ? "受保护" : "不可读" }) })
        ] }, g.name)) })
      ] }) : null,
      s === "buckets" ? /* @__PURE__ */ e(ce, { children: [
        /* @__PURE__ */ e("div", { class: "lb-toolbar", children: [
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              class: "lb-btn",
              disabled: t.phases.buckets === "scanning",
              onClick: () => void S("buckets"),
              children: t.phases.buckets === "scanning" ? "列出中…" : "列出 CacheStorage 缓存桶"
            }
          ),
          /* @__PURE__ */ e("span", { class: "lb-badge", children: [
            "状态：",
            At(t.phases.buckets)
          ] })
        ] }),
        /* @__PURE__ */ e("p", { class: "lb-hint", style: { margin: 0 }, children: "缓存桶清理不进入回收站且不可逆；仅测量完成且未知项（opaque/超大/不可读）为 0 的桶允许发起清理预览。" }),
        t.buckets.length === 0 ? /* @__PURE__ */ e("div", { class: "lb-empty", children: t.phases.buckets === "idle" ? "点击上方按钮列出缓存桶。" : "当前站点没有 CacheStorage 缓存桶。" }) : /* @__PURE__ */ e("div", { class: "lb-list", role: "list", children: t.buckets.map((g) => /* @__PURE__ */ e("div", { class: "lb-row", role: "listitem", children: [
          /* @__PURE__ */ e("div", { class: "lb-row-main", children: [
            /* @__PURE__ */ e("span", { class: "lb-row-key", children: g.name }),
            /* @__PURE__ */ e("span", { class: "lb-hint lb-num", children: [
              "状态：",
              At(g.phase),
              g.entries !== null ? ` · 条目 ${g.entries}` : "",
              g.knownBytes !== null ? ` · 已知约 ${Se(g.knownBytes)}` : "",
              g.unknownCount > 0 ? ` · 未知/不可读 ${g.unknownCount} 项` : ""
            ] })
          ] }),
          /* @__PURE__ */ e("div", { class: "lb-row-actions", children: [
            /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                class: "lb-btn",
                disabled: g.phase === "scanning" || t.busy,
                onClick: () => void k.current()?.measureBucket(g.name),
                children: g.phase === "scanning" ? "测量中…" : "测量体积"
              }
            ),
            /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                class: "lb-btn",
                "data-variant": "danger",
                disabled: t.busy || g.phase !== "ready" || g.unknownCount > 0,
                onClick: () => void Q({ kind: "clear_bucket", name: g.name }),
                children: "清理该桶（不可逆）"
              }
            )
          ] })
        ] }, g.name)) })
      ] }) : null,
      s === "vault" ? /* @__PURE__ */ e(ce, { children: [
        /* @__PURE__ */ e("div", { class: "lb-toolbar", children: [
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              class: "lb-btn",
              disabled: t.phases.vault === "scanning",
              onClick: () => void S("vault"),
              children: t.phases.vault === "scanning" ? "加载中…" : "刷新回收站"
            }
          ),
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              class: "lb-btn",
              disabled: t.busy || t.vault.length === 0,
              onClick: () => void Q({ kind: "export", ids: "all" }),
              children: "导出全部"
            }
          ),
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              class: "lb-btn",
              disabled: t.busy || h.length === 0,
              onClick: () => void Q({ kind: "export", ids: h }),
              children: [
                "导出已选（",
                h.length,
                "）"
              ]
            }
          ),
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              class: "lb-btn",
              disabled: t.busy,
              onClick: () => a((g) => !g),
              children: v ? "收起导入" : "导入备份 JSON"
            }
          ),
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              class: "lb-btn",
              "data-variant": "danger",
              disabled: t.busy || h.length === 0,
              onClick: () => void Q({ kind: "purge", ids: h }),
              children: [
                "永久删除已选（",
                h.length,
                "）"
              ]
            }
          )
        ] }),
        v ? /* @__PURE__ */ e("div", { class: "lb-field", children: [
          /* @__PURE__ */ e("label", { class: "lb-label", for: "lb-vault-import", children: /* @__PURE__ */ e("span", { children: "粘贴轻舟导出的备份 JSON（校验后仅写入回收站，不直接改写 LocalStorage）" }) }),
          /* @__PURE__ */ e(
            "textarea",
            {
              id: "lb-vault-import",
              class: "lb-input",
              style: { minHeight: "110px", padding: "10px", fontFamily: "ui-monospace, monospace", fontSize: "12px" },
              placeholder: "粘贴备份 JSON…",
              value: x,
              onInput: (g) => y(g.currentTarget.value)
            }
          ),
          /* @__PURE__ */ e("div", { class: "lb-toolbar", children: /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              class: "lb-btn",
              "data-variant": "primary",
              disabled: t.busy || x.trim().length === 0,
              onClick: () => void Q({ kind: "import", json: x }),
              children: "校验并预览导入"
            }
          ) })
        ] }) : null,
        t.vault.length === 0 ? /* @__PURE__ */ e("div", { class: "lb-empty", children: t.phases.vault === "scanning" ? "正在读取回收站…" : "回收站为空。" }) : /* @__PURE__ */ e("div", { class: "lb-list", role: "list", children: t.vault.map((g) => /* @__PURE__ */ e("div", { class: "lb-row", role: "listitem", children: [
          /* @__PURE__ */ e("div", { class: "lb-row-main", children: [
            /* @__PURE__ */ e("div", { class: "lb-row-top", children: [
              /* @__PURE__ */ e(
                "input",
                {
                  type: "checkbox",
                  "aria-label": `选择回收站记录 ${g.key}`,
                  checked: G.has(g.id),
                  onChange: () => oe(g.id)
                }
              ),
              /* @__PURE__ */ e("span", { class: "lb-row-key", children: g.key })
            ] }),
            /* @__PURE__ */ e("span", { class: "lb-hint lb-num", children: [
              Vl(g.source),
              " · ",
              Ul(g.deletedAtMs),
              " · 约",
              " ",
              Se(g.approxTextBytes)
            ] })
          ] }),
          /* @__PURE__ */ e("div", { class: "lb-row-actions", children: /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              class: "lb-btn",
              disabled: t.busy,
              onClick: () => void Q({ kind: "restore", id: g.id }),
              children: "还原"
            }
          ) })
        ] }, g.id)) })
      ] }) : null
    ] })
  ] });
}
const Ql = [
  "system",
  "worldInfo",
  "character",
  "history",
  "lastInput",
  "residual"
];
function xn(n) {
  const t = new Date(n), l = (r) => String(r).padStart(2, "0");
  return `${l(t.getHours())}:${l(t.getMinutes())}:${l(t.getSeconds())}`;
}
function Je(n) {
  return n === null || !Number.isFinite(n) ? "—" : n < 1e3 ? `${Math.round(n)} ms` : `${(n / 1e3).toFixed(2)} s`;
}
function wn(n, t) {
  return n === null || !Number.isFinite(n) ? "—" : `${n.toFixed(1)} ${t}`;
}
function Yl(n) {
  return n > 0 ? `+${n}` : String(n);
}
function Jl(n) {
  return n === "ended" ? { text: "已结束", tone: "success" } : n === "stopped" ? { text: "已停止", tone: "warn" } : { text: "已中断", tone: "danger" };
}
function Xl(n) {
  return n === "chat" ? "Chat 对话补全" : n === "text" ? "Text 文本补全" : "未知来源";
}
function Zl(n) {
  const { state: t, getActions: l } = n, r = M(l);
  r.current = l;
  const [u, s] = K(null), [c, i] = K(null), [o, b] = K(null), p = t.rounds.find((a) => a.id === u) ?? t.rounds[0] ?? null, h = () => {
    const a = r.current();
    if (!a) return;
    i(null);
    const x = a.setTelemetryEnabled(!t.enabled);
    x.ok || i(
      x.error.code === "unsupported" ? "当前酒馆未提供可观察的生成事件，记录保持关闭。" : V(x.error)
    );
  }, d = () => {
    const a = r.current();
    if (!a) return;
    b(null);
    const x = a.setTrafficEnabled(!t.trafficEnabled);
    x.ok || b(
      x.error.code === "ownership_conflict" || x.error.code === "unsupported" ? "暂时无法记录请求，你的请求照常发送。" : V(x.error)
    );
  }, v = () => {
    i(null), b(null), s(null), r.current()?.clearTelemetry();
  };
  return /* @__PURE__ */ e(ce, { children: [
    /* @__PURE__ */ e("section", { class: "lb-card", "aria-label": "生成速度与提示词组成", children: [
      /* @__PURE__ */ e("div", { class: "lb-switch-row", children: [
        /* @__PURE__ */ e("div", { children: [
          /* @__PURE__ */ e("h2", { class: "lb-card-title", children: "生成速度与提示词组成" }),
          /* @__PURE__ */ e("p", { class: "lb-card-desc", children: "只在旁边查看，不会额外发请求，也不保存聊天或提示词原文。默认关闭，关闭即清空本组记录。" })
        ] }),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            class: "lb-switch",
            role: "switch",
            "aria-label": "开启生成速度与提示词统计",
            "aria-checked": t.enabled,
            onClick: h,
            children: /* @__PURE__ */ e("span", { class: "lb-switch-track", children: /* @__PURE__ */ e("span", { class: "lb-switch-thumb" }) })
          }
        )
      ] }),
      /* @__PURE__ */ e("div", { class: "lb-toolbar", children: [
        /* @__PURE__ */ e("span", { class: "lb-badge lb-num", "data-tone": t.enabled ? "accent" : void 0, children: [
          "已记录 ",
          t.rounds.length,
          " / 20 轮"
        ] }),
        t.active ? /* @__PURE__ */ e("span", { class: "lb-badge lb-num", "data-tone": "warn", role: "status", children: [
          "生成中 #",
          t.active.id,
          " · 首字等待 ",
          Je(t.active.ttftMs)
        ] }) : null,
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            class: "lb-btn",
            disabled: t.rounds.length === 0 && t.traffic.length === 0 && !t.active,
            onClick: v,
            children: "清空记录"
          }
        )
      ] }),
      c ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "danger", role: "alert", children: c }) : null,
      p ? /* @__PURE__ */ e(ce, { children: [
        /* @__PURE__ */ e("div", { class: "lb-metrics", children: [
          /* @__PURE__ */ e("div", { class: "lb-metric", children: [
            /* @__PURE__ */ e("span", { class: "lb-metric-label", children: "首字等待时间" }),
            /* @__PURE__ */ e("span", { class: "lb-metric-val lb-num", children: Je(p.ttftMs) }),
            /* @__PURE__ */ e("span", { class: "lb-metric-sub lb-num", children: [
              "总耗时 ",
              Je(p.durationMs),
              " · #",
              p.id
            ] })
          ] }),
          /* @__PURE__ */ e("div", { class: "lb-metric", children: [
            /* @__PURE__ */ e("span", { class: "lb-metric-label", children: "生成速度（估算）" }),
            /* @__PURE__ */ e("span", { class: "lb-metric-val lb-num", children: wn(p.estimatedTokensPerSecond, "Token/秒（估算）") }),
            /* @__PURE__ */ e("span", { class: "lb-metric-sub lb-num", children: [
              wn(p.charsPerSecond, "字/秒"),
              " ·",
              " ",
              p.chars !== null ? `${p.chars} 字符` : "字符未知"
            ] })
          ] })
        ] }),
        /* @__PURE__ */ e("div", { class: "lb-card-head", style: { marginTop: "4px" }, children: [
          /* @__PURE__ */ e("div", { children: [
            /* @__PURE__ */ e("h3", { class: "lb-card-title", style: { fontSize: "13.5px" }, children: [
              "提示词组成估算与上轮变化（",
              Xl(p.source),
              "）"
            ] }),
            /* @__PURE__ */ e("p", { class: "lb-card-desc", children: "这是本地粗略估算，不代表实际计费或服务端真实分词结果。" })
          ] }),
          p.total ? /* @__PURE__ */ e("span", { class: "lb-badge lb-num", "data-tone": "accent", children: [
            "总计约 ",
            p.total.estimatedTokens,
            " Token（估算，",
            p.total.chars,
            " 字符）"
          ] }) : /* @__PURE__ */ e("span", { class: "lb-badge", children: "本次未收到提示词信息" })
        ] }),
        p.partial ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "warn", children: "只识别了一部分，系统提示里可能混有角色卡和世界书内容。" }) : null,
        p.buckets ? /* @__PURE__ */ e("div", { class: "lb-list", role: "list", "aria-label": "提示词组成明细", children: Ql.map((a) => {
          const x = p.buckets[a], y = p.diff ? p.diff[a] : null;
          return /* @__PURE__ */ e("div", { class: "lb-row", role: "listitem", children: [
            /* @__PURE__ */ e("div", { class: "lb-row-main", children: /* @__PURE__ */ e("div", { class: "lb-row-top", children: [
              /* @__PURE__ */ e("span", { class: "lb-row-name", children: dl(a) }),
              a === "residual" ? /* @__PURE__ */ e("span", { class: "lb-badge", children: "总量减其余五项（可为负）" }) : null
            ] }) }),
            /* @__PURE__ */ e("div", { class: "lb-row-actions", children: [
              /* @__PURE__ */ e("span", { class: "lb-badge lb-num", children: [
                x.chars,
                " 字符 · 约 ",
                x.estimatedTokens,
                " Token（估算）"
              ] }),
              /* @__PURE__ */ e(
                "span",
                {
                  class: "lb-badge lb-num",
                  "data-tone": y === null ? void 0 : y.estimatedTokens > 0 ? "warn" : y.estimatedTokens < 0 ? "success" : void 0,
                  children: y ? `比上次 ${Yl(y.estimatedTokens)}` : "比上次 —"
                }
              )
            ] })
          ] }, a);
        }) }) : /* @__PURE__ */ e("div", { class: "lb-empty", children: "本轮未收到可拆分的提示词信息（比上次：—）。" }),
        t.rounds.length > 1 ? /* @__PURE__ */ e("div", { class: "lb-field", children: [
          /* @__PURE__ */ e("span", { class: "lb-label", children: "最近生成轮次（点击切换查看分桶）" }),
          /* @__PURE__ */ e("div", { class: "lb-list", role: "list", children: t.rounds.map((a) => {
            const x = Jl(a.status), y = p.id === a.id;
            return /* @__PURE__ */ e(
              "div",
              {
                class: "lb-row",
                role: "listitem",
                style: y ? { borderColor: "var(--lb-accent)" } : void 0,
                children: [
                  /* @__PURE__ */ e("div", { class: "lb-row-main", children: /* @__PURE__ */ e("div", { class: "lb-row-top", children: [
                    /* @__PURE__ */ e("span", { class: "lb-badge lb-num", "data-tone": y ? "accent" : void 0, children: [
                      "#",
                      a.id
                    ] }),
                    /* @__PURE__ */ e("span", { class: "lb-badge", "data-tone": x.tone, children: x.text }),
                    /* @__PURE__ */ e("span", { class: "lb-hint lb-num", children: xn(a.startedAtMs) }),
                    /* @__PURE__ */ e("span", { class: "lb-hint lb-num", children: [
                      "TTFT ",
                      Je(a.ttftMs),
                      " · 耗时 ",
                      Je(a.durationMs)
                    ] })
                  ] }) }),
                  /* @__PURE__ */ e("div", { class: "lb-row-actions", children: /* @__PURE__ */ e(
                    "button",
                    {
                      type: "button",
                      class: "lb-btn",
                      "aria-pressed": y,
                      onClick: () => s(a.id),
                      children: y ? "查看中" : "查看"
                    }
                  ) })
                ]
              },
              a.id
            );
          }) })
        ] }) : null
      ] }) : /* @__PURE__ */ e("div", { class: "lb-empty", children: t.enabled ? "遥测已开启，等待下一次生成事件（事件缺失时不推断服务端成功）。" : "生成遥测当前处于关闭状态，开启后将只读记录 TTFT、估算吞吐与 Prompt 分桶。" })
    ] }),
    /* @__PURE__ */ e("section", { class: "lb-card", "aria-label": "请求记录", children: [
      /* @__PURE__ */ e("div", { class: "lb-switch-row", children: [
        /* @__PURE__ */ e("div", { children: [
          /* @__PURE__ */ e("h2", { class: "lb-card-title", children: "请求记录（默认关闭）" }),
          /* @__PURE__ */ e("p", { class: "lb-card-desc", children: "关闭时完全不碰网络请求；开启后只记请求地址、耗时和大小（最多 50 条），不记内容和密钥，不承诺抓全或精确流量。" })
        ] }),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            class: "lb-switch",
            role: "switch",
            "aria-label": "开启请求记录",
            "aria-checked": t.trafficEnabled,
            onClick: d,
            children: /* @__PURE__ */ e("span", { class: "lb-switch-track", children: /* @__PURE__ */ e("span", { class: "lb-switch-thumb" }) })
          }
        )
      ] }),
      /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "info", children: [
        /* @__PURE__ */ e("span", { class: "lb-banner-title", children: "和其他插件一起用时" }),
        /* @__PURE__ */ e("span", { children: "如果其他插件也在记录请求，轻舟关闭时只停掉自己，不会影响它们；耗时只算到开始返回为止。" })
      ] }),
      o ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "warn", role: "alert", children: o }) : null,
      t.traffic.length === 0 ? /* @__PURE__ */ e("div", { class: "lb-empty", children: t.trafficEnabled ? "已开启请求记录，等待当前页面的请求完成。" : "请求记录已关闭，当前完全不介入网络请求。" }) : /* @__PURE__ */ e("div", { class: "lb-list", role: "list", "aria-label": "脱敏流量元数据列表", children: t.traffic.map((a) => /* @__PURE__ */ e("div", { class: "lb-row", role: "listitem", children: /* @__PURE__ */ e("div", { class: "lb-row-main", children: [
        /* @__PURE__ */ e("div", { class: "lb-row-top", children: [
          /* @__PURE__ */ e("span", { class: "lb-badge lb-num", "data-tone": "accent", children: a.method }),
          /* @__PURE__ */ e("span", { class: "lb-badge lb-num", "data-tone": a.ok ? "success" : "danger", children: a.status !== null ? a.status : "网络异常" }),
          a.isStream ? /* @__PURE__ */ e("span", { class: "lb-badge", "data-tone": "warn", children: "流式响应" }) : null,
          /* @__PURE__ */ e("span", { class: "lb-row-name lb-num", children: a.pathname })
        ] }),
        /* @__PURE__ */ e("div", { class: "lb-hint lb-num", children: [
          xn(a.startedAtMs),
          " · 耗时 ",
          Je(a.durationMs),
          " · 请求约",
          " ",
          a.reqBytesApprox !== null ? Se(a.reqBytesApprox) : "—",
          " · 响应约",
          " ",
          a.resBytesApprox !== null ? Se(a.resBytesApprox) : "—"
        ] })
      ] }) }, a.id)) })
    ] })
  ] });
}
const er = [
  "baibai",
  "cocktail",
  "cocktailPlus",
  "hide",
  "ny",
  "traffic"
];
function Bt(n) {
  if (n === null || !Number.isFinite(n)) return "—";
  const t = new Date(n), l = (r) => String(r).padStart(2, "0");
  return `${l(t.getHours())}:${l(t.getMinutes())}:${l(t.getSeconds())}`;
}
function lt(n, t) {
  return n.status === "unknown" || n.value === null ? "未知" : n.unit === "bytes" ? Se(n.value) : `${n.value} ${t}`;
}
function Fe(n) {
  return n.status === "unknown" || n.status === "stale" || n.status === "partial" ? "warn" : "accent";
}
function tr(n) {
  const {
    overview: t,
    profileStatus: l,
    coexistence: r,
    trials: u,
    telemetry: s,
    instanceGeneration: c,
    sessionKey: i,
    advancedOpen: o,
    advancedFocusSeq: b,
    onToggleAdvanced: p,
    onNavigateTab: h,
    getActions: d
  } = n, v = M(d), a = M(c), x = M(i), y = M(!0), P = M(null), T = M(null), E = M(0);
  v.current = d, a.current = c, x.current = i;
  const [_, H] = K(null), [F, J] = K(null), [k, A] = K({}), [B, $] = K(!1);
  X(() => {
    J(null), A({});
  }, [i, c]), X(() => {
    F?.trialCap && u[F.trialCap].phase === "idle" && J(null);
  }, [F, u]), X(() => {
    if (b > 0 && b !== E.current && o) {
      E.current = b;
      const I = () => {
        const W = T.current;
        !W || !W.isConnected || (typeof W.scrollIntoView == "function" && W.scrollIntoView({ block: "nearest", behavior: "auto" }), W.focus());
      };
      if (I(), typeof window < "u" && typeof window.requestAnimationFrame == "function") {
        const W = window.requestAnimationFrame(I);
        return () => window.cancelAnimationFrame(W);
      }
    }
  }, [b, o]), X(() => {
    y.current = !0;
    const I = a.current, W = v.current();
    return W && W.refreshOverview().then((G) => {
      !y.current || a.current !== I || !G.ok && G.error.code !== "stale_expired" && J({ tone: "warn", text: V(G.error) });
    }), () => {
      y.current = !1, v.current()?.cancelOverview();
    };
  }, [c]);
  const w = async (I, W, G, g) => {
    if (_ !== null) return;
    const N = v.current();
    if (!N) return;
    const U = a.current, ye = x.current;
    H(I), J(null);
    try {
      const xe = await W(N);
      if (!y.current || a.current !== U || x.current !== ye) return;
      if (xe.ok)
        G && J(g ? { tone: "info", text: G, trialCap: g } : { tone: "info", text: G });
      else {
        if (xe.error?.code === "stale_expired" && g) {
          A((he) => ({ ...he, [g]: !0 }));
          const ee = {
            tone: "warn",
            text: `「${Ve(g)}」的页面条件已变化，未开启试用；正在自动重新检查页面现状…`
          };
          J(ee), N.refreshOverview().then((he) => {
            !y.current || a.current !== U || x.current !== ye || (J((ue) => ue === ee ? {
              tone: "warn",
              text: `「${Ve(g)}」的页面条件已变化，未开启试用。${he.ok ? "已重新检查页面现状。" : "请刷新诊断后再试。"}`
            } : ue), A((ue) => {
              const ge = { ...ue };
              return delete ge[g], ge;
            }));
          });
          return;
        }
        xe.error?.code !== "stale_expired" && J({ tone: "danger", text: V(xe.error) });
      }
    } finally {
      y.current && a.current === U && H(null);
    }
  }, O = Pn(l.persistence), S = l.persistence !== "readonly" && l.persistence !== "conflict", z = l.avatar, Z = r.blocked.avatar, oe = l.defaultsRevision > 0 && l.avatarPolicy === "inherit" && z.effective, Q = (I, W) => void w(`avatar:${I}`, (G) => G.setAvatarPolicy(I), W), pe = ["coverCards", "streamGuard", "foldCode"].filter(
    (I) => u[I].phase !== "idle"
  ), Te = (I, W) => {
    const G = u[I], g = !!k[I], N = _ !== null || G.phase === "keeping";
    return G.phase === "trying" || G.phase === "keeping" ? /* @__PURE__ */ e("div", { class: "lb-toolbar", children: [
      /* @__PURE__ */ e("span", { class: "lb-badge lb-num", "data-tone": G.effective ? "success" : "warn", children: G.phase === "keeping" ? "正在保留…" : G.effective ? `试用中（已处理 ${G.processedCount}）` : `试用已申请（${hl(G.reason)}）` }),
      /* @__PURE__ */ e(
        "button",
        {
          type: "button",
          class: "lb-btn",
          disabled: N,
          onClick: () => void w(`revert:${I}`, (U) => U.revertTrial(I), `已撤销「${Ve(I)}」试用。`),
          children: "撤销"
        }
      ),
      /* @__PURE__ */ e(
        "button",
        {
          type: "button",
          class: "lb-btn",
          "data-variant": "primary",
          disabled: N || !S,
          onClick: () => void w(
            `keep:${I}`,
            (U) => U.keepTrial(I),
            `已将「${Ve(I)}」写入长期设置并请求保存（刷新后可核对）。`
          ),
          children: "保留"
        }
      )
    ] }) : G.offered ? /* @__PURE__ */ e(
      "button",
      {
        type: "button",
        class: "lb-btn",
        "data-variant": "primary",
        disabled: N || g || !S,
        onClick: () => void w(
          `trial:${I}`,
          (U) => U.startTrial(I),
          `已开启「${Ve(I)}」本页试用（不会自动写入长期设置）。`,
          I
        ),
        children: g ? "条件已变…" : W
      }
    ) : null;
  }, de = Object.entries(r.blocked);
  return /* @__PURE__ */ e(ce, { children: [
    /* @__PURE__ */ e("section", { class: "lb-card", "aria-label": "角色头像按需加载试点与设置状态", children: [
      /* @__PURE__ */ e("div", { class: "lb-card-head", children: [
        /* @__PURE__ */ e("div", { children: [
          /* @__PURE__ */ e("h2", { class: "lb-card-title", children: "角色列表头像按需加载（试点）" }),
          /* @__PURE__ */ e("p", { class: "lb-card-desc", children: "仅在角色列表下次渲染时让屏幕外未见头像按需加载，不改聊天内容、不重绘已有头像，随时可关。" })
        ] }),
        /* @__PURE__ */ e("div", { class: "lb-row-top", children: [
          /* @__PURE__ */ e("span", { class: "lb-badge", "data-tone": z.effective ? "success" : z.reason === "load_failed" ? "danger" : "default", children: z.effective ? "已接入模板" : z.requested ? "等待生效" : "未开启" }),
          /* @__PURE__ */ e("span", { class: "lb-badge", "data-tone": O.tone, children: O.label })
        ] })
      ] }),
      !B && l.installation === "unconfirmed" && l.avatarPolicy === "inherit" ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "info", role: "status", children: [
        /* @__PURE__ */ e("span", { class: "lb-banner-title", children: "尚未读取到本账户的历史偏好" }),
        /* @__PURE__ */ e("span", { children: "轻舟不会静默开启优化。你可以点击下方主按钮开启「头像按需加载」，其余长聊与卡片优化默认关闭，命中现象时可在下方按需试用。" }),
        /* @__PURE__ */ e("div", { class: "lb-toolbar", children: /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            class: "lb-btn",
            disabled: _ !== null,
            onClick: () => $(!0),
            children: "知道了"
          }
        ) })
      ] }) : null,
      /* @__PURE__ */ e("div", { class: "lb-metrics", children: [
        /* @__PURE__ */ e("div", { class: "lb-metric", children: [
          /* @__PURE__ */ e("span", { class: "lb-metric-label", children: "你的意愿 / 实际借用" }),
          /* @__PURE__ */ e("span", { class: "lb-metric-val", children: [
            z.requested ? "已开启" : "关闭",
            " · ",
            z.effective ? "已借用" : "未借用"
          ] })
        ] }),
        /* @__PURE__ */ e("div", { class: "lb-metric", children: [
          /* @__PURE__ */ e("span", { class: "lb-metric-label", children: "本轮已处理新头像" }),
          /* @__PURE__ */ e("span", { class: "lb-metric-val lb-num", children: z.processedCount }),
          /* @__PURE__ */ e("span", { class: "lb-metric-sub", children: "仅统计新克隆数，不换算节省请求" })
        ] }),
        /* @__PURE__ */ e("div", { class: "lb-metric", children: [
          /* @__PURE__ */ e("span", { class: "lb-metric-label", children: "已让给其他插件" }),
          /* @__PURE__ */ e("span", { class: "lb-metric-val", children: Z ? Ge(Z) : "无" })
        ] })
      ] }),
      /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": z.reason === "load_failed" ? "danger" : "info", children: /* @__PURE__ */ e("span", { children: [
        "当前状态：",
        ul(z, Z)
      ] }) }),
      /* @__PURE__ */ e("div", { class: "lb-toolbar", children: [
        l.avatarPolicy !== "on" ? /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            class: "lb-btn",
            "data-variant": "primary",
            disabled: !S || _ !== null,
            onClick: () => Q("on", "已开启角色头像按需加载（已请求保存）。"),
            children: "开启头像按需加载"
          }
        ) : /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            class: "lb-btn",
            disabled: !S || _ !== null,
            onClick: () => Q("off", "已关闭角色头像按需加载并撤销模板借用。"),
            children: "关闭头像按需加载"
          }
        ),
        oe ? /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            class: "lb-btn",
            "data-variant": "danger",
            disabled: !S || _ !== null,
            onClick: () => void w(
              "disable-defaults",
              (I) => I.disableFirstRunDefaults(),
              "已关闭本次默认优化，不影响你的手动设置。"
            ),
            children: "关闭本次默认优化"
          }
        ) : null,
        l.persistence === "page_only" ? /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            class: "lb-btn",
            disabled: _ !== null,
            onClick: () => void w("retry-save", (I) => I.retryProfileSave(), "已重新向酒馆请求保存设置。"),
            children: "重试保存"
          }
        ) : null
      ] }),
      l.persistence === "conflict" || l.persistence === "readonly" || l.persistence === "page_only" ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": O.tone === "danger" ? "danger" : "warn", role: "status", children: /* @__PURE__ */ e("span", { children: O.detail }) }) : null,
      pe.length > 0 ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "accent", role: "status", children: [
        /* @__PURE__ */ e("span", { class: "lb-banner-title", children: [
          "当前有 ",
          pe.length,
          " 项本页试用生效中（不会自动写入长期设置）"
        ] }),
        /* @__PURE__ */ e("span", { children: [
          pe.map((I) => `「${Ve(I)}」`).join("、"),
          "可在对应诊断行随时点击「撤销」或「保留」。"
        ] })
      ] }) : null,
      F ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": F.tone, role: "status", children: F.text }) : null
    ] }),
    /* @__PURE__ */ e("div", { class: "lb-health-hero", role: "region", "aria-label": "页面流畅度状态", children: [
      /* @__PURE__ */ e("div", { class: "lb-health-main", children: [
        /* @__PURE__ */ e("span", { class: "lb-health-pill", children: "数据不足" }),
        /* @__PURE__ */ e("div", { children: [
          /* @__PURE__ */ e("div", { class: "lb-card-title", children: "尚未采集到连续滚动样本，暂不做流畅度分级" }),
          /* @__PURE__ */ e("p", { class: "lb-card-desc", children: "规模大不等于一定卡顿；下方只读展示当前可核实的页面规模、插件共存情况与可撤销试用入口。" })
        ] })
      ] }),
      /* @__PURE__ */ e(
        "button",
        {
          type: "button",
          class: "lb-btn",
          disabled: t.status === "scanning" || _ !== null,
          onClick: () => void w("refresh-overview", (I) => I.refreshOverview()),
          children: t.status === "scanning" ? "采样中…" : "刷新诊断"
        }
      )
    ] }),
    u.streamGuard.offered || u.streamGuard.phase !== "idle" ? /* @__PURE__ */ e("section", { class: "lb-card", "aria-label": "生成时不抢滚动试用", children: /* @__PURE__ */ e("div", { class: "lb-card-head", children: [
      /* @__PURE__ */ e("div", { children: [
        /* @__PURE__ */ e("h2", { class: "lb-card-title", children: "检测到生成时上翻阅读" }),
        /* @__PURE__ */ e("p", { class: "lb-card-desc", children: "可先在本页试用「生成时不抢滚动」，不自动写入长期设置，随时可一键撤销。" })
      ] }),
      Te("streamGuard", "试用防抢滚动")
    ] }) }) : null,
    /* @__PURE__ */ e("section", { class: "lb-card", "aria-label": "页面现状与按需试用", children: [
      /* @__PURE__ */ e("div", { class: "lb-card-head", children: [
        /* @__PURE__ */ e("div", { children: [
          /* @__PURE__ */ e("h2", { class: "lb-card-title", children: "页面现状与按需试用" }),
          /* @__PURE__ */ e("p", { class: "lb-card-desc", children: "以下均为只读计数（不触发全盘扫描，不读取隐私正文）；无法确认或缺少事件时明确标“未知”，绝不画成 0。" })
        ] }),
        /* @__PURE__ */ e("span", { class: "lb-badge", children: t.status === "scanning" ? "采样中…" : t.status === "ready" ? "已更新" : t.status === "stale" ? "结果已旧" : "待刷新" })
      ] }),
      /* @__PURE__ */ e("div", { class: "lb-list", role: "list", children: [
        /* @__PURE__ */ e("div", { class: "lb-row", role: "listitem", children: [
          /* @__PURE__ */ e("div", { class: "lb-row-main", children: [
            /* @__PURE__ */ e("div", { class: "lb-row-top", children: [
              /* @__PURE__ */ e("span", { class: "lb-row-name", children: "已显示消息数" }),
              /* @__PURE__ */ e("span", { class: "lb-badge lb-num", "data-tone": Fe(t.mountedRows), children: lt(t.mountedRows, "条") }),
              t.mountedRows.dataCount !== null ? /* @__PURE__ */ e("span", { class: "lb-badge lb-num", children: [
                "总数据 ",
                t.mountedRows.dataCount,
                " 条"
              ] }) : null,
              t.mountedRows.longCodeRows !== null && t.mountedRows.longCodeRows > 0 ? /* @__PURE__ */ e("span", { class: "lb-badge lb-num", children: [
                "长代码 ",
                t.mountedRows.longCodeRows,
                " 条"
              ] }) : null
            ] }),
            /* @__PURE__ */ e("span", { class: "lb-hint", children: t.mountedRows.reason ? nt(t.mountedRows.reason) : "只统计当前真实聊天窗口中的顶层消息，排除模板与重复容器。" }),
            /* @__PURE__ */ e("details", { class: "lb-details", children: [
              /* @__PURE__ */ e("summary", { children: "详情" }),
              /* @__PURE__ */ e("div", { class: "lb-details-body", children: [
                "采样时间：",
                Bt(t.mountedRows.measuredAtMs),
                "。纯文字离屏减负在本版本实测未达标，默认关闭且不提供试用（可在「流畅」页按需手动开启）。"
              ] })
            ] })
          ] }),
          /* @__PURE__ */ e("div", { class: "lb-row-actions", children: [
            Te("foldCode", "试用折叠长代码"),
            /* @__PURE__ */ e("button", { type: "button", class: "lb-btn", onClick: () => h("fluidity"), children: "去流畅页" })
          ] })
        ] }),
        /* @__PURE__ */ e("div", { class: "lb-row", role: "listitem", children: [
          /* @__PURE__ */ e("div", { class: "lb-row-main", children: [
            /* @__PURE__ */ e("div", { class: "lb-row-top", children: [
              /* @__PURE__ */ e("span", { class: "lb-row-name", children: "含小窗口的消息（不代表在运行脚本）" }),
              /* @__PURE__ */ e("span", { class: "lb-badge lb-num", "data-tone": Fe(t.cards), children: t.cards.iframeRows !== null ? `${t.cards.iframeRows} 条` : "未知" }),
              t.cards.thRows !== null ? /* @__PURE__ */ e("span", { class: "lb-badge lb-num", children: [
                "酒馆助手容器 ",
                t.cards.thRows,
                " 条"
              ] }) : null
            ] }),
            /* @__PURE__ */ e("span", { class: "lb-hint", children: t.cards.reason ? nt(t.cards.reason) : "按消息去重统计，不进入跨域小窗口，也不代表活跃脚本或内存占用。" }),
            /* @__PURE__ */ e("details", { class: "lb-details", children: [
              /* @__PURE__ */ e("summary", { children: "详情" }),
              /* @__PURE__ */ e("div", { class: "lb-details-body", children: [
                "采样时间：",
                Bt(t.cards.measuredAtMs),
                "。视觉折叠只收起远离屏幕的旧卡片，不销毁节点、不丢表单数据，可随时撤销。"
              ] })
            ] })
          ] }),
          /* @__PURE__ */ e("div", { class: "lb-row-actions", children: Te("coverCards", "试用旧卡片折叠") })
        ] }),
        /* @__PURE__ */ e("div", { class: "lb-row", role: "listitem", children: /* @__PURE__ */ e("div", { class: "lb-row-main", children: [
          /* @__PURE__ */ e("div", { class: "lb-row-top", children: [
            /* @__PURE__ */ e("span", { class: "lb-row-name", children: "显示正则" }),
            /* @__PURE__ */ e("span", { class: "lb-badge lb-num", "data-tone": Fe(t.regex), children: lt(t.regex, "条生效") }),
            t.regex.fenced !== null ? /* @__PURE__ */ e("span", { class: "lb-badge lb-num", children: [
              "含代码块特征 ",
              t.regex.fenced,
              " 条"
            ] }) : null
          ] }),
          /* @__PURE__ */ e("span", { class: "lb-hint", children: t.regex.reason ? nt(t.regex.reason) : "只读统计全局、局部与预设域中启用的规则，不执行规则，也不直接断言耗时。" }),
          /* @__PURE__ */ e("details", { class: "lb-details", children: [
            /* @__PURE__ */ e("summary", { children: "详情" }),
            /* @__PURE__ */ e("div", { class: "lb-details-body", children: [
              "全局：",
              t.regex.domains.global ? `${t.regex.domains.global.enabled}/${t.regex.domains.global.configured}` : "未知",
              " · 局部：",
              t.regex.domains.scoped ? `${t.regex.domains.scoped.enabled}/${t.regex.domains.scoped.configured}` : "未知",
              " · 预设：",
              t.regex.domains.preset ? `${t.regex.domains.preset.enabled}/${t.regex.domains.preset.configured}` : "未知",
              t.regex.markdownOnly !== null ? ` · 仅显示生效 ${t.regex.markdownOnly} 条` : ""
            ] })
          ] })
        ] }) }),
        /* @__PURE__ */ e("div", { class: "lb-row", role: "listitem", children: [
          /* @__PURE__ */ e("div", { class: "lb-row-main", children: [
            /* @__PURE__ */ e("div", { class: "lb-row-top", children: [
              /* @__PURE__ */ e("span", { class: "lb-row-name", children: "最近一次加载的世界书候选条目" }),
              /* @__PURE__ */ e("span", { class: "lb-badge lb-num", "data-tone": Fe(t.worldInfo), children: lt(t.worldInfo, "条") }),
              /* @__PURE__ */ e("span", { class: "lb-badge lb-num", "data-tone": Fe(t.worldInfo.activated), children: [
                "激活：",
                lt(t.worldInfo.activated, "条")
              ] })
            ] }),
            /* @__PURE__ */ e("span", { class: "lb-hint", children: t.worldInfo.reason ? nt(t.worldInfo.reason) : "按世界书与条目编号去重统计最近一次真实生成轮，绝不主动触发扫描或模拟生成。" })
          ] }),
          /* @__PURE__ */ e("div", { class: "lb-row-actions", children: /* @__PURE__ */ e("button", { type: "button", class: "lb-btn", onClick: () => h("context"), children: "去藏楼" }) })
        ] }),
        /* @__PURE__ */ e("div", { class: "lb-row", role: "listitem", children: /* @__PURE__ */ e("div", { class: "lb-row-main", children: [
          /* @__PURE__ */ e("div", { class: "lb-row-top", children: [
            /* @__PURE__ */ e("span", { class: "lb-row-name", children: "自定义 CSS 大小" }),
            /* @__PURE__ */ e("span", { class: "lb-badge lb-num", "data-tone": Fe(t.css), children: lt(t.css, "") }),
            t.css.editing ? /* @__PURE__ */ e("span", { class: "lb-badge", "data-tone": "warn", children: "正在编辑" }) : null
          ] }),
          /* @__PURE__ */ e("span", { class: "lb-hint", children: t.css.reason ? nt(t.css.reason) : "仅统计已提交的自定义样式字节数，不修改样式框内容，也不读取外部样式表。" })
        ] }) }),
        /* @__PURE__ */ e("div", { class: "lb-row", role: "listitem", children: [
          /* @__PURE__ */ e("div", { class: "lb-row-main", children: [
            /* @__PURE__ */ e("div", { class: "lb-row-top", children: [
              /* @__PURE__ */ e("span", { class: "lb-row-name", children: "本地存储" }),
              /* @__PURE__ */ e("span", { class: "lb-badge lb-num", "data-tone": Fe(t.storage), children: t.storage.value !== null ? `约 ${Se(t.storage.value)}` : "未扫描" }),
              t.storage.measuredAtMs !== null ? /* @__PURE__ */ e("span", { class: "lb-badge lb-num", children: [
                "上次扫描 ",
                Bt(t.storage.measuredAtMs)
              ] }) : null
            ] }),
            /* @__PURE__ */ e("span", { class: "lb-hint", children: t.storage.siteUsageBytes !== null ? `本站总占用估算 ${Se(t.storage.siteUsageBytes)}${t.storage.siteQuotaBytes !== null ? `（站点配额估算 ${Se(t.storage.siteQuotaBytes)}）` : ""}；两项口径不同不相加。` : "打开面板不会自动全盘扫描；需要查看或安全清理请点右侧前往「存储」页。" })
          ] }),
          /* @__PURE__ */ e("div", { class: "lb-row-actions", children: /* @__PURE__ */ e("button", { type: "button", class: "lb-btn", onClick: () => h("cleaner"), children: "去扫描" }) })
        ] }),
        /* @__PURE__ */ e("div", { class: "lb-row", role: "listitem", children: /* @__PURE__ */ e("div", { class: "lb-row-main", children: [
          /* @__PURE__ */ e("div", { class: "lb-row-top", children: [
            /* @__PURE__ */ e("span", { class: "lb-row-name", children: "连接方式" }),
            /* @__PURE__ */ e("span", { class: "lb-badge", children: bl(t.connection.category) }),
            /* @__PURE__ */ e("span", { class: "lb-badge", "data-tone": "warn", children: "酒馆自带保存压缩：未知" })
          ] }),
          /* @__PURE__ */ e("span", { class: "lb-hint", children: "仅做地址类型提示，不存主机名也不外探（代理或隧道下无法判断公网或网速）。" }),
          /* @__PURE__ */ e("details", { class: "lb-details", children: [
            /* @__PURE__ */ e("summary", { children: "查看酒馆自带保存压缩说明" }),
            /* @__PURE__ */ e("div", { class: "lb-details-body", children: "SillyTavern 1.19.1 服务端 config.yaml 内置 requestCompression 开关（默认关闭，适用 256 KiB–8 MiB 聊天保存），可按需在服务端配置开启；轻舟不自行改写正式保存请求体。" })
          ] })
        ] }) }),
        /* @__PURE__ */ e("div", { class: "lb-row", role: "listitem", children: /* @__PURE__ */ e("div", { class: "lb-row-main", children: [
          /* @__PURE__ */ e("div", { class: "lb-row-top", children: [
            /* @__PURE__ */ e("span", { class: "lb-row-name", children: "其他优化插件" }),
            /* @__PURE__ */ e("span", { class: "lb-badge lb-num", "data-tone": Fe(t.plugins), children: t.plugins.value !== null ? `可确认 ${t.plugins.value} 款` : "无法确认" }),
            de.length > 0 ? /* @__PURE__ */ e("span", { class: "lb-badge lb-num", "data-tone": "warn", children: [
              "已让开 ",
              de.length,
              " 项重叠功能"
            ] }) : null
          ] }),
          /* @__PURE__ */ e("span", { class: "lb-hint", children: de.length > 0 ? de.map(([I, W]) => `「${vt(I)}」已由${Ge(W)}接管`).join("；") : "暂未发现正在接管重叠能力的其他插件（检测不到一律标“无法确认”，不会为诊断读取网络请求）。" }),
          /* @__PURE__ */ e("details", { class: "lb-details", children: [
            /* @__PURE__ */ e("summary", { children: "查看 6 款主流插件识别状态" }),
            /* @__PURE__ */ e("div", { class: "lb-details-body", children: er.map((I) => {
              const W = r.peers[I], G = W.active.length > 0 ? `（接管：${W.active.map(vt).join("、")}）` : "";
              return /* @__PURE__ */ e("div", { children: [
                Ge(I),
                "：",
                pl(W.status),
                G
              ] }, I);
            }) })
          ] })
        ] }) })
      ] })
    ] }),
    /* @__PURE__ */ e(
      "details",
      {
        ref: P,
        id: "lb-overview-advanced",
        class: "lb-adv-box",
        open: o,
        onToggle: (I) => {
          const W = I.currentTarget, G = W.open;
          if (p(G), !G) {
            const N = W.getRootNode().activeElement;
            (!N || W.contains(N) && N !== T.current) && T.current?.focus();
          }
        },
        children: [
          /* @__PURE__ */ e("summary", { ref: T, children: [
            /* @__PURE__ */ e("span", { children: "高级诊断（生成速度 · 提示词组成 · 请求记录）" }),
            /* @__PURE__ */ e("span", { class: "lb-badge", "data-tone": s.enabled || s.trafficEnabled ? "accent" : "default", children: s.enabled || s.trafficEnabled ? "有项目开启" : "默认关闭" })
          ] }),
          /* @__PURE__ */ e("div", { class: "lb-adv-content", children: /* @__PURE__ */ e(Zl, { state: s, getActions: d }) })
        ]
      }
    )
  ] });
}
const Xe = [
  { id: "overview", full: "总览", short: "总览" },
  { id: "fluidity", full: "流畅", short: "流畅" },
  { id: "context", full: "藏楼", short: "藏楼" },
  { id: "typography", full: "阅读", short: "阅读" },
  { id: "cleaner", full: "存储", short: "存储" }
];
function It(n) {
  if (!n || !(n instanceof HTMLElement)) return !1;
  const t = n.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" ? !0 : n.isContentEditable;
}
function _n(n) {
  const t = n.parentElement;
  if (!t || t.tagName !== "DETAILS") return !1;
  for (let l = 0; l < t.children.length; l++) {
    const r = t.children[l];
    if (r && r.tagName === "SUMMARY")
      return r === n;
  }
  return !1;
}
function jt(n, t) {
  if (!n || !n.isConnected || n.hasAttribute("disabled") || n.tagName === "SUMMARY" && !_n(n)) return !1;
  const l = n.ownerDocument.defaultView;
  let r = n, u = null;
  for (; r; ) {
    if (r.hasAttribute("hidden") || r.hasAttribute("inert") || r.inert)
      return !1;
    const s = l?.getComputedStyle(r);
    if (s && (s.display === "none" || s.visibility === "hidden") || r.tagName === "DETAILS" && !r.open && u && (u.tagName !== "SUMMARY" || !_n(u)))
      return !1;
    if (t && r === t) break;
    u = r, r = r.parentElement;
  }
  return !(t && typeof t.getClientRects == "function" && t.getClientRects().length > 0 && n.getClientRects().length === 0);
}
function kn(n) {
  const t = [
    "button:not([disabled])",
    "a[href]",
    'input:not([disabled]):not([type="hidden"])',
    "select:not([disabled])",
    "textarea:not([disabled])",
    "details > summary",
    '[tabindex]:not([tabindex="-1"])'
  ].join(",");
  return Array.from(n.querySelectorAll(t)).filter((l) => jt(l, n));
}
function nr(n) {
  const { controller: t, viewport: l, onClose: r, shadowRoot: u, registerLayerHandlers: s } = n, [c, i] = K(() => t.getState()), [o, b] = K("overview"), [p, h] = K(!1), [d, v] = K(0), [a, x] = K(null), [y, P] = K(!1), [T, E] = K(null), [_, H] = K(null), [F, J] = K(null), [k, A] = K(!1), B = M(null), $ = M(null), w = M(null), O = M({}), S = M(null), z = M(null), Z = M(null), oe = M(!1), Q = M(!1), pe = M(!1), Te = M(!1), de = M(null), I = () => (de.current?.isConnected || (de.current = null), de.current !== null), W = M(!1), G = M(!1), g = M(!1), N = M(null), U = M(null), ye = M(null), xe = M(o);
  X(() => (i(t.getState()), t.subscribe((f) => i(f))), [t]), X(() => {
    w.current?.focus(), t.mode === "normal" && t.actions.kind === "business" && t.actions.refreshContextSnapshot();
  }, [t]), X(() => {
    const f = u.host.ownerDocument.defaultView;
    if (!f) return;
    const L = () => {
      de.current = null, G.current = !1, g.current = !1;
    }, j = (Ce) => {
      (Ce.key === " " || Ce.key === "Enter") && (G.current = !1, queueMicrotask(() => {
        G.current || (g.current = !1);
      }));
    }, Y = (Ce) => {
      de.current = Ce.target instanceof Element ? Ce.target : null;
    }, Pe = (Ce) => {
      Ce.target === de.current && (de.current = null);
    }, ke = B.current;
    return ke?.addEventListener("compositionstart", Y, !0), ke?.addEventListener("compositionend", Pe, !0), f.addEventListener("blur", L), f.addEventListener("keyup", j, !0), () => {
      ke?.removeEventListener("compositionstart", Y, !0), ke?.removeEventListener("compositionend", Pe, !0), f.removeEventListener("blur", L), f.removeEventListener("keyup", j, !0);
    };
  }, [u]);
  const ee = c.mode === "normal" && t.actions.kind === "business" ? t.actions : null, he = c.mode === "normal" && wt(c.context.preview) ? c.context.preview.previewRevision : null, ue = c.mode === "normal" && c.context.unhidePreview.status !== "idle" ? c.context.unhidePreview.previewRevision : null, ge = c.mode === "normal" && (c.context.submission.status === "prechecking" || c.context.submission.status === "in_flight");
  N.current !== he && (N.current !== null && he !== null && G.current && (g.current = !0), N.current = he), U.current !== ue && (U.current !== null && ue !== null && G.current && (g.current = !0), U.current = ue), X(() => {
    _ !== null && (he !== _ || !ge) && H(null);
  }, [he, _, ge]);
  const we = c.mode === "normal" ? c.cleaner.preview : null;
  ye.current = we?.token ?? null, X(() => {
    xe.current === "cleaner" && o !== "cleaner" && (ye.current !== null && t.actions.kind === "business" && t.actions.cancelCleanup(ye.current), J(null)), xe.current === "overview" && o !== "overview" && (v(0), t.actions.kind === "business" && t.actions.cancelOverview()), xe.current = o;
  }, [o, t]), X(() => () => {
    t.actions.kind === "business" && (t.actions.cancelOverview(), ye.current !== null && t.actions.cancelCleanup(ye.current));
  }, [t]);
  const ie = c.mode === "normal" && wt(c.context.preview) && he !== _, Ee = c.mode === "normal" && c.context.unhidePreview.status !== "idle", _e = we !== null, Be = c.mode === "normal" && !l.narrow && l.commandPaletteEligible, $e = k && Be, Ae = a !== null || ie || Ee || _e || $e, Re = (f) => {
    if (jt(f, $.current) && u.contains(f)) {
      f.focus();
      return;
    }
    if (jt(w.current, $.current)) {
      w.current.focus();
      return;
    }
    $.current?.focus();
  };
  Ot(() => {
    const f = $.current;
    f && (f.inert = Ae), k && !Be && (Z.current = null, oe.current = !1, A(!1), a === null && !ie && !Ee && !_e && Re(w.current));
  }, [Ae, k, Be, a, ie, Ee, _e]), X(() => {
    const f = a !== null;
    if (Q.current && !f) {
      const L = S.current;
      S.current = null, Re(L);
    }
    Q.current = f;
  }, [a]), X(() => {
    if (!pe.current && ie) {
      const f = u.activeElement;
      z.current = f instanceof HTMLElement ? f : null;
    } else if (pe.current && !ie) {
      const f = z.current;
      z.current = null, a === null && Re(f);
    }
    pe.current = ie;
  }, [ie, a, u]), X(() => {
    if (Te.current && !$e) {
      const f = Z.current;
      Z.current = null;
      const L = oe.current;
      oe.current = !1, !L && a === null && !ie && !Ee && !_e && Re(f);
    }
    Te.current = $e;
  }, [$e, a, ie, Ee, _e]);
  const C = () => u.host.ownerDocument.querySelector("dialog[open]") !== null, q = () => {
    const f = u.activeElement;
    if (f) return f;
    const L = u.host.ownerDocument.activeElement;
    return L && L !== u.host ? L : null;
  }, ne = (f = null, L = !1) => {
    if (!Be || Ae || L || I() || C()) return !1;
    const j = q();
    return !(It(f) || It(j));
  }, le = () => {
    const f = q();
    W.current = I() || It(f);
  }, De = (f = null, L = !1) => {
    if (!ne(f, L)) return;
    const j = u.activeElement;
    Z.current = j instanceof HTMLElement ? j : null, oe.current = !1, A(!0);
  }, Me = (f) => {
    const L = u.activeElement;
    S.current = L instanceof HTMLElement ? L : null, x(f);
  }, Ie = (f, L) => {
    ee && ee.confirmHide({ confirmationToken: f, previewRevision: L });
  }, Tt = (f, L) => {
    ee && ee.toggleBatchExcludeIndex({ previewRevision: f, originalIndex: L });
  }, ze = (f) => {
    ee && ee.cancelHidePreview(f);
  }, m = () => {
    he !== null && H(he);
  }, R = (f, L) => {
    ee && ee.confirmUnhide({ confirmationToken: f, previewRevision: L });
  }, D = (f) => {
    ee && ee.cancelUnhidePreview(f);
  }, re = (f) => {
    ee && ee.cancelCleanup(f);
  }, me = async (f, L) => {
    if (!ee) return;
    const j = await ee.confirmCleanup(f, L);
    j.ok && j.data.export && J(j.data.export);
  }, Ne = () => {
    if (a !== null) {
      y || x(null);
      return;
    }
    if ($e) {
      A(!1);
      return;
    }
    if (_e && we !== null) {
      c.mode === "normal" && !c.cleaner.busy && re(we.token);
      return;
    }
    if (Ee && ue !== null) {
      ge || D(ue);
      return;
    }
    if (ie && he !== null) {
      ge ? m() : ze(he);
      return;
    }
    r();
  };
  X(() => {
    if (!s) return;
    const f = (j) => {
      (kn(j)[0] ?? j.querySelector(".lb-dialog-title") ?? j).focus();
    }, L = () => u.querySelector('[role="alertdialog"]') ?? u.querySelector(".lb-dialog");
    s({
      focusActiveLayer: () => {
        const j = L();
        if (j) {
          f(j);
          return;
        }
        Re(w.current);
      },
      enforceTopmostFocus: (j) => {
        const Y = L();
        Y && (j && (j === Y || Y.contains(j)) || f(Y));
      },
      handleExternalEscape: () => {
        Ne();
      }
    });
  });
  const Qn = async () => {
    if (!(!a || !ee || y)) {
      P(!0), E(null);
      try {
        if (a.kind === "delete_font") {
          const f = await ee.deleteLocalFont(a.font.id);
          f.ok || E({ tone: "danger", text: V(f.error) });
        } else if (a.kind === "reset_prefs") {
          const f = c.mode === "normal" ? c.fluidity.perf.truncation : null, L = f?.phase === "owned" || f?.reason === "external", j = await ee.resetOwnPreferences(), Y = t.getState(), Pe = Y.mode === "normal" && Y.fluidity.perf.truncation.phase === "released";
          if (!j.ok && j.error.code !== "access_denied" && !(Pe && (j.error.code === "ownership_conflict" || j.error.code === "restore_failed")))
            E({ tone: "danger", text: V(j.error) });
          else if (Y.mode === "normal") {
            const ke = !j.ok && j.error.code === "access_denied" || Y.fluidity.perf.persistenceStatus === "save_rejected_page_only" || Y.preferences.status === "known_writable" && Y.preferences.pageOnlyFallback, Ce = ke ? "轻舟偏好已在本页重置（宿主保存被拒，刷新后不保留）" : "轻舟偏好已重置并请求酒馆保存，请刷新后核对。";
            if (!L && (j.ok || j.error.code === "access_denied"))
              E({
                tone: ke ? "warn" : "success",
                text: `${Ce}；当前未托管宿主首屏设置，未删除本机字体或聊天记录。`
              });
            else {
              const qe = Y.fluidity.perf.truncation;
              if (qe.phase === "released" && !qe.reason)
                E({
                  tone: ke ? "warn" : "success",
                  text: `${Ce}；宿主首屏加载量已请求归还原值 ${f?.previous ?? "—"}（保存状态以宿主为准）。`
                });
              else if (qe.reason === "external" || qe.reason === "owner_conflict" || qe.reason === "stale")
                E({
                  tone: "warn",
                  text: `${Ce}；检测到宿主首屏条数已被外部修改或归属漂移，已自动让权未覆写。`
                });
              else {
                const el = qe.reason ? Rn(qe.reason) : "未能确认归还";
                E({
                  tone: "danger",
                  text: `${Ce}；首屏加载量原值归还失败（${el}），请前往宿主原生设置核对。`
                });
              }
            }
          }
        } else if (a.kind === "clear_pins") {
          const f = await ee.clearChatPins(a.scope);
          f.ok ? E({ tone: "success", text: "已清空当前单聊全部固定保护记录。" }) : E({ tone: "danger", text: V(f.error) });
        } else if (a.kind === "auto_step_auth") {
          const f = await ee.setChatArchive({
            scope: a.scope,
            mode: "auto_step",
            keep: a.keep,
            threshold: a.threshold,
            authorized: !0
          });
          f.ok ? E({
            tone: "success",
            text: `已授权本聊开启自动藏楼（保留最近 ${a.keep} 条，跳过 #0 与已固定楼层）。`
          }) : E({ tone: "danger", text: V(f.error) });
        } else a.kind === "enter_safe_mode" && await ee.setPersistedSafeMode(!0);
      } finally {
        P(!1), x(null);
      }
    }
  }, Yn = (f) => {
    (f.key === " " || f.key === "Enter") && (G.current = !0);
  }, Jn = (f) => {
    if (f.stopPropagation(), !(f.isComposing || f.keyCode === 229 || I())) {
      if (f.key === "Escape") {
        f.preventDefault(), Ne();
        return;
      }
      if ((f.ctrlKey || f.metaKey) && !f.altKey && !f.shiftKey && f.key.toLowerCase() === "k") {
        const L = f.target instanceof Element ? f.target : null;
        if (ne(L, !1)) {
          f.preventDefault(), De(L, !1);
          return;
        }
      }
      if (f.key === "Tab" && !Ae && $.current) {
        const L = kn($.current);
        if (L.length === 0) return;
        const j = L[0], Y = L[L.length - 1], Pe = u.activeElement, ke = Pe ? L.indexOf(Pe) : -1;
        f.shiftKey && (ke <= 0 || Pe === $.current || Pe === null) ? (f.preventDefault(), Y.focus()) : !f.shiftKey && (ke === -1 || ke >= L.length - 1) && (f.preventDefault(), j.focus());
      }
    }
  }, Xn = (f) => {
    f.stopPropagation(), (f.key === " " || f.key === "Enter") && (G.current = !1, queueMicrotask(() => {
      G.current || (g.current = !1);
    }));
  }, Zn = (f, L) => {
    let j = -1;
    if (f.key === "ArrowRight" ? j = (L + 1) % Xe.length : f.key === "ArrowLeft" ? j = (L - 1 + Xe.length) % Xe.length : f.key === "Home" ? j = 0 : f.key === "End" && (j = Xe.length - 1), j >= 0) {
      f.preventDefault();
      const Y = Xe[j];
      b(Y.id), O.current[Y.id]?.focus();
    }
  }, Zt = c.mode === "normal" ? fl(c.preferences) : null, Ye = a === null ? null : a.kind === "delete_font" ? {
    title: "确认删除本地字体",
    description: a.boundInLayers ? `即将从当前账户的我的字体库中删除「${a.font.displayName}」。删除后生效排版会安全回退为默认字体；分区字体中已保存的原绑定会标为「缺失」，如需改用其他字体请重新选择。` : `即将从当前账户的我的字体库中删除「${a.font.displayName}」。若该字体正在生效，轻舟会自动撤销其页面注册并回退至跟随主题。`,
    note: "此操作仅删除当前浏览器本地字体记录，不可撤销；重新上传同名文件会生成新编号，需在分区中重新选择绑定。",
    confirmLabel: "确认删除",
    tone: "danger"
  } : a.kind === "reset_prefs" ? c.mode === "normal" && c.fluidity.perf.truncation.phase === "owned" ? {
    title: "恢复轻舟默认设置",
    description: `将重置轻舟的流畅性能档位、纯文字减负、安心字体与外观偏好为默认值，并同时撤销宿主首屏加载量托管（当前托管值 ${c.fluidity.perf.truncation.applied ?? "—"}，拟归还宿主原值 ${c.fluidity.perf.truncation.previous ?? "—"}）。`,
    note: "仅在首屏条数仍归轻舟托管且未被外部修改时尝试归还原值；若已发生外部漂移则自动让权不覆写。不会删除本机字体文件或聊天记录，是否写入磁盘以酒馆实际保存为准。",
    confirmLabel: "确认重置",
    tone: "primary"
  } : {
    title: "恢复轻舟默认设置",
    description: "将重置轻舟的流畅性能档位、纯文字减负、安心字体与外观偏好为默认值。",
    note: "当前未托管宿主首屏加载量，不会改写 SillyTavern 宿主内容设置，也不会删除已上传的本机字体文件或聊天记录；是否写入磁盘以酒馆实际保存为准。",
    confirmLabel: "确认重置",
    tone: "primary"
  } : a.kind === "clear_pins" ? {
    title: "确认清空本聊所有固定保护",
    description: `即将清除当前单聊的 ${a.pinCount} 条固定记录（当前命中保护 ${a.protectedCount} 个楼层）。`,
    note: "清空后这些楼层将不再自动跳过批量隐藏或自动藏楼，但不删除任何聊天记录。",
    confirmLabel: "确认清空固定",
    tone: "danger"
  } : a.kind === "auto_step_auth" ? {
    title: "确认开启本聊自动藏楼",
    description: `授权后，当前单聊每当新 AI 回复渲染稳定且空闲时，轻舟将自动跳过 #0 与已固定楼层，保留最近 ${a.keep} 条，并通过 ST 原生 /hide 自动隐藏最早一段连续旧楼。`,
    note: "此授权仅对当前单聊生效，绝不继承到其他角色或聊天。如检测到冲突、切聊、结果未知或异常将立即停止本页自动藏楼；可随时切回手动提醒。",
    confirmLabel: "我已了解，授权开启",
    tone: "primary"
  } : {
    title: "切换为安全直通模式",
    description: "启用安全直通后，轻舟会立即停止本页所有业务观察器、历史纯文字减负与本地字体样式，并尝试向宿主请求保存直通标记。",
    note: "进入安全直通后，如需恢复正常模式，请在恢复界面退出直通并手动刷新页面核对。",
    confirmLabel: "立即进入安全直通",
    tone: "danger"
  }, ot = c.mode === "normal" ? c.context.session.kind === "none" ? "none" : `${c.context.session.kind}:${c.context.session.loadEpoch}` : "inactive", Et = c.mode === "normal" && Object.values(c.trials).some((f) => f.phase !== "idle");
  return Ot(() => {
    T?.trialSession && (!Et || T.trialSession !== ot) && E(null);
  }, [T, Et, ot]), /* @__PURE__ */ e(
    "div",
    {
      ref: B,
      class: "lb-overlay",
      "data-mode": l.mode,
      "data-narrow": l.narrow ? "1" : "0",
      "data-short": l.short ? "1" : "0",
      role: "presentation",
      onKeyDownCapture: Yn,
      onKeyDown: Jn,
      onKeyUp: Xn,
      onKeyPress: (f) => f.stopPropagation(),
      onClick: (f) => {
        f.target === f.currentTarget && !Ae && r();
      },
      children: [
        /* @__PURE__ */ e(
          "div",
          {
            ref: $,
            class: "lb-shell",
            role: "dialog",
            "aria-modal": "true",
            "aria-labelledby": "lb-panel-title",
            tabIndex: -1,
            children: [
              /* @__PURE__ */ e("header", { class: "lb-header", children: [
                /* @__PURE__ */ e("div", { class: "lb-brand", children: [
                  /* @__PURE__ */ e("h1", { id: "lb-panel-title", class: "lb-title", children: [
                    "⛵ ",
                    mt.displayName
                  ] }),
                  /* @__PURE__ */ e("span", { class: "lb-ver lb-num", children: [
                    "v",
                    mt.version
                  ] })
                ] }),
                /* @__PURE__ */ e("div", { class: "lb-header-actions", children: [
                  ee ? /* @__PURE__ */ e(ce, { children: [
                    Be ? /* @__PURE__ */ e(
                      "button",
                      {
                        type: "button",
                        class: "lb-btn lb-desktop-only",
                        title: "打开快捷命令（面板内非输入态按 Ctrl/Cmd+K）",
                        onPointerDown: le,
                        onMouseDown: le,
                        onClick: () => {
                          const f = W.current;
                          W.current = !1, De(null, f);
                        },
                        children: "⌘ 命令"
                      }
                    ) : null,
                    /* @__PURE__ */ e(
                      "button",
                      {
                        type: "button",
                        class: "lb-btn",
                        title: "切换为安全直通模式（立即停用全部优化功能）",
                        onClick: () => Me({ kind: "enter_safe_mode" }),
                        children: l.narrow ? "暂停" : "一键暂停"
                      }
                    ),
                    /* @__PURE__ */ e(
                      "button",
                      {
                        type: "button",
                        class: "lb-btn",
                        title: "恢复轻舟默认设置",
                        onClick: () => Me({ kind: "reset_prefs" }),
                        children: l.narrow ? "默认" : "恢复默认"
                      }
                    )
                  ] }) : null,
                  /* @__PURE__ */ e(
                    "button",
                    {
                      ref: w,
                      type: "button",
                      class: "lb-btn",
                      "data-variant": "ghost",
                      "aria-label": "关闭轻舟面板",
                      onClick: r,
                      children: "✕"
                    }
                  )
                ] })
              ] }),
              c.mode === "normal" ? /* @__PURE__ */ e("nav", { class: "lb-tabs", role: "tablist", "aria-label": "轻舟功能分类", children: Xe.map((f, L) => /* @__PURE__ */ e(
                "button",
                {
                  ref: (j) => {
                    O.current[f.id] = j;
                  },
                  type: "button",
                  role: "tab",
                  id: `lb-tab-${f.id}`,
                  tabIndex: o === f.id ? 0 : -1,
                  "aria-selected": o === f.id,
                  "aria-controls": `lb-panel-${f.id}`,
                  class: "lb-tab",
                  onClick: () => b(f.id),
                  onKeyDown: (j) => Zn(j, L),
                  children: l.narrow ? f.short : f.full
                },
                f.id
              )) }) : null,
              /* @__PURE__ */ e("main", { class: "lb-body", children: [
                Zt ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "warn", role: "status", children: [
                  /* @__PURE__ */ e("span", { class: "lb-banner-title", children: "配置状态提示" }),
                  /* @__PURE__ */ e("span", { children: Zt })
                ] }) : null,
                T ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": T.tone, role: "status", children: T.text }) : null,
                c.mode !== "normal" ? /* @__PURE__ */ e(Bl, { state: c, actions: t.actions }) : ee ? /* @__PURE__ */ e(
                  "div",
                  {
                    class: "lb-tabpanel",
                    role: "tabpanel",
                    id: `lb-panel-${o}`,
                    "aria-labelledby": `lb-tab-${o}`,
                    children: o === "overview" ? /* @__PURE__ */ e(
                      tr,
                      {
                        overview: c.overview,
                        profileStatus: c.profileStatus,
                        coexistence: c.coexistence,
                        trials: c.trials,
                        telemetry: c.telemetry,
                        instanceGeneration: c.instanceGeneration,
                        sessionKey: ot,
                        advancedOpen: p,
                        advancedFocusSeq: d,
                        onToggleAdvanced: h,
                        onNavigateTab: (f) => b(f),
                        getActions: () => t.mode === "normal" && t.actions.kind === "business" ? t.actions : null
                      }
                    ) : o === "fluidity" ? /* @__PURE__ */ e(
                      Fl,
                      {
                        state: c.fluidity,
                        coexistence: c.coexistence,
                        trials: c.trials,
                        instanceGeneration: c.instanceGeneration,
                        onNavigateOverview: () => b("overview"),
                        getActions: () => t.mode === "normal" && t.actions.kind === "business" ? t.actions : null
                      }
                    ) : o === "context" ? /* @__PURE__ */ e(
                      Ol,
                      {
                        state: c.context,
                        coexistence: c.coexistence,
                        getActions: () => t.mode === "normal" && t.actions.kind === "business" ? t.actions : null,
                        onRequestClearPins: (f) => Me({ kind: "clear_pins", ...f }),
                        onRequestAutoStepAuth: (f) => Me({ kind: "auto_step_auth", ...f }),
                        onRecoverLostFocus: () => {
                          const f = u.host.ownerDocument, L = f.activeElement, j = u.activeElement;
                          (!L || L === f.body || L === f.documentElement || L === u.host && (!j || !j.isConnected)) && !Ae && Re(w.current);
                        }
                      }
                    ) : o === "typography" ? /* @__PURE__ */ e(
                      jl,
                      {
                        state: c.typography,
                        profileStatus: c.profileStatus,
                        coexistence: c.coexistence,
                        instanceGeneration: c.instanceGeneration,
                        getActions: () => t.mode === "normal" && t.actions.kind === "business" ? t.actions : null,
                        onRequestDeleteFont: (f, L) => Me({ kind: "delete_font", font: f, boundInLayers: L })
                      }
                    ) : /* @__PURE__ */ e(
                      Wl,
                      {
                        state: c.cleaner,
                        getActions: () => t.mode === "normal" && t.actions.kind === "business" ? t.actions : null,
                        exportPayload: F,
                        onClearExportPayload: () => J(null)
                      }
                    )
                  }
                ) : null
              ] }),
              /* @__PURE__ */ e("footer", { class: "lb-footer", children: [
                /* @__PURE__ */ e("span", { children: "不改酒馆文件 · 随时可一键暂停 · 请求记录默认关闭" }),
                /* @__PURE__ */ e("span", { class: "lb-num", children: [
                  l.mode === "desktop" ? "桌面居中" : "紧凑全屏",
                  " · ",
                  l.width,
                  "×",
                  l.height
                ] })
              ] })
            ]
          }
        ),
        $e ? /* @__PURE__ */ e(
          Rl,
          {
            commands: /* @__PURE__ */ (() => {
              const f = () => t.mode === "normal" && t.actions.kind === "business" ? t.actions : null, L = (Y) => {
                const Pe = f();
                Pe && Pe.setPerfPreset(Y).then((ke) => {
                  if (!ke.ok) {
                    const Ce = ke.error.code === "busy" && Et;
                    E({
                      tone: "warn",
                      ...Ce ? { trialSession: ot } : {},
                      text: Ce ? "当前存在进行中的总览试用或未完成切换，请先在「总览」撤销或保留试用后再切长期档位。" : V(ke.error)
                    });
                  }
                });
              };
              return [
                {
                  id: "tab-overview",
                  group: "导航",
                  title: "去总览与诊断页",
                  hint: "查看页面现状、插件共存与可撤销试用",
                  keywords: "overview summary 总览 诊断 头像 共存",
                  run: () => b("overview")
                },
                {
                  id: "tab-fluidity",
                  group: "导航",
                  title: "去流畅页",
                  hint: "调整档位、旧卡片折叠、自动加载与防抢滚",
                  keywords: "fluidity perf 流畅 性能 档位",
                  run: () => b("fluidity")
                },
                {
                  id: "tab-context",
                  group: "导航",
                  title: "去藏楼页",
                  hint: "固定重要消息、自动藏楼与取消隐藏预览",
                  keywords: "context hide unhide pin 藏楼 隐藏 解藏 固定",
                  run: () => b("context")
                },
                {
                  id: "tab-typography",
                  group: "导航",
                  title: "去阅读与字体页",
                  hint: "分区字体、沉浸阅读预设与我的字体库",
                  keywords: "typography font reading 排版 字体 阅读",
                  run: () => b("typography")
                },
                {
                  id: "tab-cleaner",
                  group: "导航",
                  title: "去存储清理与回收站",
                  hint: "扫描存储、先备份再删与还原导出",
                  keywords: "cleaner storage vault 清理 体检 回收站 存储",
                  run: () => b("cleaner")
                },
                {
                  id: "tab-advanced",
                  group: "导航",
                  title: "展开总览「高级诊断」",
                  hint: "查看生成速度、提示词组成与请求记录（不自动开启抓取）",
                  keywords: "telemetry token ttft traffic 高级 诊断 透视 流量 速度",
                  run: () => {
                    oe.current = !0, b("overview"), h(!0), v((Y) => Y + 1);
                  }
                },
                {
                  id: "preset-balanced",
                  group: "流畅档位",
                  title: "切到「均衡」档位",
                  hint: "开启生成不抢滚动与旧卡片折叠",
                  keywords: "balanced 均衡 流畅",
                  run: () => L("balanced")
                },
                {
                  id: "preset-aggressive",
                  group: "流畅档位",
                  title: "切到「极速」档位",
                  hint: "增加自动加载、协作暂停与长代码折叠",
                  keywords: "aggressive 极速 流畅",
                  run: () => L("aggressive")
                },
                {
                  id: "preset-conservative",
                  group: "流畅档位",
                  title: "切到「保守」档位",
                  hint: "关闭全部增强开关，按需手动开启",
                  keywords: "conservative 保守 流畅",
                  run: () => L("conservative")
                },
                {
                  id: "reading-novel",
                  group: "沉浸阅读",
                  title: "应用阅读预设：网文沉浸",
                  hint: "段距 1.2em · 首行缩进 2em · 宽 720px（需先开启阅读总开关）",
                  keywords: "novel 网文 沉浸 阅读",
                  run: () => {
                    b("typography");
                    const Y = f()?.setReadingPreset("novel");
                    Y && !Y.ok && E({ tone: "warn", text: V(Y.error) });
                  }
                },
                {
                  id: "reading-default",
                  group: "沉浸阅读",
                  title: "恢复原版默认阅读",
                  hint: "撤除沉浸阅读调整，恢复酒馆默认排布",
                  keywords: "default 原版 阅读 恢复",
                  run: () => {
                    const Y = f()?.setReadingPreset("default");
                    Y && !Y.ok && E({ tone: "warn", text: V(Y.error) });
                  }
                },
                {
                  id: "action-hide-preview",
                  group: "安全流程",
                  title: "预览隐藏旧消息",
                  hint: "切至藏楼页并按当前保留条数打开预览确认",
                  keywords: "hide preview 批藏 预览 隐藏",
                  run: () => {
                    b("context");
                    const Y = f()?.openBatchHidePreview();
                    Y && !Y.ok && E({ tone: "warn", text: V(Y.error) });
                  }
                },
                {
                  id: "action-safe-mode",
                  group: "安全流程",
                  title: "一键暂停轻舟全部功能",
                  hint: "打开确认框以立即停止所有优化功能",
                  keywords: "safe mode 安全 直通 暂停 应急",
                  run: () => Me({ kind: "enter_safe_mode" })
                }
              ];
            })(),
            onClose: () => A(!1)
          }
        ) : null,
        c.mode === "normal" && ie && he !== null ? /* @__PURE__ */ e(
          Al,
          {
            preview: c.context.preview,
            submission: c.context.submission,
            isActivationBlockedByHeldKey: () => g.current,
            onToggleExclude: Tt,
            onCancel: ze,
            onCloseOnly: m,
            onConfirm: Ie
          },
          he
        ) : null,
        c.mode === "normal" && c.context.unhidePreview.status !== "idle" ? /* @__PURE__ */ e(
          Il,
          {
            preview: c.context.unhidePreview,
            submission: c.context.submission,
            isActivationBlockedByHeldKey: () => g.current,
            onCancel: D,
            onConfirm: R
          },
          c.context.unhidePreview.previewRevision
        ) : null,
        c.mode === "normal" && _e && we !== null ? /* @__PURE__ */ e(
          El,
          {
            preview: we,
            busy: c.cleaner.busy,
            onCancel: re,
            onConfirm: (f, L) => void me(f, L)
          },
          we.kind
        ) : null,
        Ye ? /* @__PURE__ */ e(
          Pl,
          {
            open: !0,
            title: Ye.title,
            description: Ye.description,
            note: Ye.note,
            confirmLabel: Ye.confirmLabel,
            tone: Ye.tone,
            busy: y,
            onConfirm: Qn,
            onCancel: () => {
              y || x(null);
            }
          }
        ) : null
      ]
    }
  );
}
const lr = `
:host {
  all: initial;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", Roboto, sans-serif;
  color: var(--lb-text, #f1f5f9);
  font-size: 14px;
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
  box-sizing: border-box;
}

*, *::before, *::after {
  box-sizing: border-box;
}

.lb-num {
  font-variant-numeric: tabular-nums;
}

.lb-vp-probe {
  position: fixed;
  top: 0;
  left: 0;
  width: 100px;
  height: 100px;
  visibility: hidden;
  pointer-events: none;
  z-index: -1;
}

.lb-overlay {
  position: fixed;
  top: var(--lb-top, 0px);
  left: var(--lb-left, 0px);
  width: var(--lb-vw, 100vw);
  height: var(--lb-vh, 100dvh);
  transform: scale(var(--lb-inv-sx, 1), var(--lb-inv-sy, 1));
  transform-origin: 0 0;
  z-index: 2147483000;
  background: var(--lb-backdrop, rgba(5, 9, 18, 0.72));
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: max(16px, env(safe-area-inset-top, 0px)) max(16px, env(safe-area-inset-right, 0px))
    max(16px, env(safe-area-inset-bottom, 0px)) max(16px, env(safe-area-inset-left, 0px));
  overflow: hidden;
  animation: lb-fade-in 160ms cubic-bezier(0.2, 0.8, 0.2, 1);
}

.lb-overlay[data-mode="compact"] {
  padding: 0;
  align-items: stretch;
  justify-content: stretch;
}

/* rev4 冻结桌面上限：max 820px × 80dvh */
.lb-shell {
  width: min(820px, 100%);
  height: min(760px, 80dvh, 100%);
  max-width: 100%;
  max-height: 100%;
  background: var(--lb-surface, #111622);
  color: var(--lb-text, #f1f5f9);
  border: 1px solid var(--lb-border, #334155);
  border-radius: 16px;
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.48), inset 0 1px 0 rgba(255, 255, 255, 0.06);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  outline: none;
  animation: lb-rise-in 160ms cubic-bezier(0.2, 0.8, 0.2, 1);
}

.lb-overlay[data-mode="compact"] .lb-shell {
  width: 100%;
  height: 100%;
  border-radius: 0;
  border: none;
  box-shadow: none;
  padding-top: env(safe-area-inset-top, 0px);
  padding-bottom: env(safe-area-inset-bottom, 0px);
  padding-left: env(safe-area-inset-left, 0px);
  padding-right: env(safe-area-inset-right, 0px);
}

:host([data-reduced-motion="1"]) .lb-overlay,
:host([data-reduced-motion="1"]) .lb-shell,
:host([data-reduced-motion="1"]) .lb-dialog,
:host([data-reduced-motion="1"]) * {
  animation: none !important;
  transition: none !important;
}

@media (prefers-reduced-motion: reduce) {
  .lb-overlay,
  .lb-shell,
  .lb-dialog,
  * {
    animation: none !important;
    transition: none !important;
  }
}

@keyframes lb-fade-in {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes lb-rise-in {
  from { opacity: 0; transform: translateY(8px) scale(0.99); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}

/* Header */
.lb-header {
  flex-shrink: 0;
  min-height: 54px;
  padding: 6px 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  border-bottom: 1px solid var(--lb-border);
  background: var(--lb-card-alt);
}

.lb-overlay[data-narrow="1"] .lb-header {
  padding: 6px 8px;
  gap: 6px;
}

.lb-overlay[data-narrow="1"] .lb-ver,
.lb-overlay[data-narrow="1"] .lb-desktop-only,
.lb-overlay[data-mode="compact"] .lb-desktop-only {
  display: none;
}

.lb-overlay[data-narrow="1"] .lb-header-actions .lb-btn {
  padding: 0 10px;
  font-size: 12.5px;
}

.lb-brand {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.lb-title {
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  letter-spacing: 0.02em;
  color: var(--lb-text);
  white-space: nowrap;
}

.lb-ver {
  font-size: 11px;
  font-weight: 600;
  padding: 2px 7px;
  border-radius: 999px;
  background: var(--lb-accent-soft);
  color: var(--lb-accent);
}

.lb-header-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

/* Tabs */
.lb-tabs {
  flex-shrink: 0;
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  border-bottom: 1px solid var(--lb-border);
  background: var(--lb-surface);
}

.lb-tab {
  appearance: none;
  border: none;
  background: transparent;
  color: var(--lb-muted);
  min-height: 46px;
  padding: 0 6px;
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  white-space: nowrap;
  transition: color 140ms ease, background 140ms ease;
}

.lb-tab:hover {
  color: var(--lb-text);
  background: var(--lb-card-alt);
}

.lb-tab[aria-selected="true"] {
  color: var(--lb-accent);
}

.lb-tab[aria-selected="true"]:hover {
  color: var(--lb-accent);
  background: var(--lb-card-alt);
}

.lb-tab[aria-selected="true"]::after {
  content: "";
  position: absolute;
  left: 16%;
  right: 16%;
  bottom: 0;
  height: 2.5px;
  border-radius: 2px 2px 0 0;
  background: var(--lb-accent);
}

/* Scroll body */
.lb-body {
  flex: 1 1 auto;
  min-height: 0;
  min-width: 0;
  width: 100%;
  overflow-y: auto;
  overflow-x: hidden;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.lb-tabpanel {
  min-width: 0;
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.lb-overlay[data-mode="compact"] .lb-body {
  padding: 12px;
  gap: 12px;
}

/* Footer */
.lb-footer {
  flex-shrink: 0;
  min-height: 36px;
  padding: 6px 14px;
  border-top: 1px solid var(--lb-border);
  background: var(--lb-card-alt);
  color: var(--lb-muted);
  font-size: 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}

.lb-overlay[data-short="1"] .lb-footer {
  display: none;
}

/* Cards */
.lb-card {
  min-width: 0;
  max-width: 100%;
  background: var(--lb-card);
  border: 1px solid var(--lb-border);
  border-radius: 12px;
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.lb-card-head {
  min-width: 0;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.lb-card-head > div {
  min-width: 0;
  flex: 1 1 200px;
}

.lb-card-title {
  margin: 0;
  font-size: 14.5px;
  font-weight: 700;
  color: var(--lb-text);
  overflow-wrap: anywhere;
  word-break: break-word;
}

.lb-card-desc {
  margin: 3px 0 0;
  font-size: 12.5px;
  color: var(--lb-muted);
  line-height: 1.5;
  overflow-wrap: anywhere;
  word-break: break-word;
}

/* Metrics grid */
.lb-metrics {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 10px;
  min-width: 0;
}

.lb-metric {
  background: var(--lb-card-alt);
  border: 1px solid var(--lb-border);
  border-radius: 10px;
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.lb-metric-label {
  font-size: 11.5px;
  color: var(--lb-muted);
  overflow-wrap: anywhere;
}

.lb-metric-val {
  font-size: 16px;
  font-weight: 700;
  color: var(--lb-text);
  overflow-wrap: anywhere;
  word-break: break-word;
}

.lb-metric-sub {
  font-size: 11.5px;
  color: var(--lb-text-2);
  overflow-wrap: anywhere;
}

/* Banners */
.lb-banner {
  min-width: 0;
  max-width: 100%;
  border-radius: 10px;
  padding: 10px 12px;
  font-size: 12.5px;
  line-height: 1.5;
  border: 1px solid var(--lb-border);
  background: var(--lb-card-alt);
  color: var(--lb-text-2);
  display: flex;
  flex-direction: column;
  gap: 4px;
  overflow-wrap: anywhere;
  word-break: break-word;
}

.lb-banner[data-tone="info"] {
  background: var(--lb-accent-soft);
  border-color: var(--lb-accent);
  color: var(--lb-text);
}

.lb-banner[data-tone="success"] {
  background: var(--lb-success-soft);
  border-color: var(--lb-success);
  color: var(--lb-text);
}

.lb-banner[data-tone="warn"] {
  background: var(--lb-warn-soft);
  border-color: var(--lb-warn);
  color: var(--lb-text);
}

.lb-banner[data-tone="danger"] {
  background: var(--lb-danger-soft);
  border-color: var(--lb-danger);
  color: var(--lb-text);
}

.lb-banner-title {
  font-weight: 700;
  color: var(--lb-text);
  overflow-wrap: anywhere;
}

/* Badges */
.lb-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  max-width: 100%;
  padding: 3px 8px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 600;
  border: 1px solid var(--lb-border);
  background: var(--lb-card-alt);
  color: var(--lb-text-2);
  overflow-wrap: anywhere;
  word-break: break-word;
}

.lb-badge[data-tone="accent"] {
  background: var(--lb-accent-soft);
  border-color: transparent;
  color: var(--lb-accent);
}

.lb-badge[data-tone="success"] {
  background: var(--lb-success-soft);
  border-color: transparent;
  color: var(--lb-success);
}

.lb-badge[data-tone="warn"] {
  background: var(--lb-warn-soft);
  border-color: transparent;
  color: var(--lb-warn);
}

.lb-badge[data-tone="danger"] {
  background: var(--lb-danger-soft);
  border-color: transparent;
  color: var(--lb-danger);
}

/* Controls — strict >= 44px touch target */
.lb-btn {
  appearance: none;
  min-height: 44px;
  min-width: 44px;
  max-width: 100%;
  padding: 0 14px;
  border-radius: 10px;
  border: 1px solid var(--lb-border);
  background: var(--lb-card-alt);
  color: var(--lb-text);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  white-space: nowrap;
  transition: background 120ms ease, border-color 120ms ease, opacity 120ms ease;
}

.lb-btn:not([data-variant="primary"]):not([data-variant="danger"]):not([data-variant="ghost"]):hover:not(:disabled) {
  border-color: var(--lb-accent);
  background: var(--lb-accent-soft);
  color: var(--lb-text);
}

.lb-btn:disabled {
  opacity: 0.48;
  cursor: not-allowed;
}

.lb-btn[data-variant="primary"] {
  background: var(--lb-accent);
  border-color: var(--lb-accent);
  color: var(--lb-accent-text);
}

.lb-btn[data-variant="primary"]:hover:not(:disabled),
.lb-btn[data-variant="primary"]:active:not(:disabled) {
  background: var(--lb-accent-hover, var(--lb-accent));
  border-color: var(--lb-accent-hover, var(--lb-accent));
  color: var(--lb-accent-text);
}

.lb-btn[data-variant="danger"] {
  background: var(--lb-danger-soft);
  border-color: var(--lb-danger);
  color: var(--lb-danger);
}

.lb-btn[data-variant="danger"]:hover:not(:disabled),
.lb-btn[data-variant="danger"]:active:not(:disabled) {
  background: var(--lb-danger-soft);
  border-color: var(--lb-danger);
  color: var(--lb-text);
}

.lb-btn[data-variant="ghost"] {
  background: transparent;
  border-color: transparent;
}

.lb-btn[data-variant="ghost"]:hover:not(:disabled) {
  background: var(--lb-card-alt);
  border-color: var(--lb-border);
}

.lb-btn[data-applied="1"] {
  background: var(--lb-success-soft);
  border-color: var(--lb-success);
  color: var(--lb-success);
}

/* Health hero & disclosure details (v0.5 OverviewTab) */
.lb-health-hero {
  border-radius: 12px;
  padding: 12px 14px;
  border: 1px solid var(--lb-border);
  background: var(--lb-card-alt);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.lb-health-main {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  flex: 1 1 200px;
}

.lb-health-pill {
  min-width: 72px;
  min-height: 44px;
  padding: 0 12px;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 700;
  background: var(--lb-card);
  border: 1px solid var(--lb-border);
  color: var(--lb-text);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.lb-details {
  margin-top: 2px;
}

.lb-details summary {
  cursor: pointer;
  min-height: 44px;
  padding: 6px 2px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--lb-accent);
  user-select: none;
  box-sizing: border-box;
}

.lb-details-body {
  margin-top: 6px;
  padding: 8px 10px;
  border-radius: 8px;
  background: var(--lb-card);
  border: 1px dashed var(--lb-border);
  font-size: 12px;
  color: var(--lb-text-2);
  line-height: 1.5;
  overflow-wrap: anywhere;
  word-break: break-word;
}

.lb-adv-box {
  background: var(--lb-card);
  border: 1px solid var(--lb-border);
  border-radius: 12px;
  overflow: hidden;
}

.lb-adv-box > summary {
  min-height: 48px;
  padding: 12px 16px;
  cursor: pointer;
  font-weight: 700;
  font-size: 14px;
  color: var(--lb-text);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}

.lb-adv-content {
  padding: 12px 16px 14px;
  border-top: 1px solid var(--lb-border);
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.lb-btn:focus-visible,
.lb-tab:focus-visible,
.lb-input:focus-visible,
.lb-select:focus-visible,
.lb-switch:focus-visible,
.lb-seg-btn:focus-visible,
.lb-dialog-title:focus-visible {
  outline: 2px solid var(--lb-accent);
  outline-offset: 2px;
}

/* Toggle switch (>=44px tap wrapper) */
.lb-switch-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-height: 44px;
  min-width: 0;
}

.lb-switch-row > div {
  min-width: 0;
  flex: 1 1 auto;
}

.lb-switch {
  appearance: none;
  position: relative;
  min-width: 52px;
  min-height: 44px;
  padding: 9px 2px;
  border: none;
  background: transparent;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.lb-switch:disabled {
  opacity: 0.48;
  cursor: not-allowed;
}

.lb-switch-track {
  width: 46px;
  height: 26px;
  border-radius: 999px;
  background: var(--lb-switch-track-off, var(--lb-border));
  position: relative;
  transition: background 150ms ease;
}

.lb-switch[aria-checked="true"] .lb-switch-track {
  background: var(--lb-accent);
}

.lb-switch-thumb {
  position: absolute;
  top: 3px;
  left: 3px;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: var(--lb-switch-thumb-off, #ffffff);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.35);
  transition: transform 150ms ease, background 150ms ease;
}

.lb-switch[aria-checked="true"] .lb-switch-thumb {
  background: var(--lb-switch-thumb-on, var(--lb-accent-text, #062033));
  transform: translateX(20px);
}

.lb-btn[aria-disabled="true"],
.lb-switch[aria-disabled="true"],
.lb-seg-btn[aria-disabled="true"],
.lb-preset-card[aria-disabled="true"] {
  opacity: 0.52;
  cursor: wait;
}

/* Inputs & Form Grid */
.lb-form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  min-width: 0;
}

.lb-overlay[data-mode="compact"] .lb-form-grid {
  grid-template-columns: minmax(0, 1fr);
}

.lb-field {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
  max-width: 100%;
}

.lb-label {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--lb-text-2);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  flex-wrap: wrap;
  min-width: 0;
}

.lb-hint {
  font-size: 11.5px;
  color: var(--lb-muted);
  font-weight: 400;
  overflow-wrap: anywhere;
  word-break: break-word;
}

.lb-input,
.lb-select {
  width: 100%;
  max-width: 100%;
  min-width: 0;
  min-height: 44px;
  padding: 0 12px;
  border-radius: 10px;
  border: 1px solid var(--lb-border);
  background: var(--lb-input);
  color: var(--lb-text);
  font-size: 14px;
  font-family: inherit;
}

.lb-select:disabled,
.lb-input:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.lb-input[aria-invalid="true"] {
  border-color: var(--lb-danger);
}

.lb-toolbar {
  display: flex;
  align-items: stretch;
  gap: 8px;
  flex-wrap: wrap;
  min-width: 0;
}

.lb-toolbar > .lb-input {
  flex: 1 1 200px;
}

/* Segmented control */
.lb-seg {
  display: inline-flex;
  background: var(--lb-card-alt);
  border: 1px solid var(--lb-border);
  border-radius: 10px;
  padding: 2px;
  gap: 2px;
  max-width: 100%;
  flex-wrap: wrap;
}

.lb-seg-btn {
  appearance: none;
  border: none;
  background: transparent;
  color: var(--lb-muted);
  min-height: 44px;
  padding: 0 12px;
  border-radius: 8px;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
}

.lb-seg-btn[aria-pressed="true"] {
  background: var(--lb-accent-soft);
  color: var(--lb-accent);
}

/* Rows / Lists */
.lb-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.lb-row {
  min-width: 0;
  max-width: 100%;
  background: var(--lb-card-alt);
  border: 1px solid var(--lb-border);
  border-radius: 10px;
  padding: 10px 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}

.lb-row-main {
  flex: 1 1 200px;
  min-width: 0;
  max-width: 100%;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.lb-row-top {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  min-width: 0;
  max-width: 100%;
}

.lb-row-name {
  font-size: 13px;
  font-weight: 700;
  color: var(--lb-text);
  min-width: 0;
  max-width: 100%;
  overflow-wrap: anywhere;
  word-break: break-word;
}

.lb-row-key {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 12.5px;
  color: var(--lb-text);
  overflow-wrap: anywhere;
  word-break: break-all;
}

.lb-row-snippet {
  font-size: 12.5px;
  color: var(--lb-text-2);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 100%;
}

.lb-row-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
  flex-wrap: wrap;
}

/* Pagination */
.lb-pager {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}

.lb-pager-info {
  font-size: 12.5px;
  color: var(--lb-muted);
}

/* Typography Preview */
.lb-preview-box {
  background: var(--lb-card-alt);
  border: 1px solid var(--lb-border);
  border-radius: 10px;
  padding: 14px 16px;
  color: var(--lb-text);
  overflow-wrap: anywhere;
  word-break: break-word;
}

/* M1a 性能档位、模块健康条与高对比无障碍增强 */
.lb-preset-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  min-width: 0;
}

.lb-overlay[data-narrow="1"] .lb-preset-grid {
  grid-template-columns: minmax(0, 1fr);
}

.lb-preset-card {
  appearance: none;
  text-align: left;
  min-height: 44px;
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid var(--lb-border);
  background: var(--lb-card-alt);
  color: var(--lb-text);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 3px;
  font-family: inherit;
  transition: border-color 120ms ease, background 120ms ease;
}

.lb-preset-card:hover:not(:disabled) {
  border-color: var(--lb-accent);
  background: var(--lb-accent-soft);
}

.lb-preset-card[aria-pressed="true"] {
  border-color: var(--lb-accent);
  background: var(--lb-accent-soft);
  box-shadow: inset 0 0 0 1px var(--lb-accent);
}

.lb-preset-card:focus-visible {
  outline: 2px solid var(--lb-accent);
  outline-offset: 2px;
}

.lb-preset-title {
  font-size: 13.5px;
  font-weight: 700;
  color: var(--lb-text);
}

.lb-preset-sub {
  font-size: 11.5px;
  color: var(--lb-text-2);
  line-height: 1.4;
  overflow-wrap: anywhere;
}

.lb-mod-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
  gap: 8px;
  min-width: 0;
}

.lb-mod-pill {
  background: var(--lb-card-alt);
  border: 1px solid var(--lb-border);
  border-radius: 8px;
  padding: 7px 9px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.lb-divider {
  height: 1px;
  background: var(--lb-border);
  opacity: 0.45;
  margin: 2px 0;
}

:host([data-theme-mode="high-contrast"]) .lb-btn:focus-visible,
:host([data-theme-mode="high-contrast"]) .lb-tab:focus-visible,
:host([data-theme-mode="high-contrast"]) .lb-input:focus-visible,
:host([data-theme-mode="high-contrast"]) .lb-select:focus-visible,
:host([data-theme-mode="high-contrast"]) .lb-switch:focus-visible,
:host([data-theme-mode="high-contrast"]) .lb-seg-btn:focus-visible,
:host([data-theme-mode="high-contrast"]) .lb-preset-card:focus-visible {
  outline: 3px solid var(--lb-accent);
  outline-offset: 2px;
}

@media (forced-colors: active) {
  .lb-shell,
  .lb-card,
  .lb-btn,
  .lb-preset-card,
  .lb-seg,
  .lb-badge,
  .lb-banner {
    forced-color-adjust: auto;
    border: 1px solid ButtonText;
  }
  .lb-btn:focus-visible,
  .lb-preset-card:focus-visible,
  .lb-tab:focus-visible {
    outline: 2px solid Highlight;
    outline-offset: 2px;
  }
}

/* Secondary modal (Confirm / Hide Preview) — relative to .lb-overlay single coordinate system */
.lb-dialog-backdrop {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 50;
  background: rgba(3, 6, 14, 0.72);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: max(12px, env(safe-area-inset-top, 0px)) max(12px, env(safe-area-inset-right, 0px))
    max(12px, env(safe-area-inset-bottom, 0px)) max(12px, env(safe-area-inset-left, 0px));
  overflow: hidden;
}

.lb-dialog {
  width: min(560px, 100%);
  max-width: 100%;
  max-height: 100%;
  background: var(--lb-surface);
  color: var(--lb-text);
  border: 1px solid var(--lb-border);
  border-radius: 14px;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.6);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  outline: none;
  animation: lb-rise-in 150ms cubic-bezier(0.2, 0.8, 0.2, 1);
}

/* 低高度视口（含软键盘弹出 <= 440px）：切整框单滚动，保留四向安全区，绝不裁切确认/取消按钮 */
.lb-overlay[data-short="1"] .lb-dialog-backdrop {
  align-items: flex-start;
  padding: max(6px, env(safe-area-inset-top, 0px)) max(6px, env(safe-area-inset-right, 0px))
    max(6px, env(safe-area-inset-bottom, 0px)) max(6px, env(safe-area-inset-left, 0px));
}

.lb-overlay[data-short="1"] .lb-dialog {
  overflow-y: auto;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
}

.lb-overlay[data-short="1"] .lb-dialog-body {
  overflow-y: visible;
  flex: 0 0 auto;
}

.lb-dialog-head {
  flex-shrink: 0;
  padding: 12px 16px;
  border-bottom: 1px solid var(--lb-border);
  background: var(--lb-card-alt);
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
  min-width: 0;
}

.lb-dialog-head > div {
  min-width: 0;
  flex: 1 1 auto;
}

.lb-dialog-title {
  margin: 0;
  font-size: 14.5px;
  font-weight: 700;
  color: var(--lb-text);
  overflow-wrap: anywhere;
  word-break: break-word;
  outline: none;
}

.lb-dialog-body {
  flex: 1 1 auto;
  min-height: 0;
  min-width: 0;
  overflow-y: auto;
  overflow-x: hidden;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.lb-dialog-foot {
  flex-shrink: 0;
  padding: 12px 16px;
  border-top: 1px solid var(--lb-border);
  background: var(--lb-card-alt);
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
}

.lb-dialog-btns {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  flex-wrap: wrap;
}

.lb-check-row {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 8px;
  border: 1px solid var(--lb-border);
  background: var(--lb-card-alt);
  cursor: pointer;
  min-height: 44px;
  min-width: 0;
  max-width: 100%;
}

.lb-check-row input[type="checkbox"] {
  width: 20px;
  height: 20px;
  margin-top: 2px;
  accent-color: var(--lb-accent);
  flex-shrink: 0;
}

.lb-empty {
  text-align: center;
  padding: 24px 12px;
  color: var(--lb-muted);
  font-size: 13px;
  overflow-wrap: anywhere;
}

.lb-sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}
`;
function We(n) {
  return Math.min(255, Math.max(0, Math.round(n)));
}
function Ze(n, t, l) {
  const r = (n % 360 + 360) % 360, u = (1 - Math.abs(2 * l - 1)) * t, s = u * (1 - Math.abs(r / 60 % 2 - 1)), c = l - u / 2;
  let i = 0, o = 0, b = 0;
  return r < 60 ? (i = u, o = s) : r < 120 ? (i = s, o = u) : r < 180 ? (o = u, b = s) : r < 240 ? (o = s, b = u) : r < 300 ? (i = s, b = u) : (i = u, b = s), {
    r: We((i + c) * 255),
    g: We((o + c) * 255),
    b: We((b + c) * 255)
  };
}
function Un(n) {
  const t = n.r / 255, l = n.g / 255, r = n.b / 255, u = Math.max(t, l, r), s = Math.min(t, l, r), c = u - s, i = (u + s) / 2;
  if (c === 0) return { h: 0, s: 0, l: i };
  const o = c / (1 - Math.abs(2 * i - 1));
  let b = 0;
  return u === t ? b = 60 * ((l - r) / c % 6) : u === l ? b = 60 * ((r - t) / c + 2) : b = 60 * ((t - l) / c + 4), b < 0 && (b += 360), { h: b, s: o, l: i };
}
function rt(n, t, l) {
  const r = Math.min(1, Math.max(0, l));
  return {
    r: We(n.r * (1 - r) + t.r * r),
    g: We(n.g * (1 - r) + t.g * r),
    b: We(n.b * (1 - r) + t.b * r),
    a: 1
  };
}
function Oe(n) {
  const t = (l) => We(l).toString(16).padStart(2, "0");
  return `#${t(n.r)}${t(n.g)}${t(n.b)}`;
}
function te(n) {
  if (!n) return null;
  const t = n.trim().toLowerCase();
  if (!t || t === "transparent" || t === "none") return null;
  const l = /^#([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(t);
  if (l) {
    const s = l[1];
    if (s.length === 3 || s.length === 4) {
      const p = parseInt(s[0] + s[0], 16), h = parseInt(s[1] + s[1], 16), d = parseInt(s[2] + s[2], 16), v = s.length === 4 ? parseInt(s[3] + s[3], 16) / 255 : 1;
      return { r: p, g: h, b: d, a: v };
    }
    const c = parseInt(s.slice(0, 2), 16), i = parseInt(s.slice(2, 4), 16), o = parseInt(s.slice(4, 6), 16), b = s.length === 8 ? parseInt(s.slice(6, 8), 16) / 255 : 1;
    return { r: c, g: i, b: o, a: b };
  }
  const r = /^rgba?\(\s*([\d.]+)\s*[,\s]\s*([\d.]+)\s*[,\s]\s*([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/.exec(
    t
  );
  if (r) {
    const s = Math.min(255, Math.max(0, Number(r[1]))), c = Math.min(255, Math.max(0, Number(r[2]))), i = Math.min(255, Math.max(0, Number(r[3])));
    let o = 1;
    if (r[4] && (o = r[4].endsWith("%") ? Number(r[4].slice(0, -1)) / 100 : Number(r[4])), [s, c, i, o].every(Number.isFinite))
      return { r: s, g: c, b: i, a: Math.min(1, Math.max(0, o)) };
  }
  const u = /^hsla?\(\s*([-\d.]+)(?:deg)?\s*[,\s]\s*([\d.]+)%\s*[,\s]\s*([\d.]+)%(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/.exec(
    t
  );
  if (u) {
    const s = Number(u[1]), c = Math.min(100, Math.max(0, Number(u[2]))) / 100, i = Math.min(100, Math.max(0, Number(u[3]))) / 100;
    let o = 1;
    if (u[4] && (o = u[4].endsWith("%") ? Number(u[4].slice(0, -1)) / 100 : Number(u[4])), [s, c, i, o].every(Number.isFinite))
      return { ...Ze(s, c, i), a: Math.min(1, Math.max(0, o)) };
  }
  return null;
}
function it(n) {
  const t = (l) => {
    const r = l / 255;
    return r <= 0.03928 ? r / 12.92 : Math.pow((r + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * t(n.r) + 0.7152 * t(n.g) + 0.0722 * t(n.b);
}
function ve(n, t) {
  const l = it(n), r = it(t), u = Math.max(l, r), s = Math.min(l, r);
  return (u + 0.05) / (s + 0.05);
}
const _t = {
  tone: "dark",
  mode: "dark",
  surfaceBg: "#111622",
  cardBg: "#1a2234",
  cardAltBg: "#0f1522",
  border: "#607089",
  textPrimary: "#f1f5f9",
  textSecondary: "#cbd5e1",
  textMuted: "#9fb0c7",
  accent: "#38bdf8",
  accentHover: "#7dd3fc",
  accentSoft: "#102a43",
  accentText: "#062033",
  success: "#6ee7b7",
  successSoft: "#0b2e26",
  warn: "#fcd34d",
  warnSoft: "#332508",
  danger: "#fda4af",
  dangerSoft: "#3b101b",
  backdrop: "rgba(5, 9, 18, 0.72)",
  inputBg: "#0b101c",
  switchTrackOff: "#607089",
  switchThumbOff: "#ffffff",
  switchThumbOn: "#062033",
  fallbackApplied: !0
}, Vn = {
  tone: "light",
  mode: "warm",
  surfaceBg: "#f4ece0",
  cardBg: "#fcf8f1",
  cardAltBg: "#eae0d0",
  border: "#856e57",
  textPrimary: "#241a10",
  textSecondary: "#3d2e1e",
  textMuted: "#574430",
  accent: "#7c471b",
  accentHover: "#5e3412",
  accentSoft: "#e8d7c0",
  accentText: "#fffdf9",
  success: "#176643",
  successSoft: "#d5eadc",
  warn: "#7c4a08",
  warnSoft: "#f4e2bc",
  danger: "#a61b29",
  dangerSoft: "#f6d5d9",
  backdrop: "rgba(28, 20, 12, 0.56)",
  inputBg: "#fffdf9",
  switchTrackOff: "#856e57",
  switchThumbOff: "#fffdf9",
  switchThumbOn: "#fffdf9",
  fallbackApplied: !1
}, Gn = {
  tone: "light",
  mode: "auto",
  surfaceBg: "#f8fafc",
  cardBg: "#ffffff",
  cardAltBg: "#f1f5f9",
  border: "#64748b",
  textPrimary: "#0f172a",
  textSecondary: "#334155",
  textMuted: "#475569",
  accent: "#0369a1",
  accentHover: "#075985",
  accentSoft: "#e0f2fe",
  accentText: "#ffffff",
  success: "#047857",
  successSoft: "#d1fae5",
  warn: "#92400e",
  warnSoft: "#fef3c7",
  danger: "#be123c",
  dangerSoft: "#ffe4e6",
  backdrop: "rgba(15, 23, 42, 0.52)",
  inputBg: "#ffffff",
  switchTrackOff: "#64748b",
  switchThumbOff: "#ffffff",
  switchThumbOn: "#ffffff",
  fallbackApplied: !0
}, rr = {
  tone: "dark",
  mode: "high-contrast",
  surfaceBg: "#000000",
  cardBg: "#0d0f14",
  cardAltBg: "#050608",
  border: "#c4cdd9",
  textPrimary: "#ffffff",
  textSecondary: "#eef2f6",
  textMuted: "#cfd8e3",
  accent: "#ffda44",
  accentHover: "#ffe885",
  accentSoft: "#2b2300",
  accentText: "#000000",
  success: "#5ef2a5",
  successSoft: "#002e17",
  warn: "#ffd24d",
  warnSoft: "#332400",
  danger: "#ff8da1",
  dangerSoft: "#3d0011",
  backdrop: "rgba(0, 0, 0, 0.84)",
  inputBg: "#000000",
  switchTrackOff: "#c4cdd9",
  switchThumbOff: "#000000",
  switchThumbOn: "#000000",
  fallbackApplied: !1
};
function Ut(n) {
  const t = te(n.surfaceBg), l = te(n.cardBg), r = te(n.cardAltBg), u = te(n.border), s = te(n.textPrimary), c = te(n.textSecondary), i = te(n.textMuted), o = te(n.accent), b = te(n.accentHover), p = te(n.accentSoft), h = te(n.accentText), d = te(n.success), v = te(n.successSoft), a = te(n.warn), x = te(n.warnSoft), y = te(n.danger), P = te(n.dangerSoft), T = te(n.switchTrackOff), E = te(n.switchThumbOff), _ = te(n.switchThumbOn);
  if (!t || !l || !r || !u || !s || !c || !i || !o || !b || !p || !h || !d || !v || !a || !x || !y || !P || !T || !E || !_ || t.a < 1 || l.a < 1 || r.a < 1 || o.a < 1 || b.a < 1 || T.a < 1 || E.a < 1 || _.a < 1)
    return !1;
  const H = [t, l, r];
  for (const F of H)
    if (ve(s, F) < 7 || ve(c, F) < 4.5 || ve(i, F) < 4.5) return !1;
  return ve(h, o) >= 4.5 && ve(h, b) >= 4.5 && ve(o, t) >= 4.5 && ve(o, l) >= 4.5 && ve(o, r) >= 4.5 && ve(o, p) >= 4.5 && ve(s, p) >= 4.5 && ve(d, v) >= 4.5 && ve(a, x) >= 4.5 && ve(y, P) >= 4.5 && ve(y, l) >= 4.5 && ve(y, r) >= 4.5 && ve(u, l) >= 3 && ve(u, t) >= 3 && ve(T, l) >= 3 && ve(E, T) >= 3 && ve(_, o) >= 3;
}
function ar(n, t, l, r) {
  const u = t >= 15 && t <= 65, s = n === "light" ? u ? Vn : Gn : _t, c = n === "light" ? Math.min(0.24, l * 0.45) : Math.min(0.28, l * 0.5), i = te(s.surfaceBg), o = te(s.cardBg), b = te(s.cardAltBg), p = te(s.border), h = te(s.inputBg), d = {
    ...Ze(t, Math.min(0.45, Math.max(0.18, l)), n === "light" ? 0.88 : 0.16)
  }, v = {
    ...Ze(t, Math.min(0.32, Math.max(0.14, l * 0.7)), 0.46)
  }, a = rt(p, v, 0.45), x = Oe(a), y = it(a) > 0.35 ? "#000000" : "#ffffff", P = (E, _, H, F) => ({
    ...s,
    mode: "auto",
    surfaceBg: Oe(rt(i, d, c)),
    cardBg: Oe(rt(o, d, c * 0.75)),
    cardAltBg: Oe(rt(b, d, c)),
    border: x,
    inputBg: Oe(rt(h, d, c * 0.5)),
    accent: E,
    accentHover: _,
    accentSoft: H,
    accentText: F,
    switchTrackOff: x,
    switchThumbOff: y,
    switchThumbOn: F,
    fallbackApplied: !1
  });
  if (r) {
    const E = Un(r);
    if (E.s >= 0.16) {
      const _ = Math.min(0.75, Math.max(0.42, E.s)), H = Math.min(0.78, Math.max(0.45, E.s)), F = Math.min(0.45, Math.max(0.2, E.s * 0.65)), J = {
        ...Ze(E.h, F, n === "light" ? 0.86 : 0.17)
      }, k = n === "light" ? "#ffffff" : "#08121f", A = n === "light" ? [0.3, 0.27, 0.24, 0.21, 0.18] : [0.68, 0.72, 0.76, 0.8];
      for (const B of A) {
        const $ = { ...Ze(E.h, _, B) }, w = n === "light" ? Math.max(0.14, B - 0.06) : Math.min(0.86, B + 0.08), O = { ...Ze(E.h, H, w) }, S = P(Oe($), Oe(O), Oe(J), k);
        if (Ut(S))
          return S;
      }
    }
  }
  const T = P(s.accent, s.accentHover, s.accentSoft, s.accentText);
  return Ut(T) ? T : null;
}
function sr(n, t = "auto") {
  if (t === "dark") return { ..._t, mode: "dark", fallbackApplied: !1 };
  if (t === "warm") return { ...Vn, mode: "warm", fallbackApplied: !1 };
  if (t === "high-contrast") return { ...rr, mode: "high-contrast", fallbackApplied: !1 };
  const l = n.blurTint ?? n.bodyBg, r = n.bodyText;
  let u = "dark";
  l && l.a >= 0.3 ? u = it(l) > 0.45 ? "light" : "dark" : r && (u = it(r) < 0.35 ? "light" : "dark");
  const s = l ?? n.border ?? n.quote ?? n.em, c = s ? Un(s) : null, i = n.quote ?? n.em ?? (c && c.s >= 0.18 ? s : null);
  if (c && c.s >= 0.12) {
    const p = ar(u, c.h, c.s, i);
    if (p) return p;
  }
  const o = u === "light" ? Gn : _t;
  if (!l || l.a < 0.95 || n.hasBgLayerImage)
    return { ...o, mode: "auto", fallbackApplied: !0 };
  const b = {
    ...o,
    mode: "auto",
    surfaceBg: `rgb(${Math.round(l.r)}, ${Math.round(l.g)}, ${Math.round(l.b)})`,
    fallbackApplied: !1
  };
  return Ut(b) ? b : { ...o, mode: "auto", fallbackApplied: !0 };
}
function ir(n) {
  return {
    "--lb-surface": n.surfaceBg,
    "--lb-card": n.cardBg,
    "--lb-card-alt": n.cardAltBg,
    "--lb-border": n.border,
    "--lb-text": n.textPrimary,
    "--lb-text-2": n.textSecondary,
    "--lb-muted": n.textMuted,
    "--lb-accent": n.accent,
    "--lb-accent-hover": n.accentHover,
    "--lb-accent-soft": n.accentSoft,
    "--lb-accent-text": n.accentText,
    "--lb-success": n.success,
    "--lb-success-soft": n.successSoft,
    "--lb-warn": n.warn,
    "--lb-warn-soft": n.warnSoft,
    "--lb-danger": n.danger,
    "--lb-danger-soft": n.dangerSoft,
    "--lb-backdrop": n.backdrop,
    "--lb-input": n.inputBg,
    "--lb-switch-track-off": n.switchTrackOff,
    "--lb-switch-thumb-off": n.switchThumbOff,
    "--lb-switch-thumb-on": n.switchThumbOn
  };
}
function Wn(n, t) {
  return n >= 820 && t > 0 && n / t >= 1.1 ? "desktop" : "compact";
}
function or(n, t, l) {
  return !(Wn(n, t) !== "desktop" || Math.min(n, t) < 500 || l?.coarsePointer && !l.canHover && !l.anyFinePointer);
}
function dt(n) {
  if (!n) return 0;
  const t = Number(n.trim().replace(/px$/i, ""));
  return Number.isFinite(t) ? t : 0;
}
function Cn(n) {
  if (!n) return { hasTransform: !1, scaleX: 1, scaleY: 1, tx: 0, ty: 0 };
  let t = !1, l = 1, r = 1, u = 0, s = 0;
  const c = n.translate?.trim();
  if (c && c !== "none") {
    const b = c.split(/\s+/);
    u += dt(b[0]), s += dt(b[1]), t = !0;
  }
  const i = n.scale?.trim();
  if (i && i !== "none") {
    const b = i.split(/\s+/).map(Number), p = b[0], h = b[1] ?? p;
    p && Number.isFinite(p) && p > 0.01 && (l *= p), h && Number.isFinite(h) && h > 0.01 && (r *= h), t = !0;
  }
  const o = n.transform?.trim();
  if (o && o !== "none") {
    t = !0;
    const b = /^matrix\(\s*([^)]+)\s*\)$/.exec(o);
    if (b) {
      const p = b[1].split(",").map((h) => Number(h.trim()));
      if (p.length === 6 && p.every(Number.isFinite)) {
        const h = Math.hypot(p[0], p[1]), d = Math.hypot(p[2], p[3]);
        h > 0.01 && (l *= h), d > 0.01 && (r *= d), u += p[4], s += p[5];
      }
    } else {
      const p = /^matrix3d\(\s*([^)]+)\s*\)$/.exec(o);
      if (p) {
        const h = p[1].split(",").map((d) => Number(d.trim()));
        if (h.length === 16 && h.every(Number.isFinite)) {
          const d = Math.hypot(h[0], h[1], h[2]), v = Math.hypot(h[4], h[5], h[6]);
          d > 0.01 && (l *= d), v > 0.01 && (r *= v), u += h[12], s += h[13];
        }
      } else {
        const h = /scale\(\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/.exec(o);
        if (h) {
          const v = Number(h[1]), a = h[2] !== void 0 ? Number(h[2]) : v;
          Number.isFinite(v) && v > 0.01 && (l *= v), Number.isFinite(a) && a > 0.01 && (r *= a);
        }
        const d = /translate\(\s*([^,)]+)(?:\s*,\s*([^)]+))?\s*\)/.exec(o);
        d && (u += dt(d[1]), s += dt(d[2]));
      }
    }
  }
  return { hasTransform: t, scaleX: l, scaleY: r, tx: u, ty: s };
}
function Sn(n) {
  return Math.round(n * 100) / 100;
}
function Tn(n) {
  return Math.round(n * 1e4) / 1e4;
}
function ut(n) {
  return !Number.isFinite(n) || n < 0.05 || n > 20 || Math.abs(n - 1) < 5e-4 ? 1 : n;
}
function Vt(n = window, t = document, l) {
  const r = n.visualViewport, u = t.documentElement, s = [n.innerWidth, u?.clientWidth, r?.width].filter(
    (_) => typeof _ == "number" && Number.isFinite(_) && _ > 0
  ), c = s.length > 0 ? Math.min(...s) : 360, i = r && Number.isFinite(r.height) && r.height > 0 ? r.height : n.innerHeight > 0 ? n.innerHeight : u?.clientHeight > 0 ? u.clientHeight : 640, o = r && Number.isFinite(r.offsetTop) ? r.offsetTop : 0, b = r && Number.isFinite(r.offsetLeft) ? r.offsetLeft : 0;
  let p = o, h = b, d = 1, v = 1, a = !1;
  if (l && l.isConnected)
    try {
      const _ = l.getBoundingClientRect();
      if (Number.isFinite(_.width) && _.width > 1 && Number.isFinite(_.height) && _.height > 1) {
        const H = ut(_.width / 100), F = ut(_.height / 100);
        h = (b - _.left) / H, p = (o - _.top) / F, d = 1 / H, v = 1 / F, a = !0;
      }
    } catch {
    }
  if (!a)
    try {
      const _ = Cn(u ? n.getComputedStyle(u) : null), H = Cn(t.body ? n.getComputedStyle(t.body) : null);
      if (_.hasTransform || H.hasTransform) {
        const F = ut(_.scaleX * H.scaleX), J = ut(_.scaleY * H.scaleY);
        let k = 0, A = 0;
        if (_.hasTransform && !H.hasTransform && u) {
          const B = u.getBoundingClientRect();
          k = B.left, A = B.top;
        } else if (!_.hasTransform && H.hasTransform && t.body) {
          const B = t.body.getBoundingClientRect();
          k = B.left, A = B.top;
        } else
          k = _.tx + H.tx * _.scaleX, A = _.ty + H.ty * _.scaleY;
        h = (b - k) / F, p = (o - A) / J, d = 1 / F, v = 1 / J;
      }
    } catch {
    }
  const x = (_) => {
    try {
      return !!n.matchMedia?.(_)?.matches;
    } catch {
      return !1;
    }
  }, y = x("(prefers-reduced-motion: reduce)"), P = Math.round(c), T = Math.round(i), E = or(P, T, {
    coarsePointer: x("(pointer: coarse)"),
    canHover: x("(hover: hover)") || x("(any-hover: hover)"),
    anyFinePointer: x("(pointer: fine)") || x("(any-pointer: fine)")
  });
  return {
    width: P,
    height: T,
    offsetTop: Sn(p),
    offsetLeft: Sn(h),
    invScaleX: Tn(d),
    invScaleY: Tn(v),
    mode: Wn(P, T),
    narrow: P < 420,
    short: T <= 440,
    commandPaletteEligible: E,
    reducedMotion: y
  };
}
function cr(n, t = window, l = document, r) {
  let u = null, s = !1, c = !1;
  const i = () => {
    s = !1, u = null, c || n(Vt(t, l, r));
  }, o = () => {
    if (!(c || s))
      if (s = !0, typeof t.requestAnimationFrame == "function") {
        const y = t.requestAnimationFrame(i);
        s && (u = y);
      } else
        i();
  }, b = t.matchMedia?.("(prefers-reduced-motion: reduce)"), p = () => o();
  t.addEventListener("resize", o, { passive: !0 }), t.addEventListener("orientationchange", o, { passive: !0 }), t.addEventListener("scroll", o, { passive: !0 }), t.visualViewport?.addEventListener("resize", o, { passive: !0 }), t.visualViewport?.addEventListener("scroll", o, { passive: !0 }), b?.addEventListener?.("change", p);
  let h = null, d = null, v = null, a = null;
  const x = () => {
    if (typeof MutationObserver > "u") return;
    const y = et(l, "custom-style");
    y !== a && (v?.disconnect(), v = null, a = y, y && (v = new MutationObserver(() => o()), v.observe(y, {
      childList: !0,
      characterData: !0,
      subtree: !0,
      attributes: !0
    })));
  };
  return typeof MutationObserver < "u" && (h = new MutationObserver(() => o()), l.documentElement && h.observe(l.documentElement, {
    attributes: !0,
    attributeFilter: ["style", "class"]
  }), l.body && h.observe(l.body, {
    attributes: !0,
    attributeFilter: ["style", "class"]
  }), x(), l.head && (d = new MutationObserver(() => {
    x(), o();
  }), d.observe(l.head, { childList: !0 }))), l.documentElement?.addEventListener("transitionend", o, { passive: !0 }), l.body?.addEventListener("transitionend", o, { passive: !0 }), n(Vt(t, l, r)), () => {
    c = !0, u !== null && typeof t.cancelAnimationFrame == "function" && t.cancelAnimationFrame(u), h?.disconnect(), d?.disconnect(), v?.disconnect(), a = null, l.documentElement?.removeEventListener("transitionend", o), l.body?.removeEventListener("transitionend", o), t.removeEventListener("resize", o), t.removeEventListener("orientationchange", o), t.removeEventListener("scroll", o), t.visualViewport?.removeEventListener("resize", o), t.visualViewport?.removeEventListener("scroll", o), b?.removeEventListener?.("change", p);
  };
}
function Lt(n, t) {
  if (!n) return !1;
  try {
    const r = t.getComputedStyle(n).backgroundImage?.trim() ?? "";
    return r !== "" && r !== "none";
  } catch {
    return !1;
  }
}
function dr(n = window, t = document, l = "auto") {
  try {
    const r = n.getComputedStyle(t.documentElement), u = t.body ? n.getComputedStyle(t.body) : null, s = (i) => {
      const o = r.getPropertyValue(i)?.trim() ?? "";
      return o || (u?.getPropertyValue?.(i)?.trim() ?? "");
    }, c = Lt(t.body, n) || Lt(et(t, "bg1"), n) || Lt(et(t, "bg_custom"), n);
    return sr(
      {
        blurTint: te(s("--SmartThemeBlurTintColor")),
        bodyBg: te(u?.backgroundColor ?? ""),
        bodyText: te(s("--SmartThemeBodyColor")),
        border: te(s("--SmartThemeBorderColor")),
        quote: te(s("--SmartThemeQuoteColor")),
        em: te(s("--SmartThemeEmColor")),
        shadow: te(s("--SmartThemeShadowColor")),
        hasBgLayerImage: c
      },
      l
    );
  } catch {
    return _t;
  }
}
const En = `${mt.prefix}-modal-host`, Dt = `data-${mt.prefix}-owner`;
function Nt(n) {
  if (!n || !n.isConnected || n.hidden || n.hasAttribute("disabled") || typeof n.focus != "function") return !1;
  const t = n.ownerDocument.defaultView;
  let l = n;
  for (; l; ) {
    if (l.hidden || l.inert) return !1;
    const u = t?.getComputedStyle(l);
    if (u && (u.display === "none" || u.visibility === "hidden")) return !1;
    l = l.parentElement;
  }
  if (!!(t && t.innerWidth > 0) && typeof n.getBoundingClientRect == "function" && n.ownerDocument.body.getBoundingClientRect().width > 0) {
    const u = n.getBoundingClientRect();
    if (u.width <= 0 || u.height <= 0) return !1;
  }
  return !0;
}
function hr(n, t = window, l = document) {
  let r = !1, u = !1, s = null, c = null, i = null, o = null, b = null, p = null, h = null, d = null;
  const v = () => {
    const k = n.getState();
    return k.mode === "normal" ? k.fluidity.perf.preferences.themeMode : "auto";
  }, a = (k) => {
    if (!s) return;
    p = k;
    const A = v(), B = dr(t, l, A), $ = ir(B);
    for (const [w, O] of Object.entries($))
      s.style.setProperty(w, O);
    s.setAttribute("data-theme-mode", B.mode), s.setAttribute("data-theme-tone", B.tone), s.style.setProperty("--lb-vw", `${k.width}px`), s.style.setProperty("--lb-vh", `${k.height}px`), s.style.setProperty("--lb-top", `${k.offsetTop}px`), s.style.setProperty("--lb-left", `${k.offsetLeft}px`), s.style.setProperty("--lb-inv-sx", String(k.invScaleX)), s.style.setProperty("--lb-inv-sy", String(k.invScaleY)), k.reducedMotion ? s.setAttribute("data-reduced-motion", "1") : s.removeAttribute("data-reduced-motion");
  };
  let x = !1;
  const y = (k) => {
    if (!x) {
      x = !0;
      try {
        k();
      } finally {
        x = !1;
      }
    }
  }, P = (k) => {
    if (!r || !s) return;
    const A = k.target;
    A && (A === s || s.contains(A)) || y(() => d?.focusActiveLayer());
  }, T = (k) => {
    r && y(() => d?.enforceTopmostFocus(k.target));
  }, E = (k) => {
    if (!r || !s || k.isComposing || k.keyCode === 229 || (typeof k.composedPath == "function" ? k.composedPath() : []).includes(s) || k.target === s) return;
    const $ = l.activeElement, w = !$ || $ === l.body || $ === l.documentElement || $ === s && !c?.activeElement;
    if (k.key === "Escape" && w) {
      k.preventDefault(), k.stopImmediatePropagation(), d?.handleExternalEscape();
      return;
    }
    w && (k.key === "Tab" || k.key === "Enter" && (k.ctrlKey || k.metaKey || k.altKey)) && (k.preventDefault(), k.stopImmediatePropagation(), y(() => d?.focusActiveLayer()));
  }, _ = (k) => {
    !i || !c || !r || (a(k), dn(
      Ln(nr, {
        controller: n,
        viewport: k,
        shadowRoot: c,
        onClose: F,
        registerLayerHandlers: (A) => {
          d = A;
        }
      }),
      i
    ));
  }, H = (k) => {
    if (u || r) return;
    const A = et(l, En);
    if (A && A.getAttribute(Dt) !== "1")
      return;
    if (A && A.remove(), k !== void 0)
      h = k;
    else {
      let Q = l.activeElement;
      for (; Q && Q.shadowRoot?.activeElement; )
        Q = Q.shadowRoot.activeElement;
      h = Q && typeof Q.focus == "function" ? Q : null;
    }
    const B = l.createElement("div");
    B.id = En, B.setAttribute(Dt, "1");
    const $ = B.attachShadow({ mode: "open" }), w = l.createElement("style");
    w.textContent = lr;
    const O = l.createElement("div");
    O.className = "lb-vp-probe", O.setAttribute("aria-hidden", "true");
    const S = l.createElement("div");
    S.className = "lb-mount-root", $.appendChild(w), $.appendChild(O), $.appendChild(S);
    const z = l.body ?? l.documentElement;
    if (!z) return;
    z.appendChild(B), s = B, c = $, i = S, r = !0, l.addEventListener("focusin", P, !0), $.addEventListener("focusin", T, !0), t.addEventListener("keydown", E, !0);
    const Z = Vt(t, l, O);
    _(Z), o = cr((Q) => _(Q), t, l, O);
    let oe = v();
    b = n.subscribe((Q) => {
      const pe = Q.mode === "normal" ? Q.fluidity.perf.preferences.themeMode : "auto";
      pe !== oe && p && (oe = pe, a(p));
    });
  }, F = () => {
    if (!r) return;
    r = !1, l.removeEventListener("focusin", P, !0), c?.removeEventListener("focusin", T, !0), t.removeEventListener("keydown", E, !0), o && (o(), o = null), b && (b(), b = null), p = null, i && dn(null, i), s && s.getAttribute(Dt) === "1" && s.isConnected && s.remove(), s = null, c = null, i = null, d = null;
    const k = h;
    h = null;
    const A = typeof k == "function" ? k() : k;
    if (Nt(A) && (A.focus(), l.activeElement === A))
      return;
    const B = et(l, "extensions-settings-button");
    if (B instanceof HTMLElement) {
      for (const w of [
        B.querySelector(":scope > .drawer-toggle > .drawer-icon"),
        B.querySelector(":scope > .drawer-toggle, :scope > button"),
        B
      ])
        if (Nt(w) && (w.focus(), l.activeElement === w))
          return;
    }
    const $ = et(l, "extensionsMenuButton");
    $ instanceof HTMLElement && Nt($) && $.focus();
  };
  return {
    open: H,
    close: F,
    isOpen: () => r,
    destroy: () => {
      u || (F(), u = !0);
    }
  };
}
export {
  hr as createShadowPanelHost
};
