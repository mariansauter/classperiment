import type { AppLocale } from "../../../lib/locale/registry"
import type { NewsOverlay } from "./types"
import { overlay as fr } from "./fr"
import { overlay as es } from "./es"
import { overlay as it } from "./it"
import { overlay as ptBr } from "./pt-BR"
import { overlay as el } from "./el"
import { overlay as zhCn } from "./zh-CN"
import { overlay as ja } from "./ja"
import { overlay as pl } from "./pl"
import { overlay as tr } from "./tr"
import { overlay as ar } from "./ar"
import { overlay as fa } from "./fa"
import { overlay as he } from "./he"
import { overlay as hu } from "./hu"

export type { NewsEntryOverlay, NewsFeedTextOverlay, NewsOverlay } from "./types"

// The news overlays per language, merged into the entries when
// src/lib/news.ts loads. None yet: en and de are inline. A further language:
// `import { overlay as fr } from "./fr"` and `fr` here.
export const NEWS_OVERLAYS: Partial<Record<AppLocale, NewsOverlay>> = { fr, es, it, "pt-BR": ptBr, el, "zh-CN": zhCn, ja, pl, tr, ar, fa, he, hu }
