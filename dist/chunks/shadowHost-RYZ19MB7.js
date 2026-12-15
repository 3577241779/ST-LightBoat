import { a as pe } from "./roots-sY3G9w5n.js";
import { a as j, L as Re } from "./contract-Chm80AUm.js";
import { f as q, a as Xt, b as Zt, c as Jt, d as en, e as tn, g as De, h as nn, i as rn, j as Et, k as st, l as it, m as ot, n as an, o as be, p as ln, q as sn, r as on } from "./copy-BjhMAs3s.js";
var Ie, D, Pt, re, ct, Rt, Ht, qe, Te, me, Bt, et, We, Qe, He = {}, Be = [], cn = /acit|ex(?:s|g|n|p|$)|rph|grid|ows|mnc|ntw|ine[ch]|zoo|^ord|itera/i, Fe = Array.isArray;
function te(n, e) {
  for (var r in e) n[r] = e[r];
  return n;
}
function tt(n) {
  n && n.parentNode && n.parentNode.removeChild(n);
}
function Lt(n, e, r) {
  var s, l, a, i = {};
  for (a in e) a == "key" ? s = e[a] : a == "ref" ? l = e[a] : i[a] = e[a];
  if (arguments.length > 2 && (i.children = arguments.length > 3 ? Ie.call(arguments, 2) : r), typeof n == "function" && n.defaultProps != null) for (a in n.defaultProps) i[a] === void 0 && (i[a] = n.defaultProps[a]);
  return Me(n, i, s, l, null);
}
function Me(n, e, r, s, l) {
  var a = { type: n, props: e, key: r, ref: s, __k: null, __: null, __b: 0, __e: null, __c: null, constructor: void 0, __v: l ?? ++Pt, __i: -1, __u: 0 };
  return l == null && D.vnode != null && D.vnode(a), a;
}
function J(n) {
  return n.children;
}
function Ee(n, e) {
  this.props = n, this.context = e;
}
function ie(n, e) {
  if (e == null) return n.__ ? ie(n.__, n.__i + 1) : null;
  for (var r; e < n.__k.length; e++) if ((r = n.__k[e]) != null && r.__e != null) return r.__e;
  return typeof n.type == "function" ? ie(n) : null;
}
function dn(n) {
  if (n.__P && n.__d) {
    var e = n.__v, r = e.__e, s = [], l = [], a = te({}, e);
    a.__v = e.__v + 1, D.vnode && D.vnode(a), nt(n.__P, a, e, n.__n, n.__P.namespaceURI, 32 & e.__u ? [r] : null, s, r ?? ie(e), !!(32 & e.__u), l), a.__v = e.__v, a.__.__k[a.__i] = a, Nt(s, a, l), e.__e = e.__ = null, a.__e != r && At(a);
  }
}
function At(n) {
  if ((n = n.__) != null && n.__c != null) return n.__e = n.__c.base = null, n.__k.some(function(e) {
    if (e != null && e.__e != null) return n.__e = n.__c.base = e.__e;
  }), At(n);
}
function dt(n) {
  (!n.__d && (n.__d = !0) && re.push(n) && !Le.__r++ || ct != D.debounceRendering) && ((ct = D.debounceRendering) || Rt)(Le);
}
function Le() {
  try {
    for (var n, e = 1; re.length; ) re.length > e && re.sort(Ht), n = re.shift(), e = re.length, dn(n);
  } finally {
    re.length = Le.__r = 0;
  }
}
function $t(n, e, r, s, l, a, i, u, c, d, b) {
  var p, o, f, g, w, _, C = s && s.__k || Be, m = e.length;
  for (c = un(r, e, C, c, m), p = 0; p < m; p++) (f = r.__k[p]) != null && (o = f.__i != -1 && C[f.__i] || He, f.__i = p, _ = nt(n, f, o, l, a, i, u, c, d, b), g = f.__e, f.ref && o.ref != f.ref && (o.ref && rt(o.ref, null, f), b.push(f.ref, f.__c || g, f)), w == null && g != null && (w = g), 4 & f.__u ? (c = It(f, c, n), o.__e && (o.__e = null)) : typeof f.type == "function" && _ !== void 0 ? c = _ : g && (c = g.nextSibling), f.__u &= -7);
  return r.__e = w, c;
}
function un(n, e, r, s, l) {
  var a, i, u, c, d, b = r.length, p = b, o = 0;
  for (n.__k = new Array(l), a = 0; a < l; a++) (i = e[a]) != null && typeof i != "boolean" && typeof i != "function" ? (typeof i == "string" || typeof i == "number" || typeof i == "bigint" || i.constructor == String ? i = n.__k[a] = Me(null, i, null, null, null) : Fe(i) ? i = n.__k[a] = Me(J, { children: i }, null, null, null) : i.constructor === void 0 && i.__b > 0 ? i = n.__k[a] = Me(i.type, i.props, i.key, i.ref ? i.ref : null, i.__v) : n.__k[a] = i, c = a + o, i.__ = n, i.__b = n.__b + 1, u = null, (d = i.__i = bn(i, r, c, p)) != -1 && (p--, (u = r[d]) && (u.__u |= 2)), u == null || u.__v == null ? (d == -1 && (l > b ? o-- : l < b && o++), typeof i.type != "function" && (i.__u |= 4)) : d != c && (d == c - 1 ? o-- : d == c + 1 ? o++ : (d > c ? o-- : o++, i.__u |= 4))) : n.__k[a] = null;
  if (p) for (a = 0; a < b; a++) (u = r[a]) != null && (2 & u.__u) == 0 && (u.__e == s && (s = ie(u)), zt(u, u));
  return s;
}
function It(n, e, r) {
  var s, l;
  if (typeof n.type == "function") {
    for (s = n.__k, l = 0; s && l < s.length; l++) s[l] && (s[l].__ = n, e = It(s[l], e, r));
    return e;
  }
  n.__e != e && (e && n.type && !e.parentNode && (e = ie(n)), e = r.insertBefore(n.__e, e || null));
  do
    e = e && e.nextSibling;
  while (e != null && e.nodeType == 8);
  return e;
}
function bn(n, e, r, s) {
  var l, a, i, u = n.key, c = n.type, d = e[r], b = d != null && (2 & d.__u) == 0;
  if (d === null && u == null || b && u == d.key && c == d.type) return r;
  if (s > (b ? 1 : 0)) {
    for (l = r - 1, a = r + 1; l >= 0 || a < e.length; ) if ((d = e[i = l >= 0 ? l-- : a++]) != null && (2 & d.__u) == 0 && u == d.key && c == d.type) return i;
  }
  return -1;
}
function ut(n, e, r) {
  e[0] == "-" ? n.setProperty(e, r ?? "") : n[e] = r == null ? "" : typeof r != "number" || cn.test(e) ? r : r + "px";
}
function ke(n, e, r, s, l) {
  var a, i;
  e: if (e == "style") if (typeof r == "string") n.style.cssText = r;
  else {
    if (typeof s == "string" && (n.style.cssText = s = ""), s) for (e in s) r && e in r || ut(n.style, e, "");
    if (r) for (e in r) s && r[e] == s[e] || ut(n.style, e, r[e]);
  }
  else if (e[0] == "o" && e[1] == "n") a = e != (e = e.replace(Bt, "$1")), i = e.toLowerCase(), e = i in n || e == "onFocusOut" || e == "onFocusIn" ? i.slice(2) : e.slice(2), n.l || (n.l = {}), n.l[e + a] = r, r ? s ? r[me] = s[me] : (r[me] = et, n.addEventListener(e, a ? Qe : We, a)) : n.removeEventListener(e, a ? Qe : We, a);
  else {
    if (l == "http://www.w3.org/2000/svg") e = e.replace(/xlink(H|:h)/, "h").replace(/sName$/, "s");
    else if (e != "width" && e != "height" && e != "href" && e != "list" && e != "form" && e != "tabIndex" && e != "download" && e != "rowSpan" && e != "colSpan" && e != "role" && e != "popover" && e in n) try {
      n[e] = r ?? "";
      break e;
    } catch {
    }
    typeof r == "function" || (r == null || r === !1 && e[4] != "-" ? n.removeAttribute(e) : n.setAttribute(e, e == "popover" && r == 1 ? "" : r));
  }
}
function bt(n) {
  return function(e) {
    if (this.l) {
      var r = this.l[e.type + n];
      if (e[Te] == null) e[Te] = et++;
      else if (e[Te] < r[me]) return;
      return r(D.event ? D.event(e) : e);
    }
  };
}
function nt(n, e, r, s, l, a, i, u, c, d) {
  var b, p, o, f, g, w, _, C, m, S, R, A, E, y, h, M, P = e.type;
  if (e.constructor !== void 0) return null;
  128 & r.__u && (c = !!(32 & r.__u), a = [u = e.__e = r.__e]), (b = D.__b) && b(e);
  e: if (typeof P == "function") {
    p = i.length;
    try {
      if (m = e.props, S = P.prototype && P.prototype.render, R = (b = P.contextType) && s[b.__c], A = b ? R ? R.props.value : b.__ : s, r.__c ? C = (o = e.__c = r.__c).__ = o.__E : (S ? e.__c = o = new P(m, A) : (e.__c = o = new Ee(m, A), o.constructor = P, o.render = fn), R && R.sub(o), o.state || (o.state = {}), o.__n = s, f = o.__d = !0, o.__h = [], o._sb = []), S && o.__s == null && (o.__s = o.state), S && P.getDerivedStateFromProps != null && (o.__s == o.state && (o.__s = te({}, o.__s)), te(o.__s, P.getDerivedStateFromProps(m, o.__s))), g = o.props, w = o.state, o.__v = e, f) S && P.getDerivedStateFromProps == null && o.componentWillMount != null && o.componentWillMount(), S && o.componentDidMount != null && o.__h.push(o.componentDidMount);
      else {
        if (S && P.getDerivedStateFromProps == null && m !== g && o.componentWillReceiveProps != null && o.componentWillReceiveProps(m, A), e.__v == r.__v || !o.__e && o.shouldComponentUpdate != null && o.shouldComponentUpdate(m, o.__s, A) === !1) {
          e.__v != r.__v && (o.props = m, o.state = o.__s, o.__d = !1), e.__e = r.__e, e.__k = r.__k, e.__k.some(function(B) {
            B && (B.__ = e);
          }), Be.push.apply(o.__h, o._sb), o._sb = [], o.__h.length && i.push(o), u = ie(r);
          break e;
        }
        o.componentWillUpdate != null && o.componentWillUpdate(m, o.__s, A), S && o.componentDidUpdate != null && o.__h.push(function() {
          o.componentDidUpdate(g, w, _);
        });
      }
      if (o.context = A, o.props = m, o.__P = n, o.__e = !1, E = D.__r, y = 0, S) o.state = o.__s, o.__d = !1, E && E(e), b = o.render(o.props, o.state, o.context), Be.push.apply(o.__h, o._sb), o._sb = [];
      else do
        o.__d = !1, E && E(e), b = o.render(o.props, o.state, o.context), o.state = o.__s;
      while (o.__d && ++y < 25);
      o.state = o.__s, o.getChildContext != null && (s = te(te({}, s), o.getChildContext())), S && !f && o.getSnapshotBeforeUpdate != null && (_ = o.getSnapshotBeforeUpdate(g, w)), h = b != null && b.type === J && b.key == null ? Ot(b.props.children) : b, u = $t(n, Fe(h) ? h : [h], e, r, s, l, a, i, u, c, d), o.base = e.__e, e.__u &= -161, o.__h.length && i.push(o), C && (o.__E = o.__ = null);
    } catch (B) {
      if (i.length = p, e.__v = null, c || a != null) {
        if (B.then) {
          for (e.__u |= c ? 160 : 128; u && u.nodeType == 8 && u.nextSibling; ) u = u.nextSibling;
          a != null && (a[a.indexOf(u)] = null), e.__e = u;
        } else if (a != null) for (M = a.length; M--; ) tt(a[M]);
      } else e.__e = r.__e;
      e.__k == null && (e.__k = r.__k || []), B.then || Ft(e), D.__e(B, e, r);
    }
  } else a == null && e.__v == r.__v ? (e.__k = r.__k, e.__e = r.__e) : u = e.__e = pn(r.__e, e, r, s, l, a, i, c, d);
  return (b = D.diffed) && b(e), 128 & e.__u ? void 0 : u;
}
function Ft(n) {
  n && (n.__c && (n.__c.__e = !0), n.__k && n.__k.some(Ft));
}
function Nt(n, e, r) {
  for (var s = 0; s < r.length; s++) rt(r[s], r[++s], r[++s]);
  D.__c && D.__c(e, n), n.some(function(l) {
    try {
      n = l.__h, l.__h = [], n.some(function(a) {
        a.call(l);
      });
    } catch (a) {
      D.__e(a, l.__v);
    }
  });
}
function Ot(n) {
  return typeof n != "object" || n == null || n.__b > 0 ? n : Fe(n) ? n.map(Ot) : n.constructor !== void 0 ? null : te({}, n);
}
function pn(n, e, r, s, l, a, i, u, c) {
  var d, b, p, o, f, g, w, _ = r.props || He, C = e.props, m = e.type;
  if (m == "svg" ? l = "http://www.w3.org/2000/svg" : m == "math" ? l = "http://www.w3.org/1998/Math/MathML" : l || (l = "http://www.w3.org/1999/xhtml"), a != null) {
    for (d = 0; d < a.length; d++) if ((f = a[d]) && "setAttribute" in f == !!m && (m ? f.localName == m : f.nodeType == 3)) {
      n = f, a[d] = null;
      break;
    }
  }
  if (n == null) {
    if (m == null) return document.createTextNode(C);
    n = document.createElementNS(l, m, C.is && C), u && (D.__m && D.__m(e, a), u = !1), a = null;
  }
  if (m == null) _ === C || u && n.data == C || (n.data = C);
  else {
    if (a = m == "textarea" && C.defaultValue != null ? null : a && Ie.call(n.childNodes), !u && a != null) for (_ = {}, d = 0; d < n.attributes.length; d++) _[(f = n.attributes[d]).name] = f.value;
    for (d in _) f = _[d], d == "dangerouslySetInnerHTML" ? p = f : d == "children" || d in C || d == "value" && "defaultValue" in C || d == "checked" && "defaultChecked" in C || ke(n, d, null, f, l);
    for (d in C) f = C[d], d == "children" ? o = f : d == "dangerouslySetInnerHTML" ? b = f : d == "value" ? g = f : d == "checked" ? w = f : u && typeof f != "function" || _[d] === f || ke(n, d, f, _[d], l);
    if (b) u || p && (b.__html == p.__html || b.__html == n.innerHTML) || (n.innerHTML = b.__html), e.__k = [];
    else if (p && (n.innerHTML = ""), $t(e.type == "template" ? n.content : n, Fe(o) ? o : [o], e, r, s, m == "foreignObject" ? "http://www.w3.org/1999/xhtml" : l, a, i, a ? a[0] : r.__k && ie(r, 0), u, c), a != null) for (d = a.length; d--; ) tt(a[d]);
    u && m != "textarea" || (d = "value", m == "progress" && g == null ? n.removeAttribute("value") : g != null && (g !== n[d] || m == "progress" && !g || m == "option" && g != _[d]) && ke(n, d, g, _[d], l), d = "checked", w != null && w != n[d] && ke(n, d, w, _[d], l));
  }
  return n;
}
function rt(n, e, r) {
  try {
    if (typeof n == "function") {
      var s = typeof n.__u == "function";
      s && n.__u(), s && e == null || (n.__u = n(e));
    } else n.current = e;
  } catch (l) {
    D.__e(l, r);
  }
}
function zt(n, e, r) {
  var s, l;
  if (D.unmount && D.unmount(n), (s = n.ref) && (s.current && s.current != n.__e || rt(s, null, e)), (s = n.__c) != null) {
    if (s.componentWillUnmount) try {
      s.componentWillUnmount();
    } catch (a) {
      D.__e(a, e);
    }
    s.base = s.__P = s.__n = null;
  }
  if (s = n.__k) for (l = 0; l < s.length; l++) s[l] && zt(s[l], e, r || typeof n.type != "function");
  r || tt(n.__e), n.__c = n.__ = n.__e = void 0;
}
function fn(n, e, r) {
  return this.constructor(n, r);
}
function pt(n, e, r) {
  var s, l, a, i;
  e == document && (e = document.documentElement), D.__ && D.__(n, e), l = (s = !1) ? null : e.__k, a = [], i = [], nt(e, n = e.__k = Lt(J, null, [n]), l || He, He, e.namespaceURI, l ? null : e.firstChild ? Ie.call(e.childNodes) : null, a, l ? l.__e : e.firstChild, s, i), Nt(a, n, i), n.props.children = null;
}
Ie = Be.slice, D = { __e: function(n, e, r, s) {
  for (var l, a, i; e = e.__; ) if ((l = e.__c) && !l.__) try {
    if ((a = l.constructor) && a.getDerivedStateFromError != null && (l.setState(a.getDerivedStateFromError(n)), i = l.__d), l.componentDidCatch != null && (l.componentDidCatch(n, s || {}), i = l.__d), i) return l.__E = l;
  } catch (u) {
    n = u;
  }
  throw n;
} }, Pt = 0, Ee.prototype.setState = function(n, e) {
  var r;
  r = this.__s != null && this.__s != this.state ? this.__s : this.__s = te({}, this.state), typeof n == "function" && (n = n(te({}, r), this.props)), n && te(r, n), n != null && this.__v && (e && this._sb.push(e), dt(this));
}, Ee.prototype.forceUpdate = function(n) {
  this.__v && (this.__e = !0, n && this.__h.push(n), dt(this));
}, Ee.prototype.render = J, re = [], Rt = typeof Promise == "function" ? Promise.prototype.then.bind(Promise.resolve()) : setTimeout, Ht = function(n, e) {
  return n.__v.__b - e.__v.__b;
}, Le.__r = 0, qe = Math.random().toString(8), Te = "__d" + qe, me = "__a" + qe, Bt = /(PointerCapture)$|Capture$/i, et = 0, We = bt(!1), Qe = bt(!0);
var hn = 0;
function t(n, e, r, s, l, a) {
  e || (e = {});
  var i, u, c = e;
  if ("ref" in c) for (u in c = {}, e) u == "ref" ? i = e[u] : c[u] = e[u];
  var d = { type: n, props: c, key: r, ref: i, __k: null, __: null, __b: 0, __e: null, __c: null, constructor: void 0, __v: --hn, __i: -1, __u: 0, __source: l, __self: a };
  if (typeof n == "function" && (i = n.defaultProps)) for (u in i) c[u] === void 0 && (c[u] = i[u]);
  return D.vnode && D.vnode(d), d;
}
var fe, V, Ke, ft, ve = 0, Dt = [], W = D, ht = W.__b, mt = W.__r, vt = W.diffed, gt = W.__c, _t = W.unmount, yt = W.__;
function Ne(n, e) {
  W.__h && W.__h(V, n, ve || e), ve = 0;
  var r = V.__H || (V.__H = { __: [], __h: [] });
  return n >= r.__.length && r.__.push({}), r.__[n];
}
function G(n) {
  return ve = 1, mn(Ut, n);
}
function mn(n, e, r) {
  var s = Ne(fe++, 2);
  if (s.t = n, !s.__c && (s.__ = [Ut(void 0, e), function(u) {
    var c = s.__N ? s.__N[0] : s.__[0], d = s.t(c, u);
    c !== d && (s.__N = [d, s.__[1]], s.__c.setState({}));
  }], s.__c = V, !V.__f)) {
    var l = function(u, c, d) {
      if (!s.__c.__H) return !0;
      var b = !1, p = s.__c.props !== u;
      if (s.__c.__H.__.some(function(f) {
        if (f.__N) {
          b = !0;
          var g = f.__[0];
          f.__ = f.__N, f.__N = void 0, g !== f.__[0] && (p = !0);
        }
      }), a) {
        var o = a.call(this, u, c, d);
        return b ? o || p : o;
      }
      return !b || p;
    };
    V.__f = !0;
    var a = V.shouldComponentUpdate, i = V.componentWillUpdate;
    V.componentWillUpdate = function(u, c, d) {
      if (this.__e) {
        var b = a;
        a = void 0, l(u, c, d), a = b;
      }
      i && i.call(this, u, c, d);
    }, V.shouldComponentUpdate = l;
  }
  return s.__N || s.__;
}
function X(n, e) {
  var r = Ne(fe++, 3);
  !W.__s && at(r.__H, e) && (r.__ = n, r.u = e, V.__H.__h.push(r));
}
function qt(n, e) {
  var r = Ne(fe++, 4);
  !W.__s && at(r.__H, e) && (r.__ = n, r.u = e, V.__h.push(r));
}
function H(n) {
  return ve = 5, Kt(function() {
    return { current: n };
  }, []);
}
function Kt(n, e) {
  var r = Ne(fe++, 7);
  return at(r.__H, e) && (r.__ = n(), r.__H = e, r.__h = n), r.__;
}
function Ye(n, e) {
  return ve = 8, Kt(function() {
    return n;
  }, e);
}
function vn() {
  for (var n; n = Dt.shift(); ) {
    var e = n.__H;
    if (n.__P && e) try {
      e.__h.some(Pe), e.__h.some(Xe), e.__h = [];
    } catch (r) {
      e.__h = [], W.__e(r, n.__v);
    }
  }
}
W.__b = function(n) {
  V = null, ht && ht(n);
}, W.__ = function(n, e) {
  n && e.__k && e.__k.__m && (n.__m = e.__k.__m), yt && yt(n, e);
}, W.__r = function(n) {
  mt && mt(n), fe = 0;
  var e = (V = n.__c).__H;
  e && (Ke === V ? (e.__h = [], V.__h = [], e.__.some(function(r) {
    r.__N && (r.__ = r.__N), r.u = r.__N = void 0;
  })) : (e.__h.some(Pe), e.__h.some(Xe), e.__h = [], fe = 0)), Ke = V;
}, W.diffed = function(n) {
  vt && vt(n);
  var e = n.__c;
  e && e.__H && (e.__H.__h.length && (Dt.push(e) !== 1 && ft === W.requestAnimationFrame || ((ft = W.requestAnimationFrame) || gn)(vn)), e.__H.__.some(function(r) {
    r.u && (r.__H = r.u, r.u = void 0);
  })), Ke = V = null;
}, W.__c = function(n, e) {
  e.some(function(r) {
    try {
      r.__h.some(Pe), r.__h = r.__h.filter(function(s) {
        return !s.__ || Xe(s);
      });
    } catch (s) {
      e.some(function(l) {
        l.__h && (l.__h = []);
      }), e = [], W.__e(s, r.__v);
    }
  }), gt && gt(n, e);
}, W.unmount = function(n) {
  _t && _t(n);
  var e, r = n.__c;
  r && r.__H && (r.__H.__.some(function(s) {
    try {
      Pe(s);
    } catch (l) {
      e = l;
    }
  }), r.__H = void 0, e && W.__e(e, r.__v));
};
var xt = typeof requestAnimationFrame == "function";
function gn(n) {
  var e, r = function() {
    clearTimeout(s), xt && cancelAnimationFrame(e), setTimeout(n);
  }, s = setTimeout(r, 35);
  xt && (e = requestAnimationFrame(r));
}
function Pe(n) {
  var e = V, r = n.__c;
  typeof r == "function" && (n.__c = void 0, r()), V = e;
}
function Xe(n) {
  var e = V;
  n.__c = n.__(), V = e;
}
function at(n, e) {
  return !n || n.length !== e.length || e.some(function(r, s) {
    return r !== n[s];
  });
}
function Ut(n, e) {
  return typeof e == "function" ? e(n) : e;
}
function _n(n) {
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
function yn(n) {
  const {
    open: e,
    title: r,
    description: s,
    note: l,
    confirmLabel: a,
    cancelLabel: i = "取消",
    tone: u = "primary",
    busy: c = !1,
    onConfirm: d,
    onCancel: b
  } = n, p = H(null), o = H(null), f = H(null);
  return X(() => {
    if (!e) return;
    ((c ? null : f.current) ?? o.current ?? p.current)?.focus();
  }, [e, c]), e ? /* @__PURE__ */ t(
    "div",
    {
      class: "lb-dialog-backdrop",
      role: "presentation",
      onClick: (w) => {
        w.target === w.currentTarget && !c && b();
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
          onKeyDown: (w) => {
            if (w.stopPropagation(), !(w.isComposing || w.keyCode === 229)) {
              if (w.key === "Escape") {
                w.preventDefault(), c || b();
                return;
              }
              if (w.key === "Tab" && p.current) {
                const _ = _n(p.current);
                if (_.length === 0) {
                  w.preventDefault(), (o.current ?? p.current).focus();
                  return;
                }
                const C = _[0], m = _[_.length - 1], S = p.current.getRootNode().activeElement;
                w.shiftKey && (S === C || S === p.current || S === o.current) ? (w.preventDefault(), m.focus()) : !w.shiftKey && S === m && (w.preventDefault(), C.focus());
              }
            }
          },
          children: [
            /* @__PURE__ */ t("div", { class: "lb-dialog-head", children: [
              /* @__PURE__ */ t("div", { children: /* @__PURE__ */ t("h3", { ref: o, id: "lb-confirm-title", class: "lb-dialog-title", tabIndex: -1, children: r }) }),
              /* @__PURE__ */ t(
                "button",
                {
                  ref: f,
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
              /* @__PURE__ */ t("p", { class: "lb-card-desc", style: { margin: 0, color: "var(--lb-text)" }, children: s }),
              l ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": u === "danger" ? "danger" : "warn", children: l }) : null
            ] }),
            /* @__PURE__ */ t("div", { class: "lb-dialog-foot", children: /* @__PURE__ */ t("div", { class: "lb-dialog-btns", children: [
              /* @__PURE__ */ t("button", { type: "button", class: "lb-btn", disabled: c, onClick: b, children: i }),
              /* @__PURE__ */ t(
                "button",
                {
                  type: "button",
                  class: "lb-btn",
                  "data-variant": u === "danger" ? "danger" : "primary",
                  disabled: c,
                  onClick: () => void d(),
                  children: c ? "处理中…" : a
                }
              )
            ] }) })
          ]
        }
      )
    }
  ) : null;
}
const Ue = 25;
function Ae(n) {
  return n.status === "ready_batch" || n.status === "ready_single" || n.status === "readonly_preview";
}
function xn(n) {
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
function wn(n) {
  const {
    preview: e,
    submission: r,
    isActivationBlockedByHeldKey: s,
    onToggleExclude: l,
    onCancel: a,
    onCloseOnly: i,
    onConfirm: u
  } = n, c = H(null), d = H(null), b = H(null), p = H(
    null
  ), [o, f] = G(1), g = Ae(e), w = g ? e.previewRevision : null;
  if (X(() => {
    p.current = null, f(1), g && (b.current ?? d.current ?? c.current)?.focus();
  }, [g, w]), !Ae(e)) return null;
  const _ = r.status === "prechecking" || r.status === "in_flight", C = r.status === "locked_unknown", m = (e.status === "ready_batch" || e.status === "ready_single") && !_ && !C, S = () => {
    if (p.current = null, _) {
      i();
      return;
    }
    a(e.previewRevision);
  }, R = (k) => {
    if (k.stopPropagation(), !(k.isComposing || k.keyCode === 229)) {
      if (k.key === "Escape") {
        k.preventDefault(), S();
        return;
      }
      if (k.key === "Tab" && c.current) {
        const x = xn(c.current);
        if (x.length === 0) {
          k.preventDefault(), (d.current ?? c.current).focus();
          return;
        }
        const K = x[0], O = x[x.length - 1], $ = c.current.getRootNode().activeElement;
        k.shiftKey && ($ === K || $ === c.current || $ === d.current) ? (k.preventDefault(), O.focus()) : !k.shiftKey && $ === O && (k.preventDefault(), K.focus());
      }
    }
  }, A = e.status === "ready_batch" ? "确认批量隐藏（最早连续段）" : e.status === "ready_single" ? `确认单楼隐藏（#${e.targetIndex}）` : e.mode === "single" ? "单楼隐藏只读预览" : "批量隐藏只读预览", E = e.status === "ready_single" ? [e.item] : e.items, y = e.status === "ready_single" ? 1 : E.length, h = Math.max(1, Math.ceil(E.length / Ue)), M = Math.min(o, h), P = E.slice((M - 1) * Ue, M * Ue), B = `#${e.targetRange.start}–#${e.targetRange.end}`, I = e.status === "ready_batch" || e.status === "ready_single" ? `${e.sessionSummary.entityLabel} · ${e.sessionSummary.chatFile}` : "当前单聊", z = (k) => {
    if (!m || e.status !== "ready_batch" && e.status !== "ready_single") return;
    if (s?.()) {
      p.current = null;
      return;
    }
    const x = p.current;
    p.current = null;
    const K = k.currentTarget;
    x !== null && (x.rev !== e.previewRevision || x.btn !== K) || u(e.confirmationToken, e.previewRevision);
  };
  return /* @__PURE__ */ t(
    "div",
    {
      class: "lb-dialog-backdrop",
      role: "presentation",
      onClick: (k) => {
        k.target === k.currentTarget && S();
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
          onKeyDown: R,
          children: [
            /* @__PURE__ */ t("div", { class: "lb-dialog-head", children: [
              /* @__PURE__ */ t("div", { children: [
                /* @__PURE__ */ t("h3", { ref: d, id: "lb-hide-preview-title", class: "lb-dialog-title", tabIndex: -1, children: A }),
                /* @__PURE__ */ t("p", { class: "lb-card-desc lb-num", style: { margin: "2px 0 0" }, children: [
                  "会话：",
                  I,
                  " · 冻结范围 ",
                  B,
                  " · 本次共 ",
                  y,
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
                  onClick: S,
                  children: "✕"
                }
              )
            ] }),
            /* @__PURE__ */ t("div", { class: "lb-dialog-body", children: [
              e.status === "readonly_preview" ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "warn", children: [
                /* @__PURE__ */ t("span", { class: "lb-banner-title", children: "当前仅提供只读预览（已禁用隐藏提交）" }),
                /* @__PURE__ */ t("span", { children: q(e.error) })
              ] }) : null,
              e.status === "ready_batch" && e.stats.unshownOlderCount > 0 ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "info", children: /* @__PURE__ */ t("span", { class: "lb-num", children: [
                "较老合格消息共 ",
                e.stats.olderTotalCount,
                " 条；本次仅针对最早连续段 ",
                B,
                "（",
                y,
                " ",
                "条），其余 ",
                e.stats.unshownOlderCount,
                " 条需待后续分批处理。"
              ] }) }) : null,
              h > 1 ? /* @__PURE__ */ t("div", { class: "lb-pager", children: [
                /* @__PURE__ */ t(
                  "button",
                  {
                    type: "button",
                    class: "lb-btn",
                    disabled: M <= 1,
                    onClick: () => f((k) => Math.max(1, k - 1)),
                    children: "上一页"
                  }
                ),
                /* @__PURE__ */ t("span", { class: "lb-pager-info lb-num", children: [
                  "清单第 ",
                  M,
                  " / ",
                  h,
                  " 页（共 ",
                  y,
                  " 条，确认针对整段 ",
                  B,
                  "）"
                ] }),
                /* @__PURE__ */ t(
                  "button",
                  {
                    type: "button",
                    class: "lb-btn",
                    disabled: M >= h,
                    onClick: () => f((k) => Math.min(h, k + 1)),
                    children: "下一页"
                  }
                )
              ] }) : null,
              e.status === "ready_batch" ? /* @__PURE__ */ t("div", { class: "lb-list", role: "list", "aria-label": "本次拟隐藏消息清单", children: P.map((k) => /* @__PURE__ */ t("label", { class: "lb-check-row", children: [
                /* @__PURE__ */ t(
                  "input",
                  {
                    type: "checkbox",
                    checked: !0,
                    disabled: _,
                    "aria-label": `包含第 ${k.originalIndex} 楼，取消勾选将在本次排除`,
                    onChange: () => {
                      p.current = null, l(e.previewRevision, k.originalIndex);
                    }
                  }
                ),
                /* @__PURE__ */ t("div", { class: "lb-row-main", children: [
                  /* @__PURE__ */ t("div", { class: "lb-row-top", children: [
                    /* @__PURE__ */ t("span", { class: "lb-badge lb-num", "data-tone": "accent", children: [
                      "#",
                      k.originalIndex
                    ] }),
                    /* @__PURE__ */ t("span", { class: "lb-row-name", children: k.authorName })
                  ] }),
                  /* @__PURE__ */ t("div", { class: "lb-row-snippet", children: k.snippet || "（空文本）" })
                ] })
              ] }, k.originalIndex)) }) : /* @__PURE__ */ t("div", { class: "lb-list", role: "list", "aria-label": "预览消息清单", children: P.map((k) => /* @__PURE__ */ t("div", { class: "lb-row", children: /* @__PURE__ */ t("div", { class: "lb-row-main", children: [
                /* @__PURE__ */ t("div", { class: "lb-row-top", children: [
                  /* @__PURE__ */ t("span", { class: "lb-badge lb-num", "data-tone": "accent", children: [
                    "#",
                    k.originalIndex
                  ] }),
                  /* @__PURE__ */ t("span", { class: "lb-row-name", children: k.authorName })
                ] }),
                /* @__PURE__ */ t("div", { class: "lb-row-snippet", children: k.snippet || "（空文本）" })
              ] }) }, k.originalIndex)) })
            ] }),
            /* @__PURE__ */ t("div", { class: "lb-dialog-foot", children: [
              e.status === "ready_batch" || e.status === "ready_single" ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "warn", children: e.disclaimerText }) : null,
              C ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "danger", children: "上一次隐藏调用结果未知，本页已保守锁定隐藏提交，请核对当前聊天后刷新页面。" }) : null,
              /* @__PURE__ */ t("div", { class: "lb-dialog-btns", children: [
                /* @__PURE__ */ t("button", { type: "button", class: "lb-btn", onClick: S, children: _ ? "关闭界面（不取消已派发命令）" : "取消" }),
                e.status === "ready_batch" || e.status === "ready_single" ? /* @__PURE__ */ t(
                  "button",
                  {
                    type: "button",
                    class: "lb-btn",
                    "data-variant": "primary",
                    "data-preview-rev": String(e.previewRevision),
                    disabled: !m,
                    onPointerDown: (k) => {
                      p.current = {
                        rev: e.previewRevision,
                        btn: k.currentTarget
                      };
                    },
                    onMouseDown: (k) => {
                      p.current = {
                        rev: e.previewRevision,
                        btn: k.currentTarget
                      };
                    },
                    onPointerCancel: () => {
                      p.current = null;
                    },
                    onBlur: () => {
                      p.current = null;
                    },
                    onKeyDown: (k) => {
                      if (k.key === " " || k.key === "Enter") {
                        if (k.repeat) {
                          k.preventDefault(), k.stopPropagation();
                          return;
                        }
                        p.current = {
                          rev: e.previewRevision,
                          btn: k.currentTarget
                        };
                      }
                    },
                    onClick: z,
                    children: _ ? "处理中…" : `确认隐藏 (${y} 条)`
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
function kn(n) {
  const { state: e, actions: r } = n, [s, l] = G(!1), [a, i] = G(
    null
  ), u = e.mode === "persisted_safe" ? Xt(e.persistenceStatus) : null, c = e.mode === "url_forced_safe" ? "URL 强制安全直通已生效" : u ? u.title : e.mode === "config_safe" ? "配置只读安全保护已生效" : "轻舟实例已销毁", d = u ? u.detail : "所有轻舟业务观察器、减绘样式与本地字体注册均已停止，不会改动宿主文件或聊天内容。", b = r.kind === "url_forced_safe_only" || r.kind === "persisted_recovery" ? r.getRecoveryInstructions() : "请刷新页面后重新进入。", p = async () => {
    if (r.kind !== "persisted_recovery" || s) return;
    l(!0), i(null);
    const o = await r.exitAndReloadRequired();
    l(!1), o.ok && o.persistenceStatus === "save_requested_debounced" ? i({
      tone: "warn",
      text: "已清除本页直通标记并请求宿主防抖保存（不承诺已落盘），请手动刷新页面后核对是否已恢复正常模式。"
    }) : o.ok || i({
      tone: "danger",
      text: `清除持久直通标记失败（宿主保存被拒，仍停留在恢复视图）：${q(o.error)}`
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
      /* @__PURE__ */ t("span", { children: q(e.error) })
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
    a ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": a.tone, children: a.text }) : null
  ] });
}
const Sn = [
  { id: "conservative", title: "保守", desc: "仅纯文本减绘，其余增强全关" },
  { id: "balanced", title: "均衡", desc: "防抢滚 + 历史卡片原位视觉折叠" },
  { id: "aggressive", title: "极速", desc: "补楼 + 协作暂停 + 代码折叠/特效降压" }
], Cn = ["auto", "dark", "warm", "high-contrast"], Tn = ["history", "truncation", "stream", "cards", "effects"], Mn = [1, 2, 3, 4, 5];
function En(n) {
  const { state: e, instanceGeneration: r, getActions: s } = n, l = e.perf, a = l.preferences, [i, u] = G(null), [c, d] = G(null), [b, p] = G(
    () => l.truncation.applied !== null ? String(l.truncation.applied) : e.hostTruncation.status === "paginated" ? String(Math.min(1e3, Math.max(5, Math.round(e.hostTruncation.count / 5) * 5))) : "40"
  ), o = H(!0), f = H(r), g = H(s), w = H(!1);
  f.current = r, g.current = s, X(() => (o.current = !0, g.current()?.refreshHostTruncation(), () => {
    o.current = !1;
  }), [r]);
  const _ = async (y, h) => {
    if (w.current) return;
    const M = g.current();
    if (!M) return;
    const P = f.current;
    w.current = !0, u(y), d(null);
    try {
      const B = await h(M);
      if (!o.current || f.current !== P) return;
      B.ok || d(q(B.error));
    } finally {
      w.current = !1, o.current && f.current === P && u(null);
    }
  }, C = e.skipped.interactiveOrMedia + e.skipped.tailProtected + e.skipped.editingOrFocusedOrSelected + e.skipped.foreignContainment + e.skipped.unsupportedOrUnknown, m = a.perfPreset !== "conservative", S = a.perfPreset === "aggressive" && a.coverCards, R = (y, h) => {
    _(`feat:${y}`, (M) => M.setPerfFeature(y, h));
  }, A = Number(b), E = Number.isInteger(A) && A >= 5 && A <= 1e3 && A % 5 === 0;
  return /* @__PURE__ */ t(J, { children: [
    /* @__PURE__ */ t("section", { class: "lb-card", "aria-label": "性能总档位与模块状态", children: [
      /* @__PURE__ */ t("div", { class: "lb-card-head", children: [
        /* @__PURE__ */ t("div", { children: [
          /* @__PURE__ */ t("h2", { class: "lb-card-title", children: "性能总档位（申请档 vs 实效分账）" }),
          /* @__PURE__ */ t("p", { class: "lb-card-desc", children: "切档仅重置对应增强开关，保留外观主题、卡片保留数 K、纯文本减绘与已单独申请的首屏托管，绝不自动授权静态媒体释放或隐藏楼层。" })
        ] }),
        /* @__PURE__ */ t("span", { class: "lb-badge", "data-tone": "accent", children: [
          "当前：",
          Zt(a.perfPreset)
        ] })
      ] }),
      /* @__PURE__ */ t("div", { class: "lb-preset-grid", role: "group", "aria-label": "性能总档位选择", children: Sn.map((y) => /* @__PURE__ */ t(
        "button",
        {
          type: "button",
          class: "lb-preset-card",
          "aria-pressed": a.perfPreset === y.id,
          "aria-disabled": i !== null ? "true" : void 0,
          onClick: () => void _(`preset:${y.id}`, (h) => h.setPerfPreset(y.id)),
          children: [
            /* @__PURE__ */ t("span", { class: "lb-preset-title", children: y.title }),
            /* @__PURE__ */ t("span", { class: "lb-preset-sub", children: y.desc })
          ]
        },
        y.id
      )) }),
      l.persistenceStatus === "save_rejected_page_only" ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "danger", role: "status", children: [
        /* @__PURE__ */ t("span", { class: "lb-banner-title", children: "增强偏好仅本页生效（宿主保存被拒）" }),
        /* @__PURE__ */ t("span", { children: "刷新页面后不会保留本次增强档位改动。" })
      ] }) : l.persistenceStatus === "save_requested_debounced" ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "info", role: "status", children: /* @__PURE__ */ t("span", { children: "增强偏好已请求宿主防抖保存（不承诺已落盘，刷新后请核对）。" }) }) : null,
      c ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "warn", role: "alert", children: /* @__PURE__ */ t("span", { children: c }) }) : null,
      /* @__PURE__ */ t("div", { class: "lb-mod-grid", "aria-label": "模块实时状态", children: Tn.map((y) => {
        const h = l.modules[y], M = h.phase === "faulted" ? "danger" : h.reason ? "warn" : h.phase === "active" ? "success" : "default";
        return /* @__PURE__ */ t("div", { class: "lb-mod-pill", children: [
          /* @__PURE__ */ t("div", { class: "lb-row-top", children: [
            /* @__PURE__ */ t("span", { class: "lb-metric-label", children: Jt(y) }),
            /* @__PURE__ */ t("span", { class: "lb-badge", "data-tone": M, children: en(h.phase) })
          ] }),
          /* @__PURE__ */ t("span", { class: "lb-hint", children: h.reason ? tn(h.reason) : h.requested ? "已申请" : "未开启" })
        ] }, y);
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
            "aria-disabled": i !== null ? "true" : void 0,
            onClick: () => void _("fluidity", (y) => y.setFluidityEnabled(!e.userEnabled)),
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
        /* @__PURE__ */ t("span", { children: q(e.disabledReason) })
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
          /* @__PURE__ */ t("span", { class: "lb-metric-val lb-num", children: C }),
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
        /* @__PURE__ */ t("div", { class: "lb-seg", role: "group", "aria-label": "末尾保留卡片楼数 K", children: Mn.map((y) => /* @__PURE__ */ t(
          "button",
          {
            type: "button",
            class: "lb-seg-btn lb-num",
            "aria-pressed": a.keep === y,
            "aria-disabled": i !== null ? "true" : void 0,
            onClick: () => void _(`keep:${y}`, (h) => h.setCardKeep(y)),
            children: [
              "末 ",
              y,
              " 楼"
            ]
          },
          y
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
            "aria-checked": a.coverCards,
            disabled: !m,
            "aria-disabled": i !== null ? "true" : void 0,
            onClick: () => R("coverCards", !a.coverCards),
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
            "aria-checked": a.cooperate,
            disabled: !S,
            "aria-disabled": i !== null ? "true" : void 0,
            onClick: () => R("cooperate", !a.cooperate),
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
            "aria-checked": a.releaseMedia,
            disabled: !S,
            "aria-disabled": i !== null ? "true" : void 0,
            onClick: () => R("releaseMedia", !a.releaseMedia),
            children: /* @__PURE__ */ t("span", { class: "lb-switch-track", children: /* @__PURE__ */ t("span", { class: "lb-switch-thumb" }) })
          }
        )
      ] }),
      /* @__PURE__ */ t("div", { class: "lb-metrics", children: [
        /* @__PURE__ */ t("div", { class: "lb-metric", children: [
          /* @__PURE__ */ t("span", { class: "lb-metric-label", children: "视觉折叠" }),
          /* @__PURE__ */ t("span", { class: "lb-metric-val lb-num", children: l.cards.covered })
        ] }),
        /* @__PURE__ */ t("div", { class: "lb-metric", children: [
          /* @__PURE__ */ t("span", { class: "lb-metric-label", children: "已 ACK 协作暂停" }),
          /* @__PURE__ */ t("span", { class: "lb-metric-val lb-num", children: l.cards.suspended })
        ] }),
        /* @__PURE__ */ t("div", { class: "lb-metric", children: [
          /* @__PURE__ */ t("span", { class: "lb-metric-label", children: "静态媒体已释放" }),
          /* @__PURE__ */ t("span", { class: "lb-metric-val lb-num", children: l.cards.released })
        ] }),
        /* @__PURE__ */ t("div", { class: "lb-metric", children: [
          /* @__PURE__ */ t("span", { class: "lb-metric-label", children: "正在唤醒" }),
          /* @__PURE__ */ t("span", { class: "lb-metric-val lb-num", children: l.cards.waking })
        ] })
      ] }),
      l.cards.thUnmanaged > 0 ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "info", role: "status", children: [
        /* @__PURE__ */ t("span", { class: "lb-banner-title", children: [
          "酒馆助手卡片提示（",
          l.cards.thUnmanaged,
          " 张未接入协作暂停）"
        ] }),
        /* @__PURE__ */ t("span", { children: "未接入协作暂停，可前往酒馆助手设置调整其原生渲染深度（轻舟绝不代改酒馆助手配置或强拆卡片）。" })
      ] }) : null,
      l.cards.reason ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "warn", role: "status", children: /* @__PURE__ */ t("span", { children: [
        "卡片减负退让说明：",
        De(l.cards.reason)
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
            "aria-checked": a.streamGuard,
            "aria-disabled": i !== null ? "true" : void 0,
            onClick: () => R("streamGuard", !a.streamGuard),
            children: /* @__PURE__ */ t("span", { class: "lb-switch-track", children: /* @__PURE__ */ t("span", { class: "lb-switch-thumb" }) })
          }
        )
      ] }),
      /* @__PURE__ */ t("div", { class: "lb-row-top", children: [
        /* @__PURE__ */ t("span", { class: "lb-badge", "data-tone": l.stream.active ? "accent" : "default", children: l.stream.active ? "流式生成中" : "非流式态" }),
        l.stream.reading && !l.stream.reason ? /* @__PURE__ */ t("span", { class: "lb-badge", "data-tone": "success", children: "阅读位置保护中" }) : l.stream.reading && l.stream.reason ? /* @__PURE__ */ t("span", { class: "lb-badge", "data-tone": "warn", children: "用户上滑阅读中（短窗保护已退让）" }) : null,
        l.stream.leased ? /* @__PURE__ */ t("span", { class: "lb-badge", "data-tone": "warn", children: "短租防回底中" }) : null,
        /* @__PURE__ */ t("span", { class: "lb-badge lb-num", children: [
          "已拦截底写 ",
          l.stream.blockedWrites,
          " 次"
        ] }),
        l.stream.showFollow ? /* @__PURE__ */ t(
          "button",
          {
            type: "button",
            class: "lb-btn",
            "data-variant": "primary",
            onClick: () => {
              const y = s();
              if (!y) return;
              const h = y.followChat();
              h.ok || d(q(h.error));
            },
            children: "回到底部"
          }
        ) : null
      ] }),
      /* @__PURE__ */ t("p", { class: "lb-hint", style: { margin: 0 }, children: "说明：拦截底写次数仅反映手势冲突防护，不等同于帧率提升。" }),
      l.stream.reason ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "warn", role: "status", children: /* @__PURE__ */ t("span", { children: [
        "防抢滚说明：",
        De(l.stream.reason)
      ] }) }) : null,
      /* @__PURE__ */ t("div", { class: "lb-divider" }),
      /* @__PURE__ */ t("div", { class: "lb-switch-row", children: [
        /* @__PURE__ */ t("div", { children: [
          /* @__PURE__ */ t("div", { class: "lb-row-name", children: "折叠超长稳定代码块（>260px，保留复制与键盘展开）" }),
          /* @__PURE__ */ t("span", { class: "lb-hint lb-num", children: [
            "当前已折叠：",
            l.effects.folded,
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
            "aria-checked": a.foldCode,
            "aria-disabled": i !== null ? "true" : void 0,
            onClick: () => R("foldCode", !a.foldCode),
            children: /* @__PURE__ */ t("span", { class: "lb-switch-track", children: /* @__PURE__ */ t("span", { class: "lb-switch-thumb" }) })
          }
        )
      ] }),
      /* @__PURE__ */ t("div", { class: "lb-switch-row", children: [
        /* @__PURE__ */ t("div", { children: [
          /* @__PURE__ */ t("div", { class: "lb-row-name", children: "局部降级高半径毛玻璃（blur ≥ 4px）" }),
          /* @__PURE__ */ t("span", { class: "lb-hint", children: [
            "实际生效：",
            l.effects.blur ? "已接管局部样式" : "未接管"
          ] })
        ] }),
        /* @__PURE__ */ t(
          "button",
          {
            type: "button",
            class: "lb-switch",
            role: "switch",
            "aria-label": "局部降级高半径毛玻璃",
            "aria-checked": a.reduceBlur,
            "aria-disabled": i !== null ? "true" : void 0,
            onClick: () => R("reduceBlur", !a.reduceBlur),
            children: /* @__PURE__ */ t("span", { class: "lb-switch-track", children: /* @__PURE__ */ t("span", { class: "lb-switch-thumb" }) })
          }
        )
      ] }),
      /* @__PURE__ */ t("div", { class: "lb-switch-row", children: [
        /* @__PURE__ */ t("div", { children: [
          /* @__PURE__ */ t("div", { class: "lb-row-name", children: "局部降级高半径阴影（模糊半径 ≥ 12px）" }),
          /* @__PURE__ */ t("span", { class: "lb-hint", children: [
            "实际生效：",
            l.effects.shadows ? "已接管局部样式" : "未接管"
          ] })
        ] }),
        /* @__PURE__ */ t(
          "button",
          {
            type: "button",
            class: "lb-switch",
            role: "switch",
            "aria-label": "局部降级高半径阴影",
            "aria-checked": a.reduceShadows,
            "aria-disabled": i !== null ? "true" : void 0,
            onClick: () => R("reduceShadows", !a.reduceShadows),
            children: /* @__PURE__ */ t("span", { class: "lb-switch-track", children: /* @__PURE__ */ t("span", { class: "lb-switch-thumb" }) })
          }
        )
      ] }),
      l.effects.reason ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "warn", role: "status", children: /* @__PURE__ */ t("span", { children: [
        "局部特效说明：",
        De(l.effects.reason)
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
            "aria-checked": a.autoHistory,
            "aria-disabled": i !== null ? "true" : void 0,
            onClick: () => R("autoHistory", !a.autoHistory),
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
            "aria-disabled": i !== null || l.history.phase === "loading" ? "true" : void 0,
            onClick: () => void _("history:more", (y) => y.loadMoreHistory(20)),
            children: l.history.phase === "loading" ? "补楼中…" : "分批补一页（20 条）"
          }
        ),
        /* @__PURE__ */ t("span", { class: "lb-badge lb-num", children: [
          "最近已补 ",
          l.history.loaded,
          " 条 · 批量 ",
          l.history.batch || "—"
        ] })
      ] }),
      l.history.reason ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "info", role: "status", children: /* @__PURE__ */ t("span", { children: [
        "补楼状态：",
        nn(l.history.reason)
      ] }) }) : null,
      /* @__PURE__ */ t("div", { class: "lb-divider" }),
      /* @__PURE__ */ t("div", { class: "lb-card-head", children: [
        /* @__PURE__ */ t("div", { children: [
          /* @__PURE__ */ t("div", { class: "lb-row-name", children: "SillyTavern 原生首屏加载量" }),
          /* @__PURE__ */ t("p", { class: "lb-card-desc", children: "默认只读展示，不偷偷改写。仅在你主动点击「应用首屏条数」时执行一次受控设置；发现外部修改立即放权。" })
        ] }),
        /* @__PURE__ */ t("span", { class: "lb-badge lb-num", "data-tone": "accent", children: [
          "当前：",
          rn(e.hostTruncation)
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
            "aria-invalid": !E,
            value: b,
            onInput: (y) => p(y.target.value)
          }
        ),
        /* @__PURE__ */ t(
          "button",
          {
            type: "button",
            class: "lb-btn",
            disabled: !E,
            "aria-disabled": i !== null ? "true" : void 0,
            onClick: () => void _("trunc:apply", (y) => y.applyHostTruncation(A)),
            children: "下次加载起设为 N"
          }
        ),
        /* @__PURE__ */ t(
          "button",
          {
            type: "button",
            class: "lb-btn",
            disabled: l.truncation.phase !== "owned",
            "aria-disabled": i !== null ? "true" : void 0,
            onClick: () => void _("trunc:release", (y) => y.releaseHostTruncation()),
            children: "归还原值"
          }
        )
      ] }),
      /* @__PURE__ */ t("div", { class: "lb-row-top", children: [
        /* @__PURE__ */ t("span", { class: "lb-badge", "data-tone": l.truncation.phase === "owned" ? "success" : "default", children: l.truncation.phase === "owned" ? "托管中" : l.truncation.phase === "released" ? "已释放托管" : l.truncation.phase === "blocked" ? "已退让" : "未托管" }),
        l.truncation.previous !== null ? /* @__PURE__ */ t("span", { class: "lb-badge lb-num", children: [
          "原值 ",
          l.truncation.previous
        ] }) : null,
        l.truncation.applied !== null ? /* @__PURE__ */ t("span", { class: "lb-badge lb-num", children: [
          "已设 ",
          l.truncation.applied
        ] }) : null,
        l.truncation.revision > 0 ? /* @__PURE__ */ t("span", { class: "lb-badge lb-num", children: [
          "修订 #",
          l.truncation.revision
        ] }) : null
      ] }),
      l.truncation.reason ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "warn", role: "status", children: /* @__PURE__ */ t("span", { children: [
        "首屏托管说明：",
        Et(l.truncation.reason)
      ] }) }) : null
    ] }),
    /* @__PURE__ */ t("section", { class: "lb-card", "aria-label": "面板外观主题设置", children: [
      /* @__PURE__ */ t("div", { class: "lb-card-head", children: [
        /* @__PURE__ */ t("div", { children: [
          /* @__PURE__ */ t("h2", { class: "lb-card-title", children: "面板外观主题（变色龙实底引擎）" }),
          /* @__PURE__ */ t("p", { class: "lb-card-desc", children: "默认采样酒馆主色并混入 100% 不透明实底，所有文字与按钮态均通过 WCAG 4.5:1 对比度校验；换主题不重挂首屏托管。" })
        ] }),
        /* @__PURE__ */ t("span", { class: "lb-badge", "data-tone": "accent", children: st(a.themeMode) })
      ] }),
      /* @__PURE__ */ t("div", { class: "lb-seg", role: "group", "aria-label": "选择轻舟面板外观主题", children: Cn.map((y) => /* @__PURE__ */ t(
        "button",
        {
          type: "button",
          class: "lb-seg-btn",
          "aria-pressed": a.themeMode === y,
          "aria-disabled": i !== null ? "true" : void 0,
          onClick: () => void _(`theme:${y}`, (h) => h.setThemeMode(y)),
          children: st(y)
        },
        y
      )) })
    ] })
  ] });
}
function Pn(n) {
  const { state: e, actions: r, onRecoverLostFocus: s } = n, { session: l, eligibilityStats: a, preview: i, submission: u, navigator: c, commandStatus: d } = e, b = l.kind === "none" ? "none" : `${l.kind}:${l.loadEpoch}`, [p, o] = G(c.query), [f, g] = G(null), w = H(null), _ = H(!1), C = H(null), m = H(null), S = H(r), R = H(b), A = H(0), E = H(null), y = H(c.query), h = H(b), M = H(s);
  S.current = r, R.current = b, M.current = s;
  const P = () => {
    m.current !== null && (window.clearTimeout(m.current), m.current = null);
  };
  X(() => (S.current.refreshContextSnapshot(), () => P()), []), qt(() => {
    h.current !== b && (h.current = b, P(), A.current++, E.current = null, _.current = !1, C.current = null, g(null), y.current !== c.query && (y.current = c.query), o(c.query), M.current?.());
  }, [b, c.query]), X(() => {
    y.current !== c.query && (y.current = c.query, _.current || o(c.query));
  }, [c.query]);
  const B = Ye((T) => {
    P();
    const Q = R.current, Z = ++A.current;
    m.current = window.setTimeout(() => {
      m.current = null, !(_.current || R.current !== Q || A.current !== Z) && (E.current = T, S.current.setNavigatorQuery(T));
    }, 200);
  }, []), I = Ye(
    (T) => {
      if (w.current?.(), w.current = null, !T) return;
      const Q = R.current, Z = () => {
        !T.isConnected || R.current !== Q || (_.current = !0, C.current = Q, P(), A.current++);
      }, _e = () => {
        const ye = C.current;
        if (_.current = !1, C.current = null, !T.isConnected || R.current !== Q || ye !== null && ye !== R.current) return;
        const xe = T.value;
        o(xe), B(xe);
      };
      T.addEventListener("compositionstart", Z), T.addEventListener("compositionend", _e), w.current = () => {
        T.removeEventListener("compositionstart", Z), T.removeEventListener("compositionend", _e);
      };
    },
    [B]
  ), z = Math.max(1, Math.ceil(c.totalMatched / c.pageSize)), k = l.kind === "single", x = l.kind === "group", K = u.status === "prechecking" || u.status === "in_flight", O = u.status === "locked_unknown", $ = k && e.validKeepRecentN !== null && a !== null && a.firstSegmentCountC > 0 && !K && !O, ee = async (T) => {
    if (l.kind === "none") return;
    g(null);
    const Q = await r.locateMountedMessage({
      queryGeneration: c.queryGeneration,
      originalIndex: T,
      chatLoadEpoch: l.loadEpoch
    });
    if (!Q.ok) {
      g(q(Q.error));
      return;
    }
    if (Q.data.located) {
      g(`已定位至第 #${T} 楼。`);
      return;
    }
    if (Q.data.reason === "unmounted") {
      const Z = Q.data.unmountedApproxGap;
      g(
        Z !== void 0 ? `#${T} 尚未挂载到当前页面（距已挂载区约差 ${Z} 条），请使用酒馆原生「加载更多」后再定位。` : `#${T} 尚未挂载到当前页面，请使用酒馆原生「加载更多」后再定位。`
      );
    }
  }, Oe = (T, Q) => {
    if (l.kind !== "single") return;
    const Z = r.requestSingleHidePreview({
      rowToken: T,
      originalIndex: Q,
      chatLoadEpoch: l.loadEpoch
    });
    Z.ok || g(q(Z.error));
  }, ae = u.status === "idle" && u.lastOutcome ? it(u.lastOutcome) : u.status === "locked_unknown" ? it(u.lastOutcome) : null;
  return /* @__PURE__ */ t(J, { children: [
    /* @__PURE__ */ t("section", { class: "lb-card", "aria-label": "藏楼整理控制", children: [
      /* @__PURE__ */ t("div", { class: "lb-card-head", children: [
        /* @__PURE__ */ t("div", { children: [
          /* @__PURE__ */ t("h2", { class: "lb-card-title", children: "藏楼整理" }),
          /* @__PURE__ */ t("p", { class: "lb-card-desc", children: "仅统计当前单聊明确可见的普通消息（固定跳过 #0、已隐藏/系统、特殊类型与工具关联项）；保留最近 N 条，仅预览并确认最早一段连续范围。" })
        ] }),
        x ? /* @__PURE__ */ t("span", { class: "lb-badge", "data-tone": "warn", children: "群聊只读" }) : k ? /* @__PURE__ */ t("span", { class: "lb-badge", "data-tone": d.status === "verified_native" ? "success" : "warn", children: d.status === "verified_native" ? "原生 /hide 已核验" : "仅只读预览" }) : /* @__PURE__ */ t("span", { class: "lb-badge", children: "未打开聊天" })
      ] }),
      d.status === "unavailable" || d.status === "ownership_conflict" ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "warn", children: q(d.error) }) : d.status === "unverified" ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "warn", children: "尚未核验 ST 1.19.1 原生 /hide 命令，当前仅开放只读预览，不执行隐藏提交。" }) : null,
      K ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "info", children: [
        /* @__PURE__ */ t("span", { class: "lb-banner-title", children: "处理中…" }),
        /* @__PURE__ */ t("span", { children: "正在校验或调用原生 /hide，执行期间请勿切换聊天或运行其他自动改楼扩展。" })
      ] }) : null,
      ae ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": ae.tone, children: [
        /* @__PURE__ */ t("span", { class: "lb-banner-title", children: ae.title }),
        /* @__PURE__ */ t("span", { children: ae.detail })
      ] }) : null,
      i.status === "expired" ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "warn", children: [
        "上一次预览已过期（",
        i.reason === "confirmation_consumed" ? "一次性确认已消费" : "聊天状态已变化",
        "），请重新点击预览。"
      ] }) : null,
      l.kind === "none" ? /* @__PURE__ */ t("div", { class: "lb-empty", children: "请先在 SillyTavern 中打开一段单聊或群聊。" }) : x ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "warn", children: "v0.1 群聊仅支持下方查找与已挂载楼层定位，不提供群聊隐藏写入。" }) : /* @__PURE__ */ t(J, { children: [
        /* @__PURE__ */ t("div", { class: "lb-metrics", children: [
          /* @__PURE__ */ t("div", { class: "lb-metric", children: [
            /* @__PURE__ */ t("span", { class: "lb-metric-label", children: "合格可见普通消息 (M)" }),
            /* @__PURE__ */ t("span", { class: "lb-metric-val lb-num", children: a ? a.eligibleCountM : "—" }),
            /* @__PURE__ */ t("span", { class: "lb-metric-sub", children: a?.indexZeroPresent ? "首项 #0 单列不计入" : "不含特殊/系统项" })
          ] }),
          /* @__PURE__ */ t("div", { class: "lb-metric", children: [
            /* @__PURE__ */ t("span", { class: "lb-metric-label", children: "较老待整理总数" }),
            /* @__PURE__ */ t("span", { class: "lb-metric-val lb-num", children: a ? a.olderTotalCount : "—" })
          ] }),
          /* @__PURE__ */ t("div", { class: "lb-metric", children: [
            /* @__PURE__ */ t("span", { class: "lb-metric-label", children: "最早连续安全段 (C)" }),
            /* @__PURE__ */ t("span", { class: "lb-metric-val lb-num", children: a ? a.firstSegmentCountC : "—" }),
            /* @__PURE__ */ t("span", { class: "lb-metric-sub lb-num", children: a && a.unshownOlderCount > 0 ? `另有后续段 ${a.unshownOlderCount} 条` : "无后续分段" })
          ] })
        ] }),
        /* @__PURE__ */ t("div", { class: "lb-toolbar", style: { alignItems: "flex-end" }, children: [
          /* @__PURE__ */ t("div", { class: "lb-field", style: { flex: "1 1 180px" }, children: [
            /* @__PURE__ */ t("label", { class: "lb-label", for: "lb-keep-n", children: [
              /* @__PURE__ */ t("span", { children: "保留最近 N 条（本页临时）" }),
              /* @__PURE__ */ t("span", { class: "lb-hint lb-num", children: [
                j.minKeepRecentN,
                "–",
                j.maxKeepRecentN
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
                onInput: (T) => r.setKeepRecentInput(T.currentTarget.value)
              }
            )
          ] }),
          /* @__PURE__ */ t(
            "button",
            {
              type: "button",
              class: "lb-btn",
              "data-variant": "primary",
              disabled: !$,
              onClick: () => {
                const T = r.openBatchHidePreview();
                T.ok || g(q(T.error));
              },
              children: "预览拟隐藏项"
            }
          )
        ] }),
        e.validKeepRecentN === null ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "danger", children: [
          "请输入 ",
          j.minKeepRecentN,
          " 至 ",
          j.maxKeepRecentN,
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
          j.searchMaxResults,
          " 条"
        ] }) : null
      ] }),
      /* @__PURE__ */ t("div", { class: "lb-field", children: [
        /* @__PURE__ */ t("label", { class: "lb-label", for: "lb-nav-search", children: /* @__PURE__ */ t("span", { children: "搜索当前聊天（可见正文或纯数字楼层号）" }) }),
        /* @__PURE__ */ t("div", { class: "lb-toolbar", children: [
          /* @__PURE__ */ t(
            "input",
            {
              ref: I,
              id: "lb-nav-search",
              type: "search",
              class: "lb-input",
              placeholder: "输入关键词，或输入纯数字楼层号…",
              value: p,
              onInput: (T) => {
                const Q = T.currentTarget;
                if (!Q.isConnected) return;
                const Z = Q.value;
                o(Z), !_.current && !T.isComposing && (Z !== E.current || m.current !== null) && B(Z);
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
      f ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "info", role: "status", children: f }) : null,
      c.error ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "danger", children: q(c.error) }) : null,
      c.items.length === 0 ? /* @__PURE__ */ t("div", { class: "lb-empty", children: c.busy ? "检索中…" : "当前筛选下没有匹配楼层。" }) : /* @__PURE__ */ t("div", { class: "lb-list", role: "list", children: c.items.map(
        (T) => T.kind === "eligible_visible" ? /* @__PURE__ */ t("div", { class: "lb-row", role: "listitem", children: [
          /* @__PURE__ */ t("div", { class: "lb-row-main", children: [
            /* @__PURE__ */ t("div", { class: "lb-row-top", children: [
              /* @__PURE__ */ t("span", { class: "lb-badge lb-num", "data-tone": "accent", children: [
                "#",
                T.originalIndex
              ] }),
              /* @__PURE__ */ t("span", { class: "lb-row-name", children: T.authorName }),
              T.isMounted ? null : /* @__PURE__ */ t("span", { class: "lb-badge", children: "未挂载" }),
              T.singleHideBlockedReason ? /* @__PURE__ */ t("span", { class: "lb-badge", "data-tone": "warn", children: ot(T.singleHideBlockedReason) }) : null
            ] }),
            /* @__PURE__ */ t("div", { class: "lb-row-snippet", children: T.snippet || "（空文本）" })
          ] }),
          /* @__PURE__ */ t("div", { class: "lb-row-actions", children: [
            /* @__PURE__ */ t(
              "button",
              {
                type: "button",
                class: "lb-btn",
                onClick: () => void ee(T.originalIndex),
                children: "定位"
              }
            ),
            /* @__PURE__ */ t(
              "button",
              {
                type: "button",
                class: "lb-btn",
                disabled: !T.canRequestSingleHide,
                title: ot(T.singleHideBlockedReason),
                onClick: () => Oe(T.rowToken, T.originalIndex),
                children: T.canRequestSingleHide && T.singleHideBlockedReason !== null ? "预览" : "隐藏"
              }
            )
          ] })
        ] }, T.originalIndex) : /* @__PURE__ */ t("div", { class: "lb-row", role: "listitem", style: { opacity: 0.82 }, children: [
          /* @__PURE__ */ t("div", { class: "lb-row-main", children: /* @__PURE__ */ t("div", { class: "lb-row-top", children: [
            /* @__PURE__ */ t("span", { class: "lb-badge lb-num", children: [
              "#",
              T.originalIndex
            ] }),
            /* @__PURE__ */ t("span", { class: "lb-badge", "data-tone": "warn", children: [
              T.isIndexZero ? "首项 #0 · " : "",
              T.statusLabel
            ] }),
            T.isMounted ? null : /* @__PURE__ */ t("span", { class: "lb-badge", children: "未挂载" })
          ] }) }),
          /* @__PURE__ */ t("div", { class: "lb-row-actions", children: /* @__PURE__ */ t(
            "button",
            {
              type: "button",
              class: "lb-btn",
              onClick: () => void ee(T.originalIndex),
              children: "定位"
            }
          ) })
        ] }, T.originalIndex)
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
          z,
          " 页 · 共 ",
          c.totalMatched,
          " 条"
        ] }),
        /* @__PURE__ */ t(
          "button",
          {
            type: "button",
            class: "lb-btn",
            disabled: c.page >= z,
            onClick: () => r.setNavigatorPage(c.page + 1),
            children: "下一页"
          }
        )
      ] })
    ] })
  ] });
}
function Rn(n) {
  const { state: e, actions: r, onRequestDeleteFont: s } = n, l = H(null), [a, i] = G(e.fontSizePx !== null ? String(e.fontSizePx) : ""), [u, c] = G(e.lineHeight !== null ? String(e.lineHeight) : ""), [d, b] = G(null), [p, o] = G(null), [f, g] = G(null), [w, _] = G(null), [C, m] = G(!1), S = H(e.fontSizePx), R = H(e.lineHeight), A = H(e.txStatus);
  X(() => {
    A.current !== e.txStatus && (A.current = e.txStatus, _(null));
  }, [e.txStatus]), X(() => {
    S.current !== e.fontSizePx && (S.current = e.fontSizePx, i(e.fontSizePx !== null ? String(e.fontSizePx) : ""), b(null));
  }, [e.fontSizePx]), X(() => {
    R.current !== e.lineHeight && (R.current = e.lineHeight, c(e.lineHeight !== null ? String(e.lineHeight) : ""), o(null));
  }, [e.lineHeight]);
  const E = e.account.status !== "unknown", y = e.fonts.find((x) => x.id === e.appliedFontId) ?? null, h = e.fonts.find((x) => x.id === e.requestedFontId) ?? null, M = async (x) => {
    const K = x.trim();
    if (K === "") {
      b(null), g(null);
      const ee = await r.setFontSizePx(null);
      ee.ok || b(q(ee.error));
      return;
    }
    const O = Number(K);
    if (!Number.isFinite(O) || O < j.fontSizeMinPx || O > j.fontSizeMaxPx) {
      b(`字号需在 ${j.fontSizeMinPx}–${j.fontSizeMaxPx} px 之间`);
      return;
    }
    b(null), g(null);
    const $ = await r.setFontSizePx(O);
    $.ok || b(q($.error));
  }, P = async (x) => {
    const K = x.trim();
    if (K === "") {
      o(null), g(null);
      const ee = await r.setLineHeight(null);
      ee.ok || o(q(ee.error));
      return;
    }
    const O = Number(K);
    if (!Number.isFinite(O) || O < j.lineHeightMin || O > j.lineHeightMax) {
      o(`行高需在 ${j.lineHeightMin}–${j.lineHeightMax} 之间`);
      return;
    }
    o(null), g(null);
    const $ = await r.setLineHeight(O);
    $.ok || o(q($.error));
  }, B = async (x) => {
    const K = x.currentTarget, O = K.files?.[0];
    if (K.value = "", !O) return;
    _(null);
    const $ = await r.uploadLocalFont(O);
    !$.ok && ($.error.code === "access_denied" || $.error.code === "busy") && _(`上传「${O.name}」未受理：${q($.error)}`);
  }, I = async (x) => {
    const K = x.currentTarget, O = K.value;
    g(null);
    const $ = await r.selectBodyFont(O || null);
    $.ok || (g(q($.error)), K.value = e.requestedFontId ?? "");
  }, z = e.registrationStatus === "registered" ? "success" : e.registrationStatus === "loading" ? "accent" : e.registrationStatus === "unselected" ? void 0 : "danger", k = {};
  return e.userEnabled && y && (k.fontFamily = `"${y.internalFamily}", system-ui, -apple-system, sans-serif`), e.userEnabled && e.fontSizePx !== null && (k.fontSize = `${e.fontSizePx}px`), e.userEnabled && e.lineHeight !== null && (k.lineHeight = String(e.lineHeight)), /* @__PURE__ */ t(J, { children: [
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
              m(!0), g(null);
              const x = await r.setTypographyEnabled(!e.userEnabled);
              x.ok || g(q(x.error)), m(!1);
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
        /* @__PURE__ */ t("span", { class: "lb-badge", "data-tone": z, children: an(e.registrationStatus) })
      ] }),
      /* @__PURE__ */ t("div", { class: "lb-field", children: [
        /* @__PURE__ */ t("label", { class: "lb-label", for: "lb-body-font", children: [
          /* @__PURE__ */ t("span", { children: "正文字体（本机上传）" }),
          /* @__PURE__ */ t("span", { class: "lb-hint", children: [
            "当前生效：",
            e.userEnabled && y ? y.displayName : "跟随主题"
          ] })
        ] }),
        /* @__PURE__ */ t(
          "select",
          {
            id: "lb-body-font",
            class: "lb-select",
            value: e.requestedFontId ?? "",
            disabled: !E || !e.userEnabled,
            onChange: (x) => void I(x),
            children: [
              /* @__PURE__ */ t("option", { value: "", children: "跟随主题" }),
              e.fonts.map((x) => /* @__PURE__ */ t("option", { value: x.id, children: [
                x.displayName,
                " (",
                x.format.toUpperCase(),
                " · ",
                be(x.sizeBytes),
                ")"
              ] }, x.id))
            ]
          }
        ),
        e.userEnabled ? null : /* @__PURE__ */ t("span", { class: "lb-hint", children: "请先开启上方「启用安心字体」开关，再选择正文字体。" })
      ] }),
      e.registrationError ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "danger", children: [
        /* @__PURE__ */ t("span", { class: "lb-banner-title", children: y && h && y.id !== h.id ? `切换至「${h.displayName}」失败，当前仍保持「${y.displayName}」生效` : "字体注册未完成" }),
        /* @__PURE__ */ t("span", { children: q(e.registrationError) })
      ] }) : null,
      f ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "danger", role: "alert", children: [
        /* @__PURE__ */ t("span", { class: "lb-banner-title", children: "排版操作未成功" }),
        /* @__PURE__ */ t("span", { children: f })
      ] }) : null,
      /* @__PURE__ */ t("div", { class: "lb-form-grid", children: [
        /* @__PURE__ */ t("div", { class: "lb-field", children: [
          /* @__PURE__ */ t("label", { class: "lb-label", for: "lb-font-size", children: [
            /* @__PURE__ */ t("span", { children: "正文字号 (px)" }),
            /* @__PURE__ */ t("span", { class: "lb-hint lb-num", children: [
              j.fontSizeMinPx,
              "–",
              j.fontSizeMaxPx,
              "，留空跟随主题"
            ] })
          ] }),
          /* @__PURE__ */ t(
            "input",
            {
              id: "lb-font-size",
              type: "number",
              inputMode: "decimal",
              min: j.fontSizeMinPx,
              max: j.fontSizeMaxPx,
              step: "0.5",
              class: "lb-input lb-num",
              placeholder: "跟随主题",
              value: a,
              "aria-invalid": d !== null,
              onInput: (x) => i(x.currentTarget.value),
              onBlur: () => void M(a),
              onKeyDown: (x) => {
                x.key === "Enter" && M(a);
              }
            }
          ),
          d ? /* @__PURE__ */ t("span", { class: "lb-hint", style: { color: "var(--lb-danger)" }, children: d }) : null
        ] }),
        /* @__PURE__ */ t("div", { class: "lb-field", children: [
          /* @__PURE__ */ t("label", { class: "lb-label", for: "lb-line-height", children: [
            /* @__PURE__ */ t("span", { children: "正文行高 (倍)" }),
            /* @__PURE__ */ t("span", { class: "lb-hint lb-num", children: [
              j.lineHeightMin,
              "–",
              j.lineHeightMax,
              "，留空跟随主题"
            ] })
          ] }),
          /* @__PURE__ */ t(
            "input",
            {
              id: "lb-line-height",
              type: "number",
              inputMode: "decimal",
              min: j.lineHeightMin,
              max: j.lineHeightMax,
              step: "0.05",
              class: "lb-input lb-num",
              placeholder: "跟随主题",
              value: u,
              "aria-invalid": p !== null,
              onInput: (x) => c(x.currentTarget.value),
              onBlur: () => void P(u),
              onKeyDown: (x) => {
                x.key === "Enter" && P(u);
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
                g(null);
                const x = await r.resetTypographyStyle();
                x.ok || g(q(x.error));
              },
              children: "重置排版"
            }
          )
        ] }),
        /* @__PURE__ */ t("div", { class: "lb-preview-box", style: k, children: e.previewText })
      ] })
    ] }),
    /* @__PURE__ */ t("section", { id: "lb-font-library", class: "lb-card", "aria-label": "本机字体库", children: [
      /* @__PURE__ */ t("div", { class: "lb-card-head", children: [
        /* @__PURE__ */ t("div", { children: [
          /* @__PURE__ */ t("h2", { class: "lb-card-title", children: "本机字体库（仅存当前账户分区）" }),
          /* @__PURE__ */ t("p", { class: "lb-card-desc", children: [
            "支持 ",
            j.fontAllowedExtensions.join(" / "),
            "，单文件上限 30 MiB，按需注册、关闭即撤引用。"
          ] })
        ] }),
        /* @__PURE__ */ t("div", { children: [
          /* @__PURE__ */ t(
            "input",
            {
              ref: l,
              type: "file",
              accept: j.fontAllowedExtensions.join(","),
              class: "lb-sr-only",
              tabIndex: -1,
              onChange: (x) => void B(x)
            }
          ),
          /* @__PURE__ */ t(
            "button",
            {
              type: "button",
              class: "lb-btn",
              "data-variant": "primary",
              disabled: !E || e.txStatus.status === "uploading" || e.txStatus.status === "deleting",
              onClick: () => l.current?.click(),
              children: e.txStatus.status === "uploading" ? "上传校验中…" : "上传本地字体"
            }
          )
        ] })
      ] }),
      E ? null : /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "warn", children: ln(e.account) }),
      w ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "danger", role: "alert", children: [
        /* @__PURE__ */ t("span", { class: "lb-banner-title", children: "字体库操作未受理" }),
        /* @__PURE__ */ t("span", { children: w })
      ] }) : e.txStatus.status === "failed" ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "danger", role: "alert", children: [
        /* @__PURE__ */ t("span", { class: "lb-banner-title", children: e.txStatus.action === "upload" ? "上传字体失败" : "删除字体失败" }),
        /* @__PURE__ */ t("span", { children: q(e.txStatus.error) })
      ] }) : e.txStatus.status === "succeeded" ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "success", children: e.txStatus.action === "upload" ? "字体已通过校验并写入本机字体库，开启「启用安心字体」后即可在上方下拉中选择使用。" : "已从本机字体库删除该字体。" }) : null,
      e.fonts.length === 0 ? /* @__PURE__ */ t("div", { class: "lb-empty", children: "当前账户尚未上传本机字体文件。" }) : /* @__PURE__ */ t("div", { class: "lb-list", role: "list", children: e.fonts.map((x) => /* @__PURE__ */ t("div", { class: "lb-row", role: "listitem", children: [
        /* @__PURE__ */ t("div", { class: "lb-row-main", children: /* @__PURE__ */ t("div", { class: "lb-row-top", children: [
          /* @__PURE__ */ t("span", { class: "lb-row-name", children: x.displayName }),
          /* @__PURE__ */ t("span", { class: "lb-badge", children: x.format.toUpperCase() }),
          /* @__PURE__ */ t("span", { class: "lb-badge lb-num", children: be(x.sizeBytes) }),
          e.appliedFontId === x.id && e.userEnabled ? /* @__PURE__ */ t("span", { class: "lb-badge", "data-tone": "success", children: "当前生效" }) : null
        ] }) }),
        /* @__PURE__ */ t("div", { class: "lb-row-actions", children: /* @__PURE__ */ t(
          "button",
          {
            type: "button",
            class: "lb-btn",
            "data-variant": "danger",
            disabled: !E || e.txStatus.status === "deleting",
            onClick: () => s(x),
            children: "删除"
          }
        ) })
      ] }, x.id)) })
    ] })
  ] });
}
function wt(n) {
  const e = (r) => String(r).padStart(2, "0");
  return `${e(n.getHours())}:${e(n.getMinutes())}:${e(n.getSeconds())}`;
}
function Hn(n) {
  const { state: e, actions: r } = n, [s, l] = G(e.searchQuery), a = H(null), i = H(!1), u = H(!1), c = H(r), d = H(e.searchQuery);
  c.current = r, X(() => {
    d.current !== e.searchQuery && (d.current = e.searchQuery, i.current || l(e.searchQuery));
  }, [e.searchQuery]);
  const b = Ye((p) => {
    if (a.current?.(), a.current = null, !p) return;
    const o = () => {
      i.current = !0;
    }, f = () => {
      i.current = !1;
      const g = p.value;
      l(g), c.current.setStorageSearchQuery(g);
    };
    p.addEventListener("compositionstart", o), p.addEventListener("compositionend", f), a.current = () => {
      p.removeEventListener("compositionstart", o), p.removeEventListener("compositionend", f);
    };
  }, []);
  return X(() => {
    !u.current && e.scanStatus === "idle" && (u.current = !0, r.rescanStorageCheckup());
  }, [r, e.scanStatus]), /* @__PURE__ */ t(J, { children: [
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
          e.localStorageMetric.status === "ready" ? /* @__PURE__ */ t(J, { children: [
            /* @__PURE__ */ t("span", { class: "lb-metric-val lb-num", children: [
              "约 ",
              be(e.localStorageMetric.approxTextBytes)
            ] }),
            /* @__PURE__ */ t("span", { class: "lb-metric-sub lb-num", children: [
              "共 ",
              e.localStorageMetric.keyCount,
              " 个键"
            ] })
          ] }) : /* @__PURE__ */ t(J, { children: [
            /* @__PURE__ */ t("span", { class: "lb-metric-val", style: { color: "var(--lb-danger)" }, children: "读取受限" }),
            /* @__PURE__ */ t("span", { class: "lb-metric-sub", children: q(e.localStorageMetric.error) })
          ] })
        ] }),
        /* @__PURE__ */ t("div", { class: "lb-metric", children: [
          /* @__PURE__ */ t("span", { class: "lb-metric-label", children: "站点总存储估算（浏览器 StorageManager）" }),
          e.siteEstimateMetric.status === "ready" ? /* @__PURE__ */ t(J, { children: [
            /* @__PURE__ */ t("span", { class: "lb-metric-val lb-num", children: be(e.siteEstimateMetric.usageBytes) }),
            /* @__PURE__ */ t("span", { class: "lb-metric-sub lb-num", children: e.siteEstimateMetric.quotaBytes !== null ? `配额估算 ${be(e.siteEstimateMetric.quotaBytes)}` : "浏览器未提供总配额" })
          ] }) : /* @__PURE__ */ t(J, { children: [
            /* @__PURE__ */ t("span", { class: "lb-metric-val", children: "不可用" }),
            /* @__PURE__ */ t("span", { class: "lb-metric-sub", children: e.siteEstimateMetric.error ? q(e.siteEstimateMetric.error) : "当前环境未开放接口" })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "info", children: /* @__PURE__ */ t("span", { children: [
        e.origin ? `当前站点：${e.origin} · ` : "",
        e.scannedAtMs !== null ? e.scanStatus === "error" || e.lastError !== null ? `上次成功扫描：${wt(new Date(e.scannedAtMs))} · ` : `快照时间：${wt(new Date(e.scannedAtMs))}（点「重新扫描」更新） · ` : "",
        e.scopeNote
      ] }) }),
      e.lastError ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "danger", children: q(e.lastError) }) : null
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
            value: s,
            onInput: (p) => {
              const o = p.currentTarget.value;
              l(o), !i.current && !p.isComposing && r.setStorageSearchQuery(o);
            }
          }
        ) })
      ] }),
      e.scanStatus === "scanning" ? /* @__PURE__ */ t("div", { class: "lb-empty", children: "正在读取站点键名快照…" }) : e.filteredItems.length === 0 ? /* @__PURE__ */ t("div", { class: "lb-empty", children: e.localStorageMetric.status !== "ready" ? "当前无法读取 LocalStorage。" : "没有匹配的键名记录。" }) : /* @__PURE__ */ t("div", { class: "lb-list", role: "list", children: e.filteredItems.map((p) => /* @__PURE__ */ t("div", { class: "lb-row", role: "listitem", children: [
        /* @__PURE__ */ t("div", { class: "lb-row-main", children: /* @__PURE__ */ t("span", { class: "lb-row-key", children: p.key }) }),
        /* @__PURE__ */ t("div", { class: "lb-row-actions", children: [
          /* @__PURE__ */ t("span", { class: "lb-badge", children: sn(p.suspectedCategory) }),
          /* @__PURE__ */ t("span", { class: "lb-badge lb-num", "data-tone": "accent", children: [
            "约 ",
            be(p.approxTextBytes)
          ] })
        ] })
      ] }, p.key)) })
    ] })
  ] });
}
const de = [
  { id: "fluidity", full: "流畅性能", short: "性能" },
  { id: "context", full: "藏楼整理", short: "藏楼" },
  { id: "typography", full: "安心字体", short: "字体" },
  { id: "cleaner", full: "存储体检", short: "体检" }
];
function Ze(n) {
  if (!n || !n.isConnected || n.hasAttribute("disabled")) return !1;
  const e = n.ownerDocument.defaultView?.getComputedStyle(n);
  return !(e && (e.display === "none" || e.visibility === "hidden"));
}
function kt(n) {
  const e = [
    "button:not([disabled])",
    "input:not([disabled])",
    "select:not([disabled])",
    "textarea:not([disabled])",
    '[tabindex]:not([tabindex="-1"])'
  ].join(",");
  return Array.from(n.querySelectorAll(e)).filter(Ze);
}
function Bn(n) {
  const { controller: e, viewport: r, onClose: s, shadowRoot: l, registerLayerHandlers: a } = n, [i, u] = G(() => e.getState()), [c, d] = G("fluidity"), [b, p] = G(null), [o, f] = G(!1), [g, w] = G(null), [_, C] = G(null), m = H(null), S = H(null), R = H({}), A = H(null), E = H(null), y = H(!1), h = H(!1), M = H(!1), P = H(!1), B = H(null);
  X(() => (u(e.getState()), e.subscribe((v) => u(v))), [e]), X(() => {
    S.current?.focus(), e.mode === "normal" && e.actions.kind === "business" && e.actions.refreshContextSnapshot();
  }, [e]), X(() => {
    const v = l.host.ownerDocument.defaultView;
    if (!v) return;
    const N = () => {
      M.current = !1, P.current = !1;
    }, L = (U) => {
      (U.key === " " || U.key === "Enter") && (M.current = !1, queueMicrotask(() => {
        M.current || (P.current = !1);
      }));
    };
    return v.addEventListener("blur", N), v.addEventListener("keyup", L, !0), () => {
      v.removeEventListener("blur", N), v.removeEventListener("keyup", L, !0);
    };
  }, [l]);
  const I = i.mode === "normal" && e.actions.kind === "business" ? e.actions : null, z = i.mode === "normal" && Ae(i.context.preview) ? i.context.preview.previewRevision : null, k = i.mode === "normal" && (i.context.submission.status === "prechecking" || i.context.submission.status === "in_flight");
  B.current !== z && (B.current !== null && z !== null && M.current && (P.current = !0), B.current = z), X(() => {
    _ !== null && (z !== _ || !k) && C(null);
  }, [z, _, k]);
  const x = i.mode === "normal" && Ae(i.context.preview) && z !== _, K = b !== null || x;
  qt(() => {
    const v = m.current;
    v && (v.inert = K);
  }, [K]);
  const O = (v) => {
    if (Ze(v) && l.contains(v)) {
      v.focus();
      return;
    }
    if (Ze(S.current)) {
      S.current.focus();
      return;
    }
    m.current?.focus();
  };
  X(() => {
    const v = b !== null;
    if (y.current && !v) {
      const N = A.current;
      A.current = null, O(N);
    }
    y.current = v;
  }, [b]), X(() => {
    if (!h.current && x) {
      const v = l.activeElement;
      E.current = v instanceof HTMLElement ? v : null;
    } else if (h.current && !x) {
      const v = E.current;
      E.current = null, b === null && O(v);
    }
    h.current = x;
  }, [x, b, l]);
  const $ = (v) => {
    const N = l.activeElement;
    A.current = N instanceof HTMLElement ? N : null, p(v);
  }, ee = (v, N) => {
    I && I.confirmHide({ confirmationToken: v, previewRevision: N });
  }, Oe = (v, N) => {
    I && I.toggleBatchExcludeIndex({ previewRevision: v, originalIndex: N });
  }, ae = (v) => {
    I && I.cancelHidePreview(v);
  }, T = () => {
    z !== null && C(z);
  }, Q = () => {
    if (b !== null) {
      o || p(null);
      return;
    }
    if (x && z !== null) {
      k ? T() : ae(z);
      return;
    }
    s();
  };
  X(() => {
    if (!a) return;
    const v = (L) => {
      (kt(L)[0] ?? L.querySelector(".lb-dialog-title") ?? L).focus();
    }, N = () => l.querySelector('[role="alertdialog"]') ?? l.querySelector(".lb-dialog");
    a({
      focusActiveLayer: () => {
        const L = N();
        if (L) {
          v(L);
          return;
        }
        O(S.current);
      },
      enforceTopmostFocus: (L) => {
        const U = N();
        U && (L && (L === U || U.contains(L)) || v(U));
      },
      handleExternalEscape: () => {
        Q();
      }
    });
  });
  const Z = async () => {
    if (!(!b || !I || o)) {
      f(!0), w(null);
      try {
        if (b.kind === "delete_font") {
          const v = await I.deleteLocalFont(b.font.id);
          v.ok || w({ tone: "danger", text: q(v.error) });
        } else if (b.kind === "reset_prefs") {
          const v = i.mode === "normal" ? i.fluidity.perf.truncation : null, N = v?.phase === "owned" || v?.reason === "external", L = await I.resetOwnPreferences(), U = e.getState(), ce = U.mode === "normal" && U.fluidity.perf.truncation.phase === "released";
          if (!L.ok && L.error.code !== "access_denied" && !(ce && (L.error.code === "ownership_conflict" || L.error.code === "restore_failed")))
            w({ tone: "danger", text: q(L.error) });
          else if (U.mode === "normal") {
            const ze = !L.ok && L.error.code === "access_denied" || U.fluidity.perf.persistenceStatus === "save_rejected_page_only" || U.preferences.status === "known_writable" && U.preferences.pageOnlyFallback, we = ze ? "轻舟偏好已在本页重置（宿主保存被拒，刷新后不保留）" : "轻舟偏好已重置并请求宿主防抖保存（不承诺已落盘，刷新后请核对）";
            if (!N && (L.ok || L.error.code === "access_denied"))
              w({
                tone: ze ? "warn" : "success",
                text: `${we}；当前未托管宿主首屏设置，未删除本机字体或聊天记录。`
              });
            else {
              const le = U.fluidity.perf.truncation;
              if (le.phase === "released" && !le.reason)
                w({
                  tone: ze ? "warn" : "success",
                  text: `${we}；宿主首屏加载量已请求归还原值 ${v?.previous ?? "—"}（保存状态以宿主为准）。`
                });
              else if (le.reason === "external" || le.reason === "owner_conflict" || le.reason === "stale")
                w({
                  tone: "warn",
                  text: `${we}；检测到宿主首屏条数已被外部修改或归属漂移，已自动让权未覆写。`
                });
              else {
                const Yt = le.reason ? Et(le.reason) : "未能确认归还";
                w({
                  tone: "danger",
                  text: `${we}；首屏加载量原值归还失败（${Yt}），请前往宿主原生设置核对。`
                });
              }
            }
          }
        } else b.kind === "enter_safe_mode" && await I.setPersistedSafeMode(!0);
      } finally {
        f(!1), p(null);
      }
    }
  }, _e = (v) => {
    (v.key === " " || v.key === "Enter") && (M.current = !0);
  }, ye = (v) => {
    if (v.stopPropagation(), !(v.isComposing || v.keyCode === 229)) {
      if (v.key === "Escape") {
        v.preventDefault(), Q();
        return;
      }
      if (v.key === "Tab" && b === null && !x && m.current) {
        const N = kt(m.current);
        if (N.length === 0) return;
        const L = N[0], U = N[N.length - 1], ce = l.activeElement;
        v.shiftKey && (ce === L || ce === m.current || ce === null) ? (v.preventDefault(), U.focus()) : !v.shiftKey && ce === U && (v.preventDefault(), L.focus());
      }
    }
  }, xe = (v) => {
    v.stopPropagation(), (v.key === " " || v.key === "Enter") && (M.current = !1, queueMicrotask(() => {
      M.current || (P.current = !1);
    }));
  }, Qt = (v, N) => {
    let L = -1;
    if (v.key === "ArrowRight" ? L = (N + 1) % de.length : v.key === "ArrowLeft" ? L = (N - 1 + de.length) % de.length : v.key === "Home" ? L = 0 : v.key === "End" && (L = de.length - 1), L >= 0) {
      v.preventDefault();
      const U = de[L];
      d(U.id), R.current[U.id]?.focus();
    }
  }, lt = i.mode === "normal" ? on(i.preferences) : null, oe = b === null ? null : b.kind === "delete_font" ? {
    title: "确认删除本地字体",
    description: `即将从当前账户的本机字体库中删除「${b.font.displayName}」。若该字体正在生效，轻舟会自动撤销其页面注册并回退至跟随主题。`,
    note: "此操作仅删除轻舟自建 IndexedDB 中的该条记录，不可撤销；删除前请先自行保留本地字体源文件。",
    confirmLabel: "确认删除",
    tone: "danger"
  } : b.kind === "reset_prefs" ? i.mode === "normal" && i.fluidity.perf.truncation.phase === "owned" ? {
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
      onKeyDownCapture: _e,
      onKeyDown: ye,
      onKeyUp: xe,
      onKeyPress: (v) => v.stopPropagation(),
      onClick: (v) => {
        v.target === v.currentTarget && b === null && !x && s();
      },
      children: [
        /* @__PURE__ */ t(
          "div",
          {
            ref: m,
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
                    Re.displayName
                  ] }),
                  /* @__PURE__ */ t("span", { class: "lb-ver lb-num", children: [
                    "v",
                    Re.version
                  ] })
                ] }),
                /* @__PURE__ */ t("div", { class: "lb-header-actions", children: [
                  I ? /* @__PURE__ */ t(J, { children: [
                    /* @__PURE__ */ t(
                      "button",
                      {
                        type: "button",
                        class: "lb-btn",
                        title: "切换为安全直通模式（停止所有业务功能）",
                        onClick: () => $({ kind: "enter_safe_mode" }),
                        children: r.narrow ? "直通" : "安全直通"
                      }
                    ),
                    /* @__PURE__ */ t(
                      "button",
                      {
                        type: "button",
                        class: "lb-btn",
                        title: "恢复轻舟默认设置",
                        onClick: () => $({ kind: "reset_prefs" }),
                        children: r.narrow ? "默认" : "恢复默认"
                      }
                    )
                  ] }) : null,
                  /* @__PURE__ */ t(
                    "button",
                    {
                      ref: S,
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
              i.mode === "normal" ? /* @__PURE__ */ t("nav", { class: "lb-tabs", role: "tablist", "aria-label": "轻舟功能分类", children: de.map((v, N) => /* @__PURE__ */ t(
                "button",
                {
                  ref: (L) => {
                    R.current[v.id] = L;
                  },
                  type: "button",
                  role: "tab",
                  id: `lb-tab-${v.id}`,
                  tabIndex: c === v.id ? 0 : -1,
                  "aria-selected": c === v.id,
                  "aria-controls": `lb-panel-${v.id}`,
                  class: "lb-tab",
                  onClick: () => d(v.id),
                  onKeyDown: (L) => Qt(L, N),
                  children: r.narrow ? v.short : v.full
                },
                v.id
              )) }) : null,
              /* @__PURE__ */ t("main", { class: "lb-body", children: [
                lt ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": "warn", role: "status", children: [
                  /* @__PURE__ */ t("span", { class: "lb-banner-title", children: "配置状态提示" }),
                  /* @__PURE__ */ t("span", { children: lt })
                ] }) : null,
                g ? /* @__PURE__ */ t("div", { class: "lb-banner", "data-tone": g.tone, role: "status", children: g.text }) : null,
                i.mode !== "normal" ? /* @__PURE__ */ t(kn, { state: i, actions: e.actions }) : I ? /* @__PURE__ */ t(
                  "div",
                  {
                    class: "lb-tabpanel",
                    role: "tabpanel",
                    id: `lb-panel-${c}`,
                    "aria-labelledby": `lb-tab-${c}`,
                    children: c === "fluidity" ? /* @__PURE__ */ t(
                      En,
                      {
                        state: i.fluidity,
                        instanceGeneration: i.instanceGeneration,
                        getActions: () => e.mode === "normal" && e.actions.kind === "business" ? e.actions : null
                      }
                    ) : c === "context" ? /* @__PURE__ */ t(
                      Pn,
                      {
                        state: i.context,
                        actions: I,
                        onRecoverLostFocus: () => {
                          const v = l.host.ownerDocument, N = v.activeElement, L = l.activeElement;
                          (!N || N === v.body || N === v.documentElement || N === l.host && (!L || !L.isConnected)) && !K && O(S.current);
                        }
                      }
                    ) : c === "typography" ? /* @__PURE__ */ t(
                      Rn,
                      {
                        state: i.typography,
                        actions: I,
                        onRequestDeleteFont: (v) => $({ kind: "delete_font", font: v })
                      }
                    ) : /* @__PURE__ */ t(Hn, { state: i.cleaner, actions: I })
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
        i.mode === "normal" && x && z !== null ? /* @__PURE__ */ t(
          wn,
          {
            preview: i.context.preview,
            submission: i.context.submission,
            isActivationBlockedByHeldKey: () => P.current,
            onToggleExclude: Oe,
            onCancel: ae,
            onCloseOnly: T,
            onConfirm: ee
          },
          z
        ) : null,
        oe ? /* @__PURE__ */ t(
          yn,
          {
            open: !0,
            title: oe.title,
            description: oe.description,
            note: oe.note,
            confirmLabel: oe.confirmLabel,
            tone: oe.tone,
            busy: o,
            onConfirm: Z,
            onCancel: () => {
              o || p(null);
            }
          }
        ) : null
      ]
    }
  );
}
const Ln = `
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
function se(n) {
  return Math.min(255, Math.max(0, Math.round(n)));
}
function ue(n, e, r) {
  const s = (n % 360 + 360) % 360, l = (1 - Math.abs(2 * r - 1)) * e, a = l * (1 - Math.abs(s / 60 % 2 - 1)), i = r - l / 2;
  let u = 0, c = 0, d = 0;
  return s < 60 ? (u = l, c = a) : s < 120 ? (u = a, c = l) : s < 180 ? (c = l, d = a) : s < 240 ? (c = a, d = l) : s < 300 ? (u = a, d = l) : (u = l, d = a), {
    r: se((u + i) * 255),
    g: se((c + i) * 255),
    b: se((d + i) * 255)
  };
}
function jt(n) {
  const e = n.r / 255, r = n.g / 255, s = n.b / 255, l = Math.max(e, r, s), a = Math.min(e, r, s), i = l - a, u = (l + a) / 2;
  if (i === 0) return { h: 0, s: 0, l: u };
  const c = i / (1 - Math.abs(2 * u - 1));
  let d = 0;
  return l === e ? d = 60 * ((r - s) / i % 6) : l === r ? d = 60 * ((s - e) / i + 2) : d = 60 * ((e - r) / i + 4), d < 0 && (d += 360), { h: d, s: c, l: u };
}
function he(n, e, r) {
  const s = Math.min(1, Math.max(0, r));
  return {
    r: se(n.r * (1 - s) + e.r * s),
    g: se(n.g * (1 - s) + e.g * s),
    b: se(n.b * (1 - s) + e.b * s),
    a: 1
  };
}
function ne(n) {
  const e = (r) => se(r).toString(16).padStart(2, "0");
  return `#${e(n.r)}${e(n.g)}${e(n.b)}`;
}
function F(n) {
  if (!n) return null;
  const e = n.trim().toLowerCase();
  if (!e || e === "transparent" || e === "none") return null;
  const r = /^#([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(e);
  if (r) {
    const a = r[1];
    if (a.length === 3 || a.length === 4) {
      const b = parseInt(a[0] + a[0], 16), p = parseInt(a[1] + a[1], 16), o = parseInt(a[2] + a[2], 16), f = a.length === 4 ? parseInt(a[3] + a[3], 16) / 255 : 1;
      return { r: b, g: p, b: o, a: f };
    }
    const i = parseInt(a.slice(0, 2), 16), u = parseInt(a.slice(2, 4), 16), c = parseInt(a.slice(4, 6), 16), d = a.length === 8 ? parseInt(a.slice(6, 8), 16) / 255 : 1;
    return { r: i, g: u, b: c, a: d };
  }
  const s = /^rgba?\(\s*([\d.]+)\s*[,\s]\s*([\d.]+)\s*[,\s]\s*([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/.exec(
    e
  );
  if (s) {
    const a = Math.min(255, Math.max(0, Number(s[1]))), i = Math.min(255, Math.max(0, Number(s[2]))), u = Math.min(255, Math.max(0, Number(s[3])));
    let c = 1;
    if (s[4] && (c = s[4].endsWith("%") ? Number(s[4].slice(0, -1)) / 100 : Number(s[4])), [a, i, u, c].every(Number.isFinite))
      return { r: a, g: i, b: u, a: Math.min(1, Math.max(0, c)) };
  }
  const l = /^hsla?\(\s*([-\d.]+)(?:deg)?\s*[,\s]\s*([\d.]+)%\s*[,\s]\s*([\d.]+)%(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/.exec(
    e
  );
  if (l) {
    const a = Number(l[1]), i = Math.min(100, Math.max(0, Number(l[2]))) / 100, u = Math.min(100, Math.max(0, Number(l[3]))) / 100;
    let c = 1;
    if (l[4] && (c = l[4].endsWith("%") ? Number(l[4].slice(0, -1)) / 100 : Number(l[4])), [a, i, u, c].every(Number.isFinite))
      return { ...ue(a, i, u), a: Math.min(1, Math.max(0, c)) };
  }
  return null;
}
function ge(n) {
  const e = (r) => {
    const s = r / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * e(n.r) + 0.7152 * e(n.g) + 0.0722 * e(n.b);
}
function Y(n, e) {
  const r = ge(n), s = ge(e), l = Math.max(r, s), a = Math.min(r, s);
  return (l + 0.05) / (a + 0.05);
}
const $e = {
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
}, Vt = {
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
}, Gt = {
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
}, An = {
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
function Wt(n) {
  const e = F(n.surfaceBg), r = F(n.cardBg), s = F(n.cardAltBg), l = F(n.border), a = F(n.textPrimary), i = F(n.textSecondary), u = F(n.textMuted), c = F(n.accent), d = F(n.accentHover), b = F(n.accentSoft), p = F(n.accentText), o = F(n.success), f = F(n.successSoft), g = F(n.warn), w = F(n.warnSoft), _ = F(n.danger), C = F(n.dangerSoft), m = F(n.switchTrackOff), S = F(n.switchThumbOff), R = F(n.switchThumbOn);
  if (!e || !r || !s || !l || !a || !i || !u || !c || !d || !b || !p || !o || !f || !g || !w || !_ || !C || !m || !S || !R || e.a < 1 || r.a < 1 || s.a < 1 || c.a < 1 || d.a < 1 || m.a < 1 || S.a < 1 || R.a < 1)
    return !1;
  const A = [e, r, s];
  for (const E of A)
    if (Y(a, E) < 7 || Y(i, E) < 4.5 || Y(u, E) < 4.5) return !1;
  return Y(p, c) >= 4.5 && Y(p, d) >= 4.5 && Y(c, e) >= 4.5 && Y(c, r) >= 4.5 && Y(c, b) >= 4.5 && Y(a, b) >= 4.5 && Y(o, f) >= 4.5 && Y(g, w) >= 4.5 && Y(_, C) >= 4.5 && Y(_, r) >= 4.5 && Y(l, r) >= 3 && Y(l, e) >= 3 && Y(m, r) >= 3 && Y(S, m) >= 3 && Y(R, c) >= 3;
}
function $n(n, e, r, s) {
  const l = e >= 15 && e <= 65, a = n === "light" ? l ? Vt : Gt : $e, i = n === "light" ? Math.min(0.24, r * 0.45) : Math.min(0.28, r * 0.5), u = F(a.surfaceBg), c = F(a.cardBg), d = F(a.cardAltBg), b = F(a.border), p = F(a.inputBg), o = {
    ...ue(e, Math.min(0.45, Math.max(0.18, r)), n === "light" ? 0.88 : 0.16)
  }, f = {
    ...ue(e, Math.min(0.32, Math.max(0.14, r * 0.7)), 0.46)
  };
  let g = a.accent, w = a.accentHover, _ = a.accentSoft, C = a.accentText;
  if (s) {
    const E = jt(s);
    if (E.s >= 0.16) {
      const y = {
        ...ue(E.h, Math.min(0.75, Math.max(0.42, E.s)), n === "light" ? 0.3 : 0.68)
      }, h = {
        ...ue(E.h, Math.min(0.78, Math.max(0.45, E.s)), n === "light" ? 0.23 : 0.77)
      }, M = {
        ...ue(E.h, Math.min(0.45, Math.max(0.2, E.s * 0.65)), n === "light" ? 0.86 : 0.17)
      };
      g = ne(y), w = ne(h), _ = ne(M), C = n === "light" ? "#ffffff" : "#08121f";
    }
  }
  const m = he(b, f, 0.45), S = ne(m), R = ge(m) > 0.35 ? "#000000" : "#ffffff", A = {
    ...a,
    mode: "auto",
    surfaceBg: ne(he(u, o, i)),
    cardBg: ne(he(c, o, i * 0.75)),
    cardAltBg: ne(he(d, o, i)),
    border: S,
    inputBg: ne(he(p, o, i * 0.5)),
    accent: g,
    accentHover: w,
    accentSoft: _,
    accentText: C,
    switchTrackOff: S,
    switchThumbOff: R,
    switchThumbOn: C,
    fallbackApplied: !1
  };
  return Wt(A) ? A : null;
}
function In(n, e = "auto") {
  if (e === "dark") return { ...$e, mode: "dark", fallbackApplied: !1 };
  if (e === "warm") return { ...Vt, mode: "warm", fallbackApplied: !1 };
  if (e === "high-contrast") return { ...An, mode: "high-contrast", fallbackApplied: !1 };
  const r = n.blurTint ?? n.bodyBg, s = n.bodyText;
  let l = "dark";
  r && r.a >= 0.3 ? l = ge(r) > 0.45 ? "light" : "dark" : s && (l = ge(s) < 0.35 ? "light" : "dark");
  const a = r ?? n.border ?? n.quote ?? n.em, i = a ? jt(a) : null, u = n.quote ?? n.em ?? (i && i.s >= 0.18 ? a : null);
  if (i && i.s >= 0.12) {
    const b = $n(l, i.h, i.s, u);
    if (b) return b;
  }
  const c = l === "light" ? Gt : $e;
  if (!r || r.a < 0.95 || n.hasBgLayerImage)
    return { ...c, mode: "auto", fallbackApplied: !0 };
  const d = {
    ...c,
    mode: "auto",
    surfaceBg: `rgb(${Math.round(r.r)}, ${Math.round(r.g)}, ${Math.round(r.b)})`,
    fallbackApplied: !1
  };
  return Wt(d) ? d : { ...c, mode: "auto", fallbackApplied: !0 };
}
function Fn(n) {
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
function Nn(n, e) {
  return n >= 820 && e > 0 && n / e >= 1.1 ? "desktop" : "compact";
}
function Se(n) {
  if (!n) return 0;
  const e = Number(n.trim().replace(/px$/i, ""));
  return Number.isFinite(e) ? e : 0;
}
function St(n) {
  if (!n) return { hasTransform: !1, scaleX: 1, scaleY: 1, tx: 0, ty: 0 };
  let e = !1, r = 1, s = 1, l = 0, a = 0;
  const i = n.translate?.trim();
  if (i && i !== "none") {
    const d = i.split(/\s+/);
    l += Se(d[0]), a += Se(d[1]), e = !0;
  }
  const u = n.scale?.trim();
  if (u && u !== "none") {
    const d = u.split(/\s+/).map(Number), b = d[0], p = d[1] ?? b;
    b && Number.isFinite(b) && b > 0.01 && (r *= b), p && Number.isFinite(p) && p > 0.01 && (s *= p), e = !0;
  }
  const c = n.transform?.trim();
  if (c && c !== "none") {
    e = !0;
    const d = /^matrix\(\s*([^)]+)\s*\)$/.exec(c);
    if (d) {
      const b = d[1].split(",").map((p) => Number(p.trim()));
      if (b.length === 6 && b.every(Number.isFinite)) {
        const p = Math.hypot(b[0], b[1]), o = Math.hypot(b[2], b[3]);
        p > 0.01 && (r *= p), o > 0.01 && (s *= o), l += b[4], a += b[5];
      }
    } else {
      const b = /^matrix3d\(\s*([^)]+)\s*\)$/.exec(c);
      if (b) {
        const p = b[1].split(",").map((o) => Number(o.trim()));
        if (p.length === 16 && p.every(Number.isFinite)) {
          const o = Math.hypot(p[0], p[1], p[2]), f = Math.hypot(p[4], p[5], p[6]);
          o > 0.01 && (r *= o), f > 0.01 && (s *= f), l += p[12], a += p[13];
        }
      } else {
        const p = /scale\(\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/.exec(c);
        if (p) {
          const f = Number(p[1]), g = p[2] !== void 0 ? Number(p[2]) : f;
          Number.isFinite(f) && f > 0.01 && (r *= f), Number.isFinite(g) && g > 0.01 && (s *= g);
        }
        const o = /translate\(\s*([^,)]+)(?:\s*,\s*([^)]+))?\s*\)/.exec(c);
        o && (l += Se(o[1]), a += Se(o[2]));
      }
    }
  }
  return { hasTransform: e, scaleX: r, scaleY: s, tx: l, ty: a };
}
function Ct(n) {
  return Math.round(n * 100) / 100;
}
function Tt(n) {
  return Math.round(n * 1e4) / 1e4;
}
function Ce(n) {
  return !Number.isFinite(n) || n < 0.05 || n > 20 || Math.abs(n - 1) < 5e-4 ? 1 : n;
}
function Je(n = window, e = document, r) {
  const s = n.visualViewport, l = e.documentElement, a = [n.innerWidth, l?.clientWidth, s?.width].filter(
    (m) => typeof m == "number" && Number.isFinite(m) && m > 0
  ), i = a.length > 0 ? Math.min(...a) : 360, u = s && Number.isFinite(s.height) && s.height > 0 ? s.height : n.innerHeight > 0 ? n.innerHeight : l?.clientHeight > 0 ? l.clientHeight : 640, c = s && Number.isFinite(s.offsetTop) ? s.offsetTop : 0, d = s && Number.isFinite(s.offsetLeft) ? s.offsetLeft : 0;
  let b = c, p = d, o = 1, f = 1, g = !1;
  if (r && r.isConnected)
    try {
      const m = r.getBoundingClientRect();
      if (Number.isFinite(m.width) && m.width > 1 && Number.isFinite(m.height) && m.height > 1) {
        const S = Ce(m.width / 100), R = Ce(m.height / 100);
        p = (d - m.left) / S, b = (c - m.top) / R, o = 1 / S, f = 1 / R, g = !0;
      }
    } catch {
    }
  if (!g)
    try {
      const m = St(l ? n.getComputedStyle(l) : null), S = St(e.body ? n.getComputedStyle(e.body) : null);
      if (m.hasTransform || S.hasTransform) {
        const R = Ce(m.scaleX * S.scaleX), A = Ce(m.scaleY * S.scaleY);
        let E = 0, y = 0;
        if (m.hasTransform && !S.hasTransform && l) {
          const h = l.getBoundingClientRect();
          E = h.left, y = h.top;
        } else if (!m.hasTransform && S.hasTransform && e.body) {
          const h = e.body.getBoundingClientRect();
          E = h.left, y = h.top;
        } else
          E = m.tx + S.tx * m.scaleX, y = m.ty + S.ty * m.scaleY;
        p = (d - E) / R, b = (c - y) / A, o = 1 / R, f = 1 / A;
      }
    } catch {
    }
  const w = !!n.matchMedia?.("(prefers-reduced-motion: reduce)").matches, _ = Math.round(i), C = Math.round(u);
  return {
    width: _,
    height: C,
    offsetTop: Ct(b),
    offsetLeft: Ct(p),
    invScaleX: Tt(o),
    invScaleY: Tt(f),
    mode: Nn(_, C),
    narrow: _ < 420,
    short: C <= 440,
    reducedMotion: w
  };
}
function On(n, e = window, r = document, s) {
  let l = null, a = !1, i = !1;
  const u = () => {
    a = !1, l = null, i || n(Je(e, r, s));
  }, c = () => {
    if (!(i || a))
      if (a = !0, typeof e.requestAnimationFrame == "function") {
        const _ = e.requestAnimationFrame(u);
        a && (l = _);
      } else
        u();
  }, d = e.matchMedia?.("(prefers-reduced-motion: reduce)"), b = () => c();
  e.addEventListener("resize", c, { passive: !0 }), e.addEventListener("orientationchange", c, { passive: !0 }), e.addEventListener("scroll", c, { passive: !0 }), e.visualViewport?.addEventListener("resize", c, { passive: !0 }), e.visualViewport?.addEventListener("scroll", c, { passive: !0 }), d?.addEventListener?.("change", b);
  let p = null, o = null, f = null, g = null;
  const w = () => {
    if (typeof MutationObserver > "u") return;
    const _ = pe(r, "custom-style");
    _ !== g && (f?.disconnect(), f = null, g = _, _ && (f = new MutationObserver(() => c()), f.observe(_, {
      childList: !0,
      characterData: !0,
      subtree: !0,
      attributes: !0
    })));
  };
  return typeof MutationObserver < "u" && (p = new MutationObserver(() => c()), r.documentElement && p.observe(r.documentElement, {
    attributes: !0,
    attributeFilter: ["style", "class"]
  }), r.body && p.observe(r.body, {
    attributes: !0,
    attributeFilter: ["style", "class"]
  }), w(), r.head && (o = new MutationObserver(() => {
    w(), c();
  }), o.observe(r.head, { childList: !0 }))), r.documentElement?.addEventListener("transitionend", c, { passive: !0 }), r.body?.addEventListener("transitionend", c, { passive: !0 }), n(Je(e, r, s)), () => {
    i = !0, l !== null && typeof e.cancelAnimationFrame == "function" && e.cancelAnimationFrame(l), p?.disconnect(), o?.disconnect(), f?.disconnect(), g = null, r.documentElement?.removeEventListener("transitionend", c), r.body?.removeEventListener("transitionend", c), e.removeEventListener("resize", c), e.removeEventListener("orientationchange", c), e.removeEventListener("scroll", c), e.visualViewport?.removeEventListener("resize", c), e.visualViewport?.removeEventListener("scroll", c), d?.removeEventListener?.("change", b);
  };
}
function je(n, e) {
  if (!n) return !1;
  try {
    const s = e.getComputedStyle(n).backgroundImage?.trim() ?? "";
    return s !== "" && s !== "none";
  } catch {
    return !1;
  }
}
function zn(n = window, e = document, r = "auto") {
  try {
    const s = n.getComputedStyle(e.documentElement), l = e.body ? n.getComputedStyle(e.body) : null, a = (u) => {
      const c = s.getPropertyValue(u)?.trim() ?? "";
      return c || (l?.getPropertyValue?.(u)?.trim() ?? "");
    }, i = je(e.body, n) || je(pe(e, "bg1"), n) || je(pe(e, "bg_custom"), n);
    return In(
      {
        blurTint: F(a("--SmartThemeBlurTintColor")),
        bodyBg: F(l?.backgroundColor ?? ""),
        bodyText: F(a("--SmartThemeBodyColor")),
        border: F(a("--SmartThemeBorderColor")),
        quote: F(a("--SmartThemeQuoteColor")),
        em: F(a("--SmartThemeEmColor")),
        shadow: F(a("--SmartThemeShadowColor")),
        hasBgLayerImage: i
      },
      r
    );
  } catch {
    return $e;
  }
}
const Mt = `${Re.prefix}-modal-host`, Ve = `data-${Re.prefix}-owner`;
function Ge(n) {
  if (!n || !n.isConnected || n.hidden || n.hasAttribute("disabled") || typeof n.focus != "function") return !1;
  const e = n.ownerDocument.defaultView;
  let r = n;
  for (; r; ) {
    if (r.hidden || r.inert) return !1;
    const l = e?.getComputedStyle(r);
    if (l && (l.display === "none" || l.visibility === "hidden")) return !1;
    r = r.parentElement;
  }
  if (!!(e && e.innerWidth > 0) && typeof n.getBoundingClientRect == "function" && n.ownerDocument.body.getBoundingClientRect().width > 0) {
    const l = n.getBoundingClientRect();
    if (l.width <= 0 || l.height <= 0) return !1;
  }
  return !0;
}
function Un(n, e = window, r = document) {
  let s = !1, l = !1, a = null, i = null, u = null, c = null, d = null, b = null, p = null, o = null;
  const f = () => {
    const h = n.getState();
    return h.mode === "normal" ? h.fluidity.perf.preferences.themeMode : "auto";
  }, g = (h) => {
    if (!a) return;
    b = h;
    const M = f(), P = zn(e, r, M), B = Fn(P);
    for (const [I, z] of Object.entries(B))
      a.style.setProperty(I, z);
    a.setAttribute("data-theme-mode", P.mode), a.setAttribute("data-theme-tone", P.tone), a.style.setProperty("--lb-vw", `${h.width}px`), a.style.setProperty("--lb-vh", `${h.height}px`), a.style.setProperty("--lb-top", `${h.offsetTop}px`), a.style.setProperty("--lb-left", `${h.offsetLeft}px`), a.style.setProperty("--lb-inv-sx", String(h.invScaleX)), a.style.setProperty("--lb-inv-sy", String(h.invScaleY)), h.reducedMotion ? a.setAttribute("data-reduced-motion", "1") : a.removeAttribute("data-reduced-motion");
  };
  let w = !1;
  const _ = (h) => {
    if (!w) {
      w = !0;
      try {
        h();
      } finally {
        w = !1;
      }
    }
  }, C = (h) => {
    if (!s || !a) return;
    const M = h.target;
    M && (M === a || a.contains(M)) || _(() => o?.focusActiveLayer());
  }, m = (h) => {
    s && _(() => o?.enforceTopmostFocus(h.target));
  }, S = (h) => {
    if (!s || !a || h.isComposing || h.keyCode === 229 || (typeof h.composedPath == "function" ? h.composedPath() : []).includes(a) || h.target === a) return;
    const B = r.activeElement, I = !B || B === r.body || B === r.documentElement || B === a && !i?.activeElement;
    if (h.key === "Escape" && I) {
      h.preventDefault(), h.stopImmediatePropagation(), o?.handleExternalEscape();
      return;
    }
    I && (h.key === "Tab" || h.key === "Enter" && (h.ctrlKey || h.metaKey || h.altKey)) && (h.preventDefault(), h.stopImmediatePropagation(), _(() => o?.focusActiveLayer()));
  }, R = (h) => {
    !u || !i || !s || (g(h), pt(
      Lt(Bn, {
        controller: n,
        viewport: h,
        shadowRoot: i,
        onClose: E,
        registerLayerHandlers: (M) => {
          o = M;
        }
      }),
      u
    ));
  }, A = (h) => {
    if (l || s) return;
    const M = pe(r, Mt);
    if (M && M.getAttribute(Ve) !== "1")
      return;
    if (M && M.remove(), h !== void 0)
      p = h;
    else {
      let $ = r.activeElement;
      for (; $ && $.shadowRoot?.activeElement; )
        $ = $.shadowRoot.activeElement;
      p = $ && typeof $.focus == "function" ? $ : null;
    }
    const P = r.createElement("div");
    P.id = Mt, P.setAttribute(Ve, "1");
    const B = P.attachShadow({ mode: "open" }), I = r.createElement("style");
    I.textContent = Ln;
    const z = r.createElement("div");
    z.className = "lb-vp-probe", z.setAttribute("aria-hidden", "true");
    const k = r.createElement("div");
    k.className = "lb-mount-root", B.appendChild(I), B.appendChild(z), B.appendChild(k);
    const x = r.body ?? r.documentElement;
    if (!x) return;
    x.appendChild(P), a = P, i = B, u = k, s = !0, r.addEventListener("focusin", C, !0), B.addEventListener("focusin", m, !0), e.addEventListener("keydown", S, !0);
    const K = Je(e, r, z);
    R(K), c = On(($) => R($), e, r, z);
    let O = f();
    d = n.subscribe(($) => {
      const ee = $.mode === "normal" ? $.fluidity.perf.preferences.themeMode : "auto";
      ee !== O && b && (O = ee, g(b));
    });
  }, E = () => {
    if (!s) return;
    s = !1, r.removeEventListener("focusin", C, !0), i?.removeEventListener("focusin", m, !0), e.removeEventListener("keydown", S, !0), c && (c(), c = null), d && (d(), d = null), b = null, u && pt(null, u), a && a.getAttribute(Ve) === "1" && a.isConnected && a.remove(), a = null, i = null, u = null, o = null;
    const h = p;
    p = null;
    const M = typeof h == "function" ? h() : h;
    if (Ge(M) && (M.focus(), r.activeElement === M))
      return;
    const P = pe(r, "extensions-settings-button");
    if (P instanceof HTMLElement) {
      for (const I of [
        P.querySelector(":scope > .drawer-toggle > .drawer-icon"),
        P.querySelector(":scope > .drawer-toggle, :scope > button"),
        P
      ])
        if (Ge(I) && (I.focus(), r.activeElement === I))
          return;
    }
    const B = pe(r, "extensionsMenuButton");
    B instanceof HTMLElement && Ge(B) && B.focus();
  };
  return {
    open: A,
    close: E,
    isOpen: () => s,
    destroy: () => {
      l || (E(), l = !0);
    }
  };
}
export {
  Un as createShadowPanelHost
};
