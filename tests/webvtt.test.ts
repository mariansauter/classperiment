import assert from "node:assert/strict"
import test from "node:test"
import { findActiveCueIndex, formatTimestamp, groupCuesIntoParagraphs, parseVtt, type VttCue } from "../src/lib/webvtt"

function cue(start: number, end: number, text: string): VttCue {
    return { start, end, text }
}

test("parses a plain WebVTT file with hh:mm:ss.mmm timestamps", () => {
    const cues = parseVtt([
        "WEBVTT",
        "",
        "00:00:00.000 --> 00:00:09.469",
        "Experiment in der Vorlesung",
        "",
        "00:00:09.469 --> 00:00:30.180",
        "Aufgabe wählen",
        ""
    ].join("\n"))

    assert.deepEqual(cues, [
        cue(0, 9.469, "Experiment in der Vorlesung"),
        cue(9.469, 30.18, "Aufgabe wählen")
    ])
})

test("accepts CRLF line endings and a byte order mark", () => {
    const cues = parseVtt("\uFEFFWEBVTT\r\n\r\n00:00:01.000 --> 00:00:02.500\r\nFirst\r\n\r\n00:00:03.000 --> 00:00:04.000\r\nSecond\r\n")

    assert.deepEqual(cues, [cue(1, 2.5, "First"), cue(3, 4, "Second")])
})

test("skips cue identifiers, numeric or named", () => {
    const cues = parseVtt([
        "WEBVTT",
        "",
        "1",
        "00:00:00.450 --> 00:00:03.567",
        "Numbered like the SRT source",
        "",
        "intro-chapter",
        "00:00:03.567 --> 00:00:06.275",
        "Named identifier"
    ].join("\n"))

    assert.deepEqual(cues.map((entry) => entry.text), ["Numbered like the SRT source", "Named identifier"])
    assert.equal(cues[1].start, 3.567)
})

test("ignores cue settings after the end timestamp", () => {
    const cues = parseVtt("WEBVTT\n\n00:00:05.000 --> 00:00:07.250 line:90% position:50% align:center\nWith settings\n")

    assert.deepEqual(cues, [cue(5, 7.25, "With settings")])
})

test("skips NOTE, STYLE and REGION blocks and header metadata", () => {
    const cues = parseVtt([
        "WEBVTT - lecturer tutorial",
        "Kind: captions",
        "Language: en",
        "",
        "NOTE converted from SRT",
        "second line of the comment",
        "",
        "STYLE",
        "::cue { color: white }",
        "",
        "NOTE",
        "00:00:50.000 is where the old take started",
        "",
        "00:00:01.000 --> 00:00:02.000",
        "Only cue"
    ].join("\n"))

    assert.deepEqual(cues, [cue(1, 2, "Only cue")])
})

test("skips cues with a malformed timing line and keeps the rest", () => {
    const cues = parseVtt([
        "WEBVTT",
        "",
        "00:00:0x.000 --> 00:00:02.000",
        "Letter in the timestamp",
        "",
        "00:00:03.000 -> 00:00:04.000",
        "Arrow too short",
        "",
        "00:75:00.000 --> 00:76:00.000",
        "Minutes out of range",
        "",
        "00:00:09.000 --> 00:00:08.000",
        "Ends before it starts",
        "",
        "00:00:10.000 -->",
        "No end timestamp",
        "",
        "00:00:12.000 --> 00:00:13.000",
        "Survivor"
    ].join("\n"))

    assert.deepEqual(cues, [cue(12, 13, "Survivor")])
})

test("accepts mm:ss.mmm timestamps and hours beyond two digits", () => {
    const cues = parseVtt("WEBVTT\n\n01:05.265 --> 01:25.016\nShort form\n\n100:00:00.000 --> 100:00:01.000\nLong form\n")

    assert.deepEqual(cues, [cue(65.265, 85.016, "Short form"), cue(360000, 360001, "Long form")])
})

test("accepts SRT-style comma timestamps without a WEBVTT header", () => {
    const cues = parseVtt("1\n00:00:01,200 --> 00:00:03,000\nFrom the SRT source\n\n2\n00:00:03,000 --> 00:00:04,750\nSecond cue\n")

    assert.deepEqual(cues, [cue(1.2, 3, "From the SRT source"), cue(3, 4.75, "Second cue")])
})

test("joins multi-line cue text with a space", () => {
    const cues = parseVtt("WEBVTT\n\n00:00:01.000 --> 00:00:04.000\nFirst line  \n  second line\nthird line\n")

    assert.deepEqual(cues, [cue(1, 4, "First line second line third line")])
})

test("strips tags and decodes the WebVTT entities", () => {
    const cues = parseVtt([
        "WEBVTT",
        "",
        "00:00:01.000 --> 00:00:02.000",
        "<v Anna>Hello <i>there</i></v>",
        "",
        "00:00:02.000 --> 00:00:03.000",
        "<c.highlight>Tips</c> &amp; tricks<00:00:02.500> &lt;now&gt;",
        "",
        "00:00:03.000 --> 00:00:04.000",
        "Tipps & Schluss: a < b"
    ].join("\n"))

    assert.deepEqual(cues.map((entry) => entry.text), [
        "Hello there",
        "Tips & tricks <now>",
        "Tipps & Schluss: a < b"
    ])
})

test("keeps comparison signs and decodes numeric and quote entities", () => {
    const cues = parseVtt([
        "WEBVTT",
        "",
        "00:00:01.000 --> 00:00:02.000",
        "Werte <5 und >3 zaehlen",
        "",
        "00:00:02.000 --> 00:00:03.000",
        "p<0.05 und d>0.5",
        "",
        "00:00:03.000 --> 00:00:04.000",
        "Don&#39;t &quot;stop&quot; &#x2013; &apos;go&apos; &#xD800; &#0;"
    ].join("\n"))

    assert.deepEqual(cues.map((entry) => entry.text), [
        "Werte <5 und >3 zaehlen",
        "p<0.05 und d>0.5",
        "Don't \"stop\" \u2013 'go' &#xD800; &#0;"
    ])
})

test("a NOTE block directly followed by a timing line does not swallow the cue", () => {
    const cues = parseVtt([
        "WEBVTT",
        "",
        "NOTE produced by export_web.py",
        "00:00:01.000 --> 00:00:02.000",
        "First",
        "",
        "STYLE",
        "::cue { color: white }",
        "",
        "STYLEGUIDE is ordinary text here",
        "00:00:03.000 --> 00:00:04.000",
        "Second"
    ].join("\n"))

    assert.deepEqual(cues, [cue(1, 2, "First"), cue(3, 4, "Second")])
})

test("returns cues sorted by start time", () => {
    const cues = parseVtt([
        "WEBVTT",
        "",
        "00:00:20.000 --> 00:00:30.000",
        "Third",
        "",
        "00:00:00.000 --> 00:00:10.000",
        "First",
        "",
        "00:00:10.000 --> 00:00:20.000",
        "Second"
    ].join("\n"))

    assert.deepEqual(cues.map((entry) => entry.text), ["First", "Second", "Third"])
})

test("keeps cues apart when the blank line between them is missing", () => {
    const cues = parseVtt("WEBVTT\n00:00:01.000 --> 00:00:02.000\nOne\n00:00:02.000 --> 00:00:03.000\nTwo\n")

    assert.deepEqual(cues, [cue(1, 2, "One"), cue(2, 3, "Two")])
})

test("never throws and returns no cues for input that is not WebVTT", () => {
    assert.deepEqual(parseVtt(""), [])
    assert.deepEqual(parseVtt("WEBVTT"), [])
    assert.deepEqual(parseVtt("\n\n\n"), [])
    // a missing file answered with an HTML error page
    assert.deepEqual(parseVtt("<!DOCTYPE html>\n<html>\n<!-- not found -->\n<body>404</body>\n</html>"), [])
    // a cue without text carries nothing to show
    assert.deepEqual(parseVtt("WEBVTT\n\n00:00:01.000 --> 00:00:02.000\n\n"), [])
    assert.deepEqual(parseVtt(undefined as unknown as string), [])
})

test("formatTimestamp prints a player clock", () => {
    assert.equal(formatTimestamp(0), "0:00")
    assert.equal(formatTimestamp(42), "0:42")
    assert.equal(formatTimestamp(42.9), "0:42")
    assert.equal(formatTimestamp(185), "3:05")
    assert.equal(formatTimestamp(3723), "1:02:03")
    assert.equal(formatTimestamp(36000), "10:00:00")
    assert.equal(formatTimestamp(-5), "0:00")
    assert.equal(formatTimestamp(Number.NaN), "0:00")
})

test("findActiveCueIndex marks the chapter that has started last", () => {
    const chapters = [cue(0, 9.469, "A"), cue(9.469, 30.18, "B"), cue(40, 50, "C")]

    assert.equal(findActiveCueIndex(chapters, 0), 0)
    assert.equal(findActiveCueIndex(chapters, 9.4), 0)
    // a seek to the chapter start may land a few milliseconds early
    assert.equal(findActiveCueIndex(chapters, 9.4689), 1)
    assert.equal(findActiveCueIndex(chapters, 9.469), 1)
    // the gap between B and C keeps B marked
    assert.equal(findActiveCueIndex(chapters, 35), 1)
    assert.equal(findActiveCueIndex(chapters, 400), 2)
    assert.equal(findActiveCueIndex([cue(5, 10, "Late start")], 1), -1)
    assert.equal(findActiveCueIndex([], 10), -1)
    assert.equal(findActiveCueIndex(chapters, Number.NaN), -1)
})

test("groupCuesIntoParagraphs breaks at pauses longer than 1.5 s", () => {
    const paragraphs = groupCuesIntoParagraphs([
        cue(0, 2, "Students usually get an experiment explained."),
        cue(2, 4, "Taking part is different."),
        // 1.5 s exactly is not a pause yet
        cue(5.5, 7, "Still the same thought."),
        cue(9, 11, "A new thought after the pause.")
    ])

    assert.deepEqual(paragraphs, [
        "Students usually get an experiment explained. Taking part is different. Still the same thought.",
        "A new thought after the pause."
    ])
})

test("groupCuesIntoParagraphs breaks after about six cues, at a sentence end", () => {
    const texts = [
        "One.", "Two.", "Three.", "Four.", "Five.",
        // the sixth cue ends mid-sentence, so the paragraph runs one cue longer
        "Six begins,", "and ends here.",
        "Eight.", "Nine."
    ]
    const paragraphs = groupCuesIntoParagraphs(texts.map((text, index) => cue(index, index + 1, text)))

    assert.deepEqual(paragraphs, [
        "One. Two. Three. Four. Five. Six begins, and ends here.",
        "Eight. Nine."
    ])
})

test("groupCuesIntoParagraphs caps a run without sentence ends", () => {
    const cues = Array.from({ length: 20 }, (_, index) => cue(index, index + 1, `part ${index + 1},`))
    const paragraphs = groupCuesIntoParagraphs(cues)

    assert.deepEqual(paragraphs.map((paragraph) => paragraph.split(", ").length), [9, 9, 2])
    assert.deepEqual(groupCuesIntoParagraphs([]), [])
})
