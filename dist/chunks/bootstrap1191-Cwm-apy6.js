import { u as S, c as N } from "./roots-C2mPVAqH.js";
import { b as T, d as D, v as H, a as I } from "./stHost-uLujGXz4.js";
import { a as w, r as i } from "./results-Dtife7gz.js";
function L(c) {
  let l = !1;
  return () => {
    const o = c().extensionSettings;
    if (!i(o)) return !0;
    const n = Object.getOwnPropertyDescriptor(globalThis, "HideHelper_interceptGeneration");
    if ((!!n && (!("value" in n) || typeof n.value == "function") || "hide" in o) && (l = !0), !l) return !1;
    const a = Object.getOwnPropertyDescriptor(o, "hide")?.value;
    if (!i(a)) return !0;
    const u = Object.getOwnPropertyDescriptor(a, "enabled")?.value;
    return u === !1 ? !1 : u !== !0 || Object.getOwnPropertyDescriptor(a, "autoHideEnabled")?.value !== !1;
  };
}
async function W(c = document, l = {
  url: import.meta.url,
  read: D().getContext,
  load: (o) => import(
    /* @vite-ignore */
    o
  )
}) {
  const { url: o, read: n, load: d } = l, a = new URL(o), u = a.pathname.indexOf("/scripts/extensions/");
  if (u < 0) return { getContext: n };
  const x = new URL(a.pathname.slice(0, u + 1), a);
  async function s(e) {
    try {
      const t = await d(new URL(e, x).href);
      return i(t) ? t : void 0;
    } catch {
      return;
    }
  }
  const [f, r, E, j, _, A, p] = await Promise.all([
    s("scripts/user.js"),
    s("script.js"),
    s("scripts/constants.js"),
    s("scripts/slash-commands.js"),
    s("scripts/slash-commands/SlashCommandParser.js"),
    s("scripts/slash-commands/SlashCommandParserError.js"),
    s("scripts/extensions.js")
  ]), h = () => w(() => {
    const e = p?.findExtension, t = typeof e == "function" ? e("regex") : null;
    return i(t) && t.name === "regex" && t.enabled === !0;
  }, !1), C = h() ? await s("scripts/extensions/regex/engine.js") : void 0, g = E?.SWIPE_STATE, m = A?.SlashCommandParserError, O = L(n), P = w(() => H(n(), j, _), { nativeConflict: !0 });
  return {
    ...T(
      {
        users: {
          get accountsEnabled() {
            const e = f?.accountsEnabled;
            if (typeof e != "boolean") throw Error("account_unknown");
            return e;
          },
          get currentUser() {
            const e = f?.currentUser;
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
        swipeNone: i(g) ? g.NONE : void 0,
        evidence: () => {
          const e = n(), t = e.characterId, v = r?.characters, y = Array.isArray(v) && t != null ? v[Number(t)] : void 0, b = e.groupId == null && I(c);
          return {
            loaded: !b && !!e.chatId && t != null && String(r?.this_chid) === String(t) && i(y) && y.chat === e.chatId && Array.isArray(e.chat) && e.chat.length > 0 && r?.chat === e.chat && !!e.eventSource && !!e.eventTypes?.CHAT_CHANGED && !!e.eventTypes.CHAT_LOADED,
            switching: b,
            editing: !!N(c)?.querySelector(
              '#curEditTextarea,.reasoning_edit_textarea,.edit_textarea,[contenteditable="true"]'
            ),
            otherWriter: O()
          };
        },
        ...typeof m == "function" ? { isParserError: (e) => e instanceof m } : {}
      },
      n
    ),
    ...P,
    extensions: p,
    overviewRegex: () => h() ? C : void 0,
    chatElement: () => r?.chatElement,
    processor: () => r?.streamingProcessor,
    ...typeof r?.showMoreMessages == "function" ? {
      async more(e) {
        const t = r.showMoreMessages;
        if (typeof t != "function" || !S(c, r.chatElement) || !Number.isSafeInteger(e) || e < 1 || e > 1e3)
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
