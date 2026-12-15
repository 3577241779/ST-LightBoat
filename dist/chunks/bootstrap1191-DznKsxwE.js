import { a as C, b as S, r as i, d as T, v as H, c as N } from "./stHost-CN0gHaLB.js";
function j(c) {
  let d = !1;
  return () => {
    const r = c().extensionSettings;
    if (!i(r)) return !0;
    if ((typeof Reflect.get(globalThis, "HideHelper_interceptGeneration") == "function" || "hide" in r) && (d = !0), !d) return !1;
    const a = r.hide;
    return i(a) ? a.enabled === !1 ? !1 : a.enabled !== !0 || a.autoHideEnabled !== !1 : !0;
  };
}
async function I(c = document, d = {
  url: import.meta.url,
  read: T().getContext,
  load: (r) => import(
    /* @vite-ignore */
    r
  )
}) {
  const { url: r, read: n, load: a } = d, l = new URL(r), u = l.pathname.indexOf("/scripts/extensions/");
  if (u < 0) return { getContext: n };
  const y = new URL(l.pathname.slice(0, u + 1), l);
  async function s(e) {
    try {
      const t = await a(new URL(e, y).href);
      return i(t) ? t : void 0;
    } catch {
      return;
    }
  }
  const [h, o, b, E, w, _] = await Promise.all([
    s("scripts/user.js"),
    s("script.js"),
    s("scripts/constants.js"),
    s("scripts/slash-commands.js"),
    s("scripts/slash-commands/SlashCommandParser.js"),
    s("scripts/slash-commands/SlashCommandParserError.js")
  ]), f = b?.SWIPE_STATE, p = _?.SlashCommandParserError, x = j(n), A = C(() => H(n(), E, w), { nativeConflict: !0 });
  return {
    ...S(
      {
        users: {
          get accountsEnabled() {
            const e = h?.accountsEnabled;
            if (typeof e != "boolean") throw Error("account_unknown");
            return e;
          },
          get currentUser() {
            const e = h?.currentUser;
            return i(e) && typeof e.handle == "string" ? { handle: e.handle } : null;
          }
        },
        script: {
          isGenerating: () => {
            const e = o?.isGenerating, t = typeof e == "function" ? e() : void 0;
            if (typeof t != "boolean") throw Error("generation_unknown");
            return t;
          }
        },
        swipeNone: i(f) ? f.NONE : void 0,
        evidence: () => {
          const e = n(), t = e.characterId, g = o?.characters, m = Array.isArray(g) && t != null ? g[Number(t)] : void 0, v = e.groupId == null && N(c);
          return {
            loaded: !v && !!e.chatId && t != null && String(o?.this_chid) === String(t) && i(m) && m.chat === e.chatId && Array.isArray(e.chat) && e.chat.length > 0 && o?.chat === e.chat && !!e.eventSource && !!e.eventTypes?.CHAT_CHANGED && !!e.eventTypes.CHAT_LOADED,
            switching: v,
            editing: !!c.querySelector(
              '#chat #curEditTextarea, #chat .reasoning_edit_textarea, #chat .edit_textarea, #chat [contenteditable="true"]'
            ),
            otherWriter: x()
          };
        },
        ...typeof p == "function" ? { isParserError: (e) => e instanceof p } : {}
      },
      n
    ),
    ...A,
    currentCharacter: (e) => {
      const t = o?.characters;
      return Array.isArray(t) ? t[Number(e)] : void 0;
    },
    offline: () => o?.online_status === "no_connection"
  };
}
export {
  I as createLiveHostBindings
};
