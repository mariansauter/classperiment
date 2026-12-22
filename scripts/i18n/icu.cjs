// A small parser for the ICU messages in messages/*.json (v0.22.0), enough to
// compare translations: argument names, plural/select branches, `#`, rich-text
// tags (<link>…</link>) and apostrophe quoting as intl-messageformat reads it.
// No dependency on purpose. parseIcu(text) never throws; it returns
//   { ok, error, args: [names], types: { name: type }, tags: [names], selectors: [{ arg, type, keys }] }
// (type: "string" for {name}, else the ICU type: number, date, time, plural, select, ...)
// Used by tests/messagesPlaceholders.test.ts and scripts/i18n/import.cjs.

const SELECTOR_TYPES = new Set(["plural", "select", "selectordinal"])

function parseIcu(text) {
    const result = { ok: true, error: null, args: new Set(), types: {}, tags: new Set(), selectors: [] }
    let index = 0

    const fail = (message) => {
        if (result.ok) {
            result.ok = false
            result.error = `${message} at ${index}`
        }
    }
    const skipSpace = () => {
        while (index < text.length && /\s/.test(text[index])) index++
    }
    const readName = () => {
        skipSpace()
        const match = /^[^\s{},#<>]+/.exec(text.slice(index))
        if (!match) return ""
        index += match[0].length
        return match[0]
    }

    // a run of message text up to `}` (inside a branch) or the end
    function parseMessage(inPlural, depth) {
        while (index < text.length && result.ok) {
            const char = text[index]
            if (char === "'") {
                const next = text[index + 1]
                if (next === "'") index += 2
                else if (next === "{" || next === "}" || (inPlural && next === "#") || next === "<") {
                    const close = text.indexOf("'", index + 1)
                    index = close === -1 ? text.length : close + 1
                } else index++
            } else if (char === "{") {
                index++
                parseArgument(depth)
            } else if (char === "}") {
                if (depth === 0) return fail("unmatched }")
                return
            } else if (char === "<") {
                const tag = /^<(\/?)([A-Za-z][\w-]*)\s*(\/?)>/.exec(text.slice(index))
                if (tag) {
                    if (!tag[1]) result.tags.add(tag[2])
                    index += tag[0].length
                } else index++
            } else index++
        }
        if (depth > 0 && result.ok) fail("unclosed {")
    }

    function parseArgument(depth) {
        const name = readName()
        if (!name) return fail("argument without a name")
        result.args.add(name)
        skipSpace()
        if (text[index] === "}") {
            index++
            result.types[name] = result.types[name] || "string"
            return
        }
        if (text[index] !== ",") return fail(`unexpected ${JSON.stringify(text[index] ?? "end")} in {${name}}`)
        index++
        const type = readName()
        result.types[name] = type
        skipSpace()
        if (!SELECTOR_TYPES.has(type)) {
            // {name, number}, {name, number, ::style}, {name, date, short}
            if (text[index] === ",") {
                const close = text.indexOf("}", index)
                if (close === -1) return fail("unclosed {")
                index = close
            }
            if (text[index] !== "}") return fail(`unclosed {${name}, ${type}}`)
            index++
            return
        }
        if (text[index] !== ",") return fail(`{${name}, ${type}} without branches`)
        index++
        const keys = []
        for (;;) {
            skipSpace()
            if (text[index] === "}") {
                index++
                break
            }
            if (index >= text.length) return fail("unclosed selector")
            const key = readName()
            if (!key) return fail(`branch without a key in {${name}, ${type}}`)
            if (key.startsWith("offset:")) continue
            skipSpace()
            if (text[index] !== "{") return fail(`branch ${key} of {${name}} without a message`)
            index++
            keys.push(key)
            parseMessage(type !== "select", depth + 1)
            if (!result.ok) return
            index++
        }
        result.selectors.push({ arg: name, type, keys })
    }

    parseMessage(false, 0)
    return { ok: result.ok, error: result.error, args: [...result.args].sort(), types: result.types, tags: [...result.tags].sort(), selectors: result.selectors }
}

// argument names and tags of a message, as one sorted list ("<link>" for a tag)
function placeholderSignature(text) {
    const parsed = parseIcu(text)
    return [...parsed.args, ...parsed.tags.map((tag) => `<${tag}>`)].sort()
}

// every selector has an `other` branch
function missingOther(text) {
    return parseIcu(text).selectors.filter((selector) => !selector.keys.includes("other")).map((selector) => selector.arg)
}

module.exports = { parseIcu, placeholderSignature, missingOther }
