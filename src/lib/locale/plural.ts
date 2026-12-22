import { intlTag } from "./format"

// The task runtime copy has no placeholders: a count and the word after it
// are separate text nodes ("3" + " weeks"), and the English text decides
// which key the page's language translates. Code that picks between a
// singular and a plural English word therefore asks this function instead
// of writing `count === 1`: the page language's plural rules say whether the
// count takes the singular form. For English and German that is exactly
// count 1 (so both keep their texts); French also takes the singular for 0
// and for every count below 2 ("1,5 semaine"), Spanish only for 1.
//
// Only the "one" form counts as singular; every other form of a language
// (few, many, ...) takes the plural word, and so does a missing count.

const rulesByTag = new Map<string, Intl.PluralRules>()

function rulesFor(locale: unknown): Intl.PluralRules {
    const tag = intlTag(locale)
    let rules = rulesByTag.get(tag)
    if (!rules) {
        rules = new Intl.PluralRules(tag)
        rulesByTag.set(tag, rules)
    }
    return rules
}

export function takesSingular(count: number | null | undefined, locale: unknown): boolean {
    if (typeof count !== "number" || !Number.isFinite(count)) return false
    return rulesFor(locale).select(count) === "one"
}
