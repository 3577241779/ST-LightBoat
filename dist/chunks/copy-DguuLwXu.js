const a = {
  unsupported: "你的浏览器或当前环境暂不支持这个功能，已自动跳过。",
  access_denied: "现在无法执行这个操作。请先确认相关总开关已打开、账户已正常登录。",
  config_unknown_version: "发现一份更新版本的轻舟设置，为了不弄坏它，本页只读不保存。请把轻舟升级到最新版。",
  config_unreadable: "轻舟设置读取失败，本页只读不保存，原设置不会被覆盖。可刷新页面重试。",
  in_keep_set: "这条在“保留最新 N 条”范围内，不会被隐藏。想隐藏它，请把保留条数调小。",
  excluded_in_batch: "你已在本次预览里取消勾选这条，它这次不会被隐藏。",
  invalid_input: "填写的内容不在允许范围内，请按输入框旁的提示修改。",
  busy: "上一个操作还没做完，请稍等几秒再点。",
  stale_expired: "聊天内容或状态刚刚有变化，这次操作已失效。请刷新或重新点击预览。",
  restore_failed: "没能确认“首次显示条数”已改回原值，请到酒馆「用户设置 → 聊天」里核对。",
  ownership_conflict: "另一个插件正在管这块功能或设置已被其他位置改过，轻舟已主动让开，避免互相覆盖。",
  file_missing: "找不到这个字体文件，可能已被删除或清理。请重新上传。",
  decode_failed: "这个字体文件打不开，可能已损坏。请换一个有效的 .woff2 / .ttf / .otf 文件。",
  quota_exceeded: "浏览器存储空间不足，存不下这个文件。可以到「存储」页清理后再试。",
  tx_aborted: "保存被浏览器中断了，列表与数据保持原状。请再试一次。",
  user_cancelled: "已取消。",
  command_unverified: "暂时无法确认酒馆的隐藏功能可用，现在只能看预览、不能执行隐藏。可刷新页面重试。",
  command_unavailable: "当前酒馆环境未提供原生隐藏功能，只能看预览。",
  command_ownership_conflict: "酒馆的隐藏功能已被其他插件改动，为了不隐藏错消息，轻舟仅提供预览。",
  confirmation_consumed: "这次确认已经用过了。要继续，请重新点「预览」。",
  parse_rejected: "酒馆没有接受这次隐藏请求，聊天没有变化。请刷新后重试。",
  dispatched_outcome_unknown: "隐藏请求已发出，但不确定是否成功。请先翻看聊天确认，刷新页面后才能继续隐藏。",
  unknown_error: "出了点意外，操作可能没完成。请检查当前聊天和设置。"
}, s = {
  group_readonly: "群聊只能查找，不能隐藏",
  in_keep_set: "在保留范围内",
  invalid_n: "请先填好保留条数",
  pinned: "已钉住，不会被隐藏",
  excluded_in_batch: "本次已取消勾选",
  command_unverified: "隐藏功能未就绪，只能预览",
  command_unavailable: "酒馆不支持隐藏",
  command_ownership_conflict: "被其他插件占用，只能预览",
  submission_busy: "正在隐藏，请稍候",
  host_not_idle: "正在生成或编辑，稍后再试",
  ineligible: "这类消息不能隐藏"
}, i = {
  suspected_native_core: "可能是酒馆自带",
  suspected_log_or_debug: "可能是日志",
  suspected_draft_or_temp: "可能是草稿",
  suspected_snapshot_or_backup: "可能是旧备份",
  suspected_theme_or_style: "可能是主题",
  suspected_extension_data: "可能是插件数据",
  suspected_unknown: "未知用途"
}, u = {
  unselected: "跟随酒馆主题",
  loading: "加载中…",
  registered: "已生效",
  file_missing: "文件缺失",
  load_failed: "加载失败"
};
function R(e) {
  return a[e];
}
function r(e) {
  return e ? a[e.code] : "";
}
function y(e) {
  return e ? s[e] : "";
}
function P(e) {
  return i[e];
}
function k(e) {
  return u[e];
}
function O(e) {
  return e === "verified_glyphs" ? "已确认生效" : e === "registered_unverified" ? "已加载，效果待确认" : e === "fallback_suspected" ? "可能没生效" : "未检测";
}
const c = {
  default: "原版默认",
  novel: "网文沉浸",
  soft_eye: "护眼柔和",
  compact_mobile: "紧凑手机"
};
function S(e) {
  return c[e];
}
const d = {
  system: "系统提示",
  worldInfo: "世界书",
  character: "角色卡",
  history: "历史对话",
  lastInput: "末条输入",
  residual: "其他（无法归类）"
};
function A(e) {
  return d[e];
}
function C(e) {
  if (!Number.isFinite(e) || e < 0) return "—";
  if (e < 1024) return `${Math.round(e)} B`;
  const t = e / 1024;
  if (t < 1024) return `${t.toFixed(t >= 100 ? 0 : 1)} KiB`;
  const n = t / 1024;
  return n < 1024 ? `${n.toFixed(2)} MiB` : `${(n / 1024).toFixed(2)} GiB`;
}
function x(e) {
  return e.status === "paginated" ? `${e.count} 条` : e.status === "unlimited_zero" ? "不按条数分页（值为 0）" : "不可用";
}
function X(e) {
  return e.status === "single_user_verified" ? "单账户模式（已就绪）" : e.status === "multi_user_verified" ? "多账户模式（当前账户已就绪）" : e.reason === "unverified_default_fallback" ? "多账户身份加载失败，为防串号已暂时锁定本地字体库" : e.reason === "multi_user_load_failed" ? "多账户身份未就绪，本地字体库已暂时锁定" : "账户状态不可用，本地字体库已暂时锁定";
}
function N(e) {
  switch (e) {
    case "loaded_from_host":
      return {
        tone: "warn",
        title: "轻舟已暂停（刷新仍生效）",
        detail: "当前读取到暂停标记，轻舟已停用全部优化与字体调整，不会改动聊天和酒馆文件。"
      };
    case "save_requested_debounced":
      return {
        tone: "warn",
        title: "轻舟已在本页暂停（已请求酒馆保存）",
        detail: "本页功能已全部停止并已请求保存；无法证明已写入磁盘，刷新页面后请核对是否保留。"
      };
    case "save_rejected_page_only":
      return {
        tone: "danger",
        title: "轻舟已暂停（仅在本页生效，保存被拒）",
        detail: "本页功能已停止，但酒馆没能保存暂停标记；刷新后会恢复，如需强制暂停请在网址后加 ?qz_safe=1。"
      };
  }
}
function M(e) {
  return e.status === "known_writable" ? e.pageOnlyFallback ? "设置没能保存进酒馆，当前改动只在刷新前生效。" : null : e.status === "unknown_version_readonly" ? `发现一份更新版本的轻舟设置（版本 ${e.detectedVersion ?? "未知"}），本页只读不保存，不会覆盖原设置。` : r(e.error);
}
function B(e) {
  switch (e.stage) {
    case "submitted":
      return {
        tone: "success",
        title: e.message,
        detail: `${e.mode === "single" ? "单条" : "批量"}范围 #${e.targetRange.start}–#${e.targetRange.end}（共 ${e.targetCount} 条）。`
      };
    case "not_invoked":
      return {
        tone: "warn",
        title: "未执行隐藏（聊天无变化）",
        detail: r(e.error)
      };
    case "parse_rejected":
      return {
        tone: "danger",
        title: "酒馆没有接受这次隐藏请求",
        detail: r(e.error)
      };
    case "aborted":
      return {
        tone: "warn",
        title: "隐藏操作已中止",
        detail: r(e.error)
      };
    case "thrown":
      return {
        tone: "danger",
        title: "隐藏过程出现异常",
        detail: r(e.error)
      };
    case "outcome_unknown":
      return {
        tone: "danger",
        title: e.message,
        detail: "不确定是否成功，为安全起见已锁定隐藏操作。请先检查当前聊天后再刷新页面。"
      };
  }
}
const l = {
  conservative: "保守",
  balanced: "均衡",
  aggressive: "极速"
}, _ = {
  auto: "跟随酒馆",
  dark: "极夜深色",
  warm: "温润羊皮纸",
  "high-contrast": "高对比"
}, f = {
  history: "自动加载更早消息",
  truncation: "首次显示条数",
  stream: "生成时不抢滚动",
  cards: "旧消息卡片折叠",
  effects: "减少特效卡顿"
}, m = {
  off: "未开启",
  loading: "准备中",
  mounting: "准备中",
  active: "运行中",
  draining: "正在关闭",
  faulted: "已暂停"
}, o = {
  unsupported: "当前浏览器或环境暂不支持",
  owner_conflict: "另一个插件正在管这块，已自动让开",
  ambiguous_root: "页面结构异常，这项已暂停以免出错",
  unverified_account: "账户还没加载好，暂时锁定",
  loading_chat: "聊天加载中，等待稳定",
  stale: "聊天已切换，已重新开始",
  mount_failed: "启动这项时出错，已安全恢复",
  cleanup_failed: "这项关闭时出错，已停用",
  dependency: "需要先开启前置项",
  not_authorized: "需要你手动开启"
}, g = {
  busy: "正在加载更早消息",
  stale: "聊天或视图已变化，已跳过本轮",
  owner_conflict: "检测到其他自动加载插件，已自动让开",
  unsupported: "当前酒馆未提供安全加载入口",
  external: "你手动加载了消息，自动加载已让开",
  user: "检测到你的新滚动操作，已暂停自动加载",
  host_error: "酒馆加载消息时出错",
  exhausted: "已经加载到最早一条消息"
}, p = {
  owner_conflict: "其他插件在管显示条数，已让开",
  invalid_count: "请输入 5–1000 且为 5 的倍数的整数",
  unsupported: "当前页面未找到显示条数设置框",
  external: "显示条数被手动改过，轻舟不再干预",
  host_error: "修改酒馆显示条数时出错",
  stale: "账户或聊天已切换，原设置不再生效"
}, T = {
  unsupported: "当前环境或内容暂不满足安全条件",
  owner_conflict: "其他插件在管这块，已自动让开",
  stale: "内容已变化，本次跳过",
  busy: "当前正忙",
  restore_failed: "有卡片没能确认恢复，已保留原样并暂停这项",
  protocol_failed: "这张卡片不支持暂停，已跳过",
  media_failed: "部分媒体未能暂停，已保留原样并跳过",
  oscillation: "检测到滚动来回拉扯，已暂停保护",
  background: "页面切到后台，已暂时让开"
};
function $(e) {
  return l[e];
}
function D(e) {
  return _[e];
}
function L(e) {
  return f[e];
}
function F(e) {
  return m[e];
}
function I(e) {
  return e ? o[e] : "";
}
function U(e) {
  return e ? g[e] : "";
}
function H(e) {
  return e ? p[e] : "";
}
function q(e) {
  return e ? T[e] : "";
}
function G(e) {
  switch (e) {
    case "loaded":
      return {
        tone: "default",
        label: "已读取",
        detail: "当前账户设置已读取（修改后将向酒馆请求保存；是否落盘以刷新后核对为准）。"
      };
    case "saving":
      return {
        tone: "accent",
        label: "正在保存…",
        detail: "正在向酒馆请求保存当前账户设置…"
      };
    case "requested":
      return {
        tone: "success",
        label: "已请求保存",
        detail: "已请求酒馆保存（是否写入磁盘以酒馆实际保存为准，刷新后可核对）。"
      };
    case "page_only":
      return {
        tone: "warn",
        label: "仅本页生效",
        detail: "酒馆拒绝或未完成本次保存，刷新后会恢复；可点「重试保存」。"
      };
    case "conflict":
      return {
        tone: "danger",
        label: "检测到外部改动",
        detail: "其他位置修改了这份设置，轻舟已停止写入以免覆盖，请刷新页面核对。"
      };
    case "readonly":
      return {
        tone: "warn",
        label: "只读锁定",
        detail: "当前账户或设置版本无法确认，新增写入（头像设置、阅读持久化、试用保留）已锁定。"
      };
  }
}
const E = {
  baibai: "柏宝箱",
  cocktail: "鸡尾酒",
  cocktailPlus: "鸡尾酒+",
  hide: "隐藏助手",
  ny: "Ny 字体管理器",
  traffic: "请求透视镜"
};
function h(e) {
  return E[e];
}
const b = {
  unknown: "无法确认",
  disabled: "已禁用",
  enabled: "已启用",
  active: "正在接管"
};
function j(e) {
  return b[e];
}
const w = {
  fluidity: "长聊渲染",
  autoHistory: "自动加载更早消息",
  foldCode: "折叠长代码块",
  avatar: "角色头像按需加载",
  typography: "正文字体",
  dialogue: "对话引号字体",
  reading: "阅读排版",
  traffic: "请求记录",
  autoHide: "自动隐藏",
  sendWindow: "发送窗口裁剪",
  regexRefresh: "正则刷新",
  regexDrag: "正则拖拽",
  presetDrag: "预设拖拽",
  worldDrag: "世界书拖拽",
  worldSelect: "世界书选项",
  css: "自定义样式",
  compression: "保存压缩",
  characterPrefetch: "角色预加载",
  highlight: "代码高亮"
};
function z(e) {
  return w[e];
}
function K(e, t) {
  switch (e.reason) {
    case "off":
      return "未开启";
    case "waiting":
      return "等待聊天或角色列表模板就绪";
    case "not_yet_rendered":
      return "已接入，等待下次角色列表渲染（不会重绘已有头像）";
    case "applied":
      return `当前已处理 ${e.processedCount} 张新渲染头像（不换算为节省的请求数）`;
    case "peer_active":
      return t ? `已让给「${h(t)}」接管` : "已让给其他头像加载功能接管";
    case "unsupported":
      return "当前环境不支持原生图片按需加载";
    case "ownership_lost":
      return "角色模板已被其他功能改动，已主动让开";
    case "load_failed":
      return "观察到新头像加载失败，已自动撤回（请检查后手动关闭再开启）";
  }
}
const v = {
  fluidity: "长聊纯文字减负",
  streamGuard: "生成时不抢滚动",
  coverCards: "旧卡片视觉折叠",
  foldCode: "长代码块折叠"
};
function Y(e) {
  return v[e];
}
function V(e) {
  switch (e) {
    case "off":
      return "未开启";
    case "pending":
      return "准备中";
    case "active":
      return "生效中";
    case "peer_active":
      return "已由其他插件接管";
    case "benchmark_failed":
      return "当前版本实测未达标，暂不开放试用";
    default:
      return o[e];
  }
}
function W(e) {
  switch (e) {
    case null:
      return "";
    case "not_sampled":
      return "尚未采样";
    case "unavailable":
      return "当前环境不可读取";
    case "ambiguous":
      return "页面存在重复容器，仅部分可确认";
    case "scope_changed":
      return "聊天或账户已切换，结果已旧";
    case "missing_event":
      return "本轮尚未收到酒馆事件（不误报为 0）";
    case "partial_evidence":
      return "部分范围不可读取，仅为已确认部分";
    case "editing":
      return "样式框正在编辑（含未保存内容）";
    case "previous_scan":
      return "来自上一次存储扫描";
    case "guidance_only":
      return "仅作地址与配置引导，不代表实测网速";
  }
}
function J(e) {
  return e === "local" ? "本机地址" : e === "private_hint" ? "私网地址提示" : "其他或未知";
}
export {
  W as A,
  J as B,
  j as C,
  V as D,
  M as E,
  N as a,
  $ as b,
  Y as c,
  z as d,
  h as e,
  r as f,
  L as g,
  F as h,
  I as i,
  q as j,
  U as k,
  x as l,
  H as m,
  D as n,
  B as o,
  R as p,
  y as q,
  G as r,
  k as s,
  O as t,
  C as u,
  S as v,
  X as w,
  P as x,
  A as y,
  K as z
};
