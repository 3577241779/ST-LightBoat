import { a as K, L as me } from "./contract-B6QTWIwH.js";
import { f as N, a as kt, b as St, c as qe, d as Oe, e as Ct, g as ae, h as Et, i as Rt, j as Tt, m as Pt, s as Mt, t as Ht, r as $t } from "./viewport-NMMQ8dvj.js";
var ke, L, it, ee, Ue, ot, st, Re, fe, oe, ct, ze, He, $e, ge = {}, ye = [], It = /acit|ex(?:s|g|n|p|$)|rph|grid|ows|mnc|ntw|ine[ch]|zoo|^ord|itera/i, Se = Array.isArray;
function X(n, e) {
  for (var r in e) n[r] = e[r];
  return n;
}
function De(n) {
  n && n.parentNode && n.parentNode.removeChild(n);
}
function dt(n, e, r) {
  var i, o, l, s = {};
  for (l in e) l == "key" ? i = e[l] : l == "ref" ? o = e[l] : s[l] = e[l];
  if (arguments.length > 2 && (s.children = arguments.length > 3 ? ke.call(arguments, 2) : r), typeof n == "function" && n.defaultProps != null) for (l in n.defaultProps) s[l] === void 0 && (s[l] = n.defaultProps[l]);
  return he(n, s, i, o, null);
}
function he(n, e, r, i, o) {
  var l = { type: n, props: e, key: r, ref: i, __k: null, __: null, __b: 0, __e: null, __c: null, constructor: void 0, __v: o ?? ++it, __i: -1, __u: 0 };
  return o == null && L.vnode != null && L.vnode(l), l;
}
function Z(n) {
  return n.children;
}
function ve(n, e) {
  this.props = n, this.context = e;
}
function ne(n, e) {
  if (e == null) return n.__ ? ne(n.__, n.__i + 1) : null;
  for (var r; e < n.__k.length; e++) if ((r = n.__k[e]) != null && r.__e != null) return r.__e;
  return typeof n.type == "function" ? ne(n) : null;
}
function Lt(n) {
  if (n.__P && n.__d) {
    var e = n.__v, r = e.__e, i = [], o = [], l = X({}, e);
    l.__v = e.__v + 1, L.vnode && L.vnode(l), Ae(n.__P, l, e, n.__n, n.__P.namespaceURI, 32 & e.__u ? [r] : null, i, r ?? ne(e), !!(32 & e.__u), o), l.__v = e.__v, l.__.__k[l.__i] = l, ht(i, l, o), e.__e = e.__ = null, l.__e != r && ut(l);
  }
}
function ut(n) {
  if ((n = n.__) != null && n.__c != null) return n.__e = n.__c.base = null, n.__k.some(function(e) {
    if (e != null && e.__e != null) return n.__e = n.__c.base = e.__e;
  }), ut(n);
}
function je(n) {
  (!n.__d && (n.__d = !0) && ee.push(n) && !xe.__r++ || Ue != L.debounceRendering) && ((Ue = L.debounceRendering) || ot)(xe);
}
function xe() {
  try {
    for (var n, e = 1; ee.length; ) ee.length > e && ee.sort(st), n = ee.shift(), e = ee.length, Lt(n);
  } finally {
    ee.length = xe.__r = 0;
  }
}
function bt(n, e, r, i, o, l, s, u, c, d, b) {
  var f, a, h, g, k, w, C = i && i.__k || ye, y = e.length;
  for (c = Ft(r, e, C, c, y), f = 0; f < y; f++) (h = r.__k[f]) != null && (a = h.__i != -1 && C[h.__i] || ge, h.__i = f, w = Ae(n, h, a, o, l, s, u, c, d, b), g = h.__e, h.ref && a.ref != h.ref && (a.ref && Ne(a.ref, null, h), b.push(h.ref, h.__c || g, h)), k == null && g != null && (k = g), 4 & h.__u ? (c = pt(h, c, n), a.__e && (a.__e = null)) : typeof h.type == "function" && w !== void 0 ? c = w : g && (c = g.nextSibling), h.__u &= -7);
  return r.__e = k, c;
}
function Ft(n, e, r, i, o) {
  var l, s, u, c, d, b = r.length, f = b, a = 0;
  for (n.__k = new Array(o), l = 0; l < o; l++) (s = e[l]) != null && typeof s != "boolean" && typeof s != "function" ? (typeof s == "string" || typeof s == "number" || typeof s == "bigint" || s.constructor == String ? s = n.__k[l] = he(null, s, null, null, null) : Se(s) ? s = n.__k[l] = he(Z, { children: s }, null, null, null) : s.constructor === void 0 && s.__b > 0 ? s = n.__k[l] = he(s.type, s.props, s.key, s.ref ? s.ref : null, s.__v) : n.__k[l] = s, c = l + a, s.__ = n, s.__b = n.__b + 1, u = null, (d = s.__i = zt(s, r, c, f)) != -1 && (f--, (u = r[d]) && (u.__u |= 2)), u == null || u.__v == null ? (d == -1 && (o > b ? a-- : o < b && a++), typeof s.type != "function" && (s.__u |= 4)) : d != c && (d == c - 1 ? a-- : d == c + 1 ? a++ : (d > c ? a-- : a++, s.__u |= 4))) : n.__k[l] = null;
  if (f) for (l = 0; l < b; l++) (u = r[l]) != null && (2 & u.__u) == 0 && (u.__e == i && (i = ne(u)), _t(u, u));
  return i;
}
function pt(n, e, r) {
  var i, o;
  if (typeof n.type == "function") {
    for (i = n.__k, o = 0; i && o < i.length; o++) i[o] && (i[o].__ = n, e = pt(i[o], e, r));
    return e;
  }
  n.__e != e && (e && n.type && !e.parentNode && (e = ne(n)), e = r.insertBefore(n.__e, e || null));
  do
    e = e && e.nextSibling;
  while (e != null && e.nodeType == 8);
  return e;
}
function zt(n, e, r, i) {
  var o, l, s, u = n.key, c = n.type, d = e[r], b = d != null && (2 & d.__u) == 0;
  if (d === null && u == null || b && u == d.key && c == d.type) return r;
  if (i > (b ? 1 : 0)) {
    for (o = r - 1, l = r + 1; o >= 0 || l < e.length; ) if ((d = e[s = o >= 0 ? o-- : l++]) != null && (2 & d.__u) == 0 && u == d.key && c == d.type) return s;
  }
  return -1;
}
function Ve(n, e, r) {
  e[0] == "-" ? n.setProperty(e, r ?? "") : n[e] = r == null ? "" : typeof r != "number" || It.test(e) ? r : r + "px";
}
function pe(n, e, r, i, o) {
  var l, s;
  e: if (e == "style") if (typeof r == "string") n.style.cssText = r;
  else {
    if (typeof i == "string" && (n.style.cssText = i = ""), i) for (e in i) r && e in r || Ve(n.style, e, "");
    if (r) for (e in r) i && r[e] == i[e] || Ve(n.style, e, r[e]);
  }
  else if (e[0] == "o" && e[1] == "n") l = e != (e = e.replace(ct, "$1")), s = e.toLowerCase(), e = s in n || e == "onFocusOut" || e == "onFocusIn" ? s.slice(2) : e.slice(2), n.l || (n.l = {}), n.l[e + l] = r, r ? i ? r[oe] = i[oe] : (r[oe] = ze, n.addEventListener(e, l ? $e : He, l)) : n.removeEventListener(e, l ? $e : He, l);
  else {
    if (o == "http://www.w3.org/2000/svg") e = e.replace(/xlink(H|:h)/, "h").replace(/sName$/, "s");
    else if (e != "width" && e != "height" && e != "href" && e != "list" && e != "form" && e != "tabIndex" && e != "download" && e != "rowSpan" && e != "colSpan" && e != "role" && e != "popover" && e in n) try {
      n[e] = r ?? "";
      break e;
    } catch {
    }
    typeof r == "function" || (r == null || r === !1 && e[4] != "-" ? n.removeAttribute(e) : n.setAttribute(e, e == "popover" && r == 1 ? "" : r));
  }
}
function Ge(n) {
  return function(e) {
    if (this.l) {
      var r = this.l[e.type + n];
      if (e[fe] == null) e[fe] = ze++;
      else if (e[fe] < r[oe]) return;
      return r(L.event ? L.event(e) : e);
    }
  };
}
function Ae(n, e, r, i, o, l, s, u, c, d) {
  var b, f, a, h, g, k, w, C, y, E, q, m, S, M, T, $, P = e.type;
  if (e.constructor !== void 0) return null;
  128 & r.__u && (c = !!(32 & r.__u), l = [u = e.__e = r.__e]), (b = L.__b) && b(e);
  e: if (typeof P == "function") {
    f = s.length;
    try {
      if (y = e.props, E = P.prototype && P.prototype.render, q = (b = P.contextType) && i[b.__c], m = b ? q ? q.props.value : b.__ : i, r.__c ? C = (a = e.__c = r.__c).__ = a.__E : (E ? e.__c = a = new P(y, m) : (e.__c = a = new ve(y, m), a.constructor = P, a.render = At), q && q.sub(a), a.state || (a.state = {}), a.__n = i, h = a.__d = !0, a.__h = [], a._sb = []), E && a.__s == null && (a.__s = a.state), E && P.getDerivedStateFromProps != null && (a.__s == a.state && (a.__s = X({}, a.__s)), X(a.__s, P.getDerivedStateFromProps(y, a.__s))), g = a.props, k = a.state, a.__v = e, h) E && P.getDerivedStateFromProps == null && a.componentWillMount != null && a.componentWillMount(), E && a.componentDidMount != null && a.__h.push(a.componentDidMount);
      else {
        if (E && P.getDerivedStateFromProps == null && y !== g && a.componentWillReceiveProps != null && a.componentWillReceiveProps(y, m), e.__v == r.__v || !a.__e && a.shouldComponentUpdate != null && a.shouldComponentUpdate(y, a.__s, m) === !1) {
          e.__v != r.__v && (a.props = y, a.state = a.__s, a.__d = !1), e.__e = r.__e, e.__k = r.__k, e.__k.some(function(D) {
            D && (D.__ = e);
          }), ye.push.apply(a.__h, a._sb), a._sb = [], a.__h.length && s.push(a), u = ne(r);
          break e;
        }
        a.componentWillUpdate != null && a.componentWillUpdate(y, a.__s, m), E && a.componentDidUpdate != null && a.__h.push(function() {
          a.componentDidUpdate(g, k, w);
        });
      }
      if (a.context = m, a.props = y, a.__P = n, a.__e = !1, S = L.__r, M = 0, E) a.state = a.__s, a.__d = !1, S && S(e), b = a.render(a.props, a.state, a.context), ye.push.apply(a.__h, a._sb), a._sb = [];
      else do
        a.__d = !1, S && S(e), b = a.render(a.props, a.state, a.context), a.state = a.__s;
      while (a.__d && ++M < 25);
      a.state = a.__s, a.getChildContext != null && (i = X(X({}, i), a.getChildContext())), E && !h && a.getSnapshotBeforeUpdate != null && (w = a.getSnapshotBeforeUpdate(g, k)), T = b != null && b.type === Z && b.key == null ? vt(b.props.children) : b, u = bt(n, Se(T) ? T : [T], e, r, i, o, l, s, u, c, d), a.base = e.__e, e.__u &= -161, a.__h.length && s.push(a), C && (a.__E = a.__ = null);
    } catch (D) {
      if (s.length = f, e.__v = null, c || l != null) {
        if (D.then) {
          for (e.__u |= c ? 160 : 128; u && u.nodeType == 8 && u.nextSibling; ) u = u.nextSibling;
          l != null && (l[l.indexOf(u)] = null), e.__e = u;
        } else if (l != null) for ($ = l.length; $--; ) De(l[$]);
      } else e.__e = r.__e;
      e.__k == null && (e.__k = r.__k || []), D.then || ft(e), L.__e(D, e, r);
    }
  } else l == null && e.__v == r.__v ? (e.__k = r.__k, e.__e = r.__e) : u = e.__e = Dt(r.__e, e, r, i, o, l, s, c, d);
  return (b = L.diffed) && b(e), 128 & e.__u ? void 0 : u;
}
function ft(n) {
  n && (n.__c && (n.__c.__e = !0), n.__k && n.__k.some(ft));
}
function ht(n, e, r) {
  for (var i = 0; i < r.length; i++) Ne(r[i], r[++i], r[++i]);
  L.__c && L.__c(e, n), n.some(function(o) {
    try {
      n = o.__h, o.__h = [], n.some(function(l) {
        l.call(o);
      });
    } catch (l) {
      L.__e(l, o.__v);
    }
  });
}
function vt(n) {
  return typeof n != "object" || n == null || n.__b > 0 ? n : Se(n) ? n.map(vt) : n.constructor !== void 0 ? null : X({}, n);
}
function Dt(n, e, r, i, o, l, s, u, c) {
  var d, b, f, a, h, g, k, w = r.props || ge, C = e.props, y = e.type;
  if (y == "svg" ? o = "http://www.w3.org/2000/svg" : y == "math" ? o = "http://www.w3.org/1998/Math/MathML" : o || (o = "http://www.w3.org/1999/xhtml"), l != null) {
    for (d = 0; d < l.length; d++) if ((h = l[d]) && "setAttribute" in h == !!y && (y ? h.localName == y : h.nodeType == 3)) {
      n = h, l[d] = null;
      break;
    }
  }
  if (n == null) {
    if (y == null) return document.createTextNode(C);
    n = document.createElementNS(o, y, C.is && C), u && (L.__m && L.__m(e, l), u = !1), l = null;
  }
  if (y == null) w === C || u && n.data == C || (n.data = C);
  else {
    if (l = y == "textarea" && C.defaultValue != null ? null : l && ke.call(n.childNodes), !u && l != null) for (w = {}, d = 0; d < n.attributes.length; d++) w[(h = n.attributes[d]).name] = h.value;
    for (d in w) h = w[d], d == "dangerouslySetInnerHTML" ? f = h : d == "children" || d in C || d == "value" && "defaultValue" in C || d == "checked" && "defaultChecked" in C || pe(n, d, null, h, o);
    for (d in C) h = C[d], d == "children" ? a = h : d == "dangerouslySetInnerHTML" ? b = h : d == "value" ? g = h : d == "checked" ? k = h : u && typeof h != "function" || w[d] === h || pe(n, d, h, w[d], o);
    if (b) u || f && (b.__html == f.__html || b.__html == n.innerHTML) || (n.innerHTML = b.__html), e.__k = [];
    else if (f && (n.innerHTML = ""), bt(e.type == "template" ? n.content : n, Se(a) ? a : [a], e, r, i, y == "foreignObject" ? "http://www.w3.org/1999/xhtml" : o, l, s, l ? l[0] : r.__k && ne(r, 0), u, c), l != null) for (d = l.length; d--; ) De(l[d]);
    u && y != "textarea" || (d = "value", y == "progress" && g == null ? n.removeAttribute("value") : g != null && (g !== n[d] || y == "progress" && !g || y == "option" && g != w[d]) && pe(n, d, g, w[d], o), d = "checked", k != null && k != n[d] && pe(n, d, k, w[d], o));
  }
  return n;
}
function Ne(n, e, r) {
  try {
    if (typeof n == "function") {
      var i = typeof n.__u == "function";
      i && n.__u(), i && e == null || (n.__u = n(e));
    } else n.current = e;
  } catch (o) {
    L.__e(o, r);
  }
}
function _t(n, e, r) {
  var i, o;
  if (L.unmount && L.unmount(n), (i = n.ref) && (i.current && i.current != n.__e || Ne(i, null, e)), (i = n.__c) != null) {
    if (i.componentWillUnmount) try {
      i.componentWillUnmount();
    } catch (l) {
      L.__e(l, e);
    }
    i.base = i.__P = i.__n = null;
  }
  if (i = n.__k) for (o = 0; o < i.length; o++) i[o] && _t(i[o], e, r || typeof n.type != "function");
  r || De(n.__e), n.__c = n.__ = n.__e = void 0;
}
function At(n, e, r) {
  return this.constructor(n, r);
}
function We(n, e, r) {
  var i, o, l, s;
  e == document && (e = document.documentElement), L.__ && L.__(n, e), o = (i = !1) ? null : e.__k, l = [], s = [], Ae(e, n = e.__k = dt(Z, null, [n]), o || ge, ge, e.namespaceURI, o ? null : e.firstChild ? ke.call(e.childNodes) : null, l, o ? o.__e : e.firstChild, i, s), ht(l, n, s), n.props.children = null;
}
ke = ye.slice, L = { __e: function(n, e, r, i) {
  for (var o, l, s; e = e.__; ) if ((o = e.__c) && !o.__) try {
    if ((l = o.constructor) && l.getDerivedStateFromError != null && (o.setState(l.getDerivedStateFromError(n)), s = o.__d), o.componentDidCatch != null && (o.componentDidCatch(n, i || {}), s = o.__d), s) return o.__E = o;
  } catch (u) {
    n = u;
  }
  throw n;
} }, it = 0, ve.prototype.setState = function(n, e) {
  var r;
  r = this.__s != null && this.__s != this.state ? this.__s : this.__s = X({}, this.state), typeof n == "function" && (n = n(X({}, r), this.props)), n && X(r, n), n != null && this.__v && (e && this._sb.push(e), je(this));
}, ve.prototype.forceUpdate = function(n) {
  this.__v && (this.__e = !0, n && this.__h.push(n), je(this));
}, ve.prototype.render = Z, ee = [], ot = typeof Promise == "function" ? Promise.prototype.then.bind(Promise.resolve()) : setTimeout, st = function(n, e) {
  return n.__v.__b - e.__v.__b;
}, xe.__r = 0, Re = Math.random().toString(8), fe = "__d" + Re, oe = "__a" + Re, ct = /(PointerCapture)$|Capture$/i, ze = 0, He = Ge(!1), $e = Ge(!0);
var Nt = 0;
function t(n, e, r, i, o, l) {
  e || (e = {});
  var s, u, c = e;
  if ("ref" in c) for (u in c = {}, e) u == "ref" ? s = e[u] : c[u] = e[u];
  var d = { type: n, props: c, key: r, ref: s, __k: null, __: null, __b: 0, __e: null, __c: null, constructor: void 0, __v: --Nt, __i: -1, __u: 0, __source: o, __self: l };
  if (typeof n == "function" && (s = n.defaultProps)) for (u in s) c[u] === void 0 && (c[u] = s[u]);
  return L.vnode && L.vnode(d), d;
}
var ie, O, Te, Qe, se = 0, mt = [], j = L, Ye = j.__b, Ze = j.__r, Je = j.diffed, Xe = j.__c, et = j.unmount, tt = j.__;
function Ce(n, e) {
  j.__h && j.__h(O, n, se || e), se = 0;
  var r = O.__H || (O.__H = { __: [], __h: [] });
  return n >= r.__.length && r.__.push({}), r.__[n];
}
function V(n) {
  return se = 1, Bt(xt, n);
}
function Bt(n, e, r) {
  var i = Ce(ie++, 2);
  if (i.t = n, !i.__c && (i.__ = [xt(void 0, e), function(u) {
    var c = i.__N ? i.__N[0] : i.__[0], d = i.t(c, u);
    c !== d && (i.__N = [d, i.__[1]], i.__c.setState({}));
  }], i.__c = O, !O.__f)) {
    var o = function(u, c, d) {
      if (!i.__c.__H) return !0;
      var b = !1, f = i.__c.props !== u;
      if (i.__c.__H.__.some(function(h) {
        if (h.__N) {
          b = !0;
          var g = h.__[0];
          h.__ = h.__N, h.__N = void 0, g !== h.__[0] && (f = !0);
        }
      }), l) {
        var a = l.call(this, u, c, d);
        return b ? a || f : a;
      }
      return !b || f;
    };
    O.__f = !0;
    var l = O.shouldComponentUpdate, s = O.componentWillUpdate;
    O.componentWillUpdate = function(u, c, d) {
      if (this.__e) {
        var b = l;
        l = void 0, o(u, c, d), l = b;
      }
      s && s.call(this, u, c, d);
    }, O.shouldComponentUpdate = o;
  }
  return i.__N || i.__;
}
function W(n, e) {
  var r = Ce(ie++, 3);
  !j.__s && Be(r.__H, e) && (r.__ = n, r.u = e, O.__H.__h.push(r));
}
function gt(n, e) {
  var r = Ce(ie++, 4);
  !j.__s && Be(r.__H, e) && (r.__ = n, r.u = e, O.__h.push(r));
}
function R(n) {
  return se = 5, yt(function() {
    return { current: n };
  }, []);
}
function yt(n, e) {
  var r = Ce(ie++, 7);
  return Be(r.__H, e) && (r.__ = n(), r.__H = e, r.__h = n), r.__;
}
function Ie(n, e) {
  return se = 8, yt(function() {
    return n;
  }, e);
}
function Kt() {
  for (var n; n = mt.shift(); ) {
    var e = n.__H;
    if (n.__P && e) try {
      e.__h.some(_e), e.__h.some(Le), e.__h = [];
    } catch (r) {
      e.__h = [], j.__e(r, n.__v);
    }
  }
}
j.__b = function(n) {
  O = null, Ye && Ye(n);
}, j.__ = function(n, e) {
  n && e.__k && e.__k.__m && (n.__m = e.__k.__m), tt && tt(n, e);
}, j.__r = function(n) {
  Ze && Ze(n), ie = 0;
  var e = (O = n.__c).__H;
  e && (Te === O ? (e.__h = [], O.__h = [], e.__.some(function(r) {
    r.__N && (r.__ = r.__N), r.u = r.__N = void 0;
  })) : (e.__h.some(_e), e.__h.some(Le), e.__h = [], ie = 0)), Te = O;
}, j.diffed = function(n) {
  Je && Je(n);
  var e = n.__c;
  e && e.__H && (e.__H.__h.length && (mt.push(e) !== 1 && Qe === j.requestAnimationFrame || ((Qe = j.requestAnimationFrame) || qt)(Kt)), e.__H.__.some(function(r) {
    r.u && (r.__H = r.u, r.u = void 0);
  })), Te = O = null;
}, j.__c = function(n, e) {
  e.some(function(r) {
    try {
      r.__h.some(_e), r.__h = r.__h.filter(function(i) {
        return !i.__ || Le(i);
      });
    } catch (i) {
      e.some(function(o) {
        o.__h && (o.__h = []);
      }), e = [], j.__e(i, r.__v);
    }
  }), Xe && Xe(n, e);
}, j.unmount = function(n) {
  et && et(n);
  var e, r = n.__c;
  r && r.__H && (r.__H.__.some(function(i) {
    try {
      _e(i);
    } catch (o) {
      e = o;
    }
  }), r.__H = void 0, e && j.__e(e, r.__v));
};
var nt = typeof requestAnimationFrame == "function";
function qt(n) {
  var e, r = function() {
    clearTimeout(i), nt && cancelAnimationFrame(e), setTimeout(n);
  }, i = setTimeout(r, 35);
  nt && (e = requestAnimationFrame(r));
}
function _e(n) {
  var e = O, r = n.__c;
  typeof r == "function" && (n.__c = void 0, r()), O = e;
}
function Le(n) {
  var e = O;
  n.__c = n.__(), O = e;
}
function Be(n, e) {
  return !n || n.length !== e.length || e.some(function(r, i) {
    return r !== n[i];
  });
}
function xt(n, e) {
  return typeof e == "function" ? e(n) : e;
}
function Ot(n) {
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
function Ut(n) {
  const {
    open: e,
    title: r,
    description: i,
    note: o,
    confirmLabel: l,
    cancelLabel: s = "取消",
    tone: u = "primary",
    busy: c = !1,
    onConfirm: d,
    onCancel: b
  } = n, f = R(null), a = R(null), h = R(null);
  return W(() => {
    if (!e) return;
    ((c ? null : h.current) ?? a.current ?? f.current)?.focus();
  }, [e, c]), e ? /* @__PURE__ */ t(
    "div",
    {
      class: "lb-dialog-backdrop",
      role: "presentation",
      onClick: (k) => {
        k.target === k.currentTarget && !c && b();
      },
      children: /* @__PURE__ */ t(
        "div",
        {
          ref: f,
          class: "lb-dialog",
          role: "alertdialog",
          "aria-modal": "true",
          "aria-labelledby": "lb-confirm-title",
          tabIndex: -1,
          onKeyDown: (k) => {
            if (k.stopPropagation(), !(k.isComposing || k.keyCode === 229)) {
              if (k.key === "Escape") {
                k.preventDefault(), c || b();
                return;
              }
              if (k.key === "Tab" && f.current) {
                const w = Ot(f.current);
                if (w.length === 0) {
                  k.preventDefault(), (a.current ?? f.current).focus();
                  return;
                }
                const C = w[0], y = w[w.length - 1], E = f.current.getRootNode().activeElement;
                k.shiftKey && (E === C || E === f.current || E === a.current) ? (k.preventDefault(), y.focus()) : !k.shiftKey && E === y && (k.preventDefault(), C.focus());
              }
            }
          },
          children: [
            /* @__PURE__ */ t("div", { class: "lb-dialog-head", children: [
              /* @__PURE__ */ t("div", { children: /* @__PURE__ */ t("h3", { ref: a, id: "lb-confirm-title", class: "lb-dialog-title", tabIndex: -1, children: r }) }),
              /* @__PURE__ */ t(
                "button",
                {
                  ref: h,
                  type: "button",
                  class: "lb-btn",
                  "data-variant": "ghost",
                  "aria-label": "关闭确认框",
                  disabled: c,
                  onClick: b,
                  children: "✕"
                }
              )
            ] }),
            /* @__PURE__ */ t("div", { class: "lb-dialog-body", children: [
              /* @__PURE__ */ t("p", { class: "lb-card-desc", style: { margin: 0, color: "var(--lb-text)" }, children: i }),
              o ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": u === "danger" ? "danger" : "warn", children: o }) : null
            ] }),
            /* @__PURE__ */ t("div", { class: "lb-dialog-foot", children: /* @__PURE__ */ t("div", { class: "lb-dialog-btns", children: [
              /* @__PURE__ */ t("button", { type: "button", class: "lb-btn", disabled: c, onClick: b, children: s }),
              /* @__PURE__ */ t(
                "button",
                {
                  type: "button",
                  class: "lb-btn",
                  "data-variant": u === "danger" ? "danger" : "primary",
                  disabled: c,
                  onClick: () => void d(),
                  children: c ? "处理中…" : l
                }
              )
            ] }) })
          ]
        }
      )
    }
  ) : null;
}
const Pe = 25;
function we(n) {
  return n.status === "ready_batch" || n.status === "ready_single" || n.status === "readonly_preview";
}
function jt(n) {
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
function Vt(n) {
  const {
    preview: e,
    submission: r,
    isActivationBlockedByHeldKey: i,
    onToggleExclude: o,
    onCancel: l,
    onCloseOnly: s,
    onConfirm: u
  } = n, c = R(null), d = R(null), b = R(null), f = R(
    null
  ), [a, h] = V(1), g = we(e), k = g ? e.previewRevision : null;
  if (W(() => {
    f.current = null, h(1), g && (b.current ?? d.current ?? c.current)?.focus();
  }, [g, k]), !we(e)) return null;
  const w = r.status === "prechecking" || r.status === "in_flight", C = r.status === "locked_unknown", y = (e.status === "ready_batch" || e.status === "ready_single") && !w && !C, E = () => {
    if (f.current = null, w) {
      s();
      return;
    }
    l(e.previewRevision);
  }, q = (v) => {
    if (v.stopPropagation(), !(v.isComposing || v.keyCode === 229)) {
      if (v.key === "Escape") {
        v.preventDefault(), E();
        return;
      }
      if (v.key === "Tab" && c.current) {
        const _ = jt(c.current);
        if (_.length === 0) {
          v.preventDefault(), (d.current ?? c.current).focus();
          return;
        }
        const B = _[0], F = _[_.length - 1], A = c.current.getRootNode().activeElement;
        v.shiftKey && (A === B || A === c.current || A === d.current) ? (v.preventDefault(), F.focus()) : !v.shiftKey && A === F && (v.preventDefault(), B.focus());
      }
    }
  }, m = e.status === "ready_batch" ? "确认批量隐藏（最早连续段）" : e.status === "ready_single" ? `确认单楼隐藏（#${e.targetIndex}）` : e.mode === "single" ? "单楼隐藏只读预览" : "批量隐藏只读预览", S = e.status === "ready_single" ? [e.item] : e.items, M = e.status === "ready_single" ? 1 : S.length, T = Math.max(1, Math.ceil(S.length / Pe)), $ = Math.min(a, T), P = S.slice(($ - 1) * Pe, $ * Pe), D = `#${e.targetRange.start}–#${e.targetRange.end}`, z = e.status === "ready_batch" || e.status === "ready_single" ? `${e.sessionSummary.entityLabel} · ${e.sessionSummary.chatFile}` : "当前单聊", U = (v) => {
    if (!y || e.status !== "ready_batch" && e.status !== "ready_single") return;
    if (i?.()) {
      f.current = null;
      return;
    }
    const _ = f.current;
    f.current = null;
    const B = v.currentTarget;
    _ !== null && (_.rev !== e.previewRevision || _.btn !== B) || u(e.confirmationToken, e.previewRevision);
  };
  return /* @__PURE__ */ t(
    "div",
    {
      class: "lb-dialog-backdrop",
      role: "presentation",
      onClick: (v) => {
        v.target === v.currentTarget && E();
      },
      children: /* @__PURE__ */ t(
        "div",
        {
          ref: c,
          class: "lb-dialog",
          role: "dialog",
          "aria-modal": "true",
          "aria-labelledby": "lb-hide-preview-title",
          tabIndex: -1,
          onKeyDown: q,
          children: [
            /* @__PURE__ */ t("div", { class: "lb-dialog-head", children: [
              /* @__PURE__ */ t("div", { children: [
                /* @__PURE__ */ t("h3", { ref: d, id: "lb-hide-preview-title", class: "lb-dialog-title", tabIndex: -1, children: m }),
                /* @__PURE__ */ t("p", { class: "lb-card-desc lb-num", style: { margin: "2px 0 0" }, children: [
                  "会话：",
                  z,
                  " · 冻结范围 ",
                  D,
                  " · 本次共 ",
                  M,
                  " 条"
                ] })
              ] }),
              /* @__PURE__ */ t(
                "button",
                {
                  ref: b,
                  type: "button",
                  class: "lb-btn",
                  "data-variant": "ghost",
                  "aria-label": "关闭预览弹窗",
                  onClick: E,
                  children: "✕"
                }
              )
            ] }),
            /* @__PURE__ */ t("div", { class: "lb-dialog-body", children: [
              e.status === "readonly_preview" ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "warn", children: [
                /* @__PURE__ */ t("span", { class: "lb-banner-title", children: "当前仅提供只读预览（已禁用隐藏提交）" }),
                /* @__PURE__ */ t("span", { children: N(e.error) })
              ] }) : null,
              e.status === "ready_batch" && e.stats.unshownOlderCount > 0 ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "info", children: /* @__PURE__ */ t("span", { class: "lb-num", children: [
                "较老合格消息共 ",
                e.stats.olderTotalCount,
                " 条；本次仅针对最早连续段 ",
                D,
                "（",
                M,
                " ",
                "条），其余 ",
                e.stats.unshownOlderCount,
                " 条需待后续分批处理。"
              ] }) }) : null,
              T > 1 ? /* @__PURE__ */ t("div", { class: "lb-pager", children: [
                /* @__PURE__ */ t(
                  "button",
                  {
                    type: "button",
                    class: "lb-btn",
                    disabled: $ <= 1,
                    onClick: () => h((v) => Math.max(1, v - 1)),
                    children: "上一页"
                  }
                ),
                /* @__PURE__ */ t("span", { class: "lb-pager-info lb-num", children: [
                  "清单第 ",
                  $,
                  " / ",
                  T,
                  " 页（共 ",
                  M,
                  " 条，确认针对整段 ",
                  D,
                  "）"
                ] }),
                /* @__PURE__ */ t(
                  "button",
                  {
                    type: "button",
                    class: "lb-btn",
                    disabled: $ >= T,
                    onClick: () => h((v) => Math.min(T, v + 1)),
                    children: "下一页"
                  }
                )
              ] }) : null,
              e.status === "ready_batch" ? /* @__PURE__ */ t("div", { class: "lb-list", role: "list", "aria-label": "本次拟隐藏消息清单", children: P.map((v) => /* @__PURE__ */ t("label", { class: "lb-check-row", children: [
                /* @__PURE__ */ t(
                  "input",
                  {
                    type: "checkbox",
                    checked: !0,
                    disabled: w,
                    "aria-label": `包含第 ${v.originalIndex} 楼，取消勾选将在本次排除`,
                    onChange: () => {
                      f.current = null, o(e.previewRevision, v.originalIndex);
                    }
                  }
                ),
                /* @__PURE__ */ t("div", { class: "lb-row-main", children: [
                  /* @__PURE__ */ t("div", { class: "lb-row-top", children: [
                    /* @__PURE__ */ t("span", { class: "lb-badge lb-num", "data-tone": "accent", children: [
                      "#",
                      v.originalIndex
                    ] }),
                    /* @__PURE__ */ t("span", { class: "lb-row-name", children: v.authorName })
                  ] }),
                  /* @__PURE__ */ t("div", { class: "lb-row-snippet", children: v.snippet || "（空文本）" })
                ] })
              ] }, v.originalIndex)) }) : /* @__PURE__ */ t("div", { class: "lb-list", role: "list", "aria-label": "预览消息清单", children: P.map((v) => /* @__PURE__ */ t("div", { class: "lb-row", children: /* @__PURE__ */ t("div", { class: "lb-row-main", children: [
                /* @__PURE__ */ t("div", { class: "lb-row-top", children: [
                  /* @__PURE__ */ t("span", { class: "lb-badge lb-num", "data-tone": "accent", children: [
                    "#",
                    v.originalIndex
                  ] }),
                  /* @__PURE__ */ t("span", { class: "lb-row-name", children: v.authorName })
                ] }),
                /* @__PURE__ */ t("div", { class: "lb-row-snippet", children: v.snippet || "（空文本）" })
              ] }) }, v.originalIndex)) })
            ] }),
            /* @__PURE__ */ t("div", { class: "lb-dialog-foot", children: [
              e.status === "ready_batch" || e.status === "ready_single" ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "warn", children: e.disclaimerText }) : null,
              C ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "danger", children: "上一次隐藏调用结果未知，本页已保守锁定隐藏提交，请核对当前聊天后刷新页面。" }) : null,
              /* @__PURE__ */ t("div", { class: "lb-dialog-btns", children: [
                /* @__PURE__ */ t("button", { type: "button", class: "lb-btn", onClick: E, children: w ? "关闭界面（不取消已派发命令）" : "取消" }),
                e.status === "ready_batch" || e.status === "ready_single" ? /* @__PURE__ */ t(
                  "button",
                  {
                    type: "button",
                    class: "lb-btn",
                    "data-variant": "primary",
                    "data-preview-rev": String(e.previewRevision),
                    disabled: !y,
                    onPointerDown: (v) => {
                      f.current = {
                        rev: e.previewRevision,
                        btn: v.currentTarget
                      };
                    },
                    onMouseDown: (v) => {
                      f.current = {
                        rev: e.previewRevision,
                        btn: v.currentTarget
                      };
                    },
                    onPointerCancel: () => {
                      f.current = null;
                    },
                    onBlur: () => {
                      f.current = null;
                    },
                    onKeyDown: (v) => {
                      if (v.key === " " || v.key === "Enter") {
                        if (v.repeat) {
                          v.preventDefault(), v.stopPropagation();
                          return;
                        }
                        f.current = {
                          rev: e.previewRevision,
                          btn: v.currentTarget
                        };
                      }
                    },
                    onClick: U,
                    children: w ? "处理中…" : `确认隐藏 (${M} 条)`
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
function Gt(n) {
  const { state: e, actions: r } = n, [i, o] = V(!1), [l, s] = V(
    null
  ), u = e.mode === "persisted_safe" ? kt(e.persistenceStatus) : null, c = e.mode === "url_forced_safe" ? "URL 强制安全直通已生效" : u ? u.title : e.mode === "config_safe" ? "配置只读安全保护已生效" : "轻舟实例已销毁", d = u ? u.detail : "所有轻舟业务观察器、减绘样式与本地字体注册均已停止，不会改动宿主文件或聊天内容。", b = r.kind === "url_forced_safe_only" || r.kind === "persisted_recovery" ? r.getRecoveryInstructions() : "请刷新页面后重新进入。", f = async () => {
    if (r.kind !== "persisted_recovery" || i) return;
    o(!0), s(null);
    const a = await r.exitAndReloadRequired();
    o(!1), a.ok && a.persistenceStatus === "save_requested_debounced" ? s({
      tone: "warn",
      text: "已清除本页直通标记并请求宿主防抖保存（不承诺已落盘），请手动刷新页面后核对是否已恢复正常模式。"
    }) : a.ok || s({
      tone: "danger",
      text: `清除持久直通标记失败（宿主保存被拒，仍停留在恢复视图）：${N(a.error)}`
    });
  };
  return /* @__PURE__ */ t("div", { class: "lb-card", children: [
    /* @__PURE__ */ t("div", { class: "lb-card-head", children: [
      /* @__PURE__ */ t("div", { children: [
        /* @__PURE__ */ t("h2", { class: "lb-card-title", children: [
          "🛡️ ",
          c
        ] }),
        /* @__PURE__ */ t("p", { class: "lb-card-desc", children: d })
      ] }),
      /* @__PURE__ */ t("span", { class: "lb-badge", "data-tone": u?.tone ?? "warn", children: e.mode })
    ] }),
    /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": u?.tone ?? "warn", children: [
      /* @__PURE__ */ t("span", { class: "lb-banner-title", children: "恢复指引" }),
      /* @__PURE__ */ t("span", { children: b })
    ] }),
    e.error ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "danger", children: [
      /* @__PURE__ */ t("span", { class: "lb-banner-title", children: "触发原因" }),
      /* @__PURE__ */ t("span", { children: N(e.error) })
    ] }) : null,
    r.kind === "persisted_recovery" ? /* @__PURE__ */ t("div", { class: "lb-toolbar", children: /* @__PURE__ */ t(
      "button",
      {
        type: "button",
        class: "lb-btn",
        "data-variant": "primary",
        disabled: i,
        onClick: () => void f(),
        children: i ? "正在请求退出…" : "退出安全直通（需手动重载核对）"
      }
    ) }) : null,
    l ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": l.tone, children: l.text }) : null
  ] });
}
function Wt(n) {
  const { state: e, actions: r } = n, [i, o] = V(!1);
  W(() => {
    r.refreshHostTruncation();
  }, [r]);
  const l = e.skipped.interactiveOrMedia + e.skipped.tailProtected + e.skipped.editingOrFocusedOrSelected + e.skipped.foreignContainment + e.skipped.unsupportedOrUnknown, s = async () => {
    i || (o(!0), await r.setFluidityEnabled(!e.userEnabled), o(!1));
  };
  return /* @__PURE__ */ t(Z, { children: [
    /* @__PURE__ */ t("section", { class: "lb-card", "aria-label": "宿主首屏加载参考", children: [
      /* @__PURE__ */ t("div", { class: "lb-card-head", children: [
        /* @__PURE__ */ t("div", { children: [
          /* @__PURE__ */ t("h2", { class: "lb-card-title", children: "SillyTavern 原生首屏加载量（只读）" }),
          /* @__PURE__ */ t("p", { class: "lb-card-desc", children: "轻舟不写入、不守护、不覆盖宿主设置。如需调整首屏条数，请前往宿主原生设置。" })
        ] }),
        /* @__PURE__ */ t("span", { class: "lb-badge lb-num", "data-tone": "accent", children: St(e.hostTruncation) })
      ] }),
      /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "info", children: [
        /* @__PURE__ */ t("span", { class: "lb-banner-title", children: "宿主原生路径" }),
        /* @__PURE__ */ t("span", { children: e.hostTruncationGuide })
      ] })
    ] }),
    /* @__PURE__ */ t("section", { class: "lb-card", "aria-label": "历史纯文本减绘设置", children: [
      /* @__PURE__ */ t("div", { class: "lb-switch-row", children: [
        /* @__PURE__ */ t("div", { children: [
          /* @__PURE__ */ t("h2", { class: "lb-card-title", children: "启用历史纯文本减绘" }),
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
            disabled: i || !e.browserSupported,
            onClick: () => void s(),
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
        /* @__PURE__ */ t("span", { children: N(e.disabledReason) })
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
          /* @__PURE__ */ t("span", { class: "lb-metric-val lb-num", children: l }),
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
      ] }),
      /* @__PURE__ */ t("p", { class: "lb-card-desc", style: { margin: 0 }, children: "说明：含互动卡片、状态栏或 iframe 的楼层均自动跳过（跳过绘制不会停止页面脚本或释放 JS 堆）。" })
    ] })
  ] });
}
function Qt(n) {
  const { state: e, actions: r, onRecoverLostFocus: i } = n, { session: o, eligibilityStats: l, preview: s, submission: u, navigator: c, commandStatus: d } = e, b = o.kind === "none" ? "none" : `${o.kind}:${o.loadEpoch}`, [f, a] = V(c.query), [h, g] = V(null), k = R(null), w = R(!1), C = R(null), y = R(null), E = R(r), q = R(b), m = R(0), S = R(null), M = R(c.query), T = R(b), $ = R(i);
  E.current = r, q.current = b, $.current = i;
  const P = () => {
    y.current !== null && (window.clearTimeout(y.current), y.current = null);
  };
  W(() => (E.current.refreshContextSnapshot(), () => P()), []), gt(() => {
    T.current !== b && (T.current = b, P(), m.current++, S.current = null, w.current = !1, C.current = null, g(null), M.current !== c.query && (M.current = c.query), a(c.query), $.current?.());
  }, [b, c.query]), W(() => {
    M.current !== c.query && (M.current = c.query, w.current || a(c.query));
  }, [c.query]);
  const D = Ie((x) => {
    P();
    const G = q.current, Q = ++m.current;
    y.current = window.setTimeout(() => {
      y.current = null, !(w.current || q.current !== G || m.current !== Q) && (S.current = x, E.current.setNavigatorQuery(x));
    }, 200);
  }, []), z = Ie(
    (x) => {
      if (k.current?.(), k.current = null, !x) return;
      const G = q.current, Q = () => {
        !x.isConnected || q.current !== G || (w.current = !0, C.current = G, P(), m.current++);
      }, ce = () => {
        const de = C.current;
        if (w.current = !1, C.current = null, !x.isConnected || q.current !== G || de !== null && de !== q.current) return;
        const ue = x.value;
        a(ue), D(ue);
      };
      x.addEventListener("compositionstart", Q), x.addEventListener("compositionend", ce), k.current = () => {
        x.removeEventListener("compositionstart", Q), x.removeEventListener("compositionend", ce);
      };
    },
    [D]
  ), U = Math.max(1, Math.ceil(c.totalMatched / c.pageSize)), v = o.kind === "single", _ = o.kind === "group", B = u.status === "prechecking" || u.status === "in_flight", F = u.status === "locked_unknown", A = v && e.validKeepRecentN !== null && l !== null && l.firstSegmentCountC > 0 && !B && !F, J = async (x) => {
    if (o.kind === "none") return;
    g(null);
    const G = await r.locateMountedMessage({
      queryGeneration: c.queryGeneration,
      originalIndex: x,
      chatLoadEpoch: o.loadEpoch
    });
    if (!G.ok) {
      g(N(G.error));
      return;
    }
    if (G.data.located) {
      g(`已定位至第 #${x} 楼。`);
      return;
    }
    if (G.data.reason === "unmounted") {
      const Q = G.data.unmountedApproxGap;
      g(
        Q !== void 0 ? `#${x} 尚未挂载到当前页面（距已挂载区约差 ${Q} 条），请使用酒馆原生「加载更多」后再定位。` : `#${x} 尚未挂载到当前页面，请使用酒馆原生「加载更多」后再定位。`
      );
    }
  }, Ee = (x, G) => {
    if (o.kind !== "single") return;
    const Q = r.requestSingleHidePreview({
      rowToken: x,
      originalIndex: G,
      chatLoadEpoch: o.loadEpoch
    });
    Q.ok || g(N(Q.error));
  }, te = u.status === "idle" && u.lastOutcome ? qe(u.lastOutcome) : u.status === "locked_unknown" ? qe(u.lastOutcome) : null;
  return /* @__PURE__ */ t(Z, { children: [
    /* @__PURE__ */ t("section", { class: "lb-card", "aria-label": "藏楼整理控制", children: [
      /* @__PURE__ */ t("div", { class: "lb-card-head", children: [
        /* @__PURE__ */ t("div", { children: [
          /* @__PURE__ */ t("h2", { class: "lb-card-title", children: "藏楼整理" }),
          /* @__PURE__ */ t("p", { class: "lb-card-desc", children: "仅统计当前单聊明确可见的普通消息（固定跳过 #0、已隐藏/系统、特殊类型与工具关联项）；保留最近 N 条，仅预览并确认最早一段连续范围。" })
        ] }),
        _ ? /* @__PURE__ */ t("span", { class: "lb-badge", "data-tone": "warn", children: "群聊只读" }) : v ? /* @__PURE__ */ t("span", { class: "lb-badge", "data-tone": d.status === "verified_native" ? "success" : "warn", children: d.status === "verified_native" ? "原生 /hide 已核验" : "仅只读预览" }) : /* @__PURE__ */ t("span", { class: "lb-badge", children: "未打开聊天" })
      ] }),
      d.status === "unavailable" || d.status === "ownership_conflict" ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "warn", children: N(d.error) }) : d.status === "unverified" ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "warn", children: "尚未核验 ST 1.19.1 原生 /hide 命令，当前仅开放只读预览，不执行隐藏提交。" }) : null,
      B ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "info", children: [
        /* @__PURE__ */ t("span", { class: "lb-banner-title", children: "处理中…" }),
        /* @__PURE__ */ t("span", { children: "正在校验或调用原生 /hide，执行期间请勿切换聊天或运行其他自动改楼扩展。" })
      ] }) : null,
      te ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": te.tone, children: [
        /* @__PURE__ */ t("span", { class: "lb-banner-title", children: te.title }),
        /* @__PURE__ */ t("span", { children: te.detail })
      ] }) : null,
      s.status === "expired" ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "warn", children: [
        "上一次预览已过期（",
        s.reason === "confirmation_consumed" ? "一次性确认已消费" : "聊天状态已变化",
        "），请重新点击预览。"
      ] }) : null,
      o.kind === "none" ? /* @__PURE__ */ t("div", { class: "lb-empty", children: "请先在 SillyTavern 中打开一段单聊或群聊。" }) : _ ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "warn", children: "v0.1 群聊仅支持下方查找与已挂载楼层定位，不提供群聊隐藏写入。" }) : /* @__PURE__ */ t(Z, { children: [
        /* @__PURE__ */ t("div", { class: "lb-metrics", children: [
          /* @__PURE__ */ t("div", { class: "lb-metric", children: [
            /* @__PURE__ */ t("span", { class: "lb-metric-label", children: "合格可见普通消息 (M)" }),
            /* @__PURE__ */ t("span", { class: "lb-metric-val lb-num", children: l ? l.eligibleCountM : "—" }),
            /* @__PURE__ */ t("span", { class: "lb-metric-sub", children: l?.indexZeroPresent ? "首项 #0 单列不计入" : "不含特殊/系统项" })
          ] }),
          /* @__PURE__ */ t("div", { class: "lb-metric", children: [
            /* @__PURE__ */ t("span", { class: "lb-metric-label", children: "较老待整理总数" }),
            /* @__PURE__ */ t("span", { class: "lb-metric-val lb-num", children: l ? l.olderTotalCount : "—" })
          ] }),
          /* @__PURE__ */ t("div", { class: "lb-metric", children: [
            /* @__PURE__ */ t("span", { class: "lb-metric-label", children: "最早连续安全段 (C)" }),
            /* @__PURE__ */ t("span", { class: "lb-metric-val lb-num", children: l ? l.firstSegmentCountC : "—" }),
            /* @__PURE__ */ t("span", { class: "lb-metric-sub lb-num", children: l && l.unshownOlderCount > 0 ? `另有后续段 ${l.unshownOlderCount} 条` : "无后续分段" })
          ] })
        ] }),
        /* @__PURE__ */ t("div", { class: "lb-toolbar", style: { alignItems: "flex-end" }, children: [
          /* @__PURE__ */ t("div", { class: "lb-field", style: { flex: "1 1 180px" }, children: [
            /* @__PURE__ */ t("label", { class: "lb-label", for: "lb-keep-n", children: [
              /* @__PURE__ */ t("span", { children: "保留最近 N 条（本页临时）" }),
              /* @__PURE__ */ t("span", { class: "lb-hint lb-num", children: [
                K.minKeepRecentN,
                "–",
                K.maxKeepRecentN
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
                onInput: (x) => r.setKeepRecentInput(x.currentTarget.value)
              }
            )
          ] }),
          /* @__PURE__ */ t(
            "button",
            {
              type: "button",
              class: "lb-btn",
              "data-variant": "primary",
              disabled: !A,
              onClick: () => {
                const x = r.openBatchHidePreview();
                x.ok || g(N(x.error));
              },
              children: "预览拟隐藏项"
            }
          )
        ] }),
        e.validKeepRecentN === null ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "danger", children: [
          "请输入 ",
          K.minKeepRecentN,
          " 至 ",
          K.maxKeepRecentN,
          " 之间的正整数。"
        ] }) : null
      ] })
    ] }),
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
          K.searchMaxResults,
          " 条"
        ] }) : null
      ] }),
      /* @__PURE__ */ t("div", { class: "lb-field", children: [
        /* @__PURE__ */ t("label", { class: "lb-label", for: "lb-nav-search", children: /* @__PURE__ */ t("span", { children: "搜索当前聊天（可见正文或纯数字楼层号）" }) }),
        /* @__PURE__ */ t("div", { class: "lb-toolbar", children: [
          /* @__PURE__ */ t(
            "input",
            {
              ref: z,
              id: "lb-nav-search",
              type: "search",
              class: "lb-input",
              placeholder: "输入关键词，或输入纯数字楼层号…",
              value: f,
              onInput: (x) => {
                const G = x.currentTarget;
                if (!G.isConnected) return;
                const Q = G.value;
                a(Q), !w.current && !x.isComposing && (Q !== S.current || y.current !== null) && D(Q);
              }
            },
            b
          ),
          /* @__PURE__ */ t("div", { class: "lb-seg", role: "group", "aria-label": "楼层筛选", children: [
            /* @__PURE__ */ t(
              "button",
              {
                type: "button",
                class: "lb-seg-btn",
                "aria-pressed": c.filter === "all",
                onClick: () => r.setNavigatorFilter("all"),
                children: "全部"
              }
            ),
            /* @__PURE__ */ t(
              "button",
              {
                type: "button",
                class: "lb-seg-btn",
                "aria-pressed": c.filter === "hidden_or_system",
                onClick: () => r.setNavigatorFilter("hidden_or_system"),
                children: "隐藏或系统标记"
              }
            )
          ] })
        ] })
      ] }),
      h ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "info", role: "status", children: h }) : null,
      c.error ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "danger", children: N(c.error) }) : null,
      c.items.length === 0 ? /* @__PURE__ */ t("div", { class: "lb-empty", children: c.busy ? "检索中…" : "当前筛选下没有匹配楼层。" }) : /* @__PURE__ */ t("div", { class: "lb-list", role: "list", children: c.items.map(
        (x) => x.kind === "eligible_visible" ? /* @__PURE__ */ t("div", { class: "lb-row", role: "listitem", children: [
          /* @__PURE__ */ t("div", { class: "lb-row-main", children: [
            /* @__PURE__ */ t("div", { class: "lb-row-top", children: [
              /* @__PURE__ */ t("span", { class: "lb-badge lb-num", "data-tone": "accent", children: [
                "#",
                x.originalIndex
              ] }),
              /* @__PURE__ */ t("span", { class: "lb-row-name", children: x.authorName }),
              x.isMounted ? null : /* @__PURE__ */ t("span", { class: "lb-badge", children: "未挂载" }),
              x.singleHideBlockedReason ? /* @__PURE__ */ t("span", { class: "lb-badge", "data-tone": "warn", children: Oe(x.singleHideBlockedReason) }) : null
            ] }),
            /* @__PURE__ */ t("div", { class: "lb-row-snippet", children: x.snippet || "（空文本）" })
          ] }),
          /* @__PURE__ */ t("div", { class: "lb-row-actions", children: [
            /* @__PURE__ */ t(
              "button",
              {
                type: "button",
                class: "lb-btn",
                onClick: () => void J(x.originalIndex),
                children: "定位"
              }
            ),
            /* @__PURE__ */ t(
              "button",
              {
                type: "button",
                class: "lb-btn",
                disabled: !x.canRequestSingleHide,
                title: Oe(x.singleHideBlockedReason),
                onClick: () => Ee(x.rowToken, x.originalIndex),
                children: x.canRequestSingleHide && x.singleHideBlockedReason !== null ? "预览" : "隐藏"
              }
            )
          ] })
        ] }, x.originalIndex) : /* @__PURE__ */ t("div", { class: "lb-row", role: "listitem", style: { opacity: 0.82 }, children: [
          /* @__PURE__ */ t("div", { class: "lb-row-main", children: /* @__PURE__ */ t("div", { class: "lb-row-top", children: [
            /* @__PURE__ */ t("span", { class: "lb-badge lb-num", children: [
              "#",
              x.originalIndex
            ] }),
            /* @__PURE__ */ t("span", { class: "lb-badge", "data-tone": "warn", children: [
              x.isIndexZero ? "首项 #0 · " : "",
              x.statusLabel
            ] }),
            x.isMounted ? null : /* @__PURE__ */ t("span", { class: "lb-badge", children: "未挂载" })
          ] }) }),
          /* @__PURE__ */ t("div", { class: "lb-row-actions", children: /* @__PURE__ */ t(
            "button",
            {
              type: "button",
              class: "lb-btn",
              onClick: () => void J(x.originalIndex),
              children: "定位"
            }
          ) })
        ] }, x.originalIndex)
      ) }),
      /* @__PURE__ */ t("div", { class: "lb-pager", children: [
        /* @__PURE__ */ t(
          "button",
          {
            type: "button",
            class: "lb-btn",
            disabled: c.page <= 1,
            onClick: () => r.setNavigatorPage(c.page - 1),
            children: "上一页"
          }
        ),
        /* @__PURE__ */ t("span", { class: "lb-pager-info lb-num", children: [
          "第 ",
          c.page,
          " / ",
          U,
          " 页 · 共 ",
          c.totalMatched,
          " 条"
        ] }),
        /* @__PURE__ */ t(
          "button",
          {
            type: "button",
            class: "lb-btn",
            disabled: c.page >= U,
            onClick: () => r.setNavigatorPage(c.page + 1),
            children: "下一页"
          }
        )
      ] })
    ] })
  ] });
}
function Yt(n) {
  const { state: e, actions: r, onRequestDeleteFont: i } = n, o = R(null), [l, s] = V(e.fontSizePx !== null ? String(e.fontSizePx) : ""), [u, c] = V(e.lineHeight !== null ? String(e.lineHeight) : ""), [d, b] = V(null), [f, a] = V(null), [h, g] = V(null), [k, w] = V(null), [C, y] = V(!1), E = R(e.fontSizePx), q = R(e.lineHeight), m = R(e.txStatus);
  W(() => {
    m.current !== e.txStatus && (m.current = e.txStatus, w(null));
  }, [e.txStatus]), W(() => {
    E.current !== e.fontSizePx && (E.current = e.fontSizePx, s(e.fontSizePx !== null ? String(e.fontSizePx) : ""), b(null));
  }, [e.fontSizePx]), W(() => {
    q.current !== e.lineHeight && (q.current = e.lineHeight, c(e.lineHeight !== null ? String(e.lineHeight) : ""), a(null));
  }, [e.lineHeight]);
  const S = e.account.status !== "unknown", M = e.fonts.find((_) => _.id === e.appliedFontId) ?? null, T = e.fonts.find((_) => _.id === e.requestedFontId) ?? null, $ = async (_) => {
    const B = _.trim();
    if (B === "") {
      b(null), g(null);
      const J = await r.setFontSizePx(null);
      J.ok || b(N(J.error));
      return;
    }
    const F = Number(B);
    if (!Number.isFinite(F) || F < K.fontSizeMinPx || F > K.fontSizeMaxPx) {
      b(`字号需在 ${K.fontSizeMinPx}–${K.fontSizeMaxPx} px 之间`);
      return;
    }
    b(null), g(null);
    const A = await r.setFontSizePx(F);
    A.ok || b(N(A.error));
  }, P = async (_) => {
    const B = _.trim();
    if (B === "") {
      a(null), g(null);
      const J = await r.setLineHeight(null);
      J.ok || a(N(J.error));
      return;
    }
    const F = Number(B);
    if (!Number.isFinite(F) || F < K.lineHeightMin || F > K.lineHeightMax) {
      a(`行高需在 ${K.lineHeightMin}–${K.lineHeightMax} 之间`);
      return;
    }
    a(null), g(null);
    const A = await r.setLineHeight(F);
    A.ok || a(N(A.error));
  }, D = async (_) => {
    const B = _.currentTarget, F = B.files?.[0];
    if (B.value = "", !F) return;
    w(null);
    const A = await r.uploadLocalFont(F);
    !A.ok && (A.error.code === "access_denied" || A.error.code === "busy") && w(`上传「${F.name}」未受理：${N(A.error)}`);
  }, z = async (_) => {
    const B = _.currentTarget, F = B.value;
    g(null);
    const A = await r.selectBodyFont(F || null);
    A.ok || (g(N(A.error)), B.value = e.requestedFontId ?? "");
  }, U = e.registrationStatus === "registered" ? "success" : e.registrationStatus === "loading" ? "accent" : e.registrationStatus === "unselected" ? void 0 : "danger", v = {};
  return e.userEnabled && M && (v.fontFamily = `"${M.internalFamily}", system-ui, -apple-system, sans-serif`), e.userEnabled && e.fontSizePx !== null && (v.fontSize = `${e.fontSizePx}px`), e.userEnabled && e.lineHeight !== null && (v.lineHeight = String(e.lineHeight)), /* @__PURE__ */ t(Z, { children: [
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
            disabled: C,
            onClick: async () => {
              if (C) return;
              y(!0), g(null);
              const _ = await r.setTypographyEnabled(!e.userEnabled);
              _.ok || g(N(_.error)), y(!1);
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
        /* @__PURE__ */ t("span", { class: "lb-badge", "data-tone": U, children: Ct(e.registrationStatus) })
      ] }),
      /* @__PURE__ */ t("div", { class: "lb-field", children: [
        /* @__PURE__ */ t("label", { class: "lb-label", for: "lb-body-font", children: [
          /* @__PURE__ */ t("span", { children: "正文字体（本机上传）" }),
          /* @__PURE__ */ t("span", { class: "lb-hint", children: [
            "当前生效：",
            e.userEnabled && M ? M.displayName : "跟随主题"
          ] })
        ] }),
        /* @__PURE__ */ t(
          "select",
          {
            id: "lb-body-font",
            class: "lb-select",
            value: e.requestedFontId ?? "",
            disabled: !S || !e.userEnabled,
            onChange: (_) => void z(_),
            children: [
              /* @__PURE__ */ t("option", { value: "", children: "跟随主题" }),
              e.fonts.map((_) => /* @__PURE__ */ t("option", { value: _.id, children: [
                _.displayName,
                " (",
                _.format.toUpperCase(),
                " · ",
                ae(_.sizeBytes),
                ")"
              ] }, _.id))
            ]
          }
        ),
        e.userEnabled ? null : /* @__PURE__ */ t("span", { class: "lb-hint", children: "请先开启上方「启用安心字体」开关，再选择正文字体。" })
      ] }),
      e.registrationError ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "danger", children: [
        /* @__PURE__ */ t("span", { class: "lb-banner-title", children: M && T && M.id !== T.id ? `切换至「${T.displayName}」失败，当前仍保持「${M.displayName}」生效` : "字体注册未完成" }),
        /* @__PURE__ */ t("span", { children: N(e.registrationError) })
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
              K.fontSizeMinPx,
              "–",
              K.fontSizeMaxPx,
              "，留空跟随主题"
            ] })
          ] }),
          /* @__PURE__ */ t(
            "input",
            {
              id: "lb-font-size",
              type: "number",
              inputMode: "decimal",
              min: K.fontSizeMinPx,
              max: K.fontSizeMaxPx,
              step: "0.5",
              class: "lb-input lb-num",
              placeholder: "跟随主题",
              value: l,
              "aria-invalid": d !== null,
              onInput: (_) => s(_.currentTarget.value),
              onBlur: () => void $(l),
              onKeyDown: (_) => {
                _.key === "Enter" && $(l);
              }
            }
          ),
          d ? /* @__PURE__ */ t("span", { class: "lb-hint", style: { color: "var(--lb-danger)" }, children: d }) : null
        ] }),
        /* @__PURE__ */ t("div", { class: "lb-field", children: [
          /* @__PURE__ */ t("label", { class: "lb-label", for: "lb-line-height", children: [
            /* @__PURE__ */ t("span", { children: "正文行高 (倍)" }),
            /* @__PURE__ */ t("span", { class: "lb-hint lb-num", children: [
              K.lineHeightMin,
              "–",
              K.lineHeightMax,
              "，留空跟随主题"
            ] })
          ] }),
          /* @__PURE__ */ t(
            "input",
            {
              id: "lb-line-height",
              type: "number",
              inputMode: "decimal",
              min: K.lineHeightMin,
              max: K.lineHeightMax,
              step: "0.05",
              class: "lb-input lb-num",
              placeholder: "跟随主题",
              value: u,
              "aria-invalid": f !== null,
              onInput: (_) => c(_.currentTarget.value),
              onBlur: () => void P(u),
              onKeyDown: (_) => {
                _.key === "Enter" && P(u);
              }
            }
          ),
          f ? /* @__PURE__ */ t("span", { class: "lb-hint", style: { color: "var(--lb-danger)" }, children: f }) : null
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
                g(null);
                const _ = await r.resetTypographyStyle();
                _.ok || g(N(_.error));
              },
              children: "重置排版"
            }
          )
        ] }),
        /* @__PURE__ */ t("div", { class: "lb-preview-box", style: v, children: e.previewText })
      ] })
    ] }),
    /* @__PURE__ */ t("section", { id: "lb-font-library", class: "lb-card", "aria-label": "本机字体库", children: [
      /* @__PURE__ */ t("div", { class: "lb-card-head", children: [
        /* @__PURE__ */ t("div", { children: [
          /* @__PURE__ */ t("h2", { class: "lb-card-title", children: "本机字体库（仅存当前账户分区）" }),
          /* @__PURE__ */ t("p", { class: "lb-card-desc", children: [
            "支持 ",
            K.fontAllowedExtensions.join(" / "),
            "，单文件上限 30 MiB，按需注册、关闭即撤引用。"
          ] })
        ] }),
        /* @__PURE__ */ t("div", { children: [
          /* @__PURE__ */ t(
            "input",
            {
              ref: o,
              type: "file",
              accept: K.fontAllowedExtensions.join(","),
              class: "lb-sr-only",
              tabIndex: -1,
              onChange: (_) => void D(_)
            }
          ),
          /* @__PURE__ */ t(
            "button",
            {
              type: "button",
              class: "lb-btn",
              "data-variant": "primary",
              disabled: !S || e.txStatus.status === "uploading" || e.txStatus.status === "deleting",
              onClick: () => o.current?.click(),
              children: e.txStatus.status === "uploading" ? "上传校验中…" : "上传本地字体"
            }
          )
        ] })
      ] }),
      S ? null : /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "warn", children: Et(e.account) }),
      k ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "danger", role: "alert", children: [
        /* @__PURE__ */ t("span", { class: "lb-banner-title", children: "字体库操作未受理" }),
        /* @__PURE__ */ t("span", { children: k })
      ] }) : e.txStatus.status === "failed" ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "danger", role: "alert", children: [
        /* @__PURE__ */ t("span", { class: "lb-banner-title", children: e.txStatus.action === "upload" ? "上传字体失败" : "删除字体失败" }),
        /* @__PURE__ */ t("span", { children: N(e.txStatus.error) })
      ] }) : e.txStatus.status === "succeeded" ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "success", children: e.txStatus.action === "upload" ? "字体已通过校验并写入本机字体库，开启「启用安心字体」后即可在上方下拉中选择使用。" : "已从本机字体库删除该字体。" }) : null,
      e.fonts.length === 0 ? /* @__PURE__ */ t("div", { class: "lb-empty", children: "当前账户尚未上传本机字体文件。" }) : /* @__PURE__ */ t("div", { class: "lb-list", role: "list", children: e.fonts.map((_) => /* @__PURE__ */ t("div", { class: "lb-row", role: "listitem", children: [
        /* @__PURE__ */ t("div", { class: "lb-row-main", children: /* @__PURE__ */ t("div", { class: "lb-row-top", children: [
          /* @__PURE__ */ t("span", { class: "lb-row-name", children: _.displayName }),
          /* @__PURE__ */ t("span", { class: "lb-badge", children: _.format.toUpperCase() }),
          /* @__PURE__ */ t("span", { class: "lb-badge lb-num", children: ae(_.sizeBytes) }),
          e.appliedFontId === _.id && e.userEnabled ? /* @__PURE__ */ t("span", { class: "lb-badge", "data-tone": "success", children: "当前生效" }) : null
        ] }) }),
        /* @__PURE__ */ t("div", { class: "lb-row-actions", children: /* @__PURE__ */ t(
          "button",
          {
            type: "button",
            class: "lb-btn",
            "data-variant": "danger",
            disabled: !S || e.txStatus.status === "deleting",
            onClick: () => i(_),
            children: "删除"
          }
        ) })
      ] }, _.id)) })
    ] })
  ] });
}
function rt(n) {
  const e = (r) => String(r).padStart(2, "0");
  return `${e(n.getHours())}:${e(n.getMinutes())}:${e(n.getSeconds())}`;
}
function Zt(n) {
  const { state: e, actions: r } = n, [i, o] = V(e.searchQuery), l = R(null), s = R(!1), u = R(!1), c = R(r), d = R(e.searchQuery);
  c.current = r, W(() => {
    d.current !== e.searchQuery && (d.current = e.searchQuery, s.current || o(e.searchQuery));
  }, [e.searchQuery]);
  const b = Ie((f) => {
    if (l.current?.(), l.current = null, !f) return;
    const a = () => {
      s.current = !0;
    }, h = () => {
      s.current = !1;
      const g = f.value;
      o(g), c.current.setStorageSearchQuery(g);
    };
    f.addEventListener("compositionstart", a), f.addEventListener("compositionend", h), l.current = () => {
      f.removeEventListener("compositionstart", a), f.removeEventListener("compositionend", h);
    };
  }, []);
  return W(() => {
    !u.current && e.scanStatus === "idle" && (u.current = !0, r.rescanStorageCheckup());
  }, [r, e.scanStatus]), /* @__PURE__ */ t(Z, { children: [
    /* @__PURE__ */ t("section", { class: "lb-card", "aria-label": "站点存储估值（只读）", children: [
      /* @__PURE__ */ t("div", { class: "lb-card-head", children: [
        /* @__PURE__ */ t("div", { children: [
          /* @__PURE__ */ t("h2", { class: "lb-card-title", children: "存储体检（只读）" }),
          /* @__PURE__ */ t("p", { class: "lb-card-desc", children: "v0.1 固定纯只读体检：扫描时仅临时读取键值以估算文本长度，绝不展示、保存或外发键值原文，不提供删除、导出或恢复写入。" })
        ] }),
        /* @__PURE__ */ t(
          "button",
          {
            type: "button",
            class: "lb-btn",
            disabled: e.scanStatus === "scanning",
            onClick: () => void r.rescanStorageCheckup(),
            children: e.scanStatus === "scanning" ? "扫描中…" : "重新扫描"
          }
        )
      ] }),
      /* @__PURE__ */ t("div", { class: "lb-metrics", children: [
        /* @__PURE__ */ t("div", { class: "lb-metric", children: [
          /* @__PURE__ */ t("span", { class: "lb-metric-label", children: "LocalStorage（键数与文本估值）" }),
          e.localStorageMetric.status === "ready" ? /* @__PURE__ */ t(Z, { children: [
            /* @__PURE__ */ t("span", { class: "lb-metric-val lb-num", children: [
              "约 ",
              ae(e.localStorageMetric.approxTextBytes)
            ] }),
            /* @__PURE__ */ t("span", { class: "lb-metric-sub lb-num", children: [
              "共 ",
              e.localStorageMetric.keyCount,
              " 个键"
            ] })
          ] }) : /* @__PURE__ */ t(Z, { children: [
            /* @__PURE__ */ t("span", { class: "lb-metric-val", style: { color: "var(--lb-danger)" }, children: "读取受限" }),
            /* @__PURE__ */ t("span", { class: "lb-metric-sub", children: N(e.localStorageMetric.error) })
          ] })
        ] }),
        /* @__PURE__ */ t("div", { class: "lb-metric", children: [
          /* @__PURE__ */ t("span", { class: "lb-metric-label", children: "站点总存储估算（浏览器 StorageManager）" }),
          e.siteEstimateMetric.status === "ready" ? /* @__PURE__ */ t(Z, { children: [
            /* @__PURE__ */ t("span", { class: "lb-metric-val lb-num", children: ae(e.siteEstimateMetric.usageBytes) }),
            /* @__PURE__ */ t("span", { class: "lb-metric-sub lb-num", children: e.siteEstimateMetric.quotaBytes !== null ? `配额估算 ${ae(e.siteEstimateMetric.quotaBytes)}` : "浏览器未提供总配额" })
          ] }) : /* @__PURE__ */ t(Z, { children: [
            /* @__PURE__ */ t("span", { class: "lb-metric-val", children: "不可用" }),
            /* @__PURE__ */ t("span", { class: "lb-metric-sub", children: e.siteEstimateMetric.error ? N(e.siteEstimateMetric.error) : "当前环境未开放接口" })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "info", children: /* @__PURE__ */ t("span", { children: [
        e.origin ? `当前站点：${e.origin} · ` : "",
        e.scannedAtMs !== null ? e.scanStatus === "error" || e.lastError !== null ? `上次成功扫描：${rt(new Date(e.scannedAtMs))} · ` : `快照时间：${rt(new Date(e.scannedAtMs))}（点「重新扫描」更新） · ` : "",
        e.scopeNote
      ] }) }),
      e.lastError ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "danger", children: N(e.lastError) }) : null
    ] }),
    /* @__PURE__ */ t("section", { class: "lb-card", "aria-label": "LocalStorage 键名只读清单", children: [
      /* @__PURE__ */ t("div", { class: "lb-field", children: [
        /* @__PURE__ */ t("label", { class: "lb-label", for: "lb-storage-search", children: [
          /* @__PURE__ */ t("span", { children: "按键名筛选 LocalStorage（仅过滤已读快照）" }),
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
            ref: b,
            id: "lb-storage-search",
            type: "search",
            class: "lb-input",
            placeholder: "输入键名片段进行只读筛选…",
            value: i,
            onInput: (f) => {
              const a = f.currentTarget.value;
              o(a), !s.current && !f.isComposing && r.setStorageSearchQuery(a);
            }
          }
        ) })
      ] }),
      e.scanStatus === "scanning" ? /* @__PURE__ */ t("div", { class: "lb-empty", children: "正在读取站点键名快照…" }) : e.filteredItems.length === 0 ? /* @__PURE__ */ t("div", { class: "lb-empty", children: e.localStorageMetric.status !== "ready" ? "当前无法读取 LocalStorage。" : "没有匹配的键名记录。" }) : /* @__PURE__ */ t("div", { class: "lb-list", role: "list", children: e.filteredItems.map((f) => /* @__PURE__ */ t("div", { class: "lb-row", role: "listitem", children: [
        /* @__PURE__ */ t("div", { class: "lb-row-main", children: /* @__PURE__ */ t("span", { class: "lb-row-key", children: f.key }) }),
        /* @__PURE__ */ t("div", { class: "lb-row-actions", children: [
          /* @__PURE__ */ t("span", { class: "lb-badge", children: Rt(f.suspectedCategory) }),
          /* @__PURE__ */ t("span", { class: "lb-badge lb-num", "data-tone": "accent", children: [
            "约 ",
            ae(f.approxTextBytes)
          ] })
        ] })
      ] }, f.key)) })
    ] })
  ] });
}
const le = [
  { id: "fluidity", full: "流畅减绘", short: "减绘" },
  { id: "context", full: "藏楼整理", short: "藏楼" },
  { id: "typography", full: "安心字体", short: "字体" },
  { id: "cleaner", full: "存储体检", short: "体检" }
];
function Fe(n) {
  if (!n || !n.isConnected || n.hasAttribute("disabled")) return !1;
  const e = n.ownerDocument.defaultView?.getComputedStyle(n);
  return !(e && (e.display === "none" || e.visibility === "hidden"));
}
function lt(n) {
  const e = [
    "button:not([disabled])",
    "input:not([disabled])",
    "select:not([disabled])",
    "textarea:not([disabled])",
    '[tabindex]:not([tabindex="-1"])'
  ].join(",");
  return Array.from(n.querySelectorAll(e)).filter(Fe);
}
function Jt(n) {
  const { controller: e, viewport: r, onClose: i, shadowRoot: o, registerLayerHandlers: l } = n, [s, u] = V(() => e.getState()), [c, d] = V("fluidity"), [b, f] = V(null), [a, h] = V(!1), [g, k] = V(null), [w, C] = V(null), y = R(null), E = R(null), q = R({}), m = R(null), S = R(null), M = R(!1), T = R(!1), $ = R(!1), P = R(!1), D = R(null);
  W(() => (u(e.getState()), e.subscribe((p) => u(p))), [e]), W(() => {
    E.current?.focus(), e.mode === "normal" && e.actions.kind === "business" && e.actions.refreshContextSnapshot();
  }, [e]), W(() => {
    const p = o.host.ownerDocument.defaultView;
    if (!p) return;
    const I = () => {
      $.current = !1, P.current = !1;
    }, H = (Y) => {
      (Y.key === " " || Y.key === "Enter") && ($.current = !1, queueMicrotask(() => {
        $.current || (P.current = !1);
      }));
    };
    return p.addEventListener("blur", I), p.addEventListener("keyup", H, !0), () => {
      p.removeEventListener("blur", I), p.removeEventListener("keyup", H, !0);
    };
  }, [o]);
  const z = s.mode === "normal" && e.actions.kind === "business" ? e.actions : null, U = s.mode === "normal" && we(s.context.preview) ? s.context.preview.previewRevision : null, v = s.mode === "normal" && (s.context.submission.status === "prechecking" || s.context.submission.status === "in_flight");
  D.current !== U && (D.current !== null && U !== null && $.current && (P.current = !0), D.current = U), W(() => {
    w !== null && (U !== w || !v) && C(null);
  }, [U, w, v]);
  const _ = s.mode === "normal" && we(s.context.preview) && U !== w, B = b !== null || _;
  gt(() => {
    const p = y.current;
    p && (p.inert = B);
  }, [B]);
  const F = (p) => {
    if (Fe(p) && o.contains(p)) {
      p.focus();
      return;
    }
    if (Fe(E.current)) {
      E.current.focus();
      return;
    }
    y.current?.focus();
  };
  W(() => {
    const p = b !== null;
    if (M.current && !p) {
      const I = m.current;
      m.current = null, F(I);
    }
    M.current = p;
  }, [b]), W(() => {
    if (!T.current && _) {
      const p = o.activeElement;
      S.current = p instanceof HTMLElement ? p : null;
    } else if (T.current && !_) {
      const p = S.current;
      S.current = null, b === null && F(p);
    }
    T.current = _;
  }, [_, b, o]);
  const A = (p) => {
    const I = o.activeElement;
    m.current = I instanceof HTMLElement ? I : null, f(p);
  }, J = (p, I) => {
    z && z.confirmHide({ confirmationToken: p, previewRevision: I });
  }, Ee = (p, I) => {
    z && z.toggleBatchExcludeIndex({ previewRevision: p, originalIndex: I });
  }, te = (p) => {
    z && z.cancelHidePreview(p);
  }, x = () => {
    U !== null && C(U);
  }, G = () => {
    if (b !== null) {
      a || f(null);
      return;
    }
    if (_ && U !== null) {
      v ? x() : te(U);
      return;
    }
    i();
  };
  W(() => {
    if (!l) return;
    const p = (H) => {
      (lt(H)[0] ?? H.querySelector(".lb-dialog-title") ?? H).focus();
    }, I = () => o.querySelector('[role="alertdialog"]') ?? o.querySelector(".lb-dialog");
    l({
      focusActiveLayer: () => {
        const H = I();
        if (H) {
          p(H);
          return;
        }
        F(E.current);
      },
      enforceTopmostFocus: (H) => {
        const Y = I();
        Y && (H && (H === Y || Y.contains(H)) || p(Y));
      },
      handleExternalEscape: () => {
        G();
      }
    });
  });
  const Q = async () => {
    if (!(!b || !z || a)) {
      h(!0), k(null);
      try {
        if (b.kind === "delete_font") {
          const p = await z.deleteLocalFont(b.font.id);
          p.ok || k({ tone: "danger", text: N(p.error) });
        } else if (b.kind === "reset_prefs") {
          const p = await z.resetOwnPreferences();
          p.ok ? k({ tone: "success", text: "已恢复轻舟默认偏好（不改动宿主配置或本地字体库）。" }) : k({ tone: "danger", text: N(p.error) });
        } else b.kind === "enter_safe_mode" && await z.setPersistedSafeMode(!0);
      } finally {
        h(!1), f(null);
      }
    }
  }, ce = (p) => {
    (p.key === " " || p.key === "Enter") && ($.current = !0);
  }, de = (p) => {
    if (p.stopPropagation(), !(p.isComposing || p.keyCode === 229)) {
      if (p.key === "Escape") {
        p.preventDefault(), G();
        return;
      }
      if (p.key === "Tab" && b === null && !_ && y.current) {
        const I = lt(y.current);
        if (I.length === 0) return;
        const H = I[0], Y = I[I.length - 1], be = o.activeElement;
        p.shiftKey && (be === H || be === y.current || be === null) ? (p.preventDefault(), Y.focus()) : !p.shiftKey && be === Y && (p.preventDefault(), H.focus());
      }
    }
  }, ue = (p) => {
    p.stopPropagation(), (p.key === " " || p.key === "Enter") && ($.current = !1, queueMicrotask(() => {
      $.current || (P.current = !1);
    }));
  }, wt = (p, I) => {
    let H = -1;
    if (p.key === "ArrowRight" ? H = (I + 1) % le.length : p.key === "ArrowLeft" ? H = (I - 1 + le.length) % le.length : p.key === "Home" ? H = 0 : p.key === "End" && (H = le.length - 1), H >= 0) {
      p.preventDefault();
      const Y = le[H];
      d(Y.id), q.current[Y.id]?.focus();
    }
  }, Ke = s.mode === "normal" ? Tt(s.preferences) : null, re = b === null ? null : b.kind === "delete_font" ? {
    title: "确认删除本地字体",
    description: `即将从当前账户的本机字体库中删除「${b.font.displayName}」。若该字体正在生效，轻舟会自动撤销其页面注册并回退至跟随主题。`,
    note: "此操作仅删除轻舟自建 IndexedDB 中的该条记录，不可撤销；删除前请先自行保留本地字体源文件。",
    confirmLabel: "确认删除",
    tone: "danger"
  } : b.kind === "reset_prefs" ? {
    title: "恢复轻舟默认设置",
    description: "将重置轻舟的流畅减绘开关、安心字体开关与字号/行高偏好为默认值。",
    note: "不会修改 SillyTavern 宿主设置，也不会删除已上传的本机字体文件或聊天记录。",
    confirmLabel: "确认重置",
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
      onKeyDownCapture: ce,
      onKeyDown: de,
      onKeyUp: ue,
      onKeyPress: (p) => p.stopPropagation(),
      onClick: (p) => {
        p.target === p.currentTarget && b === null && !_ && i();
      },
      children: [
        /* @__PURE__ */ t(
          "div",
          {
            ref: y,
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
                    me.displayName
                  ] }),
                  /* @__PURE__ */ t("span", { class: "lb-ver lb-num", children: [
                    "v",
                    me.version
                  ] })
                ] }),
                /* @__PURE__ */ t("div", { class: "lb-header-actions", children: [
                  z ? /* @__PURE__ */ t(Z, { children: [
                    /* @__PURE__ */ t(
                      "button",
                      {
                        type: "button",
                        class: "lb-btn",
                        title: "切换为安全直通模式（停止所有业务功能）",
                        onClick: () => A({ kind: "enter_safe_mode" }),
                        children: r.narrow ? "直通" : "安全直通"
                      }
                    ),
                    /* @__PURE__ */ t(
                      "button",
                      {
                        type: "button",
                        class: "lb-btn",
                        title: "恢复轻舟默认设置",
                        onClick: () => A({ kind: "reset_prefs" }),
                        children: r.narrow ? "默认" : "恢复默认"
                      }
                    )
                  ] }) : null,
                  /* @__PURE__ */ t(
                    "button",
                    {
                      ref: E,
                      type: "button",
                      class: "lb-btn",
                      "data-variant": "ghost",
                      "aria-label": "关闭轻舟面板",
                      onClick: i,
                      children: "✕"
                    }
                  )
                ] })
              ] }),
              s.mode === "normal" ? /* @__PURE__ */ t("nav", { class: "lb-tabs", role: "tablist", "aria-label": "轻舟功能分类", children: le.map((p, I) => /* @__PURE__ */ t(
                "button",
                {
                  ref: (H) => {
                    q.current[p.id] = H;
                  },
                  type: "button",
                  role: "tab",
                  id: `lb-tab-${p.id}`,
                  tabIndex: c === p.id ? 0 : -1,
                  "aria-selected": c === p.id,
                  "aria-controls": `lb-panel-${p.id}`,
                  class: "lb-tab",
                  onClick: () => d(p.id),
                  onKeyDown: (H) => wt(H, I),
                  children: r.narrow ? p.short : p.full
                },
                p.id
              )) }) : null,
              /* @__PURE__ */ t("main", { class: "lb-body", children: [
                Ke ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "warn", role: "status", children: [
                  /* @__PURE__ */ t("span", { class: "lb-banner-title", children: "配置状态提示" }),
                  /* @__PURE__ */ t("span", { children: Ke })
                ] }) : null,
                g ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": g.tone, role: "status", children: g.text }) : null,
                s.mode !== "normal" ? /* @__PURE__ */ t(Gt, { state: s, actions: e.actions }) : z ? /* @__PURE__ */ t(
                  "div",
                  {
                    class: "lb-tabpanel",
                    role: "tabpanel",
                    id: `lb-panel-${c}`,
                    "aria-labelledby": `lb-tab-${c}`,
                    children: c === "fluidity" ? /* @__PURE__ */ t(Wt, { state: s.fluidity, actions: z }) : c === "context" ? /* @__PURE__ */ t(
                      Qt,
                      {
                        state: s.context,
                        actions: z,
                        onRecoverLostFocus: () => {
                          const p = o.host.ownerDocument, I = p.activeElement, H = o.activeElement;
                          (!I || I === p.body || I === p.documentElement || I === o.host && (!H || !H.isConnected)) && !B && F(E.current);
                        }
                      }
                    ) : c === "typography" ? /* @__PURE__ */ t(
                      Yt,
                      {
                        state: s.typography,
                        actions: z,
                        onRequestDeleteFont: (p) => A({ kind: "delete_font", font: p })
                      }
                    ) : /* @__PURE__ */ t(Zt, { state: s.cleaner, actions: z })
                  }
                ) : null
              ] }),
              /* @__PURE__ */ t("footer", { class: "lb-footer", children: [
                /* @__PURE__ */ t("span", { children: "独立轻量优化 · 零宿主文件改写 · 零请求拦截" }),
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
        s.mode === "normal" && _ && U !== null ? /* @__PURE__ */ t(
          Vt,
          {
            preview: s.context.preview,
            submission: s.context.submission,
            isActivationBlockedByHeldKey: () => P.current,
            onToggleExclude: Ee,
            onCancel: te,
            onCloseOnly: x,
            onConfirm: J
          },
          U
        ) : null,
        re ? /* @__PURE__ */ t(
          Ut,
          {
            open: !0,
            title: re.title,
            description: re.description,
            note: re.note,
            confirmLabel: re.confirmLabel,
            tone: re.tone,
            busy: a,
            onConfirm: Q,
            onCancel: () => {
              a || f(null);
            }
          }
        ) : null
      ]
    }
  );
}
const Xt = `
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
  background: var(--lb-border);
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
  background: #ffffff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.35);
  transition: transform 150ms ease;
}

.lb-switch[aria-checked="true"] .lb-switch-thumb {
  transform: translateX(20px);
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
`, at = `${me.prefix}-modal-host`, Me = `data-${me.prefix}-owner`;
function en(n) {
  if (!n || !n.isConnected || n.hasAttribute("disabled") || typeof n.focus != "function") return !1;
  const e = n.ownerDocument.defaultView?.getComputedStyle(n);
  return !(e && (e.display === "none" || e.visibility === "hidden"));
}
function rn(n, e = window, r = document) {
  let i = !1, o = !1, l = null, s = null, u = null, c = null, d = null, b = null;
  const f = (m) => {
    if (!l) return;
    const S = Ht($t(e, r));
    for (const [M, T] of Object.entries(S))
      l.style.setProperty(M, T);
    l.style.setProperty("--lb-vw", `${m.width}px`), l.style.setProperty("--lb-vh", `${m.height}px`), l.style.setProperty("--lb-top", `${m.offsetTop}px`), l.style.setProperty("--lb-left", `${m.offsetLeft}px`), l.style.setProperty("--lb-inv-sx", String(m.invScaleX)), l.style.setProperty("--lb-inv-sy", String(m.invScaleY)), m.reducedMotion ? l.setAttribute("data-reduced-motion", "1") : l.removeAttribute("data-reduced-motion");
  };
  let a = !1;
  const h = (m) => {
    if (!a) {
      a = !0;
      try {
        m();
      } finally {
        a = !1;
      }
    }
  }, g = (m) => {
    if (!i || !l) return;
    const S = m.target;
    S && (S === l || l.contains(S)) || h(() => b?.focusActiveLayer());
  }, k = (m) => {
    i && h(() => b?.enforceTopmostFocus(m.target));
  }, w = (m) => {
    if (!i || !l || m.isComposing || m.keyCode === 229 || (typeof m.composedPath == "function" ? m.composedPath() : []).includes(l) || m.target === l) return;
    const T = r.activeElement, $ = !T || T === r.body || T === r.documentElement || T === l && !s?.activeElement;
    if (m.key === "Escape" && $) {
      m.preventDefault(), m.stopImmediatePropagation(), b?.handleExternalEscape();
      return;
    }
    $ && (m.key === "Tab" || m.key === "Enter" && (m.ctrlKey || m.metaKey || m.altKey)) && (m.preventDefault(), m.stopImmediatePropagation(), h(() => b?.focusActiveLayer()));
  }, C = (m) => {
    !u || !s || !i || (f(m), We(
      dt(Jt, {
        controller: n,
        viewport: m,
        shadowRoot: s,
        onClose: E,
        registerLayerHandlers: (S) => {
          b = S;
        }
      }),
      u
    ));
  }, y = (m) => {
    if (o || i) return;
    const S = r.getElementById(at);
    if (S && S.getAttribute(Me) !== "1")
      return;
    if (S && S.remove(), m !== void 0)
      d = m;
    else {
      let v = r.activeElement;
      for (; v && v.shadowRoot?.activeElement; )
        v = v.shadowRoot.activeElement;
      d = v && typeof v.focus == "function" ? v : null;
    }
    const M = r.createElement("div");
    M.id = at, M.setAttribute(Me, "1");
    const T = M.attachShadow({ mode: "open" }), $ = r.createElement("style");
    $.textContent = Xt;
    const P = r.createElement("div");
    P.className = "lb-vp-probe", P.setAttribute("aria-hidden", "true");
    const D = r.createElement("div");
    D.className = "lb-mount-root", T.appendChild($), T.appendChild(P), T.appendChild(D);
    const z = r.body ?? r.documentElement;
    if (!z) return;
    z.appendChild(M), l = M, s = T, u = D, i = !0, r.addEventListener("focusin", g, !0), T.addEventListener("focusin", k, !0), e.addEventListener("keydown", w, !0);
    const U = Pt(e, r, P);
    C(U), c = Mt((v) => C(v), e, r, P);
  }, E = () => {
    if (!i) return;
    i = !1, r.removeEventListener("focusin", g, !0), s?.removeEventListener("focusin", k, !0), e.removeEventListener("keydown", w, !0), c && (c(), c = null), u && We(null, u), l && l.getAttribute(Me) === "1" && l.isConnected && l.remove(), l = null, s = null, u = null, b = null;
    const m = d;
    d = null;
    const S = typeof m == "function" ? m() : m;
    en(S) && S.focus();
  };
  return {
    open: y,
    close: E,
    isOpen: () => i,
    destroy: () => {
      o || (E(), o = !0);
    }
  };
}
export {
  rn as createShadowPanelHost
};
