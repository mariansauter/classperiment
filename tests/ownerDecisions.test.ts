import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { FEATURE_REQUESTS } from "../src/lib/featureRequests"
import { getLocalizedTaskCatalogEntry } from "../src/lib/tasks/catalog"
import { SP_WORD_POOLS, normalizeEntry, withinOneEdit } from "../src/lib/tasks/serialPositionLogic"
import { taskLibraryInfo } from "../src/lib/tasks/taskLibrary"
import { taskDefinitions } from "../src/lib/tasks/taskMetadata"

// v0.13.6: the owner's decisions on the v0.13.5 review questions

type Messages = Record<string, unknown>
const read = (locale: string): Messages => JSON.parse(fs.readFileSync(path.resolve(process.cwd(), `messages/${locale}.json`), "utf8"))
const en = read("en")
const de = read("de")

function lookup(messages: Messages, key: string): string {
    const value = key.split(".").reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined), messages)
    if (typeof value !== "string") throw new Error(`missing message ${key}`)
    return value
}

test("instructors see the scientific name, students the neutral one, in both languages", () => {
    const expected: Record<string, { en: string; de: string; student: { en: string; de: string } }> = {
        contingency_learning: { en: "Colour-word contingency learning", de: "Farb-Wort-Kontingenzlernen", student: { en: "Quick Colour Naming", de: "Farben schnell erkennen" } },
        serial_position: { en: "Serial position: free recall", de: "Serielle Position: freier Wortabruf", student: { en: "Remembering Words", de: "Wörter merken" } },
        semantic_priming: { en: "Semantic priming: lexical decision", de: "Semantisches Priming: lexikalische Entscheidung", student: { en: "Word or Nonword?", de: "Wort oder Nichtwort?" } },
        location_probability: { en: "Location probability learning", de: "Lernen von Ortswahrscheinlichkeiten", student: { en: "Letter Search", de: "Buchstabensuche" } },
        framing: { en: "Risky-choice framing", de: "Framing bei einer Risikoentscheidung", student: { en: "A decision about two programmes", de: "Eine Entscheidung über zwei Programme" } },
        anchoring: { en: "Anchoring", de: "Ankereffekt", student: { en: "Four estimation questions", de: "Vier Schätzfragen" } },
        representativeness: { en: "Representativeness: conjunction and base rates", de: "Repräsentativität: Konjunktion und Basisraten", student: { en: "Four short judgement questions", de: "Vier kurze Urteilsfragen" } },
        affective_priming: { en: "Affective / evaluative priming", de: "Affektives / evaluatives Priming", student: { en: "Classifying words", de: "Wörter einordnen" } },
        font_size_jol: { en: "Metamemory illusion: font size and judgments of learning", de: "Metagedächtnis-Illusion: Schriftgröße", student: { en: "Learning and rating words", de: "Wörter lernen und einschätzen" } },
        color_report: { en: "Continuous colour report: two or six colours", de: "Kontinuierlicher Farbbericht: zwei oder sechs Farben", student: { en: "Colours in Memory", de: "Farben im Gedächtnis" } },
        iat_flowers_insects: { en: "IAT: flowers and insects", de: "IAT: Blumen und Insekten", student: { en: "Sorting words", de: "Wörter zuordnen" } },
        truth_effect: { en: "Illusory truth: repetition and credibility", de: "Wahrheitseffekt: Wiederholung und Glaubwürdigkeit", student: { en: "Judging statements", de: "Aussagen beurteilen" } },
        gabor_contrast: { en: "Gabor patches: contrast and detectability", de: "Gabor-Muster: Kontrast und Erkennbarkeit", student: { en: "Spot the Stripes", de: "Streifen erkennen" } },
        affect_misattribution: { en: "Affect Misattribution Procedure (AMP)", de: "Affect Misattribution Procedure (AMP)", student: { en: "Judging symbols", de: "Zeichen beurteilen" } },
        drm_false_recognition: { en: "DRM: semantic lists and false recognition", de: "DRM: Semantische Wortlisten und falsches Wiedererkennen", student: { en: "Recognising Words", de: "Wörter wiedererkennen" } },
        sperling_partial_report: { en: "Sperling partial report: cue delay", de: "Sperling-Teilbericht: Hinweisverzögerung", student: { en: "Letters at a Glance", de: "Buchstaben kurz sehen" } },
        transitive_inference: { en: "Transitive inference: learning a hidden order", de: "Transitives Schlussfolgern: eine Rangfolge erschließen", student: { en: "Discover a ranking", de: "Eine Rangfolge entdecken" } },
        // >>> b3:21
        false_consensus: { en: "False consensus: assumed similarity", de: "False-Consensus-Effekt: angenommene Ähnlichkeit", student: { en: "Choosing and estimating", de: "Entscheiden und einschätzen" } },
        // <<< b3:21
        // >>> b3:22a
        allais_choices: { en: "Allais paradox: two lottery choices", de: "Allais-Paradox: zwei Lotteriewahlen", student: { en: "Two choices", de: "Zwei Entscheidungen" } },
        // <<< b3:22a
        // >>> b3:22b
        repeated_pair_choices: { en: "Intransitivity: repeated pair choices (after Tversky, 1969)", de: "Intransitivität: wiederholte Paarwahlen (nach Tversky, 1969)", student: { en: "Repeated pair choices", de: "Wiederholte Paarwahlen" } },
        // <<< b3:22b
        // >>> b3:23
        mere_exposure: { en: "Mere exposure: repetition and liking", de: "Mere-Exposure-Effekt: Wiederholung und Gefallen", student: { en: "Looking at shapes", de: "Formen ansehen" } },
        // <<< b3:23
        // >>> b3:24
        ease_of_retrieval: { en: "Availability heuristic: ease of retrieval", de: "Verfügbarkeitsheuristik: Leichtigkeit des Erinnerns", student: { en: "Remembering and judging", de: "Erinnern und einschätzen" } },
        // <<< b3:24
        // >>> b3:25
        visual_masking: { en: "Visual masking: backward pattern mask", de: "Visuelle Maskierung: Rückwärts-Mustermaske", student: { en: "Recognising Brief Shapes", de: "Kurz gezeigte Formen erkennen" } },
        // <<< b3:25
        // >>> b3:26
        line_bisection: { en: "Line bisection: midpoint and lateral bias", de: "Linienhalbierung: Mitte und Seitenabweichung", student: { en: "Mark the Middle", de: "Die Mitte markieren" } },
        // <<< b3:26
        // >>> b3:27
        weather_prediction: { en: "Probabilistic category learning: weather prediction", de: "Probabilistisches Kategorienlernen: Wettervorhersage", student: { en: "Predicting the weather from cues", de: "Wetter aus Hinweisen vorhersagen" } },
        // <<< b3:27
        // >>> b3:28
        evaluative_conditioning: { en: "Evaluative conditioning: names and word pairings", de: "Evaluative Konditionierung: Namen und Wortpaarungen", student: { en: "Names and Impressions", de: "Namen und Eindrücke" } },
        // <<< b3:28
        // >>> b3:29
        schema_scene_memory: { en: "Schema-guided scene memory: what was in the office?", de: "Schemagetriebenes Szenengedächtnis: Was stand im Büro?", student: { en: "A Room and Its Objects", de: "Ein Raum und seine Gegenstände" } },
        // <<< b3:29
        // >>> b3:30
        endowment_hypothetical: { en: "Endowment effect: hypothetical valuations", de: "Besitztumseffekt: hypothetische Preisurteile", student: { en: "An object and its price", de: "Ein Gegenstand und sein Preis" } },
        // <<< b3:30
        // >>> b4:31
        cancellation_task: { en: "Cancellation task: visualizing search paths", de: "Durchstreichaufgabe: Suchwege sichtbar machen", student: { en: "Cross Out the Circles", de: "Kreise durchstreichen" } },
        // <<< b4:31
        // >>> b4:32
        emotional_stroop: { en: "Emotional Stroop task: naming colours", de: "Emotionale Stroop-Aufgabe: Farben benennen", student: { en: "Words in Colour", de: "Wörter in Farbe" } },
        // <<< b4:32
        // >>> b4:33
        emotional_attentional_blink: { en: "Emotional attentional blink: second word target", de: "Emotionaler Attentional Blink: zweites Wortziel", student: { en: "Two Highlighted Words", de: "Zwei hervorgehobene Wörter" } },
        // <<< b4:33
        // >>> b4:34
        valence_contingency: { en: "Valence contingency learning: predictable word categories", de: "Valenz-Kontingenzlernen: Vorhersagbare Wortkategorien", student: { en: "Assigning words quickly", de: "Wörter schnell zuordnen" } },
        // <<< b4:34
        // >>> b4:35
        classical_expectancy: { en: "Classical conditioning: differential expectancy learning", de: "Klassische Konditionierung: differenzielles Erwartungslernen", student: { en: "Shapes announce events", de: "Formen kündigen Ereignisse an" } },
        // <<< b4:35
        // >>> b4:36
        operant_fixed_schedules: { en: "Operant learning: fixed-ratio and fixed-interval schedules", de: "Operantes Lernen: feste Quote und festes Intervall", student: { en: "Points for Actions", de: "Punkte durch Handlungen" } },
        // <<< b4:36
        // >>> b4:37
        approach_avoidance_zoom: { en: "Approach–avoidance: word zoom adaptation", de: "Approach–Avoidance: Wort-Zoom-Adaptation", student: { en: "Moving words", de: "Wörter bewegen" } },
        // <<< b4:37
        // >>> b4:38
        emotional_word_memory: { en: "Emotional word memory and semantic relatedness", de: "Emotionales Wortgedächtnis: Emotion und Zusammenhang", student: { en: "Remembering a word list", de: "Eine Wortliste merken" } },
        // <<< b4:38
        // >>> b4:39
        emotional_dot_probe: { en: "Emotional dot probe: a methods demonstration", de: "Emotionale Dot-Probe: eine Methodendemonstration", student: { en: "Two Words and a Dot", de: "Zwei Wörter und ein Punkt" } },
        // <<< b4:39
        // >>> b4:40
        emotional_face_search: { en: "Emotional visual search: schematic faces", de: "Emotionale Suche: schematische Gesichter", student: { en: "Is the Face There?", de: "Ist das Gesicht dabei?" } },
        // <<< b4:40
        // >>> b4:41
        four_deck_learning: { en: "Four-deck learning task (IGT teaching adaptation)", de: "Vier Stapel: Lernen aus Gewinnen und Verlusten (IGT-Lehradaption)", student: { en: "Four Decks", de: "Vier Stapel" } },
        // <<< b4:41
        // >>> b4:42
        discrimination_generalization: { en: "Discrimination and generalization: judging similar circles", de: "Diskrimination und Generalisierung: ähnliche Kreise beurteilen", student: { en: "Similar shapes, similar expectations", de: "Ähnliche Formen, ähnliche Erwartungen" } },
        // <<< b4:42
        // >>> b5:43
        paired_associate_interference: { en: "Proactive and retroactive interference: A–B, A–C word pairs", de: "Proaktive und retroaktive Interferenz: Wortpaare A–B, A–C", student: { en: "Remembering word pairs", de: "Wortpaare merken" } },
        // <<< b5:43
        // >>> b5:44
        retrieval_induced_forgetting: { en: "Retrieval-induced forgetting", de: "Abrufinduziertes Vergessen (Retrieval-Induced Forgetting)", student: { en: "Categories and examples", de: "Kategorien und Beispiele" } },
        // <<< b5:44
        // >>> b5:45
        wason_selection: { en: "Wason selection task: letter rule and drinks rule", de: "Wason-Wahlaufgabe: Buchstabenregel und Getränkeregel", student: { en: "Four cards, one rule", de: "Vier Karten, eine Regel" } },
        // <<< b5:45
        // >>> b5:46
        psychological_refractory_period: { en: "Psychological refractory period (PRP): two tasks in quick succession", de: "Psychologische Refraktärperiode (PRP): zwei Aufgaben kurz nacheinander", student: { en: "Shape and Arrow", de: "Form und Pfeil" } },
        // <<< b5:46
        // >>> b5:47
        habituation_sensitisation: { en: "Habituation and sensitisation: distraction by a repeated shape", de: "Habituation und Sensitivierung: Ablenkung durch eine wiederholte Form", student: { en: "Which Way Does the Arrow Point?", de: "Wohin zeigt der Pfeil?" } },
        // <<< b5:47
        // >>> b6:48
        risky_lotteries: { en: "Risky lotteries: risk aversion and the reflection effect", de: "Riskante Lotterien: Risikoaversion und Reflexionseffekt", student: { en: "Decisions about money", de: "Entscheidungen über Geld" } },
        // <<< b6:48
        // >>> b6:49
        mouselab_search: { en: "Multi-attribute decisions with information search (Mouselab)", de: "Multiattributive Entscheidungen mit Informationssuche (Mouselab)", student: { en: "Choosing a room", de: "Ein Zimmer aussuchen" } },
        // <<< b6:49
        // >>> b6:50
        oddball: { en: "Oddball task: rare and frequent shapes", de: "Oddball-Aufgabe: seltene und häufige Formen", student: { en: "Square or Diamond?", de: "Quadrat oder Raute?" } },
        // <<< b6:50
        // >>> b6:51
        response_priming: { en: "Response priming with arrows: visible and masked primes", de: "Response Priming mit Pfeilen: sichtbare und maskierte Primes", student: { en: "Arrows and Patterns", de: "Pfeile und Muster" } },
        // <<< b6:51
        // >>> b6:52
        prior_entry: { en: "Prior entry: temporal order vs simultaneity judgments", de: "Prior Entry: Reihenfolge- vs. Gleichzeitigkeitsurteile", student: { en: "First or at the Same Time?", de: "Zuerst oder gleichzeitig?" } },
        // <<< b6:52
        // >>> b6:53
        counting_bounces: { en: "Inattentional blindness: the unexpected cross", de: "Unaufmerksamkeitsblindheit: das unerwartete Kreuz", student: { en: "Counting Bounces", de: "Abpraller zählen" } },
        // <<< b6:53
        // >>> b6:54
        change_blindness: { en: "Change blindness: the flicker paradigm with and without a blank", de: "Veränderungsblindheit: Flicker-Paradigma mit und ohne Leerbild", student: { en: "What Changes?", de: "Was verändert sich?" } },
        // <<< b6:54
        // >>> b6:55
        snarc: { en: "SNARC effect: numbers and space in parity judgments", de: "SNARC-Effekt: Zahlen und Raum im Paritätsurteil", student: { en: "Even or Odd?", de: "Gerade oder ungerade?" } },
        // <<< b6:55
        visual_foraging: { en: "Visual foraging", de: "Visuelles Foraging", student: { en: "Collect the Targets", de: "Ziele einsammeln" } },
    }
    for (const [taskName, names] of Object.entries(expected)) {
        const english = getLocalizedTaskCatalogEntry(taskName, (key) => lookup(en, key))
        const german = getLocalizedTaskCatalogEntry(taskName, (key) => lookup(de, key))
        assert.equal(english?.instructorName, names.en, taskName)
        assert.equal(german?.instructorName, names.de, taskName)
        assert.equal(english?.displayName, names.student.en, taskName)
        assert.equal(german?.displayName, names.student.de, taskName)
    }
    // a task without its own instructor name shows the one name it has
    const stroop = getLocalizedTaskCatalogEntry("stroop_short", (key) => lookup(de, key))
    assert.equal(stroop?.instructorName, stroop?.displayName)
    assert.equal(taskDefinitions.stroop_short.instructorName, undefined)
})

test("teaching notes and discussion questions for the five new tasks, in both languages, none elsewhere", () => {
    const withNotes = [
        "delay_discounting",
        "digit_span",
        "contingency_learning",
        "serial_position",
        "semantic_priming",
        "framing",
        "anchoring",
        "representativeness",
        "affective_priming",
        "font_size_jol",
        "color_report",
        "iat_flowers_insects",
        "truth_effect",
        "gabor_contrast",
        "affect_misattribution",
        "drm_false_recognition",
        "sperling_partial_report",
        "transitive_inference",
        // >>> b3:21
        "false_consensus",
        // <<< b3:21
        // >>> b3:22a
        "allais_choices",
        // <<< b3:22a
        // >>> b3:22b
        "repeated_pair_choices",
        // <<< b3:22b
        // >>> b3:23
        "mere_exposure",
        // <<< b3:23
        // >>> b3:24
        "ease_of_retrieval",
        // <<< b3:24
        // >>> b3:25
        "visual_masking",
        // <<< b3:25
        // >>> b3:26
        "line_bisection",
        // <<< b3:26
        // >>> b3:27
        "weather_prediction",
        // <<< b3:27
        // >>> b3:28
        "evaluative_conditioning",
        // <<< b3:28
        // >>> b3:29
        "schema_scene_memory",
        // <<< b3:29
        // >>> b3:30
        "endowment_hypothetical",
        // <<< b3:30
        // >>> b4:31
        "cancellation_task",
        // <<< b4:31
        // >>> b4:32
        "emotional_stroop",
        // <<< b4:32
        // >>> b4:33
        "emotional_attentional_blink",
        // <<< b4:33
        // >>> b4:34
        "valence_contingency",
        // <<< b4:34
        // >>> b4:35
        "classical_expectancy",
        // <<< b4:35
        // >>> b4:36
        "operant_fixed_schedules",
        // <<< b4:36
        // >>> b4:37
        "approach_avoidance_zoom",
        // <<< b4:37
        // >>> b4:38
        "emotional_word_memory",
        // <<< b4:38
        // >>> b4:39
        "emotional_dot_probe",
        // <<< b4:39
        // >>> b4:40
        "emotional_face_search",
        // <<< b4:40
        // >>> b4:41
        "four_deck_learning",
        // <<< b4:41
        // >>> b4:42
        "discrimination_generalization",
        // <<< b4:42
        // >>> b5:43
        "paired_associate_interference",
        // <<< b5:43
        // >>> b5:44
        "retrieval_induced_forgetting",
        // <<< b5:44
        // >>> b5:45
        "wason_selection",
        // <<< b5:45
        // >>> b5:46
        "psychological_refractory_period",
        // <<< b5:46
        // >>> b5:47
        "habituation_sensitisation",
        // <<< b5:47
        // >>> b6:48
        "risky_lotteries",
        // <<< b6:48
        // >>> b6:49
        "mouselab_search",
        // <<< b6:49
        // >>> b6:50
        "oddball",
        // <<< b6:50
        // >>> b6:51
        "response_priming",
        // <<< b6:51
        // >>> b6:52
        "prior_entry",
        // <<< b6:52
        // >>> b6:53
        "counting_bounces",
        // <<< b6:53
        // >>> b6:54
        "change_blindness",
        // <<< b6:54
        // >>> b6:55
        "snarc",
        // <<< b6:55
        "visual_foraging",
    ]
    // the colour report's and the Gabor patches' specifications give two discussion prompts
    const minimumQuestions = (taskName: string) => (taskName === "color_report" || taskName === "gabor_contrast" ? 2 : 3)
    for (const taskName of Object.keys(taskLibraryInfo)) {
        const english = getLocalizedTaskCatalogEntry(taskName, (key) => lookup(en, key))
        const german = getLocalizedTaskCatalogEntry(taskName, (key) => lookup(de, key))
        if (!withNotes.includes(taskName)) {
            assert.equal(english?.teachingNote, "", taskName)
            assert.deepEqual(english?.discussionQuestions, [], taskName)
            continue
        }
        assert.ok((english?.teachingNote.length ?? 0) > 100, taskName)
        assert.ok((german?.teachingNote.length ?? 0) > 100, taskName)
        assert.notEqual(english?.teachingNote, german?.teachingNote, `${taskName}: German note translated`)
        assert.ok((english?.discussionQuestions.length ?? 0) >= minimumQuestions(taskName), taskName)
        assert.equal(english?.discussionQuestions.length, german?.discussionQuestions.length, taskName)
        for (const question of [...(english?.discussionQuestions ?? []), ...(german?.discussionQuestions ?? [])]) {
            assert.ok(question.endsWith("?"), `${taskName}: ${question}`)
        }
    }
    // the specification's wording for semantic priming and contingency learning
    assert.match(lookup(de, "tasks.library.semantic_priming.teachingNote"), /^Ein vorher gesehenes Wort kann die Verarbeitung eines inhaltlich verwandten Wortes erleichtern\./)
    assert.match(lookup(de, "tasks.library.semantic_priming.teachingNote"), /Sie trennt einzelne Erklärungen wie semantische Aktivierung, Assoziation und Erwartung nicht vollständig\.$/)
    assert.match(lookup(de, "tasks.library.contingency_learning.discussionQuestions"), /^Warum sind insgesamt alle Farben gleich häufig\?/)
})

test("the wishlist marks the five new tasks as built, each with its release and task", () => {
    const built: Record<string, [string, string]> = {
        temporal_discounting: ["v0.13.0", "delay_discounting"],
        digit_span_two_per_length: ["v0.13.1", "digit_span"],
        color_word_contingency: ["v0.13.2", "contingency_learning"],
        serial_position: ["v0.13.3", "serial_position"],
        semantic_priming_lexical_decision: ["v0.13.4", "semantic_priming"],
        framing_loss_aversion: ["v0.14.0", "framing"],
        between_subjects: ["v0.14.0", "framing"],
        anchoring: ["v0.14.1", "anchoring"],
        representativeness: ["v0.14.2", "representativeness"],
        affective_priming: ["v0.16.0", "affective_priming"],
        metamemory_font_size: ["v0.16.1", "font_size_jol"],
        color_continuous_report: ["v0.16.2", "color_report"],
        iat: ["v0.16.3", "iat_flowers_insects"],
        illusory_truth: ["v0.16.4", "truth_effect"],
        gabor_psychophysics: ["v0.16.5", "gabor_contrast"],
        affect_misattribution: ["v0.16.6", "affect_misattribution"],
        drm_false_memory: ["v0.16.7", "drm_false_recognition"],
        sperling_partial_report: ["v0.16.8", "sperling_partial_report"],
        transitive_reasoning: ["v0.16.9", "transitive_inference"],
        // >>> b3:21
        assumed_similarity: ["v0.17.1", "false_consensus"],
        // <<< b3:21
        // >>> b3:22a
        expected_value_paradoxes: ["v0.17.2", "allais_choices"],
        // <<< b3:22a
        // >>> b3:22b
        // <<< b3:22b
        // >>> b3:23
        mere_exposure: ["v0.17.3", "mere_exposure"],
        // <<< b3:23
        // >>> b3:24
        availability: ["v0.17.4", "ease_of_retrieval"],
        // <<< b3:24
        // >>> b3:25
        visual_masking: ["v0.17.5", "visual_masking"],
        // <<< b3:25
        // >>> b3:26
        line_bisection: ["v0.17.6", "line_bisection"],
        // <<< b3:26
        // >>> b3:27
        weather_prediction: ["v0.17.7", "weather_prediction"],
        // <<< b3:27
        // >>> b3:28
        evaluative_conditioning: ["v0.17.8", "evaluative_conditioning"],
        // <<< b3:28
        // >>> b3:29
        schema_scene_memory: ["v0.17.9", "schema_scene_memory"],
        // <<< b3:29
        // >>> b3:30
        endowment: ["v0.17.10", "endowment_hypothetical"],
        // <<< b3:30
        // >>> b4:31
        cancellation_task: ["v0.18.1", "cancellation_task"],
        // <<< b4:31
        // >>> b4:32
        emotional_stroop: ["v0.18.2", "emotional_stroop"],
        // <<< b4:32
        // >>> b4:33
        emotional_attentional_blink: ["v0.18.3", "emotional_attentional_blink"],
        // <<< b4:33
        // >>> b4:34
        valence_contingency: ["v0.18.4", "valence_contingency"],
        // <<< b4:34
        // >>> b4:35
        classical_conditioning: ["v0.18.5", "classical_expectancy"],
        // <<< b4:35
        // >>> b4:36
        operant_conditioning: ["v0.18.6", "operant_fixed_schedules"],
        // <<< b4:36
        // >>> b4:37
        approach_avoidance: ["v0.18.7", "approach_avoidance_zoom"],
        // <<< b4:37
        // >>> b4:38
        emotional_memory: ["v0.18.8", "emotional_word_memory"],
        // <<< b4:38
        // >>> b4:39
        emotional_dot_probe: ["v0.18.9", "emotional_dot_probe"],
        // <<< b4:39
        // >>> b4:40
        emotional_visual_search: ["v0.18.10", "emotional_face_search"],
        // <<< b4:40
        // >>> b4:41
        iowa_gambling: ["v0.18.11", "four_deck_learning"],
        // <<< b4:41
        // >>> b4:42
        habituation_generalisation: ["v0.18.12", "discrimination_generalization"],
        // <<< b4:42
        // >>> b5:43
        proactive_retroactive_interference: ["v0.19.1", "paired_associate_interference"],
        // <<< b5:43
        // >>> b5:44
        retrieval_induced_forgetting: ["v0.19.2", "retrieval_induced_forgetting"],
        // <<< b5:44
        // >>> b5:45
        wason_selection: ["v0.19.3", "wason_selection"],
        // <<< b5:45
        // >>> b5:46
        psychological_refractory_period: ["v0.19.4", "psychological_refractory_period"],
        // <<< b5:46
        // >>> b5:47
        habituation_sensitisation: ["v0.19.5", "habituation_sensitisation"],
        // <<< b5:47
        // >>> b6:48
        risky_lotteries: ["v0.20.1", "risky_lotteries"],
        // <<< b6:48
        // >>> b6:49
        multi_attribute_mouselab: ["v0.20.5", "mouselab_search"],
        // <<< b6:49
        // >>> b6:50
        oddball: ["v0.20.3", "oddball"],
        // <<< b6:50
        // >>> b6:51
        response_priming: ["v0.20.7", "response_priming"],
        // <<< b6:51
        // >>> b6:52
        prior_entry: ["v0.20.6", "prior_entry"],
        // <<< b6:52
        // >>> b6:53
        inattentional_blindness: ["v0.20.4", "counting_bounces"],
        // <<< b6:53
        // >>> b6:54
        change_blindness: ["v0.20.8", "change_blindness"],
        // <<< b6:54
        // >>> b6:55
        snarc: ["v0.20.2", "snarc"],
        // <<< b6:55
    }
    for (const [id, [version, taskName]] of Object.entries(built)) {
        const entry = FEATURE_REQUESTS.find((item) => item.id === id)
        assert.equal(entry?.status, "built", id)
        assert.equal(entry?.builtIn, version, id)
        assert.equal(entry?.taskName, taskName, id)
        assert.ok(taskName in taskDefinitions, id)
    }
})

test("rankings and preferences: delay discounting is a preference, the IAT an observed difference; the page is renamed in both languages", () => {
    assert.equal(taskDefinitions.delay_discounting.distribution.measure, "preference")
    const preferenceTasks = [
        "delay_discounting",
        // >>> b3:21
        // <<< b3:21
        // >>> b3:22a
        // <<< b3:22a
        // >>> b3:22b
        // <<< b3:22b
        // >>> b3:23
        // <<< b3:23
        // >>> b3:24
        // <<< b3:24
        // >>> b3:25
        // <<< b3:25
        // >>> b3:26
        // <<< b3:26
        // >>> b3:27
        // <<< b3:27
        // >>> b3:28
        // <<< b3:28
        // >>> b3:29
        // <<< b3:29
        // >>> b3:30
        // <<< b3:30
        // >>> b4:31
        // <<< b4:31
        // >>> b4:32
        // <<< b4:32
        // >>> b4:33
        // <<< b4:33
        // >>> b4:34
        // <<< b4:34
        // >>> b4:35
        // <<< b4:35
        // >>> b4:36
        // <<< b4:36
        // >>> b4:37
        // <<< b4:37
        // >>> b4:38
        // <<< b4:38
        // >>> b4:39
        // <<< b4:39
        // >>> b4:40
        // <<< b4:40
        // >>> b4:41
        // <<< b4:41
        // >>> b4:42
        // <<< b4:42
        // >>> b5:43
        // <<< b5:43
        // >>> b5:44
        // <<< b5:44
        // >>> b5:45
        // <<< b5:45
        // >>> b5:46
        // <<< b5:46
        // >>> b5:47
        // <<< b5:47
        // >>> b6:48
        // <<< b6:48
        // >>> b6:49
        // <<< b6:49
        // >>> b6:50
        // <<< b6:50
        // >>> b6:51
        // <<< b6:51
        // >>> b6:52
        // <<< b6:52
        // >>> b6:53
        // <<< b6:53
        // >>> b6:54
        // <<< b6:54
        // >>> b6:55
        // <<< b6:55
    ]
    const preferences = Object.entries(taskDefinitions).filter(([, definition]) => definition.distribution.measure === "preference").map(([name]) => name)
    assert.deepEqual([...preferences].sort(), [...preferenceTasks].sort())
    // v0.16.3: the IAT's D score is an observed difference, never a preference
    // (listed without medals too, with its own wording)
    assert.equal(taskDefinitions.iat_flowers_insects.distribution.measure, "observed")
    // v0.16.4: the truth effect's difference (repeated minus new) is one too
    assert.equal(taskDefinitions.truth_effect.distribution.measure, "observed")
    const observedTasks = [
        "iat_flowers_insects",
        "transitive_inference",
        "truth_effect",
        // >>> b3:21
        // <<< b3:21
        // >>> b3:22a
        "allais_choices",
        // <<< b3:22a
        // >>> b3:22b
        // <<< b3:22b
        // >>> b3:23
        "mere_exposure",
        // <<< b3:23
        // >>> b3:24
        // <<< b3:24
        // >>> b3:25
        // <<< b3:25
        // >>> b3:26
        "line_bisection",
        // <<< b3:26
        // >>> b3:27
        // <<< b3:27
        // >>> b3:28
        // <<< b3:28
        // >>> b3:29
        // <<< b3:29
        // >>> b3:30
        // <<< b3:30
        // >>> b4:31
        "cancellation_task",
        // <<< b4:31
        // >>> b4:32
        "emotional_stroop",
        // <<< b4:32
        // >>> b4:33
        "emotional_attentional_blink",
        // <<< b4:33
        // >>> b4:34
        // <<< b4:34
        // >>> b4:35
        // <<< b4:35
        // >>> b4:36
        "operant_fixed_schedules",
        // <<< b4:36
        // >>> b4:37
        "approach_avoidance_zoom",
        // <<< b4:37
        // >>> b4:38
        "emotional_word_memory",
        // <<< b4:38
        // >>> b4:39
        "emotional_dot_probe",
        // <<< b4:39
        // >>> b4:40
        "emotional_face_search",
        // <<< b4:40
        // >>> b4:41
        // <<< b4:41
        // >>> b4:42
        "discrimination_generalization",
        // <<< b4:42
        // >>> b5:43
        // <<< b5:43
        // >>> b5:44
        "retrieval_induced_forgetting",
        // <<< b5:44
        // >>> b5:45
        "wason_selection",
        // <<< b5:45
        // >>> b5:46
        // <<< b5:46
        // >>> b5:47
        "habituation_sensitisation",
        // <<< b5:47
        // >>> b6:48
        "risky_lotteries",
        // <<< b6:48
        // >>> b6:49
        "mouselab_search",
        // <<< b6:49
        // >>> b6:50
        "oddball",
        // <<< b6:50
        // >>> b6:51
        "response_priming",
        // <<< b6:51
        // >>> b6:52
        "prior_entry",
        // <<< b6:52
        // >>> b6:53
        "counting_bounces",
        // <<< b6:53
        // >>> b6:54
        "change_blindness",
        // <<< b6:54
        // >>> b6:55
        "snarc",
        // <<< b6:55
        "visual_foraging",
    ]
    const observed = Object.entries(taskDefinitions).filter(([, definition]) => definition.distribution.measure === "observed").map(([name]) => name)
    assert.deepEqual([...observed].sort(), [...observedTasks].sort())
    assert.equal(lookup(en, "pages.rankings.title"), "Rankings and Preferences")
    assert.equal(lookup(de, "pages.rankings.title"), "Rankings und Präferenzen")
    assert.equal(lookup(en, "common.footerRankingsLink"), "Rankings and Preferences")
    for (const messages of [en, de]) {
        assert.ok(lookup(messages, "pages.rankings.directionHint.preference").length > 0)
        assert.ok(lookup(messages, "pages.rankings.directionHint.observed").length > 0)
    }
    // The owner chose the one-sentence intro by click on 2026-11-17 (rankings
    // redesign, decision 1): the long subtitle, whose last two sentences were
    // his v0.16 decision, is no longer shown. Its information now stands as
    // the hint next to the measure, on exactly the tasks it is about: a
    // preference and an observed difference are sorted by value, without
    // better or worse, and listed without medals.
    assert.equal(lookup(de, "pages.rankings.lead"), "Anonyme Klassenergebnisse aus Hochschulen, von Lehrenden veröffentlicht. Jeder Eintrag ist eine ganze Klasse, nie einzelne Studierende.")
    assert.equal(lookup(en, "pages.rankings.lead"), "Anonymous class results from universities, published by lecturers. Every entry is a whole class, never an individual student.")
    assert.match(lookup(en, "pages.rankings.directionHint.preference"), /sorted by value, no better or worse/)
    assert.match(lookup(de, "pages.rankings.directionHint.preference"), /nach Wert sortiert, kein besser oder schlechter/)
    assert.match(lookup(en, "pages.rankings.directionHint.observed"), /^observed difference, sorted by value, no better or worse$/)
    assert.match(lookup(de, "pages.rankings.directionHint.observed"), /^beobachteter Unterschied, nach Wert sortiert, kein besser oder schlechter$/)
    // the D is named an observed difference, nowhere a preference
    assert.equal(taskDefinitions.iat_flowers_insects.distribution.measure, "observed")
    for (const messages of [en, de]) assert.doesNotMatch(lookup(messages, "pages.rankings.lead"), /IAT|preference|Präferenz/i)
    // the source pins below are structural: they show that page.tsx shows the
    // lead, not the subtitle, and wires the hint and the medal-less list to
    // the task's measure; the rendered page is checked in the browser
    const page = fs.readFileSync(path.resolve(process.cwd(), "src/app/[locale]/rankings/page.tsx"), "utf8")
    assert.match(page, /\{t\("lead"\)\}/)
    assert.doesNotMatch(page, /t\("subtitle"\)/)
    // the hint follows the measure of the task, and its list has no medals
    assert.match(page, /const directionHint = t\(measure \? `directionHint\.\$\{measure\}` : `directionHint\.\$\{definition\.distribution\.betterDirection\}`\)/)
    assert.match(page, /const preference = measure === "preference" \|\| measure === "observed"/)
    assert.match(page, /<strong className="[^"]*">\{metricLabel\}<\/strong>\s*\{" · "\}\s*\{directionHint\}/)
    assert.equal((page.match(/plain=\{preference\}/g) ?? []).length, 2, "both the stacked list and the table")
})

test("the German recall pool has no near-identical forms any more: Glocke and Spiegel replace Hose and Insel", () => {
    const pool = [...SP_WORD_POOLS.de.A, ...SP_WORD_POOLS.de.B, ...SP_WORD_POOLS.de.practice]
    assert.ok(!pool.includes("Hose") && !pool.includes("Insel"))
    assert.ok(SP_WORD_POOLS.de.A.includes("Glocke") && SP_WORD_POOLS.de.A.includes("Spiegel"))
    const words = pool.map(normalizeEntry)
    for (let first = 0; first < words.length; first++) {
        for (let second = first + 1; second < words.length; second++) {
            assert.ok(!withinOneEdit(words[first], words[second]), `${pool[first]} - ${pool[second]}`)
        }
    }
})
