import assert from "node:assert/strict"
import test from "node:test"

import { isTraditionalChineseTag, localeInfo, matchKnownLocale, suggestedLocale, type AppLocale } from "../src/lib/locale"
import { matchLocale, resolveServerLocale } from "../src/lib/server/resolveLocale"
import { stroopWords } from "../src/lib/tasks/codeCopyWords"
import { materialLangTag } from "../src/lib/tasks/material/resolve"
import { materialLocaleFor } from "../src/lib/tasks/material/sessionLanguage"

// The app has Chinese in simplified characters only (zh-CN, a preview row).
// Readers of traditional characters get the next language of their list,
// never the simplified pages.

const WITH_CHINESE: AppLocale[] = ["en", "de", "zh-CN"]
const SIMPLIFIED = ["zh", "zh-CN", "zh-cn", "zh-Hans", "zh-Hans-CN", "zh-SG", "zh-Hans-HK", "zh-MY"]
const TRADITIONAL = ["zh-TW", "zh-HK", "zh-MO", "zh-Hant", "zh-Hant-TW", "ZH-hant-hk"]

test("Chinese tags: simplified ones reach zh-CN, traditional ones nothing", () => {
    for (const tag of SIMPLIFIED) {
        assert.equal(isTraditionalChineseTag(tag), false, tag)
        assert.equal(matchKnownLocale(tag), "zh-CN", tag)
        assert.equal(matchLocale(tag, WITH_CHINESE), "zh-CN", tag)
    }
    for (const tag of TRADITIONAL) {
        assert.equal(isTraditionalChineseTag(tag), true, tag)
        assert.equal(matchKnownLocale(tag), null, tag)
        assert.equal(localeInfo(tag).code, "en", tag)
        assert.equal(matchLocale(tag, WITH_CHINESE), null, tag)
    }
    for (const tag of ["en", "de-AT", "tw", "ja", ""]) assert.equal(isTraditionalChineseTag(tag), false, tag)
})

test("Chinese tags: the browser's list and the suggestion line", () => {
    assert.equal(resolveServerLocale({ acceptLanguage: "zh-CN,zh;q=0.9,en;q=0.8" }, WITH_CHINESE), "zh-CN")
    // a browser in Taiwan or Hong Kong sends the bare zh after its own tag
    assert.equal(resolveServerLocale({ acceptLanguage: "zh-TW,zh;q=0.9,en-US;q=0.8,en;q=0.7" }, WITH_CHINESE), "en")
    assert.equal(resolveServerLocale({ acceptLanguage: "zh-HK,zh;q=0.9,de;q=0.8" }, WITH_CHINESE), "de")
    // unless it names the simplified pages itself
    assert.equal(resolveServerLocale({ acceptLanguage: "zh-TW,zh;q=0.9,zh-CN;q=0.8" }, WITH_CHINESE), "zh-CN")
    assert.equal(resolveServerLocale({ acceptLanguage: "zh" }, WITH_CHINESE), "zh-CN")
    assert.equal(resolveServerLocale({ acceptLanguage: "zh-CN,zh;q=0.9" }, ["en", "de"]), "en", "a build without the preview row")
    assert.equal(suggestedLocale("en", ["zh-Hans-CN"], WITH_CHINESE), "zh-CN")
    assert.equal(suggestedLocale("en", ["zh-HK"], WITH_CHINESE), null)
    assert.equal(suggestedLocale("de", ["zh-TW", "zh", "en-US"], WITH_CHINESE), "en")
    assert.equal(suggestedLocale("en", ["zh-CN"], ["en", "de"]), null)
})

test("the Chinese material (zh) is reached through the routed tag zh-CN, on every page", () => {
    assert.equal(materialLangTag("zh"), "zh-CN")
    for (const page of ["en", "de", "ja", "zh-CN"]) assert.equal(materialLocaleFor("stroop_short", page, "zh"), "zh-CN", page)
    assert.deepEqual(stroopWords(materialLocaleFor("stroop_short", "de", "zh")), stroopWords("zh-CN"))
    assert.notDeepEqual(stroopWords("zh-CN"), stroopWords("en"))
})
