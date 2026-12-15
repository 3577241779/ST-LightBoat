import { a as Oe } from "./roots-sY3G9w5n.js";
import { a as Y, L as et } from "./contract-Chm80AUm.js";
import { f as K, a as En, b as Mn, c as Pn, d as Rn, e as Ln, g as dt, h as Bn, i as An, j as rn, k as Bt, l as At, m as an, n as $t, o as $n, p as ke, q as xe, r as It, s as In, t as Hn, u as Dn, v as Nn } from "./copy-CHAe59Fl.js";
var st, J, sn, Se, Ht, on, cn, ut, Je, qe, dn, St, vt, yt, tt = {}, nt = [], Fn = /acit|ex(?:s|g|n|p|$)|rph|grid|ows|mnc|ntw|ine[ch]|zoo|^ord|itera/i, it = Array.isArray;
function we(n, t) {
  for (var l in t) n[l] = t[l];
  return n;
}
function Tt(n) {
  n && n.parentNode && n.parentNode.removeChild(n);
}
function un(n, t, l) {
  var a, s, r, i = {};
  for (r in t) r == "key" ? a = t[r] : r == "ref" ? s = t[r] : i[r] = t[r];
  if (arguments.length > 2 && (i.children = arguments.length > 3 ? st.call(arguments, 2) : l), typeof n == "function" && n.defaultProps != null) for (r in n.defaultProps) i[r] === void 0 && (i[r] = n.defaultProps[r]);
  return Ye(n, i, a, s, null);
}
function Ye(n, t, l, a, s) {
  var r = { type: n, props: t, key: l, ref: a, __k: null, __: null, __b: 0, __e: null, __c: null, constructor: void 0, __v: s ?? ++sn, __i: -1, __u: 0 };
  return s == null && J.vnode != null && J.vnode(r), r;
}
function le(n) {
  return n.children;
}
function Xe(n, t) {
  this.props = n, this.context = t;
}
function Be(n, t) {
  if (t == null) return n.__ ? Be(n.__, n.__i + 1) : null;
  for (var l; t < n.__k.length; t++) if ((l = n.__k[t]) != null && l.__e != null) return l.__e;
  return typeof n.type == "function" ? Be(n) : null;
}
function On(n) {
  if (n.__P && n.__d) {
    var t = n.__v, l = t.__e, a = [], s = [], r = we({}, t);
    r.__v = t.__v + 1, J.vnode && J.vnode(r), Et(n.__P, r, t, n.__n, n.__P.namespaceURI, 32 & t.__u ? [l] : null, a, l ?? Be(t), !!(32 & t.__u), s), r.__v = t.__v, r.__.__k[r.__i] = r, mn(a, r, s), t.__e = t.__ = null, r.__e != l && bn(r);
  }
}
function bn(n) {
  if ((n = n.__) != null && n.__c != null) return n.__e = n.__c.base = null, n.__k.some(function(t) {
    if (t != null && t.__e != null) return n.__e = n.__c.base = t.__e;
  }), bn(n);
}
function Dt(n) {
  (!n.__d && (n.__d = !0) && Se.push(n) && !lt.__r++ || Ht != J.debounceRendering) && ((Ht = J.debounceRendering) || on)(lt);
}
function lt() {
  try {
    for (var n, t = 1; Se.length; ) Se.length > t && Se.sort(cn), n = Se.shift(), t = Se.length, On(n);
  } finally {
    Se.length = lt.__r = 0;
  }
}
function pn(n, t, l, a, s, r, i, p, d, u, c) {
  var b, o, f, g, C, y, R = a && a.__k || nt, _ = t.length;
  for (d = Kn(l, t, R, d, _), b = 0; b < _; b++) (f = l.__k[b]) != null && (o = f.__i != -1 && R[f.__i] || tt, f.__i = b, y = Et(n, f, o, s, r, i, p, d, u, c), g = f.__e, f.ref && o.ref != f.ref && (o.ref && Mt(o.ref, null, f), c.push(f.ref, f.__c || g, f)), C == null && g != null && (C = g), 4 & f.__u ? (d = hn(f, d, n), o.__e && (o.__e = null)) : typeof f.type == "function" && y !== void 0 ? d = y : g && (d = g.nextSibling), f.__u &= -7);
  return l.__e = C, d;
}
function Kn(n, t, l, a, s) {
  var r, i, p, d, u, c = l.length, b = c, o = 0;
  for (n.__k = new Array(s), r = 0; r < s; r++) (i = t[r]) != null && typeof i != "boolean" && typeof i != "function" ? (typeof i == "string" || typeof i == "number" || typeof i == "bigint" || i.constructor == String ? i = n.__k[r] = Ye(null, i, null, null, null) : it(i) ? i = n.__k[r] = Ye(le, { children: i }, null, null, null) : i.constructor === void 0 && i.__b > 0 ? i = n.__k[r] = Ye(i.type, i.props, i.key, i.ref ? i.ref : null, i.__v) : n.__k[r] = i, d = r + o, i.__ = n, i.__b = n.__b + 1, p = null, (u = i.__i = zn(i, l, d, b)) != -1 && (b--, (p = l[u]) && (p.__u |= 2)), p == null || p.__v == null ? (u == -1 && (s > c ? o-- : s < c && o++), typeof i.type != "function" && (i.__u |= 4)) : u != d && (u == d - 1 ? o-- : u == d + 1 ? o++ : (u > d ? o-- : o++, i.__u |= 4))) : n.__k[r] = null;
  if (b) for (r = 0; r < c; r++) (p = l[r]) != null && (2 & p.__u) == 0 && (p.__e == a && (a = Be(p)), vn(p, p));
  return a;
}
function hn(n, t, l) {
  var a, s;
  if (typeof n.type == "function") {
    for (a = n.__k, s = 0; a && s < a.length; s++) a[s] && (a[s].__ = n, t = hn(a[s], t, l));
    return t;
  }
  n.__e != t && (t && n.type && !t.parentNode && (t = Be(n)), t = l.insertBefore(n.__e, t || null));
  do
    t = t && t.nextSibling;
  while (t != null && t.nodeType == 8);
  return t;
}
function zn(n, t, l, a) {
  var s, r, i, p = n.key, d = n.type, u = t[l], c = u != null && (2 & u.__u) == 0;
  if (u === null && p == null || c && p == u.key && d == u.type) return l;
  if (a > (c ? 1 : 0)) {
    for (s = l - 1, r = l + 1; s >= 0 || r < t.length; ) if ((u = t[i = s >= 0 ? s-- : r++]) != null && (2 & u.__u) == 0 && p == u.key && d == u.type) return i;
  }
  return -1;
}
function Nt(n, t, l) {
  t[0] == "-" ? n.setProperty(t, l ?? "") : n[t] = l == null ? "" : typeof l != "number" || Fn.test(t) ? l : l + "px";
}
function Ge(n, t, l, a, s) {
  var r, i;
  e: if (t == "style") if (typeof l == "string") n.style.cssText = l;
  else {
    if (typeof a == "string" && (n.style.cssText = a = ""), a) for (t in a) l && t in l || Nt(n.style, t, "");
    if (l) for (t in l) a && l[t] == a[t] || Nt(n.style, t, l[t]);
  }
  else if (t[0] == "o" && t[1] == "n") r = t != (t = t.replace(dn, "$1")), i = t.toLowerCase(), t = i in n || t == "onFocusOut" || t == "onFocusIn" ? i.slice(2) : t.slice(2), n.l || (n.l = {}), n.l[t + r] = l, l ? a ? l[qe] = a[qe] : (l[qe] = St, n.addEventListener(t, r ? yt : vt, r)) : n.removeEventListener(t, r ? yt : vt, r);
  else {
    if (s == "http://www.w3.org/2000/svg") t = t.replace(/xlink(H|:h)/, "h").replace(/sName$/, "s");
    else if (t != "width" && t != "height" && t != "href" && t != "list" && t != "form" && t != "tabIndex" && t != "download" && t != "rowSpan" && t != "colSpan" && t != "role" && t != "popover" && t in n) try {
      n[t] = l ?? "";
      break e;
    } catch {
    }
    typeof l == "function" || (l == null || l === !1 && t[4] != "-" ? n.removeAttribute(t) : n.setAttribute(t, t == "popover" && l == 1 ? "" : l));
  }
}
function Ft(n) {
  return function(t) {
    if (this.l) {
      var l = this.l[t.type + n];
      if (t[Je] == null) t[Je] = St++;
      else if (t[Je] < l[qe]) return;
      return l(J.event ? J.event(t) : t);
    }
  };
}
function Et(n, t, l, a, s, r, i, p, d, u) {
  var c, b, o, f, g, C, y, R, _, L, M, A, $, S, x, H, I = t.type;
  if (t.constructor !== void 0) return null;
  128 & l.__u && (d = !!(32 & l.__u), r = [p = t.__e = l.__e]), (c = J.__b) && c(t);
  e: if (typeof I == "function") {
    b = i.length;
    try {
      if (_ = t.props, L = I.prototype && I.prototype.render, M = (c = I.contextType) && a[c.__c], A = c ? M ? M.props.value : c.__ : a, l.__c ? R = (o = t.__c = l.__c).__ = o.__E : (L ? t.__c = o = new I(_, A) : (t.__c = o = new Xe(_, A), o.constructor = I, o.render = Un), M && M.sub(o), o.state || (o.state = {}), o.__n = a, f = o.__d = !0, o.__h = [], o._sb = []), L && o.__s == null && (o.__s = o.state), L && I.getDerivedStateFromProps != null && (o.__s == o.state && (o.__s = we({}, o.__s)), we(o.__s, I.getDerivedStateFromProps(_, o.__s))), g = o.props, C = o.state, o.__v = t, f) L && I.getDerivedStateFromProps == null && o.componentWillMount != null && o.componentWillMount(), L && o.componentDidMount != null && o.__h.push(o.componentDidMount);
      else {
        if (L && I.getDerivedStateFromProps == null && _ !== g && o.componentWillReceiveProps != null && o.componentWillReceiveProps(_, A), t.__v == l.__v || !o.__e && o.shouldComponentUpdate != null && o.shouldComponentUpdate(_, o.__s, A) === !1) {
          t.__v != l.__v && (o.props = _, o.state = o.__s, o.__d = !1), t.__e = l.__e, t.__k = l.__k, t.__k.some(function(F) {
            F && (F.__ = t);
          }), nt.push.apply(o.__h, o._sb), o._sb = [], o.__h.length && i.push(o), p = Be(l);
          break e;
        }
        o.componentWillUpdate != null && o.componentWillUpdate(_, o.__s, A), L && o.componentDidUpdate != null && o.__h.push(function() {
          o.componentDidUpdate(g, C, y);
        });
      }
      if (o.context = A, o.props = _, o.__P = n, o.__e = !1, $ = J.__r, S = 0, L) o.state = o.__s, o.__d = !1, $ && $(t), c = o.render(o.props, o.state, o.context), nt.push.apply(o.__h, o._sb), o._sb = [];
      else do
        o.__d = !1, $ && $(t), c = o.render(o.props, o.state, o.context), o.state = o.__s;
      while (o.__d && ++S < 25);
      o.state = o.__s, o.getChildContext != null && (a = we(we({}, a), o.getChildContext())), L && !f && o.getSnapshotBeforeUpdate != null && (y = o.getSnapshotBeforeUpdate(g, C)), x = c != null && c.type === le && c.key == null ? gn(c.props.children) : c, p = pn(n, it(x) ? x : [x], t, l, a, s, r, i, p, d, u), o.base = t.__e, t.__u &= -161, o.__h.length && i.push(o), R && (o.__E = o.__ = null);
    } catch (F) {
      if (i.length = b, t.__v = null, d || r != null) {
        if (F.then) {
          for (t.__u |= d ? 160 : 128; p && p.nodeType == 8 && p.nextSibling; ) p = p.nextSibling;
          r != null && (r[r.indexOf(p)] = null), t.__e = p;
        } else if (r != null) for (H = r.length; H--; ) Tt(r[H]);
      } else t.__e = l.__e;
      t.__k == null && (t.__k = l.__k || []), F.then || fn(t), J.__e(F, t, l);
    }
  } else r == null && t.__v == l.__v ? (t.__k = l.__k, t.__e = l.__e) : p = t.__e = qn(l.__e, t, l, a, s, r, i, d, u);
  return (c = J.diffed) && c(t), 128 & t.__u ? void 0 : p;
}
function fn(n) {
  n && (n.__c && (n.__c.__e = !0), n.__k && n.__k.some(fn));
}
function mn(n, t, l) {
  for (var a = 0; a < l.length; a++) Mt(l[a], l[++a], l[++a]);
  J.__c && J.__c(t, n), n.some(function(s) {
    try {
      n = s.__h, s.__h = [], n.some(function(r) {
        r.call(s);
      });
    } catch (r) {
      J.__e(r, s.__v);
    }
  });
}
function gn(n) {
  return typeof n != "object" || n == null || n.__b > 0 ? n : it(n) ? n.map(gn) : n.constructor !== void 0 ? null : we({}, n);
}
function qn(n, t, l, a, s, r, i, p, d) {
  var u, c, b, o, f, g, C, y = l.props || tt, R = t.props, _ = t.type;
  if (_ == "svg" ? s = "http://www.w3.org/2000/svg" : _ == "math" ? s = "http://www.w3.org/1998/Math/MathML" : s || (s = "http://www.w3.org/1999/xhtml"), r != null) {
    for (u = 0; u < r.length; u++) if ((f = r[u]) && "setAttribute" in f == !!_ && (_ ? f.localName == _ : f.nodeType == 3)) {
      n = f, r[u] = null;
      break;
    }
  }
  if (n == null) {
    if (_ == null) return document.createTextNode(R);
    n = document.createElementNS(s, _, R.is && R), p && (J.__m && J.__m(t, r), p = !1), r = null;
  }
  if (_ == null) y === R || p && n.data == R || (n.data = R);
  else {
    if (r = _ == "textarea" && R.defaultValue != null ? null : r && st.call(n.childNodes), !p && r != null) for (y = {}, u = 0; u < n.attributes.length; u++) y[(f = n.attributes[u]).name] = f.value;
    for (u in y) f = y[u], u == "dangerouslySetInnerHTML" ? b = f : u == "children" || u in R || u == "value" && "defaultValue" in R || u == "checked" && "defaultChecked" in R || Ge(n, u, null, f, s);
    for (u in R) f = R[u], u == "children" ? o = f : u == "dangerouslySetInnerHTML" ? c = f : u == "value" ? g = f : u == "checked" ? C = f : p && typeof f != "function" || y[u] === f || Ge(n, u, f, y[u], s);
    if (c) p || b && (c.__html == b.__html || c.__html == n.innerHTML) || (n.innerHTML = c.__html), t.__k = [];
    else if (b && (n.innerHTML = ""), pn(t.type == "template" ? n.content : n, it(o) ? o : [o], t, l, a, _ == "foreignObject" ? "http://www.w3.org/1999/xhtml" : s, r, i, r ? r[0] : l.__k && Be(l, 0), p, d), r != null) for (u = r.length; u--; ) Tt(r[u]);
    p && _ != "textarea" || (u = "value", _ == "progress" && g == null ? n.removeAttribute("value") : g != null && (g !== n[u] || _ == "progress" && !g || _ == "option" && g != y[u]) && Ge(n, u, g, y[u], s), u = "checked", C != null && C != n[u] && Ge(n, u, C, y[u], s));
  }
  return n;
}
function Mt(n, t, l) {
  try {
    if (typeof n == "function") {
      var a = typeof n.__u == "function";
      a && n.__u(), a && t == null || (n.__u = n(t));
    } else n.current = t;
  } catch (s) {
    J.__e(s, l);
  }
}
function vn(n, t, l) {
  var a, s;
  if (J.unmount && J.unmount(n), (a = n.ref) && (a.current && a.current != n.__e || Mt(a, null, t)), (a = n.__c) != null) {
    if (a.componentWillUnmount) try {
      a.componentWillUnmount();
    } catch (r) {
      J.__e(r, t);
    }
    a.base = a.__P = a.__n = null;
  }
  if (a = n.__k) for (s = 0; s < a.length; s++) a[s] && vn(a[s], t, l || typeof n.type != "function");
  l || Tt(n.__e), n.__c = n.__ = n.__e = void 0;
}
function Un(n, t, l) {
  return this.constructor(n, l);
}
function Ot(n, t, l) {
  var a, s, r, i;
  t == document && (t = document.documentElement), J.__ && J.__(n, t), s = (a = !1) ? null : t.__k, r = [], i = [], Et(t, n = t.__k = un(le, null, [n]), s || tt, tt, t.namespaceURI, s ? null : t.firstChild ? st.call(t.childNodes) : null, r, s ? s.__e : t.firstChild, a, i), mn(r, n, i), n.props.children = null;
}
st = nt.slice, J = { __e: function(n, t, l, a) {
  for (var s, r, i; t = t.__; ) if ((s = t.__c) && !s.__) try {
    if ((r = s.constructor) && r.getDerivedStateFromError != null && (s.setState(r.getDerivedStateFromError(n)), i = s.__d), s.componentDidCatch != null && (s.componentDidCatch(n, a || {}), i = s.__d), i) return s.__E = s;
  } catch (p) {
    n = p;
  }
  throw n;
} }, sn = 0, Xe.prototype.setState = function(n, t) {
  var l;
  l = this.__s != null && this.__s != this.state ? this.__s : this.__s = we({}, this.state), typeof n == "function" && (n = n(we({}, l), this.props)), n && we(l, n), n != null && this.__v && (t && this._sb.push(t), Dt(this));
}, Xe.prototype.forceUpdate = function(n) {
  this.__v && (this.__e = !0, n && this.__h.push(n), Dt(this));
}, Xe.prototype.render = le, Se = [], on = typeof Promise == "function" ? Promise.prototype.then.bind(Promise.resolve()) : setTimeout, cn = function(n, t) {
  return n.__v.__b - t.__v.__b;
}, lt.__r = 0, ut = Math.random().toString(8), Je = "__d" + ut, qe = "__a" + ut, dn = /(PointerCapture)$|Capture$/i, St = 0, vt = Ft(!1), yt = Ft(!0);
var Vn = 0;
function e(n, t, l, a, s, r) {
  t || (t = {});
  var i, p, d = t;
  if ("ref" in d) for (p in d = {}, t) p == "ref" ? i = t[p] : d[p] = t[p];
  var u = { type: n, props: d, key: l, ref: i, __k: null, __: null, __b: 0, __e: null, __c: null, constructor: void 0, __v: --Vn, __i: -1, __u: 0, __source: s, __self: r };
  if (typeof n == "function" && (i = n.defaultProps)) for (p in i) d[p] === void 0 && (d[p] = i[p]);
  return J.vnode && J.vnode(u), u;
}
var Ke, re, bt, Kt, Ue = 0, yn = [], se = J, zt = se.__b, qt = se.__r, Ut = se.diffed, Vt = se.__c, jt = se.unmount, Gt = se.__;
function ot(n, t) {
  se.__h && se.__h(re, n, Ue || t), Ue = 0;
  var l = re.__H || (re.__H = { __: [], __h: [] });
  return n >= l.__.length && l.__.push({}), l.__[n];
}
function N(n) {
  return Ue = 1, jn(_n, n);
}
function jn(n, t, l) {
  var a = ot(Ke++, 2);
  if (a.t = n, !a.__c && (a.__ = [_n(void 0, t), function(p) {
    var d = a.__N ? a.__N[0] : a.__[0], u = a.t(d, p);
    d !== u && (a.__N = [u, a.__[1]], a.__c.setState({}));
  }], a.__c = re, !re.__f)) {
    var s = function(p, d, u) {
      if (!a.__c.__H) return !0;
      var c = !1, b = a.__c.props !== p;
      if (a.__c.__H.__.some(function(f) {
        if (f.__N) {
          c = !0;
          var g = f.__[0];
          f.__ = f.__N, f.__N = void 0, g !== f.__[0] && (b = !0);
        }
      }), r) {
        var o = r.call(this, p, d, u);
        return c ? o || b : o;
      }
      return !c || b;
    };
    re.__f = !0;
    var r = re.shouldComponentUpdate, i = re.componentWillUpdate;
    re.componentWillUpdate = function(p, d, u) {
      if (this.__e) {
        var c = r;
        r = void 0, s(p, d, u), r = c;
      }
      i && i.call(this, p, d, u);
    }, re.shouldComponentUpdate = s;
  }
  return a.__N || a.__;
}
function Q(n, t) {
  var l = ot(Ke++, 3);
  !se.__s && Rt(l.__H, t) && (l.__ = n, l.u = t, re.__H.__h.push(l));
}
function xn(n, t) {
  var l = ot(Ke++, 4);
  !se.__s && Rt(l.__H, t) && (l.__ = n, l.u = t, re.__h.push(l));
}
function P(n) {
  return Ue = 5, Pt(function() {
    return { current: n };
  }, []);
}
function Pt(n, t) {
  var l = ot(Ke++, 7);
  return Rt(l.__H, t) && (l.__ = n(), l.__H = t, l.__h = n), l.__;
}
function xt(n, t) {
  return Ue = 8, Pt(function() {
    return n;
  }, t);
}
function Gn() {
  for (var n; n = yn.shift(); ) {
    var t = n.__H;
    if (n.__P && t) try {
      t.__h.some(Ze), t.__h.some(_t), t.__h = [];
    } catch (l) {
      t.__h = [], se.__e(l, n.__v);
    }
  }
}
se.__b = function(n) {
  re = null, zt && zt(n);
}, se.__ = function(n, t) {
  n && t.__k && t.__k.__m && (n.__m = t.__k.__m), Gt && Gt(n, t);
}, se.__r = function(n) {
  qt && qt(n), Ke = 0;
  var t = (re = n.__c).__H;
  t && (bt === re ? (t.__h = [], re.__h = [], t.__.some(function(l) {
    l.__N && (l.__ = l.__N), l.u = l.__N = void 0;
  })) : (t.__h.some(Ze), t.__h.some(_t), t.__h = [], Ke = 0)), bt = re;
}, se.diffed = function(n) {
  Ut && Ut(n);
  var t = n.__c;
  t && t.__H && (t.__H.__h.length && (yn.push(t) !== 1 && Kt === se.requestAnimationFrame || ((Kt = se.requestAnimationFrame) || Wn)(Gn)), t.__H.__.some(function(l) {
    l.u && (l.__H = l.u, l.u = void 0);
  })), bt = re = null;
}, se.__c = function(n, t) {
  t.some(function(l) {
    try {
      l.__h.some(Ze), l.__h = l.__h.filter(function(a) {
        return !a.__ || _t(a);
      });
    } catch (a) {
      t.some(function(s) {
        s.__h && (s.__h = []);
      }), t = [], se.__e(a, l.__v);
    }
  }), Vt && Vt(n, t);
}, se.unmount = function(n) {
  jt && jt(n);
  var t, l = n.__c;
  l && l.__H && (l.__H.__.some(function(a) {
    try {
      Ze(a);
    } catch (s) {
      t = s;
    }
  }), l.__H = void 0, t && se.__e(t, l.__v));
};
var Wt = typeof requestAnimationFrame == "function";
function Wn(n) {
  var t, l = function() {
    clearTimeout(a), Wt && cancelAnimationFrame(t), setTimeout(n);
  }, a = setTimeout(l, 35);
  Wt && (t = requestAnimationFrame(l));
}
function Ze(n) {
  var t = re, l = n.__c;
  typeof l == "function" && (n.__c = void 0, l()), re = t;
}
function _t(n) {
  var t = re;
  n.__c = n.__(), re = t;
}
function Rt(n, t) {
  return !n || n.length !== t.length || t.some(function(l, a) {
    return l !== n[a];
  });
}
function _n(n, t) {
  return typeof t == "function" ? t(n) : t;
}
function Qn(n) {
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
function Jn(n) {
  const { preview: t, busy: l, onCancel: a, onConfirm: s } = n, r = P(null), i = P(null), p = P(!1), d = Qn(t.kind);
  Q(() => {
    p.current = !1, i.current?.focus();
  }, [t.token]);
  const u = (f) => {
    l || p.current || (p.current = !0, s(t.token, f));
  }, c = (f) => {
    if (f.key === "Escape") {
      f.preventDefault(), f.stopPropagation(), l || a(t.token);
      return;
    }
    if (f.key === "Tab" && r.current) {
      const g = Array.from(
        r.current.querySelectorAll(
          'button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      );
      if (g.length === 0) return;
      const C = g[0], y = g[g.length - 1], R = r.current.getRootNode().activeElement;
      f.shiftKey && (R === C || R === r.current) ? (f.preventDefault(), y.focus()) : !f.shiftKey && R === y && (f.preventDefault(), C.focus());
    }
  }, b = t.names.slice(0, 30), o = t.names.length - b.length;
  return /* @__PURE__ */ e(
    "div",
    {
      class: "lb-dialog-backdrop",
      role: "presentation",
      onClick: (f) => {
        f.target === f.currentTarget && !l && a(t.token);
      },
      children: /* @__PURE__ */ e(
        "div",
        {
          ref: r,
          class: "lb-dialog",
          role: "alertdialog",
          "aria-modal": "true",
          "aria-labelledby": "lb-cleanup-confirm-title",
          onKeyDown: c,
          children: [
            /* @__PURE__ */ e("div", { class: "lb-dialog-head", children: [
              /* @__PURE__ */ e("div", { children: [
                /* @__PURE__ */ e("h2", { id: "lb-cleanup-confirm-title", class: "lb-dialog-title", tabIndex: -1, children: d.title }),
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
                  onClick: () => a(t.token),
                  children: "✕"
                }
              )
            ] }),
            /* @__PURE__ */ e("div", { class: "lb-dialog-body", children: [
              /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": d.tone, children: [
                /* @__PURE__ */ e("span", { class: "lb-banner-title", children: "操作范围与风险说明" }),
                /* @__PURE__ */ e("span", { children: d.risk })
              ] }),
              t.kind === "restore" && t.conflict ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "warn", role: "status", children: [
                /* @__PURE__ */ e("span", { class: "lb-banner-title", children: "检测到同名键值冲突" }),
                /* @__PURE__ */ e("span", { children: "当前 LocalStorage 中已存在该键。选择「覆盖恢复」会先将现有值备份入 SafeVault 再写入；选择「跳过冲突」则保留现有值不动。" })
              ] }) : null,
              b.length > 0 ? /* @__PURE__ */ e("div", { class: "lb-list", role: "list", "aria-label": "本次受影响名称清单", children: [
                b.map((f, g) => /* @__PURE__ */ e("div", { class: "lb-row", role: "listitem", children: /* @__PURE__ */ e("span", { class: "lb-row-key", children: f }) }, `${f}:${g}`)),
                o > 0 ? /* @__PURE__ */ e("div", { class: "lb-hint lb-num", children: [
                  "……以及其余 ",
                  o,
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
                  ref: i,
                  type: "button",
                  class: "lb-btn",
                  disabled: l,
                  onClick: () => a(t.token),
                  children: "取消"
                }
              ),
              t.kind === "restore" && t.conflict ? /* @__PURE__ */ e(le, { children: [
                /* @__PURE__ */ e(
                  "button",
                  {
                    type: "button",
                    class: "lb-btn",
                    disabled: l,
                    onClick: () => u("skip"),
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
                    onClick: () => u("overwrite"),
                    children: l ? "处理中…" : "覆盖恢复（先备份现值）"
                  }
                )
              ] }) : /* @__PURE__ */ e(
                "button",
                {
                  type: "button",
                  class: "lb-btn",
                  "data-variant": d.tone === "danger" ? "danger" : "primary",
                  disabled: l,
                  onClick: () => u(void 0),
                  children: l ? "处理中…" : d.primaryLabel
                }
              )
            ] })
          ]
        }
      )
    }
  );
}
function Yn(n) {
  const { commands: t, onClose: l } = n, [a, s] = N(""), [r, i] = N(0), p = P(null);
  Q(() => {
    p.current?.focus();
  }, []);
  const d = Pt(() => {
    const b = a.trim().toLowerCase();
    return b ? t.filter(
      (o) => o.title.toLowerCase().includes(b) || o.group.toLowerCase().includes(b) || o.hint.toLowerCase().includes(b) || o.keywords.toLowerCase().includes(b)
    ) : t;
  }, [t, a]);
  Q(() => {
    i(0);
  }, [a]);
  const u = (b) => {
    b && (l(), b.run());
  };
  return /* @__PURE__ */ e(
    "div",
    {
      class: "lb-dialog-backdrop",
      role: "presentation",
      onClick: (b) => {
        b.target === b.currentTarget && l();
      },
      children: /* @__PURE__ */ e(
        "div",
        {
          class: "lb-dialog",
          role: "dialog",
          "aria-modal": "true",
          "aria-labelledby": "lb-palette-title",
          onKeyDown: (b) => {
            if (b.stopPropagation(), !(b.isComposing || b.keyCode === 229)) {
              if (b.key === "Escape") {
                b.preventDefault(), l();
                return;
              }
              if (b.key === "ArrowDown") {
                b.preventDefault(), d.length > 0 && i((o) => (o + 1) % d.length);
                return;
              }
              if (b.key === "ArrowUp") {
                b.preventDefault(), d.length > 0 && i((o) => (o - 1 + d.length) % d.length);
                return;
              }
              b.key === "Enter" && (b.preventDefault(), u(d[r]));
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
                  ref: p,
                  id: "lb-palette-input",
                  type: "search",
                  class: "lb-input",
                  placeholder: "输入关键词筛选（如：极速 / 网文 / 藏楼 / 回收站 / 透视）",
                  value: a,
                  "aria-label": "搜索快捷命令",
                  onInput: (b) => s(b.currentTarget.value)
                }
              ),
              d.length === 0 ? /* @__PURE__ */ e("div", { class: "lb-empty", children: "未找到匹配的快捷命令。" }) : /* @__PURE__ */ e("div", { class: "lb-list", role: "listbox", "aria-label": "快捷命令列表", children: d.map((b, o) => {
                const f = o === r;
                return /* @__PURE__ */ e(
                  "button",
                  {
                    type: "button",
                    role: "option",
                    "aria-selected": f,
                    class: "lb-row",
                    style: {
                      width: "100%",
                      textAlign: "left",
                      cursor: "pointer",
                      borderColor: f ? "var(--lb-accent)" : void 0,
                      background: f ? "var(--lb-accent-soft)" : void 0
                    },
                    onMouseEnter: () => i(o),
                    onClick: () => u(b),
                    children: /* @__PURE__ */ e("div", { class: "lb-row-main", children: [
                      /* @__PURE__ */ e("div", { class: "lb-row-top", children: [
                        /* @__PURE__ */ e("span", { class: "lb-badge", "data-tone": f ? "accent" : void 0, children: b.group }),
                        /* @__PURE__ */ e("span", { class: "lb-row-name", children: b.title })
                      ] }),
                      /* @__PURE__ */ e("span", { class: "lb-hint", children: b.hint })
                    ] })
                  },
                  b.id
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
function Xn(n) {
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
function Zn(n) {
  const {
    open: t,
    title: l,
    description: a,
    note: s,
    confirmLabel: r,
    cancelLabel: i = "取消",
    tone: p = "primary",
    busy: d = !1,
    onConfirm: u,
    onCancel: c
  } = n, b = P(null), o = P(null), f = P(null);
  return Q(() => {
    if (!t) return;
    ((d ? null : f.current) ?? o.current ?? b.current)?.focus();
  }, [t, d]), t ? /* @__PURE__ */ e(
    "div",
    {
      class: "lb-dialog-backdrop",
      role: "presentation",
      onClick: (C) => {
        C.target === C.currentTarget && !d && c();
      },
      children: /* @__PURE__ */ e(
        "div",
        {
          ref: b,
          class: "lb-dialog",
          role: "alertdialog",
          "aria-modal": "true",
          "aria-labelledby": "lb-confirm-title",
          tabIndex: -1,
          onKeyDown: (C) => {
            if (C.stopPropagation(), !(C.isComposing || C.keyCode === 229)) {
              if (C.key === "Escape") {
                C.preventDefault(), d || c();
                return;
              }
              if (C.key === "Tab" && b.current) {
                const y = Xn(b.current);
                if (y.length === 0) {
                  C.preventDefault(), (o.current ?? b.current).focus();
                  return;
                }
                const R = y[0], _ = y[y.length - 1], L = b.current.getRootNode().activeElement;
                C.shiftKey && (L === R || L === b.current || L === o.current) ? (C.preventDefault(), _.focus()) : !C.shiftKey && L === _ && (C.preventDefault(), R.focus());
              }
            }
          },
          children: [
            /* @__PURE__ */ e("div", { class: "lb-dialog-head", children: [
              /* @__PURE__ */ e("div", { children: /* @__PURE__ */ e("h3", { ref: o, id: "lb-confirm-title", class: "lb-dialog-title", tabIndex: -1, children: l }) }),
              /* @__PURE__ */ e(
                "button",
                {
                  ref: f,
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
            /* @__PURE__ */ e("div", { class: "lb-dialog-body", children: [
              /* @__PURE__ */ e("p", { class: "lb-card-desc", style: { margin: 0, color: "var(--lb-text)" }, children: a }),
              s ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": p === "danger" ? "danger" : "warn", children: s }) : null
            ] }),
            /* @__PURE__ */ e("div", { class: "lb-dialog-foot", children: /* @__PURE__ */ e("div", { class: "lb-dialog-btns", children: [
              /* @__PURE__ */ e("button", { type: "button", class: "lb-btn", disabled: d, onClick: c, children: i }),
              /* @__PURE__ */ e(
                "button",
                {
                  type: "button",
                  class: "lb-btn",
                  "data-variant": p === "danger" ? "danger" : "primary",
                  disabled: d,
                  onClick: () => void u(),
                  children: d ? "处理中…" : r
                }
              )
            ] }) })
          ]
        }
      )
    }
  ) : null;
}
const pt = 25;
function rt(n) {
  return n.status === "ready_batch" || n.status === "ready_single" || n.status === "readonly_preview";
}
function el(n) {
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
function tl(n) {
  const {
    preview: t,
    submission: l,
    isActivationBlockedByHeldKey: a,
    onToggleExclude: s,
    onCancel: r,
    onCloseOnly: i,
    onConfirm: p
  } = n, d = P(null), u = P(null), c = P(null), b = P(
    null
  ), [o, f] = N(1), g = rt(t), C = g ? t.previewRevision : null;
  if (Q(() => {
    b.current = null, f(1), g && (c.current ?? u.current ?? d.current)?.focus();
  }, [g, C]), !rt(t)) return null;
  const y = l.status === "prechecking" || l.status === "in_flight", R = l.status === "locked_unknown", _ = (t.status === "ready_batch" || t.status === "ready_single") && !y && !R, L = () => {
    if (b.current = null, y) {
      i();
      return;
    }
    r(t.previewRevision);
  }, M = (T) => {
    if (T.stopPropagation(), !(T.isComposing || T.keyCode === 229)) {
      if (T.key === "Escape") {
        T.preventDefault(), L();
        return;
      }
      if (T.key === "Tab" && d.current) {
        const j = el(d.current);
        if (j.length === 0) {
          T.preventDefault(), (u.current ?? d.current).focus();
          return;
        }
        const X = j[0], ie = j[j.length - 1], U = d.current.getRootNode().activeElement;
        T.shiftKey && (U === X || U === d.current || U === u.current) ? (T.preventDefault(), ie.focus()) : !T.shiftKey && U === ie && (T.preventDefault(), X.focus());
      }
    }
  }, A = t.status === "ready_batch" ? "确认批量隐藏（最早连续段）" : t.status === "ready_single" ? `确认单楼隐藏（#${t.targetIndex}）` : t.mode === "single" ? "单楼隐藏只读预览" : "批量隐藏只读预览", $ = t.status === "ready_single" ? [t.item] : t.items, S = t.status === "ready_single" ? 1 : $.length, x = Math.max(1, Math.ceil($.length / pt)), H = Math.min(o, x), I = $.slice((H - 1) * pt, H * pt), F = `#${t.targetRange.start}–#${t.targetRange.end}`, V = t.status === "ready_batch" || t.status === "ready_single" ? `${t.sessionSummary.entityLabel} · ${t.sessionSummary.chatFile}` : "当前单聊", q = (T) => {
    if (!_ || t.status !== "ready_batch" && t.status !== "ready_single") return;
    if (a?.()) {
      b.current = null;
      return;
    }
    const j = b.current;
    b.current = null;
    const X = T.currentTarget;
    j !== null && (j.rev !== t.previewRevision || j.btn !== X) || p(t.confirmationToken, t.previewRevision);
  };
  return /* @__PURE__ */ e(
    "div",
    {
      class: "lb-dialog-backdrop",
      role: "presentation",
      onClick: (T) => {
        T.target === T.currentTarget && L();
      },
      children: /* @__PURE__ */ e(
        "div",
        {
          ref: d,
          class: "lb-dialog",
          role: "dialog",
          "aria-modal": "true",
          "aria-labelledby": "lb-hide-preview-title",
          tabIndex: -1,
          onKeyDown: M,
          children: [
            /* @__PURE__ */ e("div", { class: "lb-dialog-head", children: [
              /* @__PURE__ */ e("div", { children: [
                /* @__PURE__ */ e("h3", { ref: u, id: "lb-hide-preview-title", class: "lb-dialog-title", tabIndex: -1, children: A }),
                /* @__PURE__ */ e("p", { class: "lb-card-desc lb-num", style: { margin: "2px 0 0" }, children: [
                  "会话：",
                  V,
                  " · 冻结范围 ",
                  F,
                  " · 本次共 ",
                  S,
                  " 条"
                ] })
              ] }),
              /* @__PURE__ */ e(
                "button",
                {
                  ref: c,
                  type: "button",
                  class: "lb-btn",
                  "data-variant": "ghost",
                  "aria-label": "关闭预览弹窗",
                  onClick: L,
                  children: "✕"
                }
              )
            ] }),
            /* @__PURE__ */ e("div", { class: "lb-dialog-body", children: [
              t.status === "readonly_preview" ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "warn", children: [
                /* @__PURE__ */ e("span", { class: "lb-banner-title", children: "当前仅提供只读预览（已禁用隐藏提交）" }),
                /* @__PURE__ */ e("span", { children: K(t.error) })
              ] }) : null,
              t.status === "ready_batch" && t.stats.unshownOlderCount > 0 ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "info", children: /* @__PURE__ */ e("span", { class: "lb-num", children: [
                "较老合格消息共 ",
                t.stats.olderTotalCount,
                " 条；本次仅针对最早连续段 ",
                F,
                "（",
                S,
                " ",
                "条），其余 ",
                t.stats.unshownOlderCount,
                " 条需待后续分批处理。"
              ] }) }) : null,
              x > 1 ? /* @__PURE__ */ e("div", { class: "lb-pager", children: [
                /* @__PURE__ */ e(
                  "button",
                  {
                    type: "button",
                    class: "lb-btn",
                    disabled: H <= 1,
                    onClick: () => f((T) => Math.max(1, T - 1)),
                    children: "上一页"
                  }
                ),
                /* @__PURE__ */ e("span", { class: "lb-pager-info lb-num", children: [
                  "清单第 ",
                  H,
                  " / ",
                  x,
                  " 页（共 ",
                  S,
                  " 条，确认针对整段 ",
                  F,
                  "）"
                ] }),
                /* @__PURE__ */ e(
                  "button",
                  {
                    type: "button",
                    class: "lb-btn",
                    disabled: H >= x,
                    onClick: () => f((T) => Math.min(x, T + 1)),
                    children: "下一页"
                  }
                )
              ] }) : null,
              t.status === "ready_batch" ? /* @__PURE__ */ e("div", { class: "lb-list", role: "list", "aria-label": "本次拟隐藏消息清单", children: I.map((T) => /* @__PURE__ */ e("label", { class: "lb-check-row", children: [
                /* @__PURE__ */ e(
                  "input",
                  {
                    type: "checkbox",
                    checked: !0,
                    disabled: y,
                    "aria-label": `包含第 ${T.originalIndex} 楼，取消勾选将在本次排除`,
                    onChange: () => {
                      b.current = null, s(t.previewRevision, T.originalIndex);
                    }
                  }
                ),
                /* @__PURE__ */ e("div", { class: "lb-row-main", children: [
                  /* @__PURE__ */ e("div", { class: "lb-row-top", children: [
                    /* @__PURE__ */ e("span", { class: "lb-badge lb-num", "data-tone": "accent", children: [
                      "#",
                      T.originalIndex
                    ] }),
                    /* @__PURE__ */ e("span", { class: "lb-row-name", children: T.authorName })
                  ] }),
                  /* @__PURE__ */ e("div", { class: "lb-row-snippet", children: T.snippet || "（空文本）" })
                ] })
              ] }, T.originalIndex)) }) : /* @__PURE__ */ e("div", { class: "lb-list", role: "list", "aria-label": "预览消息清单", children: I.map((T) => /* @__PURE__ */ e("div", { class: "lb-row", children: /* @__PURE__ */ e("div", { class: "lb-row-main", children: [
                /* @__PURE__ */ e("div", { class: "lb-row-top", children: [
                  /* @__PURE__ */ e("span", { class: "lb-badge lb-num", "data-tone": "accent", children: [
                    "#",
                    T.originalIndex
                  ] }),
                  /* @__PURE__ */ e("span", { class: "lb-row-name", children: T.authorName })
                ] }),
                /* @__PURE__ */ e("div", { class: "lb-row-snippet", children: T.snippet || "（空文本）" })
              ] }) }, T.originalIndex)) })
            ] }),
            /* @__PURE__ */ e("div", { class: "lb-dialog-foot", children: [
              t.status === "ready_batch" || t.status === "ready_single" ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "warn", children: t.disclaimerText }) : null,
              R ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "danger", children: "上一次隐藏调用结果未知，本页已保守锁定隐藏提交，请核对当前聊天后刷新页面。" }) : null,
              /* @__PURE__ */ e("div", { class: "lb-dialog-btns", children: [
                /* @__PURE__ */ e("button", { type: "button", class: "lb-btn", onClick: L, children: y ? "关闭界面（不取消已派发命令）" : "取消" }),
                t.status === "ready_batch" || t.status === "ready_single" ? /* @__PURE__ */ e(
                  "button",
                  {
                    type: "button",
                    class: "lb-btn",
                    "data-variant": "primary",
                    "data-preview-rev": String(t.previewRevision),
                    disabled: !_,
                    onPointerDown: (T) => {
                      b.current = {
                        rev: t.previewRevision,
                        btn: T.currentTarget
                      };
                    },
                    onMouseDown: (T) => {
                      b.current = {
                        rev: t.previewRevision,
                        btn: T.currentTarget
                      };
                    },
                    onPointerCancel: () => {
                      b.current = null;
                    },
                    onBlur: () => {
                      b.current = null;
                    },
                    onKeyDown: (T) => {
                      if (T.key === " " || T.key === "Enter") {
                        if (T.repeat) {
                          T.preventDefault(), T.stopPropagation();
                          return;
                        }
                        b.current = {
                          rev: t.previewRevision,
                          btn: T.currentTarget
                        };
                      }
                    },
                    onClick: q,
                    children: y ? "处理中…" : `确认隐藏 (${S} 条)`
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
function nl(n) {
  const { state: t, actions: l } = n, [a, s] = N(!1), [r, i] = N(
    null
  ), p = t.mode === "persisted_safe" ? En(t.persistenceStatus) : null, d = t.mode === "url_forced_safe" ? "URL 强制安全直通已生效" : p ? p.title : t.mode === "config_safe" ? "配置只读安全保护已生效" : "轻舟实例已销毁", u = p ? p.detail : "所有轻舟业务观察器、减绘样式与本地字体注册均已停止，不会改动宿主文件或聊天内容。", c = l.kind === "url_forced_safe_only" || l.kind === "persisted_recovery" ? l.getRecoveryInstructions() : "请刷新页面后重新进入。", b = async () => {
    if (l.kind !== "persisted_recovery" || a) return;
    s(!0), i(null);
    const o = await l.exitAndReloadRequired();
    s(!1), o.ok && o.persistenceStatus === "save_requested_debounced" ? i({
      tone: "warn",
      text: "已清除本页直通标记并请求宿主防抖保存（不承诺已落盘），请手动刷新页面后核对是否已恢复正常模式。"
    }) : o.ok || i({
      tone: "danger",
      text: `清除持久直通标记失败（宿主保存被拒，仍停留在恢复视图）：${K(o.error)}`
    });
  };
  return /* @__PURE__ */ e("div", { class: "lb-card", children: [
    /* @__PURE__ */ e("div", { class: "lb-card-head", children: [
      /* @__PURE__ */ e("div", { children: [
        /* @__PURE__ */ e("h2", { class: "lb-card-title", children: [
          "🛡️ ",
          d
        ] }),
        /* @__PURE__ */ e("p", { class: "lb-card-desc", children: u })
      ] }),
      /* @__PURE__ */ e("span", { class: "lb-badge", "data-tone": p?.tone ?? "warn", children: t.mode })
    ] }),
    /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": p?.tone ?? "warn", children: [
      /* @__PURE__ */ e("span", { class: "lb-banner-title", children: "恢复指引" }),
      /* @__PURE__ */ e("span", { children: c })
    ] }),
    t.error ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "danger", children: [
      /* @__PURE__ */ e("span", { class: "lb-banner-title", children: "触发原因" }),
      /* @__PURE__ */ e("span", { children: K(t.error) })
    ] }) : null,
    l.kind === "persisted_recovery" ? /* @__PURE__ */ e("div", { class: "lb-toolbar", children: /* @__PURE__ */ e(
      "button",
      {
        type: "button",
        class: "lb-btn",
        "data-variant": "primary",
        disabled: a,
        onClick: () => void b(),
        children: a ? "正在请求退出…" : "退出安全直通（需手动重载核对）"
      }
    ) }) : null,
    r ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": r.tone, children: r.text }) : null
  ] });
}
function ll(n) {
  const { preview: t, submission: l, isActivationBlockedByHeldKey: a, onCancel: s, onConfirm: r } = n, i = P(null), p = P(null), d = P(null), u = P(!1), c = l.status === "prechecking" || l.status === "in_flight", b = l.status === "locked_unknown", o = t.status === "ready" && !c && !b;
  Q(() => {
    u.current = !1, (d.current ?? p.current)?.focus();
  }, [t.previewRevision]);
  const f = (y) => {
    if (!(!o || t.status !== "ready") && !u.current) {
      if (y.detail === 0 && a()) {
        y.preventDefault();
        return;
      }
      u.current = !0, r(t.confirmationToken, t.previewRevision);
    }
  }, g = (y) => {
    (y.key === "Enter" || y.key === " ") && (y.repeat || a()) && (y.preventDefault(), y.stopPropagation());
  };
  return /* @__PURE__ */ e(
    "div",
    {
      class: "lb-dialog-backdrop",
      role: "presentation",
      onClick: (y) => {
        y.target === y.currentTarget && !c && s(t.previewRevision);
      },
      children: /* @__PURE__ */ e(
        "div",
        {
          ref: i,
          class: "lb-dialog",
          role: "dialog",
          "aria-modal": "true",
          "aria-labelledby": "lb-unhide-title",
          onKeyDown: (y) => {
            if (y.key === "Escape") {
              y.preventDefault(), y.stopPropagation(), c || s(t.previewRevision);
              return;
            }
            if (y.key === "Tab" && i.current) {
              const R = Array.from(
                i.current.querySelectorAll(
                  'button:not([disabled]), [tabindex]:not([tabindex="-1"])'
                )
              );
              if (R.length === 0) return;
              const _ = R[0], L = R[R.length - 1], M = i.current.getRootNode().activeElement;
              y.shiftKey && (M === _ || M === i.current) ? (y.preventDefault(), L.focus()) : !y.shiftKey && M === L && (y.preventDefault(), _.focus());
            }
          },
          children: [
            /* @__PURE__ */ e("div", { class: "lb-dialog-head", children: [
              /* @__PURE__ */ e("div", { children: [
                /* @__PURE__ */ e("h2", { ref: p, id: "lb-unhide-title", class: "lb-dialog-title", tabIndex: -1, children: t.status === "readonly" ? "拟解藏范围（只读预览）" : t.mode === "single" ? "确认单楼解藏" : "确认批量解藏（最早连续段）" }),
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
                  disabled: c,
                  onClick: () => s(t.previewRevision),
                  children: "✕"
                }
              )
            ] }),
            /* @__PURE__ */ e("div", { class: "lb-dialog-body", children: [
              /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": t.status === "readonly" ? "warn" : "info", children: [
                /* @__PURE__ */ e("span", { class: "lb-banner-title", children: t.status === "readonly" ? "只读提示（不可提交）" : "解藏安全声明" }),
                /* @__PURE__ */ e("span", { children: t.status === "readonly" ? K(t.error) : "解藏会重新纳入上下文，执行期间不要切聊或改楼，保存结果以宿主为准。隐藏内容正文不会在预览中展示。" })
              ] }),
              c ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "info", role: "status", children: "正在调用原生 /unhide，请勿切换聊天或关闭页面…" }) : null
            ] }),
            /* @__PURE__ */ e("div", { class: "lb-dialog-foot", children: [
              /* @__PURE__ */ e(
                "button",
                {
                  ref: d,
                  type: "button",
                  class: "lb-btn",
                  disabled: c,
                  onClick: () => s(t.previewRevision),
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
                  disabled: !o,
                  onKeyDown: g,
                  onClick: f,
                  children: c ? "解藏提交中…" : `确认解藏 #${t.targetRange.start}–#${t.targetRange.end}`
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
const rl = [
  { id: "conservative", title: "保守", desc: "仅纯文本减绘，其余增强全关" },
  { id: "balanced", title: "均衡", desc: "防抢滚 + 历史卡片原位视觉折叠" },
  { id: "aggressive", title: "极速", desc: "补楼 + 协作暂停 + 代码折叠/特效降压" }
], al = ["auto", "dark", "warm", "high-contrast"], sl = ["history", "truncation", "stream", "cards", "effects"], il = [1, 2, 3, 4, 5];
function ol(n) {
  const { state: t, instanceGeneration: l, getActions: a } = n, s = t.perf, r = s.preferences, [i, p] = N(null), [d, u] = N(null), [c, b] = N(
    () => s.truncation.applied !== null ? String(s.truncation.applied) : t.hostTruncation.status === "paginated" ? String(Math.min(1e3, Math.max(5, Math.round(t.hostTruncation.count / 5) * 5))) : "40"
  ), o = P(!0), f = P(l), g = P(a), C = P(!1);
  f.current = l, g.current = a, Q(() => (o.current = !0, g.current()?.refreshHostTruncation(), () => {
    o.current = !1;
  }), [l]);
  const y = async (S, x) => {
    if (C.current) return;
    const H = g.current();
    if (!H) return;
    const I = f.current;
    C.current = !0, p(S), u(null);
    try {
      const F = await x(H);
      if (!o.current || f.current !== I) return;
      F.ok || u(K(F.error));
    } finally {
      C.current = !1, o.current && f.current === I && p(null);
    }
  }, R = t.skipped.interactiveOrMedia + t.skipped.tailProtected + t.skipped.editingOrFocusedOrSelected + t.skipped.foreignContainment + t.skipped.unsupportedOrUnknown, _ = r.perfPreset !== "conservative", L = r.perfPreset === "aggressive" && r.coverCards, M = (S, x) => {
    y(`feat:${S}`, (H) => H.setPerfFeature(S, x));
  }, A = Number(c), $ = Number.isInteger(A) && A >= 5 && A <= 1e3 && A % 5 === 0;
  return /* @__PURE__ */ e(le, { children: [
    /* @__PURE__ */ e("section", { class: "lb-card", "aria-label": "性能总档位与模块状态", children: [
      /* @__PURE__ */ e("div", { class: "lb-card-head", children: [
        /* @__PURE__ */ e("div", { children: [
          /* @__PURE__ */ e("h2", { class: "lb-card-title", children: "性能总档位（申请档 vs 实效分账）" }),
          /* @__PURE__ */ e("p", { class: "lb-card-desc", children: "切档仅重置对应增强开关，保留外观主题、卡片保留数 K、纯文本减绘与已单独申请的首屏托管，绝不自动授权静态媒体释放或隐藏楼层。" })
        ] }),
        /* @__PURE__ */ e("span", { class: "lb-badge", "data-tone": "accent", children: [
          "当前：",
          Mn(r.perfPreset)
        ] })
      ] }),
      /* @__PURE__ */ e("div", { class: "lb-preset-grid", role: "group", "aria-label": "性能总档位选择", children: rl.map((S) => /* @__PURE__ */ e(
        "button",
        {
          type: "button",
          class: "lb-preset-card",
          "aria-pressed": r.perfPreset === S.id,
          "aria-disabled": i !== null ? "true" : void 0,
          onClick: () => void y(`preset:${S.id}`, (x) => x.setPerfPreset(S.id)),
          children: [
            /* @__PURE__ */ e("span", { class: "lb-preset-title", children: S.title }),
            /* @__PURE__ */ e("span", { class: "lb-preset-sub", children: S.desc })
          ]
        },
        S.id
      )) }),
      s.persistenceStatus === "save_rejected_page_only" ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "danger", role: "status", children: [
        /* @__PURE__ */ e("span", { class: "lb-banner-title", children: "增强偏好仅本页生效（宿主保存被拒）" }),
        /* @__PURE__ */ e("span", { children: "刷新页面后不会保留本次增强档位改动。" })
      ] }) : s.persistenceStatus === "save_requested_debounced" ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "info", role: "status", children: /* @__PURE__ */ e("span", { children: "增强偏好已请求宿主防抖保存（不承诺已落盘，刷新后请核对）。" }) }) : null,
      d ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "warn", role: "alert", children: /* @__PURE__ */ e("span", { children: d }) }) : null,
      /* @__PURE__ */ e("div", { class: "lb-mod-grid", "aria-label": "模块实时状态", children: sl.map((S) => {
        const x = s.modules[S], H = x.phase === "faulted" ? "danger" : x.reason ? "warn" : x.phase === "active" ? "success" : "default";
        return /* @__PURE__ */ e("div", { class: "lb-mod-pill", children: [
          /* @__PURE__ */ e("div", { class: "lb-row-top", children: [
            /* @__PURE__ */ e("span", { class: "lb-metric-label", children: Pn(S) }),
            /* @__PURE__ */ e("span", { class: "lb-badge", "data-tone": H, children: Rn(x.phase) })
          ] }),
          /* @__PURE__ */ e("span", { class: "lb-hint", children: x.reason ? Ln(x.reason) : x.requested ? "已申请" : "未开启" })
        ] }, S);
      }) })
    ] }),
    /* @__PURE__ */ e("section", { class: "lb-card", "aria-label": "历史纯文本减绘设置", children: [
      /* @__PURE__ */ e("div", { class: "lb-switch-row", children: [
        /* @__PURE__ */ e("div", { children: [
          /* @__PURE__ */ e("h2", { class: "lb-card-title", children: "启用历史纯文本减绘（独立保护末 4 楼）" }),
          /* @__PURE__ */ e("p", { class: "lb-card-desc", children: "仅对远离视口、非末 4 条且经核验为纯文本的历史楼层正文施加离屏减绘；含互动卡片、iframe、媒体或编辑中的楼层自动跳过。" })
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
            "aria-disabled": i !== null ? "true" : void 0,
            onClick: () => void y("fluidity", (S) => S.setFluidityEnabled(!t.userEnabled)),
            children: /* @__PURE__ */ e("span", { class: "lb-switch-track", children: /* @__PURE__ */ e("span", { class: "lb-switch-thumb" }) })
          }
        )
      ] }),
      /* @__PURE__ */ e("div", { class: "lb-row-top", children: [
        /* @__PURE__ */ e("span", { class: "lb-badge", "data-tone": t.browserSupported ? "success" : "warn", children: t.browserSupported ? "浏览器支持 content-visibility" : "当前内核不支持" }),
        t.streamingDeferred ? /* @__PURE__ */ e("span", { class: "lb-badge", "data-tone": "warn", children: "流式生成期主动退让中" }) : null
      ] }),
      t.disabledReason ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "warn", children: [
        /* @__PURE__ */ e("span", { class: "lb-banner-title", children: "已安全停用" }),
        /* @__PURE__ */ e("span", { children: K(t.disabledReason) })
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
          /* @__PURE__ */ e("span", { class: "lb-metric-val lb-num", children: R }),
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
        /* @__PURE__ */ e("div", { class: "lb-seg", role: "group", "aria-label": "末尾保留卡片楼数 K", children: il.map((S) => /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            class: "lb-seg-btn lb-num",
            "aria-pressed": r.keep === S,
            "aria-disabled": i !== null ? "true" : void 0,
            onClick: () => void y(`keep:${S}`, (x) => x.setCardKeep(S)),
            children: [
              "末 ",
              S,
              " 楼"
            ]
          },
          S
        )) })
      ] }),
      /* @__PURE__ */ e("div", { class: "lb-switch-row", children: [
        /* @__PURE__ */ e("div", { children: [
          /* @__PURE__ */ e("div", { class: "lb-row-name", children: "均衡 · 历史独立卡片视觉折叠" }),
          /* @__PURE__ */ e("p", { class: "lb-card-desc", children: "离开两屏且稳定后在安全兄弟位展示占位条，原节点留在原位保留表单与高度；保守档下关闭。" })
        ] }),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            class: "lb-switch",
            role: "switch",
            "aria-label": "历史独立卡片视觉折叠",
            "aria-checked": r.coverCards,
            disabled: !_,
            "aria-disabled": i !== null ? "true" : void 0,
            onClick: () => M("coverCards", !r.coverCards),
            children: /* @__PURE__ */ e("span", { class: "lb-switch-track", children: /* @__PURE__ */ e("span", { class: "lb-switch-thumb" }) })
          }
        )
      ] }),
      /* @__PURE__ */ e("div", { class: "lb-switch-row", children: [
        /* @__PURE__ */ e("div", { children: [
          /* @__PURE__ */ e("div", { class: "lb-row-name", children: "极速 A · 协作卡片暂停协议" }),
          /* @__PURE__ */ e("p", { class: "lb-card-desc", children: "仅向明确声明协作协议的卡片请求暂停并收 ACK，撤回由原所有者恢复；需极速档且开启视觉折叠。" })
        ] }),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            class: "lb-switch",
            role: "switch",
            "aria-label": "协作卡片暂停协议",
            "aria-checked": r.cooperate,
            disabled: !L,
            "aria-disabled": i !== null ? "true" : void 0,
            onClick: () => M("cooperate", !r.cooperate),
            children: /* @__PURE__ */ e("span", { class: "lb-switch-track", children: /* @__PURE__ */ e("span", { class: "lb-switch-thumb" }) })
          }
        )
      ] }),
      /* @__PURE__ */ e("div", { class: "lb-switch-row", children: [
        /* @__PURE__ */ e("div", { children: [
          /* @__PURE__ */ e("div", { class: "lb-row-name", children: "极速 B · 可重取静态大图释放（需单独显式授权）" }),
          /* @__PURE__ */ e("p", { class: "lb-card-desc", children: "仅对同源静态大 JPEG 释放 src 以减轻离屏负载，展开或回看时将重新加载原图；切档不会自动勾选。" })
        ] }),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            class: "lb-switch",
            role: "switch",
            "aria-label": "可重取静态大图释放",
            "aria-checked": r.releaseMedia,
            disabled: !L,
            "aria-disabled": i !== null ? "true" : void 0,
            onClick: () => M("releaseMedia", !r.releaseMedia),
            children: /* @__PURE__ */ e("span", { class: "lb-switch-track", children: /* @__PURE__ */ e("span", { class: "lb-switch-thumb" }) })
          }
        )
      ] }),
      /* @__PURE__ */ e("div", { class: "lb-metrics", children: [
        /* @__PURE__ */ e("div", { class: "lb-metric", children: [
          /* @__PURE__ */ e("span", { class: "lb-metric-label", children: "视觉折叠" }),
          /* @__PURE__ */ e("span", { class: "lb-metric-val lb-num", children: s.cards.covered })
        ] }),
        /* @__PURE__ */ e("div", { class: "lb-metric", children: [
          /* @__PURE__ */ e("span", { class: "lb-metric-label", children: "已 ACK 协作暂停" }),
          /* @__PURE__ */ e("span", { class: "lb-metric-val lb-num", children: s.cards.suspended })
        ] }),
        /* @__PURE__ */ e("div", { class: "lb-metric", children: [
          /* @__PURE__ */ e("span", { class: "lb-metric-label", children: "静态媒体已释放" }),
          /* @__PURE__ */ e("span", { class: "lb-metric-val lb-num", children: s.cards.released })
        ] }),
        /* @__PURE__ */ e("div", { class: "lb-metric", children: [
          /* @__PURE__ */ e("span", { class: "lb-metric-label", children: "正在唤醒" }),
          /* @__PURE__ */ e("span", { class: "lb-metric-val lb-num", children: s.cards.waking })
        ] })
      ] }),
      s.cards.thUnmanaged > 0 ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "info", role: "status", children: [
        /* @__PURE__ */ e("span", { class: "lb-banner-title", children: [
          "酒馆助手卡片提示（",
          s.cards.thUnmanaged,
          " 张未接入协作暂停）"
        ] }),
        /* @__PURE__ */ e("span", { children: "未接入协作暂停，可前往酒馆助手设置调整其原生渲染深度（轻舟绝不代改酒馆助手配置或强拆卡片）。" })
      ] }) : null,
      s.cards.reason ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "warn", role: "status", children: /* @__PURE__ */ e("span", { children: [
        "卡片减负退让说明：",
        dt(s.cards.reason)
      ] }) }) : null
    ] }),
    /* @__PURE__ */ e("section", { class: "lb-card", "aria-label": "流式防抢滚与局部特效", children: [
      /* @__PURE__ */ e("div", { class: "lb-switch-row", children: [
        /* @__PURE__ */ e("div", { children: [
          /* @__PURE__ */ e("h2", { class: "lb-card-title", children: "流式防抢滚保护" }),
          /* @__PURE__ */ e("p", { class: "lb-card-desc", children: "优先利用酒馆原生滚动锁；仅在真实上滑手势与已排队底写冲突的极短窗内短租聊天滚动写入，不改任何原型。" })
        ] }),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            class: "lb-switch",
            role: "switch",
            "aria-label": "流式防抢滚保护",
            "aria-checked": r.streamGuard,
            "aria-disabled": i !== null ? "true" : void 0,
            onClick: () => M("streamGuard", !r.streamGuard),
            children: /* @__PURE__ */ e("span", { class: "lb-switch-track", children: /* @__PURE__ */ e("span", { class: "lb-switch-thumb" }) })
          }
        )
      ] }),
      /* @__PURE__ */ e("div", { class: "lb-row-top", children: [
        /* @__PURE__ */ e("span", { class: "lb-badge", "data-tone": s.stream.active ? "accent" : "default", children: s.stream.active ? "流式生成中" : "非流式态" }),
        s.stream.reading && !s.stream.reason ? /* @__PURE__ */ e("span", { class: "lb-badge", "data-tone": "success", children: "阅读位置保护中" }) : s.stream.reading && s.stream.reason ? /* @__PURE__ */ e("span", { class: "lb-badge", "data-tone": "warn", children: "用户上滑阅读中（短窗保护已退让）" }) : null,
        s.stream.leased ? /* @__PURE__ */ e("span", { class: "lb-badge", "data-tone": "warn", children: "短租防回底中" }) : null,
        /* @__PURE__ */ e("span", { class: "lb-badge lb-num", children: [
          "已拦截底写 ",
          s.stream.blockedWrites,
          " 次"
        ] }),
        s.stream.showFollow ? /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            class: "lb-btn",
            "data-variant": "primary",
            onClick: () => {
              const S = a();
              if (!S) return;
              const x = S.followChat();
              x.ok || u(K(x.error));
            },
            children: "回到底部"
          }
        ) : null
      ] }),
      /* @__PURE__ */ e("p", { class: "lb-hint", style: { margin: 0 }, children: "说明：拦截底写次数仅反映手势冲突防护，不等同于帧率提升。" }),
      s.stream.reason ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "warn", role: "status", children: /* @__PURE__ */ e("span", { children: [
        "防抢滚说明：",
        dt(s.stream.reason)
      ] }) }) : null,
      /* @__PURE__ */ e("div", { class: "lb-divider" }),
      /* @__PURE__ */ e("div", { class: "lb-switch-row", children: [
        /* @__PURE__ */ e("div", { children: [
          /* @__PURE__ */ e("div", { class: "lb-row-name", children: "折叠超长稳定代码块（>260px，保留复制与键盘展开）" }),
          /* @__PURE__ */ e("span", { class: "lb-hint lb-num", children: [
            "当前已折叠：",
            s.effects.folded,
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
            "aria-checked": r.foldCode,
            "aria-disabled": i !== null ? "true" : void 0,
            onClick: () => M("foldCode", !r.foldCode),
            children: /* @__PURE__ */ e("span", { class: "lb-switch-track", children: /* @__PURE__ */ e("span", { class: "lb-switch-thumb" }) })
          }
        )
      ] }),
      /* @__PURE__ */ e("div", { class: "lb-switch-row", children: [
        /* @__PURE__ */ e("div", { children: [
          /* @__PURE__ */ e("div", { class: "lb-row-name", children: "局部降级高半径毛玻璃（blur ≥ 4px）" }),
          /* @__PURE__ */ e("span", { class: "lb-hint", children: [
            "实际生效：",
            s.effects.blur ? "已接管局部样式" : "未接管"
          ] })
        ] }),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            class: "lb-switch",
            role: "switch",
            "aria-label": "局部降级高半径毛玻璃",
            "aria-checked": r.reduceBlur,
            "aria-disabled": i !== null ? "true" : void 0,
            onClick: () => M("reduceBlur", !r.reduceBlur),
            children: /* @__PURE__ */ e("span", { class: "lb-switch-track", children: /* @__PURE__ */ e("span", { class: "lb-switch-thumb" }) })
          }
        )
      ] }),
      /* @__PURE__ */ e("div", { class: "lb-switch-row", children: [
        /* @__PURE__ */ e("div", { children: [
          /* @__PURE__ */ e("div", { class: "lb-row-name", children: "局部降级高半径阴影（模糊半径 ≥ 12px）" }),
          /* @__PURE__ */ e("span", { class: "lb-hint", children: [
            "实际生效：",
            s.effects.shadows ? "已接管局部样式" : "未接管"
          ] })
        ] }),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            class: "lb-switch",
            role: "switch",
            "aria-label": "局部降级高半径阴影",
            "aria-checked": r.reduceShadows,
            "aria-disabled": i !== null ? "true" : void 0,
            onClick: () => M("reduceShadows", !r.reduceShadows),
            children: /* @__PURE__ */ e("span", { class: "lb-switch-track", children: /* @__PURE__ */ e("span", { class: "lb-switch-thumb" }) })
          }
        )
      ] }),
      s.effects.reason ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "warn", role: "status", children: /* @__PURE__ */ e("span", { children: [
        "局部特效说明：",
        dt(s.effects.reason)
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
            "aria-checked": r.autoHistory,
            "aria-disabled": i !== null ? "true" : void 0,
            onClick: () => M("autoHistory", !r.autoHistory),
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
            "aria-disabled": i !== null || s.history.phase === "loading" ? "true" : void 0,
            onClick: () => void y("history:more", (S) => S.loadMoreHistory(20)),
            children: s.history.phase === "loading" ? "补楼中…" : "分批补一页（20 条）"
          }
        ),
        /* @__PURE__ */ e("span", { class: "lb-badge lb-num", children: [
          "最近已补 ",
          s.history.loaded,
          " 条 · 批量 ",
          s.history.batch || "—"
        ] })
      ] }),
      s.history.reason ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "info", role: "status", children: /* @__PURE__ */ e("span", { children: [
        "补楼状态：",
        Bn(s.history.reason)
      ] }) }) : null,
      /* @__PURE__ */ e("div", { class: "lb-divider" }),
      /* @__PURE__ */ e("div", { class: "lb-card-head", children: [
        /* @__PURE__ */ e("div", { children: [
          /* @__PURE__ */ e("div", { class: "lb-row-name", children: "SillyTavern 原生首屏加载量" }),
          /* @__PURE__ */ e("p", { class: "lb-card-desc", children: "默认只读展示，不偷偷改写。仅在你主动点击「应用首屏条数」时执行一次受控设置；发现外部修改立即放权。" })
        ] }),
        /* @__PURE__ */ e("span", { class: "lb-badge lb-num", "data-tone": "accent", children: [
          "当前：",
          An(t.hostTruncation)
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
            value: c,
            onInput: (S) => b(S.target.value)
          }
        ),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            class: "lb-btn",
            disabled: !$,
            "aria-disabled": i !== null ? "true" : void 0,
            onClick: () => void y("trunc:apply", (S) => S.applyHostTruncation(A)),
            children: "下次加载起设为 N"
          }
        ),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            class: "lb-btn",
            disabled: s.truncation.phase !== "owned",
            "aria-disabled": i !== null ? "true" : void 0,
            onClick: () => void y("trunc:release", (S) => S.releaseHostTruncation()),
            children: "归还原值"
          }
        )
      ] }),
      /* @__PURE__ */ e("div", { class: "lb-row-top", children: [
        /* @__PURE__ */ e("span", { class: "lb-badge", "data-tone": s.truncation.phase === "owned" ? "success" : "default", children: s.truncation.phase === "owned" ? "托管中" : s.truncation.phase === "released" ? "已释放托管" : s.truncation.phase === "blocked" ? "已退让" : "未托管" }),
        s.truncation.previous !== null ? /* @__PURE__ */ e("span", { class: "lb-badge lb-num", children: [
          "原值 ",
          s.truncation.previous
        ] }) : null,
        s.truncation.applied !== null ? /* @__PURE__ */ e("span", { class: "lb-badge lb-num", children: [
          "已设 ",
          s.truncation.applied
        ] }) : null,
        s.truncation.revision > 0 ? /* @__PURE__ */ e("span", { class: "lb-badge lb-num", children: [
          "修订 #",
          s.truncation.revision
        ] }) : null
      ] }),
      s.truncation.reason ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "warn", role: "status", children: /* @__PURE__ */ e("span", { children: [
        "首屏托管说明：",
        rn(s.truncation.reason)
      ] }) }) : null
    ] }),
    /* @__PURE__ */ e("section", { class: "lb-card", "aria-label": "面板外观主题设置", children: [
      /* @__PURE__ */ e("div", { class: "lb-card-head", children: [
        /* @__PURE__ */ e("div", { children: [
          /* @__PURE__ */ e("h2", { class: "lb-card-title", children: "面板外观主题（变色龙实底引擎）" }),
          /* @__PURE__ */ e("p", { class: "lb-card-desc", children: "默认采样酒馆主色并混入 100% 不透明实底，所有文字与按钮态均通过 WCAG 4.5:1 对比度校验；换主题不重挂首屏托管。" })
        ] }),
        /* @__PURE__ */ e("span", { class: "lb-badge", "data-tone": "accent", children: Bt(r.themeMode) })
      ] }),
      /* @__PURE__ */ e("div", { class: "lb-seg", role: "group", "aria-label": "选择轻舟面板外观主题", children: al.map((S) => /* @__PURE__ */ e(
        "button",
        {
          type: "button",
          class: "lb-seg-btn",
          "aria-pressed": r.themeMode === S,
          "aria-disabled": i !== null ? "true" : void 0,
          onClick: () => void y(`theme:${S}`, (x) => x.setThemeMode(S)),
          children: Bt(S)
        },
        S
      )) })
    ] })
  ] });
}
function Qt(n) {
  const t = n.trim();
  if (!/^\d+$/.test(t)) return null;
  const l = Number(t);
  return !Number.isSafeInteger(l) || l < Y.minKeepRecentN || l > Y.maxKeepRecentN ? null : l;
}
function cl(n) {
  const { state: t, getActions: l, onRecoverLostFocus: a, onRequestClearPins: s, onRequestAutoStepAuth: r } = n, {
    session: i,
    eligibilityStats: p,
    preview: d,
    submission: u,
    navigator: c,
    commandStatus: b,
    archive: o,
    unhideCommandStatus: f
  } = t, g = i.kind === "none" ? "none" : `${i.kind}:${i.loadEpoch}`, [C, y] = N(c.query), [R, _] = N(null), [L, M] = N(String(o.profile.keep)), [A, $] = N(String(o.profile.threshold)), [S, x] = N(!1), H = P(null), I = P(!1), F = P(null), V = P(null), q = P(l), T = P(g), j = P(0), X = P(null), ie = P(c.query), U = P(g), ce = P(a), be = P(!0);
  q.current = l, T.current = g, ce.current = a;
  const G = () => {
    V.current !== null && (window.clearTimeout(V.current), V.current = null);
  };
  Q(() => (be.current = !0, q.current()?.refreshContextSnapshot(), () => {
    be.current = !1, G();
  }), []), xn(() => {
    U.current !== g && (U.current = g, G(), j.current++, X.current = null, I.current = !1, F.current = null, _(null), M(String(o.profile.keep)), $(String(o.profile.threshold)), ie.current !== c.query && (ie.current = c.query), y(c.query), ce.current?.());
  }, [g, c.query, o.profile.keep, o.profile.threshold]), Q(() => {
    ie.current !== c.query && (ie.current = c.query, I.current || y(c.query));
  }, [c.query]);
  const Z = xt((k) => {
    G();
    const h = T.current, w = ++j.current;
    V.current = window.setTimeout(() => {
      V.current = null, !(I.current || T.current !== h || j.current !== w) && (X.current = k, q.current()?.setNavigatorQuery(k));
    }, 200);
  }, []), fe = xt(
    (k) => {
      if (H.current?.(), H.current = null, !k) return;
      const h = T.current, w = () => {
        !k.isConnected || T.current !== h || (I.current = !0, F.current = h, G(), j.current++);
      }, E = () => {
        const ee = F.current;
        if (I.current = !1, F.current = null, !k.isConnected || T.current !== h || ee !== null && ee !== T.current) return;
        const te = k.value;
        y(te), Z(te);
      };
      k.addEventListener("compositionstart", w), k.addEventListener("compositionend", E), H.current = () => {
        k.removeEventListener("compositionstart", w), k.removeEventListener("compositionend", E);
      };
    },
    [Z]
  ), me = Math.max(1, Math.ceil(c.totalMatched / c.pageSize)), v = i.kind === "single", D = i.kind === "group", O = u.status === "prechecking" || u.status === "in_flight", de = u.status === "locked_unknown", ge = v && t.validKeepRecentN !== null && p !== null && p.firstSegmentCountC > 0 && !O && !de, ue = Qt(L), pe = Qt(A), ve = ue !== null && pe !== null, ae = async (k, h) => {
    if (S) return;
    const w = q.current();
    if (w) {
      x(!0), _(null);
      try {
        const E = await k(w);
        if (!be.current) return;
        E.ok ? h && _(h) : _(K(E.error));
      } finally {
        be.current && x(!1);
      }
    }
  }, Ae = async (k) => {
    if (i.kind === "none") return;
    const h = q.current();
    if (!h) return;
    _(null);
    const w = await h.locateMountedMessage({
      queryGeneration: c.queryGeneration,
      originalIndex: k,
      chatLoadEpoch: i.loadEpoch
    });
    if (be.current) {
      if (!w.ok) {
        _(K(w.error));
        return;
      }
      if (w.data.located) {
        _(`已定位至第 #${k} 楼。`);
        return;
      }
      if (w.data.reason === "unmounted") {
        const E = w.data.unmountedApproxGap;
        _(
          E !== void 0 ? `#${k} 尚未挂载到当前页面（距已挂载区约差 ${E} 条），请使用酒馆原生「加载更多」后再定位。` : `#${k} 尚未挂载到当前页面，请使用酒馆原生「加载更多」后再定位。`
        );
      }
    }
  }, he = (k, h) => {
    if (i.kind !== "single") return;
    const w = q.current();
    if (!w) return;
    const E = w.requestSingleHidePreview({
      rowToken: k,
      originalIndex: h,
      chatLoadEpoch: i.loadEpoch
    });
    E.ok || _(K(E.error));
  }, Te = (k, h) => {
    if (i.kind !== "single") return;
    const w = i.loadEpoch;
    ae(
      (E) => E.togglePinMessage({ originalIndex: h, rowToken: k, chatLoadEpoch: w })
    );
  }, $e = (k, h) => {
    if (i.kind !== "single") return;
    const w = q.current();
    if (!w) return;
    const E = w.requestSingleUnhidePreview({
      originalIndex: h,
      rowToken: k,
      chatLoadEpoch: i.loadEpoch
    });
    E.ok || _(K(E.error));
  }, ye = () => {
    const k = q.current();
    if (!k) return;
    k.setKeepRecentInput(String(o.profile.keep));
    const h = k.openBatchHidePreview();
    h.ok || _(K(h.error));
  }, _e = u.status === "idle" && u.lastOutcome ? At(u.lastOutcome) : u.status === "locked_unknown" ? At(u.lastOutcome) : null;
  return /* @__PURE__ */ e(le, { children: [
    /* @__PURE__ */ e("section", { class: "lb-card", "aria-label": "藏楼整理控制", children: [
      /* @__PURE__ */ e("div", { class: "lb-card-head", children: [
        /* @__PURE__ */ e("div", { children: [
          /* @__PURE__ */ e("h2", { class: "lb-card-title", children: "藏楼整理" }),
          /* @__PURE__ */ e("p", { class: "lb-card-desc", children: "仅统计当前单聊明确可见的普通消息（固定跳过 #0、已钉选楼层、已隐藏/系统与工具关联项）；保留最近 N 条，仅预览并确认最早一段连续范围。" })
        ] }),
        D ? /* @__PURE__ */ e("span", { class: "lb-badge", "data-tone": "warn", children: "群聊只读" }) : v ? /* @__PURE__ */ e("span", { class: "lb-badge", "data-tone": b.status === "verified_native" ? "success" : "warn", children: b.status === "verified_native" ? "原生 /hide 已核验" : "仅只读预览" }) : /* @__PURE__ */ e("span", { class: "lb-badge", children: "未打开聊天" })
      ] }),
      v && o.reminderCount > 0 ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "info", role: "status", children: [
        /* @__PURE__ */ e("span", { class: "lb-banner-title", children: [
          "归档提醒：共有 ",
          o.reminderCount,
          " 条较老未隐藏楼层可整理（按保留 ",
          o.profile.keep,
          " 条计，已跳过 #0 与已钉选）"
        ] }),
        /* @__PURE__ */ e("div", { class: "lb-toolbar", children: /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            class: "lb-btn",
            "data-variant": "primary",
            disabled: O || de,
            onClick: ye,
            children: [
              "按保留 ",
              o.profile.keep,
              " 条预览归档"
            ]
          }
        ) })
      ] }) : null,
      b.status === "unavailable" || b.status === "ownership_conflict" ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "warn", children: K(b.error) }) : b.status === "unverified" ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "warn", children: "尚未核验 ST 1.19.1 原生 /hide 命令，当前仅开放只读预览，不执行隐藏提交。" }) : null,
      O ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "info", children: [
        /* @__PURE__ */ e("span", { class: "lb-banner-title", children: "处理中…" }),
        /* @__PURE__ */ e("span", { children: "正在校验或调用原生命令，执行期间请勿切换聊天或运行其他自动改楼扩展。" })
      ] }) : null,
      _e ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": _e.tone, children: [
        /* @__PURE__ */ e("span", { class: "lb-banner-title", children: _e.title }),
        /* @__PURE__ */ e("span", { children: _e.detail })
      ] }) : null,
      d.status === "expired" ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "warn", children: [
        "上一次预览已过期（",
        d.reason === "confirmation_consumed" ? "一次性确认已消费" : "聊天状态已变化",
        "），请重新点击预览。"
      ] }) : null,
      i.kind === "none" ? /* @__PURE__ */ e("div", { class: "lb-empty", children: "请先在 SillyTavern 中打开一段单聊或群聊。" }) : D ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "warn", children: "群聊仅支持下方查找与已挂载楼层定位，不提供群聊隐藏、解藏或自动步进写入。" }) : /* @__PURE__ */ e(le, { children: [
        /* @__PURE__ */ e("div", { class: "lb-metrics", children: [
          /* @__PURE__ */ e("div", { class: "lb-metric", children: [
            /* @__PURE__ */ e("span", { class: "lb-metric-label", children: "合格可见普通消息 (M)" }),
            /* @__PURE__ */ e("span", { class: "lb-metric-val lb-num", children: p ? p.eligibleCountM : "—" }),
            /* @__PURE__ */ e("span", { class: "lb-metric-sub", children: p?.indexZeroPresent ? "首项 #0 单列不计入" : "不含特殊/系统项" })
          ] }),
          /* @__PURE__ */ e("div", { class: "lb-metric", children: [
            /* @__PURE__ */ e("span", { class: "lb-metric-label", children: "较老待整理总数" }),
            /* @__PURE__ */ e("span", { class: "lb-metric-val lb-num", children: p ? p.olderTotalCount : "—" }),
            /* @__PURE__ */ e("span", { class: "lb-metric-sub lb-num", children: [
              "已钉选保护 ",
              o.protectedCount,
              " 楼"
            ] })
          ] }),
          /* @__PURE__ */ e("div", { class: "lb-metric", children: [
            /* @__PURE__ */ e("span", { class: "lb-metric-label", children: "最早连续安全段 (C)" }),
            /* @__PURE__ */ e("span", { class: "lb-metric-val lb-num", children: p ? p.firstSegmentCountC : "—" }),
            /* @__PURE__ */ e("span", { class: "lb-metric-sub lb-num", children: p && p.unshownOlderCount > 0 ? `另有后续段 ${p.unshownOlderCount} 条` : "无后续分段" })
          ] })
        ] }),
        /* @__PURE__ */ e("div", { class: "lb-toolbar", style: { alignItems: "flex-end" }, children: [
          /* @__PURE__ */ e("div", { class: "lb-field", style: { flex: "1 1 180px" }, children: [
            /* @__PURE__ */ e("label", { class: "lb-label", for: "lb-keep-n", children: [
              /* @__PURE__ */ e("span", { children: "保留最近 N 条（本页临时）" }),
              /* @__PURE__ */ e("span", { class: "lb-hint lb-num", children: [
                Y.minKeepRecentN,
                "–",
                Y.maxKeepRecentN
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
                onInput: (k) => q.current()?.setKeepRecentInput(k.currentTarget.value)
              }
            )
          ] }),
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              class: "lb-btn",
              "data-variant": "primary",
              disabled: !ge,
              onClick: () => {
                const k = q.current()?.openBatchHidePreview();
                k && !k.ok && _(K(k.error));
              },
              children: "预览拟隐藏项"
            }
          )
        ] }),
        t.validKeepRecentN === null ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "danger", children: [
          "请输入 ",
          Y.minKeepRecentN,
          " 至 ",
          Y.maxKeepRecentN,
          " 之间的正整数。"
        ] }) : null
      ] })
    ] }),
    v ? /* @__PURE__ */ e("section", { class: "lb-card", "aria-label": "钉选保护与自动藏楼策略", children: [
      /* @__PURE__ */ e("div", { class: "lb-card-head", children: [
        /* @__PURE__ */ e("div", { children: [
          /* @__PURE__ */ e("h2", { class: "lb-card-title", children: "关键楼层钉选（Pin）与自动藏楼策略" }),
          /* @__PURE__ */ e("p", { class: "lb-card-desc", children: "Pin 基于消息指纹匹配（非纯楼号），在批藏与自动步进中永久豁免；自动步进必须针对当前单聊单独显式授权，绝不从默认模板继承。" })
        ] }),
        /* @__PURE__ */ e("div", { class: "lb-row-top", children: [
          /* @__PURE__ */ e(
            "span",
            {
              class: "lb-badge",
              "data-tone": o.autoFuse ? "danger" : o.profile.mode === "auto_step" ? "success" : "accent",
              children: o.autoFuse ? "本页自动步进已熔断退让" : o.profile.mode === "auto_step" ? "本聊：自动步进（已授权）" : "本聊：手动提醒"
            }
          ),
          /* @__PURE__ */ e("span", { class: "lb-badge", children: o.hasOverride ? "本聊独立规则" : "继承账户默认" }),
          o.pending ? /* @__PURE__ */ e("span", { class: "lb-badge", "data-tone": "warn", children: "自动步进等待空闲…" }) : null,
          o.saving ? /* @__PURE__ */ e("span", { class: "lb-badge", children: "保存请求中…" }) : null
        ] })
      ] }),
      o.autoFuse ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "danger", role: "status", children: [
        /* @__PURE__ */ e("span", { class: "lb-banner-title", children: "本页自动步进已熔断退让" }),
        /* @__PURE__ */ e("span", { children: [
          "原因：",
          an(o.autoFuse),
          "。本页不再自动派发 /hide，请核对聊天后手动处理或切回手动提醒。"
        ] })
      ] }) : null,
      o.writable ? null : /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "warn", role: "status", children: "当前账户未核验或配置为只读保护，Pin 与归档策略设置已锁定。" }),
      /* @__PURE__ */ e("div", { class: "lb-metrics", children: [
        /* @__PURE__ */ e("div", { class: "lb-metric", children: [
          /* @__PURE__ */ e("span", { class: "lb-metric-label", children: "本聊 Pin 记录 / 命中楼数" }),
          /* @__PURE__ */ e("span", { class: "lb-metric-val lb-num", children: [
            o.pinCount,
            " 条 / ",
            o.protectedCount,
            " 楼"
          ] }),
          /* @__PURE__ */ e("span", { class: "lb-metric-sub", children: "编辑正文或换 Swipe 可能改变指纹命中" })
        ] }),
        /* @__PURE__ */ e("div", { class: "lb-metric", children: [
          /* @__PURE__ */ e("span", { class: "lb-metric-label", children: "账户默认模板（仅手动）" }),
          /* @__PURE__ */ e("span", { class: "lb-metric-val lb-num", children: [
            "保留 ",
            o.defaults.keep,
            " · 提醒 ≥",
            o.defaults.threshold
          ] }),
          /* @__PURE__ */ e("span", { class: "lb-metric-sub", children: o.lastAutoStage ? `上次自动步进阶段：${o.lastAutoStage}` : "尚未触发自动步进" })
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
              value: L,
              onInput: (k) => M(k.currentTarget.value)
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
              "aria-invalid": pe === null,
              value: A,
              onInput: (k) => $(k.currentTarget.value)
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
            disabled: !o.writable || !ve || S,
            onClick: () => {
              ue === null || pe === null || ae(
                (k) => k.setArchiveDefaults({
                  keep: ue,
                  threshold: pe
                }),
                "已更新账户默认手动提醒模板（已请求宿主防抖保存）。"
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
            disabled: !o.writable || !o.scope || !ve || S,
            onClick: () => {
              const k = o.scope;
              !k || ue === null || pe === null || ae(
                (h) => h.setChatArchive({
                  scope: k,
                  mode: "manual_remind",
                  keep: ue,
                  threshold: pe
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
            disabled: !o.writable || !o.scope || !ve || S || b.status !== "verified_native",
            onClick: () => {
              const k = o.scope;
              !k || ue === null || pe === null || r?.({
                scope: k,
                keep: ue,
                threshold: pe
              });
            },
            children: "开启本聊自动步进…"
          }
        ),
        o.hasOverride ? /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            class: "lb-btn",
            disabled: !o.writable || !o.scope || S,
            onClick: () => {
              const k = o.scope;
              k && ae(
                (h) => h.setChatArchive({ scope: k, mode: "inherit" }),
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
            disabled: !o.writable || !o.scope || o.pinCount === 0 || S,
            onClick: () => {
              const k = o.scope;
              k && s?.({
                scope: k,
                pinCount: o.pinCount,
                protectedCount: o.protectedCount
              });
            },
            children: "清空本聊 Pin"
          }
        )
      ] })
    ] }) : null,
    /* @__PURE__ */ e("section", { class: "lb-card", "aria-label": "当前聊天导航与查找", children: [
      /* @__PURE__ */ e("div", { class: "lb-card-head", children: [
        /* @__PURE__ */ e("div", { children: [
          /* @__PURE__ */ e("h2", { class: "lb-card-title", children: [
            "当前聊天导航（每页 ",
            c.pageSize,
            " 条）"
          ] }),
          /* @__PURE__ */ e("p", { class: "lb-card-desc", children: "仅检索合格可见正文与原索引号；隐藏或系统消息仅显编号与状态，绝不泄露正文摘要。" })
        ] }),
        c.truncated ? /* @__PURE__ */ e("span", { class: "lb-badge lb-num", "data-tone": "warn", children: [
          "结果已截断至前 ",
          Y.searchMaxResults,
          " 条"
        ] }) : null
      ] }),
      /* @__PURE__ */ e("div", { class: "lb-field", children: [
        /* @__PURE__ */ e("label", { class: "lb-label", for: "lb-nav-search", children: /* @__PURE__ */ e("span", { children: "搜索当前聊天（可见正文或纯数字楼层号）" }) }),
        /* @__PURE__ */ e("div", { class: "lb-toolbar", children: [
          /* @__PURE__ */ e(
            "input",
            {
              ref: fe,
              id: "lb-nav-search",
              type: "search",
              class: "lb-input",
              placeholder: "输入关键词，或输入纯数字楼层号…",
              value: C,
              onInput: (k) => {
                const h = k.currentTarget;
                if (!h.isConnected) return;
                const w = h.value;
                y(w), !I.current && !k.isComposing && (w !== X.current || V.current !== null) && Z(w);
              }
            },
            g
          ),
          /* @__PURE__ */ e("div", { class: "lb-seg", role: "group", "aria-label": "楼层筛选", children: [
            /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                class: "lb-seg-btn",
                "aria-pressed": c.filter === "all",
                onClick: () => q.current()?.setNavigatorFilter("all"),
                children: "全部"
              }
            ),
            /* @__PURE__ */ e(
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
      c.filter === "hidden_or_system" && v ? /* @__PURE__ */ e("div", { class: "lb-toolbar", children: [
        /* @__PURE__ */ e(
          "span",
          {
            class: "lb-badge",
            "data-tone": f.status === "verified_native" ? "success" : "warn",
            children: f.status === "verified_native" ? "原生 /unhide 已核验" : "解藏仅只读预览"
          }
        ),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            class: "lb-btn",
            disabled: !o.scope || O || de,
            onClick: () => {
              const k = o.scope;
              if (!k) return;
              const h = q.current()?.openBatchUnhidePreview(k);
              h && !h.ok && _(K(h.error));
            },
            children: "批量预览解藏最早一段"
          }
        )
      ] }) : null,
      R ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "info", role: "status", children: R }) : null,
      c.error ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "danger", children: K(c.error) }) : null,
      c.items.length === 0 ? /* @__PURE__ */ e("div", { class: "lb-empty", children: c.busy ? "检索中…" : "当前筛选下没有匹配楼层。" }) : /* @__PURE__ */ e("div", { class: "lb-list", role: "list", children: c.items.map(
        (k) => k.kind === "eligible_visible" ? /* @__PURE__ */ e("div", { class: "lb-row", role: "listitem", children: [
          /* @__PURE__ */ e("div", { class: "lb-row-main", children: [
            /* @__PURE__ */ e("div", { class: "lb-row-top", children: [
              /* @__PURE__ */ e("span", { class: "lb-badge lb-num", "data-tone": "accent", children: [
                "#",
                k.originalIndex
              ] }),
              /* @__PURE__ */ e("span", { class: "lb-row-name", children: k.authorName }),
              k.pinned ? /* @__PURE__ */ e("span", { class: "lb-badge", "data-tone": "success", children: "📌 已钉选" }) : null,
              k.isMounted ? null : /* @__PURE__ */ e("span", { class: "lb-badge", children: "未挂载" }),
              k.singleHideBlockedReason ? /* @__PURE__ */ e("span", { class: "lb-badge", "data-tone": "warn", children: $t(k.singleHideBlockedReason) }) : null
            ] }),
            /* @__PURE__ */ e("div", { class: "lb-row-snippet", children: k.snippet || "（空文本）" })
          ] }),
          /* @__PURE__ */ e("div", { class: "lb-row-actions", children: [
            /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                class: "lb-btn",
                onClick: () => void Ae(k.originalIndex),
                children: "定位"
              }
            ),
            k.canPin ? /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                class: "lb-btn",
                "aria-pressed": k.pinned,
                disabled: S,
                onClick: () => Te(k.rowToken, k.originalIndex),
                children: k.pinned ? "取消钉选" : "📌 钉选"
              }
            ) : null,
            /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                class: "lb-btn",
                disabled: !k.canRequestSingleHide,
                title: $t(k.singleHideBlockedReason),
                onClick: () => he(k.rowToken, k.originalIndex),
                children: k.canRequestSingleHide && k.singleHideBlockedReason !== null ? "预览" : "隐藏"
              }
            )
          ] })
        ] }, k.originalIndex) : /* @__PURE__ */ e("div", { class: "lb-row", role: "listitem", style: { opacity: 0.85 }, children: [
          /* @__PURE__ */ e("div", { class: "lb-row-main", children: /* @__PURE__ */ e("div", { class: "lb-row-top", children: [
            /* @__PURE__ */ e("span", { class: "lb-badge lb-num", children: [
              "#",
              k.originalIndex
            ] }),
            /* @__PURE__ */ e("span", { class: "lb-badge", "data-tone": "warn", children: [
              k.isIndexZero ? "首项 #0 · " : "",
              k.statusLabel
            ] }),
            k.isMounted ? null : /* @__PURE__ */ e("span", { class: "lb-badge", children: "未挂载" })
          ] }) }),
          /* @__PURE__ */ e("div", { class: "lb-row-actions", children: [
            /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                class: "lb-btn",
                onClick: () => void Ae(k.originalIndex),
                children: "定位"
              }
            ),
            k.restoreRowToken ? /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                class: "lb-btn",
                disabled: O || de,
                onClick: () => $e(k.restoreRowToken, k.originalIndex),
                children: "预览解藏"
              }
            ) : null
          ] })
        ] }, k.originalIndex)
      ) }),
      /* @__PURE__ */ e("div", { class: "lb-pager", children: [
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            class: "lb-btn",
            disabled: c.page <= 1,
            onClick: () => q.current()?.setNavigatorPage(c.page - 1),
            children: "上一页"
          }
        ),
        /* @__PURE__ */ e("span", { class: "lb-pager-info lb-num", children: [
          "第 ",
          c.page,
          " / ",
          me,
          " 页 · 共 ",
          c.totalMatched,
          " 条"
        ] }),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            class: "lb-btn",
            disabled: c.page >= me,
            onClick: () => q.current()?.setNavigatorPage(c.page + 1),
            children: "下一页"
          }
        )
      ] })
    ] })
  ] });
}
const dl = [
  { id: "default", desc: "撤除阅读调整，恢复宿主默认" },
  { id: "novel", desc: "段距 1.2em · 首行缩进 · 宽 720px" },
  { id: "soft_eye", desc: "段距 1.45em · 宽 680px（不改宿主配色）" },
  { id: "compact_mobile", desc: "段距 0.55em · 紧凑手机排布" }
];
function Pe(n) {
  return n ? n.kind === "system" ? `system:${n.stack}` : `local:${n.id}` : "";
}
function Re(n, t) {
  return !n && t ? null : n === "system:sans" || n === "system:serif" || n === "system:mono" ? { kind: "system", stack: n.slice(7) } : n.startsWith("local:") ? { kind: "local", id: n.slice(6) } : t ? null : { kind: "system", stack: "sans" };
}
function ul(n) {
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
function bl(n, t) {
  return [
    n.global.font,
    n.body.font,
    n.dialogue.font,
    n.unicode.cjk,
    n.unicode.latin,
    n.unicode.digits,
    n.custom.font
  ].some((a) => a !== null && a.kind === "local" && a.id === t);
}
function pl(n) {
  const { state: t, instanceGeneration: l, getActions: a, onRequestDeleteFont: s } = n, r = P(null), i = P(a), p = P(l), d = P(!0);
  i.current = a, p.current = l;
  const [u, c] = N(t.fontSizePx !== null ? String(t.fontSizePx) : ""), [b, o] = N(t.lineHeight !== null ? String(t.lineHeight) : ""), [f, g] = N(null), [C, y] = N(null), [R, _] = N(null), [L, M] = N(null), [A, $] = N(!1), [S, x] = N(null), [H, I] = N(null), [F, V] = N(!1), [q, T] = N(t.layers.custom.open), [j, X] = N(t.layers.custom.close), [ie, U] = N(t.reading.gapEm !== null ? String(t.reading.gapEm) : ""), [ce, be] = N(
    t.reading.maxWidthPx !== null ? String(t.reading.maxWidthPx) : ""
  ), G = P(t.fontSizePx), Z = P(t.lineHeight), fe = P(t.txStatus), me = P(`${t.layers.custom.open}\0${t.layers.custom.close}`), v = P(`${t.reading.gapEm}\0${t.reading.maxWidthPx}`);
  Q(() => (d.current = !0, () => {
    d.current = !1;
  }), []), Q(() => {
    _(null), M(null), x(null), I(null);
  }, [l]), Q(() => {
    fe.current !== t.txStatus && (fe.current = t.txStatus, I(null));
  }, [t.txStatus]), Q(() => {
    G.current !== t.fontSizePx && (G.current = t.fontSizePx, c(t.fontSizePx !== null ? String(t.fontSizePx) : ""), g(null));
  }, [t.fontSizePx]), Q(() => {
    Z.current !== t.lineHeight && (Z.current = t.lineHeight, o(t.lineHeight !== null ? String(t.lineHeight) : ""), y(null));
  }, [t.lineHeight]), Q(() => {
    const h = `${t.layers.custom.open}\0${t.layers.custom.close}`;
    me.current !== h && (me.current = h, T(t.layers.custom.open), X(t.layers.custom.close));
  }, [t.layers.custom.open, t.layers.custom.close]), Q(() => {
    const h = `${t.reading.gapEm}\0${t.reading.maxWidthPx}`;
    v.current !== h && (v.current = h, U(t.reading.gapEm !== null ? String(t.reading.gapEm) : ""), be(t.reading.maxWidthPx !== null ? String(t.reading.maxWidthPx) : ""));
  }, [t.reading.gapEm, t.reading.maxWidthPx]);
  const D = t.account.status !== "unknown", O = t.fonts.find((h) => h.id === t.appliedFontId) ?? null, de = t.fonts.find((h) => h.id === t.requestedFontId) ?? null, ge = async (h) => {
    const w = i.current();
    if (!w) return;
    const E = h.trim();
    if (E === "") {
      g(null), _(null);
      const Ee = await w.setFontSizePx(null);
      if (!d.current) return;
      Ee.ok || g(K(Ee.error));
      return;
    }
    const ee = Number(E);
    if (!Number.isFinite(ee) || ee < Y.fontSizeMinPx || ee > Y.fontSizeMaxPx) {
      g(`字号需在 ${Y.fontSizeMinPx}–${Y.fontSizeMaxPx} px 之间`);
      return;
    }
    g(null), _(null);
    const te = await w.setFontSizePx(ee);
    d.current && (te.ok || g(K(te.error)));
  }, ue = async (h) => {
    const w = i.current();
    if (!w) return;
    const E = h.trim();
    if (E === "") {
      y(null), _(null);
      const Ee = await w.setLineHeight(null);
      if (!d.current) return;
      Ee.ok || y(K(Ee.error));
      return;
    }
    const ee = Number(E);
    if (!Number.isFinite(ee) || ee < Y.lineHeightMin || ee > Y.lineHeightMax) {
      y(`行高需在 ${Y.lineHeightMin}–${Y.lineHeightMax} 之间`);
      return;
    }
    y(null), _(null);
    const te = await w.setLineHeight(ee);
    d.current && (te.ok || y(K(te.error)));
  }, pe = async (h) => {
    const w = i.current(), E = h.currentTarget, ee = E.files?.[0];
    if (E.value = "", !ee || !w) return;
    I(null);
    const te = await w.uploadLocalFont(ee);
    d.current && !te.ok && (te.error.code === "access_denied" || te.error.code === "busy") && I(`上传「${ee.name}」未受理：${K(te.error)}`);
  }, ve = async (h) => {
    const w = i.current();
    if (!w) return;
    const E = h.currentTarget, ee = E.value;
    _(null);
    const te = await w.selectBodyFont(ee || null);
    d.current && (te.ok || (_(K(te.error)), E.value = t.requestedFontId ?? ""));
  }, ae = async (h) => {
    const w = i.current();
    if (!w) return;
    const E = p.current;
    M(null), $(!0);
    const ee = h(ul(t.layers)), te = await w.setTypographyLayers(ee);
    !d.current || p.current !== E || ($(!1), !te.ok && te.error.code !== "stale_expired" && (M(
      te.error.code === "invalid_input" ? "分层参数无效（自定义界定符两端需 1–16 个 Unicode 标点/符号，禁止 < > \\），已保留上一套生效配置。" : K(te.error)
    ), T(t.layers.custom.open), X(t.layers.custom.close)));
  }, Ae = (h) => {
    const w = i.current();
    if (!w) return;
    x(null);
    const E = w.setReadingPreset(h);
    E.ok || x(K(E.error));
  }, he = (h) => {
    const w = i.current();
    if (!w) return;
    x(null);
    const E = w.setReadingOptions(h);
    E.ok || (x(K(E.error)), U(t.reading.gapEm !== null ? String(t.reading.gapEm) : ""), be(t.reading.maxWidthPx !== null ? String(t.reading.maxWidthPx) : ""));
  }, Te = (h) => {
    const w = h.trim();
    if (w === "") {
      he({ gapEm: null });
      return;
    }
    const E = Number(w);
    if (!Number.isFinite(E) || E < 0.4 || E > 2) {
      x("段落间距需在 0.4–2.0 em 之间，留空跟随宿主。");
      return;
    }
    he({ gapEm: E });
  }, $e = (h) => {
    const w = h.trim();
    if (w === "") {
      he({ maxWidthPx: null });
      return;
    }
    const E = Number(w);
    if (!Number.isFinite(E) || E < 560 || E > 960) {
      x("最大阅读宽需在 560–960 px 之间，留空跟随宿主。");
      return;
    }
    he({ maxWidthPx: E });
  }, ye = (h) => /* @__PURE__ */ e(le, { children: [
    h ? /* @__PURE__ */ e("option", { value: "", children: "跟随上方正文字体" }) : null,
    /* @__PURE__ */ e("option", { value: "system:sans", children: "系统无衬线 (Sans)" }),
    /* @__PURE__ */ e("option", { value: "system:serif", children: "系统衬线 (Serif)" }),
    /* @__PURE__ */ e("option", { value: "system:mono", children: "系统等宽 (Mono)" }),
    t.fonts.map((w) => /* @__PURE__ */ e("option", { value: `local:${w.id}`, children: [
      "本地：",
      w.displayName,
      " (",
      w.format.toUpperCase(),
      ")"
    ] }, w.id))
  ] }), _e = t.registrationStatus === "registered" ? "success" : t.registrationStatus === "loading" ? "accent" : t.registrationStatus === "unselected" ? void 0 : "danger", k = {};
  return t.userEnabled && O && (k.fontFamily = `"${O.internalFamily}", system-ui, -apple-system, sans-serif`), t.userEnabled && t.fontSizePx !== null && (k.fontSize = `${t.fontSizePx}px`), t.userEnabled && t.lineHeight !== null && (k.lineHeight = String(t.lineHeight)), /* @__PURE__ */ e(le, { children: [
    /* @__PURE__ */ e("section", { class: "lb-card", "aria-label": "安心字体主控与排版", children: [
      /* @__PURE__ */ e("div", { class: "lb-switch-row", children: [
        /* @__PURE__ */ e("div", { children: [
          /* @__PURE__ */ e("h2", { class: "lb-card-title", children: "启用安心字体与沉浸排版" }),
          /* @__PURE__ */ e("p", { class: "lb-card-desc", children: "仅作用于通过安全白名单核验的普通正文段落，绝不覆盖图标、代码、表格、SVG 或互动卡片；关闭后立即撤除高级层与阅读样式。" })
        ] }),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            class: "lb-switch",
            role: "switch",
            "aria-label": "启用安心字体",
            "aria-checked": t.userEnabled,
            disabled: F,
            onClick: async () => {
              const h = i.current();
              if (F || !h) return;
              V(!0), _(null);
              const w = await h.setTypographyEnabled(!t.userEnabled);
              d.current && (w.ok || _(K(w.error)), V(!1));
            },
            children: /* @__PURE__ */ e("span", { class: "lb-switch-track", children: /* @__PURE__ */ e("span", { class: "lb-switch-thumb" }) })
          }
        )
      ] }),
      /* @__PURE__ */ e("div", { class: "lb-row-top", children: [
        /* @__PURE__ */ e("span", { class: "lb-badge lb-num", "data-tone": "accent", children: [
          "正文样式段落 ",
          t.appliedParagraphCount
        ] }),
        /* @__PURE__ */ e("span", { class: "lb-badge lb-num", children: [
          "安全跳过楼层 ",
          t.skippedMessageCount
        ] }),
        /* @__PURE__ */ e("span", { class: "lb-badge", "data-tone": _e, children: $n(t.registrationStatus) }),
        /* @__PURE__ */ e("span", { class: "lb-badge", children: [
          "字形证据：",
          ke(t.glyphEvidence)
        ] })
      ] }),
      /* @__PURE__ */ e("div", { class: "lb-field", children: [
        /* @__PURE__ */ e("label", { class: "lb-label", for: "lb-body-font", children: [
          /* @__PURE__ */ e("span", { children: "正文字体（本机上传）" }),
          /* @__PURE__ */ e("span", { class: "lb-hint", children: [
            "当前生效：",
            t.userEnabled && O ? O.displayName : "跟随主题"
          ] })
        ] }),
        /* @__PURE__ */ e(
          "select",
          {
            id: "lb-body-font",
            class: "lb-select",
            value: t.requestedFontId ?? "",
            disabled: !D || !t.userEnabled,
            onChange: (h) => void ve(h),
            children: [
              /* @__PURE__ */ e("option", { value: "", children: "跟随主题" }),
              t.fonts.map((h) => /* @__PURE__ */ e("option", { value: h.id, children: [
                h.displayName,
                " (",
                h.format.toUpperCase(),
                " · ",
                xe(h.sizeBytes),
                ")"
              ] }, h.id))
            ]
          }
        ),
        t.userEnabled ? null : /* @__PURE__ */ e("span", { class: "lb-hint", children: "请先开启上方「启用安心字体」开关，再配置正文字体、五层排版与沉浸阅读。" })
      ] }),
      t.registrationError ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "danger", children: [
        /* @__PURE__ */ e("span", { class: "lb-banner-title", children: O && de && O.id !== de.id ? `切换至「${de.displayName}」失败，当前仍保持「${O.displayName}」生效` : "字体注册未完成" }),
        /* @__PURE__ */ e("span", { children: K(t.registrationError) })
      ] }) : null,
      R ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "danger", role: "alert", children: [
        /* @__PURE__ */ e("span", { class: "lb-banner-title", children: "排版操作未成功" }),
        /* @__PURE__ */ e("span", { children: R })
      ] }) : null,
      /* @__PURE__ */ e("div", { class: "lb-form-grid", children: [
        /* @__PURE__ */ e("div", { class: "lb-field", children: [
          /* @__PURE__ */ e("label", { class: "lb-label", for: "lb-font-size", children: [
            /* @__PURE__ */ e("span", { children: "正文字号 (px)" }),
            /* @__PURE__ */ e("span", { class: "lb-hint lb-num", children: [
              Y.fontSizeMinPx,
              "–",
              Y.fontSizeMaxPx,
              "，留空跟随主题"
            ] })
          ] }),
          /* @__PURE__ */ e(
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
              value: u,
              "aria-invalid": f !== null,
              onInput: (h) => c(h.currentTarget.value),
              onBlur: () => void ge(u),
              onKeyDown: (h) => {
                h.key === "Enter" && ge(u);
              }
            }
          ),
          f ? /* @__PURE__ */ e("span", { class: "lb-hint", style: { color: "var(--lb-danger)" }, children: f }) : null
        ] }),
        /* @__PURE__ */ e("div", { class: "lb-field", children: [
          /* @__PURE__ */ e("label", { class: "lb-label", for: "lb-line-height", children: [
            /* @__PURE__ */ e("span", { children: "正文行高 (倍)" }),
            /* @__PURE__ */ e("span", { class: "lb-hint lb-num", children: [
              Y.lineHeightMin,
              "–",
              Y.lineHeightMax,
              "，留空跟随主题"
            ] })
          ] }),
          /* @__PURE__ */ e(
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
              "aria-invalid": C !== null,
              onInput: (h) => o(h.currentTarget.value),
              onBlur: () => void ue(b),
              onKeyDown: (h) => {
                h.key === "Enter" && ue(b);
              }
            }
          ),
          C ? /* @__PURE__ */ e("span", { class: "lb-hint", style: { color: "var(--lb-danger)" }, children: C }) : null
        ] })
      ] }),
      /* @__PURE__ */ e("div", { class: "lb-field", children: [
        /* @__PURE__ */ e("div", { class: "lb-label", children: [
          /* @__PURE__ */ e("span", { children: "纯文本样例预览" }),
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              class: "lb-btn",
              onClick: async () => {
                const h = i.current();
                if (!h) return;
                _(null);
                const w = await h.resetTypographyStyle();
                d.current && (w.ok || _(K(w.error)));
              },
              children: "重置排版"
            }
          )
        ] }),
        /* @__PURE__ */ e("div", { class: "lb-preview-box", style: k, children: t.previewText })
      ] })
    ] }),
    /* @__PURE__ */ e("section", { class: "lb-card", "aria-label": "五层安全字体排版", children: [
      /* @__PURE__ */ e("div", { class: "lb-card-head", children: [
        /* @__PURE__ */ e("div", { children: [
          /* @__PURE__ */ e("h2", { class: "lb-card-title", children: "五层安全字体栈（本页生效）" }),
          /* @__PURE__ */ e("p", { class: "lb-card-desc", children: "L3 对话与 L5 自定义仅处理终态无选区的纯文本单段，流式生成、编辑、混排与互动卡自动保守退让，撤回零残留。" })
        ] }),
        A ? /* @__PURE__ */ e("span", { class: "lb-badge", "data-tone": "accent", children: "应用中…" }) : null
      ] }),
      L ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "danger", role: "alert", children: L }) : null,
      /* @__PURE__ */ e("div", { class: "lb-list", role: "list", children: [
        /* @__PURE__ */ e("div", { class: "lb-row", role: "listitem", children: [
          /* @__PURE__ */ e("div", { class: "lb-row-main", children: [
            /* @__PURE__ */ e("div", { class: "lb-row-top", children: [
              /* @__PURE__ */ e("label", { style: { display: "inline-flex", alignItems: "center", gap: "6px", cursor: "pointer" }, children: [
                /* @__PURE__ */ e(
                  "input",
                  {
                    type: "checkbox",
                    checked: t.layers.global.enabled,
                    disabled: !t.userEnabled || A,
                    onChange: (h) => void ae((w) => ({
                      ...w,
                      global: { ...w.global, enabled: h.currentTarget.checked }
                    }))
                  }
                ),
                /* @__PURE__ */ e("span", { class: "lb-row-name", children: "L1 界面安全回退" })
              ] }),
              t.layers.global.font.kind === "local" ? /* @__PURE__ */ e("span", { class: "lb-badge", children: [
                "证据：",
                ke(t.layerEvidence.global)
              ] }) : null
            ] }),
            /* @__PURE__ */ e("span", { class: "lb-hint", children: "仅匹配安全标题、作者名与合格正文，不替换全部界面或图标字体。" })
          ] }),
          /* @__PURE__ */ e("div", { class: "lb-row-actions", children: /* @__PURE__ */ e(
            "select",
            {
              "aria-label": "L1 界面回退字体",
              class: "lb-select",
              value: Pe(t.layers.global.font),
              disabled: !t.userEnabled || A,
              onChange: (h) => {
                const w = Re(h.currentTarget.value, !1);
                ae((E) => ({ ...E, global: { ...E.global, font: w } }));
              },
              children: ye(!1)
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
                    checked: t.layers.body.enabled,
                    disabled: !t.userEnabled || A,
                    onChange: (h) => void ae((w) => ({
                      ...w,
                      body: { ...w.body, enabled: h.currentTarget.checked }
                    }))
                  }
                ),
                /* @__PURE__ */ e("span", { class: "lb-row-name", children: "L2 合格普通正文" })
              ] }),
              t.layers.body.font?.kind === "local" ? /* @__PURE__ */ e("span", { class: "lb-badge", children: [
                "证据：",
                ke(t.layerEvidence.body)
              ] }) : null
            ] }),
            /* @__PURE__ */ e("span", { class: "lb-hint", children: "默认唯一开启层；字号与行高仅在正文层开启时生效。" })
          ] }),
          /* @__PURE__ */ e("div", { class: "lb-row-actions", children: /* @__PURE__ */ e(
            "select",
            {
              "aria-label": "L2 正文字体绑定",
              class: "lb-select",
              value: Pe(t.layers.body.font),
              disabled: !t.userEnabled || A,
              onChange: (h) => {
                const w = Re(h.currentTarget.value, !0);
                ae((E) => ({ ...E, body: { ...E.body, font: w } }));
              },
              children: ye(!0)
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
                    checked: t.layers.dialogue.enabled,
                    disabled: !t.userEnabled || A,
                    onChange: (h) => void ae((w) => ({
                      ...w,
                      dialogue: { ...w.dialogue, enabled: h.currentTarget.checked }
                    }))
                  }
                ),
                /* @__PURE__ */ e("span", { class: "lb-row-name", children: "L3 对话引号（“” ‘’ 「」 『』 «»）" })
              ] }),
              /* @__PURE__ */ e("label", { style: { display: "inline-flex", alignItems: "center", gap: "4px", fontSize: "12px" }, children: [
                /* @__PURE__ */ e(
                  "input",
                  {
                    type: "checkbox",
                    checked: t.layers.dialogue.bold,
                    disabled: !t.userEnabled || A,
                    onChange: (h) => void ae((w) => ({
                      ...w,
                      dialogue: { ...w.dialogue, bold: h.currentTarget.checked }
                    }))
                  }
                ),
                "加粗 (600)"
              ] }),
              t.layers.dialogue.font.kind === "local" ? /* @__PURE__ */ e("span", { class: "lb-badge", children: [
                "证据：",
                ke(t.layerEvidence.dialogue)
              ] }) : null
            ] }),
            /* @__PURE__ */ e("span", { class: "lb-hint", children: "含界定符，不跨段不嵌套，单段超 16,384 字符或 96 处匹配自动退让。" })
          ] }),
          /* @__PURE__ */ e("div", { class: "lb-row-actions", children: /* @__PURE__ */ e(
            "select",
            {
              "aria-label": "L3 对话引号字体",
              class: "lb-select",
              value: Pe(t.layers.dialogue.font),
              disabled: !t.userEnabled || A,
              onChange: (h) => {
                const w = Re(h.currentTarget.value, !1);
                ae((E) => ({ ...E, dialogue: { ...E.dialogue, font: w } }));
              },
              children: ye(!1)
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
                  checked: t.layers.unicode.enabled,
                  disabled: !t.userEnabled || A,
                  onChange: (h) => void ae((w) => ({
                    ...w,
                    unicode: { ...w.unicode, enabled: h.currentTarget.checked }
                  }))
                }
              ),
              /* @__PURE__ */ e("span", { class: "lb-row-name", children: "L4 Unicode 多语种分字栈" })
            ] }),
            /* @__PURE__ */ e("span", { class: "lb-hint", children: "按 CJK / 拉丁 / 数字与标点优先于正文栈，零额外 DOM 切分。" })
          ] }),
          /* @__PURE__ */ e("div", { class: "lb-form-grid", style: { marginTop: "6px" }, children: [
            /* @__PURE__ */ e("div", { class: "lb-field", children: [
              /* @__PURE__ */ e("label", { class: "lb-label", for: "lb-u-cjk", children: [
                /* @__PURE__ */ e("span", { children: "中文 CJK" }),
                t.layers.unicode.cjk.kind === "local" ? /* @__PURE__ */ e("span", { class: "lb-hint", children: ke(t.layerEvidence.cjk) }) : null
              ] }),
              /* @__PURE__ */ e(
                "select",
                {
                  id: "lb-u-cjk",
                  class: "lb-select",
                  value: Pe(t.layers.unicode.cjk),
                  disabled: !t.userEnabled || A,
                  onChange: (h) => {
                    const w = Re(h.currentTarget.value, !1);
                    ae((E) => ({ ...E, unicode: { ...E.unicode, cjk: w } }));
                  },
                  children: ye(!1)
                }
              )
            ] }),
            /* @__PURE__ */ e("div", { class: "lb-field", children: [
              /* @__PURE__ */ e("label", { class: "lb-label", for: "lb-u-latin", children: [
                /* @__PURE__ */ e("span", { children: "拉丁 Latin" }),
                t.layers.unicode.latin.kind === "local" ? /* @__PURE__ */ e("span", { class: "lb-hint", children: ke(t.layerEvidence.latin) }) : null
              ] }),
              /* @__PURE__ */ e(
                "select",
                {
                  id: "lb-u-latin",
                  class: "lb-select",
                  value: Pe(t.layers.unicode.latin),
                  disabled: !t.userEnabled || A,
                  onChange: (h) => {
                    const w = Re(h.currentTarget.value, !1);
                    ae((E) => ({ ...E, unicode: { ...E.unicode, latin: w } }));
                  },
                  children: ye(!1)
                }
              )
            ] }),
            /* @__PURE__ */ e("div", { class: "lb-field", children: [
              /* @__PURE__ */ e("label", { class: "lb-label", for: "lb-u-digits", children: [
                /* @__PURE__ */ e("span", { children: "数字与标点 Digits" }),
                t.layers.unicode.digits.kind === "local" ? /* @__PURE__ */ e("span", { class: "lb-hint", children: ke(t.layerEvidence.digits) }) : null
              ] }),
              /* @__PURE__ */ e(
                "select",
                {
                  id: "lb-u-digits",
                  class: "lb-select",
                  value: Pe(t.layers.unicode.digits),
                  disabled: !t.userEnabled || A,
                  onChange: (h) => {
                    const w = Re(h.currentTarget.value, !1);
                    ae((E) => ({ ...E, unicode: { ...E.unicode, digits: w } }));
                  },
                  children: ye(!1)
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
                  checked: t.layers.custom.enabled,
                  disabled: !t.userEnabled || A,
                  onChange: (h) => void ae((w) => ({
                    ...w,
                    custom: {
                      ...w.custom,
                      enabled: h.currentTarget.checked,
                      open: q,
                      close: j
                    }
                  }))
                }
              ),
              /* @__PURE__ */ e("span", { class: "lb-row-name", children: "L5 自定义界定符（字面匹配，无正则）" })
            ] }),
            t.layers.custom.font.kind === "local" ? /* @__PURE__ */ e("span", { class: "lb-badge", children: [
              "证据：",
              ke(t.layerEvidence.custom)
            ] }) : null
          ] }),
          /* @__PURE__ */ e("div", { class: "lb-toolbar", style: { marginTop: "6px" }, children: [
            /* @__PURE__ */ e(
              "input",
              {
                type: "text",
                class: "lb-input lb-num",
                "aria-label": "自定义起始界定符",
                placeholder: "起始符（如 【 或 *）",
                maxLength: 16,
                style: { width: "110px", flex: "0 0 auto" },
                value: q,
                disabled: !t.userEnabled || A,
                onInput: (h) => T(h.currentTarget.value)
              }
            ),
            /* @__PURE__ */ e(
              "input",
              {
                type: "text",
                class: "lb-input lb-num",
                "aria-label": "自定义结束界定符",
                placeholder: "结束符（如 】 或 *）",
                maxLength: 16,
                style: { width: "110px", flex: "0 0 auto" },
                value: j,
                disabled: !t.userEnabled || A,
                onInput: (h) => X(h.currentTarget.value)
              }
            ),
            /* @__PURE__ */ e(
              "select",
              {
                "aria-label": "L5 自定义界定符字体",
                class: "lb-select",
                style: { flex: "1 1 140px" },
                value: Pe(t.layers.custom.font),
                disabled: !t.userEnabled || A,
                onChange: (h) => {
                  const w = Re(h.currentTarget.value, !1);
                  ae((E) => ({
                    ...E,
                    custom: { ...E.custom, font: w, open: q, close: j }
                  }));
                },
                children: ye(!1)
              }
            ),
            /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                class: "lb-btn",
                disabled: !t.userEnabled || A,
                onClick: () => void ae((h) => ({
                  ...h,
                  custom: { ...h.custom, open: q, close: j }
                })),
                children: "应用界定符"
              }
            )
          ] }),
          /* @__PURE__ */ e("span", { class: "lb-hint", children: "两端各 1–16 个 Unicode 标点或符号，禁止 < > \\，同起点自定义优先于引号。" })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e("section", { class: "lb-card", "aria-label": "沉浸阅读模式与预设", children: [
      /* @__PURE__ */ e("div", { class: "lb-card-head", children: [
        /* @__PURE__ */ e("div", { children: [
          /* @__PURE__ */ e("h2", { class: "lb-card-title", children: "沉浸阅读模式（本页生效）" }),
          /* @__PURE__ */ e("p", { class: "lb-card-desc", children: "仅施加轻舟自有样式类，绝不删除宿主 DOM，也不覆盖宿主配色；关闭安心字体总开关即撤除。" })
        ] }),
        /* @__PURE__ */ e("span", { class: "lb-badge", "data-tone": t.reading.preset !== "default" ? "accent" : void 0, children: [
          "基准预设：",
          It(t.reading.preset)
        ] })
      ] }),
      S ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "danger", role: "alert", children: S }) : null,
      /* @__PURE__ */ e("div", { class: "lb-toolbar", role: "group", "aria-label": "沉浸阅读预设", children: dl.map((h) => /* @__PURE__ */ e(
        "button",
        {
          type: "button",
          class: "lb-btn",
          "data-variant": t.reading.preset === h.id ? "primary" : void 0,
          "aria-pressed": t.reading.preset === h.id,
          title: h.desc,
          disabled: !t.userEnabled,
          onClick: () => Ae(h.id),
          children: It(h.id)
        },
        h.id
      )) }),
      /* @__PURE__ */ e("div", { class: "lb-form-grid", children: [
        /* @__PURE__ */ e("div", { class: "lb-field", children: [
          /* @__PURE__ */ e("label", { class: "lb-label", for: "lb-reading-gap", children: [
            /* @__PURE__ */ e("span", { children: "段落间距 (em)" }),
            /* @__PURE__ */ e("span", { class: "lb-hint lb-num", children: "0.4–2.0，留空跟随宿主" })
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
              placeholder: "跟随宿主",
              value: ie,
              disabled: !t.userEnabled,
              onInput: (h) => U(h.currentTarget.value),
              onBlur: () => Te(ie),
              onKeyDown: (h) => {
                h.key === "Enter" && Te(ie);
              }
            }
          )
        ] }),
        /* @__PURE__ */ e("div", { class: "lb-field", children: [
          /* @__PURE__ */ e("label", { class: "lb-label", for: "lb-reading-width", children: [
            /* @__PURE__ */ e("span", { children: "最大阅读宽 (px)" }),
            /* @__PURE__ */ e("span", { class: "lb-hint lb-num", children: "560–960，留空跟随宿主" })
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
              placeholder: "跟随宿主",
              value: ce,
              disabled: !t.userEnabled,
              onInput: (h) => be(h.currentTarget.value),
              onBlur: () => $e(ce),
              onKeyDown: (h) => {
                h.key === "Enter" && $e(ce);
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
              checked: t.reading.indent,
              disabled: !t.userEnabled,
              onChange: (h) => he({ indent: h.currentTarget.checked })
            }
          ),
          /* @__PURE__ */ e("span", { children: "首行缩进 2em" })
        ] }),
        /* @__PURE__ */ e("label", { style: { display: "inline-flex", alignItems: "center", gap: "6px", cursor: "pointer" }, children: [
          /* @__PURE__ */ e(
            "input",
            {
              type: "checkbox",
              checked: t.reading.compactAvatar,
              disabled: !t.userEnabled,
              onChange: (h) => he({ compactAvatar: h.currentTarget.checked })
            }
          ),
          /* @__PURE__ */ e("span", { children: "紧凑头像" })
        ] }),
        /* @__PURE__ */ e("label", { style: { display: "inline-flex", alignItems: "center", gap: "6px", cursor: "pointer" }, children: [
          /* @__PURE__ */ e(
            "input",
            {
              type: "checkbox",
              checked: t.reading.hideTimestamp,
              disabled: !t.userEnabled,
              onChange: (h) => he({ hideTimestamp: h.currentTarget.checked })
            }
          ),
          /* @__PURE__ */ e("span", { children: "隐藏非必要时间戳" })
        ] }),
        /* @__PURE__ */ e("label", { style: { display: "inline-flex", alignItems: "center", gap: "6px", cursor: "pointer" }, children: [
          /* @__PURE__ */ e(
            "input",
            {
              type: "checkbox",
              checked: t.reading.softBorder,
              disabled: !t.userEnabled,
              onChange: (h) => he({ softBorder: h.currentTarget.checked })
            }
          ),
          /* @__PURE__ */ e("span", { children: "弱化消息边框" })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e("section", { id: "lb-font-library", class: "lb-card", "aria-label": "本机字体库", children: [
      /* @__PURE__ */ e("div", { class: "lb-card-head", children: [
        /* @__PURE__ */ e("div", { children: [
          /* @__PURE__ */ e("h2", { class: "lb-card-title", children: "本机字体库（仅存当前账户分区）" }),
          /* @__PURE__ */ e("p", { class: "lb-card-desc", children: [
            "支持 ",
            Y.fontAllowedExtensions.join(" / "),
            "，单文件上限 30 MiB，按需注册、关闭即撤引用。"
          ] })
        ] }),
        /* @__PURE__ */ e("div", { children: [
          /* @__PURE__ */ e(
            "input",
            {
              ref: r,
              type: "file",
              accept: Y.fontAllowedExtensions.join(","),
              class: "lb-sr-only",
              tabIndex: -1,
              onChange: (h) => void pe(h)
            }
          ),
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              class: "lb-btn",
              "data-variant": "primary",
              disabled: !D || t.txStatus.status === "uploading" || t.txStatus.status === "deleting",
              onClick: () => r.current?.click(),
              children: t.txStatus.status === "uploading" ? "上传校验中…" : "上传本地字体"
            }
          )
        ] })
      ] }),
      D ? null : /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "warn", children: In(t.account) }),
      H ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "danger", role: "alert", children: [
        /* @__PURE__ */ e("span", { class: "lb-banner-title", children: "字体库操作未受理" }),
        /* @__PURE__ */ e("span", { children: H })
      ] }) : t.txStatus.status === "failed" ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "danger", role: "alert", children: [
        /* @__PURE__ */ e("span", { class: "lb-banner-title", children: t.txStatus.action === "upload" ? "上传字体失败" : "删除字体失败" }),
        /* @__PURE__ */ e("span", { children: K(t.txStatus.error) })
      ] }) : t.txStatus.status === "succeeded" ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "success", children: t.txStatus.action === "upload" ? "字体已通过校验并写入本机字体库，开启「启用安心字体」后即可在上方下拉中选择使用。" : "已从本机字体库删除该字体。" }) : null,
      t.fonts.length === 0 ? /* @__PURE__ */ e("div", { class: "lb-empty", children: "当前账户尚未上传本机字体文件。" }) : /* @__PURE__ */ e("div", { class: "lb-list", role: "list", children: t.fonts.map((h) => {
        const w = bl(t.layers, h.id);
        return /* @__PURE__ */ e("div", { class: "lb-row", role: "listitem", children: [
          /* @__PURE__ */ e("div", { class: "lb-row-main", children: /* @__PURE__ */ e("div", { class: "lb-row-top", children: [
            /* @__PURE__ */ e("span", { class: "lb-row-name", children: h.displayName }),
            /* @__PURE__ */ e("span", { class: "lb-badge", children: h.format.toUpperCase() }),
            /* @__PURE__ */ e("span", { class: "lb-badge lb-num", children: xe(h.sizeBytes) }),
            t.appliedFontId === h.id && t.userEnabled ? /* @__PURE__ */ e("span", { class: "lb-badge", "data-tone": "success", children: "当前生效" }) : null,
            w ? /* @__PURE__ */ e("span", { class: "lb-badge", "data-tone": "accent", children: "分层已绑定" }) : null
          ] }) }),
          /* @__PURE__ */ e("div", { class: "lb-row-actions", children: /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              class: "lb-btn",
              "data-variant": "danger",
              disabled: !D || t.txStatus.status === "deleting",
              onClick: () => s(h, w),
              children: "删除"
            }
          ) })
        ] }, h.id);
      }) })
    ] })
  ] });
}
function wt(n) {
  const t = (l) => String(l).padStart(2, "0");
  return `${t(n.getHours())}:${t(n.getMinutes())}:${t(n.getSeconds())}`;
}
function hl(n) {
  const t = new Date(n), l = (a) => String(a).padStart(2, "0");
  return `${t.getFullYear()}-${l(t.getMonth() + 1)}-${l(t.getDate())} ${wt(t)}`;
}
function ht(n) {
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
function fl(n) {
  return n === "overwrite" ? "覆盖前备份" : n === "import" ? "导入备份" : "清理备份";
}
function ml(n) {
  const l = [`${{
    recycle: "移入回收站",
    restore: "从回收站还原",
    purge: "永久删除回收站记录",
    clear_bucket: "清理缓存桶",
    export: "准备导出",
    import: "导入回收站"
  }[n.kind]}：完成 ${n.completed}/${n.requested}`];
  return n.backedUp > 0 && l.push(`已校验备份 ${n.backedUp} 条`), n.skipped && l.push("冲突项已跳过"), n.failed && l.push(`失败原因：${an(n.failed)}`), l.join(" · ");
}
function gl(n) {
  const { state: t, getActions: l, exportPayload: a, onClearExportPayload: s } = n, [r, i] = N("localStorage"), [p, d] = N(t.searchQuery), [u, c] = N([]), [b, o] = N([]), [f, g] = N(!1), [C, y] = N(""), [R, _] = N(!1), [L, M] = N(
    null
  ), A = P(null), $ = P(!1), S = P(!1), x = P(l), H = P(t.searchQuery), I = P(t.scanGeneration), F = P(s), V = P(!0);
  x.current = l, F.current = s, Q(() => (V.current = !0, () => {
    V.current = !1, y(""), F.current();
  }), []), Q(() => {
    I.current !== t.scanGeneration && (I.current = t.scanGeneration, c([]));
  }, [t.scanGeneration]), Q(() => {
    const v = new Set(t.vault.map((D) => D.id));
    o((D) => D.filter((O) => v.has(O)));
  }, [t.vault]), Q(() => {
    H.current !== t.searchQuery && (H.current = t.searchQuery, $.current || d(t.searchQuery));
  }, [t.searchQuery]);
  const q = xt((v) => {
    if (A.current?.(), A.current = null, !v) return;
    const D = () => {
      $.current = !0;
    }, O = () => {
      $.current = !1;
      const de = v.value;
      d(de), x.current()?.setStorageSearchQuery(de);
    };
    v.addEventListener("compositionstart", D), v.addEventListener("compositionend", O), A.current = () => {
      v.removeEventListener("compositionstart", D), v.removeEventListener("compositionend", O);
    };
  }, []);
  Q(() => {
    !S.current && t.scanStatus === "idle" && (S.current = !0, x.current()?.rescanStorageCheckup());
  }, [t.scanStatus]);
  const T = async (v) => {
    const D = x.current();
    if (!D) return;
    M(null);
    const O = await D.inspectDomain(v);
    V.current && (O.ok || M({ tone: "warn", text: K(O.error) }));
  }, j = (v) => {
    i(v), M(null), v === "databases" && t.phases.databases === "idle" && T("databases"), v === "buckets" && t.phases.buckets === "idle" && T("buckets"), v === "vault" && t.phases.vault === "idle" && T("vault");
  }, X = (v) => {
    c((D) => D.includes(v) ? D.filter((O) => O !== v) : [...D, v]);
  }, ie = (v) => {
    o((D) => D.includes(v) ? D.filter((O) => O !== v) : [...D, v]);
  }, U = async (v) => {
    const D = x.current();
    if (!D) return;
    M(null);
    const O = await D.previewCleanup(v);
    V.current && (O.ok ? v.kind === "import" && (y(""), g(!1)) : M({ tone: "danger", text: K(O.error) }));
  }, ce = () => {
    if (a)
      try {
        const v = new Blob([a.json], { type: a.mime }), D = URL.createObjectURL(v), O = document.createElement("a");
        O.href = D, O.download = a.fileName, O.rel = "noopener", O.style.display = "none", document.body.appendChild(O), O.click(), O.remove(), URL.revokeObjectURL(D), M({ tone: "info", text: `已发起文件下载（${a.fileName}），请在浏览器下载记录确认。` });
      } catch {
        M({ tone: "warn", text: "浏览器拦截了下载，请改用「系统分享」「复制 JSON」或「纯文本预览」。" });
      }
  }, be = async () => {
    if (!a) return;
    const v = typeof navigator < "u" ? navigator : null;
    if (!v || typeof v.share != "function") {
      M({ tone: "warn", text: "当前浏览器不支持系统分享，请改用文件下载或复制 JSON。" });
      return;
    }
    try {
      const D = new File([a.json], a.fileName, { type: a.mime });
      typeof v.canShare == "function" && v.canShare({ files: [D] }) ? await v.share({ files: [D], title: a.fileName }) : await v.share({ title: a.fileName, text: a.json }), V.current && M({ tone: "info", text: "系统分享面板已完成交接，请核对目标应用是否已保存文件。" });
    } catch (D) {
      if (!V.current) return;
      const O = D instanceof Error && D.name === "AbortError";
      M({
        tone: "warn",
        text: O ? "已取消系统分享（未保存至站外）。" : "系统分享失败，请改用文件下载或复制 JSON。"
      });
    }
  }, G = async () => {
    if (a)
      try {
        await navigator.clipboard.writeText(a.json), V.current && M({ tone: "info", text: "已复制备份 JSON 到剪贴板，请自行粘贴保存至备忘录或文件。" });
      } catch {
        V.current && M({ tone: "warn", text: "剪贴板写入受限，请点「展开纯文本」手动全选复制。" });
      }
  }, Z = t.filteredItems.filter((v) => !v.protected).map((v) => v.key), fe = new Set(u), me = new Set(b);
  return /* @__PURE__ */ e(le, { children: [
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
              onClick: () => void x.current()?.rescanStorageCheckup(),
              children: t.scanStatus === "scanning" ? "扫描中…" : "重新扫描"
            }
          ),
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              class: "lb-btn",
              disabled: t.phases.dom === "scanning",
              onClick: () => void T("dom"),
              children: t.phases.dom === "scanning" ? "统计中…" : "页面 DOM 统计"
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ e("div", { class: "lb-metrics", children: [
        /* @__PURE__ */ e("div", { class: "lb-metric", children: [
          /* @__PURE__ */ e("span", { class: "lb-metric-label", children: "LocalStorage（键数与文本估值）" }),
          t.localStorageMetric.status === "ready" ? /* @__PURE__ */ e(le, { children: [
            /* @__PURE__ */ e("span", { class: "lb-metric-val lb-num", children: [
              "约 ",
              xe(t.localStorageMetric.approxTextBytes)
            ] }),
            /* @__PURE__ */ e("span", { class: "lb-metric-sub lb-num", children: [
              "共 ",
              t.localStorageMetric.keyCount,
              " 个键"
            ] })
          ] }) : /* @__PURE__ */ e(le, { children: [
            /* @__PURE__ */ e("span", { class: "lb-metric-val", style: { color: "var(--lb-danger)" }, children: "读取受限" }),
            /* @__PURE__ */ e("span", { class: "lb-metric-sub", children: K(t.localStorageMetric.error) })
          ] })
        ] }),
        /* @__PURE__ */ e("div", { class: "lb-metric", children: [
          /* @__PURE__ */ e("span", { class: "lb-metric-label", children: "站点总存储估算（浏览器 StorageManager）" }),
          t.siteEstimateMetric.status === "ready" ? /* @__PURE__ */ e(le, { children: [
            /* @__PURE__ */ e("span", { class: "lb-metric-val lb-num", children: xe(t.siteEstimateMetric.usageBytes) }),
            /* @__PURE__ */ e("span", { class: "lb-metric-sub lb-num", children: t.siteEstimateMetric.quotaBytes !== null ? `配额估算 ${xe(t.siteEstimateMetric.quotaBytes)}` : "浏览器未提供总配额" })
          ] }) : /* @__PURE__ */ e(le, { children: [
            /* @__PURE__ */ e("span", { class: "lb-metric-val", children: "不可用" }),
            /* @__PURE__ */ e("span", { class: "lb-metric-sub", children: t.siteEstimateMetric.error ? K(t.siteEstimateMetric.error) : "当前环境未开放接口" })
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
        t.scannedAtMs !== null ? t.scanStatus === "error" || t.lastError !== null ? `上次成功扫描：${wt(new Date(t.scannedAtMs))} · ` : `快照时间：${wt(new Date(t.scannedAtMs))}（点「重新扫描」更新） · ` : "",
        t.scopeNote
      ] }) }),
      /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "warn", role: "note", children: [
        /* @__PURE__ */ e("span", { class: "lb-banner-title", children: "安全回收站（SafeVault）边界提示" }),
        /* @__PURE__ */ e("span", { children: "回收站位于同站 IndexedDB。清空浏览器站点数据会连同保险箱一起删除，重要数据请导出并妥善保管。" })
      ] }),
      t.lastError ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "danger", children: K(t.lastError) }) : null,
      t.lastReceipt ? /* @__PURE__ */ e(
        "div",
        {
          class: "lb-banner",
          "data-tone": t.lastReceipt.failed ? "warn" : "success",
          role: "status",
          children: [
            /* @__PURE__ */ e("span", { class: "lb-banner-title", children: "最近一次操作回执" }),
            /* @__PURE__ */ e("span", { children: [
              ml(t.lastReceipt),
              "（请按需手动刷新受影响域以核对最新状态）。"
            ] })
          ]
        }
      ) : null,
      L ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": L.tone, role: "status", children: L.text }) : null
    ] }),
    a ? /* @__PURE__ */ e("section", { class: "lb-card", "aria-label": "站外备份导出通道", children: [
      /* @__PURE__ */ e("div", { class: "lb-card-head", children: [
        /* @__PURE__ */ e("div", { children: [
          /* @__PURE__ */ e("h2", { class: "lb-card-title", children: [
            "导出载荷已就绪（",
            a.fileName,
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
              _(!1), s();
            },
            children: "释放导出载荷"
          }
        )
      ] }),
      /* @__PURE__ */ e("div", { class: "lb-toolbar", children: [
        /* @__PURE__ */ e("button", { type: "button", class: "lb-btn", "data-variant": "primary", onClick: ce, children: "下载备份文件" }),
        /* @__PURE__ */ e("button", { type: "button", class: "lb-btn", onClick: () => void be(), children: "系统分享" }),
        /* @__PURE__ */ e("button", { type: "button", class: "lb-btn", onClick: () => void G(), children: "复制 JSON" }),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            class: "lb-btn",
            onClick: () => _((v) => !v),
            children: R ? "收起纯文本" : "展开纯文本预览"
          }
        )
      ] }),
      R ? /* @__PURE__ */ e(
        "textarea",
        {
          readOnly: !0,
          class: "lb-input",
          style: { minHeight: "140px", padding: "10px", fontFamily: "ui-monospace, monospace", fontSize: "12px" },
          "aria-label": "导出备份纯文本预览",
          value: a.json
        }
      ) : null
    ] }) : null,
    /* @__PURE__ */ e("section", { class: "lb-card", "aria-label": "四域存储视图", children: [
      /* @__PURE__ */ e("div", { class: "lb-seg", role: "tablist", "aria-label": "存储域切换", children: [
        { id: "localStorage", label: "LocalStorage" },
        { id: "databases", label: "IndexedDB" },
        { id: "buckets", label: "CacheStorage" },
        { id: "vault", label: `回收站 (${t.vault.length})` }
      ].map((v) => /* @__PURE__ */ e(
        "button",
        {
          type: "button",
          role: "tab",
          "aria-selected": r === v.id,
          "aria-pressed": r === v.id,
          class: "lb-seg-btn",
          onClick: () => j(v.id),
          children: v.label
        },
        v.id
      )) }),
      r === "localStorage" ? /* @__PURE__ */ e(le, { children: [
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
              ref: q,
              id: "lb-storage-search",
              type: "search",
              class: "lb-input",
              placeholder: "输入键名片段筛选…",
              value: p,
              onInput: (v) => {
                const D = v.currentTarget.value;
                d(D), !$.current && !v.isComposing && x.current()?.setStorageSearchQuery(D);
              }
            }
          ) })
        ] }),
        Z.length > 0 ? /* @__PURE__ */ e("div", { class: "lb-toolbar", children: [
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              class: "lb-btn",
              onClick: () => c(Z.slice(0, 1e3)),
              children: [
                "全选当前可删项（",
                Z.length,
                "）"
              ]
            }
          ),
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              class: "lb-btn",
              disabled: u.length === 0,
              onClick: () => c([]),
              children: "清空勾选"
            }
          ),
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              class: "lb-btn",
              "data-variant": "danger",
              disabled: u.length === 0 || t.busy || t.scanStatus !== "ready",
              onClick: () => void U({
                kind: "recycle",
                keys: u,
                scanGeneration: t.scanGeneration
              }),
              children: [
                "备份并移入回收站（已选 ",
                u.length,
                "）"
              ]
            }
          )
        ] }) : null,
        t.scanStatus === "scanning" ? /* @__PURE__ */ e("div", { class: "lb-empty", children: "正在读取站点键名快照…" }) : t.filteredItems.length === 0 ? /* @__PURE__ */ e("div", { class: "lb-empty", children: t.localStorageMetric.status !== "ready" ? "当前无法读取 LocalStorage。" : "没有匹配的键名记录。" }) : /* @__PURE__ */ e("div", { class: "lb-list", role: "list", children: t.filteredItems.map((v) => /* @__PURE__ */ e("div", { class: "lb-row", role: "listitem", children: [
          /* @__PURE__ */ e("div", { class: "lb-row-main", children: /* @__PURE__ */ e("div", { class: "lb-row-top", children: [
            v.protected ? /* @__PURE__ */ e("span", { class: "lb-badge", "data-tone": "warn", children: "受保护" }) : /* @__PURE__ */ e(
              "input",
              {
                type: "checkbox",
                "aria-label": `选择键 ${v.key}`,
                checked: fe.has(v.key),
                onChange: () => X(v.key)
              }
            ),
            /* @__PURE__ */ e("span", { class: "lb-row-key", children: v.key })
          ] }) }),
          /* @__PURE__ */ e("div", { class: "lb-row-actions", children: [
            /* @__PURE__ */ e("span", { class: "lb-badge", children: Hn(v.suspectedCategory) }),
            /* @__PURE__ */ e("span", { class: "lb-badge lb-num", "data-tone": "accent", children: [
              "约 ",
              xe(v.approxTextBytes)
            ] })
          ] })
        ] }, v.key)) })
      ] }) : null,
      r === "databases" ? /* @__PURE__ */ e(le, { children: [
        /* @__PURE__ */ e("div", { class: "lb-toolbar", children: [
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              class: "lb-btn",
              disabled: t.phases.databases === "scanning",
              onClick: () => void T("databases"),
              children: t.phases.databases === "scanning" ? "扫描中…" : "扫描 IndexedDB（3 秒超时保护）"
            }
          ),
          /* @__PURE__ */ e("span", { class: "lb-badge", children: [
            "状态：",
            ht(t.phases.databases)
          ] })
        ] }),
        /* @__PURE__ */ e("p", { class: "lb-hint", style: { margin: 0 }, children: "IndexedDB 仅做只读抽样估算（每表最多前 8 条外推），轻舟字体库与 SafeVault 保险箱受保护不抽样，不提供删库操作。" }),
        t.databases.length === 0 ? /* @__PURE__ */ e("div", { class: "lb-empty", children: t.phases.databases === "idle" ? "点击上方按钮开始抽样扫描。" : "未列出可读 IndexedDB 数据库。" }) : /* @__PURE__ */ e("div", { class: "lb-list", role: "list", children: t.databases.map((v) => /* @__PURE__ */ e("div", { class: "lb-row", role: "listitem", children: [
          /* @__PURE__ */ e("div", { class: "lb-row-main", children: [
            /* @__PURE__ */ e("span", { class: "lb-row-key", children: v.name }),
            /* @__PURE__ */ e("span", { class: "lb-hint", children: v.method === "protected" ? "受轻舟保护（未抽样，不可删除）" : v.method === "unavailable" ? "当前浏览器不可读取（非 0 字节）" : `抽样估算（样本 ${v.sampleCount} 条外推）` })
          ] }),
          /* @__PURE__ */ e("div", { class: "lb-row-actions", children: v.method === "sample" && v.approximateBytes !== null ? /* @__PURE__ */ e("span", { class: "lb-badge lb-num", "data-tone": "accent", children: [
            "抽样约 ",
            xe(v.approximateBytes)
          ] }) : /* @__PURE__ */ e("span", { class: "lb-badge", "data-tone": v.protected ? "warn" : "default", children: v.protected ? "受保护" : "不可读" }) })
        ] }, v.name)) })
      ] }) : null,
      r === "buckets" ? /* @__PURE__ */ e(le, { children: [
        /* @__PURE__ */ e("div", { class: "lb-toolbar", children: [
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              class: "lb-btn",
              disabled: t.phases.buckets === "scanning",
              onClick: () => void T("buckets"),
              children: t.phases.buckets === "scanning" ? "列出中…" : "列出 CacheStorage 缓存桶"
            }
          ),
          /* @__PURE__ */ e("span", { class: "lb-badge", children: [
            "状态：",
            ht(t.phases.buckets)
          ] })
        ] }),
        /* @__PURE__ */ e("p", { class: "lb-hint", style: { margin: 0 }, children: "缓存桶清理不进入回收站且不可逆；仅测量完成且未知项（opaque/超大/不可读）为 0 的桶允许发起清理预览。" }),
        t.buckets.length === 0 ? /* @__PURE__ */ e("div", { class: "lb-empty", children: t.phases.buckets === "idle" ? "点击上方按钮列出缓存桶。" : "当前站点没有 CacheStorage 缓存桶。" }) : /* @__PURE__ */ e("div", { class: "lb-list", role: "list", children: t.buckets.map((v) => /* @__PURE__ */ e("div", { class: "lb-row", role: "listitem", children: [
          /* @__PURE__ */ e("div", { class: "lb-row-main", children: [
            /* @__PURE__ */ e("span", { class: "lb-row-key", children: v.name }),
            /* @__PURE__ */ e("span", { class: "lb-hint lb-num", children: [
              "状态：",
              ht(v.phase),
              v.entries !== null ? ` · 条目 ${v.entries}` : "",
              v.knownBytes !== null ? ` · 已知约 ${xe(v.knownBytes)}` : "",
              v.unknownCount > 0 ? ` · 未知/不可读 ${v.unknownCount} 项` : ""
            ] })
          ] }),
          /* @__PURE__ */ e("div", { class: "lb-row-actions", children: [
            /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                class: "lb-btn",
                disabled: v.phase === "scanning" || t.busy,
                onClick: () => void x.current()?.measureBucket(v.name),
                children: v.phase === "scanning" ? "测量中…" : "测量体积"
              }
            ),
            /* @__PURE__ */ e(
              "button",
              {
                type: "button",
                class: "lb-btn",
                "data-variant": "danger",
                disabled: t.busy || v.phase !== "ready" || v.unknownCount > 0,
                onClick: () => void U({ kind: "clear_bucket", name: v.name }),
                children: "清理该桶（不可逆）"
              }
            )
          ] })
        ] }, v.name)) })
      ] }) : null,
      r === "vault" ? /* @__PURE__ */ e(le, { children: [
        /* @__PURE__ */ e("div", { class: "lb-toolbar", children: [
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              class: "lb-btn",
              disabled: t.phases.vault === "scanning",
              onClick: () => void T("vault"),
              children: t.phases.vault === "scanning" ? "加载中…" : "刷新回收站"
            }
          ),
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              class: "lb-btn",
              disabled: t.busy || t.vault.length === 0,
              onClick: () => void U({ kind: "export", ids: "all" }),
              children: "导出全部"
            }
          ),
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              class: "lb-btn",
              disabled: t.busy || b.length === 0,
              onClick: () => void U({ kind: "export", ids: b }),
              children: [
                "导出已选（",
                b.length,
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
              onClick: () => g((v) => !v),
              children: f ? "收起导入" : "导入备份 JSON"
            }
          ),
          /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              class: "lb-btn",
              "data-variant": "danger",
              disabled: t.busy || b.length === 0,
              onClick: () => void U({ kind: "purge", ids: b }),
              children: [
                "永久删除已选（",
                b.length,
                "）"
              ]
            }
          )
        ] }),
        f ? /* @__PURE__ */ e("div", { class: "lb-field", children: [
          /* @__PURE__ */ e("label", { class: "lb-label", for: "lb-vault-import", children: /* @__PURE__ */ e("span", { children: "粘贴轻舟导出的备份 JSON（校验后仅写入回收站，不直接改写 LocalStorage）" }) }),
          /* @__PURE__ */ e(
            "textarea",
            {
              id: "lb-vault-import",
              class: "lb-input",
              style: { minHeight: "110px", padding: "10px", fontFamily: "ui-monospace, monospace", fontSize: "12px" },
              placeholder: "粘贴备份 JSON…",
              value: C,
              onInput: (v) => y(v.currentTarget.value)
            }
          ),
          /* @__PURE__ */ e("div", { class: "lb-toolbar", children: /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              class: "lb-btn",
              "data-variant": "primary",
              disabled: t.busy || C.trim().length === 0,
              onClick: () => void U({ kind: "import", json: C }),
              children: "校验并预览导入"
            }
          ) })
        ] }) : null,
        t.vault.length === 0 ? /* @__PURE__ */ e("div", { class: "lb-empty", children: t.phases.vault === "scanning" ? "正在读取回收站…" : "回收站为空。" }) : /* @__PURE__ */ e("div", { class: "lb-list", role: "list", children: t.vault.map((v) => /* @__PURE__ */ e("div", { class: "lb-row", role: "listitem", children: [
          /* @__PURE__ */ e("div", { class: "lb-row-main", children: [
            /* @__PURE__ */ e("div", { class: "lb-row-top", children: [
              /* @__PURE__ */ e(
                "input",
                {
                  type: "checkbox",
                  "aria-label": `选择回收站记录 ${v.key}`,
                  checked: me.has(v.id),
                  onChange: () => ie(v.id)
                }
              ),
              /* @__PURE__ */ e("span", { class: "lb-row-key", children: v.key })
            ] }),
            /* @__PURE__ */ e("span", { class: "lb-hint lb-num", children: [
              fl(v.source),
              " · ",
              hl(v.deletedAtMs),
              " · 约",
              " ",
              xe(v.approxTextBytes)
            ] })
          ] }),
          /* @__PURE__ */ e("div", { class: "lb-row-actions", children: /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              class: "lb-btn",
              disabled: t.busy,
              onClick: () => void U({ kind: "restore", id: v.id }),
              children: "还原"
            }
          ) })
        ] }, v.id)) })
      ] }) : null
    ] })
  ] });
}
const vl = [
  "system",
  "worldInfo",
  "character",
  "history",
  "lastInput",
  "residual"
];
function Jt(n) {
  const t = new Date(n), l = (a) => String(a).padStart(2, "0");
  return `${l(t.getHours())}:${l(t.getMinutes())}:${l(t.getSeconds())}`;
}
function De(n) {
  return n === null || !Number.isFinite(n) ? "—" : n < 1e3 ? `${Math.round(n)} ms` : `${(n / 1e3).toFixed(2)} s`;
}
function Yt(n, t) {
  return n === null || !Number.isFinite(n) ? "—" : `${n.toFixed(1)} ${t}`;
}
function yl(n) {
  return n > 0 ? `+${n}` : String(n);
}
function xl(n) {
  return n === "ended" ? { text: "已结束", tone: "success" } : n === "stopped" ? { text: "已停止", tone: "warn" } : { text: "已中断", tone: "danger" };
}
function _l(n) {
  return n === "chat" ? "Chat 对话补全" : n === "text" ? "Text 文本补全" : "未知来源";
}
function wl(n) {
  const { state: t, getActions: l } = n, a = P(l);
  a.current = l;
  const [s, r] = N(null), [i, p] = N(null), [d, u] = N(null), c = t.rounds.find((g) => g.id === s) ?? t.rounds[0] ?? null, b = () => {
    const g = a.current();
    if (!g) return;
    p(null);
    const C = g.setTelemetryEnabled(!t.enabled);
    C.ok || p(
      C.error.code === "unsupported" ? "当前宿主未暴露可订阅的生成事件，遥测保持关闭。" : K(C.error)
    );
  }, o = () => {
    const g = a.current();
    if (!g) return;
    u(null);
    const C = g.setTrafficEnabled(!t.trafficEnabled);
    C.ok || u(
      C.error.code === "ownership_conflict" || C.error.code === "unsupported" ? "流量旁路暂不可接管，原请求不受影响。" : K(C.error)
    );
  }, f = () => {
    p(null), u(null), r(null), a.current()?.clearTelemetry();
  };
  return /* @__PURE__ */ e(le, { children: [
    /* @__PURE__ */ e("section", { class: "lb-card", "aria-label": "生成遥测与 Prompt 分桶归因", children: [
      /* @__PURE__ */ e("div", { class: "lb-switch-row", children: [
        /* @__PURE__ */ e("div", { children: [
          /* @__PURE__ */ e("h2", { class: "lb-card-title", children: "只读生成与 Prompt 遥测（本页内存）" }),
          /* @__PURE__ */ e("p", { class: "lb-card-desc", children: "仅订阅宿主原生只读事件，不发模拟请求、不执行宏、不保存 Prompt 原文。默认关闭，关闭即清空本组记录。" })
        ] }),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            class: "lb-switch",
            role: "switch",
            "aria-label": "启用生成与 Prompt 遥测",
            "aria-checked": t.enabled,
            onClick: b,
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
          " · TTFT ",
          De(t.active.ttftMs)
        ] }) : null,
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            class: "lb-btn",
            disabled: t.rounds.length === 0 && t.traffic.length === 0 && !t.active,
            onClick: f,
            children: "清空全部记录"
          }
        )
      ] }),
      i ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "danger", role: "alert", children: i }) : null,
      c ? /* @__PURE__ */ e(le, { children: [
        /* @__PURE__ */ e("div", { class: "lb-metrics", children: [
          /* @__PURE__ */ e("div", { class: "lb-metric", children: [
            /* @__PURE__ */ e("span", { class: "lb-metric-label", children: "首字延迟 (TTFT)" }),
            /* @__PURE__ */ e("span", { class: "lb-metric-val lb-num", children: De(c.ttftMs) }),
            /* @__PURE__ */ e("span", { class: "lb-metric-sub lb-num", children: [
              "总耗时 ",
              De(c.durationMs),
              " · #",
              c.id
            ] })
          ] }),
          /* @__PURE__ */ e("div", { class: "lb-metric", children: [
            /* @__PURE__ */ e("span", { class: "lb-metric-label", children: "估算吞吐（整轮耗时口径）" }),
            /* @__PURE__ */ e("span", { class: "lb-metric-val lb-num", children: Yt(c.estimatedTokensPerSecond, "估 tok/s") }),
            /* @__PURE__ */ e("span", { class: "lb-metric-sub lb-num", children: [
              Yt(c.charsPerSecond, "字/s"),
              " ·",
              " ",
              c.chars !== null ? `${c.chars} 字符` : "字符未知"
            ] })
          ] })
        ] }),
        /* @__PURE__ */ e("div", { class: "lb-card-head", style: { marginTop: "4px" }, children: [
          /* @__PURE__ */ e("div", { children: [
            /* @__PURE__ */ e("h3", { class: "lb-card-title", style: { fontSize: "13.5px" }, children: [
              "Prompt 分桶估算与同聊上轮 Diff（",
              _l(c.source),
              "）"
            ] }),
            /* @__PURE__ */ e("p", { class: "lb-card-desc", children: "本地按 UTF-16 字符÷2 向上取整估算，usage 恒为空，不代表模型真实计费或服务端分词结果。" })
          ] }),
          c.total ? /* @__PURE__ */ e("span", { class: "lb-badge lb-num", "data-tone": "accent", children: [
            "总计约 ",
            c.total.estimatedTokens,
            " 估 tok（",
            c.total.chars,
            " 字符）"
          ] }) : /* @__PURE__ */ e("span", { class: "lb-badge", children: "本次未捕获 Prompt" })
        ] }),
        c.partial ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "warn", children: "仅可识别部分，系统内容可能混合角色和世界书。" }) : null,
        c.buckets ? /* @__PURE__ */ e("div", { class: "lb-list", role: "list", "aria-label": "Prompt 分桶明细", children: vl.map((g) => {
          const C = c.buckets[g], y = c.diff ? c.diff[g] : null;
          return /* @__PURE__ */ e("div", { class: "lb-row", role: "listitem", children: [
            /* @__PURE__ */ e("div", { class: "lb-row-main", children: /* @__PURE__ */ e("div", { class: "lb-row-top", children: [
              /* @__PURE__ */ e("span", { class: "lb-row-name", children: Dn(g) }),
              g === "residual" ? /* @__PURE__ */ e("span", { class: "lb-badge", children: "总量减其余五桶（可负）" }) : null
            ] }) }),
            /* @__PURE__ */ e("div", { class: "lb-row-actions", children: [
              /* @__PURE__ */ e("span", { class: "lb-badge lb-num", children: [
                C.chars,
                " 字符 · 约 ",
                C.estimatedTokens,
                " 估 tok"
              ] }),
              /* @__PURE__ */ e(
                "span",
                {
                  class: "lb-badge lb-num",
                  "data-tone": y === null ? void 0 : y.estimatedTokens > 0 ? "warn" : y.estimatedTokens < 0 ? "success" : void 0,
                  children: y ? `Diff ${yl(y.estimatedTokens)} 估 tok` : "Diff —"
                }
              )
            ] })
          ] }, g);
        }) }) : /* @__PURE__ */ e("div", { class: "lb-empty", children: "本轮未捕获到可归因的 Prompt 分桶事件（Diff：—）。" }),
        t.rounds.length > 1 ? /* @__PURE__ */ e("div", { class: "lb-field", children: [
          /* @__PURE__ */ e("span", { class: "lb-label", children: "最近生成轮次（点击切换查看分桶）" }),
          /* @__PURE__ */ e("div", { class: "lb-list", role: "list", children: t.rounds.map((g) => {
            const C = xl(g.status), y = c.id === g.id;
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
                      g.id
                    ] }),
                    /* @__PURE__ */ e("span", { class: "lb-badge", "data-tone": C.tone, children: C.text }),
                    /* @__PURE__ */ e("span", { class: "lb-hint lb-num", children: Jt(g.startedAtMs) }),
                    /* @__PURE__ */ e("span", { class: "lb-hint lb-num", children: [
                      "TTFT ",
                      De(g.ttftMs),
                      " · 耗时 ",
                      De(g.durationMs)
                    ] })
                  ] }) }),
                  /* @__PURE__ */ e("div", { class: "lb-row-actions", children: /* @__PURE__ */ e(
                    "button",
                    {
                      type: "button",
                      class: "lb-btn",
                      "aria-pressed": y,
                      onClick: () => r(g.id),
                      children: y ? "查看中" : "查看"
                    }
                  ) })
                ]
              },
              g.id
            );
          }) })
        ] }) : null
      ] }) : /* @__PURE__ */ e("div", { class: "lb-empty", children: t.enabled ? "遥测已开启，等待下一次生成事件（事件缺失时不推断服务端成功）。" : "生成遥测当前处于关闭状态，开启后将只读记录 TTFT、估算吞吐与 Prompt 分桶。" })
    ] }),
    /* @__PURE__ */ e("section", { class: "lb-card", "aria-label": "按需流量元数据透视", children: [
      /* @__PURE__ */ e("div", { class: "lb-switch-row", children: [
        /* @__PURE__ */ e("div", { children: [
          /* @__PURE__ */ e("h2", { class: "lb-card-title", children: "按需流量元数据透视（FetchPipeline）" }),
          /* @__PURE__ */ e("p", { class: "lb-card-desc", children: "默认关闭且零触碰 window.fetch。开启后仅记录顶层页脱敏元数据（剥离域名/凭据/查询串，最多 50 条），不读请求头、不复制响应体、不承诺抓全或精确流量。" })
        ] }),
        /* @__PURE__ */ e(
          "button",
          {
            type: "button",
            class: "lb-switch",
            role: "switch",
            "aria-label": "启用流量元数据透视",
            "aria-checked": t.trafficEnabled,
            onClick: o,
            children: /* @__PURE__ */ e("span", { class: "lb-switch-track", children: /* @__PURE__ */ e("span", { class: "lb-switch-thumb" }) })
          }
        )
      ] }),
      /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "info", children: [
        /* @__PURE__ */ e("span", { class: "lb-banner-title", children: "外包退让与安全边界" }),
        /* @__PURE__ */ e("span", { children: "若开启后被其他插件再次外包 window.fetch，关闭本开关仅令轻舟内层失活直通，绝不强拔外层链；耗时计至响应返回（不含流式完整结束时间）。" })
      ] }),
      d ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "warn", role: "alert", children: d }) : null,
      t.traffic.length === 0 ? /* @__PURE__ */ e("div", { class: "lb-empty", children: t.trafficEnabled ? "已开启流量元数据透视，等待同页 fetch 请求结算（单次最多并发观察 32 个，超时 120s 不记）。" : "流量透视已关闭（window.fetch 保持零包装）。" }) : /* @__PURE__ */ e("div", { class: "lb-list", role: "list", "aria-label": "脱敏流量元数据列表", children: t.traffic.map((g) => /* @__PURE__ */ e("div", { class: "lb-row", role: "listitem", children: /* @__PURE__ */ e("div", { class: "lb-row-main", children: [
        /* @__PURE__ */ e("div", { class: "lb-row-top", children: [
          /* @__PURE__ */ e("span", { class: "lb-badge lb-num", "data-tone": "accent", children: g.method }),
          /* @__PURE__ */ e("span", { class: "lb-badge lb-num", "data-tone": g.ok ? "success" : "danger", children: g.status !== null ? g.status : "网络异常" }),
          g.isStream ? /* @__PURE__ */ e("span", { class: "lb-badge", "data-tone": "warn", children: "流式响应" }) : null,
          /* @__PURE__ */ e("span", { class: "lb-row-name lb-num", children: g.pathname })
        ] }),
        /* @__PURE__ */ e("div", { class: "lb-hint lb-num", children: [
          Jt(g.startedAtMs),
          " · 耗时 ",
          De(g.durationMs),
          " · 请求约",
          " ",
          g.reqBytesApprox !== null ? xe(g.reqBytesApprox) : "—",
          " · 响应约",
          " ",
          g.resBytesApprox !== null ? xe(g.resBytesApprox) : "—"
        ] })
      ] }) }, g.id)) })
    ] })
  ] });
}
const Ne = [
  { id: "fluidity", full: "流畅性能", short: "性能" },
  { id: "context", full: "藏楼整理", short: "藏楼" },
  { id: "typography", full: "沉浸排版", short: "排版" },
  { id: "cleaner", full: "存储体检", short: "清理" },
  { id: "telemetry", full: "性能透视", short: "透视" }
];
function Xt(n) {
  if (!n || !(n instanceof HTMLElement)) return !1;
  const t = n.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" ? !0 : n.isContentEditable;
}
function kt(n) {
  if (!n || !n.isConnected || n.hasAttribute("disabled")) return !1;
  const t = n.ownerDocument.defaultView?.getComputedStyle(n);
  return !(t && (t.display === "none" || t.visibility === "hidden"));
}
function Zt(n) {
  const t = [
    "button:not([disabled])",
    "input:not([disabled])",
    "select:not([disabled])",
    "textarea:not([disabled])",
    '[tabindex]:not([tabindex="-1"])'
  ].join(",");
  return Array.from(n.querySelectorAll(t)).filter(kt);
}
function kl(n) {
  const { controller: t, viewport: l, onClose: a, shadowRoot: s, registerLayerHandlers: r } = n, [i, p] = N(() => t.getState()), [d, u] = N("fluidity"), [c, b] = N(null), [o, f] = N(!1), [g, C] = N(null), [y, R] = N(null), [_, L] = N(null), [M, A] = N(!1), $ = P(null), S = P(null), x = P({}), H = P(null), I = P(null), F = P(null), V = P(!1), q = P(!1), T = P(!1), j = P(!1), X = P(!1), ie = P(null), U = P(null), ce = P(null), be = P(d);
  Q(() => (p(t.getState()), t.subscribe((m) => p(m))), [t]), Q(() => {
    S.current?.focus(), t.mode === "normal" && t.actions.kind === "business" && t.actions.refreshContextSnapshot();
  }, [t]), Q(() => {
    const m = s.host.ownerDocument.defaultView;
    if (!m) return;
    const z = () => {
      j.current = !1, X.current = !1;
    }, B = (ne) => {
      (ne.key === " " || ne.key === "Enter") && (j.current = !1, queueMicrotask(() => {
        j.current || (X.current = !1);
      }));
    };
    return m.addEventListener("blur", z), m.addEventListener("keyup", B, !0), () => {
      m.removeEventListener("blur", z), m.removeEventListener("keyup", B, !0);
    };
  }, [s]);
  const G = i.mode === "normal" && t.actions.kind === "business" ? t.actions : null, Z = i.mode === "normal" && rt(i.context.preview) ? i.context.preview.previewRevision : null, fe = i.mode === "normal" && i.context.unhidePreview.status !== "idle" ? i.context.unhidePreview.previewRevision : null, me = i.mode === "normal" && (i.context.submission.status === "prechecking" || i.context.submission.status === "in_flight");
  ie.current !== Z && (ie.current !== null && Z !== null && j.current && (X.current = !0), ie.current = Z), U.current !== fe && (U.current !== null && fe !== null && j.current && (X.current = !0), U.current = fe), Q(() => {
    y !== null && (Z !== y || !me) && R(null);
  }, [Z, y, me]);
  const v = i.mode === "normal" ? i.cleaner.preview : null;
  ce.current = v?.token ?? null, Q(() => {
    be.current === "cleaner" && d !== "cleaner" && (ce.current !== null && t.actions.kind === "business" && t.actions.cancelCleanup(ce.current), L(null)), be.current = d;
  }, [d, t]), Q(() => () => {
    ce.current !== null && t.actions.kind === "business" && t.actions.cancelCleanup(ce.current);
  }, [t]);
  const D = i.mode === "normal" && rt(i.context.preview) && Z !== y, O = i.mode === "normal" && i.context.unhidePreview.status !== "idle", de = v !== null, ge = c !== null || D || O || de || M;
  xn(() => {
    const m = $.current;
    m && (m.inert = ge);
  }, [ge]);
  const ue = (m) => {
    if (kt(m) && s.contains(m)) {
      m.focus();
      return;
    }
    if (kt(S.current)) {
      S.current.focus();
      return;
    }
    $.current?.focus();
  };
  Q(() => {
    const m = c !== null;
    if (V.current && !m) {
      const z = H.current;
      H.current = null, ue(z);
    }
    V.current = m;
  }, [c]), Q(() => {
    if (!q.current && D) {
      const m = s.activeElement;
      I.current = m instanceof HTMLElement ? m : null;
    } else if (q.current && !D) {
      const m = I.current;
      I.current = null, c === null && ue(m);
    }
    q.current = D;
  }, [D, c, s]), Q(() => {
    if (T.current && !M) {
      const m = F.current;
      F.current = null, c === null && !D && !O && !de && ue(m);
    }
    T.current = M;
  }, [M, c, D, O, de]), Q(() => {
    i.mode !== "normal" && M && A(!1);
  }, [i.mode, M]);
  const pe = () => {
    if (i.mode !== "normal" || ge) return;
    const m = s.activeElement;
    F.current = m instanceof HTMLElement ? m : null, A(!0);
  }, ve = (m) => {
    const z = s.activeElement;
    H.current = z instanceof HTMLElement ? z : null, b(m);
  }, ae = (m, z) => {
    G && G.confirmHide({ confirmationToken: m, previewRevision: z });
  }, Ae = (m, z) => {
    G && G.toggleBatchExcludeIndex({ previewRevision: m, originalIndex: z });
  }, he = (m) => {
    G && G.cancelHidePreview(m);
  }, Te = () => {
    Z !== null && R(Z);
  }, $e = (m, z) => {
    G && G.confirmUnhide({ confirmationToken: m, previewRevision: z });
  }, ye = (m) => {
    G && G.cancelUnhidePreview(m);
  }, _e = (m) => {
    G && G.cancelCleanup(m);
  }, k = async (m, z) => {
    if (!G) return;
    const B = await G.confirmCleanup(m, z);
    B.ok && B.data.export && L(B.data.export);
  }, h = () => {
    if (c !== null) {
      o || b(null);
      return;
    }
    if (M) {
      A(!1);
      return;
    }
    if (de && v !== null) {
      i.mode === "normal" && !i.cleaner.busy && _e(v.token);
      return;
    }
    if (O && fe !== null) {
      me || ye(fe);
      return;
    }
    if (D && Z !== null) {
      me ? Te() : he(Z);
      return;
    }
    a();
  };
  Q(() => {
    if (!r) return;
    const m = (B) => {
      (Zt(B)[0] ?? B.querySelector(".lb-dialog-title") ?? B).focus();
    }, z = () => s.querySelector('[role="alertdialog"]') ?? s.querySelector(".lb-dialog");
    r({
      focusActiveLayer: () => {
        const B = z();
        if (B) {
          m(B);
          return;
        }
        ue(S.current);
      },
      enforceTopmostFocus: (B) => {
        const ne = z();
        ne && (B && (B === ne || ne.contains(B)) || m(ne));
      },
      handleExternalEscape: () => {
        h();
      }
    });
  });
  const w = async () => {
    if (!(!c || !G || o)) {
      f(!0), C(null);
      try {
        if (c.kind === "delete_font") {
          const m = await G.deleteLocalFont(c.font.id);
          m.ok || C({ tone: "danger", text: K(m.error) });
        } else if (c.kind === "reset_prefs") {
          const m = i.mode === "normal" ? i.fluidity.perf.truncation : null, z = m?.phase === "owned" || m?.reason === "external", B = await G.resetOwnPreferences(), ne = t.getState(), He = ne.mode === "normal" && ne.fluidity.perf.truncation.phase === "released";
          if (!B.ok && B.error.code !== "access_denied" && !(He && (B.error.code === "ownership_conflict" || B.error.code === "restore_failed")))
            C({ tone: "danger", text: K(B.error) });
          else if (ne.mode === "normal") {
            const ct = !B.ok && B.error.code === "access_denied" || ne.fluidity.perf.persistenceStatus === "save_rejected_page_only" || ne.preferences.status === "known_writable" && ne.preferences.pageOnlyFallback, je = ct ? "轻舟偏好已在本页重置（宿主保存被拒，刷新后不保留）" : "轻舟偏好已重置并请求宿主防抖保存（不承诺已落盘，刷新后请核对）";
            if (!z && (B.ok || B.error.code === "access_denied"))
              C({
                tone: ct ? "warn" : "success",
                text: `${je}；当前未托管宿主首屏设置，未删除本机字体或聊天记录。`
              });
            else {
              const Me = ne.fluidity.perf.truncation;
              if (Me.phase === "released" && !Me.reason)
                C({
                  tone: ct ? "warn" : "success",
                  text: `${je}；宿主首屏加载量已请求归还原值 ${m?.previous ?? "—"}（保存状态以宿主为准）。`
                });
              else if (Me.reason === "external" || Me.reason === "owner_conflict" || Me.reason === "stale")
                C({
                  tone: "warn",
                  text: `${je}；检测到宿主首屏条数已被外部修改或归属漂移，已自动让权未覆写。`
                });
              else {
                const Tn = Me.reason ? rn(Me.reason) : "未能确认归还";
                C({
                  tone: "danger",
                  text: `${je}；首屏加载量原值归还失败（${Tn}），请前往宿主原生设置核对。`
                });
              }
            }
          }
        } else if (c.kind === "clear_pins") {
          const m = await G.clearChatPins(c.scope);
          m.ok ? C({ tone: "success", text: "已清空当前单聊全部 Pin 钉选记录。" }) : C({ tone: "danger", text: K(m.error) });
        } else if (c.kind === "auto_step_auth") {
          const m = await G.setChatArchive({
            scope: c.scope,
            mode: "auto_step",
            keep: c.keep,
            threshold: c.threshold,
            authorized: !0
          });
          m.ok ? C({
            tone: "success",
            text: `已授权本聊开启自动步进（保留最近 ${c.keep} 条，跳过 #0 与已钉选楼层）。`
          }) : C({ tone: "danger", text: K(m.error) });
        } else c.kind === "enter_safe_mode" && await G.setPersistedSafeMode(!0);
      } finally {
        f(!1), b(null);
      }
    }
  }, E = (m) => {
    (m.key === " " || m.key === "Enter") && (j.current = !0);
  }, ee = (m) => {
    if (m.stopPropagation(), !(m.isComposing || m.keyCode === 229)) {
      if (m.key === "Escape") {
        m.preventDefault(), h();
        return;
      }
      if ((m.ctrlKey || m.metaKey) && !m.altKey && !m.shiftKey && m.key.toLowerCase() === "k" && i.mode === "normal" && !ge) {
        const z = m.target instanceof Element ? m.target : null, B = s.activeElement;
        if (!Xt(z) && !Xt(B)) {
          m.preventDefault(), pe();
          return;
        }
      }
      if (m.key === "Tab" && !ge && $.current) {
        const z = Zt($.current);
        if (z.length === 0) return;
        const B = z[0], ne = z[z.length - 1], He = s.activeElement;
        m.shiftKey && (He === B || He === $.current || He === null) ? (m.preventDefault(), ne.focus()) : !m.shiftKey && He === ne && (m.preventDefault(), B.focus());
      }
    }
  }, te = (m) => {
    m.stopPropagation(), (m.key === " " || m.key === "Enter") && (j.current = !1, queueMicrotask(() => {
      j.current || (X.current = !1);
    }));
  }, Ee = (m, z) => {
    let B = -1;
    if (m.key === "ArrowRight" ? B = (z + 1) % Ne.length : m.key === "ArrowLeft" ? B = (z - 1 + Ne.length) % Ne.length : m.key === "Home" ? B = 0 : m.key === "End" && (B = Ne.length - 1), B >= 0) {
      m.preventDefault();
      const ne = Ne[B];
      u(ne.id), x.current[ne.id]?.focus();
    }
  }, Lt = i.mode === "normal" ? Nn(i.preferences) : null, Ie = c === null ? null : c.kind === "delete_font" ? {
    title: "确认删除本地字体",
    description: c.boundInLayers ? `即将从当前账户的本机字体库中删除「${c.font.displayName}」。该字体已绑定至高级分层排版，删除后高级层将整体恢复默认并撤销其页面注册。` : `即将从当前账户的本机字体库中删除「${c.font.displayName}」。若该字体正在生效，轻舟会自动撤销其页面注册并回退至跟随主题。`,
    note: "此操作仅删除轻舟自建 IndexedDB 中的该条记录，不可撤销；删除前请先自行保留本地字体源文件。",
    confirmLabel: "确认删除",
    tone: "danger"
  } : c.kind === "reset_prefs" ? i.mode === "normal" && i.fluidity.perf.truncation.phase === "owned" ? {
    title: "恢复轻舟默认设置",
    description: `将重置轻舟的流畅性能档位、纯文本减绘、安心字体与外观偏好为默认值，并同时撤销宿主首屏加载量托管（当前托管值 ${i.fluidity.perf.truncation.applied ?? "—"}，拟归还宿主原值 ${i.fluidity.perf.truncation.previous ?? "—"}）。`,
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
  return /* @__PURE__ */ e(
    "div",
    {
      class: "lb-overlay",
      "data-mode": l.mode,
      "data-narrow": l.narrow ? "1" : "0",
      "data-short": l.short ? "1" : "0",
      role: "presentation",
      onKeyDownCapture: E,
      onKeyDown: ee,
      onKeyUp: te,
      onKeyPress: (m) => m.stopPropagation(),
      onClick: (m) => {
        m.target === m.currentTarget && !ge && a();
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
                    et.displayName
                  ] }),
                  /* @__PURE__ */ e("span", { class: "lb-ver lb-num", children: [
                    "v",
                    et.version
                  ] })
                ] }),
                /* @__PURE__ */ e("div", { class: "lb-header-actions", children: [
                  G ? /* @__PURE__ */ e(le, { children: [
                    /* @__PURE__ */ e(
                      "button",
                      {
                        type: "button",
                        class: "lb-btn",
                        title: "打开快捷命令面板（面板内非输入态按 Ctrl/Cmd+K）",
                        onClick: pe,
                        children: l.narrow ? "⌘" : "⌘ 命令"
                      }
                    ),
                    /* @__PURE__ */ e(
                      "button",
                      {
                        type: "button",
                        class: "lb-btn",
                        title: "切换为安全直通模式（停止所有业务功能）",
                        onClick: () => ve({ kind: "enter_safe_mode" }),
                        children: l.narrow ? "直通" : "安全直通"
                      }
                    ),
                    /* @__PURE__ */ e(
                      "button",
                      {
                        type: "button",
                        class: "lb-btn",
                        title: "恢复轻舟默认设置",
                        onClick: () => ve({ kind: "reset_prefs" }),
                        children: l.narrow ? "默认" : "恢复默认"
                      }
                    )
                  ] }) : null,
                  /* @__PURE__ */ e(
                    "button",
                    {
                      ref: S,
                      type: "button",
                      class: "lb-btn",
                      "data-variant": "ghost",
                      "aria-label": "关闭轻舟面板",
                      onClick: a,
                      children: "✕"
                    }
                  )
                ] })
              ] }),
              i.mode === "normal" ? /* @__PURE__ */ e("nav", { class: "lb-tabs", role: "tablist", "aria-label": "轻舟功能分类", children: Ne.map((m, z) => /* @__PURE__ */ e(
                "button",
                {
                  ref: (B) => {
                    x.current[m.id] = B;
                  },
                  type: "button",
                  role: "tab",
                  id: `lb-tab-${m.id}`,
                  tabIndex: d === m.id ? 0 : -1,
                  "aria-selected": d === m.id,
                  "aria-controls": `lb-panel-${m.id}`,
                  class: "lb-tab",
                  onClick: () => u(m.id),
                  onKeyDown: (B) => Ee(B, z),
                  children: l.narrow ? m.short : m.full
                },
                m.id
              )) }) : null,
              /* @__PURE__ */ e("main", { class: "lb-body", children: [
                Lt ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": "warn", role: "status", children: [
                  /* @__PURE__ */ e("span", { class: "lb-banner-title", children: "配置状态提示" }),
                  /* @__PURE__ */ e("span", { children: Lt })
                ] }) : null,
                g ? /* @__PURE__ */ e("div", { class: "lb-banner", "data-tone": g.tone, role: "status", children: g.text }) : null,
                i.mode !== "normal" ? /* @__PURE__ */ e(nl, { state: i, actions: t.actions }) : G ? /* @__PURE__ */ e(
                  "div",
                  {
                    class: "lb-tabpanel",
                    role: "tabpanel",
                    id: `lb-panel-${d}`,
                    "aria-labelledby": `lb-tab-${d}`,
                    children: d === "fluidity" ? /* @__PURE__ */ e(
                      ol,
                      {
                        state: i.fluidity,
                        instanceGeneration: i.instanceGeneration,
                        getActions: () => t.mode === "normal" && t.actions.kind === "business" ? t.actions : null
                      }
                    ) : d === "context" ? /* @__PURE__ */ e(
                      cl,
                      {
                        state: i.context,
                        getActions: () => t.mode === "normal" && t.actions.kind === "business" ? t.actions : null,
                        onRequestClearPins: (m) => ve({ kind: "clear_pins", ...m }),
                        onRequestAutoStepAuth: (m) => ve({ kind: "auto_step_auth", ...m }),
                        onRecoverLostFocus: () => {
                          const m = s.host.ownerDocument, z = m.activeElement, B = s.activeElement;
                          (!z || z === m.body || z === m.documentElement || z === s.host && (!B || !B.isConnected)) && !ge && ue(S.current);
                        }
                      }
                    ) : d === "typography" ? /* @__PURE__ */ e(
                      pl,
                      {
                        state: i.typography,
                        instanceGeneration: i.instanceGeneration,
                        getActions: () => t.mode === "normal" && t.actions.kind === "business" ? t.actions : null,
                        onRequestDeleteFont: (m, z) => ve({ kind: "delete_font", font: m, boundInLayers: z })
                      }
                    ) : d === "cleaner" ? /* @__PURE__ */ e(
                      gl,
                      {
                        state: i.cleaner,
                        getActions: () => t.mode === "normal" && t.actions.kind === "business" ? t.actions : null,
                        exportPayload: _,
                        onClearExportPayload: () => L(null)
                      }
                    ) : /* @__PURE__ */ e(
                      wl,
                      {
                        state: i.telemetry,
                        getActions: () => t.mode === "normal" && t.actions.kind === "business" ? t.actions : null
                      }
                    )
                  }
                ) : null
              ] }),
              /* @__PURE__ */ e("footer", { class: "lb-footer", children: [
                /* @__PURE__ */ e("span", { children: "独立微内核优化 · 零宿主文件改写 · 流量旁路默认关闭" }),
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
        i.mode === "normal" && M ? /* @__PURE__ */ e(
          Yn,
          {
            commands: /* @__PURE__ */ (() => {
              const m = () => t.mode === "normal" && t.actions.kind === "business" ? t.actions : null;
              return [
                {
                  id: "tab-fluidity",
                  group: "导航",
                  title: "切换至流畅性能",
                  hint: "调节档位、历史补楼、卡片折叠与防抢滚",
                  keywords: "fluidity perf 流畅 性能 档位",
                  run: () => u("fluidity")
                },
                {
                  id: "tab-context",
                  group: "导航",
                  title: "切换至藏楼整理",
                  hint: "Pin 钉选、自动步进、批藏与解藏预览",
                  keywords: "context hide unhide pin 藏楼 隐藏 解藏",
                  run: () => u("context")
                },
                {
                  id: "tab-typography",
                  group: "导航",
                  title: "切换至沉浸排版与字体",
                  hint: "五层安全字体、沉浸阅读预设与本地字体库",
                  keywords: "typography font reading 排版 字体 阅读",
                  run: () => u("typography")
                },
                {
                  id: "tab-cleaner",
                  group: "导航",
                  title: "切换至存储体检与 SafeVault 回收站",
                  hint: "扫描 4 域存储、备份清理与还原导出",
                  keywords: "cleaner storage vault 清理 体检 回收站",
                  run: () => u("cleaner")
                },
                {
                  id: "tab-telemetry",
                  group: "导航",
                  title: "切换至性能透视与流量观测",
                  hint: "查看只读 TTFT、Prompt 分桶 Diff 与按需流量元数据",
                  keywords: "telemetry token ttft traffic fetch 透视 流量 遥测",
                  run: () => u("telemetry")
                },
                {
                  id: "preset-balanced",
                  group: "流畅档位",
                  title: "应用流畅档位：均衡",
                  hint: "启用安全补楼、卡片视觉折叠与流式防抢滚",
                  keywords: "balanced 均衡 流畅",
                  run: () => void m()?.setPerfPreset("balanced")
                },
                {
                  id: "preset-aggressive",
                  group: "流畅档位",
                  title: "应用流畅档位：极速",
                  hint: "开启协作暂停、静态图回收与重特效减负",
                  keywords: "aggressive 极速 流畅",
                  run: () => void m()?.setPerfPreset("aggressive")
                },
                {
                  id: "preset-conservative",
                  group: "流畅档位",
                  title: "应用流畅档位：保守",
                  hint: "仅保留最小纯文本减绘，关闭增强模块",
                  keywords: "conservative 保守 流畅",
                  run: () => void m()?.setPerfPreset("conservative")
                },
                {
                  id: "reading-novel",
                  group: "沉浸阅读",
                  title: "阅读预设：网文沉浸",
                  hint: "段距 1.2em · 首行缩进 2em · 宽 720px（需开启安心字体总开关）",
                  keywords: "novel 网文 沉浸 阅读",
                  run: () => {
                    u("typography");
                    const B = m()?.setReadingPreset("novel");
                    B && !B.ok && C({ tone: "warn", text: K(B.error) });
                  }
                },
                {
                  id: "reading-default",
                  group: "沉浸阅读",
                  title: "阅读预设：恢复原版默认",
                  hint: "撤除沉浸阅读调整，恢复宿主默认排布",
                  keywords: "default 原版 阅读 恢复",
                  run: () => {
                    const B = m()?.setReadingPreset("default");
                    B && !B.ok && C({ tone: "warn", text: K(B.error) });
                  }
                },
                {
                  id: "action-hide-preview",
                  group: "安全流程",
                  title: "打开批量藏楼预览（遵循二次确认）",
                  hint: "切至藏楼页并按当前保留条数拉起只读/待确认预览",
                  keywords: "hide preview 批藏 预览",
                  run: () => {
                    u("context");
                    const B = m()?.openBatchHidePreview();
                    B && !B.ok && C({ tone: "warn", text: K(B.error) });
                  }
                },
                {
                  id: "action-safe-mode",
                  group: "安全流程",
                  title: "进入安全直通模式",
                  hint: "打开二次确认弹窗以停止所有业务观察器与增强",
                  keywords: "safe mode 安全 直通 应急",
                  run: () => ve({ kind: "enter_safe_mode" })
                }
              ];
            })(),
            onClose: () => A(!1)
          }
        ) : null,
        i.mode === "normal" && D && Z !== null ? /* @__PURE__ */ e(
          tl,
          {
            preview: i.context.preview,
            submission: i.context.submission,
            isActivationBlockedByHeldKey: () => X.current,
            onToggleExclude: Ae,
            onCancel: he,
            onCloseOnly: Te,
            onConfirm: ae
          },
          Z
        ) : null,
        i.mode === "normal" && i.context.unhidePreview.status !== "idle" ? /* @__PURE__ */ e(
          ll,
          {
            preview: i.context.unhidePreview,
            submission: i.context.submission,
            isActivationBlockedByHeldKey: () => X.current,
            onCancel: ye,
            onConfirm: $e
          },
          i.context.unhidePreview.previewRevision
        ) : null,
        i.mode === "normal" && de && v !== null ? /* @__PURE__ */ e(
          Jn,
          {
            preview: v,
            busy: i.cleaner.busy,
            onCancel: _e,
            onConfirm: (m, z) => void k(m, z)
          },
          v.kind
        ) : null,
        Ie ? /* @__PURE__ */ e(
          Zn,
          {
            open: !0,
            title: Ie.title,
            description: Ie.description,
            note: Ie.note,
            confirmLabel: Ie.confirmLabel,
            tone: Ie.tone,
            busy: o,
            onConfirm: w,
            onCancel: () => {
              o || b(null);
            }
          }
        ) : null
      ]
    }
  );
}
const Cl = `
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
function Le(n) {
  return Math.min(255, Math.max(0, Math.round(n)));
}
function Fe(n, t, l) {
  const a = (n % 360 + 360) % 360, s = (1 - Math.abs(2 * l - 1)) * t, r = s * (1 - Math.abs(a / 60 % 2 - 1)), i = l - s / 2;
  let p = 0, d = 0, u = 0;
  return a < 60 ? (p = s, d = r) : a < 120 ? (p = r, d = s) : a < 180 ? (d = s, u = r) : a < 240 ? (d = r, u = s) : a < 300 ? (p = r, u = s) : (p = s, u = r), {
    r: Le((p + i) * 255),
    g: Le((d + i) * 255),
    b: Le((u + i) * 255)
  };
}
function wn(n) {
  const t = n.r / 255, l = n.g / 255, a = n.b / 255, s = Math.max(t, l, a), r = Math.min(t, l, a), i = s - r, p = (s + r) / 2;
  if (i === 0) return { h: 0, s: 0, l: p };
  const d = i / (1 - Math.abs(2 * p - 1));
  let u = 0;
  return s === t ? u = 60 * ((l - a) / i % 6) : s === l ? u = 60 * ((a - t) / i + 2) : u = 60 * ((t - l) / i + 4), u < 0 && (u += 360), { h: u, s: d, l: p };
}
function ze(n, t, l) {
  const a = Math.min(1, Math.max(0, l));
  return {
    r: Le(n.r * (1 - a) + t.r * a),
    g: Le(n.g * (1 - a) + t.g * a),
    b: Le(n.b * (1 - a) + t.b * a),
    a: 1
  };
}
function Ce(n) {
  const t = (l) => Le(l).toString(16).padStart(2, "0");
  return `#${t(n.r)}${t(n.g)}${t(n.b)}`;
}
function W(n) {
  if (!n) return null;
  const t = n.trim().toLowerCase();
  if (!t || t === "transparent" || t === "none") return null;
  const l = /^#([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(t);
  if (l) {
    const r = l[1];
    if (r.length === 3 || r.length === 4) {
      const c = parseInt(r[0] + r[0], 16), b = parseInt(r[1] + r[1], 16), o = parseInt(r[2] + r[2], 16), f = r.length === 4 ? parseInt(r[3] + r[3], 16) / 255 : 1;
      return { r: c, g: b, b: o, a: f };
    }
    const i = parseInt(r.slice(0, 2), 16), p = parseInt(r.slice(2, 4), 16), d = parseInt(r.slice(4, 6), 16), u = r.length === 8 ? parseInt(r.slice(6, 8), 16) / 255 : 1;
    return { r: i, g: p, b: d, a: u };
  }
  const a = /^rgba?\(\s*([\d.]+)\s*[,\s]\s*([\d.]+)\s*[,\s]\s*([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/.exec(
    t
  );
  if (a) {
    const r = Math.min(255, Math.max(0, Number(a[1]))), i = Math.min(255, Math.max(0, Number(a[2]))), p = Math.min(255, Math.max(0, Number(a[3])));
    let d = 1;
    if (a[4] && (d = a[4].endsWith("%") ? Number(a[4].slice(0, -1)) / 100 : Number(a[4])), [r, i, p, d].every(Number.isFinite))
      return { r, g: i, b: p, a: Math.min(1, Math.max(0, d)) };
  }
  const s = /^hsla?\(\s*([-\d.]+)(?:deg)?\s*[,\s]\s*([\d.]+)%\s*[,\s]\s*([\d.]+)%(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/.exec(
    t
  );
  if (s) {
    const r = Number(s[1]), i = Math.min(100, Math.max(0, Number(s[2]))) / 100, p = Math.min(100, Math.max(0, Number(s[3]))) / 100;
    let d = 1;
    if (s[4] && (d = s[4].endsWith("%") ? Number(s[4].slice(0, -1)) / 100 : Number(s[4])), [r, i, p, d].every(Number.isFinite))
      return { ...Fe(r, i, p), a: Math.min(1, Math.max(0, d)) };
  }
  return null;
}
function Ve(n) {
  const t = (l) => {
    const a = l / 255;
    return a <= 0.03928 ? a / 12.92 : Math.pow((a + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * t(n.r) + 0.7152 * t(n.g) + 0.0722 * t(n.b);
}
function oe(n, t) {
  const l = Ve(n), a = Ve(t), s = Math.max(l, a), r = Math.min(l, a);
  return (s + 0.05) / (r + 0.05);
}
const at = {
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
}, kn = {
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
}, Cn = {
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
}, Sl = {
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
function Sn(n) {
  const t = W(n.surfaceBg), l = W(n.cardBg), a = W(n.cardAltBg), s = W(n.border), r = W(n.textPrimary), i = W(n.textSecondary), p = W(n.textMuted), d = W(n.accent), u = W(n.accentHover), c = W(n.accentSoft), b = W(n.accentText), o = W(n.success), f = W(n.successSoft), g = W(n.warn), C = W(n.warnSoft), y = W(n.danger), R = W(n.dangerSoft), _ = W(n.switchTrackOff), L = W(n.switchThumbOff), M = W(n.switchThumbOn);
  if (!t || !l || !a || !s || !r || !i || !p || !d || !u || !c || !b || !o || !f || !g || !C || !y || !R || !_ || !L || !M || t.a < 1 || l.a < 1 || a.a < 1 || d.a < 1 || u.a < 1 || _.a < 1 || L.a < 1 || M.a < 1)
    return !1;
  const A = [t, l, a];
  for (const $ of A)
    if (oe(r, $) < 7 || oe(i, $) < 4.5 || oe(p, $) < 4.5) return !1;
  return oe(b, d) >= 4.5 && oe(b, u) >= 4.5 && oe(d, t) >= 4.5 && oe(d, l) >= 4.5 && oe(d, c) >= 4.5 && oe(r, c) >= 4.5 && oe(o, f) >= 4.5 && oe(g, C) >= 4.5 && oe(y, R) >= 4.5 && oe(y, l) >= 4.5 && oe(s, l) >= 3 && oe(s, t) >= 3 && oe(_, l) >= 3 && oe(L, _) >= 3 && oe(M, d) >= 3;
}
function Tl(n, t, l, a) {
  const s = t >= 15 && t <= 65, r = n === "light" ? s ? kn : Cn : at, i = n === "light" ? Math.min(0.24, l * 0.45) : Math.min(0.28, l * 0.5), p = W(r.surfaceBg), d = W(r.cardBg), u = W(r.cardAltBg), c = W(r.border), b = W(r.inputBg), o = {
    ...Fe(t, Math.min(0.45, Math.max(0.18, l)), n === "light" ? 0.88 : 0.16)
  }, f = {
    ...Fe(t, Math.min(0.32, Math.max(0.14, l * 0.7)), 0.46)
  };
  let g = r.accent, C = r.accentHover, y = r.accentSoft, R = r.accentText;
  if (a) {
    const $ = wn(a);
    if ($.s >= 0.16) {
      const S = {
        ...Fe($.h, Math.min(0.75, Math.max(0.42, $.s)), n === "light" ? 0.3 : 0.68)
      }, x = {
        ...Fe($.h, Math.min(0.78, Math.max(0.45, $.s)), n === "light" ? 0.23 : 0.77)
      }, H = {
        ...Fe($.h, Math.min(0.45, Math.max(0.2, $.s * 0.65)), n === "light" ? 0.86 : 0.17)
      };
      g = Ce(S), C = Ce(x), y = Ce(H), R = n === "light" ? "#ffffff" : "#08121f";
    }
  }
  const _ = ze(c, f, 0.45), L = Ce(_), M = Ve(_) > 0.35 ? "#000000" : "#ffffff", A = {
    ...r,
    mode: "auto",
    surfaceBg: Ce(ze(p, o, i)),
    cardBg: Ce(ze(d, o, i * 0.75)),
    cardAltBg: Ce(ze(u, o, i)),
    border: L,
    inputBg: Ce(ze(b, o, i * 0.5)),
    accent: g,
    accentHover: C,
    accentSoft: y,
    accentText: R,
    switchTrackOff: L,
    switchThumbOff: M,
    switchThumbOn: R,
    fallbackApplied: !1
  };
  return Sn(A) ? A : null;
}
function El(n, t = "auto") {
  if (t === "dark") return { ...at, mode: "dark", fallbackApplied: !1 };
  if (t === "warm") return { ...kn, mode: "warm", fallbackApplied: !1 };
  if (t === "high-contrast") return { ...Sl, mode: "high-contrast", fallbackApplied: !1 };
  const l = n.blurTint ?? n.bodyBg, a = n.bodyText;
  let s = "dark";
  l && l.a >= 0.3 ? s = Ve(l) > 0.45 ? "light" : "dark" : a && (s = Ve(a) < 0.35 ? "light" : "dark");
  const r = l ?? n.border ?? n.quote ?? n.em, i = r ? wn(r) : null, p = n.quote ?? n.em ?? (i && i.s >= 0.18 ? r : null);
  if (i && i.s >= 0.12) {
    const c = Tl(s, i.h, i.s, p);
    if (c) return c;
  }
  const d = s === "light" ? Cn : at;
  if (!l || l.a < 0.95 || n.hasBgLayerImage)
    return { ...d, mode: "auto", fallbackApplied: !0 };
  const u = {
    ...d,
    mode: "auto",
    surfaceBg: `rgb(${Math.round(l.r)}, ${Math.round(l.g)}, ${Math.round(l.b)})`,
    fallbackApplied: !1
  };
  return Sn(u) ? u : { ...d, mode: "auto", fallbackApplied: !0 };
}
function Ml(n) {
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
function Pl(n, t) {
  return n >= 820 && t > 0 && n / t >= 1.1 ? "desktop" : "compact";
}
function We(n) {
  if (!n) return 0;
  const t = Number(n.trim().replace(/px$/i, ""));
  return Number.isFinite(t) ? t : 0;
}
function en(n) {
  if (!n) return { hasTransform: !1, scaleX: 1, scaleY: 1, tx: 0, ty: 0 };
  let t = !1, l = 1, a = 1, s = 0, r = 0;
  const i = n.translate?.trim();
  if (i && i !== "none") {
    const u = i.split(/\s+/);
    s += We(u[0]), r += We(u[1]), t = !0;
  }
  const p = n.scale?.trim();
  if (p && p !== "none") {
    const u = p.split(/\s+/).map(Number), c = u[0], b = u[1] ?? c;
    c && Number.isFinite(c) && c > 0.01 && (l *= c), b && Number.isFinite(b) && b > 0.01 && (a *= b), t = !0;
  }
  const d = n.transform?.trim();
  if (d && d !== "none") {
    t = !0;
    const u = /^matrix\(\s*([^)]+)\s*\)$/.exec(d);
    if (u) {
      const c = u[1].split(",").map((b) => Number(b.trim()));
      if (c.length === 6 && c.every(Number.isFinite)) {
        const b = Math.hypot(c[0], c[1]), o = Math.hypot(c[2], c[3]);
        b > 0.01 && (l *= b), o > 0.01 && (a *= o), s += c[4], r += c[5];
      }
    } else {
      const c = /^matrix3d\(\s*([^)]+)\s*\)$/.exec(d);
      if (c) {
        const b = c[1].split(",").map((o) => Number(o.trim()));
        if (b.length === 16 && b.every(Number.isFinite)) {
          const o = Math.hypot(b[0], b[1], b[2]), f = Math.hypot(b[4], b[5], b[6]);
          o > 0.01 && (l *= o), f > 0.01 && (a *= f), s += b[12], r += b[13];
        }
      } else {
        const b = /scale\(\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/.exec(d);
        if (b) {
          const f = Number(b[1]), g = b[2] !== void 0 ? Number(b[2]) : f;
          Number.isFinite(f) && f > 0.01 && (l *= f), Number.isFinite(g) && g > 0.01 && (a *= g);
        }
        const o = /translate\(\s*([^,)]+)(?:\s*,\s*([^)]+))?\s*\)/.exec(d);
        o && (s += We(o[1]), r += We(o[2]));
      }
    }
  }
  return { hasTransform: t, scaleX: l, scaleY: a, tx: s, ty: r };
}
function tn(n) {
  return Math.round(n * 100) / 100;
}
function nn(n) {
  return Math.round(n * 1e4) / 1e4;
}
function Qe(n) {
  return !Number.isFinite(n) || n < 0.05 || n > 20 || Math.abs(n - 1) < 5e-4 ? 1 : n;
}
function Ct(n = window, t = document, l) {
  const a = n.visualViewport, s = t.documentElement, r = [n.innerWidth, s?.clientWidth, a?.width].filter(
    (_) => typeof _ == "number" && Number.isFinite(_) && _ > 0
  ), i = r.length > 0 ? Math.min(...r) : 360, p = a && Number.isFinite(a.height) && a.height > 0 ? a.height : n.innerHeight > 0 ? n.innerHeight : s?.clientHeight > 0 ? s.clientHeight : 640, d = a && Number.isFinite(a.offsetTop) ? a.offsetTop : 0, u = a && Number.isFinite(a.offsetLeft) ? a.offsetLeft : 0;
  let c = d, b = u, o = 1, f = 1, g = !1;
  if (l && l.isConnected)
    try {
      const _ = l.getBoundingClientRect();
      if (Number.isFinite(_.width) && _.width > 1 && Number.isFinite(_.height) && _.height > 1) {
        const L = Qe(_.width / 100), M = Qe(_.height / 100);
        b = (u - _.left) / L, c = (d - _.top) / M, o = 1 / L, f = 1 / M, g = !0;
      }
    } catch {
    }
  if (!g)
    try {
      const _ = en(s ? n.getComputedStyle(s) : null), L = en(t.body ? n.getComputedStyle(t.body) : null);
      if (_.hasTransform || L.hasTransform) {
        const M = Qe(_.scaleX * L.scaleX), A = Qe(_.scaleY * L.scaleY);
        let $ = 0, S = 0;
        if (_.hasTransform && !L.hasTransform && s) {
          const x = s.getBoundingClientRect();
          $ = x.left, S = x.top;
        } else if (!_.hasTransform && L.hasTransform && t.body) {
          const x = t.body.getBoundingClientRect();
          $ = x.left, S = x.top;
        } else
          $ = _.tx + L.tx * _.scaleX, S = _.ty + L.ty * _.scaleY;
        b = (u - $) / M, c = (d - S) / A, o = 1 / M, f = 1 / A;
      }
    } catch {
    }
  const C = !!n.matchMedia?.("(prefers-reduced-motion: reduce)").matches, y = Math.round(i), R = Math.round(p);
  return {
    width: y,
    height: R,
    offsetTop: tn(c),
    offsetLeft: tn(b),
    invScaleX: nn(o),
    invScaleY: nn(f),
    mode: Pl(y, R),
    narrow: y < 420,
    short: R <= 440,
    reducedMotion: C
  };
}
function Rl(n, t = window, l = document, a) {
  let s = null, r = !1, i = !1;
  const p = () => {
    r = !1, s = null, i || n(Ct(t, l, a));
  }, d = () => {
    if (!(i || r))
      if (r = !0, typeof t.requestAnimationFrame == "function") {
        const y = t.requestAnimationFrame(p);
        r && (s = y);
      } else
        p();
  }, u = t.matchMedia?.("(prefers-reduced-motion: reduce)"), c = () => d();
  t.addEventListener("resize", d, { passive: !0 }), t.addEventListener("orientationchange", d, { passive: !0 }), t.addEventListener("scroll", d, { passive: !0 }), t.visualViewport?.addEventListener("resize", d, { passive: !0 }), t.visualViewport?.addEventListener("scroll", d, { passive: !0 }), u?.addEventListener?.("change", c);
  let b = null, o = null, f = null, g = null;
  const C = () => {
    if (typeof MutationObserver > "u") return;
    const y = Oe(l, "custom-style");
    y !== g && (f?.disconnect(), f = null, g = y, y && (f = new MutationObserver(() => d()), f.observe(y, {
      childList: !0,
      characterData: !0,
      subtree: !0,
      attributes: !0
    })));
  };
  return typeof MutationObserver < "u" && (b = new MutationObserver(() => d()), l.documentElement && b.observe(l.documentElement, {
    attributes: !0,
    attributeFilter: ["style", "class"]
  }), l.body && b.observe(l.body, {
    attributes: !0,
    attributeFilter: ["style", "class"]
  }), C(), l.head && (o = new MutationObserver(() => {
    C(), d();
  }), o.observe(l.head, { childList: !0 }))), l.documentElement?.addEventListener("transitionend", d, { passive: !0 }), l.body?.addEventListener("transitionend", d, { passive: !0 }), n(Ct(t, l, a)), () => {
    i = !0, s !== null && typeof t.cancelAnimationFrame == "function" && t.cancelAnimationFrame(s), b?.disconnect(), o?.disconnect(), f?.disconnect(), g = null, l.documentElement?.removeEventListener("transitionend", d), l.body?.removeEventListener("transitionend", d), t.removeEventListener("resize", d), t.removeEventListener("orientationchange", d), t.removeEventListener("scroll", d), t.visualViewport?.removeEventListener("resize", d), t.visualViewport?.removeEventListener("scroll", d), u?.removeEventListener?.("change", c);
  };
}
function ft(n, t) {
  if (!n) return !1;
  try {
    const a = t.getComputedStyle(n).backgroundImage?.trim() ?? "";
    return a !== "" && a !== "none";
  } catch {
    return !1;
  }
}
function Ll(n = window, t = document, l = "auto") {
  try {
    const a = n.getComputedStyle(t.documentElement), s = t.body ? n.getComputedStyle(t.body) : null, r = (p) => {
      const d = a.getPropertyValue(p)?.trim() ?? "";
      return d || (s?.getPropertyValue?.(p)?.trim() ?? "");
    }, i = ft(t.body, n) || ft(Oe(t, "bg1"), n) || ft(Oe(t, "bg_custom"), n);
    return El(
      {
        blurTint: W(r("--SmartThemeBlurTintColor")),
        bodyBg: W(s?.backgroundColor ?? ""),
        bodyText: W(r("--SmartThemeBodyColor")),
        border: W(r("--SmartThemeBorderColor")),
        quote: W(r("--SmartThemeQuoteColor")),
        em: W(r("--SmartThemeEmColor")),
        shadow: W(r("--SmartThemeShadowColor")),
        hasBgLayerImage: i
      },
      l
    );
  } catch {
    return at;
  }
}
const ln = `${et.prefix}-modal-host`, mt = `data-${et.prefix}-owner`;
function gt(n) {
  if (!n || !n.isConnected || n.hidden || n.hasAttribute("disabled") || typeof n.focus != "function") return !1;
  const t = n.ownerDocument.defaultView;
  let l = n;
  for (; l; ) {
    if (l.hidden || l.inert) return !1;
    const s = t?.getComputedStyle(l);
    if (s && (s.display === "none" || s.visibility === "hidden")) return !1;
    l = l.parentElement;
  }
  if (!!(t && t.innerWidth > 0) && typeof n.getBoundingClientRect == "function" && n.ownerDocument.body.getBoundingClientRect().width > 0) {
    const s = n.getBoundingClientRect();
    if (s.width <= 0 || s.height <= 0) return !1;
  }
  return !0;
}
function Il(n, t = window, l = document) {
  let a = !1, s = !1, r = null, i = null, p = null, d = null, u = null, c = null, b = null, o = null;
  const f = () => {
    const x = n.getState();
    return x.mode === "normal" ? x.fluidity.perf.preferences.themeMode : "auto";
  }, g = (x) => {
    if (!r) return;
    c = x;
    const H = f(), I = Ll(t, l, H), F = Ml(I);
    for (const [V, q] of Object.entries(F))
      r.style.setProperty(V, q);
    r.setAttribute("data-theme-mode", I.mode), r.setAttribute("data-theme-tone", I.tone), r.style.setProperty("--lb-vw", `${x.width}px`), r.style.setProperty("--lb-vh", `${x.height}px`), r.style.setProperty("--lb-top", `${x.offsetTop}px`), r.style.setProperty("--lb-left", `${x.offsetLeft}px`), r.style.setProperty("--lb-inv-sx", String(x.invScaleX)), r.style.setProperty("--lb-inv-sy", String(x.invScaleY)), x.reducedMotion ? r.setAttribute("data-reduced-motion", "1") : r.removeAttribute("data-reduced-motion");
  };
  let C = !1;
  const y = (x) => {
    if (!C) {
      C = !0;
      try {
        x();
      } finally {
        C = !1;
      }
    }
  }, R = (x) => {
    if (!a || !r) return;
    const H = x.target;
    H && (H === r || r.contains(H)) || y(() => o?.focusActiveLayer());
  }, _ = (x) => {
    a && y(() => o?.enforceTopmostFocus(x.target));
  }, L = (x) => {
    if (!a || !r || x.isComposing || x.keyCode === 229 || (typeof x.composedPath == "function" ? x.composedPath() : []).includes(r) || x.target === r) return;
    const F = l.activeElement, V = !F || F === l.body || F === l.documentElement || F === r && !i?.activeElement;
    if (x.key === "Escape" && V) {
      x.preventDefault(), x.stopImmediatePropagation(), o?.handleExternalEscape();
      return;
    }
    V && (x.key === "Tab" || x.key === "Enter" && (x.ctrlKey || x.metaKey || x.altKey)) && (x.preventDefault(), x.stopImmediatePropagation(), y(() => o?.focusActiveLayer()));
  }, M = (x) => {
    !p || !i || !a || (g(x), Ot(
      un(kl, {
        controller: n,
        viewport: x,
        shadowRoot: i,
        onClose: $,
        registerLayerHandlers: (H) => {
          o = H;
        }
      }),
      p
    ));
  }, A = (x) => {
    if (s || a) return;
    const H = Oe(l, ln);
    if (H && H.getAttribute(mt) !== "1")
      return;
    if (H && H.remove(), x !== void 0)
      b = x;
    else {
      let U = l.activeElement;
      for (; U && U.shadowRoot?.activeElement; )
        U = U.shadowRoot.activeElement;
      b = U && typeof U.focus == "function" ? U : null;
    }
    const I = l.createElement("div");
    I.id = ln, I.setAttribute(mt, "1");
    const F = I.attachShadow({ mode: "open" }), V = l.createElement("style");
    V.textContent = Cl;
    const q = l.createElement("div");
    q.className = "lb-vp-probe", q.setAttribute("aria-hidden", "true");
    const T = l.createElement("div");
    T.className = "lb-mount-root", F.appendChild(V), F.appendChild(q), F.appendChild(T);
    const j = l.body ?? l.documentElement;
    if (!j) return;
    j.appendChild(I), r = I, i = F, p = T, a = !0, l.addEventListener("focusin", R, !0), F.addEventListener("focusin", _, !0), t.addEventListener("keydown", L, !0);
    const X = Ct(t, l, q);
    M(X), d = Rl((U) => M(U), t, l, q);
    let ie = f();
    u = n.subscribe((U) => {
      const ce = U.mode === "normal" ? U.fluidity.perf.preferences.themeMode : "auto";
      ce !== ie && c && (ie = ce, g(c));
    });
  }, $ = () => {
    if (!a) return;
    a = !1, l.removeEventListener("focusin", R, !0), i?.removeEventListener("focusin", _, !0), t.removeEventListener("keydown", L, !0), d && (d(), d = null), u && (u(), u = null), c = null, p && Ot(null, p), r && r.getAttribute(mt) === "1" && r.isConnected && r.remove(), r = null, i = null, p = null, o = null;
    const x = b;
    b = null;
    const H = typeof x == "function" ? x() : x;
    if (gt(H) && (H.focus(), l.activeElement === H))
      return;
    const I = Oe(l, "extensions-settings-button");
    if (I instanceof HTMLElement) {
      for (const V of [
        I.querySelector(":scope > .drawer-toggle > .drawer-icon"),
        I.querySelector(":scope > .drawer-toggle, :scope > button"),
        I
      ])
        if (gt(V) && (V.focus(), l.activeElement === V))
          return;
    }
    const F = Oe(l, "extensionsMenuButton");
    F instanceof HTMLElement && gt(F) && F.focus();
  };
  return {
    open: A,
    close: $,
    isOpen: () => a,
    destroy: () => {
      s || ($(), s = !0);
    }
  };
}
export {
  Il as createShadowPanelHost
};
