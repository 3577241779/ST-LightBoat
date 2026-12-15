const R = {
  unsupported: "当前浏览器或宿主环境不支持此项能力。",
  access_denied: "操作被拒绝，或当前处于只读/无权限状态。",
  config_unknown_version: "检测到未知版本的轻舟配置，已切换为只读保护，不会覆盖原配置。",
  config_unreadable: "无法读取轻舟配置，已切换为只读保护，不会覆盖原配置。",
  in_keep_set: "该楼层位于最近 N 条保留区内，受保护不可隐藏。",
  excluded_in_batch: "该楼层已在本次预览中被临时排除。",
  invalid_input: "输入值无效或超出允许范围，请核对后重试。",
  busy: "当前已有操作正在进行，请等待完成后再试。",
  stale_expired: "会话、楼层状态或预览已过期，请重新生成预览后再操作。",
  ownership_conflict: "检测到页面节点或资源归属冲突，已安全跳过以防干扰其他扩展。",
  file_missing: "本地字体库中找不到对应文件，可能已被删除或清理。",
  decode_failed: "字体文件解码失败，请确认文件完整且为有效字体格式。",
  quota_exceeded: "浏览器存储空间不足，无法写入该本地字体文件。",
  tx_aborted: "本地数据库事务被中止，列表与数据保持原状。",
  user_cancelled: "操作已取消。",
  command_unverified: "未能核验原生 /hide 命令，仅保留只读预览。",
  command_unavailable: "当前环境未提供原生 /hide 执行入口，已保留只读预览。",
  command_ownership_conflict: "检测到原生 /hide 命令已被其他扩展覆盖或归属无法核验，已停用隐藏提交，仅保留只读预览。",
  confirmation_consumed: "本次一次性确认已消费，如需继续请重新生成预览。",
  parse_rejected: "已调用原生命令，但宿主解析器拒绝了本次命令。",
  dispatched_outcome_unknown: "已发出调用但结果未知，请先核对当前聊天；本页已保守锁定隐藏提交。",
  unknown_error: "执行过程中发生异常，请核对当前状态。"
}, P = {
  group_readonly: "群聊仅支持查找与定位",
  in_keep_set: "位于最近 N 条保留区内",
  invalid_n: "请先输入有效的正整数 N",
  excluded_in_batch: "已在本次预览中排除",
  command_unverified: "原生 /hide 尚未核验，仅可预览",
  command_unavailable: "未检测到原生 /hide 命令",
  command_ownership_conflict: "原生 /hide 归属冲突，仅只读",
  submission_busy: "已有隐藏操作处理中",
  host_not_idle: "聊天忙碌、编辑或流式生成中",
  ineligible: "非合格普通消息"
}, V = {
  suspected_native_core: "疑似酒馆原生",
  suspected_log_or_debug: "疑似日志/调试",
  suspected_draft_or_temp: "疑似草稿/临时",
  suspected_snapshot_or_backup: "疑似快照/备份",
  suspected_theme_or_style: "疑似主题/样式",
  suspected_extension_data: "疑似扩展数据",
  suspected_unknown: "疑似未归类"
}, X = {
  unselected: "未选择（跟随主题）",
  loading: "加载中…",
  registered: "已注册生效",
  file_missing: "文件缺失",
  load_failed: "加载失败"
};
function x(e) {
  return e ? R[e.code] : "";
}
function z(e) {
  return e ? P[e] : "";
}
function K(e) {
  return V[e];
}
function W(e) {
  return X[e];
}
function j(e) {
  if (!Number.isFinite(e) || e < 0) return "—";
  if (e < 1024) return `${Math.round(e)} B`;
  const t = e / 1024;
  if (t < 1024) return `${t.toFixed(t >= 100 ? 0 : 1)} KiB`;
  const s = t / 1024;
  return s < 1024 ? `${s.toFixed(2)} MiB` : `${(s / 1024).toFixed(2)} GiB`;
}
function D(e) {
  return e.status === "paginated" ? `${e.count} 条` : e.status === "unlimited_zero" ? "不按条数分页（值为 0）" : "不可用";
}
function G(e) {
  return e.status === "single_user_verified" ? "单账户模式（已核验）" : e.status === "multi_user_verified" ? "多账户模式（已核验当前账户）" : e.reason === "unverified_default_fallback" ? "多账户身份加载失败（拒绝采信回退默认账户），本地字体库已安全锁定" : e.reason === "multi_user_load_failed" ? "多账户身份未就绪，本地字体库已安全锁定" : "宿主账户状态不可用，本地字体库已安全锁定";
}
function U(e) {
  switch (e) {
    case "loaded_from_host":
      return {
        tone: "warn",
        title: "持久安全直通已生效",
        detail: "当前从宿主配置读取到持久安全直通标记，轻舟已停用全部业务观察器、减绘与字体注册。"
      };
    case "save_requested_debounced":
      return {
        tone: "warn",
        title: "本页已进入安全直通（已请求宿主防抖保存）",
        detail: "本页全部业务已立即停止，并已调用宿主防抖保存；不承诺已落盘，刷新页面后请核对是否保留。"
      };
    case "save_rejected_page_only":
      return {
        tone: "danger",
        title: "安全直通仅在本页生效（宿主保存被拒）",
        detail: "本页全部业务已立即停止，但写入宿主设置失败；刷新页面后不会保留此标记，如需强制直通请在网址附加 ?qz_safe=1。"
      };
  }
}
function J(e) {
  return e.status === "known_writable" ? e.pageOnlyFallback ? "偏好写入宿主设置失败，当前改动仅本页临时生效。" : null : e.status === "unknown_version_readonly" ? `检测到未知配置版本（${e.detectedVersion ?? "未知"}），已切换只读，不会覆盖原配置。` : x(e.error);
}
function Q(e) {
  switch (e.stage) {
    case "submitted":
      return {
        tone: "success",
        title: e.message,
        detail: `${e.mode === "single" ? "单楼" : "批量"}范围 #${e.targetRange.start}–#${e.targetRange.end}（共 ${e.targetCount} 条）。`
      };
    case "not_invoked":
      return {
        tone: "warn",
        title: "未调用原生命令（已释放占位）",
        detail: x(e.error)
      };
    case "parse_rejected":
      return {
        tone: "danger",
        title: "已调用执行器，但宿主解析被拒",
        detail: x(e.error)
      };
    case "aborted":
      return {
        tone: "warn",
        title: "已调用执行器，执行被中止",
        detail: x(e.error)
      };
    case "thrown":
      return {
        tone: "danger",
        title: "已调用执行器，但执行发生异常",
        detail: x(e.error)
      };
    case "outcome_unknown":
      return {
        tone: "danger",
        title: e.message,
        detail: "本页已保守锁定隐藏提交，请核对当前聊天后再刷新页面。"
      };
  }
}
function H(e, t) {
  return e >= 820 && t > 0 && e / t >= 1.1 ? "desktop" : "compact";
}
function B(e) {
  if (!e) return 0;
  const t = Number(e.trim().replace(/px$/i, ""));
  return Number.isFinite(t) ? t : 0;
}
function w(e) {
  if (!e) return { hasTransform: !1, scaleX: 1, scaleY: 1, tx: 0, ty: 0 };
  let t = !1, s = 1, r = 1, n = 0, u = 0;
  const b = e.translate?.trim();
  if (b && b !== "none") {
    const f = b.split(/\s+/);
    n += B(f[0]), u += B(f[1]), t = !0;
  }
  const c = e.scale?.trim();
  if (c && c !== "none") {
    const f = c.split(/\s+/).map(Number), o = f[0], a = f[1] ?? o;
    o && Number.isFinite(o) && o > 0.01 && (s *= o), a && Number.isFinite(a) && a > 0.01 && (r *= a), t = !0;
  }
  const i = e.transform?.trim();
  if (i && i !== "none") {
    t = !0;
    const f = /^matrix\(\s*([^)]+)\s*\)$/.exec(i);
    if (f) {
      const o = f[1].split(",").map((a) => Number(a.trim()));
      if (o.length === 6 && o.every(Number.isFinite)) {
        const a = Math.hypot(o[0], o[1]), l = Math.hypot(o[2], o[3]);
        a > 0.01 && (s *= a), l > 0.01 && (r *= l), n += o[4], u += o[5];
      }
    } else {
      const o = /^matrix3d\(\s*([^)]+)\s*\)$/.exec(i);
      if (o) {
        const a = o[1].split(",").map((l) => Number(l.trim()));
        if (a.length === 16 && a.every(Number.isFinite)) {
          const l = Math.hypot(a[0], a[1], a[2]), m = Math.hypot(a[4], a[5], a[6]);
          l > 0.01 && (s *= l), m > 0.01 && (r *= m), n += a[12], u += a[13];
        }
      } else {
        const a = /scale\(\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/.exec(i);
        if (a) {
          const m = Number(a[1]), h = a[2] !== void 0 ? Number(a[2]) : m;
          Number.isFinite(m) && m > 0.01 && (s *= m), Number.isFinite(h) && h > 0.01 && (r *= h);
        }
        const l = /translate\(\s*([^,)]+)(?:\s*,\s*([^)]+))?\s*\)/.exec(i);
        l && (n += B(l[1]), u += B(l[2]));
      }
    }
  }
  return { hasTransform: t, scaleX: s, scaleY: r, tx: n, ty: u };
}
function A(e) {
  return Math.round(e * 100) / 100;
}
function $(e) {
  return Math.round(e * 1e4) / 1e4;
}
function L(e) {
  return !Number.isFinite(e) || e < 0.05 || e > 20 || Math.abs(e - 1) < 5e-4 ? 1 : e;
}
function I(e = window, t = document, s) {
  const r = e.visualViewport, n = t.documentElement, u = [e.innerWidth, n?.clientWidth, r?.width].filter(
    (d) => typeof d == "number" && Number.isFinite(d) && d > 0
  ), b = u.length > 0 ? Math.min(...u) : 360, c = r && Number.isFinite(r.height) && r.height > 0 ? r.height : e.innerHeight > 0 ? e.innerHeight : n?.clientHeight > 0 ? n.clientHeight : 640, i = r && Number.isFinite(r.offsetTop) ? r.offsetTop : 0, f = r && Number.isFinite(r.offsetLeft) ? r.offsetLeft : 0;
  let o = i, a = f, l = 1, m = 1, h = !1;
  if (s && s.isConnected)
    try {
      const d = s.getBoundingClientRect();
      if (Number.isFinite(d.width) && d.width > 1 && Number.isFinite(d.height) && d.height > 1) {
        const p = L(d.width / 100), v = L(d.height / 100);
        a = (f - d.left) / p, o = (i - d.top) / v, l = 1 / p, m = 1 / v, h = !0;
      }
    } catch {
    }
  if (!h)
    try {
      const d = w(n ? e.getComputedStyle(n) : null), p = w(t.body ? e.getComputedStyle(t.body) : null);
      if (d.hasTransform || p.hasTransform) {
        const v = L(d.scaleX * p.scaleX), F = L(d.scaleY * p.scaleY);
        let S = 0, T = 0;
        if (d.hasTransform && !p.hasTransform && n) {
          const y = n.getBoundingClientRect();
          S = y.left, T = y.top;
        } else if (!d.hasTransform && p.hasTransform && t.body) {
          const y = t.body.getBoundingClientRect();
          S = y.left, T = y.top;
        } else
          S = d.tx + p.tx * d.scaleX, T = d.ty + p.ty * d.scaleY;
        a = (f - S) / v, o = (i - T) / F, l = 1 / v, m = 1 / F;
      }
    } catch {
    }
  const M = !!e.matchMedia?.("(prefers-reduced-motion: reduce)").matches, g = Math.round(b), k = Math.round(c);
  return {
    width: g,
    height: k,
    offsetTop: A(o),
    offsetLeft: A(a),
    invScaleX: $(l),
    invScaleY: $(m),
    mode: H(g, k),
    narrow: g < 420,
    short: k <= 440,
    reducedMotion: M
  };
}
function Z(e, t = window, s = document, r) {
  let n = null, u = !1, b = !1;
  const c = () => {
    u = !1, n = null, b || e(I(t, s, r));
  }, i = () => {
    if (!(b || u))
      if (u = !0, typeof t.requestAnimationFrame == "function") {
        const g = t.requestAnimationFrame(c);
        u && (n = g);
      } else
        c();
  }, f = t.matchMedia?.("(prefers-reduced-motion: reduce)"), o = () => i();
  t.addEventListener("resize", i, { passive: !0 }), t.addEventListener("orientationchange", i, { passive: !0 }), t.addEventListener("scroll", i, { passive: !0 }), t.visualViewport?.addEventListener("resize", i, { passive: !0 }), t.visualViewport?.addEventListener("scroll", i, { passive: !0 }), f?.addEventListener?.("change", o);
  let a = null, l = null, m = null, h = null;
  const M = () => {
    if (typeof MutationObserver > "u") return;
    const g = s.getElementById("custom-style");
    g !== h && (m?.disconnect(), m = null, h = g, g && (m = new MutationObserver(() => i()), m.observe(g, {
      childList: !0,
      characterData: !0,
      subtree: !0,
      attributes: !0
    })));
  };
  return typeof MutationObserver < "u" && (a = new MutationObserver(() => i()), s.documentElement && a.observe(s.documentElement, {
    attributes: !0,
    attributeFilter: ["style", "class"]
  }), s.body && a.observe(s.body, {
    attributes: !0,
    attributeFilter: ["style", "class"]
  }), M(), s.head && (l = new MutationObserver(() => {
    M(), i();
  }), l.observe(s.head, { childList: !0 }))), s.documentElement?.addEventListener("transitionend", i, { passive: !0 }), s.body?.addEventListener("transitionend", i, { passive: !0 }), e(I(t, s, r)), () => {
    b = !0, n !== null && typeof t.cancelAnimationFrame == "function" && t.cancelAnimationFrame(n), a?.disconnect(), l?.disconnect(), m?.disconnect(), h = null, s.documentElement?.removeEventListener("transitionend", i), s.body?.removeEventListener("transitionend", i), t.removeEventListener("resize", i), t.removeEventListener("orientationchange", i), t.removeEventListener("scroll", i), t.visualViewport?.removeEventListener("resize", i), t.visualViewport?.removeEventListener("scroll", i), f?.removeEventListener?.("change", o);
  };
}
function _(e) {
  if (!e) return null;
  const t = e.trim().toLowerCase();
  if (!t || t === "transparent" || t === "none") return null;
  const s = /^#([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(t);
  if (s) {
    const n = s[1];
    if (n.length === 3 || n.length === 4) {
      const f = parseInt(n[0] + n[0], 16), o = parseInt(n[1] + n[1], 16), a = parseInt(n[2] + n[2], 16), l = n.length === 4 ? parseInt(n[3] + n[3], 16) / 255 : 1;
      return { r: f, g: o, b: a, a: l };
    }
    const u = parseInt(n.slice(0, 2), 16), b = parseInt(n.slice(2, 4), 16), c = parseInt(n.slice(4, 6), 16), i = n.length === 8 ? parseInt(n.slice(6, 8), 16) / 255 : 1;
    return { r: u, g: b, b: c, a: i };
  }
  const r = /^rgba?\(\s*([\d.]+)\s*[,\s]\s*([\d.]+)\s*[,\s]\s*([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/.exec(
    t
  );
  if (r) {
    const n = Math.min(255, Math.max(0, Number(r[1]))), u = Math.min(255, Math.max(0, Number(r[2]))), b = Math.min(255, Math.max(0, Number(r[3])));
    let c = 1;
    if (r[4] && (c = r[4].endsWith("%") ? Number(r[4].slice(0, -1)) / 100 : Number(r[4])), [n, u, b, c].every(Number.isFinite))
      return { r: n, g: u, b, a: Math.min(1, Math.max(0, c)) };
  }
  return null;
}
function N(e) {
  const t = (s) => {
    const r = s / 255;
    return r <= 0.03928 ? r / 12.92 : Math.pow((r + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * t(e.r) + 0.7152 * t(e.g) + 0.0722 * t(e.b);
}
function E(e, t) {
  const s = N(e), r = N(t), n = Math.max(s, r), u = Math.min(s, r);
  return (n + 0.05) / (u + 0.05);
}
const O = {
  tone: "dark",
  surfaceBg: "#111622",
  cardBg: "#1a2234",
  cardAltBg: "#0f1522",
  border: "#334155",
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
  fallbackApplied: !0
}, Y = {
  tone: "light",
  surfaceBg: "#f8fafc",
  cardBg: "#ffffff",
  cardAltBg: "#f1f5f9",
  border: "#cbd5e1",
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
  fallbackApplied: !0
};
function C(e, t) {
  if (!e) return !1;
  try {
    const r = t.getComputedStyle(e).backgroundImage?.trim() ?? "";
    return r !== "" && r !== "none";
  } catch {
    return !1;
  }
}
function q(e, t) {
  const s = _(t.textPrimary), r = _(t.textMuted), n = _(t.accent), u = _(t.danger);
  return !s || !r || !n || !u ? !1 : E(s, e) >= 7 && E(r, e) >= 4.5 && E(n, e) >= 4.5 && E(u, e) >= 4.5;
}
function ee(e = window, t = document) {
  try {
    const s = e.getComputedStyle(t.documentElement), r = t.body ? e.getComputedStyle(t.body) : null, n = s.getPropertyValue("--SmartThemeBlurTintColor").trim(), u = s.getPropertyValue("--SmartThemeBodyColor").trim(), b = r?.backgroundColor ?? "", c = _(n) ?? _(b), i = _(u);
    let f = "dark";
    c && c.a >= 0.3 ? f = N(c) > 0.45 ? "light" : "dark" : i && (f = N(i) < 0.35 ? "light" : "dark");
    const o = f === "light" ? Y : O, a = C(t.body, e) || C(t.getElementById("bg1"), e) || C(t.getElementById("bg_custom"), e);
    if (!c || c.a < 0.95 || a)
      return o;
    const l = { r: c.r, g: c.g, b: c.b, a: 1 };
    return q(l, o) ? {
      ...o,
      surfaceBg: `rgb(${Math.round(c.r)}, ${Math.round(c.g)}, ${Math.round(c.b)})`,
      fallbackApplied: !1
    } : o;
  } catch {
    return O;
  }
}
function te(e) {
  return {
    "--lb-surface": e.surfaceBg,
    "--lb-card": e.cardBg,
    "--lb-card-alt": e.cardAltBg,
    "--lb-border": e.border,
    "--lb-text": e.textPrimary,
    "--lb-text-2": e.textSecondary,
    "--lb-muted": e.textMuted,
    "--lb-accent": e.accent,
    "--lb-accent-hover": e.accentHover,
    "--lb-accent-soft": e.accentSoft,
    "--lb-accent-text": e.accentText,
    "--lb-success": e.success,
    "--lb-success-soft": e.successSoft,
    "--lb-warn": e.warn,
    "--lb-warn-soft": e.warnSoft,
    "--lb-danger": e.danger,
    "--lb-danger-soft": e.dangerSoft,
    "--lb-backdrop": e.backdrop,
    "--lb-input": e.inputBg
  };
}
export {
  U as a,
  D as b,
  Q as c,
  z as d,
  W as e,
  x as f,
  j as g,
  G as h,
  K as i,
  J as j,
  I as m,
  ee as r,
  Z as s,
  te as t
};
