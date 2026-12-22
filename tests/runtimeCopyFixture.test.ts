import assert from "node:assert/strict"
import crypto from "node:crypto"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { taskDefinitions } from "../src/lib/tasks/taskMetadata"
import { getRuntimeReplacementTable, type RuntimeSection } from "../src/lib/tasks/runtimeCopy"
import SHARED_RUNTIME_COPY_DE from "../src/lib/tasks/runtimeCopy/de/_shared"

// v0.22.0 (Batch 7, B1): the German runtime copy as the lookup returned it
// BEFORE the dictionaries were split into one file per task. The fixture was
// written from the unchanged code (runtimeCopy{Shared,Primary,Secondary,
// Advanced}.ts) and must never be regenerated from the new layout: every
// table of all 88 tasks x 3 sections, exact maps in insertion order and the
// substring lists in the order the lookup applies them (longest first),
// including the shared pairs that the three then intentionally empty blocks
// (stroop_short, left_right, hearts_and_flowers) and endowment_hypothetical
// (then no block at all) received. Any drift in German is a one-line hash failure.
//
// The one documented transition (decision 16), 2026-11-09, Batch 7 W4:
// deviation (g) of the byte-identity rule (owner decision 18). The notice
// "Task language: ..." is rendered German by the server on /de, so the
// runtime-copy pairs that translated the English sentence left, and the
// fixture was rewritten once from the lookup (same layout). The only
// difference to the pre-split dump is these 16 exact pairs (instructions and
// runner each): affective_priming and iat_flowers_insects "Task language:
// German. Please take part if you recognise ordinary words in this language
// well."; semantic_priming "Task language: English. Please take part ...";
// drm_false_recognition, evaluative_conditioning, font_size_jol,
// schema_scene_memory and truth_effect "Task language: German.". Every other
// table is unchanged, key order included.
//
// The second documented transition, 2026-11-10, Batch 8 W2 module T1 (task
// texts that went around the language data): the fixture was rewritten once
// more from the lookup (same layout). The German pages render as before; what
// changed is where their German comes from. Differences to the W4 dump, all in
// the tasks of that module: (1) stroop_short, left_right and
// hearts_and_flowers render English copy now, so their blocks gained their
// pairs (the stimulus words stay in per-language tables in the runners), with
// two task overrides of shared pairs that keep their German word for word
// ("Response Keys" -> "Antworttasten", "Get Ready..." -> "Bereit machen...");
// (2) the interface texts of the material modules of allais_choices,
// anchoring, counting_bounces (with the override "Correct" -> "Richtig" in its
// summary), ease_of_retrieval, endowment_hypothetical (a block of its own
// now), mouselab_search, repeated_pair_choices, representativeness,
// risky_lotteries and wason_selection are keys whose German the German
// material derives from the block (runtimeCopy/german.ts); (3) card_sorting's
// card descriptions are substring pairs (the German grammar table in
// cardSortingLogic.ts is gone), and its summary "No response" became
// "No response: "; (4) trail_making "Board complete". No other pair was
// removed or changed, key order included.
//
// The third documented transition, same day, Batch 8 W2 module T4 (sentences
// built in code, student side), merged with the second: German texts
// that now carry the punctuation they used to get from code, rewritten from
// the lookup (same layout; German output unchanged). The colon moved into the
// label of six result tiles ("Left:", "Right:", "Errors:" twice, "Primacy:",
// "Recency:", "Accuracy:" in semantic_priming and posner_letter_match), the
// colon that code puts after a number or a name became a text of its own
// (": " in the summaries of weather_prediction, transitive_inference,
// four_deck_learning, cancellation_task and operant_fixed_schedules), and the word
// after the dot of transitive_inference's learning line got its own key
// (" · Comparison "). Regenerated with a script that dumps
// getRuntimeReplacementTable("de", task, section) for every task and section
// (JSON.stringify(dump, null, 1), CRLF) and takes the sha256 below.

// After the review of W2 (same day): in stroop_short, left_right and
// hearts_and_flowers the colon after a label moved from code into the text, as
// module T4 did elsewhere. "Total trials", "Err", "Acc" and "Suspect" became
// "Total trials: ", "Err: ", "Acc: " and "Suspect: " with the German they had
// plus the colon; "Timeout" and "Timeouts" left the blocks because the shared
// table already holds "Timeout: " and "Timeouts: " with the same German. Six
// tables differ from the merged dump, nothing else.

// The second review of the translations (2026-11-11, owner's decision): the
// result sentence of endowment_hypothetical no longer says "a general loss
// rate" ("eine allgemeine Verlustrate", the specification's wording, which
// nobody could explain) but "a measure of your loss aversion" ("ein Maß für
// deine Verlustaversion"). Three pairs of its summary table changed key and
// German; every other table is unchanged, key order included.

// v0.25.0 (practice block for Simon): simon's runner table gained one exact
// pair at its end, the rule reminder after a wrong practice answer ("Blue →
// left, green → right, wherever the circle appears." -> "Blau → links, Grün
// → rechts, egal wo der Kreis erscheint."). The fixture got that one pair;
// every other table is unchanged, key order included.

// v0.25.0 (practice blocks for signal detection and rapid visual
// processing): each runner table gained one exact pair at its end, the rule
// reminder after a wrong practice answer ("A faint circle in the center →
// Signal, only noise → Noise." -> "Ein schwacher Kreis in der Mitte →
// Signal, nur Rauschen → Rauschen."; "Present only when 2, 4, 6 came in a
// row, in that order." -> "„Vorhanden“ nur, wenn 2, 4, 6 direkt nacheinander
// kamen, in genau dieser Reihenfolge."). The fixture got those two pairs;
// every other table is unchanged, key order included.
// v0.25.0 (practice blocks for inhibition_of_return, navon_global_local and
// negative_priming): each of the three runner tables gained one exact pair at
// its end, the rule reminder after a wrong practice answer ("Answer the
// direction of the triangle; ignore the flash and the box." -> "Antworte auf
// die Richtung des Dreiecks; das Blinken und der Kasten spielen keine
// Rolle."; "LARGE: answer the big letter. SMALL: answer the small letters."
// -> "GROSS: Antworte auf den großen Buchstaben. KLEIN: Antworte auf die
// kleinen Buchstaben."; "Judge only the blue number: odd or even." -> "Achte
// nur auf die blaue Zahl: ungerade oder gerade?"). The fixture got these
// three pairs; every other table is unchanged, key order included.
// v0.25.0 (practice blocks, round 25 runner b3): runner tables gained one
// exact pair at their end per task, the rule reminder after a wrong
// practice answer: popout_search ("Present if you see a blue circle, Absent
// if there is none." -> "Vorhanden, wenn du einen blauen Kreis siehst, sonst
// Nicht vorhanden."), change_detection ("Same if every square kept its
// color, Different if one changed." -> "Gleich, wenn jedes Quadrat seine
// Farbe behalten hat, Verschieden, wenn sich eines verändert hat."),
// motion_decision ("Answer the direction the dots move together in, left or
// right." -> "Antworte mit der Richtung, in die sich die Punkte gemeinsam
// bewegen: links oder rechts."). Every other table is unchanged, key order
// included.
// v0.25.0 (practice blocks, runner group b4): the runner tables of these
// tasks gained one exact pair each at their end, the rule reminder after a
// wrong practice answer: stimulus_quality ("2 → left, 5 → right, however
// clear the digit looks." -> "2 → links, 5 → rechts, egal wie deutlich die
// Ziffer ist."), left_right ("Answer what the word says, not where it
// appears." -> "Reagiere auf die Bedeutung des Wortes, nicht auf seine
// Position."), hearts_and_flowers ("Heart: same side. Flower: opposite
// side." -> "Herz: dieselbe Seite. Blume: gegenüberliegende Seite."). The
// instructions tables of hearts_and_flowers and donders_response_types gained
// one exact pair each at their end, the practice notice ("Each block starts
// with a short practice round that is not scored." -> "Jeder Block beginnt mit
// einer kurzen Übungsrunde, die nicht gewertet wird."); the runner table of
// donders_response_types gained two exact pairs at its end, the reminders of
// two blocks ("Blue circle → Go. Orange circle → do nothing." -> "Blauer Kreis
// → Go. Oranger Kreis → nichts drücken."; "< → left, > → right." -> "< →
// links, > → rechts."). Every other table is unchanged, key order included.
// v0.25.0 (practice blocks, runner group b5): the runner tables of
// mental_rotation_objects, symbol_digit_substitution and
// spatial_working_memory gained one exact pair at their end each, the rule
// reminder after a wrong practice answer; trail_making's gained five (the
// rule before a practice board of 4 or 6 circles, part A and B, and the
// reminder). The fixture got those 8 pairs; every other table is unchanged,
// key order included.
// v0.29.0 (Posner cueing 1.2, the central arrow): posner_cueing's
// instructions table gained six exact pairs at its end, the central arrow's
// instructions: the fixation request, the arrow's description, the rule at
// 75 % ("In 3 out of 4 trials, the arrow points to the box in which the
// triangle appears." -> "Der Pfeil zeigt in 3 von 4 Fällen auf den Kasten,
// in dem das Dreieck erscheint."), the rule at 50 % and the two fragments
// around the percentage of any other validity. Every other table is
// unchanged, key order included.
// v0.31.0 (visual_foraging, the first task added since the split): the
// fixture got the new task's three tables at its place in the order of
// taskDefinitions (after snarc), written from the lookup by a script that
// stops when any other table differs from the fixture; 89 tasks now. Every
// other table is unchanged, key order included.
// v0.35.0 (approach_avoidance_zoom 2.0, the stacked fields): the task's
// tables were rewritten from the lookup by a script that stops when any other
// table differs. Instructions: the two paragraphs on the keys and fields
// (O and M, E and C; the upper field moves away). Runner: two mapping
// sentences instead of four ("Upper field, key O or E: move away. Lower
// field, key M or C: bring closer." -> "Oberes Feld, Taste O oder E:
// wegbewegen. Unteres Feld, Taste M oder C: heranholen."). Summary: "Over
// 3000 ms" in place of "No answer" and the two notes on usable and correct
// answers. Every other table is unchanged, key order included.
// v0.35.1 (the upper limit of a usable time, 2000 in place of 3000 ms): two
// pairs of the task's summary table got a new English key and the new number
// ("Over 2000 ms" -> "Über 2000 ms" and the note on usable answers), written
// by the same script. Every other table is unchanged, key order included.

const SECTIONS: RuntimeSection[] = ["instructions", "runner", "summary"]
const FIXTURE = path.resolve(process.cwd(), "tests", "fixtures", "runtimeCopy.de.json")
// sha256 of JSON.stringify(dump): the pre-split lookup (seed 37e14d6,
// f67d96de1601b8fdc5645e20c3bcafe3947863dc10cce689de4e92bf3c5da68c) without the
// 16 notice pairs (W4, deviation (g):
// 7333e5a0b4cb305c0079242c8603cb9aaf259349da215970eb88a2fc5fc93d90), with the
// pairs of module T1 (alone: 3716a56eba8ce4a99651f961bb0900faf9143a327a2f52348e9f58c3d65f4827)
// and of module T4 (alone: cf679e471f02d9b1c78fed4358ba4997be9de5dfaa6a22a739c427dda47cc86b)
// of Batch 8 W2 (see above); the merged dump was checked table by table
// against the three dumps (f4b4e68cad9fc461cc59ecc22849812900e619b9462c3d166079be9680ab8577),
// then the six tables of the review fix
// (b800dd555f93bacae5dc3e8c084c11908c8a725ba96789a6f1ff56f009f609ca), then the
// one table of the endowment sentence
// (ecbab3e6c5750c202f79e314be195d4beb21de0089c194e95e146af66fd82178), then the
// Simon reminder of v0.25.0
// (ba6357c1a38c940fd4ba30b50f5dbf4920e1431e73495a72048e6552d1c499a9), then the
// practice reminders and notices of the further tasks of v0.25.0, merged from
// five branches (each alone on the Simon state: 32937d1c6846bd94b89bb5a94a6dabde285c04b22f6a5e0c04a0e05e663c77bb,
// b6ee0aaace888ddbe35f4dffeba99c19f6468c171f218e9865ef94acf50b5912,
// 3fc63b4fbfe15d90df53c9773e162171558490ada79d2a8778790bcd41a02942,
// 4342278dfce1ac196eebdbe05588232de23ed52c5b97f6a1e6d8118ce6cc6c54,
// 21a1f65c999be640d538dfd8fdd74870276e32f800c9bf12b98ac82934e047a5),
// then the six pairs of Posner cueing 1.2 (the state before them:
// 864cba8c7ee1085f377a72acbc896a4fb853edc038e25700c1a4f6d3dda36d40), then the
// tables of visual_foraging (the state before them:
// 1adfef6dce2c020df33e09168d811ff4372aee7234684124df0a62fdc7ce0b1b), then the
// ten result-page texts of the colour report with four colours (v0.33.0; the
// state before them: 275ae67b2cbef8abcc339fdb089d2ecd874d62989b771f97a0d6bdfdbd0c688c),
// then the texts of approach_avoidance_zoom 2.0 (v0.35.0; the state before
// them: 63c1504ed0c63f37e0d5a78fbac1552d7c0adfa91ec2123b26cd720b7fba7475),
// then the two pairs of the 2000-ms limit (v0.35.1; the state before them:
// 89a3b4441e24530ccb5b714f0ae5761994e270820d9dc89b8f7f3dce16815edb)
const EXPECTED_SHA256 = "b9cfa30db33aa8eec7e03e7d8de085f193663f38c8d74cf84b0a88d7a137f961"

function liveDump(): Record<string, unknown> {
    const dump: Record<string, unknown> = {}
    for (const taskName of Object.keys(taskDefinitions)) {
        dump[taskName] = Object.fromEntries(SECTIONS.map((section) => [section, getRuntimeReplacementTable("de", taskName, section)]))
    }
    return dump
}

function sha256(text: string): string {
    return crypto.createHash("sha256").update(text, "utf8").digest("hex")
}

test("the German runtime copy is byte-identical to the pre-split fixture (hash over all 89 x 3 tables, key order included)", () => {
    assert.equal(sha256(JSON.stringify(liveDump())), EXPECTED_SHA256)
})

test("the fixture file itself is the pre-split dump (rewritten in W4 for deviation (g) and in Batch 8 W2 for module T1)", () => {
    const fixture = JSON.parse(fs.readFileSync(FIXTURE, "utf8").replace(/^\ufeff/, "")) as Record<string, unknown>
    assert.equal(sha256(JSON.stringify(fixture)), EXPECTED_SHA256)
    assert.equal(Object.keys(fixture).length, 89)
    assert.deepEqual(Object.keys(fixture), Object.keys(taskDefinitions), "one entry per task, in taskDefinitions order")
})

test("table by table: a drift names the task and section (deep equality with ordered substring lists)", () => {
    const fixture = JSON.parse(fs.readFileSync(FIXTURE, "utf8").replace(/^\ufeff/, "")) as Record<string, Record<RuntimeSection, { exact: Record<string, string>; substringEntries: Array<[string, string]> }>>
    for (const taskName of Object.keys(taskDefinitions)) {
        for (const section of SECTIONS) {
            const live = getRuntimeReplacementTable("de", taskName, section)
            const expected = fixture[taskName][section]
            assert.deepEqual(live.substringEntries, expected.substringEntries, `${taskName}/${section}: substring entries`)
            assert.deepEqual(live.exact, expected.exact, `${taskName}/${section}: exact map`)
            assert.deepEqual(Object.keys(live.exact), Object.keys(expected.exact), `${taskName}/${section}: exact key order`)
        }
    }
})

test("the former code-copy tasks and endowment_hypothetical keep the shared table under their own pairs", () => {
    const fixture = JSON.parse(fs.readFileSync(FIXTURE, "utf8").replace(/^\ufeff/, "")) as Record<string, Record<RuntimeSection, { exact: Record<string, string> }>>
    for (const taskName of ["stroop_short", "left_right", "hearts_and_flowers", "endowment_hypothetical"]) {
        const live = getRuntimeReplacementTable("de", taskName, "instructions").exact
        assert.ok(Object.keys(fixture[taskName].instructions.exact).length > 0, `${taskName}: the fixture carries the shared pairs`)
        assert.deepEqual(live, fixture[taskName].instructions.exact, taskName)
        // every shared key is still there (a task's own pair may override its German)
        for (const key of Object.keys(SHARED_RUNTIME_COPY_DE.instructions?.exact ?? {})) {
            assert.ok(Object.prototype.hasOwnProperty.call(live, key), `${taskName}: shared key ${key}`)
        }
    }
})
