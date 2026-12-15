const e = Object.freeze({
  displayName: "轻舟",
  extensionName: "ST-LightBoat",
  version: "0.2.0-rc",
  schemaVersion: 1,
  prefix: "st-lightboat",
  settingsKey: "st_lightboat",
  fontDbName: "st_lightboat_fonts",
  fontDbVersion: 1,
  safeModeQueryParam: "qz_safe",
  hostTruncationGuidePath: "用户设置 → 聊天/消息处理 → 要加载 # 条消息",
  hideConfirmDisclaimer: "将调用一次 ST 原生隐藏。执行期间请勿切聊或使用其他自动改写聊天的扩展。并发改楼可能使目标错位，等待保存时切聊可能改变保存目标。无法确认跨端保存。",
  storageScopeNote: "键名与估算值归属当前浏览器站点，可能由多个扩展或多个 SillyTavern 账户共享；两项估值口径不同，切勿相加。"
}), t = Object.freeze({
  /** Tab 2 页面临时 N 的默认值与合法范围 */
  defaultKeepRecentN: 25,
  minKeepRecentN: 1,
  maxKeepRecentN: 1e5,
  /** Tab 2 导航分页与检索限制 */
  navigatorPageSize: 25,
  searchMaxResults: 200,
  searchChunkSize: 100,
  messageSnippetMaxChars: 80,
  /** Tab 1 尾部固定保护楼数 */
  tailProtectedMountedCount: 4,
  /** Tab 3 字体与排版硬上下界（K6 两端共用） */
  fontSizeMinPx: 10,
  fontSizeMaxPx: 36,
  lineHeightMin: 1,
  lineHeightMax: 3,
  fontFileMaxBytes: 30 * 1024 * 1024,
  // 30 MiB
  fontAllowedExtensions: Object.freeze([".woff2", ".woff", ".ttf", ".otf"]),
  previewTextMaxChars: 200,
  defaultPreviewText: "轻舟已过万重山。这是一段用于核对正文字体、字号与行高的固定纯文本样例，仅作用于合格普通正文段落，不会干预状态栏或交互卡片。"
});
export {
  e as L,
  t as a
};
