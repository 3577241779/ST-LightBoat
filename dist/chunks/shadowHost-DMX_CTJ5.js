import { a as Ce } from "./roots-sY3G9w5n.js";
import { a as Y, L as Ke } from "./contract-Chm80AUm.js";
import { f as K, a as hn, b as fn, c as mn, d as vn, e as gn, g as nt, h as yn, i as _n, j as Vt, k as wt, l as kt, m as Ut, n as St, o as xn, p as ue, q as wn, r as kn, s as Sn } from "./copy-c5B7E_tP.js";
var We, Q, jt, fe, Ct, Gt, Wt, rt, Fe, Pe, Qt, vt, dt, ut, qe = {}, Ve = [], Cn = /acit|ex(?:s|g|n|p|$)|rph|grid|ows|mnc|ntw|ine[ch]|zoo|^ord|itera/i, Qe = Array.isArray;
function be(n, e) {
  for (var r in e) n[r] = e[r];
  return n;
}
function gt(n) {
  n && n.parentNode && n.parentNode.removeChild(n);
}
function Yt(n, e, r) {
  var s, a, l, o = {};
  for (l in e) l == "key" ? s = e[l] : l == "ref" ? a = e[l] : o[l] = e[l];
  if (arguments.length > 2 && (o.children = arguments.length > 3 ? We.call(arguments, 2) : r), typeof n == "function" && n.defaultProps != null) for (l in n.defaultProps) o[l] === void 0 && (o[l] = n.defaultProps[l]);
  return De(n, o, s, a, null);
}
function De(n, e, r, s, a) {
  var l = { type: n, props: e, key: r, ref: s, __k: null, __: null, __b: 0, __e: null, __c: null, constructor: void 0, __v: a ?? ++jt, __i: -1, __u: 0 };
  return a == null && Q.vnode != null && Q.vnode(l), l;
}
function re(n) {
  return n.children;
}
function Oe(n, e) {
  this.props = n, this.context = e;
}
function ye(n, e) {
  if (e == null) return n.__ ? ye(n.__, n.__i + 1) : null;
  for (var r; e < n.__k.length; e++) if ((r = n.__k[e]) != null && r.__e != null) return r.__e;
  return typeof n.type == "function" ? ye(n) : null;
}
function Tn(n) {
  if (n.__P && n.__d) {
    var e = n.__v, r = e.__e, s = [], a = [], l = be({}, e);
    l.__v = e.__v + 1, Q.vnode && Q.vnode(l), yt(n.__P, l, e, n.__n, n.__P.namespaceURI, 32 & e.__u ? [r] : null, s, r ?? ye(e), !!(32 & e.__u), a), l.__v = e.__v, l.__.__k[l.__i] = l, tn(s, l, a), e.__e = e.__ = null, l.__e != r && Jt(l);
  }
}
function Jt(n) {
  if ((n = n.__) != null && n.__c != null) return n.__e = n.__c.base = null, n.__k.some(function(e) {
    if (e != null && e.__e != null) return n.__e = n.__c.base = e.__e;
  }), Jt(n);
}
function Tt(n) {
  (!n.__d && (n.__d = !0) && fe.push(n) && !Ue.__r++ || Ct != Q.debounceRendering) && ((Ct = Q.debounceRendering) || Gt)(Ue);
}
function Ue() {
  try {
    for (var n, e = 1; fe.length; ) fe.length > e && fe.sort(Wt), n = fe.shift(), e = fe.length, Tn(n);
  } finally {
    fe.length = Ue.__r = 0;
  }
}
function Xt(n, e, r, s, a, l, o, b, d, u, c) {
  var p, i, h, x, k, g, T = s && s.__k || Ve, y = e.length;
  for (d = Mn(r, e, T, d, y), p = 0; p < y; p++) (h = r.__k[p]) != null && (i = h.__i != -1 && T[h.__i] || qe, h.__i = p, g = yt(n, h, i, a, l, o, b, d, u, c), x = h.__e, h.ref && i.ref != h.ref && (i.ref && _t(i.ref, null, h), c.push(h.ref, h.__c || x, h)), k == null && x != null && (k = x), 4 & h.__u ? (d = Zt(h, d, n), i.__e && (i.__e = null)) : typeof h.type == "function" && g !== void 0 ? d = g : x && (d = x.nextSibling), h.__u &= -7);
  return r.__e = k, d;
}
function Mn(n, e, r, s, a) {
  var l, o, b, d, u, c = r.length, p = c, i = 0;
  for (n.__k = new Array(a), l = 0; l < a; l++) (o = e[l]) != null && typeof o != "boolean" && typeof o != "function" ? (typeof o == "string" || typeof o == "number" || typeof o == "bigint" || o.constructor == String ? o = n.__k[l] = De(null, o, null, null, null) : Qe(o) ? o = n.__k[l] = De(re, { children: o }, null, null, null) : o.constructor === void 0 && o.__b > 0 ? o = n.__k[l] = De(o.type, o.props, o.key, o.ref ? o.ref : null, o.__v) : n.__k[l] = o, d = l + i, o.__ = n, o.__b = n.__b + 1, b = null, (u = o.__i = En(o, r, d, p)) != -1 && (p--, (b = r[u]) && (b.__u |= 2)), b == null || b.__v == null ? (u == -1 && (a > c ? i-- : a < c && i++), typeof o.type != "function" && (o.__u |= 4)) : u != d && (u == d - 1 ? i-- : u == d + 1 ? i++ : (u > d ? i-- : i++, o.__u |= 4))) : n.__k[l] = null;
  if (p) for (l = 0; l < c; l++) (b = r[l]) != null && (2 & b.__u) == 0 && (b.__e == s && (s = ye(b)), rn(b, b));
  return s;
}
function Zt(n, e, r) {
  var s, a;
  if (typeof n.type == "function") {
    for (s = n.__k, a = 0; s && a < s.length; a++) s[a] && (s[a].__ = n, e = Zt(s[a], e, r));
    return e;
  }
  n.__e != e && (e && n.type && !e.parentNode && (e = ye(n)), e = r.insertBefore(n.__e, e || null));
  do
    e = e && e.nextSibling;
  while (e != null && e.nodeType == 8);
  return e;
}
function En(n, e, r, s) {
  var a, l, o, b = n.key, d = n.type, u = e[r], c = u != null && (2 & u.__u) == 0;
  if (u === null && b == null || c && b == u.key && d == u.type) return r;
  if (s > (c ? 1 : 0)) {
    for (a = r - 1, l = r + 1; a >= 0 || l < e.length; ) if ((u = e[o = a >= 0 ? a-- : l++]) != null && (2 & u.__u) == 0 && b == u.key && d == u.type) return o;
  }
  return -1;
}
function Mt(n, e, r) {
  e[0] == "-" ? n.setProperty(e, r ?? "") : n[e] = r == null ? "" : typeof r != "number" || Cn.test(e) ? r : r + "px";
}
function $e(n, e, r, s, a) {
  var l, o;
  e: if (e == "style") if (typeof r == "string") n.style.cssText = r;
  else {
    if (typeof s == "string" && (n.style.cssText = s = ""), s) for (e in s) r && e in r || Mt(n.style, e, "");
    if (r) for (e in r) s && r[e] == s[e] || Mt(n.style, e, r[e]);
  }
  else if (e[0] == "o" && e[1] == "n") l = e != (e = e.replace(Qt, "$1")), o = e.toLowerCase(), e = o in n || e == "onFocusOut" || e == "onFocusIn" ? o.slice(2) : e.slice(2), n.l || (n.l = {}), n.l[e + l] = r, r ? s ? r[Pe] = s[Pe] : (r[Pe] = vt, n.addEventListener(e, l ? ut : dt, l)) : n.removeEventListener(e, l ? ut : dt, l);
  else {
    if (a == "http://www.w3.org/2000/svg") e = e.replace(/xlink(H|:h)/, "h").replace(/sName$/, "s");
    else if (e != "width" && e != "height" && e != "href" && e != "list" && e != "form" && e != "tabIndex" && e != "download" && e != "rowSpan" && e != "colSpan" && e != "role" && e != "popover" && e in n) try {
      n[e] = r ?? "";
      break e;
    } catch {
    }
    typeof r == "function" || (r == null || r === !1 && e[4] != "-" ? n.removeAttribute(e) : n.setAttribute(e, e == "popover" && r == 1 ? "" : r));
  }
}
function Et(n) {
  return function(e) {
    if (this.l) {
      var r = this.l[e.type + n];
      if (e[Fe] == null) e[Fe] = vt++;
      else if (e[Fe] < r[Pe]) return;
      return r(Q.event ? Q.event(e) : e);
    }
  };
}
function yt(n, e, r, s, a, l, o, b, d, u) {
  var c, p, i, h, x, k, g, T, y, M, E, N, L, w, v, A, H = e.type;
  if (e.constructor !== void 0) return null;
  128 & r.__u && (d = !!(32 & r.__u), l = [b = e.__e = r.__e]), (c = Q.__b) && c(e);
  e: if (typeof H == "function") {
    p = o.length;
    try {
      if (y = e.props, M = H.prototype && H.prototype.render, E = (c = H.contextType) && s[c.__c], N = c ? E ? E.props.value : c.__ : s, r.__c ? T = (i = e.__c = r.__c).__ = i.__E : (M ? e.__c = i = new H(y, N) : (e.__c = i = new Oe(y, N), i.constructor = H, i.render = Pn), E && E.sub(i), i.state || (i.state = {}), i.__n = s, h = i.__d = !0, i.__h = [], i._sb = []), M && i.__s == null && (i.__s = i.state), M && H.getDerivedStateFromProps != null && (i.__s == i.state && (i.__s = be({}, i.__s)), be(i.__s, H.getDerivedStateFromProps(y, i.__s))), x = i.props, k = i.state, i.__v = e, h) M && H.getDerivedStateFromProps == null && i.componentWillMount != null && i.componentWillMount(), M && i.componentDidMount != null && i.__h.push(i.componentDidMount);
      else {
        if (M && H.getDerivedStateFromProps == null && y !== x && i.componentWillReceiveProps != null && i.componentWillReceiveProps(y, N), e.__v == r.__v || !i.__e && i.shouldComponentUpdate != null && i.shouldComponentUpdate(y, i.__s, N) === !1) {
          e.__v != r.__v && (i.props = y, i.state = i.__s, i.__d = !1), e.__e = r.__e, e.__k = r.__k, e.__k.some(function($) {
            $ && ($.__ = e);
          }), Ve.push.apply(i.__h, i._sb), i._sb = [], i.__h.length && o.push(i), b = ye(r);
          break e;
        }
        i.componentWillUpdate != null && i.componentWillUpdate(y, i.__s, N), M && i.componentDidUpdate != null && i.__h.push(function() {
          i.componentDidUpdate(x, k, g);
        });
      }
      if (i.context = N, i.props = y, i.__P = n, i.__e = !1, L = Q.__r, w = 0, M) i.state = i.__s, i.__d = !1, L && L(e), c = i.render(i.props, i.state, i.context), Ve.push.apply(i.__h, i._sb), i._sb = [];
      else do
        i.__d = !1, L && L(e), c = i.render(i.props, i.state, i.context), i.state = i.__s;
      while (i.__d && ++w < 25);
      i.state = i.__s, i.getChildContext != null && (s = be(be({}, s), i.getChildContext())), M && !h && i.getSnapshotBeforeUpdate != null && (g = i.getSnapshotBeforeUpdate(x, k)), v = c != null && c.type === re && c.key == null ? nn(c.props.children) : c, b = Xt(n, Qe(v) ? v : [v], e, r, s, a, l, o, b, d, u), i.base = e.__e, e.__u &= -161, i.__h.length && o.push(i), T && (i.__E = i.__ = null);
    } catch ($) {
      if (o.length = p, e.__v = null, d || l != null) {
        if ($.then) {
          for (e.__u |= d ? 160 : 128; b && b.nodeType == 8 && b.nextSibling; ) b = b.nextSibling;
          l != null && (l[l.indexOf(b)] = null), e.__e = b;
        } else if (l != null) for (A = l.length; A--; ) gt(l[A]);
      } else e.__e = r.__e;
      e.__k == null && (e.__k = r.__k || []), $.then || en(e), Q.__e($, e, r);
    }
  } else l == null && e.__v == r.__v ? (e.__k = r.__k, e.__e = r.__e) : b = e.__e = Rn(r.__e, e, r, s, a, l, o, d, u);
  return (c = Q.diffed) && c(e), 128 & e.__u ? void 0 : b;
}
function en(n) {
  n && (n.__c && (n.__c.__e = !0), n.__k && n.__k.some(en));
}
function tn(n, e, r) {
  for (var s = 0; s < r.length; s++) _t(r[s], r[++s], r[++s]);
  Q.__c && Q.__c(e, n), n.some(function(a) {
    try {
      n = a.__h, a.__h = [], n.some(function(l) {
        l.call(a);
      });
    } catch (l) {
      Q.__e(l, a.__v);
    }
  });
}
function nn(n) {
  return typeof n != "object" || n == null || n.__b > 0 ? n : Qe(n) ? n.map(nn) : n.constructor !== void 0 ? null : be({}, n);
}
function Rn(n, e, r, s, a, l, o, b, d) {
  var u, c, p, i, h, x, k, g = r.props || qe, T = e.props, y = e.type;
  if (y == "svg" ? a = "http://www.w3.org/2000/svg" : y == "math" ? a = "http://www.w3.org/1998/Math/MathML" : a || (a = "http://www.w3.org/1999/xhtml"), l != null) {
    for (u = 0; u < l.length; u++) if ((h = l[u]) && "setAttribute" in h == !!y && (y ? h.localName == y : h.nodeType == 3)) {
      n = h, l[u] = null;
      break;
    }
  }
  if (n == null) {
    if (y == null) return document.createTextNode(T);
    n = document.createElementNS(a, y, T.is && T), b && (Q.__m && Q.__m(e, l), b = !1), l = null;
  }
  if (y == null) g === T || b && n.data == T || (n.data = T);
  else {
    if (l = y == "textarea" && T.defaultValue != null ? null : l && We.call(n.childNodes), !b && l != null) for (g = {}, u = 0; u < n.attributes.length; u++) g[(h = n.attributes[u]).name] = h.value;
    for (u in g) h = g[u], u == "dangerouslySetInnerHTML" ? p = h : u == "children" || u in T || u == "value" && "defaultValue" in T || u == "checked" && "defaultChecked" in T || $e(n, u, null, h, a);
    for (u in T) h = T[u], u == "children" ? i = h : u == "dangerouslySetInnerHTML" ? c = h : u == "value" ? x = h : u == "checked" ? k = h : b && typeof h != "function" || g[u] === h || $e(n, u, h, g[u], a);
    if (c) b || p && (c.__html == p.__html || c.__html == n.innerHTML) || (n.innerHTML = c.__html), e.__k = [];
    else if (p && (n.innerHTML = ""), Xt(e.type == "template" ? n.content : n, Qe(i) ? i : [i], e, r, s, y == "foreignObject" ? "http://www.w3.org/1999/xhtml" : a, l, o, l ? l[0] : r.__k && ye(r, 0), b, d), l != null) for (u = l.length; u--; ) gt(l[u]);
    b && y != "textarea" || (u = "value", y == "progress" && x == null ? n.removeAttribute("value") : x != null && (x !== n[u] || y == "progress" && !x || y == "option" && x != g[u]) && $e(n, u, x, g[u], a), u = "checked", k != null && k != n[u] && $e(n, u, k, g[u], a));
  }
  return n;
}
function _t(n, e, r) {
  try {
    if (typeof n == "function") {
      var s = typeof n.__u == "function";
      s && n.__u(), s && e == null || (n.__u = n(e));
    } else n.current = e;
  } catch (a) {
    Q.__e(a, r);
  }
}
function rn(n, e, r) {
  var s, a;
  if (Q.unmount && Q.unmount(n), (s = n.ref) && (s.current && s.current != n.__e || _t(s, null, e)), (s = n.__c) != null) {
    if (s.componentWillUnmount) try {
      s.componentWillUnmount();
    } catch (l) {
      Q.__e(l, e);
    }
    s.base = s.__P = s.__n = null;
  }
  if (s = n.__k) for (a = 0; a < s.length; a++) s[a] && rn(s[a], e, r || typeof n.type != "function");
  r || gt(n.__e), n.__c = n.__ = n.__e = void 0;
}
function Pn(n, e, r) {
  return this.constructor(n, r);
}
function Rt(n, e, r) {
  var s, a, l, o;
  e == document && (e = document.documentElement), Q.__ && Q.__(n, e), a = (s = !1) ? null : e.__k, l = [], o = [], yt(e, n = e.__k = Yt(re, null, [n]), a || qe, qe, e.namespaceURI, a ? null : e.firstChild ? We.call(e.childNodes) : null, l, a ? a.__e : e.firstChild, s, o), tn(l, n, o), n.props.children = null;
}
We = Ve.slice, Q = { __e: function(n, e, r, s) {
  for (var a, l, o; e = e.__; ) if ((a = e.__c) && !a.__) try {
    if ((l = a.constructor) && l.getDerivedStateFromError != null && (a.setState(l.getDerivedStateFromError(n)), o = a.__d), a.componentDidCatch != null && (a.componentDidCatch(n, s || {}), o = a.__d), o) return a.__E = a;
  } catch (b) {
    n = b;
  }
  throw n;
} }, jt = 0, Oe.prototype.setState = function(n, e) {
  var r;
  r = this.__s != null && this.__s != this.state ? this.__s : this.__s = be({}, this.state), typeof n == "function" && (n = n(be({}, r), this.props)), n && be(r, n), n != null && this.__v && (e && this._sb.push(e), Tt(this));
}, Oe.prototype.forceUpdate = function(n) {
  this.__v && (this.__e = !0, n && this.__h.push(n), Tt(this));
}, Oe.prototype.render = re, fe = [], Gt = typeof Promise == "function" ? Promise.prototype.then.bind(Promise.resolve()) : setTimeout, Wt = function(n, e) {
  return n.__v.__b - e.__v.__b;
}, Ue.__r = 0, rt = Math.random().toString(8), Fe = "__d" + rt, Pe = "__a" + rt, Qt = /(PointerCapture)$|Capture$/i, vt = 0, dt = Et(!1), ut = Et(!0);
var Bn = 0;
function t(n, e, r, s, a, l) {
  e || (e = {});
  var o, b, d = e;
  if ("ref" in d) for (b in d = {}, e) b == "ref" ? o = e[b] : d[b] = e[b];
  var u = { type: n, props: d, key: r, ref: o, __k: null, __: null, __b: 0, __e: null, __c: null, constructor: void 0, __v: --Bn, __i: -1, __u: 0, __source: a, __self: l };
  if (typeof n == "function" && (o = n.defaultProps)) for (b in o) d[b] === void 0 && (d[b] = o[b]);
  return Q.vnode && Q.vnode(u), u;
}
var Te, ee, lt, Pt, Be = 0, ln = [], te = Q, Bt = te.__b, Lt = te.__r, At = te.diffed, Ht = te.__c, $t = te.unmount, It = te.__;
function Ye(n, e) {
  te.__h && te.__h(ee, n, Be || e), Be = 0;
  var r = ee.__H || (ee.__H = { __: [], __h: [] });
  return n >= r.__.length && r.__.push({}), r.__[n];
}
function U(n) {
  return Be = 1, Ln(on, n);
}
function Ln(n, e, r) {
  var s = Ye(Te++, 2);
  if (s.t = n, !s.__c && (s.__ = [on(void 0, e), function(b) {
    var d = s.__N ? s.__N[0] : s.__[0], u = s.t(d, b);
    d !== u && (s.__N = [u, s.__[1]], s.__c.setState({}));
  }], s.__c = ee, !ee.__f)) {
    var a = function(b, d, u) {
      if (!s.__c.__H) return !0;
      var c = !1, p = s.__c.props !== b;
      if (s.__c.__H.__.some(function(h) {
        if (h.__N) {
          c = !0;
          var x = h.__[0];
          h.__ = h.__N, h.__N = void 0, x !== h.__[0] && (p = !0);
        }
      }), l) {
        var i = l.call(this, b, d, u);
        return c ? i || p : i;
      }
      return !c || p;
    };
    ee.__f = !0;
    var l = ee.shouldComponentUpdate, o = ee.componentWillUpdate;
    ee.componentWillUpdate = function(b, d, u) {
      if (this.__e) {
        var c = l;
        l = void 0, a(b, d, u), l = c;
      }
      o && o.call(this, b, d, u);
    }, ee.shouldComponentUpdate = a;
  }
  return s.__N || s.__;
}
function J(n, e) {
  var r = Ye(Te++, 3);
  !te.__s && xt(r.__H, e) && (r.__ = n, r.u = e, ee.__H.__h.push(r));
}
function an(n, e) {
  var r = Ye(Te++, 4);
  !te.__s && xt(r.__H, e) && (r.__ = n, r.u = e, ee.__h.push(r));
}
function P(n) {
  return Be = 5, sn(function() {
    return { current: n };
  }, []);
}
function sn(n, e) {
  var r = Ye(Te++, 7);
  return xt(r.__H, e) && (r.__ = n(), r.__H = e, r.__h = n), r.__;
}
function bt(n, e) {
  return Be = 8, sn(function() {
    return n;
  }, e);
}
function An() {
  for (var n; n = ln.shift(); ) {
    var e = n.__H;
    if (n.__P && e) try {
      e.__h.some(ze), e.__h.some(pt), e.__h = [];
    } catch (r) {
      e.__h = [], te.__e(r, n.__v);
    }
  }
}
te.__b = function(n) {
  ee = null, Bt && Bt(n);
}, te.__ = function(n, e) {
  n && e.__k && e.__k.__m && (n.__m = e.__k.__m), It && It(n, e);
}, te.__r = function(n) {
  Lt && Lt(n), Te = 0;
  var e = (ee = n.__c).__H;
  e && (lt === ee ? (e.__h = [], ee.__h = [], e.__.some(function(r) {
    r.__N && (r.__ = r.__N), r.u = r.__N = void 0;
  })) : (e.__h.some(ze), e.__h.some(pt), e.__h = [], Te = 0)), lt = ee;
}, te.diffed = function(n) {
  At && At(n);
  var e = n.__c;
  e && e.__H && (e.__H.__h.length && (ln.push(e) !== 1 && Pt === te.requestAnimationFrame || ((Pt = te.requestAnimationFrame) || Hn)(An)), e.__H.__.some(function(r) {
    r.u && (r.__H = r.u, r.u = void 0);
  })), lt = ee = null;
}, te.__c = function(n, e) {
  e.some(function(r) {
    try {
      r.__h.some(ze), r.__h = r.__h.filter(function(s) {
        return !s.__ || pt(s);
      });
    } catch (s) {
      e.some(function(a) {
        a.__h && (a.__h = []);
      }), e = [], te.__e(s, r.__v);
    }
  }), Ht && Ht(n, e);
}, te.unmount = function(n) {
  $t && $t(n);
  var e, r = n.__c;
  r && r.__H && (r.__H.__.some(function(s) {
    try {
      ze(s);
    } catch (a) {
      e = a;
    }
  }), r.__H = void 0, e && te.__e(e, r.__v));
};
var Nt = typeof requestAnimationFrame == "function";
function Hn(n) {
  var e, r = function() {
    clearTimeout(s), Nt && cancelAnimationFrame(e), setTimeout(n);
  }, s = setTimeout(r, 35);
  Nt && (e = requestAnimationFrame(r));
}
function ze(n) {
  var e = ee, r = n.__c;
  typeof r == "function" && (n.__c = void 0, r()), ee = e;
}
function pt(n) {
  var e = ee;
  n.__c = n.__(), ee = e;
}
function xt(n, e) {
  return !n || n.length !== e.length || e.some(function(r, s) {
    return r !== n[s];
  });
}
function on(n, e) {
  return typeof e == "function" ? e(n) : e;
}
function $n(n) {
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
function In(n) {
  const { preview: e, busy: r, onCancel: s, onConfirm: a } = n, l = P(null), o = P(null), b = P(!1), d = $n(e.kind);
  J(() => {
    b.current = !1, o.current?.focus();
  }, [e.token]);
  const u = (h) => {
    r || b.current || (b.current = !0, a(e.token, h));
  }, c = (h) => {
    if (h.key === "Escape") {
      h.preventDefault(), h.stopPropagation(), r || s(e.token);
      return;
    }
    if (h.key === "Tab" && l.current) {
      const x = Array.from(
        l.current.querySelectorAll(
          'button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      );
      if (x.length === 0) return;
      const k = x[0], g = x[x.length - 1], T = l.current.getRootNode().activeElement;
      h.shiftKey && (T === k || T === l.current) ? (h.preventDefault(), g.focus()) : !h.shiftKey && T === g && (h.preventDefault(), k.focus());
    }
  }, p = e.names.slice(0, 30), i = e.names.length - p.length;
  return /* @__PURE__ */ t(
    "div",
    {
      class: "lb-dialog-backdrop",
      role: "presentation",
      onClick: (h) => {
        h.target === h.currentTarget && !r && s(e.token);
      },
      children: /* @__PURE__ */ t(
        "div",
        {
          ref: l,
          class: "lb-dialog",
          role: "alertdialog",
          "aria-modal": "true",
          "aria-labelledby": "lb-cleanup-confirm-title",
          onKeyDown: c,
          children: [
            /* @__PURE__ */ t("div", { class: "lb-dialog-head", children: [
              /* @__PURE__ */ t("div", { children: [
                /* @__PURE__ */ t("h2", { id: "lb-cleanup-confirm-title", class: "lb-dialog-title", tabIndex: -1, children: d.title }),
                /* @__PURE__ */ t("p", { class: "lb-card-desc", children: [
                  "站点：",
                  e.origin || "当前站点",
                  " · 涉及条目数：",
                  /* @__PURE__ */ t("span", { class: "lb-num", children: e.entries })
                ] })
              ] }),
              /* @__PURE__ */ t(
                "button",
                {
                  type: "button",
                  class: "lb-btn",
                  "data-variant": "ghost",
                  "aria-label": "关闭清理确认弹窗",
                  disabled: r,
                  onClick: () => s(e.token),
                  children: "✕"
                }
              )
            ] }),
            /* @__PURE__ */ t("div", { class: "lb-dialog-body", children: [
              /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": d.tone, children: [
                /* @__PURE__ */ t("span", { class: "lb-banner-title", children: "操作范围与风险说明" }),
                /* @__PURE__ */ t("span", { children: d.risk })
              ] }),
              e.kind === "restore" && e.conflict ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "warn", role: "status", children: [
                /* @__PURE__ */ t("span", { class: "lb-banner-title", children: "检测到同名键值冲突" }),
                /* @__PURE__ */ t("span", { children: "当前 LocalStorage 中已存在该键。选择「覆盖恢复」会先将现有值备份入 SafeVault 再写入；选择「跳过冲突」则保留现有值不动。" })
              ] }) : null,
              p.length > 0 ? /* @__PURE__ */ t("div", { class: "lb-list", role: "list", "aria-label": "本次受影响名称清单", children: [
                p.map((h, x) => /* @__PURE__ */ t("div", { class: "lb-row", role: "listitem", children: /* @__PURE__ */ t("span", { class: "lb-row-key", children: h }) }, `${h}:${x}`)),
                i > 0 ? /* @__PURE__ */ t("div", { class: "lb-hint lb-num", children: [
                  "……以及其余 ",
                  i,
                  " 项（本批共 ",
                  e.entries,
                  " 项）"
                ] }) : null
              ] }) : null,
              r ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "info", role: "status", children: "正在执行并核对事务完整性，请勿关闭页面…" }) : null
            ] }),
            /* @__PURE__ */ t("div", { class: "lb-dialog-foot", children: [
              /* @__PURE__ */ t(
                "button",
                {
                  ref: o,
                  type: "button",
                  class: "lb-btn",
                  disabled: r,
                  onClick: () => s(e.token),
                  children: "取消"
                }
              ),
              e.kind === "restore" && e.conflict ? /* @__PURE__ */ t(re, { children: [
                /* @__PURE__ */ t(
                  "button",
                  {
                    type: "button",
                    class: "lb-btn",
                    disabled: r,
                    onClick: () => u("skip"),
                    children: "跳过冲突"
                  }
                ),
                /* @__PURE__ */ t(
                  "button",
                  {
                    type: "button",
                    class: "lb-btn",
                    "data-variant": "danger",
                    disabled: r,
                    onClick: () => u("overwrite"),
                    children: r ? "处理中…" : "覆盖恢复（先备份现值）"
                  }
                )
              ] }) : /* @__PURE__ */ t(
                "button",
                {
                  type: "button",
                  class: "lb-btn",
                  "data-variant": d.tone === "danger" ? "danger" : "primary",
                  disabled: r,
                  onClick: () => u(void 0),
                  children: r ? "处理中…" : d.primaryLabel
                }
              )
            ] })
          ]
        }
      )
    }
  );
}
function Nn(n) {
  const e = [
    "button:not([disabled])",
    "input:not([disabled])",
    "select:not([disabled])",
    "textarea:not([disabled])",
    '[tabindex]:not([tabindex="-1"])'
  ].join(",");
  return Array.from(n.querySelectorAll(e)).filter(
    (r) => r.offsetParent !== null || r.getClientRects().length > 0
  );
}
function Fn(n) {
  const {
    open: e,
    title: r,
    description: s,
    note: a,
    confirmLabel: l,
    cancelLabel: o = "取消",
    tone: b = "primary",
    busy: d = !1,
    onConfirm: u,
    onCancel: c
  } = n, p = P(null), i = P(null), h = P(null);
  return J(() => {
    if (!e) return;
    ((d ? null : h.current) ?? i.current ?? p.current)?.focus();
  }, [e, d]), e ? /* @__PURE__ */ t(
    "div",
    {
      class: "lb-dialog-backdrop",
      role: "presentation",
      onClick: (k) => {
        k.target === k.currentTarget && !d && c();
      },
      children: /* @__PURE__ */ t(
        "div",
        {
          ref: p,
          class: "lb-dialog",
          role: "alertdialog",
          "aria-modal": "true",
          "aria-labelledby": "lb-confirm-title",
          tabIndex: -1,
          onKeyDown: (k) => {
            if (k.stopPropagation(), !(k.isComposing || k.keyCode === 229)) {
              if (k.key === "Escape") {
                k.preventDefault(), d || c();
                return;
              }
              if (k.key === "Tab" && p.current) {
                const g = Nn(p.current);
                if (g.length === 0) {
                  k.preventDefault(), (i.current ?? p.current).focus();
                  return;
                }
                const T = g[0], y = g[g.length - 1], M = p.current.getRootNode().activeElement;
                k.shiftKey && (M === T || M === p.current || M === i.current) ? (k.preventDefault(), y.focus()) : !k.shiftKey && M === y && (k.preventDefault(), T.focus());
              }
            }
          },
          children: [
            /* @__PURE__ */ t("div", { class: "lb-dialog-head", children: [
              /* @__PURE__ */ t("div", { children: /* @__PURE__ */ t("h3", { ref: i, id: "lb-confirm-title", class: "lb-dialog-title", tabIndex: -1, children: r }) }),
              /* @__PURE__ */ t(
                "button",
                {
                  ref: h,
                  type: "button",
                  class: "lb-btn",
                  "data-variant": "ghost",
                  "aria-label": "关闭确认框",
                  disabled: d,
                  onClick: c,
                  children: "✕"
                }
              )
            ] }),
            /* @__PURE__ */ t("div", { class: "lb-dialog-body", children: [
              /* @__PURE__ */ t("p", { class: "lb-card-desc", style: { margin: 0, color: "var(--lb-text)" }, children: s }),
              a ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": b === "danger" ? "danger" : "warn", children: a }) : null
            ] }),
            /* @__PURE__ */ t("div", { class: "lb-dialog-foot", children: /* @__PURE__ */ t("div", { class: "lb-dialog-btns", children: [
              /* @__PURE__ */ t("button", { type: "button", class: "lb-btn", disabled: d, onClick: c, children: o }),
              /* @__PURE__ */ t(
                "button",
                {
                  type: "button",
                  class: "lb-btn",
                  "data-variant": b === "danger" ? "danger" : "primary",
                  disabled: d,
                  onClick: () => void u(),
                  children: d ? "处理中…" : l
                }
              )
            ] }) })
          ]
        }
      )
    }
  ) : null;
}
const at = 25;
function je(n) {
  return n.status === "ready_batch" || n.status === "ready_single" || n.status === "readonly_preview";
}
function Dn(n) {
  const e = [
    "button:not([disabled])",
    "input:not([disabled])",
    "select:not([disabled])",
    "textarea:not([disabled])",
    '[tabindex]:not([tabindex="-1"])'
  ].join(",");
  return Array.from(n.querySelectorAll(e)).filter(
    (r) => r.offsetParent !== null || r.getClientRects().length > 0
  );
}
function On(n) {
  const {
    preview: e,
    submission: r,
    isActivationBlockedByHeldKey: s,
    onToggleExclude: a,
    onCancel: l,
    onCloseOnly: o,
    onConfirm: b
  } = n, d = P(null), u = P(null), c = P(null), p = P(
    null
  ), [i, h] = U(1), x = je(e), k = x ? e.previewRevision : null;
  if (J(() => {
    p.current = null, h(1), x && (c.current ?? u.current ?? d.current)?.focus();
  }, [x, k]), !je(e)) return null;
  const g = r.status === "prechecking" || r.status === "in_flight", T = r.status === "locked_unknown", y = (e.status === "ready_batch" || e.status === "ready_single") && !g && !T, M = () => {
    if (p.current = null, g) {
      o();
      return;
    }
    l(e.previewRevision);
  }, E = (S) => {
    if (S.stopPropagation(), !(S.isComposing || S.keyCode === 229)) {
      if (S.key === "Escape") {
        S.preventDefault(), M();
        return;
      }
      if (S.key === "Tab" && d.current) {
        const C = Dn(d.current);
        if (C.length === 0) {
          S.preventDefault(), (u.current ?? d.current).focus();
          return;
        }
        const W = C[0], B = C[C.length - 1], R = d.current.getRootNode().activeElement;
        S.shiftKey && (R === W || R === d.current || R === u.current) ? (S.preventDefault(), B.focus()) : !S.shiftKey && R === B && (S.preventDefault(), W.focus());
      }
    }
  }, N = e.status === "ready_batch" ? "确认批量隐藏（最早连续段）" : e.status === "ready_single" ? `确认单楼隐藏（#${e.targetIndex}）` : e.mode === "single" ? "单楼隐藏只读预览" : "批量隐藏只读预览", L = e.status === "ready_single" ? [e.item] : e.items, w = e.status === "ready_single" ? 1 : L.length, v = Math.max(1, Math.ceil(L.length / at)), A = Math.min(i, v), H = L.slice((A - 1) * at, A * at), $ = `#${e.targetRange.start}–#${e.targetRange.end}`, O = e.status === "ready_batch" || e.status === "ready_single" ? `${e.sessionSummary.entityLabel} · ${e.sessionSummary.chatFile}` : "当前单聊", q = (S) => {
    if (!y || e.status !== "ready_batch" && e.status !== "ready_single") return;
    if (s?.()) {
      p.current = null;
      return;
    }
    const C = p.current;
    p.current = null;
    const W = S.currentTarget;
    C !== null && (C.rev !== e.previewRevision || C.btn !== W) || b(e.confirmationToken, e.previewRevision);
  };
  return /* @__PURE__ */ t(
    "div",
    {
      class: "lb-dialog-backdrop",
      role: "presentation",
      onClick: (S) => {
        S.target === S.currentTarget && M();
      },
      children: /* @__PURE__ */ t(
        "div",
        {
          ref: d,
          class: "lb-dialog",
          role: "dialog",
          "aria-modal": "true",
          "aria-labelledby": "lb-hide-preview-title",
          tabIndex: -1,
          onKeyDown: E,
          children: [
            /* @__PURE__ */ t("div", { class: "lb-dialog-head", children: [
              /* @__PURE__ */ t("div", { children: [
                /* @__PURE__ */ t("h3", { ref: u, id: "lb-hide-preview-title", class: "lb-dialog-title", tabIndex: -1, children: N }),
                /* @__PURE__ */ t("p", { class: "lb-card-desc lb-num", style: { margin: "2px 0 0" }, children: [
                  "会话：",
                  O,
                  " · 冻结范围 ",
                  $,
                  " · 本次共 ",
                  w,
                  " 条"
                ] })
              ] }),
              /* @__PURE__ */ t(
                "button",
                {
                  ref: c,
                  type: "button",
                  class: "lb-btn",
                  "data-variant": "ghost",
                  "aria-label": "关闭预览弹窗",
                  onClick: M,
                  children: "✕"
                }
              )
            ] }),
            /* @__PURE__ */ t("div", { class: "lb-dialog-body", children: [
              e.status === "readonly_preview" ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "warn", children: [
                /* @__PURE__ */ t("span", { class: "lb-banner-title", children: "当前仅提供只读预览（已禁用隐藏提交）" }),
                /* @__PURE__ */ t("span", { children: K(e.error) })
              ] }) : null,
              e.status === "ready_batch" && e.stats.unshownOlderCount > 0 ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "info", children: /* @__PURE__ */ t("span", { class: "lb-num", children: [
                "较老合格消息共 ",
                e.stats.olderTotalCount,
                " 条；本次仅针对最早连续段 ",
                $,
                "（",
                w,
                " ",
                "条），其余 ",
                e.stats.unshownOlderCount,
                " 条需待后续分批处理。"
              ] }) }) : null,
              v > 1 ? /* @__PURE__ */ t("div", { class: "lb-pager", children: [
                /* @__PURE__ */ t(
                  "button",
                  {
                    type: "button",
                    class: "lb-btn",
                    disabled: A <= 1,
                    onClick: () => h((S) => Math.max(1, S - 1)),
                    children: "上一页"
                  }
                ),
                /* @__PURE__ */ t("span", { class: "lb-pager-info lb-num", children: [
                  "清单第 ",
                  A,
                  " / ",
                  v,
                  " 页（共 ",
                  w,
                  " 条，确认针对整段 ",
                  $,
                  "）"
                ] }),
                /* @__PURE__ */ t(
                  "button",
                  {
                    type: "button",
                    class: "lb-btn",
                    disabled: A >= v,
                    onClick: () => h((S) => Math.min(v, S + 1)),
                    children: "下一页"
                  }
                )
              ] }) : null,
              e.status === "ready_batch" ? /* @__PURE__ */ t("div", { class: "lb-list", role: "list", "aria-label": "本次拟隐藏消息清单", children: H.map((S) => /* @__PURE__ */ t("label", { class: "lb-check-row", children: [
                /* @__PURE__ */ t(
                  "input",
                  {
                    type: "checkbox",
                    checked: !0,
                    disabled: g,
                    "aria-label": `包含第 ${S.originalIndex} 楼，取消勾选将在本次排除`,
                    onChange: () => {
                      p.current = null, a(e.previewRevision, S.originalIndex);
                    }
                  }
                ),
                /* @__PURE__ */ t("div", { class: "lb-row-main", children: [
                  /* @__PURE__ */ t("div", { class: "lb-row-top", children: [
                    /* @__PURE__ */ t("span", { class: "lb-badge lb-num", "data-tone": "accent", children: [
                      "#",
                      S.originalIndex
                    ] }),
                    /* @__PURE__ */ t("span", { class: "lb-row-name", children: S.authorName })
                  ] }),
                  /* @__PURE__ */ t("div", { class: "lb-row-snippet", children: S.snippet || "（空文本）" })
                ] })
              ] }, S.originalIndex)) }) : /* @__PURE__ */ t("div", { class: "lb-list", role: "list", "aria-label": "预览消息清单", children: H.map((S) => /* @__PURE__ */ t("div", { class: "lb-row", children: /* @__PURE__ */ t("div", { class: "lb-row-main", children: [
                /* @__PURE__ */ t("div", { class: "lb-row-top", children: [
                  /* @__PURE__ */ t("span", { class: "lb-badge lb-num", "data-tone": "accent", children: [
                    "#",
                    S.originalIndex
                  ] }),
                  /* @__PURE__ */ t("span", { class: "lb-row-name", children: S.authorName })
                ] }),
                /* @__PURE__ */ t("div", { class: "lb-row-snippet", children: S.snippet || "（空文本）" })
              ] }) }, S.originalIndex)) })
            ] }),
            /* @__PURE__ */ t("div", { class: "lb-dialog-foot", children: [
              e.status === "ready_batch" || e.status === "ready_single" ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "warn", children: e.disclaimerText }) : null,
              T ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "danger", children: "上一次隐藏调用结果未知，本页已保守锁定隐藏提交，请核对当前聊天后刷新页面。" }) : null,
              /* @__PURE__ */ t("div", { class: "lb-dialog-btns", children: [
                /* @__PURE__ */ t("button", { type: "button", class: "lb-btn", onClick: M, children: g ? "关闭界面（不取消已派发命令）" : "取消" }),
                e.status === "ready_batch" || e.status === "ready_single" ? /* @__PURE__ */ t(
                  "button",
                  {
                    type: "button",
                    class: "lb-btn",
                    "data-variant": "primary",
                    "data-preview-rev": String(e.previewRevision),
                    disabled: !y,
                    onPointerDown: (S) => {
                      p.current = {
                        rev: e.previewRevision,
                        btn: S.currentTarget
                      };
                    },
                    onMouseDown: (S) => {
                      p.current = {
                        rev: e.previewRevision,
                        btn: S.currentTarget
                      };
                    },
                    onPointerCancel: () => {
                      p.current = null;
                    },
                    onBlur: () => {
                      p.current = null;
                    },
                    onKeyDown: (S) => {
                      if (S.key === " " || S.key === "Enter") {
                        if (S.repeat) {
                          S.preventDefault(), S.stopPropagation();
                          return;
                        }
                        p.current = {
                          rev: e.previewRevision,
                          btn: S.currentTarget
                        };
                      }
                    },
                    onClick: q,
                    children: g ? "处理中…" : `确认隐藏 (${w} 条)`
                  },
                  `confirm-${e.previewRevision}`
                ) : null
              ] })
            ] })
          ]
        }
      )
    }
  );
}
function zn(n) {
  const { state: e, actions: r } = n, [s, a] = U(!1), [l, o] = U(
    null
  ), b = e.mode === "persisted_safe" ? hn(e.persistenceStatus) : null, d = e.mode === "url_forced_safe" ? "URL 强制安全直通已生效" : b ? b.title : e.mode === "config_safe" ? "配置只读安全保护已生效" : "轻舟实例已销毁", u = b ? b.detail : "所有轻舟业务观察器、减绘样式与本地字体注册均已停止，不会改动宿主文件或聊天内容。", c = r.kind === "url_forced_safe_only" || r.kind === "persisted_recovery" ? r.getRecoveryInstructions() : "请刷新页面后重新进入。", p = async () => {
    if (r.kind !== "persisted_recovery" || s) return;
    a(!0), o(null);
    const i = await r.exitAndReloadRequired();
    a(!1), i.ok && i.persistenceStatus === "save_requested_debounced" ? o({
      tone: "warn",
      text: "已清除本页直通标记并请求宿主防抖保存（不承诺已落盘），请手动刷新页面后核对是否已恢复正常模式。"
    }) : i.ok || o({
      tone: "danger",
      text: `清除持久直通标记失败（宿主保存被拒，仍停留在恢复视图）：${K(i.error)}`
    });
  };
  return /* @__PURE__ */ t("div", { class: "lb-card", children: [
    /* @__PURE__ */ t("div", { class: "lb-card-head", children: [
      /* @__PURE__ */ t("div", { children: [
        /* @__PURE__ */ t("h2", { class: "lb-card-title", children: [
          "🛡️ ",
          d
        ] }),
        /* @__PURE__ */ t("p", { class: "lb-card-desc", children: u })
      ] }),
      /* @__PURE__ */ t("span", { class: "lb-badge", "data-tone": b?.tone ?? "warn", children: e.mode })
    ] }),
    /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": b?.tone ?? "warn", children: [
      /* @__PURE__ */ t("span", { class: "lb-banner-title", children: "恢复指引" }),
      /* @__PURE__ */ t("span", { children: c })
    ] }),
    e.error ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "danger", children: [
      /* @__PURE__ */ t("span", { class: "lb-banner-title", children: "触发原因" }),
      /* @__PURE__ */ t("span", { children: K(e.error) })
    ] }) : null,
    r.kind === "persisted_recovery" ? /* @__PURE__ */ t("div", { class: "lb-toolbar", children: /* @__PURE__ */ t(
      "button",
      {
        type: "button",
        class: "lb-btn",
        "data-variant": "primary",
        disabled: s,
        onClick: () => void p(),
        children: s ? "正在请求退出…" : "退出安全直通（需手动重载核对）"
      }
    ) }) : null,
    l ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": l.tone, children: l.text }) : null
  ] });
}
function Kn(n) {
  const { preview: e, submission: r, isActivationBlockedByHeldKey: s, onCancel: a, onConfirm: l } = n, o = P(null), b = P(null), d = P(null), u = P(!1), c = r.status === "prechecking" || r.status === "in_flight", p = r.status === "locked_unknown", i = e.status === "ready" && !c && !p;
  J(() => {
    u.current = !1, (d.current ?? b.current)?.focus();
  }, [e.previewRevision]);
  const h = (g) => {
    if (!(!i || e.status !== "ready") && !u.current) {
      if (g.detail === 0 && s()) {
        g.preventDefault();
        return;
      }
      u.current = !0, l(e.confirmationToken, e.previewRevision);
    }
  }, x = (g) => {
    (g.key === "Enter" || g.key === " ") && (g.repeat || s()) && (g.preventDefault(), g.stopPropagation());
  };
  return /* @__PURE__ */ t(
    "div",
    {
      class: "lb-dialog-backdrop",
      role: "presentation",
      onClick: (g) => {
        g.target === g.currentTarget && !c && a(e.previewRevision);
      },
      children: /* @__PURE__ */ t(
        "div",
        {
          ref: o,
          class: "lb-dialog",
          role: "dialog",
          "aria-modal": "true",
          "aria-labelledby": "lb-unhide-title",
          onKeyDown: (g) => {
            if (g.key === "Escape") {
              g.preventDefault(), g.stopPropagation(), c || a(e.previewRevision);
              return;
            }
            if (g.key === "Tab" && o.current) {
              const T = Array.from(
                o.current.querySelectorAll(
                  'button:not([disabled]), [tabindex]:not([tabindex="-1"])'
                )
              );
              if (T.length === 0) return;
              const y = T[0], M = T[T.length - 1], E = o.current.getRootNode().activeElement;
              g.shiftKey && (E === y || E === o.current) ? (g.preventDefault(), M.focus()) : !g.shiftKey && E === M && (g.preventDefault(), y.focus());
            }
          },
          children: [
            /* @__PURE__ */ t("div", { class: "lb-dialog-head", children: [
              /* @__PURE__ */ t("div", { children: [
                /* @__PURE__ */ t("h2", { ref: b, id: "lb-unhide-title", class: "lb-dialog-title", tabIndex: -1, children: e.status === "readonly" ? "拟解藏范围（只读预览）" : e.mode === "single" ? "确认单楼解藏" : "确认批量解藏（最早连续段）" }),
                /* @__PURE__ */ t("p", { class: "lb-card-desc", children: [
                  "会话文件：",
                  e.chatFile || "当前单聊",
                  " · 代次 #",
                  e.loadEpoch,
                  " · 范围",
                  " ",
                  /* @__PURE__ */ t("span", { class: "lb-num", children: [
                    "#",
                    e.targetRange.start,
                    "–#",
                    e.targetRange.end
                  ] }),
                  " ",
                  "（共 ",
                  e.targetCount,
                  " 条）"
                ] })
              ] }),
              /* @__PURE__ */ t(
                "button",
                {
                  type: "button",
                  class: "lb-btn",
                  "data-variant": "ghost",
                  "aria-label": "关闭解藏预览弹窗",
                  disabled: c,
                  onClick: () => a(e.previewRevision),
                  children: "✕"
                }
              )
            ] }),
            /* @__PURE__ */ t("div", { class: "lb-dialog-body", children: [
              /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": e.status === "readonly" ? "warn" : "info", children: [
                /* @__PURE__ */ t("span", { class: "lb-banner-title", children: e.status === "readonly" ? "只读提示（不可提交）" : "解藏安全声明" }),
                /* @__PURE__ */ t("span", { children: e.status === "readonly" ? K(e.error) : "解藏会重新纳入上下文，执行期间不要切聊或改楼，保存结果以宿主为准。隐藏内容正文不会在预览中展示。" })
              ] }),
              c ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "info", role: "status", children: "正在调用原生 /unhide，请勿切换聊天或关闭页面…" }) : null
            ] }),
            /* @__PURE__ */ t("div", { class: "lb-dialog-foot", children: [
              /* @__PURE__ */ t(
                "button",
                {
                  ref: d,
                  type: "button",
                  class: "lb-btn",
                  disabled: c,
                  onClick: () => a(e.previewRevision),
                  children: "取消"
                }
              ),
              e.status === "ready" ? /* @__PURE__ */ t(
                "button",
                {
                  type: "button",
                  class: "lb-btn",
                  "data-variant": "primary",
                  "data-unhide-rev": e.previewRevision,
                  disabled: !i,
                  onKeyDown: x,
                  onClick: h,
                  children: c ? "解藏提交中…" : `确认解藏 #${e.targetRange.start}–#${e.targetRange.end}`
                },
                `unhide-confirm-${e.previewRevision}`
              ) : null
            ] })
          ]
        }
      )
    }
  );
}
const qn = [
  { id: "conservative", title: "保守", desc: "仅纯文本减绘，其余增强全关" },
  { id: "balanced", title: "均衡", desc: "防抢滚 + 历史卡片原位视觉折叠" },
  { id: "aggressive", title: "极速", desc: "补楼 + 协作暂停 + 代码折叠/特效降压" }
], Vn = ["auto", "dark", "warm", "high-contrast"], Un = ["history", "truncation", "stream", "cards", "effects"], jn = [1, 2, 3, 4, 5];
function Gn(n) {
  const { state: e, instanceGeneration: r, getActions: s } = n, a = e.perf, l = a.preferences, [o, b] = U(null), [d, u] = U(null), [c, p] = U(
    () => a.truncation.applied !== null ? String(a.truncation.applied) : e.hostTruncation.status === "paginated" ? String(Math.min(1e3, Math.max(5, Math.round(e.hostTruncation.count / 5) * 5))) : "40"
  ), i = P(!0), h = P(r), x = P(s), k = P(!1);
  h.current = r, x.current = s, J(() => (i.current = !0, x.current()?.refreshHostTruncation(), () => {
    i.current = !1;
  }), [r]);
  const g = async (w, v) => {
    if (k.current) return;
    const A = x.current();
    if (!A) return;
    const H = h.current;
    k.current = !0, b(w), u(null);
    try {
      const $ = await v(A);
      if (!i.current || h.current !== H) return;
      $.ok || u(K($.error));
    } finally {
      k.current = !1, i.current && h.current === H && b(null);
    }
  }, T = e.skipped.interactiveOrMedia + e.skipped.tailProtected + e.skipped.editingOrFocusedOrSelected + e.skipped.foreignContainment + e.skipped.unsupportedOrUnknown, y = l.perfPreset !== "conservative", M = l.perfPreset === "aggressive" && l.coverCards, E = (w, v) => {
    g(`feat:${w}`, (A) => A.setPerfFeature(w, v));
  }, N = Number(c), L = Number.isInteger(N) && N >= 5 && N <= 1e3 && N % 5 === 0;
  return /* @__PURE__ */ t(re, { children: [
    /* @__PURE__ */ t("section", { class: "lb-card", "aria-label": "性能总档位与模块状态", children: [
      /* @__PURE__ */ t("div", { class: "lb-card-head", children: [
        /* @__PURE__ */ t("div", { children: [
          /* @__PURE__ */ t("h2", { class: "lb-card-title", children: "性能总档位（申请档 vs 实效分账）" }),
          /* @__PURE__ */ t("p", { class: "lb-card-desc", children: "切档仅重置对应增强开关，保留外观主题、卡片保留数 K、纯文本减绘与已单独申请的首屏托管，绝不自动授权静态媒体释放或隐藏楼层。" })
        ] }),
        /* @__PURE__ */ t("span", { class: "lb-badge", "data-tone": "accent", children: [
          "当前：",
          fn(l.perfPreset)
        ] })
      ] }),
      /* @__PURE__ */ t("div", { class: "lb-preset-grid", role: "group", "aria-label": "性能总档位选择", children: qn.map((w) => /* @__PURE__ */ t(
        "button",
        {
          type: "button",
          class: "lb-preset-card",
          "aria-pressed": l.perfPreset === w.id,
          "aria-disabled": o !== null ? "true" : void 0,
          onClick: () => void g(`preset:${w.id}`, (v) => v.setPerfPreset(w.id)),
          children: [
            /* @__PURE__ */ t("span", { class: "lb-preset-title", children: w.title }),
            /* @__PURE__ */ t("span", { class: "lb-preset-sub", children: w.desc })
          ]
        },
        w.id
      )) }),
      a.persistenceStatus === "save_rejected_page_only" ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "danger", role: "status", children: [
        /* @__PURE__ */ t("span", { class: "lb-banner-title", children: "增强偏好仅本页生效（宿主保存被拒）" }),
        /* @__PURE__ */ t("span", { children: "刷新页面后不会保留本次增强档位改动。" })
      ] }) : a.persistenceStatus === "save_requested_debounced" ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "info", role: "status", children: /* @__PURE__ */ t("span", { children: "增强偏好已请求宿主防抖保存（不承诺已落盘，刷新后请核对）。" }) }) : null,
      d ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "warn", role: "alert", children: /* @__PURE__ */ t("span", { children: d }) }) : null,
      /* @__PURE__ */ t("div", { class: "lb-mod-grid", "aria-label": "模块实时状态", children: Un.map((w) => {
        const v = a.modules[w], A = v.phase === "faulted" ? "danger" : v.reason ? "warn" : v.phase === "active" ? "success" : "default";
        return /* @__PURE__ */ t("div", { class: "lb-mod-pill", children: [
          /* @__PURE__ */ t("div", { class: "lb-row-top", children: [
            /* @__PURE__ */ t("span", { class: "lb-metric-label", children: mn(w) }),
            /* @__PURE__ */ t("span", { class: "lb-badge", "data-tone": A, children: vn(v.phase) })
          ] }),
          /* @__PURE__ */ t("span", { class: "lb-hint", children: v.reason ? gn(v.reason) : v.requested ? "已申请" : "未开启" })
        ] }, w);
      }) })
    ] }),
    /* @__PURE__ */ t("section", { class: "lb-card", "aria-label": "历史纯文本减绘设置", children: [
      /* @__PURE__ */ t("div", { class: "lb-switch-row", children: [
        /* @__PURE__ */ t("div", { children: [
          /* @__PURE__ */ t("h2", { class: "lb-card-title", children: "启用历史纯文本减绘（独立保护末 4 楼）" }),
          /* @__PURE__ */ t("p", { class: "lb-card-desc", children: "仅对远离视口、非末 4 条且经核验为纯文本的历史楼层正文施加离屏减绘；含互动卡片、iframe、媒体或编辑中的楼层自动跳过。" })
        ] }),
        /* @__PURE__ */ t(
          "button",
          {
            type: "button",
            class: "lb-switch",
            role: "switch",
            "aria-label": "启用历史纯文本减绘",
            "aria-checked": e.userEnabled,
            disabled: !e.browserSupported,
            "aria-disabled": o !== null ? "true" : void 0,
            onClick: () => void g("fluidity", (w) => w.setFluidityEnabled(!e.userEnabled)),
            children: /* @__PURE__ */ t("span", { class: "lb-switch-track", children: /* @__PURE__ */ t("span", { class: "lb-switch-thumb" }) })
          }
        )
      ] }),
      /* @__PURE__ */ t("div", { class: "lb-row-top", children: [
        /* @__PURE__ */ t("span", { class: "lb-badge", "data-tone": e.browserSupported ? "success" : "warn", children: e.browserSupported ? "浏览器支持 content-visibility" : "当前内核不支持" }),
        e.streamingDeferred ? /* @__PURE__ */ t("span", { class: "lb-badge", "data-tone": "warn", children: "流式生成期主动退让中" }) : null
      ] }),
      e.disabledReason ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "warn", children: [
        /* @__PURE__ */ t("span", { class: "lb-banner-title", children: "已安全停用" }),
        /* @__PURE__ */ t("span", { children: K(e.disabledReason) })
      ] }) : null,
      /* @__PURE__ */ t("div", { class: "lb-metrics", children: [
        /* @__PURE__ */ t("div", { class: "lb-metric", children: [
          /* @__PURE__ */ t("span", { class: "lb-metric-label", children: "已挂载合格静态候选" }),
          /* @__PURE__ */ t("span", { class: "lb-metric-val lb-num", children: e.mountedEligibleCount })
        ] }),
        /* @__PURE__ */ t("div", { class: "lb-metric", children: [
          /* @__PURE__ */ t("span", { class: "lb-metric-label", children: "当前实际减绘楼层" }),
          /* @__PURE__ */ t("span", { class: "lb-metric-val lb-num", children: e.activelyManagedCount })
        ] }),
        /* @__PURE__ */ t("div", { class: "lb-metric", children: [
          /* @__PURE__ */ t("span", { class: "lb-metric-label", children: "安全跳过楼层" }),
          /* @__PURE__ */ t("span", { class: "lb-metric-val lb-num", children: T }),
          /* @__PURE__ */ t("span", { class: "lb-metric-sub lb-num", children: [
            "互动/媒体 ",
            e.skipped.interactiveOrMedia,
            " · 尾4楼 ",
            e.skipped.tailProtected,
            " · 编辑/聚焦",
            " ",
            e.skipped.editingOrFocusedOrSelected
          ] })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ t("section", { class: "lb-card", "aria-label": "历史卡片与媒体分层减负", children: [
      /* @__PURE__ */ t("div", { class: "lb-card-head", children: [
        /* @__PURE__ */ t("div", { children: [
          /* @__PURE__ */ t("h2", { class: "lb-card-title", children: "历史卡片与静态媒体减负" }),
          /* @__PURE__ */ t("p", { class: "lb-card-desc", children: "#0 开场白与末尾 K 楼始终受保护。未知第三方/酒馆助手 iframe 绝不销毁，仅做不丢状态的视觉折叠。" })
        ] }),
        /* @__PURE__ */ t("div", { class: "lb-seg", role: "group", "aria-label": "末尾保留卡片楼数 K", children: jn.map((w) => /* @__PURE__ */ t(
          "button",
          {
            type: "button",
            class: "lb-seg-btn lb-num",
            "aria-pressed": l.keep === w,
            "aria-disabled": o !== null ? "true" : void 0,
            onClick: () => void g(`keep:${w}`, (v) => v.setCardKeep(w)),
            children: [
              "末 ",
              w,
              " 楼"
            ]
          },
          w
        )) })
      ] }),
      /* @__PURE__ */ t("div", { class: "lb-switch-row", children: [
        /* @__PURE__ */ t("div", { children: [
          /* @__PURE__ */ t("div", { class: "lb-row-name", children: "均衡 · 历史独立卡片视觉折叠" }),
          /* @__PURE__ */ t("p", { class: "lb-card-desc", children: "离开两屏且稳定后在安全兄弟位展示占位条，原节点留在原位保留表单与高度；保守档下关闭。" })
        ] }),
        /* @__PURE__ */ t(
          "button",
          {
            type: "button",
            class: "lb-switch",
            role: "switch",
            "aria-label": "历史独立卡片视觉折叠",
            "aria-checked": l.coverCards,
            disabled: !y,
            "aria-disabled": o !== null ? "true" : void 0,
            onClick: () => E("coverCards", !l.coverCards),
            children: /* @__PURE__ */ t("span", { class: "lb-switch-track", children: /* @__PURE__ */ t("span", { class: "lb-switch-thumb" }) })
          }
        )
      ] }),
      /* @__PURE__ */ t("div", { class: "lb-switch-row", children: [
        /* @__PURE__ */ t("div", { children: [
          /* @__PURE__ */ t("div", { class: "lb-row-name", children: "极速 A · 协作卡片暂停协议" }),
          /* @__PURE__ */ t("p", { class: "lb-card-desc", children: "仅向明确声明协作协议的卡片请求暂停并收 ACK，撤回由原所有者恢复；需极速档且开启视觉折叠。" })
        ] }),
        /* @__PURE__ */ t(
          "button",
          {
            type: "button",
            class: "lb-switch",
            role: "switch",
            "aria-label": "协作卡片暂停协议",
            "aria-checked": l.cooperate,
            disabled: !M,
            "aria-disabled": o !== null ? "true" : void 0,
            onClick: () => E("cooperate", !l.cooperate),
            children: /* @__PURE__ */ t("span", { class: "lb-switch-track", children: /* @__PURE__ */ t("span", { class: "lb-switch-thumb" }) })
          }
        )
      ] }),
      /* @__PURE__ */ t("div", { class: "lb-switch-row", children: [
        /* @__PURE__ */ t("div", { children: [
          /* @__PURE__ */ t("div", { class: "lb-row-name", children: "极速 B · 可重取静态大图释放（需单独显式授权）" }),
          /* @__PURE__ */ t("p", { class: "lb-card-desc", children: "仅对同源静态大 JPEG 释放 src 以减轻离屏负载，展开或回看时将重新加载原图；切档不会自动勾选。" })
        ] }),
        /* @__PURE__ */ t(
          "button",
          {
            type: "button",
            class: "lb-switch",
            role: "switch",
            "aria-label": "可重取静态大图释放",
            "aria-checked": l.releaseMedia,
            disabled: !M,
            "aria-disabled": o !== null ? "true" : void 0,
            onClick: () => E("releaseMedia", !l.releaseMedia),
            children: /* @__PURE__ */ t("span", { class: "lb-switch-track", children: /* @__PURE__ */ t("span", { class: "lb-switch-thumb" }) })
          }
        )
      ] }),
      /* @__PURE__ */ t("div", { class: "lb-metrics", children: [
        /* @__PURE__ */ t("div", { class: "lb-metric", children: [
          /* @__PURE__ */ t("span", { class: "lb-metric-label", children: "视觉折叠" }),
          /* @__PURE__ */ t("span", { class: "lb-metric-val lb-num", children: a.cards.covered })
        ] }),
        /* @__PURE__ */ t("div", { class: "lb-metric", children: [
          /* @__PURE__ */ t("span", { class: "lb-metric-label", children: "已 ACK 协作暂停" }),
          /* @__PURE__ */ t("span", { class: "lb-metric-val lb-num", children: a.cards.suspended })
        ] }),
        /* @__PURE__ */ t("div", { class: "lb-metric", children: [
          /* @__PURE__ */ t("span", { class: "lb-metric-label", children: "静态媒体已释放" }),
          /* @__PURE__ */ t("span", { class: "lb-metric-val lb-num", children: a.cards.released })
        ] }),
        /* @__PURE__ */ t("div", { class: "lb-metric", children: [
          /* @__PURE__ */ t("span", { class: "lb-metric-label", children: "正在唤醒" }),
          /* @__PURE__ */ t("span", { class: "lb-metric-val lb-num", children: a.cards.waking })
        ] })
      ] }),
      a.cards.thUnmanaged > 0 ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "info", role: "status", children: [
        /* @__PURE__ */ t("span", { class: "lb-banner-title", children: [
          "酒馆助手卡片提示（",
          a.cards.thUnmanaged,
          " 张未接入协作暂停）"
        ] }),
        /* @__PURE__ */ t("span", { children: "未接入协作暂停，可前往酒馆助手设置调整其原生渲染深度（轻舟绝不代改酒馆助手配置或强拆卡片）。" })
      ] }) : null,
      a.cards.reason ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "warn", role: "status", children: /* @__PURE__ */ t("span", { children: [
        "卡片减负退让说明：",
        nt(a.cards.reason)
      ] }) }) : null
    ] }),
    /* @__PURE__ */ t("section", { class: "lb-card", "aria-label": "流式防抢滚与局部特效", children: [
      /* @__PURE__ */ t("div", { class: "lb-switch-row", children: [
        /* @__PURE__ */ t("div", { children: [
          /* @__PURE__ */ t("h2", { class: "lb-card-title", children: "流式防抢滚保护" }),
          /* @__PURE__ */ t("p", { class: "lb-card-desc", children: "优先利用酒馆原生滚动锁；仅在真实上滑手势与已排队底写冲突的极短窗内短租聊天滚动写入，不改任何原型。" })
        ] }),
        /* @__PURE__ */ t(
          "button",
          {
            type: "button",
            class: "lb-switch",
            role: "switch",
            "aria-label": "流式防抢滚保护",
            "aria-checked": l.streamGuard,
            "aria-disabled": o !== null ? "true" : void 0,
            onClick: () => E("streamGuard", !l.streamGuard),
            children: /* @__PURE__ */ t("span", { class: "lb-switch-track", children: /* @__PURE__ */ t("span", { class: "lb-switch-thumb" }) })
          }
        )
      ] }),
      /* @__PURE__ */ t("div", { class: "lb-row-top", children: [
        /* @__PURE__ */ t("span", { class: "lb-badge", "data-tone": a.stream.active ? "accent" : "default", children: a.stream.active ? "流式生成中" : "非流式态" }),
        a.stream.reading && !a.stream.reason ? /* @__PURE__ */ t("span", { class: "lb-badge", "data-tone": "success", children: "阅读位置保护中" }) : a.stream.reading && a.stream.reason ? /* @__PURE__ */ t("span", { class: "lb-badge", "data-tone": "warn", children: "用户上滑阅读中（短窗保护已退让）" }) : null,
        a.stream.leased ? /* @__PURE__ */ t("span", { class: "lb-badge", "data-tone": "warn", children: "短租防回底中" }) : null,
        /* @__PURE__ */ t("span", { class: "lb-badge lb-num", children: [
          "已拦截底写 ",
          a.stream.blockedWrites,
          " 次"
        ] }),
        a.stream.showFollow ? /* @__PURE__ */ t(
          "button",
          {
            type: "button",
            class: "lb-btn",
            "data-variant": "primary",
            onClick: () => {
              const w = s();
              if (!w) return;
              const v = w.followChat();
              v.ok || u(K(v.error));
            },
            children: "回到底部"
          }
        ) : null
      ] }),
      /* @__PURE__ */ t("p", { class: "lb-hint", style: { margin: 0 }, children: "说明：拦截底写次数仅反映手势冲突防护，不等同于帧率提升。" }),
      a.stream.reason ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "warn", role: "status", children: /* @__PURE__ */ t("span", { children: [
        "防抢滚说明：",
        nt(a.stream.reason)
      ] }) }) : null,
      /* @__PURE__ */ t("div", { class: "lb-divider" }),
      /* @__PURE__ */ t("div", { class: "lb-switch-row", children: [
        /* @__PURE__ */ t("div", { children: [
          /* @__PURE__ */ t("div", { class: "lb-row-name", children: "折叠超长稳定代码块（>260px，保留复制与键盘展开）" }),
          /* @__PURE__ */ t("span", { class: "lb-hint lb-num", children: [
            "当前已折叠：",
            a.effects.folded,
            " 块"
          ] })
        ] }),
        /* @__PURE__ */ t(
          "button",
          {
            type: "button",
            class: "lb-switch",
            role: "switch",
            "aria-label": "折叠超长稳定代码块",
            "aria-checked": l.foldCode,
            "aria-disabled": o !== null ? "true" : void 0,
            onClick: () => E("foldCode", !l.foldCode),
            children: /* @__PURE__ */ t("span", { class: "lb-switch-track", children: /* @__PURE__ */ t("span", { class: "lb-switch-thumb" }) })
          }
        )
      ] }),
      /* @__PURE__ */ t("div", { class: "lb-switch-row", children: [
        /* @__PURE__ */ t("div", { children: [
          /* @__PURE__ */ t("div", { class: "lb-row-name", children: "局部降级高半径毛玻璃（blur ≥ 4px）" }),
          /* @__PURE__ */ t("span", { class: "lb-hint", children: [
            "实际生效：",
            a.effects.blur ? "已接管局部样式" : "未接管"
          ] })
        ] }),
        /* @__PURE__ */ t(
          "button",
          {
            type: "button",
            class: "lb-switch",
            role: "switch",
            "aria-label": "局部降级高半径毛玻璃",
            "aria-checked": l.reduceBlur,
            "aria-disabled": o !== null ? "true" : void 0,
            onClick: () => E("reduceBlur", !l.reduceBlur),
            children: /* @__PURE__ */ t("span", { class: "lb-switch-track", children: /* @__PURE__ */ t("span", { class: "lb-switch-thumb" }) })
          }
        )
      ] }),
      /* @__PURE__ */ t("div", { class: "lb-switch-row", children: [
        /* @__PURE__ */ t("div", { children: [
          /* @__PURE__ */ t("div", { class: "lb-row-name", children: "局部降级高半径阴影（模糊半径 ≥ 12px）" }),
          /* @__PURE__ */ t("span", { class: "lb-hint", children: [
            "实际生效：",
            a.effects.shadows ? "已接管局部样式" : "未接管"
          ] })
        ] }),
        /* @__PURE__ */ t(
          "button",
          {
            type: "button",
            class: "lb-switch",
            role: "switch",
            "aria-label": "局部降级高半径阴影",
            "aria-checked": l.reduceShadows,
            "aria-disabled": o !== null ? "true" : void 0,
            onClick: () => E("reduceShadows", !l.reduceShadows),
            children: /* @__PURE__ */ t("span", { class: "lb-switch-track", children: /* @__PURE__ */ t("span", { class: "lb-switch-thumb" }) })
          }
        )
      ] }),
      a.effects.reason ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "warn", role: "status", children: /* @__PURE__ */ t("span", { children: [
        "局部特效说明：",
        nt(a.effects.reason)
      ] }) }) : null
    ] }),
    /* @__PURE__ */ t("section", { class: "lb-card", "aria-label": "补楼与宿主首屏加载量", children: [
      /* @__PURE__ */ t("div", { class: "lb-switch-row", children: [
        /* @__PURE__ */ t("div", { children: [
          /* @__PURE__ */ t("h2", { class: "lb-card-title", children: "触顶无感自适应补楼" }),
          /* @__PURE__ */ t("p", { class: "lb-card-desc", children: "上滑距顶 400px 内单飞触发并按耗时自适应选批，仅补原可见锚点残差；保留酒馆原生「加载更多」按钮。" })
        ] }),
        /* @__PURE__ */ t(
          "button",
          {
            type: "button",
            class: "lb-switch",
            role: "switch",
            "aria-label": "触顶无感自适应补楼",
            "aria-checked": l.autoHistory,
            "aria-disabled": o !== null ? "true" : void 0,
            onClick: () => E("autoHistory", !l.autoHistory),
            children: /* @__PURE__ */ t("span", { class: "lb-switch-track", children: /* @__PURE__ */ t("span", { class: "lb-switch-thumb" }) })
          }
        )
      ] }),
      /* @__PURE__ */ t("div", { class: "lb-toolbar", children: [
        /* @__PURE__ */ t(
          "button",
          {
            type: "button",
            class: "lb-btn",
            "aria-disabled": o !== null || a.history.phase === "loading" ? "true" : void 0,
            onClick: () => void g("history:more", (w) => w.loadMoreHistory(20)),
            children: a.history.phase === "loading" ? "补楼中…" : "分批补一页（20 条）"
          }
        ),
        /* @__PURE__ */ t("span", { class: "lb-badge lb-num", children: [
          "最近已补 ",
          a.history.loaded,
          " 条 · 批量 ",
          a.history.batch || "—"
        ] })
      ] }),
      a.history.reason ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "info", role: "status", children: /* @__PURE__ */ t("span", { children: [
        "补楼状态：",
        yn(a.history.reason)
      ] }) }) : null,
      /* @__PURE__ */ t("div", { class: "lb-divider" }),
      /* @__PURE__ */ t("div", { class: "lb-card-head", children: [
        /* @__PURE__ */ t("div", { children: [
          /* @__PURE__ */ t("div", { class: "lb-row-name", children: "SillyTavern 原生首屏加载量" }),
          /* @__PURE__ */ t("p", { class: "lb-card-desc", children: "默认只读展示，不偷偷改写。仅在你主动点击「应用首屏条数」时执行一次受控设置；发现外部修改立即放权。" })
        ] }),
        /* @__PURE__ */ t("span", { class: "lb-badge lb-num", "data-tone": "accent", children: [
          "当前：",
          _n(e.hostTruncation)
        ] })
      ] }),
      /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "info", children: [
        /* @__PURE__ */ t("span", { class: "lb-banner-title", children: "宿主原生路径" }),
        /* @__PURE__ */ t("span", { children: e.hostTruncationGuide })
      ] }),
      /* @__PURE__ */ t("div", { class: "lb-toolbar", children: [
        /* @__PURE__ */ t(
          "input",
          {
            type: "number",
            min: 5,
            max: 1e3,
            step: 5,
            class: "lb-input lb-num",
            "aria-label": "下次加载起首屏条数",
            "aria-invalid": !L,
            value: c,
            onInput: (w) => p(w.target.value)
          }
        ),
        /* @__PURE__ */ t(
          "button",
          {
            type: "button",
            class: "lb-btn",
            disabled: !L,
            "aria-disabled": o !== null ? "true" : void 0,
            onClick: () => void g("trunc:apply", (w) => w.applyHostTruncation(N)),
            children: "下次加载起设为 N"
          }
        ),
        /* @__PURE__ */ t(
          "button",
          {
            type: "button",
            class: "lb-btn",
            disabled: a.truncation.phase !== "owned",
            "aria-disabled": o !== null ? "true" : void 0,
            onClick: () => void g("trunc:release", (w) => w.releaseHostTruncation()),
            children: "归还原值"
          }
        )
      ] }),
      /* @__PURE__ */ t("div", { class: "lb-row-top", children: [
        /* @__PURE__ */ t("span", { class: "lb-badge", "data-tone": a.truncation.phase === "owned" ? "success" : "default", children: a.truncation.phase === "owned" ? "托管中" : a.truncation.phase === "released" ? "已释放托管" : a.truncation.phase === "blocked" ? "已退让" : "未托管" }),
        a.truncation.previous !== null ? /* @__PURE__ */ t("span", { class: "lb-badge lb-num", children: [
          "原值 ",
          a.truncation.previous
        ] }) : null,
        a.truncation.applied !== null ? /* @__PURE__ */ t("span", { class: "lb-badge lb-num", children: [
          "已设 ",
          a.truncation.applied
        ] }) : null,
        a.truncation.revision > 0 ? /* @__PURE__ */ t("span", { class: "lb-badge lb-num", children: [
          "修订 #",
          a.truncation.revision
        ] }) : null
      ] }),
      a.truncation.reason ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "warn", role: "status", children: /* @__PURE__ */ t("span", { children: [
        "首屏托管说明：",
        Vt(a.truncation.reason)
      ] }) }) : null
    ] }),
    /* @__PURE__ */ t("section", { class: "lb-card", "aria-label": "面板外观主题设置", children: [
      /* @__PURE__ */ t("div", { class: "lb-card-head", children: [
        /* @__PURE__ */ t("div", { children: [
          /* @__PURE__ */ t("h2", { class: "lb-card-title", children: "面板外观主题（变色龙实底引擎）" }),
          /* @__PURE__ */ t("p", { class: "lb-card-desc", children: "默认采样酒馆主色并混入 100% 不透明实底，所有文字与按钮态均通过 WCAG 4.5:1 对比度校验；换主题不重挂首屏托管。" })
        ] }),
        /* @__PURE__ */ t("span", { class: "lb-badge", "data-tone": "accent", children: wt(l.themeMode) })
      ] }),
      /* @__PURE__ */ t("div", { class: "lb-seg", role: "group", "aria-label": "选择轻舟面板外观主题", children: Vn.map((w) => /* @__PURE__ */ t(
        "button",
        {
          type: "button",
          class: "lb-seg-btn",
          "aria-pressed": l.themeMode === w,
          "aria-disabled": o !== null ? "true" : void 0,
          onClick: () => void g(`theme:${w}`, (v) => v.setThemeMode(w)),
          children: wt(w)
        },
        w
      )) })
    ] })
  ] });
}
function Ft(n) {
  const e = n.trim();
  if (!/^\d+$/.test(e)) return null;
  const r = Number(e);
  return !Number.isSafeInteger(r) || r < Y.minKeepRecentN || r > Y.maxKeepRecentN ? null : r;
}
function Wn(n) {
  const { state: e, getActions: r, onRecoverLostFocus: s, onRequestClearPins: a, onRequestAutoStepAuth: l } = n, {
    session: o,
    eligibilityStats: b,
    preview: d,
    submission: u,
    navigator: c,
    commandStatus: p,
    archive: i,
    unhideCommandStatus: h
  } = e, x = o.kind === "none" ? "none" : `${o.kind}:${o.loadEpoch}`, [k, g] = U(c.query), [T, y] = U(null), [M, E] = U(String(i.profile.keep)), [N, L] = U(String(i.profile.threshold)), [w, v] = U(!1), A = P(null), H = P(!1), $ = P(null), O = P(null), q = P(r), S = P(x), C = P(0), W = P(null), B = P(c.query), R = P(x), ne = P(s), ie = P(!0);
  q.current = r, S.current = x, ne.current = s;
  const se = () => {
    O.current !== null && (window.clearTimeout(O.current), O.current = null);
  };
  J(() => (ie.current = !0, q.current()?.refreshContextSnapshot(), () => {
    ie.current = !1, se();
  }), []), an(() => {
    R.current !== x && (R.current = x, se(), C.current++, W.current = null, H.current = !1, $.current = null, y(null), E(String(i.profile.keep)), L(String(i.profile.threshold)), B.current !== c.query && (B.current = c.query), g(c.query), ne.current?.());
  }, [x, c.query, i.profile.keep, i.profile.threshold]), J(() => {
    B.current !== c.query && (B.current = c.query, H.current || g(c.query));
  }, [c.query]);
  const ae = bt((_) => {
    se();
    const V = S.current, G = ++C.current;
    O.current = window.setTimeout(() => {
      O.current = null, !(H.current || S.current !== V || C.current !== G) && (W.current = _, q.current()?.setNavigatorQuery(_));
    }, 200);
  }, []), _e = bt(
    (_) => {
      if (A.current?.(), A.current = null, !_) return;
      const V = S.current, G = () => {
        !_.isConnected || S.current !== V || (H.current = !0, $.current = V, se(), C.current++);
      }, X = () => {
        const m = $.current;
        if (H.current = !1, $.current = null, !_.isConnected || S.current !== V || m !== null && m !== S.current) return;
        const D = _.value;
        g(D), ae(D);
      };
      _.addEventListener("compositionstart", G), _.addEventListener("compositionend", X), A.current = () => {
        _.removeEventListener("compositionstart", G), _.removeEventListener("compositionend", X);
      };
    },
    [ae]
  ), pe = Math.max(1, Math.ceil(c.totalMatched / c.pageSize)), f = o.kind === "single", F = o.kind === "group", z = u.status === "prechecking" || u.status === "in_flight", de = u.status === "locked_unknown", Je = f && e.validKeepRecentN !== null && b !== null && b.firstSegmentCountC > 0 && !z && !de, oe = Ft(M), ce = Ft(N), Me = oe !== null && ce !== null, me = async (_, V) => {
    if (w) return;
    const G = q.current();
    if (G) {
      v(!0), y(null);
      try {
        const X = await _(G);
        if (!ie.current) return;
        X.ok ? V && y(V) : y(K(X.error));
      } finally {
        ie.current && v(!1);
      }
    }
  }, Ee = async (_) => {
    if (o.kind === "none") return;
    const V = q.current();
    if (!V) return;
    y(null);
    const G = await V.locateMountedMessage({
      queryGeneration: c.queryGeneration,
      originalIndex: _,
      chatLoadEpoch: o.loadEpoch
    });
    if (ie.current) {
      if (!G.ok) {
        y(K(G.error));
        return;
      }
      if (G.data.located) {
        y(`已定位至第 #${_} 楼。`);
        return;
      }
      if (G.data.reason === "unmounted") {
        const X = G.data.unmountedApproxGap;
        y(
          X !== void 0 ? `#${_} 尚未挂载到当前页面（距已挂载区约差 ${X} 条），请使用酒馆原生「加载更多」后再定位。` : `#${_} 尚未挂载到当前页面，请使用酒馆原生「加载更多」后再定位。`
        );
      }
    }
  }, Xe = (_, V) => {
    if (o.kind !== "single") return;
    const G = q.current();
    if (!G) return;
    const X = G.requestSingleHidePreview({
      rowToken: _,
      originalIndex: V,
      chatLoadEpoch: o.loadEpoch
    });
    X.ok || y(K(X.error));
  }, Ae = (_, V) => {
    if (o.kind !== "single") return;
    const G = o.loadEpoch;
    me(
      (X) => X.togglePinMessage({ originalIndex: V, rowToken: _, chatLoadEpoch: G })
    );
  }, Ze = (_, V) => {
    if (o.kind !== "single") return;
    const G = q.current();
    if (!G) return;
    const X = G.requestSingleUnhidePreview({
      originalIndex: V,
      rowToken: _,
      chatLoadEpoch: o.loadEpoch
    });
    X.ok || y(K(X.error));
  }, et = () => {
    const _ = q.current();
    if (!_) return;
    _.setKeepRecentInput(String(i.profile.keep));
    const V = _.openBatchHidePreview();
    V.ok || y(K(V.error));
  }, xe = u.status === "idle" && u.lastOutcome ? kt(u.lastOutcome) : u.status === "locked_unknown" ? kt(u.lastOutcome) : null;
  return /* @__PURE__ */ t(re, { children: [
    /* @__PURE__ */ t("section", { class: "lb-card", "aria-label": "藏楼整理控制", children: [
      /* @__PURE__ */ t("div", { class: "lb-card-head", children: [
        /* @__PURE__ */ t("div", { children: [
          /* @__PURE__ */ t("h2", { class: "lb-card-title", children: "藏楼整理" }),
          /* @__PURE__ */ t("p", { class: "lb-card-desc", children: "仅统计当前单聊明确可见的普通消息（固定跳过 #0、已钉选楼层、已隐藏/系统与工具关联项）；保留最近 N 条，仅预览并确认最早一段连续范围。" })
        ] }),
        F ? /* @__PURE__ */ t("span", { class: "lb-badge", "data-tone": "warn", children: "群聊只读" }) : f ? /* @__PURE__ */ t("span", { class: "lb-badge", "data-tone": p.status === "verified_native" ? "success" : "warn", children: p.status === "verified_native" ? "原生 /hide 已核验" : "仅只读预览" }) : /* @__PURE__ */ t("span", { class: "lb-badge", children: "未打开聊天" })
      ] }),
      f && i.reminderCount > 0 ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "info", role: "status", children: [
        /* @__PURE__ */ t("span", { class: "lb-banner-title", children: [
          "归档提醒：共有 ",
          i.reminderCount,
          " 条较老未隐藏楼层可整理（按保留 ",
          i.profile.keep,
          " 条计，已跳过 #0 与已钉选）"
        ] }),
        /* @__PURE__ */ t("div", { class: "lb-toolbar", children: /* @__PURE__ */ t(
          "button",
          {
            type: "button",
            class: "lb-btn",
            "data-variant": "primary",
            disabled: z || de,
            onClick: et,
            children: [
              "按保留 ",
              i.profile.keep,
              " 条预览归档"
            ]
          }
        ) })
      ] }) : null,
      p.status === "unavailable" || p.status === "ownership_conflict" ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "warn", children: K(p.error) }) : p.status === "unverified" ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "warn", children: "尚未核验 ST 1.19.1 原生 /hide 命令，当前仅开放只读预览，不执行隐藏提交。" }) : null,
      z ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "info", children: [
        /* @__PURE__ */ t("span", { class: "lb-banner-title", children: "处理中…" }),
        /* @__PURE__ */ t("span", { children: "正在校验或调用原生命令，执行期间请勿切换聊天或运行其他自动改楼扩展。" })
      ] }) : null,
      xe ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": xe.tone, children: [
        /* @__PURE__ */ t("span", { class: "lb-banner-title", children: xe.title }),
        /* @__PURE__ */ t("span", { children: xe.detail })
      ] }) : null,
      d.status === "expired" ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "warn", children: [
        "上一次预览已过期（",
        d.reason === "confirmation_consumed" ? "一次性确认已消费" : "聊天状态已变化",
        "），请重新点击预览。"
      ] }) : null,
      o.kind === "none" ? /* @__PURE__ */ t("div", { class: "lb-empty", children: "请先在 SillyTavern 中打开一段单聊或群聊。" }) : F ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "warn", children: "群聊仅支持下方查找与已挂载楼层定位，不提供群聊隐藏、解藏或自动步进写入。" }) : /* @__PURE__ */ t(re, { children: [
        /* @__PURE__ */ t("div", { class: "lb-metrics", children: [
          /* @__PURE__ */ t("div", { class: "lb-metric", children: [
            /* @__PURE__ */ t("span", { class: "lb-metric-label", children: "合格可见普通消息 (M)" }),
            /* @__PURE__ */ t("span", { class: "lb-metric-val lb-num", children: b ? b.eligibleCountM : "—" }),
            /* @__PURE__ */ t("span", { class: "lb-metric-sub", children: b?.indexZeroPresent ? "首项 #0 单列不计入" : "不含特殊/系统项" })
          ] }),
          /* @__PURE__ */ t("div", { class: "lb-metric", children: [
            /* @__PURE__ */ t("span", { class: "lb-metric-label", children: "较老待整理总数" }),
            /* @__PURE__ */ t("span", { class: "lb-metric-val lb-num", children: b ? b.olderTotalCount : "—" }),
            /* @__PURE__ */ t("span", { class: "lb-metric-sub lb-num", children: [
              "已钉选保护 ",
              i.protectedCount,
              " 楼"
            ] })
          ] }),
          /* @__PURE__ */ t("div", { class: "lb-metric", children: [
            /* @__PURE__ */ t("span", { class: "lb-metric-label", children: "最早连续安全段 (C)" }),
            /* @__PURE__ */ t("span", { class: "lb-metric-val lb-num", children: b ? b.firstSegmentCountC : "—" }),
            /* @__PURE__ */ t("span", { class: "lb-metric-sub lb-num", children: b && b.unshownOlderCount > 0 ? `另有后续段 ${b.unshownOlderCount} 条` : "无后续分段" })
          ] })
        ] }),
        /* @__PURE__ */ t("div", { class: "lb-toolbar", style: { alignItems: "flex-end" }, children: [
          /* @__PURE__ */ t("div", { class: "lb-field", style: { flex: "1 1 180px" }, children: [
            /* @__PURE__ */ t("label", { class: "lb-label", for: "lb-keep-n", children: [
              /* @__PURE__ */ t("span", { children: "保留最近 N 条（本页临时）" }),
              /* @__PURE__ */ t("span", { class: "lb-hint lb-num", children: [
                Y.minKeepRecentN,
                "–",
                Y.maxKeepRecentN
              ] })
            ] }),
            /* @__PURE__ */ t(
              "input",
              {
                id: "lb-keep-n",
                type: "text",
                inputMode: "numeric",
                class: "lb-input lb-num",
                value: e.keepRecentInput,
                "aria-invalid": e.validKeepRecentN === null,
                onInput: (_) => q.current()?.setKeepRecentInput(_.currentTarget.value)
              }
            )
          ] }),
          /* @__PURE__ */ t(
            "button",
            {
              type: "button",
              class: "lb-btn",
              "data-variant": "primary",
              disabled: !Je,
              onClick: () => {
                const _ = q.current()?.openBatchHidePreview();
                _ && !_.ok && y(K(_.error));
              },
              children: "预览拟隐藏项"
            }
          )
        ] }),
        e.validKeepRecentN === null ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "danger", children: [
          "请输入 ",
          Y.minKeepRecentN,
          " 至 ",
          Y.maxKeepRecentN,
          " 之间的正整数。"
        ] }) : null
      ] })
    ] }),
    f ? /* @__PURE__ */ t("section", { class: "lb-card", "aria-label": "钉选保护与自动藏楼策略", children: [
      /* @__PURE__ */ t("div", { class: "lb-card-head", children: [
        /* @__PURE__ */ t("div", { children: [
          /* @__PURE__ */ t("h2", { class: "lb-card-title", children: "关键楼层钉选（Pin）与自动藏楼策略" }),
          /* @__PURE__ */ t("p", { class: "lb-card-desc", children: "Pin 基于消息指纹匹配（非纯楼号），在批藏与自动步进中永久豁免；自动步进必须针对当前单聊单独显式授权，绝不从默认模板继承。" })
        ] }),
        /* @__PURE__ */ t("div", { class: "lb-row-top", children: [
          /* @__PURE__ */ t(
            "span",
            {
              class: "lb-badge",
              "data-tone": i.autoFuse ? "danger" : i.profile.mode === "auto_step" ? "success" : "accent",
              children: i.autoFuse ? "本页自动步进已熔断退让" : i.profile.mode === "auto_step" ? "本聊：自动步进（已授权）" : "本聊：手动提醒"
            }
          ),
          /* @__PURE__ */ t("span", { class: "lb-badge", children: i.hasOverride ? "本聊独立规则" : "继承账户默认" }),
          i.pending ? /* @__PURE__ */ t("span", { class: "lb-badge", "data-tone": "warn", children: "自动步进等待空闲…" }) : null,
          i.saving ? /* @__PURE__ */ t("span", { class: "lb-badge", children: "保存请求中…" }) : null
        ] })
      ] }),
      i.autoFuse ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "danger", role: "status", children: [
        /* @__PURE__ */ t("span", { class: "lb-banner-title", children: "本页自动步进已熔断退让" }),
        /* @__PURE__ */ t("span", { children: [
          "原因：",
          Ut(i.autoFuse),
          "。本页不再自动派发 /hide，请核对聊天后手动处理或切回手动提醒。"
        ] })
      ] }) : null,
      i.writable ? null : /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "warn", role: "status", children: "当前账户未核验或配置为只读保护，Pin 与归档策略设置已锁定。" }),
      /* @__PURE__ */ t("div", { class: "lb-metrics", children: [
        /* @__PURE__ */ t("div", { class: "lb-metric", children: [
          /* @__PURE__ */ t("span", { class: "lb-metric-label", children: "本聊 Pin 记录 / 命中楼数" }),
          /* @__PURE__ */ t("span", { class: "lb-metric-val lb-num", children: [
            i.pinCount,
            " 条 / ",
            i.protectedCount,
            " 楼"
          ] }),
          /* @__PURE__ */ t("span", { class: "lb-metric-sub", children: "编辑正文或换 Swipe 可能改变指纹命中" })
        ] }),
        /* @__PURE__ */ t("div", { class: "lb-metric", children: [
          /* @__PURE__ */ t("span", { class: "lb-metric-label", children: "账户默认模板（仅手动）" }),
          /* @__PURE__ */ t("span", { class: "lb-metric-val lb-num", children: [
            "保留 ",
            i.defaults.keep,
            " · 提醒 ≥",
            i.defaults.threshold
          ] }),
          /* @__PURE__ */ t("span", { class: "lb-metric-sub", children: i.lastAutoStage ? `上次自动步进阶段：${i.lastAutoStage}` : "尚未触发自动步进" })
        ] })
      ] }),
      /* @__PURE__ */ t("div", { class: "lb-form-grid", children: [
        /* @__PURE__ */ t("div", { class: "lb-field", children: [
          /* @__PURE__ */ t("label", { class: "lb-label", for: "lb-archive-keep", children: /* @__PURE__ */ t("span", { children: "策略保留最近 N 条" }) }),
          /* @__PURE__ */ t(
            "input",
            {
              id: "lb-archive-keep",
              type: "text",
              inputMode: "numeric",
              class: "lb-input lb-num",
              "aria-invalid": oe === null,
              value: M,
              onInput: (_) => E(_.currentTarget.value)
            }
          )
        ] }),
        /* @__PURE__ */ t("div", { class: "lb-field", children: [
          /* @__PURE__ */ t("label", { class: "lb-label", for: "lb-archive-threshold", children: /* @__PURE__ */ t("span", { children: "提醒阈值（仅控制手动提醒）" }) }),
          /* @__PURE__ */ t(
            "input",
            {
              id: "lb-archive-threshold",
              type: "text",
              inputMode: "numeric",
              class: "lb-input lb-num",
              "aria-invalid": ce === null,
              value: N,
              onInput: (_) => L(_.currentTarget.value)
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ t("div", { class: "lb-toolbar", children: [
        /* @__PURE__ */ t(
          "button",
          {
            type: "button",
            class: "lb-btn",
            disabled: !i.writable || !Me || w,
            onClick: () => {
              oe === null || ce === null || me(
                (_) => _.setArchiveDefaults({
                  keep: oe,
                  threshold: ce
                }),
                "已更新账户默认手动提醒模板（已请求宿主防抖保存）。"
              );
            },
            children: "设为账户默认"
          }
        ),
        /* @__PURE__ */ t(
          "button",
          {
            type: "button",
            class: "lb-btn",
            disabled: !i.writable || !i.scope || !Me || w,
            onClick: () => {
              const _ = i.scope;
              !_ || oe === null || ce === null || me(
                (V) => V.setChatArchive({
                  scope: _,
                  mode: "manual_remind",
                  keep: oe,
                  threshold: ce
                }),
                "已将当前单聊设为「手动提醒」模式。"
              );
            },
            children: "设为本聊手动提醒"
          }
        ),
        /* @__PURE__ */ t(
          "button",
          {
            type: "button",
            class: "lb-btn",
            "data-variant": "primary",
            disabled: !i.writable || !i.scope || !Me || w || p.status !== "verified_native",
            onClick: () => {
              const _ = i.scope;
              !_ || oe === null || ce === null || l?.({
                scope: _,
                keep: oe,
                threshold: ce
              });
            },
            children: "开启本聊自动步进…"
          }
        ),
        i.hasOverride ? /* @__PURE__ */ t(
          "button",
          {
            type: "button",
            class: "lb-btn",
            disabled: !i.writable || !i.scope || w,
            onClick: () => {
              const _ = i.scope;
              _ && me(
                (V) => V.setChatArchive({ scope: _, mode: "inherit" }),
                "已恢复继承账户默认手动模板。"
              );
            },
            children: "恢复继承默认"
          }
        ) : null,
        /* @__PURE__ */ t(
          "button",
          {
            type: "button",
            class: "lb-btn",
            "data-variant": "danger",
            disabled: !i.writable || !i.scope || i.pinCount === 0 || w,
            onClick: () => {
              const _ = i.scope;
              _ && a?.({
                scope: _,
                pinCount: i.pinCount,
                protectedCount: i.protectedCount
              });
            },
            children: "清空本聊 Pin"
          }
        )
      ] })
    ] }) : null,
    /* @__PURE__ */ t("section", { class: "lb-card", "aria-label": "当前聊天导航与查找", children: [
      /* @__PURE__ */ t("div", { class: "lb-card-head", children: [
        /* @__PURE__ */ t("div", { children: [
          /* @__PURE__ */ t("h2", { class: "lb-card-title", children: [
            "当前聊天导航（每页 ",
            c.pageSize,
            " 条）"
          ] }),
          /* @__PURE__ */ t("p", { class: "lb-card-desc", children: "仅检索合格可见正文与原索引号；隐藏或系统消息仅显编号与状态，绝不泄露正文摘要。" })
        ] }),
        c.truncated ? /* @__PURE__ */ t("span", { class: "lb-badge lb-num", "data-tone": "warn", children: [
          "结果已截断至前 ",
          Y.searchMaxResults,
          " 条"
        ] }) : null
      ] }),
      /* @__PURE__ */ t("div", { class: "lb-field", children: [
        /* @__PURE__ */ t("label", { class: "lb-label", for: "lb-nav-search", children: /* @__PURE__ */ t("span", { children: "搜索当前聊天（可见正文或纯数字楼层号）" }) }),
        /* @__PURE__ */ t("div", { class: "lb-toolbar", children: [
          /* @__PURE__ */ t(
            "input",
            {
              ref: _e,
              id: "lb-nav-search",
              type: "search",
              class: "lb-input",
              placeholder: "输入关键词，或输入纯数字楼层号…",
              value: k,
              onInput: (_) => {
                const V = _.currentTarget;
                if (!V.isConnected) return;
                const G = V.value;
                g(G), !H.current && !_.isComposing && (G !== W.current || O.current !== null) && ae(G);
              }
            },
            x
          ),
          /* @__PURE__ */ t("div", { class: "lb-seg", role: "group", "aria-label": "楼层筛选", children: [
            /* @__PURE__ */ t(
              "button",
              {
                type: "button",
                class: "lb-seg-btn",
                "aria-pressed": c.filter === "all",
                onClick: () => q.current()?.setNavigatorFilter("all"),
                children: "全部"
              }
            ),
            /* @__PURE__ */ t(
              "button",
              {
                type: "button",
                class: "lb-seg-btn",
                "aria-pressed": c.filter === "hidden_or_system",
                onClick: () => q.current()?.setNavigatorFilter("hidden_or_system"),
                children: "隐藏或系统标记"
              }
            )
          ] })
        ] })
      ] }),
      c.filter === "hidden_or_system" && f ? /* @__PURE__ */ t("div", { class: "lb-toolbar", children: [
        /* @__PURE__ */ t(
          "span",
          {
            class: "lb-badge",
            "data-tone": h.status === "verified_native" ? "success" : "warn",
            children: h.status === "verified_native" ? "原生 /unhide 已核验" : "解藏仅只读预览"
          }
        ),
        /* @__PURE__ */ t(
          "button",
          {
            type: "button",
            class: "lb-btn",
            disabled: !i.scope || z || de,
            onClick: () => {
              const _ = i.scope;
              if (!_) return;
              const V = q.current()?.openBatchUnhidePreview(_);
              V && !V.ok && y(K(V.error));
            },
            children: "批量预览解藏最早一段"
          }
        )
      ] }) : null,
      T ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "info", role: "status", children: T }) : null,
      c.error ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "danger", children: K(c.error) }) : null,
      c.items.length === 0 ? /* @__PURE__ */ t("div", { class: "lb-empty", children: c.busy ? "检索中…" : "当前筛选下没有匹配楼层。" }) : /* @__PURE__ */ t("div", { class: "lb-list", role: "list", children: c.items.map(
        (_) => _.kind === "eligible_visible" ? /* @__PURE__ */ t("div", { class: "lb-row", role: "listitem", children: [
          /* @__PURE__ */ t("div", { class: "lb-row-main", children: [
            /* @__PURE__ */ t("div", { class: "lb-row-top", children: [
              /* @__PURE__ */ t("span", { class: "lb-badge lb-num", "data-tone": "accent", children: [
                "#",
                _.originalIndex
              ] }),
              /* @__PURE__ */ t("span", { class: "lb-row-name", children: _.authorName }),
              _.pinned ? /* @__PURE__ */ t("span", { class: "lb-badge", "data-tone": "success", children: "📌 已钉选" }) : null,
              _.isMounted ? null : /* @__PURE__ */ t("span", { class: "lb-badge", children: "未挂载" }),
              _.singleHideBlockedReason ? /* @__PURE__ */ t("span", { class: "lb-badge", "data-tone": "warn", children: St(_.singleHideBlockedReason) }) : null
            ] }),
            /* @__PURE__ */ t("div", { class: "lb-row-snippet", children: _.snippet || "（空文本）" })
          ] }),
          /* @__PURE__ */ t("div", { class: "lb-row-actions", children: [
            /* @__PURE__ */ t(
              "button",
              {
                type: "button",
                class: "lb-btn",
                onClick: () => void Ee(_.originalIndex),
                children: "定位"
              }
            ),
            _.canPin ? /* @__PURE__ */ t(
              "button",
              {
                type: "button",
                class: "lb-btn",
                "aria-pressed": _.pinned,
                disabled: w,
                onClick: () => Ae(_.rowToken, _.originalIndex),
                children: _.pinned ? "取消钉选" : "📌 钉选"
              }
            ) : null,
            /* @__PURE__ */ t(
              "button",
              {
                type: "button",
                class: "lb-btn",
                disabled: !_.canRequestSingleHide,
                title: St(_.singleHideBlockedReason),
                onClick: () => Xe(_.rowToken, _.originalIndex),
                children: _.canRequestSingleHide && _.singleHideBlockedReason !== null ? "预览" : "隐藏"
              }
            )
          ] })
        ] }, _.originalIndex) : /* @__PURE__ */ t("div", { class: "lb-row", role: "listitem", style: { opacity: 0.85 }, children: [
          /* @__PURE__ */ t("div", { class: "lb-row-main", children: /* @__PURE__ */ t("div", { class: "lb-row-top", children: [
            /* @__PURE__ */ t("span", { class: "lb-badge lb-num", children: [
              "#",
              _.originalIndex
            ] }),
            /* @__PURE__ */ t("span", { class: "lb-badge", "data-tone": "warn", children: [
              _.isIndexZero ? "首项 #0 · " : "",
              _.statusLabel
            ] }),
            _.isMounted ? null : /* @__PURE__ */ t("span", { class: "lb-badge", children: "未挂载" })
          ] }) }),
          /* @__PURE__ */ t("div", { class: "lb-row-actions", children: [
            /* @__PURE__ */ t(
              "button",
              {
                type: "button",
                class: "lb-btn",
                onClick: () => void Ee(_.originalIndex),
                children: "定位"
              }
            ),
            _.restoreRowToken ? /* @__PURE__ */ t(
              "button",
              {
                type: "button",
                class: "lb-btn",
                disabled: z || de,
                onClick: () => Ze(_.restoreRowToken, _.originalIndex),
                children: "预览解藏"
              }
            ) : null
          ] })
        ] }, _.originalIndex)
      ) }),
      /* @__PURE__ */ t("div", { class: "lb-pager", children: [
        /* @__PURE__ */ t(
          "button",
          {
            type: "button",
            class: "lb-btn",
            disabled: c.page <= 1,
            onClick: () => q.current()?.setNavigatorPage(c.page - 1),
            children: "上一页"
          }
        ),
        /* @__PURE__ */ t("span", { class: "lb-pager-info lb-num", children: [
          "第 ",
          c.page,
          " / ",
          pe,
          " 页 · 共 ",
          c.totalMatched,
          " 条"
        ] }),
        /* @__PURE__ */ t(
          "button",
          {
            type: "button",
            class: "lb-btn",
            disabled: c.page >= pe,
            onClick: () => q.current()?.setNavigatorPage(c.page + 1),
            children: "下一页"
          }
        )
      ] })
    ] })
  ] });
}
function Qn(n) {
  const { state: e, actions: r, onRequestDeleteFont: s } = n, a = P(null), [l, o] = U(e.fontSizePx !== null ? String(e.fontSizePx) : ""), [b, d] = U(e.lineHeight !== null ? String(e.lineHeight) : ""), [u, c] = U(null), [p, i] = U(null), [h, x] = U(null), [k, g] = U(null), [T, y] = U(!1), M = P(e.fontSizePx), E = P(e.lineHeight), N = P(e.txStatus);
  J(() => {
    N.current !== e.txStatus && (N.current = e.txStatus, g(null));
  }, [e.txStatus]), J(() => {
    M.current !== e.fontSizePx && (M.current = e.fontSizePx, o(e.fontSizePx !== null ? String(e.fontSizePx) : ""), c(null));
  }, [e.fontSizePx]), J(() => {
    E.current !== e.lineHeight && (E.current = e.lineHeight, d(e.lineHeight !== null ? String(e.lineHeight) : ""), i(null));
  }, [e.lineHeight]);
  const L = e.account.status !== "unknown", w = e.fonts.find((C) => C.id === e.appliedFontId) ?? null, v = e.fonts.find((C) => C.id === e.requestedFontId) ?? null, A = async (C) => {
    const W = C.trim();
    if (W === "") {
      c(null), x(null);
      const ne = await r.setFontSizePx(null);
      ne.ok || c(K(ne.error));
      return;
    }
    const B = Number(W);
    if (!Number.isFinite(B) || B < Y.fontSizeMinPx || B > Y.fontSizeMaxPx) {
      c(`字号需在 ${Y.fontSizeMinPx}–${Y.fontSizeMaxPx} px 之间`);
      return;
    }
    c(null), x(null);
    const R = await r.setFontSizePx(B);
    R.ok || c(K(R.error));
  }, H = async (C) => {
    const W = C.trim();
    if (W === "") {
      i(null), x(null);
      const ne = await r.setLineHeight(null);
      ne.ok || i(K(ne.error));
      return;
    }
    const B = Number(W);
    if (!Number.isFinite(B) || B < Y.lineHeightMin || B > Y.lineHeightMax) {
      i(`行高需在 ${Y.lineHeightMin}–${Y.lineHeightMax} 之间`);
      return;
    }
    i(null), x(null);
    const R = await r.setLineHeight(B);
    R.ok || i(K(R.error));
  }, $ = async (C) => {
    const W = C.currentTarget, B = W.files?.[0];
    if (W.value = "", !B) return;
    g(null);
    const R = await r.uploadLocalFont(B);
    !R.ok && (R.error.code === "access_denied" || R.error.code === "busy") && g(`上传「${B.name}」未受理：${K(R.error)}`);
  }, O = async (C) => {
    const W = C.currentTarget, B = W.value;
    x(null);
    const R = await r.selectBodyFont(B || null);
    R.ok || (x(K(R.error)), W.value = e.requestedFontId ?? "");
  }, q = e.registrationStatus === "registered" ? "success" : e.registrationStatus === "loading" ? "accent" : e.registrationStatus === "unselected" ? void 0 : "danger", S = {};
  return e.userEnabled && w && (S.fontFamily = `"${w.internalFamily}", system-ui, -apple-system, sans-serif`), e.userEnabled && e.fontSizePx !== null && (S.fontSize = `${e.fontSizePx}px`), e.userEnabled && e.lineHeight !== null && (S.lineHeight = String(e.lineHeight)), /* @__PURE__ */ t(re, { children: [
    /* @__PURE__ */ t("section", { class: "lb-card", "aria-label": "安心字体主控与排版", children: [
      /* @__PURE__ */ t("div", { class: "lb-switch-row", children: [
        /* @__PURE__ */ t("div", { children: [
          /* @__PURE__ */ t("h2", { class: "lb-card-title", children: "启用安心字体" }),
          /* @__PURE__ */ t("p", { class: "lb-card-desc", children: "仅作用于通过安全白名单核验的普通正文段落，绝不覆盖全局按钮、代码、表格、SVG 或互动卡片。" })
        ] }),
        /* @__PURE__ */ t(
          "button",
          {
            type: "button",
            class: "lb-switch",
            role: "switch",
            "aria-label": "启用安心字体",
            "aria-checked": e.userEnabled,
            disabled: T,
            onClick: async () => {
              if (T) return;
              y(!0), x(null);
              const C = await r.setTypographyEnabled(!e.userEnabled);
              C.ok || x(K(C.error)), y(!1);
            },
            children: /* @__PURE__ */ t("span", { class: "lb-switch-track", children: /* @__PURE__ */ t("span", { class: "lb-switch-thumb" }) })
          }
        )
      ] }),
      /* @__PURE__ */ t("div", { class: "lb-row-top", children: [
        /* @__PURE__ */ t("span", { class: "lb-badge lb-num", "data-tone": "accent", children: [
          "已应用段落 ",
          e.appliedParagraphCount
        ] }),
        /* @__PURE__ */ t("span", { class: "lb-badge lb-num", children: [
          "安全跳过楼层 ",
          e.skippedMessageCount
        ] }),
        /* @__PURE__ */ t("span", { class: "lb-badge", "data-tone": q, children: xn(e.registrationStatus) })
      ] }),
      /* @__PURE__ */ t("div", { class: "lb-field", children: [
        /* @__PURE__ */ t("label", { class: "lb-label", for: "lb-body-font", children: [
          /* @__PURE__ */ t("span", { children: "正文字体（本机上传）" }),
          /* @__PURE__ */ t("span", { class: "lb-hint", children: [
            "当前生效：",
            e.userEnabled && w ? w.displayName : "跟随主题"
          ] })
        ] }),
        /* @__PURE__ */ t(
          "select",
          {
            id: "lb-body-font",
            class: "lb-select",
            value: e.requestedFontId ?? "",
            disabled: !L || !e.userEnabled,
            onChange: (C) => void O(C),
            children: [
              /* @__PURE__ */ t("option", { value: "", children: "跟随主题" }),
              e.fonts.map((C) => /* @__PURE__ */ t("option", { value: C.id, children: [
                C.displayName,
                " (",
                C.format.toUpperCase(),
                " · ",
                ue(C.sizeBytes),
                ")"
              ] }, C.id))
            ]
          }
        ),
        e.userEnabled ? null : /* @__PURE__ */ t("span", { class: "lb-hint", children: "请先开启上方「启用安心字体」开关，再选择正文字体。" })
      ] }),
      e.registrationError ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "danger", children: [
        /* @__PURE__ */ t("span", { class: "lb-banner-title", children: w && v && w.id !== v.id ? `切换至「${v.displayName}」失败，当前仍保持「${w.displayName}」生效` : "字体注册未完成" }),
        /* @__PURE__ */ t("span", { children: K(e.registrationError) })
      ] }) : null,
      h ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "danger", role: "alert", children: [
        /* @__PURE__ */ t("span", { class: "lb-banner-title", children: "排版操作未成功" }),
        /* @__PURE__ */ t("span", { children: h })
      ] }) : null,
      /* @__PURE__ */ t("div", { class: "lb-form-grid", children: [
        /* @__PURE__ */ t("div", { class: "lb-field", children: [
          /* @__PURE__ */ t("label", { class: "lb-label", for: "lb-font-size", children: [
            /* @__PURE__ */ t("span", { children: "正文字号 (px)" }),
            /* @__PURE__ */ t("span", { class: "lb-hint lb-num", children: [
              Y.fontSizeMinPx,
              "–",
              Y.fontSizeMaxPx,
              "，留空跟随主题"
            ] })
          ] }),
          /* @__PURE__ */ t(
            "input",
            {
              id: "lb-font-size",
              type: "number",
              inputMode: "decimal",
              min: Y.fontSizeMinPx,
              max: Y.fontSizeMaxPx,
              step: "0.5",
              class: "lb-input lb-num",
              placeholder: "跟随主题",
              value: l,
              "aria-invalid": u !== null,
              onInput: (C) => o(C.currentTarget.value),
              onBlur: () => void A(l),
              onKeyDown: (C) => {
                C.key === "Enter" && A(l);
              }
            }
          ),
          u ? /* @__PURE__ */ t("span", { class: "lb-hint", style: { color: "var(--lb-danger)" }, children: u }) : null
        ] }),
        /* @__PURE__ */ t("div", { class: "lb-field", children: [
          /* @__PURE__ */ t("label", { class: "lb-label", for: "lb-line-height", children: [
            /* @__PURE__ */ t("span", { children: "正文行高 (倍)" }),
            /* @__PURE__ */ t("span", { class: "lb-hint lb-num", children: [
              Y.lineHeightMin,
              "–",
              Y.lineHeightMax,
              "，留空跟随主题"
            ] })
          ] }),
          /* @__PURE__ */ t(
            "input",
            {
              id: "lb-line-height",
              type: "number",
              inputMode: "decimal",
              min: Y.lineHeightMin,
              max: Y.lineHeightMax,
              step: "0.05",
              class: "lb-input lb-num",
              placeholder: "跟随主题",
              value: b,
              "aria-invalid": p !== null,
              onInput: (C) => d(C.currentTarget.value),
              onBlur: () => void H(b),
              onKeyDown: (C) => {
                C.key === "Enter" && H(b);
              }
            }
          ),
          p ? /* @__PURE__ */ t("span", { class: "lb-hint", style: { color: "var(--lb-danger)" }, children: p }) : null
        ] })
      ] }),
      /* @__PURE__ */ t("div", { class: "lb-field", children: [
        /* @__PURE__ */ t("div", { class: "lb-label", children: [
          /* @__PURE__ */ t("span", { children: "纯文本样例预览" }),
          /* @__PURE__ */ t(
            "button",
            {
              type: "button",
              class: "lb-btn",
              onClick: async () => {
                x(null);
                const C = await r.resetTypographyStyle();
                C.ok || x(K(C.error));
              },
              children: "重置排版"
            }
          )
        ] }),
        /* @__PURE__ */ t("div", { class: "lb-preview-box", style: S, children: e.previewText })
      ] })
    ] }),
    /* @__PURE__ */ t("section", { id: "lb-font-library", class: "lb-card", "aria-label": "本机字体库", children: [
      /* @__PURE__ */ t("div", { class: "lb-card-head", children: [
        /* @__PURE__ */ t("div", { children: [
          /* @__PURE__ */ t("h2", { class: "lb-card-title", children: "本机字体库（仅存当前账户分区）" }),
          /* @__PURE__ */ t("p", { class: "lb-card-desc", children: [
            "支持 ",
            Y.fontAllowedExtensions.join(" / "),
            "，单文件上限 30 MiB，按需注册、关闭即撤引用。"
          ] })
        ] }),
        /* @__PURE__ */ t("div", { children: [
          /* @__PURE__ */ t(
            "input",
            {
              ref: a,
              type: "file",
              accept: Y.fontAllowedExtensions.join(","),
              class: "lb-sr-only",
              tabIndex: -1,
              onChange: (C) => void $(C)
            }
          ),
          /* @__PURE__ */ t(
            "button",
            {
              type: "button",
              class: "lb-btn",
              "data-variant": "primary",
              disabled: !L || e.txStatus.status === "uploading" || e.txStatus.status === "deleting",
              onClick: () => a.current?.click(),
              children: e.txStatus.status === "uploading" ? "上传校验中…" : "上传本地字体"
            }
          )
        ] })
      ] }),
      L ? null : /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "warn", children: wn(e.account) }),
      k ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "danger", role: "alert", children: [
        /* @__PURE__ */ t("span", { class: "lb-banner-title", children: "字体库操作未受理" }),
        /* @__PURE__ */ t("span", { children: k })
      ] }) : e.txStatus.status === "failed" ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "danger", role: "alert", children: [
        /* @__PURE__ */ t("span", { class: "lb-banner-title", children: e.txStatus.action === "upload" ? "上传字体失败" : "删除字体失败" }),
        /* @__PURE__ */ t("span", { children: K(e.txStatus.error) })
      ] }) : e.txStatus.status === "succeeded" ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "success", children: e.txStatus.action === "upload" ? "字体已通过校验并写入本机字体库，开启「启用安心字体」后即可在上方下拉中选择使用。" : "已从本机字体库删除该字体。" }) : null,
      e.fonts.length === 0 ? /* @__PURE__ */ t("div", { class: "lb-empty", children: "当前账户尚未上传本机字体文件。" }) : /* @__PURE__ */ t("div", { class: "lb-list", role: "list", children: e.fonts.map((C) => /* @__PURE__ */ t("div", { class: "lb-row", role: "listitem", children: [
        /* @__PURE__ */ t("div", { class: "lb-row-main", children: /* @__PURE__ */ t("div", { class: "lb-row-top", children: [
          /* @__PURE__ */ t("span", { class: "lb-row-name", children: C.displayName }),
          /* @__PURE__ */ t("span", { class: "lb-badge", children: C.format.toUpperCase() }),
          /* @__PURE__ */ t("span", { class: "lb-badge lb-num", children: ue(C.sizeBytes) }),
          e.appliedFontId === C.id && e.userEnabled ? /* @__PURE__ */ t("span", { class: "lb-badge", "data-tone": "success", children: "当前生效" }) : null
        ] }) }),
        /* @__PURE__ */ t("div", { class: "lb-row-actions", children: /* @__PURE__ */ t(
          "button",
          {
            type: "button",
            class: "lb-btn",
            "data-variant": "danger",
            disabled: !L || e.txStatus.status === "deleting",
            onClick: () => s(C),
            children: "删除"
          }
        ) })
      ] }, C.id)) })
    ] })
  ] });
}
function ht(n) {
  const e = (r) => String(r).padStart(2, "0");
  return `${e(n.getHours())}:${e(n.getMinutes())}:${e(n.getSeconds())}`;
}
function Yn(n) {
  const e = new Date(n), r = (s) => String(s).padStart(2, "0");
  return `${e.getFullYear()}-${r(e.getMonth() + 1)}-${r(e.getDate())} ${ht(e)}`;
}
function st(n) {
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
function Jn(n) {
  return n === "overwrite" ? "覆盖前备份" : n === "import" ? "导入备份" : "清理备份";
}
function Xn(n) {
  const r = [`${{
    recycle: "移入回收站",
    restore: "从回收站还原",
    purge: "永久删除回收站记录",
    clear_bucket: "清理缓存桶",
    export: "准备导出",
    import: "导入回收站"
  }[n.kind]}：完成 ${n.completed}/${n.requested}`];
  return n.backedUp > 0 && r.push(`已校验备份 ${n.backedUp} 条`), n.skipped && r.push("冲突项已跳过"), n.failed && r.push(`失败原因：${Ut(n.failed)}`), r.join(" · ");
}
function Zn(n) {
  const { state: e, getActions: r, exportPayload: s, onClearExportPayload: a } = n, [l, o] = U("localStorage"), [b, d] = U(e.searchQuery), [u, c] = U([]), [p, i] = U([]), [h, x] = U(!1), [k, g] = U(""), [T, y] = U(!1), [M, E] = U(
    null
  ), N = P(null), L = P(!1), w = P(!1), v = P(r), A = P(e.searchQuery), H = P(e.scanGeneration), $ = P(a), O = P(!0);
  v.current = r, $.current = a, J(() => (O.current = !0, () => {
    O.current = !1, g(""), $.current();
  }), []), J(() => {
    H.current !== e.scanGeneration && (H.current = e.scanGeneration, c([]));
  }, [e.scanGeneration]), J(() => {
    const f = new Set(e.vault.map((F) => F.id));
    i((F) => F.filter((z) => f.has(z)));
  }, [e.vault]), J(() => {
    A.current !== e.searchQuery && (A.current = e.searchQuery, L.current || d(e.searchQuery));
  }, [e.searchQuery]);
  const q = bt((f) => {
    if (N.current?.(), N.current = null, !f) return;
    const F = () => {
      L.current = !0;
    }, z = () => {
      L.current = !1;
      const de = f.value;
      d(de), v.current()?.setStorageSearchQuery(de);
    };
    f.addEventListener("compositionstart", F), f.addEventListener("compositionend", z), N.current = () => {
      f.removeEventListener("compositionstart", F), f.removeEventListener("compositionend", z);
    };
  }, []);
  J(() => {
    !w.current && e.scanStatus === "idle" && (w.current = !0, v.current()?.rescanStorageCheckup());
  }, [e.scanStatus]);
  const S = async (f) => {
    const F = v.current();
    if (!F) return;
    E(null);
    const z = await F.inspectDomain(f);
    O.current && (z.ok || E({ tone: "warn", text: K(z.error) }));
  }, C = (f) => {
    o(f), E(null), f === "databases" && e.phases.databases === "idle" && S("databases"), f === "buckets" && e.phases.buckets === "idle" && S("buckets"), f === "vault" && e.phases.vault === "idle" && S("vault");
  }, W = (f) => {
    c((F) => F.includes(f) ? F.filter((z) => z !== f) : [...F, f]);
  }, B = (f) => {
    i((F) => F.includes(f) ? F.filter((z) => z !== f) : [...F, f]);
  }, R = async (f) => {
    const F = v.current();
    if (!F) return;
    E(null);
    const z = await F.previewCleanup(f);
    O.current && (z.ok ? f.kind === "import" && (g(""), x(!1)) : E({ tone: "danger", text: K(z.error) }));
  }, ne = () => {
    if (s)
      try {
        const f = new Blob([s.json], { type: s.mime }), F = URL.createObjectURL(f), z = document.createElement("a");
        z.href = F, z.download = s.fileName, z.rel = "noopener", z.style.display = "none", document.body.appendChild(z), z.click(), z.remove(), URL.revokeObjectURL(F), E({ tone: "info", text: `已发起文件下载（${s.fileName}），请在浏览器下载记录确认。` });
      } catch {
        E({ tone: "warn", text: "浏览器拦截了下载，请改用「系统分享」「复制 JSON」或「纯文本预览」。" });
      }
  }, ie = async () => {
    if (!s) return;
    const f = typeof navigator < "u" ? navigator : null;
    if (!f || typeof f.share != "function") {
      E({ tone: "warn", text: "当前浏览器不支持系统分享，请改用文件下载或复制 JSON。" });
      return;
    }
    try {
      const F = new File([s.json], s.fileName, { type: s.mime });
      typeof f.canShare == "function" && f.canShare({ files: [F] }) ? await f.share({ files: [F], title: s.fileName }) : await f.share({ title: s.fileName, text: s.json }), O.current && E({ tone: "info", text: "系统分享面板已完成交接，请核对目标应用是否已保存文件。" });
    } catch (F) {
      if (!O.current) return;
      const z = F instanceof Error && F.name === "AbortError";
      E({
        tone: "warn",
        text: z ? "已取消系统分享（未保存至站外）。" : "系统分享失败，请改用文件下载或复制 JSON。"
      });
    }
  }, se = async () => {
    if (s)
      try {
        await navigator.clipboard.writeText(s.json), O.current && E({ tone: "info", text: "已复制备份 JSON 到剪贴板，请自行粘贴保存至备忘录或文件。" });
      } catch {
        O.current && E({ tone: "warn", text: "剪贴板写入受限，请点「展开纯文本」手动全选复制。" });
      }
  }, ae = e.filteredItems.filter((f) => !f.protected).map((f) => f.key), _e = new Set(u), pe = new Set(p);
  return /* @__PURE__ */ t(re, { children: [
    /* @__PURE__ */ t("section", { class: "lb-card", "aria-label": "站点存储体检与安全大扫除", children: [
      /* @__PURE__ */ t("div", { class: "lb-card-head", children: [
        /* @__PURE__ */ t("div", { children: [
          /* @__PURE__ */ t("h2", { class: "lb-card-title", children: "存储体检与安全大扫除" }),
          /* @__PURE__ */ t("p", { class: "lb-card-desc", children: "扫描只读、清理经二次确认与 SafeVault 往返校验；分类仅为启发式参考，不作垃圾证明。" })
        ] }),
        /* @__PURE__ */ t("div", { class: "lb-row-actions", children: [
          /* @__PURE__ */ t(
            "button",
            {
              type: "button",
              class: "lb-btn",
              disabled: e.scanStatus === "scanning",
              onClick: () => void v.current()?.rescanStorageCheckup(),
              children: e.scanStatus === "scanning" ? "扫描中…" : "重新扫描"
            }
          ),
          /* @__PURE__ */ t(
            "button",
            {
              type: "button",
              class: "lb-btn",
              disabled: e.phases.dom === "scanning",
              onClick: () => void S("dom"),
              children: e.phases.dom === "scanning" ? "统计中…" : "页面 DOM 统计"
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ t("div", { class: "lb-metrics", children: [
        /* @__PURE__ */ t("div", { class: "lb-metric", children: [
          /* @__PURE__ */ t("span", { class: "lb-metric-label", children: "LocalStorage（键数与文本估值）" }),
          e.localStorageMetric.status === "ready" ? /* @__PURE__ */ t(re, { children: [
            /* @__PURE__ */ t("span", { class: "lb-metric-val lb-num", children: [
              "约 ",
              ue(e.localStorageMetric.approxTextBytes)
            ] }),
            /* @__PURE__ */ t("span", { class: "lb-metric-sub lb-num", children: [
              "共 ",
              e.localStorageMetric.keyCount,
              " 个键"
            ] })
          ] }) : /* @__PURE__ */ t(re, { children: [
            /* @__PURE__ */ t("span", { class: "lb-metric-val", style: { color: "var(--lb-danger)" }, children: "读取受限" }),
            /* @__PURE__ */ t("span", { class: "lb-metric-sub", children: K(e.localStorageMetric.error) })
          ] })
        ] }),
        /* @__PURE__ */ t("div", { class: "lb-metric", children: [
          /* @__PURE__ */ t("span", { class: "lb-metric-label", children: "站点总存储估算（浏览器 StorageManager）" }),
          e.siteEstimateMetric.status === "ready" ? /* @__PURE__ */ t(re, { children: [
            /* @__PURE__ */ t("span", { class: "lb-metric-val lb-num", children: ue(e.siteEstimateMetric.usageBytes) }),
            /* @__PURE__ */ t("span", { class: "lb-metric-sub lb-num", children: e.siteEstimateMetric.quotaBytes !== null ? `配额估算 ${ue(e.siteEstimateMetric.quotaBytes)}` : "浏览器未提供总配额" })
          ] }) : /* @__PURE__ */ t(re, { children: [
            /* @__PURE__ */ t("span", { class: "lb-metric-val", children: "不可用" }),
            /* @__PURE__ */ t("span", { class: "lb-metric-sub", children: e.siteEstimateMetric.error ? K(e.siteEstimateMetric.error) : "当前环境未开放接口" })
          ] })
        ] }),
        e.dom ? /* @__PURE__ */ t("div", { class: "lb-metric", children: [
          /* @__PURE__ */ t("span", { class: "lb-metric-label", children: "页面 DOM 统计（非内存计量）" }),
          /* @__PURE__ */ t("span", { class: "lb-metric-val lb-num", children: [
            "楼层 ",
            e.dom.chatRows ?? "—",
            " · 遮罩 ",
            e.dom.covered ?? "—"
          ] }),
          /* @__PURE__ */ t("span", { class: "lb-metric-sub lb-num", children: [
            "图片 ",
            e.dom.images,
            " · iframe ",
            e.dom.frames
          ] })
        ] }) : null
      ] }),
      /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "info", children: /* @__PURE__ */ t("span", { children: [
        e.origin ? `当前站点：${e.origin} · ` : "",
        e.scannedAtMs !== null ? e.scanStatus === "error" || e.lastError !== null ? `上次成功扫描：${ht(new Date(e.scannedAtMs))} · ` : `快照时间：${ht(new Date(e.scannedAtMs))}（点「重新扫描」更新） · ` : "",
        e.scopeNote
      ] }) }),
      /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "warn", role: "note", children: [
        /* @__PURE__ */ t("span", { class: "lb-banner-title", children: "安全回收站（SafeVault）边界提示" }),
        /* @__PURE__ */ t("span", { children: "回收站位于同站 IndexedDB。清空浏览器站点数据会连同保险箱一起删除，重要数据请导出并妥善保管。" })
      ] }),
      e.lastError ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "danger", children: K(e.lastError) }) : null,
      e.lastReceipt ? /* @__PURE__ */ t(
        "div",
        {
          class: "lb-banner",
          "data-tone": e.lastReceipt.failed ? "warn" : "success",
          role: "status",
          children: [
            /* @__PURE__ */ t("span", { class: "lb-banner-title", children: "最近一次操作回执" }),
            /* @__PURE__ */ t("span", { children: [
              Xn(e.lastReceipt),
              "（请按需手动刷新受影响域以核对最新状态）。"
            ] })
          ]
        }
      ) : null,
      M ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": M.tone, role: "status", children: M.text }) : null
    ] }),
    s ? /* @__PURE__ */ t("section", { class: "lb-card", "aria-label": "站外备份导出通道", children: [
      /* @__PURE__ */ t("div", { class: "lb-card-head", children: [
        /* @__PURE__ */ t("div", { children: [
          /* @__PURE__ */ t("h2", { class: "lb-card-title", children: [
            "导出载荷已就绪（",
            s.fileName,
            "）"
          ] }),
          /* @__PURE__ */ t("p", { class: "lb-card-desc", children: "载荷仅暂存于当前视图内存，尚未保存到站外；请通过下方任一方式另存，用完点击「释放载荷」。" })
        ] }),
        /* @__PURE__ */ t(
          "button",
          {
            type: "button",
            class: "lb-btn",
            onClick: () => {
              y(!1), a();
            },
            children: "释放导出载荷"
          }
        )
      ] }),
      /* @__PURE__ */ t("div", { class: "lb-toolbar", children: [
        /* @__PURE__ */ t("button", { type: "button", class: "lb-btn", "data-variant": "primary", onClick: ne, children: "下载备份文件" }),
        /* @__PURE__ */ t("button", { type: "button", class: "lb-btn", onClick: () => void ie(), children: "系统分享" }),
        /* @__PURE__ */ t("button", { type: "button", class: "lb-btn", onClick: () => void se(), children: "复制 JSON" }),
        /* @__PURE__ */ t(
          "button",
          {
            type: "button",
            class: "lb-btn",
            onClick: () => y((f) => !f),
            children: T ? "收起纯文本" : "展开纯文本预览"
          }
        )
      ] }),
      T ? /* @__PURE__ */ t(
        "textarea",
        {
          readOnly: !0,
          class: "lb-input",
          style: { minHeight: "140px", padding: "10px", fontFamily: "ui-monospace, monospace", fontSize: "12px" },
          "aria-label": "导出备份纯文本预览",
          value: s.json
        }
      ) : null
    ] }) : null,
    /* @__PURE__ */ t("section", { class: "lb-card", "aria-label": "四域存储视图", children: [
      /* @__PURE__ */ t("div", { class: "lb-seg", role: "tablist", "aria-label": "存储域切换", children: [
        { id: "localStorage", label: "LocalStorage" },
        { id: "databases", label: "IndexedDB" },
        { id: "buckets", label: "CacheStorage" },
        { id: "vault", label: `回收站 (${e.vault.length})` }
      ].map((f) => /* @__PURE__ */ t(
        "button",
        {
          type: "button",
          role: "tab",
          "aria-selected": l === f.id,
          "aria-pressed": l === f.id,
          class: "lb-seg-btn",
          onClick: () => C(f.id),
          children: f.label
        },
        f.id
      )) }),
      l === "localStorage" ? /* @__PURE__ */ t(re, { children: [
        /* @__PURE__ */ t("div", { class: "lb-field", children: [
          /* @__PURE__ */ t("label", { class: "lb-label", for: "lb-storage-search", children: [
            /* @__PURE__ */ t("span", { children: "按键名筛选 LocalStorage（勾选非保护项可备份后移入回收站）" }),
            e.totalItemsCount !== null ? /* @__PURE__ */ t("span", { class: "lb-badge lb-num", children: [
              "显示 ",
              e.filteredItems.length,
              " / ",
              e.totalItemsCount
            ] }) : null
          ] }),
          /* @__PURE__ */ t("div", { class: "lb-toolbar", children: /* @__PURE__ */ t(
            "input",
            {
              ref: q,
              id: "lb-storage-search",
              type: "search",
              class: "lb-input",
              placeholder: "输入键名片段筛选…",
              value: b,
              onInput: (f) => {
                const F = f.currentTarget.value;
                d(F), !L.current && !f.isComposing && v.current()?.setStorageSearchQuery(F);
              }
            }
          ) })
        ] }),
        ae.length > 0 ? /* @__PURE__ */ t("div", { class: "lb-toolbar", children: [
          /* @__PURE__ */ t(
            "button",
            {
              type: "button",
              class: "lb-btn",
              onClick: () => c(ae.slice(0, 1e3)),
              children: [
                "全选当前可删项（",
                ae.length,
                "）"
              ]
            }
          ),
          /* @__PURE__ */ t(
            "button",
            {
              type: "button",
              class: "lb-btn",
              disabled: u.length === 0,
              onClick: () => c([]),
              children: "清空勾选"
            }
          ),
          /* @__PURE__ */ t(
            "button",
            {
              type: "button",
              class: "lb-btn",
              "data-variant": "danger",
              disabled: u.length === 0 || e.busy || e.scanStatus !== "ready",
              onClick: () => void R({
                kind: "recycle",
                keys: u,
                scanGeneration: e.scanGeneration
              }),
              children: [
                "备份并移入回收站（已选 ",
                u.length,
                "）"
              ]
            }
          )
        ] }) : null,
        e.scanStatus === "scanning" ? /* @__PURE__ */ t("div", { class: "lb-empty", children: "正在读取站点键名快照…" }) : e.filteredItems.length === 0 ? /* @__PURE__ */ t("div", { class: "lb-empty", children: e.localStorageMetric.status !== "ready" ? "当前无法读取 LocalStorage。" : "没有匹配的键名记录。" }) : /* @__PURE__ */ t("div", { class: "lb-list", role: "list", children: e.filteredItems.map((f) => /* @__PURE__ */ t("div", { class: "lb-row", role: "listitem", children: [
          /* @__PURE__ */ t("div", { class: "lb-row-main", children: /* @__PURE__ */ t("div", { class: "lb-row-top", children: [
            f.protected ? /* @__PURE__ */ t("span", { class: "lb-badge", "data-tone": "warn", children: "受保护" }) : /* @__PURE__ */ t(
              "input",
              {
                type: "checkbox",
                "aria-label": `选择键 ${f.key}`,
                checked: _e.has(f.key),
                onChange: () => W(f.key)
              }
            ),
            /* @__PURE__ */ t("span", { class: "lb-row-key", children: f.key })
          ] }) }),
          /* @__PURE__ */ t("div", { class: "lb-row-actions", children: [
            /* @__PURE__ */ t("span", { class: "lb-badge", children: kn(f.suspectedCategory) }),
            /* @__PURE__ */ t("span", { class: "lb-badge lb-num", "data-tone": "accent", children: [
              "约 ",
              ue(f.approxTextBytes)
            ] })
          ] })
        ] }, f.key)) })
      ] }) : null,
      l === "databases" ? /* @__PURE__ */ t(re, { children: [
        /* @__PURE__ */ t("div", { class: "lb-toolbar", children: [
          /* @__PURE__ */ t(
            "button",
            {
              type: "button",
              class: "lb-btn",
              disabled: e.phases.databases === "scanning",
              onClick: () => void S("databases"),
              children: e.phases.databases === "scanning" ? "扫描中…" : "扫描 IndexedDB（3 秒超时保护）"
            }
          ),
          /* @__PURE__ */ t("span", { class: "lb-badge", children: [
            "状态：",
            st(e.phases.databases)
          ] })
        ] }),
        /* @__PURE__ */ t("p", { class: "lb-hint", style: { margin: 0 }, children: "IndexedDB 仅做只读抽样估算（每表最多前 8 条外推），轻舟字体库与 SafeVault 保险箱受保护不抽样，不提供删库操作。" }),
        e.databases.length === 0 ? /* @__PURE__ */ t("div", { class: "lb-empty", children: e.phases.databases === "idle" ? "点击上方按钮开始抽样扫描。" : "未列出可读 IndexedDB 数据库。" }) : /* @__PURE__ */ t("div", { class: "lb-list", role: "list", children: e.databases.map((f) => /* @__PURE__ */ t("div", { class: "lb-row", role: "listitem", children: [
          /* @__PURE__ */ t("div", { class: "lb-row-main", children: [
            /* @__PURE__ */ t("span", { class: "lb-row-key", children: f.name }),
            /* @__PURE__ */ t("span", { class: "lb-hint", children: f.method === "protected" ? "受轻舟保护（未抽样，不可删除）" : f.method === "unavailable" ? "当前浏览器不可读取（非 0 字节）" : `抽样估算（样本 ${f.sampleCount} 条外推）` })
          ] }),
          /* @__PURE__ */ t("div", { class: "lb-row-actions", children: f.method === "sample" && f.approximateBytes !== null ? /* @__PURE__ */ t("span", { class: "lb-badge lb-num", "data-tone": "accent", children: [
            "抽样约 ",
            ue(f.approximateBytes)
          ] }) : /* @__PURE__ */ t("span", { class: "lb-badge", "data-tone": f.protected ? "warn" : "default", children: f.protected ? "受保护" : "不可读" }) })
        ] }, f.name)) })
      ] }) : null,
      l === "buckets" ? /* @__PURE__ */ t(re, { children: [
        /* @__PURE__ */ t("div", { class: "lb-toolbar", children: [
          /* @__PURE__ */ t(
            "button",
            {
              type: "button",
              class: "lb-btn",
              disabled: e.phases.buckets === "scanning",
              onClick: () => void S("buckets"),
              children: e.phases.buckets === "scanning" ? "列出中…" : "列出 CacheStorage 缓存桶"
            }
          ),
          /* @__PURE__ */ t("span", { class: "lb-badge", children: [
            "状态：",
            st(e.phases.buckets)
          ] })
        ] }),
        /* @__PURE__ */ t("p", { class: "lb-hint", style: { margin: 0 }, children: "缓存桶清理不进入回收站且不可逆；仅测量完成且未知项（opaque/超大/不可读）为 0 的桶允许发起清理预览。" }),
        e.buckets.length === 0 ? /* @__PURE__ */ t("div", { class: "lb-empty", children: e.phases.buckets === "idle" ? "点击上方按钮列出缓存桶。" : "当前站点没有 CacheStorage 缓存桶。" }) : /* @__PURE__ */ t("div", { class: "lb-list", role: "list", children: e.buckets.map((f) => /* @__PURE__ */ t("div", { class: "lb-row", role: "listitem", children: [
          /* @__PURE__ */ t("div", { class: "lb-row-main", children: [
            /* @__PURE__ */ t("span", { class: "lb-row-key", children: f.name }),
            /* @__PURE__ */ t("span", { class: "lb-hint lb-num", children: [
              "状态：",
              st(f.phase),
              f.entries !== null ? ` · 条目 ${f.entries}` : "",
              f.knownBytes !== null ? ` · 已知约 ${ue(f.knownBytes)}` : "",
              f.unknownCount > 0 ? ` · 未知/不可读 ${f.unknownCount} 项` : ""
            ] })
          ] }),
          /* @__PURE__ */ t("div", { class: "lb-row-actions", children: [
            /* @__PURE__ */ t(
              "button",
              {
                type: "button",
                class: "lb-btn",
                disabled: f.phase === "scanning" || e.busy,
                onClick: () => void v.current()?.measureBucket(f.name),
                children: f.phase === "scanning" ? "测量中…" : "测量体积"
              }
            ),
            /* @__PURE__ */ t(
              "button",
              {
                type: "button",
                class: "lb-btn",
                "data-variant": "danger",
                disabled: e.busy || f.phase !== "ready" || f.unknownCount > 0,
                onClick: () => void R({ kind: "clear_bucket", name: f.name }),
                children: "清理该桶（不可逆）"
              }
            )
          ] })
        ] }, f.name)) })
      ] }) : null,
      l === "vault" ? /* @__PURE__ */ t(re, { children: [
        /* @__PURE__ */ t("div", { class: "lb-toolbar", children: [
          /* @__PURE__ */ t(
            "button",
            {
              type: "button",
              class: "lb-btn",
              disabled: e.phases.vault === "scanning",
              onClick: () => void S("vault"),
              children: e.phases.vault === "scanning" ? "加载中…" : "刷新回收站"
            }
          ),
          /* @__PURE__ */ t(
            "button",
            {
              type: "button",
              class: "lb-btn",
              disabled: e.busy || e.vault.length === 0,
              onClick: () => void R({ kind: "export", ids: "all" }),
              children: "导出全部"
            }
          ),
          /* @__PURE__ */ t(
            "button",
            {
              type: "button",
              class: "lb-btn",
              disabled: e.busy || p.length === 0,
              onClick: () => void R({ kind: "export", ids: p }),
              children: [
                "导出已选（",
                p.length,
                "）"
              ]
            }
          ),
          /* @__PURE__ */ t(
            "button",
            {
              type: "button",
              class: "lb-btn",
              disabled: e.busy,
              onClick: () => x((f) => !f),
              children: h ? "收起导入" : "导入备份 JSON"
            }
          ),
          /* @__PURE__ */ t(
            "button",
            {
              type: "button",
              class: "lb-btn",
              "data-variant": "danger",
              disabled: e.busy || p.length === 0,
              onClick: () => void R({ kind: "purge", ids: p }),
              children: [
                "永久删除已选（",
                p.length,
                "）"
              ]
            }
          )
        ] }),
        h ? /* @__PURE__ */ t("div", { class: "lb-field", children: [
          /* @__PURE__ */ t("label", { class: "lb-label", for: "lb-vault-import", children: /* @__PURE__ */ t("span", { children: "粘贴轻舟导出的备份 JSON（校验后仅写入回收站，不直接改写 LocalStorage）" }) }),
          /* @__PURE__ */ t(
            "textarea",
            {
              id: "lb-vault-import",
              class: "lb-input",
              style: { minHeight: "110px", padding: "10px", fontFamily: "ui-monospace, monospace", fontSize: "12px" },
              placeholder: "粘贴备份 JSON…",
              value: k,
              onInput: (f) => g(f.currentTarget.value)
            }
          ),
          /* @__PURE__ */ t("div", { class: "lb-toolbar", children: /* @__PURE__ */ t(
            "button",
            {
              type: "button",
              class: "lb-btn",
              "data-variant": "primary",
              disabled: e.busy || k.trim().length === 0,
              onClick: () => void R({ kind: "import", json: k }),
              children: "校验并预览导入"
            }
          ) })
        ] }) : null,
        e.vault.length === 0 ? /* @__PURE__ */ t("div", { class: "lb-empty", children: e.phases.vault === "scanning" ? "正在读取回收站…" : "回收站为空。" }) : /* @__PURE__ */ t("div", { class: "lb-list", role: "list", children: e.vault.map((f) => /* @__PURE__ */ t("div", { class: "lb-row", role: "listitem", children: [
          /* @__PURE__ */ t("div", { class: "lb-row-main", children: [
            /* @__PURE__ */ t("div", { class: "lb-row-top", children: [
              /* @__PURE__ */ t(
                "input",
                {
                  type: "checkbox",
                  "aria-label": `选择回收站记录 ${f.key}`,
                  checked: pe.has(f.id),
                  onChange: () => B(f.id)
                }
              ),
              /* @__PURE__ */ t("span", { class: "lb-row-key", children: f.key })
            ] }),
            /* @__PURE__ */ t("span", { class: "lb-hint lb-num", children: [
              Jn(f.source),
              " · ",
              Yn(f.deletedAtMs),
              " · 约",
              " ",
              ue(f.approxTextBytes)
            ] })
          ] }),
          /* @__PURE__ */ t("div", { class: "lb-row-actions", children: /* @__PURE__ */ t(
            "button",
            {
              type: "button",
              class: "lb-btn",
              disabled: e.busy,
              onClick: () => void R({ kind: "restore", id: f.id }),
              children: "还原"
            }
          ) })
        ] }, f.id)) })
      ] }) : null
    ] })
  ] });
}
const ke = [
  { id: "fluidity", full: "流畅性能", short: "性能" },
  { id: "context", full: "藏楼整理", short: "藏楼" },
  { id: "typography", full: "安心字体", short: "字体" },
  { id: "cleaner", full: "存储体检", short: "体检" }
];
function ft(n) {
  if (!n || !n.isConnected || n.hasAttribute("disabled")) return !1;
  const e = n.ownerDocument.defaultView?.getComputedStyle(n);
  return !(e && (e.display === "none" || e.visibility === "hidden"));
}
function Dt(n) {
  const e = [
    "button:not([disabled])",
    "input:not([disabled])",
    "select:not([disabled])",
    "textarea:not([disabled])",
    '[tabindex]:not([tabindex="-1"])'
  ].join(",");
  return Array.from(n.querySelectorAll(e)).filter(ft);
}
function er(n) {
  const { controller: e, viewport: r, onClose: s, shadowRoot: a, registerLayerHandlers: l } = n, [o, b] = U(() => e.getState()), [d, u] = U("fluidity"), [c, p] = U(null), [i, h] = U(!1), [x, k] = U(null), [g, T] = U(null), [y, M] = U(null), E = P(null), N = P(null), L = P({}), w = P(null), v = P(null), A = P(!1), H = P(!1), $ = P(!1), O = P(!1), q = P(null), S = P(null), C = P(null), W = P(d);
  J(() => (b(e.getState()), e.subscribe((m) => b(m))), [e]), J(() => {
    N.current?.focus(), e.mode === "normal" && e.actions.kind === "business" && e.actions.refreshContextSnapshot();
  }, [e]), J(() => {
    const m = a.host.ownerDocument.defaultView;
    if (!m) return;
    const D = () => {
      $.current = !1, O.current = !1;
    }, I = (Z) => {
      (Z.key === " " || Z.key === "Enter") && ($.current = !1, queueMicrotask(() => {
        $.current || (O.current = !1);
      }));
    };
    return m.addEventListener("blur", D), m.addEventListener("keyup", I, !0), () => {
      m.removeEventListener("blur", D), m.removeEventListener("keyup", I, !0);
    };
  }, [a]);
  const B = o.mode === "normal" && e.actions.kind === "business" ? e.actions : null, R = o.mode === "normal" && je(o.context.preview) ? o.context.preview.previewRevision : null, ne = o.mode === "normal" && o.context.unhidePreview.status !== "idle" ? o.context.unhidePreview.previewRevision : null, ie = o.mode === "normal" && (o.context.submission.status === "prechecking" || o.context.submission.status === "in_flight");
  q.current !== R && (q.current !== null && R !== null && $.current && (O.current = !0), q.current = R), S.current !== ne && (S.current !== null && ne !== null && $.current && (O.current = !0), S.current = ne), J(() => {
    g !== null && (R !== g || !ie) && T(null);
  }, [R, g, ie]);
  const se = o.mode === "normal" ? o.cleaner.preview : null;
  C.current = se?.token ?? null, J(() => {
    W.current === "cleaner" && d !== "cleaner" && (C.current !== null && e.actions.kind === "business" && e.actions.cancelCleanup(C.current), M(null)), W.current = d;
  }, [d, e]), J(() => () => {
    C.current !== null && e.actions.kind === "business" && e.actions.cancelCleanup(C.current);
  }, [e]);
  const ae = o.mode === "normal" && je(o.context.preview) && R !== g, _e = o.mode === "normal" && o.context.unhidePreview.status !== "idle", pe = se !== null, f = c !== null || ae || _e || pe;
  an(() => {
    const m = E.current;
    m && (m.inert = f);
  }, [f]);
  const F = (m) => {
    if (ft(m) && a.contains(m)) {
      m.focus();
      return;
    }
    if (ft(N.current)) {
      N.current.focus();
      return;
    }
    E.current?.focus();
  };
  J(() => {
    const m = c !== null;
    if (A.current && !m) {
      const D = w.current;
      w.current = null, F(D);
    }
    A.current = m;
  }, [c]), J(() => {
    if (!H.current && ae) {
      const m = a.activeElement;
      v.current = m instanceof HTMLElement ? m : null;
    } else if (H.current && !ae) {
      const m = v.current;
      v.current = null, c === null && F(m);
    }
    H.current = ae;
  }, [ae, c, a]);
  const z = (m) => {
    const D = a.activeElement;
    w.current = D instanceof HTMLElement ? D : null, p(m);
  }, de = (m, D) => {
    B && B.confirmHide({ confirmationToken: m, previewRevision: D });
  }, Je = (m, D) => {
    B && B.toggleBatchExcludeIndex({ previewRevision: m, originalIndex: D });
  }, oe = (m) => {
    B && B.cancelHidePreview(m);
  }, ce = () => {
    R !== null && T(R);
  }, Me = (m, D) => {
    B && B.confirmUnhide({ confirmationToken: m, previewRevision: D });
  }, me = (m) => {
    B && B.cancelUnhidePreview(m);
  }, Ee = (m) => {
    B && B.cancelCleanup(m);
  }, Xe = async (m, D) => {
    if (!B) return;
    const I = await B.confirmCleanup(m, D);
    I.ok && I.data.export && M(I.data.export);
  }, Ae = () => {
    if (c !== null) {
      i || p(null);
      return;
    }
    if (pe && se !== null) {
      o.mode === "normal" && !o.cleaner.busy && Ee(se.token);
      return;
    }
    if (_e && ne !== null) {
      ie || me(ne);
      return;
    }
    if (ae && R !== null) {
      ie ? ce() : oe(R);
      return;
    }
    s();
  };
  J(() => {
    if (!l) return;
    const m = (I) => {
      (Dt(I)[0] ?? I.querySelector(".lb-dialog-title") ?? I).focus();
    }, D = () => a.querySelector('[role="alertdialog"]') ?? a.querySelector(".lb-dialog");
    l({
      focusActiveLayer: () => {
        const I = D();
        if (I) {
          m(I);
          return;
        }
        F(N.current);
      },
      enforceTopmostFocus: (I) => {
        const Z = D();
        Z && (I && (I === Z || Z.contains(I)) || m(Z));
      },
      handleExternalEscape: () => {
        Ae();
      }
    });
  });
  const Ze = async () => {
    if (!(!c || !B || i)) {
      h(!0), k(null);
      try {
        if (c.kind === "delete_font") {
          const m = await B.deleteLocalFont(c.font.id);
          m.ok || k({ tone: "danger", text: K(m.error) });
        } else if (c.kind === "reset_prefs") {
          const m = o.mode === "normal" ? o.fluidity.perf.truncation : null, D = m?.phase === "owned" || m?.reason === "external", I = await B.resetOwnPreferences(), Z = e.getState(), we = Z.mode === "normal" && Z.fluidity.perf.truncation.phase === "released";
          if (!I.ok && I.error.code !== "access_denied" && !(we && (I.error.code === "ownership_conflict" || I.error.code === "restore_failed")))
            k({ tone: "danger", text: K(I.error) });
          else if (Z.mode === "normal") {
            const tt = !I.ok && I.error.code === "access_denied" || Z.fluidity.perf.persistenceStatus === "save_rejected_page_only" || Z.preferences.status === "known_writable" && Z.preferences.pageOnlyFallback, He = tt ? "轻舟偏好已在本页重置（宿主保存被拒，刷新后不保留）" : "轻舟偏好已重置并请求宿主防抖保存（不承诺已落盘，刷新后请核对）";
            if (!D && (I.ok || I.error.code === "access_denied"))
              k({
                tone: tt ? "warn" : "success",
                text: `${He}；当前未托管宿主首屏设置，未删除本机字体或聊天记录。`
              });
            else {
              const ve = Z.fluidity.perf.truncation;
              if (ve.phase === "released" && !ve.reason)
                k({
                  tone: tt ? "warn" : "success",
                  text: `${He}；宿主首屏加载量已请求归还原值 ${m?.previous ?? "—"}（保存状态以宿主为准）。`
                });
              else if (ve.reason === "external" || ve.reason === "owner_conflict" || ve.reason === "stale")
                k({
                  tone: "warn",
                  text: `${He}；检测到宿主首屏条数已被外部修改或归属漂移，已自动让权未覆写。`
                });
              else {
                const pn = ve.reason ? Vt(ve.reason) : "未能确认归还";
                k({
                  tone: "danger",
                  text: `${He}；首屏加载量原值归还失败（${pn}），请前往宿主原生设置核对。`
                });
              }
            }
          }
        } else if (c.kind === "clear_pins") {
          const m = await B.clearChatPins(c.scope);
          m.ok ? k({ tone: "success", text: "已清空当前单聊全部 Pin 钉选记录。" }) : k({ tone: "danger", text: K(m.error) });
        } else if (c.kind === "auto_step_auth") {
          const m = await B.setChatArchive({
            scope: c.scope,
            mode: "auto_step",
            keep: c.keep,
            threshold: c.threshold,
            authorized: !0
          });
          m.ok ? k({
            tone: "success",
            text: `已授权本聊开启自动步进（保留最近 ${c.keep} 条，跳过 #0 与已钉选楼层）。`
          }) : k({ tone: "danger", text: K(m.error) });
        } else c.kind === "enter_safe_mode" && await B.setPersistedSafeMode(!0);
      } finally {
        h(!1), p(null);
      }
    }
  }, et = (m) => {
    (m.key === " " || m.key === "Enter") && ($.current = !0);
  }, xe = (m) => {
    if (m.stopPropagation(), !(m.isComposing || m.keyCode === 229)) {
      if (m.key === "Escape") {
        m.preventDefault(), Ae();
        return;
      }
      if (m.key === "Tab" && !f && E.current) {
        const D = Dt(E.current);
        if (D.length === 0) return;
        const I = D[0], Z = D[D.length - 1], we = a.activeElement;
        m.shiftKey && (we === I || we === E.current || we === null) ? (m.preventDefault(), Z.focus()) : !m.shiftKey && we === Z && (m.preventDefault(), I.focus());
      }
    }
  }, _ = (m) => {
    m.stopPropagation(), (m.key === " " || m.key === "Enter") && ($.current = !1, queueMicrotask(() => {
      $.current || (O.current = !1);
    }));
  }, V = (m, D) => {
    let I = -1;
    if (m.key === "ArrowRight" ? I = (D + 1) % ke.length : m.key === "ArrowLeft" ? I = (D - 1 + ke.length) % ke.length : m.key === "Home" ? I = 0 : m.key === "End" && (I = ke.length - 1), I >= 0) {
      m.preventDefault();
      const Z = ke[I];
      u(Z.id), L.current[Z.id]?.focus();
    }
  }, G = o.mode === "normal" ? Sn(o.preferences) : null, X = c === null ? null : c.kind === "delete_font" ? {
    title: "确认删除本地字体",
    description: `即将从当前账户的本机字体库中删除「${c.font.displayName}」。若该字体正在生效，轻舟会自动撤销其页面注册并回退至跟随主题。`,
    note: "此操作仅删除轻舟自建 IndexedDB 中的该条记录，不可撤销；删除前请先自行保留本地字体源文件。",
    confirmLabel: "确认删除",
    tone: "danger"
  } : c.kind === "reset_prefs" ? o.mode === "normal" && o.fluidity.perf.truncation.phase === "owned" ? {
    title: "恢复轻舟默认设置",
    description: `将重置轻舟的流畅性能档位、纯文本减绘、安心字体与外观偏好为默认值，并同时撤销宿主首屏加载量托管（当前托管值 ${o.fluidity.perf.truncation.applied ?? "—"}，拟归还宿主原值 ${o.fluidity.perf.truncation.previous ?? "—"}）。`,
    note: "仅在首屏条数仍归轻舟托管且未被外部修改时尝试归还原值；若已发生外部漂移则自动让权不覆写。不会删除本机字体文件或聊天记录，宿主防抖保存是否落盘以宿主为准。",
    confirmLabel: "确认重置",
    tone: "primary"
  } : {
    title: "恢复轻舟默认设置",
    description: "将重置轻舟的流畅性能档位、纯文本减绘、安心字体与外观偏好为默认值。",
    note: "当前未托管宿主首屏加载量，不会改写 SillyTavern 宿主内容设置，也不会删除已上传的本机字体文件或聊天记录；防抖保存结果以宿主为准。",
    confirmLabel: "确认重置",
    tone: "primary"
  } : c.kind === "clear_pins" ? {
    title: "确认清空本聊所有 Pin 钉选",
    description: `即将清除当前单聊的 ${c.pinCount} 条钉选记录（当前命中保护 ${c.protectedCount} 个楼层）。`,
    note: "清空后这些楼层将不再自动跳过批量隐藏或自动步进，但不删除任何聊天记录。",
    confirmLabel: "确认清空 Pin",
    tone: "danger"
  } : c.kind === "auto_step_auth" ? {
    title: "显式授权本聊开启自动步进藏楼",
    description: `授权后，当前单聊每当新 AI 回复渲染稳定且空闲时，轻舟将自动跳过 #0 与已钉选楼层，保留最近 ${c.keep} 条，并通过 ST 原生 /hide 步进隐藏最早一段连续旧楼。`,
    note: "此授权仅对当前单聊生效，绝不继承到其他角色或聊天。如检测到冲突、切聊、结果未知或异常将立即熔断本页自动步进；可随时切回手动提醒。",
    confirmLabel: "我已了解，授权开启",
    tone: "primary"
  } : {
    title: "切换为安全直通模式",
    description: "启用安全直通后，轻舟会立即停止本页所有业务观察器、历史纯文本减绘与本地字体样式，并尝试向宿主请求防抖保存直通标记。",
    note: "进入安全直通后，如需恢复正常模式，请在恢复界面退出直通并手动刷新页面核对。",
    confirmLabel: "立即进入安全直通",
    tone: "danger"
  };
  return /* @__PURE__ */ t(
    "div",
    {
      class: "lb-overlay",
      "data-mode": r.mode,
      "data-narrow": r.narrow ? "1" : "0",
      "data-short": r.short ? "1" : "0",
      role: "presentation",
      onKeyDownCapture: et,
      onKeyDown: xe,
      onKeyUp: _,
      onKeyPress: (m) => m.stopPropagation(),
      onClick: (m) => {
        m.target === m.currentTarget && !f && s();
      },
      children: [
        /* @__PURE__ */ t(
          "div",
          {
            ref: E,
            class: "lb-shell",
            role: "dialog",
            "aria-modal": "true",
            "aria-labelledby": "lb-panel-title",
            tabIndex: -1,
            children: [
              /* @__PURE__ */ t("header", { class: "lb-header", children: [
                /* @__PURE__ */ t("div", { class: "lb-brand", children: [
                  /* @__PURE__ */ t("h1", { id: "lb-panel-title", class: "lb-title", children: [
                    "⛵ ",
                    Ke.displayName
                  ] }),
                  /* @__PURE__ */ t("span", { class: "lb-ver lb-num", children: [
                    "v",
                    Ke.version
                  ] })
                ] }),
                /* @__PURE__ */ t("div", { class: "lb-header-actions", children: [
                  B ? /* @__PURE__ */ t(re, { children: [
                    /* @__PURE__ */ t(
                      "button",
                      {
                        type: "button",
                        class: "lb-btn",
                        title: "切换为安全直通模式（停止所有业务功能）",
                        onClick: () => z({ kind: "enter_safe_mode" }),
                        children: r.narrow ? "直通" : "安全直通"
                      }
                    ),
                    /* @__PURE__ */ t(
                      "button",
                      {
                        type: "button",
                        class: "lb-btn",
                        title: "恢复轻舟默认设置",
                        onClick: () => z({ kind: "reset_prefs" }),
                        children: r.narrow ? "默认" : "恢复默认"
                      }
                    )
                  ] }) : null,
                  /* @__PURE__ */ t(
                    "button",
                    {
                      ref: N,
                      type: "button",
                      class: "lb-btn",
                      "data-variant": "ghost",
                      "aria-label": "关闭轻舟面板",
                      onClick: s,
                      children: "✕"
                    }
                  )
                ] })
              ] }),
              o.mode === "normal" ? /* @__PURE__ */ t("nav", { class: "lb-tabs", role: "tablist", "aria-label": "轻舟功能分类", children: ke.map((m, D) => /* @__PURE__ */ t(
                "button",
                {
                  ref: (I) => {
                    L.current[m.id] = I;
                  },
                  type: "button",
                  role: "tab",
                  id: `lb-tab-${m.id}`,
                  tabIndex: d === m.id ? 0 : -1,
                  "aria-selected": d === m.id,
                  "aria-controls": `lb-panel-${m.id}`,
                  class: "lb-tab",
                  onClick: () => u(m.id),
                  onKeyDown: (I) => V(I, D),
                  children: r.narrow ? m.short : m.full
                },
                m.id
              )) }) : null,
              /* @__PURE__ */ t("main", { class: "lb-body", children: [
                G ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "warn", role: "status", children: [
                  /* @__PURE__ */ t("span", { class: "lb-banner-title", children: "配置状态提示" }),
                  /* @__PURE__ */ t("span", { children: G })
                ] }) : null,
                x ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": x.tone, role: "status", children: x.text }) : null,
                o.mode !== "normal" ? /* @__PURE__ */ t(zn, { state: o, actions: e.actions }) : B ? /* @__PURE__ */ t(
                  "div",
                  {
                    class: "lb-tabpanel",
                    role: "tabpanel",
                    id: `lb-panel-${d}`,
                    "aria-labelledby": `lb-tab-${d}`,
                    children: d === "fluidity" ? /* @__PURE__ */ t(
                      Gn,
                      {
                        state: o.fluidity,
                        instanceGeneration: o.instanceGeneration,
                        getActions: () => e.mode === "normal" && e.actions.kind === "business" ? e.actions : null
                      }
                    ) : d === "context" ? /* @__PURE__ */ t(
                      Wn,
                      {
                        state: o.context,
                        getActions: () => e.mode === "normal" && e.actions.kind === "business" ? e.actions : null,
                        onRequestClearPins: (m) => z({ kind: "clear_pins", ...m }),
                        onRequestAutoStepAuth: (m) => z({ kind: "auto_step_auth", ...m }),
                        onRecoverLostFocus: () => {
                          const m = a.host.ownerDocument, D = m.activeElement, I = a.activeElement;
                          (!D || D === m.body || D === m.documentElement || D === a.host && (!I || !I.isConnected)) && !f && F(N.current);
                        }
                      }
                    ) : d === "typography" ? /* @__PURE__ */ t(
                      Qn,
                      {
                        state: o.typography,
                        actions: B,
                        onRequestDeleteFont: (m) => z({ kind: "delete_font", font: m })
                      }
                    ) : /* @__PURE__ */ t(
                      Zn,
                      {
                        state: o.cleaner,
                        getActions: () => e.mode === "normal" && e.actions.kind === "business" ? e.actions : null,
                        exportPayload: y,
                        onClearExportPayload: () => M(null)
                      }
                    )
                  }
                ) : null
              ] }),
              /* @__PURE__ */ t("footer", { class: "lb-footer", children: [
                /* @__PURE__ */ t("span", { children: "独立微内核优化 · 零宿主文件改写 · 零请求拦截" }),
                /* @__PURE__ */ t("span", { class: "lb-num", children: [
                  r.mode === "desktop" ? "桌面居中" : "紧凑全屏",
                  " · ",
                  r.width,
                  "×",
                  r.height
                ] })
              ] })
            ]
          }
        ),
        o.mode === "normal" && ae && R !== null ? /* @__PURE__ */ t(
          On,
          {
            preview: o.context.preview,
            submission: o.context.submission,
            isActivationBlockedByHeldKey: () => O.current,
            onToggleExclude: Je,
            onCancel: oe,
            onCloseOnly: ce,
            onConfirm: de
          },
          R
        ) : null,
        o.mode === "normal" && o.context.unhidePreview.status !== "idle" ? /* @__PURE__ */ t(
          Kn,
          {
            preview: o.context.unhidePreview,
            submission: o.context.submission,
            isActivationBlockedByHeldKey: () => O.current,
            onCancel: me,
            onConfirm: Me
          },
          o.context.unhidePreview.previewRevision
        ) : null,
        o.mode === "normal" && pe && se !== null ? /* @__PURE__ */ t(
          In,
          {
            preview: se,
            busy: o.cleaner.busy,
            onCancel: Ee,
            onConfirm: (m, D) => void Xe(m, D)
          },
          se.kind
        ) : null,
        X ? /* @__PURE__ */ t(
          Fn,
          {
            open: !0,
            title: X.title,
            description: X.description,
            note: X.note,
            confirmLabel: X.confirmLabel,
            tone: X.tone,
            busy: i,
            onConfirm: Ze,
            onCancel: () => {
              i || p(null);
            }
          }
        ) : null
      ]
    }
  );
}
const tr = `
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

.lb-overlay[data-narrow="1"] .lb-ver {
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
  grid-template-columns: repeat(4, minmax(0, 1fr));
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
function ge(n) {
  return Math.min(255, Math.max(0, Math.round(n)));
}
function Se(n, e, r) {
  const s = (n % 360 + 360) % 360, a = (1 - Math.abs(2 * r - 1)) * e, l = a * (1 - Math.abs(s / 60 % 2 - 1)), o = r - a / 2;
  let b = 0, d = 0, u = 0;
  return s < 60 ? (b = a, d = l) : s < 120 ? (b = l, d = a) : s < 180 ? (d = a, u = l) : s < 240 ? (d = l, u = a) : s < 300 ? (b = l, u = a) : (b = a, u = l), {
    r: ge((b + o) * 255),
    g: ge((d + o) * 255),
    b: ge((u + o) * 255)
  };
}
function cn(n) {
  const e = n.r / 255, r = n.g / 255, s = n.b / 255, a = Math.max(e, r, s), l = Math.min(e, r, s), o = a - l, b = (a + l) / 2;
  if (o === 0) return { h: 0, s: 0, l: b };
  const d = o / (1 - Math.abs(2 * b - 1));
  let u = 0;
  return a === e ? u = 60 * ((r - s) / o % 6) : a === r ? u = 60 * ((s - e) / o + 2) : u = 60 * ((e - r) / o + 4), u < 0 && (u += 360), { h: u, s: d, l: b };
}
function Re(n, e, r) {
  const s = Math.min(1, Math.max(0, r));
  return {
    r: ge(n.r * (1 - s) + e.r * s),
    g: ge(n.g * (1 - s) + e.g * s),
    b: ge(n.b * (1 - s) + e.b * s),
    a: 1
  };
}
function he(n) {
  const e = (r) => ge(r).toString(16).padStart(2, "0");
  return `#${e(n.r)}${e(n.g)}${e(n.b)}`;
}
function j(n) {
  if (!n) return null;
  const e = n.trim().toLowerCase();
  if (!e || e === "transparent" || e === "none") return null;
  const r = /^#([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(e);
  if (r) {
    const l = r[1];
    if (l.length === 3 || l.length === 4) {
      const c = parseInt(l[0] + l[0], 16), p = parseInt(l[1] + l[1], 16), i = parseInt(l[2] + l[2], 16), h = l.length === 4 ? parseInt(l[3] + l[3], 16) / 255 : 1;
      return { r: c, g: p, b: i, a: h };
    }
    const o = parseInt(l.slice(0, 2), 16), b = parseInt(l.slice(2, 4), 16), d = parseInt(l.slice(4, 6), 16), u = l.length === 8 ? parseInt(l.slice(6, 8), 16) / 255 : 1;
    return { r: o, g: b, b: d, a: u };
  }
  const s = /^rgba?\(\s*([\d.]+)\s*[,\s]\s*([\d.]+)\s*[,\s]\s*([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/.exec(
    e
  );
  if (s) {
    const l = Math.min(255, Math.max(0, Number(s[1]))), o = Math.min(255, Math.max(0, Number(s[2]))), b = Math.min(255, Math.max(0, Number(s[3])));
    let d = 1;
    if (s[4] && (d = s[4].endsWith("%") ? Number(s[4].slice(0, -1)) / 100 : Number(s[4])), [l, o, b, d].every(Number.isFinite))
      return { r: l, g: o, b, a: Math.min(1, Math.max(0, d)) };
  }
  const a = /^hsla?\(\s*([-\d.]+)(?:deg)?\s*[,\s]\s*([\d.]+)%\s*[,\s]\s*([\d.]+)%(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/.exec(
    e
  );
  if (a) {
    const l = Number(a[1]), o = Math.min(100, Math.max(0, Number(a[2]))) / 100, b = Math.min(100, Math.max(0, Number(a[3]))) / 100;
    let d = 1;
    if (a[4] && (d = a[4].endsWith("%") ? Number(a[4].slice(0, -1)) / 100 : Number(a[4])), [l, o, b, d].every(Number.isFinite))
      return { ...Se(l, o, b), a: Math.min(1, Math.max(0, d)) };
  }
  return null;
}
function Le(n) {
  const e = (r) => {
    const s = r / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * e(n.r) + 0.7152 * e(n.g) + 0.0722 * e(n.b);
}
function le(n, e) {
  const r = Le(n), s = Le(e), a = Math.max(r, s), l = Math.min(r, s);
  return (a + 0.05) / (l + 0.05);
}
const Ge = {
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
}, dn = {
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
}, un = {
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
}, nr = {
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
function bn(n) {
  const e = j(n.surfaceBg), r = j(n.cardBg), s = j(n.cardAltBg), a = j(n.border), l = j(n.textPrimary), o = j(n.textSecondary), b = j(n.textMuted), d = j(n.accent), u = j(n.accentHover), c = j(n.accentSoft), p = j(n.accentText), i = j(n.success), h = j(n.successSoft), x = j(n.warn), k = j(n.warnSoft), g = j(n.danger), T = j(n.dangerSoft), y = j(n.switchTrackOff), M = j(n.switchThumbOff), E = j(n.switchThumbOn);
  if (!e || !r || !s || !a || !l || !o || !b || !d || !u || !c || !p || !i || !h || !x || !k || !g || !T || !y || !M || !E || e.a < 1 || r.a < 1 || s.a < 1 || d.a < 1 || u.a < 1 || y.a < 1 || M.a < 1 || E.a < 1)
    return !1;
  const N = [e, r, s];
  for (const L of N)
    if (le(l, L) < 7 || le(o, L) < 4.5 || le(b, L) < 4.5) return !1;
  return le(p, d) >= 4.5 && le(p, u) >= 4.5 && le(d, e) >= 4.5 && le(d, r) >= 4.5 && le(d, c) >= 4.5 && le(l, c) >= 4.5 && le(i, h) >= 4.5 && le(x, k) >= 4.5 && le(g, T) >= 4.5 && le(g, r) >= 4.5 && le(a, r) >= 3 && le(a, e) >= 3 && le(y, r) >= 3 && le(M, y) >= 3 && le(E, d) >= 3;
}
function rr(n, e, r, s) {
  const a = e >= 15 && e <= 65, l = n === "light" ? a ? dn : un : Ge, o = n === "light" ? Math.min(0.24, r * 0.45) : Math.min(0.28, r * 0.5), b = j(l.surfaceBg), d = j(l.cardBg), u = j(l.cardAltBg), c = j(l.border), p = j(l.inputBg), i = {
    ...Se(e, Math.min(0.45, Math.max(0.18, r)), n === "light" ? 0.88 : 0.16)
  }, h = {
    ...Se(e, Math.min(0.32, Math.max(0.14, r * 0.7)), 0.46)
  };
  let x = l.accent, k = l.accentHover, g = l.accentSoft, T = l.accentText;
  if (s) {
    const L = cn(s);
    if (L.s >= 0.16) {
      const w = {
        ...Se(L.h, Math.min(0.75, Math.max(0.42, L.s)), n === "light" ? 0.3 : 0.68)
      }, v = {
        ...Se(L.h, Math.min(0.78, Math.max(0.45, L.s)), n === "light" ? 0.23 : 0.77)
      }, A = {
        ...Se(L.h, Math.min(0.45, Math.max(0.2, L.s * 0.65)), n === "light" ? 0.86 : 0.17)
      };
      x = he(w), k = he(v), g = he(A), T = n === "light" ? "#ffffff" : "#08121f";
    }
  }
  const y = Re(c, h, 0.45), M = he(y), E = Le(y) > 0.35 ? "#000000" : "#ffffff", N = {
    ...l,
    mode: "auto",
    surfaceBg: he(Re(b, i, o)),
    cardBg: he(Re(d, i, o * 0.75)),
    cardAltBg: he(Re(u, i, o)),
    border: M,
    inputBg: he(Re(p, i, o * 0.5)),
    accent: x,
    accentHover: k,
    accentSoft: g,
    accentText: T,
    switchTrackOff: M,
    switchThumbOff: E,
    switchThumbOn: T,
    fallbackApplied: !1
  };
  return bn(N) ? N : null;
}
function lr(n, e = "auto") {
  if (e === "dark") return { ...Ge, mode: "dark", fallbackApplied: !1 };
  if (e === "warm") return { ...dn, mode: "warm", fallbackApplied: !1 };
  if (e === "high-contrast") return { ...nr, mode: "high-contrast", fallbackApplied: !1 };
  const r = n.blurTint ?? n.bodyBg, s = n.bodyText;
  let a = "dark";
  r && r.a >= 0.3 ? a = Le(r) > 0.45 ? "light" : "dark" : s && (a = Le(s) < 0.35 ? "light" : "dark");
  const l = r ?? n.border ?? n.quote ?? n.em, o = l ? cn(l) : null, b = n.quote ?? n.em ?? (o && o.s >= 0.18 ? l : null);
  if (o && o.s >= 0.12) {
    const c = rr(a, o.h, o.s, b);
    if (c) return c;
  }
  const d = a === "light" ? un : Ge;
  if (!r || r.a < 0.95 || n.hasBgLayerImage)
    return { ...d, mode: "auto", fallbackApplied: !0 };
  const u = {
    ...d,
    mode: "auto",
    surfaceBg: `rgb(${Math.round(r.r)}, ${Math.round(r.g)}, ${Math.round(r.b)})`,
    fallbackApplied: !1
  };
  return bn(u) ? u : { ...d, mode: "auto", fallbackApplied: !0 };
}
function ar(n) {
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
function sr(n, e) {
  return n >= 820 && e > 0 && n / e >= 1.1 ? "desktop" : "compact";
}
function Ie(n) {
  if (!n) return 0;
  const e = Number(n.trim().replace(/px$/i, ""));
  return Number.isFinite(e) ? e : 0;
}
function Ot(n) {
  if (!n) return { hasTransform: !1, scaleX: 1, scaleY: 1, tx: 0, ty: 0 };
  let e = !1, r = 1, s = 1, a = 0, l = 0;
  const o = n.translate?.trim();
  if (o && o !== "none") {
    const u = o.split(/\s+/);
    a += Ie(u[0]), l += Ie(u[1]), e = !0;
  }
  const b = n.scale?.trim();
  if (b && b !== "none") {
    const u = b.split(/\s+/).map(Number), c = u[0], p = u[1] ?? c;
    c && Number.isFinite(c) && c > 0.01 && (r *= c), p && Number.isFinite(p) && p > 0.01 && (s *= p), e = !0;
  }
  const d = n.transform?.trim();
  if (d && d !== "none") {
    e = !0;
    const u = /^matrix\(\s*([^)]+)\s*\)$/.exec(d);
    if (u) {
      const c = u[1].split(",").map((p) => Number(p.trim()));
      if (c.length === 6 && c.every(Number.isFinite)) {
        const p = Math.hypot(c[0], c[1]), i = Math.hypot(c[2], c[3]);
        p > 0.01 && (r *= p), i > 0.01 && (s *= i), a += c[4], l += c[5];
      }
    } else {
      const c = /^matrix3d\(\s*([^)]+)\s*\)$/.exec(d);
      if (c) {
        const p = c[1].split(",").map((i) => Number(i.trim()));
        if (p.length === 16 && p.every(Number.isFinite)) {
          const i = Math.hypot(p[0], p[1], p[2]), h = Math.hypot(p[4], p[5], p[6]);
          i > 0.01 && (r *= i), h > 0.01 && (s *= h), a += p[12], l += p[13];
        }
      } else {
        const p = /scale\(\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/.exec(d);
        if (p) {
          const h = Number(p[1]), x = p[2] !== void 0 ? Number(p[2]) : h;
          Number.isFinite(h) && h > 0.01 && (r *= h), Number.isFinite(x) && x > 0.01 && (s *= x);
        }
        const i = /translate\(\s*([^,)]+)(?:\s*,\s*([^)]+))?\s*\)/.exec(d);
        i && (a += Ie(i[1]), l += Ie(i[2]));
      }
    }
  }
  return { hasTransform: e, scaleX: r, scaleY: s, tx: a, ty: l };
}
function zt(n) {
  return Math.round(n * 100) / 100;
}
function Kt(n) {
  return Math.round(n * 1e4) / 1e4;
}
function Ne(n) {
  return !Number.isFinite(n) || n < 0.05 || n > 20 || Math.abs(n - 1) < 5e-4 ? 1 : n;
}
function mt(n = window, e = document, r) {
  const s = n.visualViewport, a = e.documentElement, l = [n.innerWidth, a?.clientWidth, s?.width].filter(
    (y) => typeof y == "number" && Number.isFinite(y) && y > 0
  ), o = l.length > 0 ? Math.min(...l) : 360, b = s && Number.isFinite(s.height) && s.height > 0 ? s.height : n.innerHeight > 0 ? n.innerHeight : a?.clientHeight > 0 ? a.clientHeight : 640, d = s && Number.isFinite(s.offsetTop) ? s.offsetTop : 0, u = s && Number.isFinite(s.offsetLeft) ? s.offsetLeft : 0;
  let c = d, p = u, i = 1, h = 1, x = !1;
  if (r && r.isConnected)
    try {
      const y = r.getBoundingClientRect();
      if (Number.isFinite(y.width) && y.width > 1 && Number.isFinite(y.height) && y.height > 1) {
        const M = Ne(y.width / 100), E = Ne(y.height / 100);
        p = (u - y.left) / M, c = (d - y.top) / E, i = 1 / M, h = 1 / E, x = !0;
      }
    } catch {
    }
  if (!x)
    try {
      const y = Ot(a ? n.getComputedStyle(a) : null), M = Ot(e.body ? n.getComputedStyle(e.body) : null);
      if (y.hasTransform || M.hasTransform) {
        const E = Ne(y.scaleX * M.scaleX), N = Ne(y.scaleY * M.scaleY);
        let L = 0, w = 0;
        if (y.hasTransform && !M.hasTransform && a) {
          const v = a.getBoundingClientRect();
          L = v.left, w = v.top;
        } else if (!y.hasTransform && M.hasTransform && e.body) {
          const v = e.body.getBoundingClientRect();
          L = v.left, w = v.top;
        } else
          L = y.tx + M.tx * y.scaleX, w = y.ty + M.ty * y.scaleY;
        p = (u - L) / E, c = (d - w) / N, i = 1 / E, h = 1 / N;
      }
    } catch {
    }
  const k = !!n.matchMedia?.("(prefers-reduced-motion: reduce)").matches, g = Math.round(o), T = Math.round(b);
  return {
    width: g,
    height: T,
    offsetTop: zt(c),
    offsetLeft: zt(p),
    invScaleX: Kt(i),
    invScaleY: Kt(h),
    mode: sr(g, T),
    narrow: g < 420,
    short: T <= 440,
    reducedMotion: k
  };
}
function ir(n, e = window, r = document, s) {
  let a = null, l = !1, o = !1;
  const b = () => {
    l = !1, a = null, o || n(mt(e, r, s));
  }, d = () => {
    if (!(o || l))
      if (l = !0, typeof e.requestAnimationFrame == "function") {
        const g = e.requestAnimationFrame(b);
        l && (a = g);
      } else
        b();
  }, u = e.matchMedia?.("(prefers-reduced-motion: reduce)"), c = () => d();
  e.addEventListener("resize", d, { passive: !0 }), e.addEventListener("orientationchange", d, { passive: !0 }), e.addEventListener("scroll", d, { passive: !0 }), e.visualViewport?.addEventListener("resize", d, { passive: !0 }), e.visualViewport?.addEventListener("scroll", d, { passive: !0 }), u?.addEventListener?.("change", c);
  let p = null, i = null, h = null, x = null;
  const k = () => {
    if (typeof MutationObserver > "u") return;
    const g = Ce(r, "custom-style");
    g !== x && (h?.disconnect(), h = null, x = g, g && (h = new MutationObserver(() => d()), h.observe(g, {
      childList: !0,
      characterData: !0,
      subtree: !0,
      attributes: !0
    })));
  };
  return typeof MutationObserver < "u" && (p = new MutationObserver(() => d()), r.documentElement && p.observe(r.documentElement, {
    attributes: !0,
    attributeFilter: ["style", "class"]
  }), r.body && p.observe(r.body, {
    attributes: !0,
    attributeFilter: ["style", "class"]
  }), k(), r.head && (i = new MutationObserver(() => {
    k(), d();
  }), i.observe(r.head, { childList: !0 }))), r.documentElement?.addEventListener("transitionend", d, { passive: !0 }), r.body?.addEventListener("transitionend", d, { passive: !0 }), n(mt(e, r, s)), () => {
    o = !0, a !== null && typeof e.cancelAnimationFrame == "function" && e.cancelAnimationFrame(a), p?.disconnect(), i?.disconnect(), h?.disconnect(), x = null, r.documentElement?.removeEventListener("transitionend", d), r.body?.removeEventListener("transitionend", d), e.removeEventListener("resize", d), e.removeEventListener("orientationchange", d), e.removeEventListener("scroll", d), e.visualViewport?.removeEventListener("resize", d), e.visualViewport?.removeEventListener("scroll", d), u?.removeEventListener?.("change", c);
  };
}
function it(n, e) {
  if (!n) return !1;
  try {
    const s = e.getComputedStyle(n).backgroundImage?.trim() ?? "";
    return s !== "" && s !== "none";
  } catch {
    return !1;
  }
}
function or(n = window, e = document, r = "auto") {
  try {
    const s = n.getComputedStyle(e.documentElement), a = e.body ? n.getComputedStyle(e.body) : null, l = (b) => {
      const d = s.getPropertyValue(b)?.trim() ?? "";
      return d || (a?.getPropertyValue?.(b)?.trim() ?? "");
    }, o = it(e.body, n) || it(Ce(e, "bg1"), n) || it(Ce(e, "bg_custom"), n);
    return lr(
      {
        blurTint: j(l("--SmartThemeBlurTintColor")),
        bodyBg: j(a?.backgroundColor ?? ""),
        bodyText: j(l("--SmartThemeBodyColor")),
        border: j(l("--SmartThemeBorderColor")),
        quote: j(l("--SmartThemeQuoteColor")),
        em: j(l("--SmartThemeEmColor")),
        shadow: j(l("--SmartThemeShadowColor")),
        hasBgLayerImage: o
      },
      r
    );
  } catch {
    return Ge;
  }
}
const qt = `${Ke.prefix}-modal-host`, ot = `data-${Ke.prefix}-owner`;
function ct(n) {
  if (!n || !n.isConnected || n.hidden || n.hasAttribute("disabled") || typeof n.focus != "function") return !1;
  const e = n.ownerDocument.defaultView;
  let r = n;
  for (; r; ) {
    if (r.hidden || r.inert) return !1;
    const a = e?.getComputedStyle(r);
    if (a && (a.display === "none" || a.visibility === "hidden")) return !1;
    r = r.parentElement;
  }
  if (!!(e && e.innerWidth > 0) && typeof n.getBoundingClientRect == "function" && n.ownerDocument.body.getBoundingClientRect().width > 0) {
    const a = n.getBoundingClientRect();
    if (a.width <= 0 || a.height <= 0) return !1;
  }
  return !0;
}
function br(n, e = window, r = document) {
  let s = !1, a = !1, l = null, o = null, b = null, d = null, u = null, c = null, p = null, i = null;
  const h = () => {
    const v = n.getState();
    return v.mode === "normal" ? v.fluidity.perf.preferences.themeMode : "auto";
  }, x = (v) => {
    if (!l) return;
    c = v;
    const A = h(), H = or(e, r, A), $ = ar(H);
    for (const [O, q] of Object.entries($))
      l.style.setProperty(O, q);
    l.setAttribute("data-theme-mode", H.mode), l.setAttribute("data-theme-tone", H.tone), l.style.setProperty("--lb-vw", `${v.width}px`), l.style.setProperty("--lb-vh", `${v.height}px`), l.style.setProperty("--lb-top", `${v.offsetTop}px`), l.style.setProperty("--lb-left", `${v.offsetLeft}px`), l.style.setProperty("--lb-inv-sx", String(v.invScaleX)), l.style.setProperty("--lb-inv-sy", String(v.invScaleY)), v.reducedMotion ? l.setAttribute("data-reduced-motion", "1") : l.removeAttribute("data-reduced-motion");
  };
  let k = !1;
  const g = (v) => {
    if (!k) {
      k = !0;
      try {
        v();
      } finally {
        k = !1;
      }
    }
  }, T = (v) => {
    if (!s || !l) return;
    const A = v.target;
    A && (A === l || l.contains(A)) || g(() => i?.focusActiveLayer());
  }, y = (v) => {
    s && g(() => i?.enforceTopmostFocus(v.target));
  }, M = (v) => {
    if (!s || !l || v.isComposing || v.keyCode === 229 || (typeof v.composedPath == "function" ? v.composedPath() : []).includes(l) || v.target === l) return;
    const $ = r.activeElement, O = !$ || $ === r.body || $ === r.documentElement || $ === l && !o?.activeElement;
    if (v.key === "Escape" && O) {
      v.preventDefault(), v.stopImmediatePropagation(), i?.handleExternalEscape();
      return;
    }
    O && (v.key === "Tab" || v.key === "Enter" && (v.ctrlKey || v.metaKey || v.altKey)) && (v.preventDefault(), v.stopImmediatePropagation(), g(() => i?.focusActiveLayer()));
  }, E = (v) => {
    !b || !o || !s || (x(v), Rt(
      Yt(er, {
        controller: n,
        viewport: v,
        shadowRoot: o,
        onClose: L,
        registerLayerHandlers: (A) => {
          i = A;
        }
      }),
      b
    ));
  }, N = (v) => {
    if (a || s) return;
    const A = Ce(r, qt);
    if (A && A.getAttribute(ot) !== "1")
      return;
    if (A && A.remove(), v !== void 0)
      p = v;
    else {
      let R = r.activeElement;
      for (; R && R.shadowRoot?.activeElement; )
        R = R.shadowRoot.activeElement;
      p = R && typeof R.focus == "function" ? R : null;
    }
    const H = r.createElement("div");
    H.id = qt, H.setAttribute(ot, "1");
    const $ = H.attachShadow({ mode: "open" }), O = r.createElement("style");
    O.textContent = tr;
    const q = r.createElement("div");
    q.className = "lb-vp-probe", q.setAttribute("aria-hidden", "true");
    const S = r.createElement("div");
    S.className = "lb-mount-root", $.appendChild(O), $.appendChild(q), $.appendChild(S);
    const C = r.body ?? r.documentElement;
    if (!C) return;
    C.appendChild(H), l = H, o = $, b = S, s = !0, r.addEventListener("focusin", T, !0), $.addEventListener("focusin", y, !0), e.addEventListener("keydown", M, !0);
    const W = mt(e, r, q);
    E(W), d = ir((R) => E(R), e, r, q);
    let B = h();
    u = n.subscribe((R) => {
      const ne = R.mode === "normal" ? R.fluidity.perf.preferences.themeMode : "auto";
      ne !== B && c && (B = ne, x(c));
    });
  }, L = () => {
    if (!s) return;
    s = !1, r.removeEventListener("focusin", T, !0), o?.removeEventListener("focusin", y, !0), e.removeEventListener("keydown", M, !0), d && (d(), d = null), u && (u(), u = null), c = null, b && Rt(null, b), l && l.getAttribute(ot) === "1" && l.isConnected && l.remove(), l = null, o = null, b = null, i = null;
    const v = p;
    p = null;
    const A = typeof v == "function" ? v() : v;
    if (ct(A) && (A.focus(), r.activeElement === A))
      return;
    const H = Ce(r, "extensions-settings-button");
    if (H instanceof HTMLElement) {
      for (const O of [
        H.querySelector(":scope > .drawer-toggle > .drawer-icon"),
        H.querySelector(":scope > .drawer-toggle, :scope > button"),
        H
      ])
        if (ct(O) && (O.focus(), r.activeElement === O))
          return;
    }
    const $ = Ce(r, "extensionsMenuButton");
    $ instanceof HTMLElement && ct($) && $.focus();
  };
  return {
    open: N,
    close: L,
    isOpen: () => s,
    destroy: () => {
      a || (L(), a = !0);
    }
  };
}
export {
  br as createShadowPanelHost
};
