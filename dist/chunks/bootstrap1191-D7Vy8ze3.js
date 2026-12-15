import { u as C, c as S } from "./roots-sY3G9w5n.js";
import { b as N, d as T, v as H, a as P } from "./stHost-8mBbKUjq.js";
import { a as j, r as i } from "./results-Dtife7gz.js";
function I(c) {
  let u = !1;
  return () => {
    const n = c().extensionSettings;
    if (!i(n)) return !0;
    if ((typeof Reflect.get(globalThis, "HideHelper_interceptGeneration") == "function" || "hide" in n) && (u = !0), !u) return !1;
    const a = n.hide;
    return i(a) ? a.enabled === !1 ? !1 : a.enabled !== !0 || a.autoHideEnabled !== !1 : !0;
  };
}
async function W(c = document, u = {
  url: import.meta.url,
  read: T().getContext,
  load: (n) => import(
    /* @vite-ignore */
    n
  )
}) {
  const { url: n, read: s, load: a } = u, l = new URL(n), d = l.pathname.indexOf("/scripts/extensions/");
  if (d < 0) return { getContext: s };
  const v = new URL(l.pathname.slice(0, d + 1), l);
  async function o(e) {
    try {
      const t = await a(new URL(e, v).href);
      return i(t) ? t : void 0;
    } catch {
      return;
    }
  }
  const [h, r, E, b, w, _] = await Promise.all([
    o("scripts/user.js"),
    o("script.js"),
    o("scripts/constants.js"),
    o("scripts/slash-commands.js"),
    o("scripts/slash-commands/SlashCommandParser.js"),
    o("scripts/slash-commands/SlashCommandParserError.js")
  ]), f = E?.SWIPE_STATE, p = _?.SlashCommandParserError, x = I(s), A = j(() => H(s(), b, w), { nativeConflict: !0 });
  return {
    ...N(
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
            const e = r?.isGenerating, t = typeof e == "function" ? e() : void 0;
            if (typeof t != "boolean") throw Error("generation_unknown");
            return t;
          }
        },
        swipeNone: i(f) ? f.NONE : void 0,
        evidence: () => {
          const e = s(), t = e.characterId, m = r?.characters, g = Array.isArray(m) && t != null ? m[Number(t)] : void 0, y = e.groupId == null && P(c);
          return {
            loaded: !y && !!e.chatId && t != null && String(r?.this_chid) === String(t) && i(g) && g.chat === e.chatId && Array.isArray(e.chat) && e.chat.length > 0 && r?.chat === e.chat && !!e.eventSource && !!e.eventTypes?.CHAT_CHANGED && !!e.eventTypes.CHAT_LOADED,
            switching: y,
            editing: !!S(c)?.querySelector(
              '#curEditTextarea,.reasoning_edit_textarea,.edit_textarea,[contenteditable="true"]'
            ),
            otherWriter: x()
          };
        },
        ...typeof p == "function" ? { isParserError: (e) => e instanceof p } : {}
      },
      s
    ),
    ...A,
    chatElement: () => r?.chatElement,
    processor: () => r?.streamingProcessor,
    ...typeof r?.showMoreMessages == "function" ? {
      async more(e) {
        const t = r.showMoreMessages;
        if (typeof t != "function" || !C(c, r.chatElement) || !Number.isSafeInteger(e) || e < 1 || e > 1e3)
          throw Error("unsupported");
        await t(e);
      }
    } : {},
    currentCharacter: (e) => {
      const t = r?.characters;
      return Array.isArray(t) ? t[Number(e)] : void 0;
    },
    offline: () => r?.online_status === "no_connection"
  };
}
export {
  W as createLiveHostBindings
};
