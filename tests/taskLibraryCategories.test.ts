import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"
import { listLocalizedTaskCatalogGroups } from "../src/lib/tasks/catalog"
import { TASK_LIBRARY_CATEGORIES, taskLibraryInfo } from "../src/lib/tasks/taskLibrary"
import { BASE_LOCALES } from "./helpers/messages"

// v0.18.0: the library categories, their texts in both catalogs, their short
// labels (the filter pills) and their colours on the instructor page. The
// category emotion_attention (owner decision of 2026-10-21) is the eighth; it
// stays out of the library and /try until a task picks it.

type Messages = Record<string, unknown>

function readMessages(locale: "en" | "de"): Messages {
    return JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "messages", `${locale}.json`), "utf8").replace(/^﻿/, ""))
}

function lookup(messages: Messages, key: string): unknown {
    return key.split(".").reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined), messages)
}

function translatorFor(messages: Messages) {
    return (key: string) => {
        const value = lookup(messages, key)
        if (typeof value !== "string") {
            throw new Error(`missing message ${key}`)
        }
        return value
    }
}

const LOCALES = BASE_LOCALES

test("library categories: the eight ids in their fixed order, emotion_attention last", () => {
    assert.deepEqual(TASK_LIBRARY_CATEGORIES.map((category) => category.id), [
        "attention_selection",
        "conflict_control",
        "working_memory",
        "learning_exec",
        "perception_spatial",
        "judgement_decision",
        "social_affective",
        "emotion_attention"
    ])
    for (const category of TASK_LIBRARY_CATEGORIES) {
        assert.equal(category.labelKey, `tasks.categories.${category.id}.label`)
        assert.equal(category.descriptionKey, `tasks.categories.${category.id}.description`)
    }
})

test("library categories: every label and description has a text in both catalogs", () => {
    for (const locale of LOCALES) {
        const messages = readMessages(locale)
        for (const category of TASK_LIBRARY_CATEGORIES) {
            for (const key of [category.labelKey, category.descriptionKey]) {
                const value = lookup(messages, key)
                assert.equal(typeof value, "string", `${locale}: ${key}`)
                assert.ok((value as string).trim().length > 0, `${locale}: ${key} is empty`)
            }
        }
    }
    // the English catalog carries the source texts (the generator writes them)
    const en = readMessages("en")
    for (const category of TASK_LIBRARY_CATEGORIES) {
        assert.equal(lookup(en, category.labelKey), category.label, category.id)
        assert.equal(lookup(en, category.descriptionKey), category.description, category.id)
    }
})

test("library categories: emotion_attention has the owner's name in both languages", () => {
    const en = readMessages("en")
    const de = readMessages("de")
    assert.equal(lookup(en, "tasks.categories.emotion_attention.label"), "Emotion and attention")
    assert.equal(lookup(de, "tasks.categories.emotion_attention.label"), "Emotion und Aufmerksamkeit")
    assert.equal(
        lookup(en, "tasks.categories.emotion_attention.description"),
        "Tasks on how emotional content in words and faces relates to attention, search, memory and responses."
    )
    assert.equal(
        lookup(de, "tasks.categories.emotion_attention.description"),
        "Aufgaben dazu, wie emotionale Inhalte von Wörtern und Gesichtern mit Aufmerksamkeit, Suche, Gedächtnis und Reaktionen zusammenhängen."
    )
    assert.equal(lookup(en, "pages.instructor.library.categoryShort.emotion_attention"), "Emotion")
    assert.equal(lookup(de, "pages.instructor.library.categoryShort.emotion_attention"), "Emotion")
})

test("library categories: every category has a short label (filter pill) in both catalogs", () => {
    const ids = TASK_LIBRARY_CATEGORIES.map((category) => category.id)
    for (const locale of LOCALES) {
        const short = lookup(readMessages(locale), "pages.instructor.library.categoryShort") as Record<string, unknown>
        assert.ok(short && typeof short === "object", `${locale}: categoryShort`)
        for (const id of ids) {
            assert.equal(typeof short[id], "string", `${locale}: categoryShort.${id}`)
            assert.ok((short[id] as string).trim().length > 0, `${locale}: categoryShort.${id} is empty`)
        }
        assert.deepEqual(Object.keys(short).sort(), [...ids].sort(), `${locale}: no short label without a category`)
    }
})

test("library categories: the instructor page gives every category its own colour", () => {
    const source = fs.readFileSync(path.resolve(process.cwd(), "src/app/_screens/instructor-page.tsx"), "utf8").replace(/\r\n/g, "\n")
    const block = source.match(/const CATEGORY_STYLES[^=]*= \{\n([\s\S]*?)\n\}/)
    assert.ok(block, "CATEGORY_STYLES not found")
    const entries = new Map<string, string>()
    for (const match of block[1].matchAll(/^ {4}(\w+): \{ tile: "bg-([a-z]+)-600", dot: "bg-([a-z]+)-500" \},?$/gm)) {
        assert.equal(match[2], match[3], `${match[1]}: tile and dot of one colour`)
        entries.set(match[1], match[2])
    }
    for (const category of TASK_LIBRARY_CATEGORIES) {
        assert.ok(entries.has(category.id), `CATEGORY_STYLES has no entry for ${category.id}`)
    }
    const colours = TASK_LIBRARY_CATEGORIES.map((category) => entries.get(category.id))
    assert.equal(new Set(colours).size, colours.length, `colours repeat: ${colours.join(", ")}`)
    assert.equal(entries.get("emotion_attention"), "indigo")
})

test("library categories: every task belongs to a listed category", () => {
    const ids = new Set<string>(TASK_LIBRARY_CATEGORIES.map((category) => category.id))
    for (const [taskName, info] of Object.entries(taskLibraryInfo)) {
        assert.ok(ids.has(info.categoryId), `${taskName}: ${info.categoryId}`)
    }
})

test("library categories: the catalog lists no group without tasks, and every used category once", () => {
    const used = new Set(Object.values(taskLibraryInfo).map((info) => info.categoryId))
    for (const locale of LOCALES) {
        const groups = listLocalizedTaskCatalogGroups(translatorFor(readMessages(locale)))
        for (const group of groups) {
            assert.ok(group.tasks.length > 0, `${locale}: empty group ${group.categoryId}`)
            assert.ok(group.label.trim().length > 0, `${locale}: ${group.categoryId} label`)
            for (const task of group.tasks) {
                assert.equal(task.categoryId, group.categoryId, `${locale}: ${task.taskName}`)
            }
        }
        // the groups keep the order of TASK_LIBRARY_CATEGORIES
        assert.deepEqual(
            groups.map((group) => group.categoryId),
            TASK_LIBRARY_CATEGORIES.map((category) => category.id).filter((id) => used.has(id)),
            locale
        )
    }
})
