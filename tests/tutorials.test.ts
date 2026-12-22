import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"
import {
    TUTORIALS,
    TUTORIAL_SLUGS,
    formatTutorialDuration,
    nextTutorial,
    tutorialHref,
    tutorialMediaUrl,
    tutorialVideoId
} from "../src/lib/tutorials"
import { ALL_LOCALES, loadMerged } from "./helpers/messages"

// The /tutorials page renders TUTORIALS (src/lib/tutorials.ts) with texts from
// messages/*.json (pages.tutorials.videos.<slug>), and the app links to its
// sections by slug. These checks keep the three in step.

function readMessages(locale: "de" | "en") {
    const file = path.join(process.cwd(), "messages", `${locale}.json`)
    return JSON.parse(fs.readFileSync(file, "utf8"))
}

test("tutorials: one entry per slug, numbered 1..n in page order", () => {
    assert.deepEqual(TUTORIALS.map((entry) => entry.slug), [...TUTORIAL_SLUGS])
    assert.deepEqual(TUTORIALS.map((entry) => entry.number), TUTORIALS.map((_, index) => index + 1))
})

test("tutorials: slugs are usable as anchors and file names", () => {
    for (const slug of TUTORIAL_SLUGS) {
        assert.match(slug, /^[a-z]+(?:-[a-z]+)*$/, slug)
    }
})

test("tutorials: instructor videos come first, the student clip last", () => {
    const audiences = TUTORIALS.map((entry) => entry.audience)
    const firstStudent = audiences.indexOf("students")
    assert.ok(firstStudent > 0)
    assert.ok(audiences.slice(firstStudent).every((audience) => audience === "students"))
})

test("tutorials: a published video has a length in both languages", () => {
    for (const entry of TUTORIALS.filter((item) => item.published)) {
        assert.ok(entry.durationSeconds, entry.slug)
        assert.ok(entry.durationSeconds.de > 0 && entry.durationSeconds.en > 0, entry.slug)
    }
})

test("tutorials: every video has title, question and summary in both languages", () => {
    for (const locale of ALL_LOCALES) {
        const videos = loadMerged(locale).pages.tutorials.videos
        assert.deepEqual(Object.keys(videos).sort(), [...TUTORIAL_SLUGS].sort(), locale)
        for (const slug of TUTORIAL_SLUGS) {
            for (const field of ["title", "question", "summary"]) {
                const value = videos[slug]?.[field]
                assert.equal(typeof value, "string", `${locale} ${slug}.${field}`)
                assert.ok(value.trim().length > 0, `${locale} ${slug}.${field}`)
            }
        }
    }
})

test("tutorials: video 1 keeps the file names and analytics name it has on /teach", () => {
    assert.equal(tutorialMediaUrl("ablauf", "de", "mp4"), "/media/classperiment-tutorial-de.mp4")
    assert.equal(tutorialMediaUrl("ablauf", "en", "chapters.vtt"), "/media/classperiment-tutorial-en.chapters.vtt")
    assert.equal(tutorialVideoId("ablauf"), "tutorial")
    assert.equal(tutorialMediaUrl("generalprobe", "de", "jpg"), "/media/classperiment-tutorial-generalprobe-de.jpg")
    assert.equal(tutorialVideoId("generalprobe"), "tutorial-generalprobe")
})

test("tutorials: the next link stays within the same audience", () => {
    assert.equal(nextTutorial("ablauf")?.slug, "aufgabe")
    assert.equal(nextTutorial("datenschutz"), null)
    assert.equal(nextTutorial("studierenden-clip"), null)
})

test("tutorials: links and durations", () => {
    assert.equal(tutorialHref("de"), "/de/tutorials")
    assert.equal(tutorialHref("en", "beamer"), "/en/tutorials#beamer")
    assert.equal(formatTutorialDuration(248), "4:08")
    assert.equal(formatTutorialDuration(51), "0:51")
    assert.equal(formatTutorialDuration(59.6), "1:00")
})
