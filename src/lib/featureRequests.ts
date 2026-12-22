import { FEATURE_REQUEST_OVERLAYS, type FeatureRequestOverlay } from "../content/featureRequests"
import type { AppLocale } from "./locale/registry"
import type { Localized } from "./locale"

// The wishlist on /requests: paradigms (and a few platform features) that
// colleagues asked for, by area, with the state of each wish. Edit this file
// when a wish arrives or is built: set `status` to "built", name the
// version, and point `taskName` at the task so the page links to it. A wish
// the platform cannot fulfil (it needs something a browser cannot measure)
// gets the status "notPlanned" and a `reason` in both languages; it stays
// on the list as a wish, in a section of its own ("Not planned", shown only
// while such a wish exists), with the reason below it. `description` is the
// wish in a sentence or two; what was built goes in `buildNote` (v0.29).
//
// Texts live here in both languages, so one entry is one place to edit;
// a further language comes as an overlay (src/content/featureRequests/,
// v0.22.0); the page chrome is in messages/*.json under pages.requests.
// No names of the colleagues who asked: the page is public and the
// repository too. `requests` counts the people who asked; `since` is the
// month of the first request.

export type FeatureRequestArea =
    | "memory"
    | "language"
    | "learning"
    | "decision"
    | "emotion"
    | "social"
    | "attention"
    | "perception"
    | "platform"

export type FeatureRequestStatus = "requested" | "planned" | "built" | "notPlanned"

type LocalizedText = Localized<string>

export interface FeatureRequestEntry {
    id: string
    area: FeatureRequestArea
    status: FeatureRequestStatus
    title: LocalizedText
    // the wish itself, in a sentence or two; what was built goes in buildNote
    description: LocalizedText
    // for a built wish: what was built and what stays open (v0.29: the
    // "Details" of a row on /requests); a wish without one shows no "Details"
    buildNote?: LocalizedText
    requests: number
    // YYYY-MM of the first request
    since: string
    // for "built": the release and the task (link to /try/<taskName>)
    builtIn?: string
    taskName?: string
    // for "notPlanned" only: why the platform cannot fulfil the wish (one
    // sentence, shown as its own line under the description)
    reason?: LocalizedText
}

export interface FeatureRequestAreaInfo {
    id: FeatureRequestArea
    label: LocalizedText
    // one line under the heading, e.g. a note that applies to the whole area
    note?: LocalizedText
}

export const FEATURE_REQUEST_AREAS: FeatureRequestAreaInfo[] = [
    {
        id: "memory",
        label: { en: "Memory", de: "Gedächtnis" }
    },
    {
        id: "language",
        label: { en: "Language", de: "Sprache" }
    },
    {
        id: "learning",
        label: { en: "Learning and conditioning", de: "Lernen und Konditionierung" }
    },
    {
        id: "decision",
        label: { en: "Judgment and decision making", de: "Urteilen und Entscheiden" },
        note: {
            en: "Many of these effects compare two groups that see different versions of a problem; they need the between-subjects design listed under platform features.",
            de: "Viele dieser Effekte vergleichen zwei Gruppen, die verschiedene Fassungen einer Aufgabe sehen; sie brauchen das Between-Subjects-Design, das unter Plattform steht."
        }
    },
    {
        id: "emotion",
        label: { en: "Emotion and motivation", de: "Emotion und Motivation" },
        note: {
            en: "Mostly cognitive paradigms with emotional stimuli; pictures need a licensed or self-made stimulus set, and several emotional picture sets are published under Creative Commons licences.",
            de: "Meist kognitive Paradigmen mit emotionalen Reizen; Bilder brauchen ein lizenziertes oder selbst erstelltes Reizmaterial, und mehrere emotionale Bildsets stehen unter Creative-Commons-Lizenzen."
        }
    },
    {
        id: "social",
        label: { en: "Social cognition", de: "Soziale Kognition" }
    },
    {
        id: "attention",
        label: { en: "Attention and cognitive control", de: "Aufmerksamkeit und kognitive Kontrolle" }
    },
    {
        id: "perception",
        label: { en: "Perception, spatial cognition and neuropsychology", de: "Wahrnehmung, räumliche Kognition und Neuropsychologie" }
    },
    {
        id: "platform",
        label: { en: "Platform features", de: "Plattform" }
    }
]

export const FEATURE_REQUESTS: FeatureRequestEntry[] = [
    // --- memory
    {
        id: "serial_position",
        area: "memory",
        status: "built",
        title: { en: "Serial position curve (free recall)", de: "Serielle Positionskurve (freier Abruf)" },
        description: {
            en: "A list of words is shown and then recalled in any order; recall by list position shows the primacy and recency effects.",
            de: "Eine Wortliste wird gezeigt und danach in beliebiger Reihenfolge abgerufen; der Abruf nach Listenposition zeigt Primacy- und Recency-Effekt."
        },
        requests: 2,
        since: "2026-10",
        builtIn: "v0.13.3",
        taskName: "serial_position"
    },
    {
        id: "sperling_partial_report",
        area: "memory",
        status: "built",
        title: { en: "Sperling's partial report (iconic memory)", de: "Sperlings Teilbericht (ikonisches Gedächtnis)" },
        description: {
            en: "A letter array is flashed, then a cue names one row; the partial report shows that more was available than the whole report suggests.",
            de: "Eine Buchstabenmatrix blitzt auf, dann nennt ein Hinweis eine Zeile; der Teilbericht zeigt, dass mehr verfügbar war, als der Gesamtbericht vermuten lässt."
        },
        buildNote: {
            en: "Built as a comparison of two cue delays: a 3 × 4 letter field for about 50 ms, a visual row arrow at once or after 1 second, and the class compares the letters reported in the right position. Whole report and tone cues are still open.",
            de: "Gebaut als Vergleich zweier Hinweisverzögerungen: ein 3 × 4-Buchstabenfeld für etwa 50 ms, ein visueller Zeilenpfeil sofort oder nach 1 Sekunde, und die Klasse vergleicht die an der richtigen Position berichteten Buchstaben. Ganzbericht und Tonhinweise sind noch offen."
        },
        requests: 1,
        since: "2026-10",
        builtIn: "v0.16.8",
        taskName: "sperling_partial_report"
    },
    {
        id: "drm_false_memory",
        area: "memory",
        status: "built",
        title: { en: "Roediger–McDermott word lists (false memory)", de: "Roediger-McDermott-Wortlisten (falsche Erinnerungen)" },
        description: {
            en: "Lists of associated words are learned; in the recognition test many are sure they saw the critical word that was never shown.",
            de: "Listen assoziierter Wörter werden gelernt; im Wiedererkennungstest sind viele sicher, das nie gezeigte kritische Wort gesehen zu haben."
        },
        buildNote: {
            en: "Built with four German theme lists of our own: everyone studies two, and the class compares the never-shown theme words after their list with those without it.",
            de: "Gebaut mit vier eigenen deutschen Themenlisten: Alle lernen zwei, und die Klasse vergleicht die nie gezeigten Themenwörter nach ihrer Liste mit denen ohne sie."
        },
        requests: 2,
        since: "2026-10",
        builtIn: "v0.16.7",
        taskName: "drm_false_recognition"
    },
    {
        id: "schema_scene_memory",
        area: "memory",
        status: "built",
        title: { en: "Schema-driven scene memory", de: "Schemagetriebenes Szenengedächtnis" },
        description: {
            en: "After a short look at a scene (an office, a kitchen), objects that fit the schema are remembered even when they were not there.",
            de: "Nach kurzem Blick auf eine Szene (ein Büro, eine Küche) werden schemapassende Objekte auch dann erinnert, wenn sie gar nicht da waren."
        },
        buildNote: {
            en: "Built with two office pictures of our own: everyone sees one for 30 s, and the class compares false recognitions of missing office-typical and missing unusual objects.",
            de: "Gebaut mit zwei eigenen Bürobildern: Alle sehen eines 30 s lang, und die Klasse vergleicht falsche Wiedererkennungen fehlender bürotypischer und fehlender ungewöhnlicher Gegenstände."
        },
        requests: 1,
        since: "2026-10",
        builtIn: "v0.17.9",
        taskName: "schema_scene_memory"
    },
    {
        id: "emotional_memory",
        area: "memory",
        status: "built",
        title: { en: "Emotional memory (word list recognition)", de: "Emotionales Gedächtnis (Wiedererkennen von Wortlisten)" },
        description: {
            en: "Emotional and neutral words from one learned list are remembered.",
            de: "Emotionale und neutrale Wörter einer gelernten Liste werden erinnert."
        },
        buildNote: {
            en: "Built as immediate free recall instead of recognition: 36 words (12 moderately threat-related, 12 related tool words, 12 unrelated neutral words), a 30-s digit task and 90 s to type the words; the class compares the share recalled per group, with the two neutral groups as a control for relatedness. An advantage of the emotional words is not promised; recognition and a longer delay stay open.",
            de: "Gebaut als sofortiger freier Abruf statt Wiedererkennen: 36 Wörter (12 mäßig bedrohungsbezogene, 12 zusammenhängende Werkzeugwörter, 12 unverbundene neutrale Wörter), eine Ziffernaufgabe von 30 s und 90 s zum Eintippen; die Klasse vergleicht den erinnerten Anteil je Gruppe, mit den beiden neutralen Gruppen als Kontrolle für den Zusammenhang. Ein Vorteil der emotionalen Wörter wird nicht versprochen; Wiedererkennen und ein längerer Behaltensabstand bleiben offen."
        },
        requests: 1,
        since: "2026-10",
        builtIn: "v0.18.8",
        taskName: "emotional_word_memory"
    },
    {
        id: "color_continuous_report",
        area: "memory",
        status: "built",
        title: { en: "Continuous colour report (working memory precision)", de: "Kontinuierlicher Farbbericht (Präzision des Arbeitsgedächtnisses)" },
        description: {
            en: "Colours are held in mind and chosen again on a colour wheel, as a companion to change detection.",
            de: "Farben werden behalten und auf einem Farbrad wieder ausgewählt, als Ergänzung zur Change Detection."
        },
        buildNote: {
            en: "Built with two or six colours: the class compares the mean deviation on the colour wheel for the two memory loads, with an error profile in 30-degree bins; no guessing rate or capacity is estimated.",
            de: "Gebaut mit zwei oder sechs Farben: Die Klasse vergleicht die mittlere Abweichung auf dem Farbrad bei beiden Gedächtnislasten, mit einem Fehlerprofil in 30-Grad-Abschnitten; eine Raterate oder Kapazität wird nicht geschätzt."
        },
        requests: 1,
        since: "2026-10",
        builtIn: "v0.16.2",
        taskName: "color_report"
    },
    {
        id: "metamemory_font_size",
        area: "memory",
        status: "built",
        title: { en: "Metamemory illusion (font size effect)", de: "Metagedächtnis-Illusion (Schriftgrößeneffekt)" },
        description: {
            en: "Words in large print often get higher judgements of learning; whether they are also remembered better is less clear.",
            de: "Groß gedruckte Wörter erhalten oft höhere Lernurteile; ob sie auch besser behalten werden, ist weniger klar."
        },
        buildNote: {
            en: "Built with 24 German words, a rating after each word and one free recall; the class compares both differences.",
            de: "Gebaut mit 24 deutschen Wörtern, einer Einschätzung nach jedem Wort und einem freien Abruf; die Klasse vergleicht beide Unterschiede."
        },
        requests: 1,
        since: "2026-10",
        builtIn: "v0.16.1",
        taskName: "font_size_jol"
    },
    {
        id: "proactive_retroactive_interference",
        area: "memory",
        status: "built",
        title: { en: "Proactive and retroactive interference", de: "Proaktive und retroaktive Interferenz" },
        description: {
            en: "Two lists of word pairs share cue words (A–B, then A–C).",
            de: "Zwei Listen von Wortpaaren teilen sich Hinweiswörter (A–B, dann A–C)."
        },
        buildNote: {
            en: "Built as a short version with mixed lists: two lists of 15 pairs shown once (4\u00a0s each), then 20 typed answers to cue words, first about the first list, then about the second; ten cue words stand in both lists with different second words, ten in only one list as the comparison. The class compares the share remembered: retroactive interference (first list) is the expected main effect but often needs about 30 people to stand out clearly; proactive interference (second list) is often small at immediate recall. Neither effect is promised.",
            de: "Gebaut als kurze Fassung mit gemischten Listen: zwei Listen mit je 15 Paaren, einmal gezeigt (je 4\u00a0s), danach 20 getippte Antworten zu Hinweiswörtern, zuerst zur ersten, dann zur zweiten Liste; zehn Hinweiswörter stehen in beiden Listen mit verschiedenen zweiten Wörtern, zehn nur in einer Liste als Vergleich. Die Klasse vergleicht den erinnerten Anteil: Die retroaktive Interferenz (erste Liste) ist der erwartete Haupteffekt, braucht aber oft etwa 30 Personen, um sich deutlich abzuheben; die proaktive Interferenz (zweite Liste) ist bei sofortigem Abruf oft klein. Keiner der beiden Effekte wird versprochen."
        },
        requests: 1,
        since: "2026-10",
        builtIn: "v0.19.1",
        taskName: "paired_associate_interference"
    },
    {
        id: "retrieval_induced_forgetting",
        area: "memory",
        status: "built",
        title: { en: "Retrieval-induced forgetting", de: "Abrufinduziertes Vergessen (Retrieval-Induced Forgetting)" },
        description: {
            en: "Category–word pairs are learned, half of the words of half of the categories are retrieved three times, and a final cued test compares the unpractised words of practised categories with matched words of unpractised categories (after Anderson, Bjork & Bjork, 1994).",
            de: "Kategorie-Wort-Paare werden gelernt, die Hälfte der Wörter der Hälfte der Kategorien wird dreimal abgerufen, und eine Schlussabfrage vergleicht die nicht geübten Wörter geübter Kategorien mit passenden Wörtern nicht geübter Kategorien (nach Anderson, Bjork & Bjork, 1994)."
        },
        buildNote: {
            en: "A short classroom version with 24 pairs, a 30-second delay and cues of category and first letter; a single class often cannot separate the effect from zero.",
            de: "Kurze Lehrfassung mit 24 Paaren, 30 Sekunden Pause und Hinweisen aus Kategorie und Anfangsbuchstabe; eine einzelne Klasse kann den Effekt oft nicht von null unterscheiden."
        },
        requests: 1,
        since: "2026-10",
        builtIn: "v0.19.2",
        taskName: "retrieval_induced_forgetting"
    },

    // --- language
    {
        id: "semantic_priming_lexical_decision",
        area: "language",
        status: "built",
        title: { en: "Semantic priming in a lexical decision task", de: "Semantisches Priming in einer lexikalischen Entscheidungsaufgabe" },
        description: {
            en: "Word or non-word? A related prime (doctor → nurse) speeds the decision (Neely, 1977). Stimuli could come from the SPAML project.",
            de: "Wort oder Nichtwort? Ein verwandter Prime (Arzt → Pflegerin) beschleunigt die Entscheidung (Neely, 1977). Stimuli könnten aus dem SPAML-Projekt stammen."
        },
        requests: 4,
        since: "2026-10",
        builtIn: "v0.13.4",
        taskName: "semantic_priming"
    },

    // --- learning
    {
        id: "color_word_contingency",
        area: "learning",
        status: "built",
        title: { en: "Colour-word contingency learning", de: "Farb-Wort-Kontingenzlernen" },
        description: {
            en: "Students classify the print colour of neutral words; each word appears mostly in one colour, and responses to the frequent pairings get faster (Schmidt et al., 2007).",
            de: "Studierende klassifizieren die Druckfarbe neutraler Wörter; jedes Wort erscheint meist in einer Farbe, und Reaktionen auf die häufigen Paarungen werden schneller (Schmidt et al., 2007)."
        },
        buildNote: {
            en: "A short question at the end asks whether anyone noticed.",
            de: "Eine kurze Frage am Ende klärt, ob jemand den Zusammenhang bemerkt hat."
        },
        requests: 2,
        since: "2026-10",
        builtIn: "v0.13.2",
        taskName: "contingency_learning"
    },
    {
        id: "valence_contingency",
        area: "learning",
        status: "built",
        title: { en: "Valence contingency learning", de: "Valenz-Kontingenzlernen" },
        description: {
            en: "Meaningless letter strings announce mostly pleasant or mostly unpleasant words; answers to frequent combinations can become faster (Schmidt & De Houwer, 2012).",
            de: "Bedeutungsarme Buchstabenfolgen kündigen meist angenehme oder meist unangenehme Wörter an; Antworten auf häufige Kombinationen können schneller werden (Schmidt & De Houwer, 2012)."
        },
        buildNote: {
            en: "Built as a reaction-time task with four own letter strings and six own words (German or English by the device language): 144 trials in three blocks, the main value the extra time in rare combinations from blocks 2 and 3, the errors on their own axis, four questions coded by the valence each string actually announced (the 2019 correction). A change in how the letter strings are evaluated is not measured (it did not replicate in Gast, Richter & Ruszpel, 2020); evaluative conditioning is its own task.",
            de: "Gebaut als Reaktionszeitaufgabe mit vier eigenen Buchstabenfolgen und sechs eigenen Wörtern (deutsch oder englisch nach der Gerätesprache): 144 Durchgänge in drei Blöcken, der Hauptwert ist die zusätzliche Zeit bei seltenen Kombinationen aus den Blöcken 2 und 3, die Fehler stehen auf eigener Achse, vier Fragen werden nach der tatsächlich angekündigten Valenz kodiert (die Korrektur von 2019). Eine Veränderung der Bewertung der Buchstabenfolgen wird nicht gemessen (sie wurde bei Gast, Richter & Ruszpel, 2020, nicht repliziert); evaluative Konditionierung ist eine eigene Aufgabe."
        },
        requests: 1,
        since: "2026-10",
        builtIn: "v0.18.4",
        taskName: "valence_contingency"
    },
    {
        id: "evaluative_conditioning",
        area: "learning",
        status: "built",
        title: { en: "Evaluative conditioning", de: "Evaluative Konditionierung" },
        description: {
            en: "Neutral stimuli that are paired with liked or disliked ones change their own rating.",
            de: "Neutrale Reize, die mit angenehmen oder unangenehmen Reizen gepaart werden, ändern ihre eigene Bewertung."
        },
        buildNote: {
            en: "Built with six made-up names and twelve German words of our own: the names are rated before and after 48 visible name-word pairings (two names with pleasant, two with unpleasant, two with neutral words, balanced across the class), then the words and six questions about the pairings; the class sees the change in the pleasantly minus the unpleasantly paired names, three before/after connections and a word check.",
            de: "Gebaut mit sechs Fantasienamen und zwölf eigenen deutschen Wörtern: Die Namen werden vor und nach 48 sichtbaren Paarungen aus Name und Wort bewertet (zwei Namen mit angenehmen, zwei mit unangenehmen, zwei mit neutralen Wörtern, über die Klasse ausgeglichen), danach die Wörter und sechs Fragen zu den Paarungen; die Klasse sieht die Veränderung der angenehm minus der unangenehm gepaarten Namen, drei Vorher-Nachher-Verbindungen und eine Wortprüfung."
        },
        requests: 1,
        since: "2026-10",
        builtIn: "v0.17.8",
        taskName: "evaluative_conditioning"
    },
    {
        id: "classical_conditioning",
        area: "learning",
        status: "built",
        title: { en: "Classical conditioning", de: "Klassische Konditionierung" },
        description: {
            en: "A demonstration of acquisition and extinction with a conditioned and an unconditioned stimulus, as far as a phone allows it.",
            de: "Eine Demonstration von Erwerb und Löschung mit einem konditionierten und einem unkonditionierten Reiz, soweit ein Handy das erlaubt."
        },
        buildNote: {
            en: "Built as explicit expectancy learning only: two own shapes announce a drawn star at different rates (12 of 16 against 4 of 16 trials), then the star stays away after both; students rate the star's probability on every trial, and the class sees the two expectancy curves over six sections and the late difference CS+ − CS−. Bodily responses are not measured: physiological conditioning, the evaluation of the outcome, tests of inhibition and a group with a truly uncontingent outcome stay open (physiological conditioning is not planned: it needs a bodily measure).",
            de: "Gebaut nur als explizites Erwartungslernen: Zwei eigene Formen kündigen einen gezeichneten Stern unterschiedlich oft an (12 von 16 gegenüber 4 von 16 Durchgängen), danach bleibt der Stern bei beiden aus; die Studierenden schätzen in jedem Durchgang die Wahrscheinlichkeit des Sterns, und die Klasse sieht die beiden Erwartungskurven über sechs Abschnitte und den späten Unterschied CS+ − CS−. Körperreaktionen werden nicht gemessen: physiologisches Konditionieren, die Bewertung des Ereignisses, Hemmungsnachweise und eine Gruppe mit wirklich unkontingentem Ereignis bleiben offen (physiologisches Konditionieren ist nicht vorgesehen: Es braucht eine Körpermessung)."
        },
        requests: 2,
        since: "2026-10",
        builtIn: "v0.18.5",
        taskName: "classical_expectancy"
    },
    {
        id: "operant_conditioning",
        area: "learning",
        status: "built",
        title: { en: "Operant conditioning", de: "Operante Konditionierung" },
        description: {
            en: "A demonstration of how reinforcement schedules shape the rate of responding.",
            de: "Eine Demonstration, wie Verstärkungspläne die Reaktionsrate formen."
        },
        buildNote: {
            en: "Built as two fixed schedules with own symbols and game points: a fixed ratio (a point for every 8th press) and a fixed interval (a point for the first press after at least 6\u00a0s), each twice in four rounds of 75\u00a0s; the class sees the press rates per rule, the first and the second experience and the presses per 15-s segment, the students their own cumulative curves. Points are programmed consequences, not proven reinforcers, and the classic curve shapes are not guaranteed; variable schedules (VR/VI) stay open as a separate variant.",
            de: "Gebaut als zwei feste Pläne mit eigenen Symbolen und Spielpunkten: feste Quote (ein Punkt für jeden achten Druck) und festes Intervall (ein Punkt für den ersten Druck nach mindestens 6\u00a0s), jeder zweimal in vier Runden zu 75\u00a0s; die Klasse sieht die Druckraten je Regel, die erste und die zweite Erfahrung und die Drucke je 15-s-Abschnitt, die Studierenden ihre eigenen kumulativen Kurven. Punkte sind programmierte Konsequenzen, keine nachgewiesenen Verstärker, und die klassischen Kurvenformen sind nicht garantiert; variable Pläne (VR/VI) bleiben als eigene Variante offen."
        },
        requests: 1,
        since: "2026-10",
        builtIn: "v0.18.6",
        taskName: "operant_fixed_schedules"
    },
    {
        id: "habituation_generalisation",
        area: "learning",
        status: "built",
        title: { en: "Habituation, sensitisation, discrimination and generalisation", de: "Habituation, Sensitivierung, Diskrimination und Generalisierung" },
        description: {
            en: "The basic learning phenomena of the second introductory course.",
            de: "Die grundlegenden Lernphänomene der Allgemeinen Psychologie II."
        },
        buildNote: {
            en: "Built: discrimination and generalisation, with a small and a large circle, one always followed by a star and the other never, then expectancy ratings for five new sizes in between; the class sees the generalisation gradient. Habituation and sensitisation followed in v0.19.5 as a task of their own with a behavioural response measure and comparison conditions (see the separate wish).",
            de: "Gebaut: Diskrimination und Generalisierung mit einem kleinen und einem großen Kreis, auf den einen folgt immer ein Stern, auf den anderen nie, danach Erwartungsratings für fünf neue Größen dazwischen; die Klasse sieht den Generalisierungsverlauf. Habituation und Sensitivierung folgten in v0.19.5 als eigene Aufgabe mit einem Verhaltensmaß und Vergleichsbedingungen (siehe eigener Wunsch)."
        },
        requests: 1,
        since: "2026-10",
        builtIn: "v0.18.12",
        taskName: "discrimination_generalization"
    },
    {
        id: "serial_reaction_time",
        area: "learning",
        status: "built",
        title: { en: "Serial reaction time task (implicit sequence learning)", de: "Serielle Reaktionszeitaufgabe (implizites Sequenzlernen)" },
        description: {
            en: "Responses to a repeating sequence of positions get faster than to a random one: skill memory without awareness of the sequence.",
            de: "Reaktionen auf eine sich wiederholende Positionsfolge werden schneller als auf eine zufällige: Fertigkeitengedächtnis ohne Wissen um die Folge."
        },
        buildNote: {
            en: "In the catalog since the first release as the Serial Reaction Time Task, a core task.",
            de: "Seit der ersten Version im Katalog als Serial-Reaction-Time-Aufgabe, eine Kernaufgabe."
        },
        requests: 1,
        since: "2026-10",
        // the first deployed release (CHANGELOG: baseline v0.2.1); the task
        // has been in the library since the initial commit
        builtIn: "v0.2.1",
        taskName: "serial_reaction_time"
    },
    {
        id: "weather_prediction",
        area: "learning",
        status: "built",
        title: { en: "Probabilistic category learning (weather prediction task)", de: "Probabilistisches Kategorienlernen (Wettervorhersage-Aufgabe)" },
        description: {
            en: "Cue cards predict rain or sunshine with some probability; the choice of the more frequent category can rise with feedback.",
            de: "Hinweiskarten sagen Regen oder Sonne mit einer gewissen Wahrscheinlichkeit voraus; die Wahl der häufigeren Kategorie kann mit Rückmeldung steigen."
        },
        buildNote: {
            en: "Built as weather prediction with four own symbols and an own table of 14 combinations: 112 predictions with feedback in four blocks; the class sees the choice of the more frequent category per block with a line per person and, separately, the hits on the actual weather. Conscious rules can contribute; the task does not isolate implicit memory.",
            de: "Gebaut als Wettervorhersage mit vier eigenen Symbolen und einer eigenen Tabelle aus 14 Kombinationen: 112 Vorhersagen mit Rückmeldung in vier Blöcken; die Klasse sieht die Wahl der häufigeren Kategorie je Block mit einer Linie je Person und getrennt davon die Treffer beim tatsächlichen Wetter. Bewusste Regeln können beitragen; die Aufgabe isoliert kein implizites Gedächtnis."
        },
        requests: 1,
        since: "2026-10",
        builtIn: "v0.17.7",
        taskName: "weather_prediction"
    },
    {
        id: "iowa_gambling",
        area: "learning",
        status: "built",
        title: { en: "Iowa Gambling Task", de: "Iowa Gambling Task" },
        description: {
            en: "Choices between card decks with different gain and loss structures; a shift towards the favourable decks can show learning from feedback.",
            de: "Wahlen zwischen Kartenstapeln mit unterschiedlichen Gewinn- und Verlustmustern; ein Wechsel zu den günstigen Stapeln kann Lernen aus Rückmeldung zeigen."
        },
        buildNote: {
            en: "Built as Four Decks, our own point-based teaching adaptation: 100 free choices between four neutral decks with own schedules in cycles of ten draws (two unfavourable and two favourable types, frequent and rare losses); the class sees the share of favourable choices per block of 20 with a line per person and the choices per deck type. No IGT2 material, norms or clinical scoring; a rise is plausible but not guaranteed.",
            de: "Gebaut als „Vier Stapel“, eine eigene punktbasierte Lehradaption: 100 freie Wahlen zwischen vier neutralen Stapeln mit eigenen Punktplänen in Zehnerzyklen (zwei ungünstige und zwei günstige Typen, häufige und seltene Verluste); die Klasse sieht den Anteil günstiger Wahlen je 20er-Block mit einer Linie je Person und die Wahlen je Stapeltyp. Kein IGT2-Material, keine Normen und keine klinische Auswertung; ein Anstieg ist plausibel, aber nicht garantiert."
        },
        requests: 1,
        since: "2026-10",
        builtIn: "v0.18.11",
        taskName: "four_deck_learning"
    },

    // --- judgment and decision making
    {
        id: "risky_lotteries",
        area: "decision",
        status: "built",
        title: { en: "Risky lotteries: risk aversion and the reflection effect", de: "Riskante Lotterien: Risikoaversion und Reflection Effect" },
        description: {
            en: "Choices between a sure amount and a gamble with the same expected value (in 50, 75 or 90 of 100 cases), for imagined gains and the same amounts as losses (after Kahneman & Tversky, 1979).",
            de: "Wahlen zwischen einem sicheren Betrag und einer Lotterie mit gleichem Erwartungswert (in 50, 75 oder 90 von 100 Fällen), bei vorgestellten Gewinnen und denselben Beträgen als Verlust (nach Kahneman & Tversky, 1979)."
        },
        buildNote: {
            en: "Many people choose the sure amount more often for gains and the gamble more often for losses; a single class shows this as a difference, not always as a majority. Loss aversion, small probabilities and real money are not included.",
            de: "Viele wählen bei Gewinnen öfter den sicheren Betrag und bei Verlusten öfter die Lotterie; eine einzelne Klasse zeigt das als Unterschied, nicht immer als Mehrheit. Verlustaversion, kleine Wahrscheinlichkeiten und echtes Geld sind nicht enthalten."
        },
        requests: 1,
        since: "2026-10",
        builtIn: "v0.20.1",
        taskName: "risky_lotteries"
    },
    {
        id: "multi_attribute_mouselab",
        area: "decision",
        status: "built",
        title: { en: "Multi-attribute decisions with information search (MouseLab)", de: "Multiattributive Entscheidungen mit Informationssuche (MouseLab)" },
        description: {
            en: "Options with several attributes hidden behind fields that are opened one at a time.",
            de: "Optionen mit mehreren Attributen hinter Feldern, die einzeln geöffnet werden."
        },
        buildNote: {
            en: "Built as four choices between rooms in a shared flat with four covered details each (rent, travel time, size, light), opened by tap or click: twice between two and twice between five rooms. The class sees how much of the information was opened with two and with five rooms and in which direction the search ran (Payne's search index beside its value for a random order).",
            de: "Gebaut als vier Wahlen zwischen WG-Zimmern mit je vier verdeckten Angaben (Miete, Weg, Größe, Licht), geöffnet per Tippen oder Klicken: zweimal zwischen zwei und zweimal zwischen fünf Zimmern. Die Klasse sieht, wie viel der Information bei zwei und bei fünf Zimmern geöffnet wurde und in welche Richtung die Suche lief (Suchindex nach Payne neben seinem Wert für zufällige Reihenfolge)."
        },
        requests: 1,
        since: "2026-10",
        builtIn: "v0.20.5",
        taskName: "mouselab_search"
    },
    {
        id: "availability",
        area: "decision",
        status: "built",
        title: { en: "Availability heuristic", de: "Verfügbarkeitsheuristik" },
        description: {
            en: "Frequency judgements follow how easily examples come to mind.",
            de: "Häufigkeitsurteile folgen dem, wie leicht einem Beispiele einfallen."
        },
        buildNote: {
            en: "Built as ease of retrieval (after Schwarz et al., 1991, in a short version): students recall three or eight everyday situations of their own, assigned at random, and then rate themselves and how easy the recall was; not an estimate of how often events occur.",
            de: "Gebaut als Leichtigkeit des Erinnerns (nach Schwarz et al., 1991, in einer Kurzfassung): Studierende erinnern drei oder acht eigene Alltagssituationen, zufällig zugeteilt, und schätzen danach sich selbst und die Leichtigkeit des Erinnerns ein; keine Schätzung, wie häufig Ereignisse vorkommen."
        },
        requests: 1,
        since: "2026-10",
        builtIn: "v0.17.4",
        taskName: "ease_of_retrieval"
    },
    {
        id: "representativeness",
        area: "decision",
        status: "built",
        title: { en: "Representativeness heuristic", de: "Repräsentativitätsheuristik" },
        description: {
            en: "Probability judgments follow similarity to a stereotype rather than base rates (for example the Linda problem).",
            de: "Wahrscheinlichkeitsurteile folgen der Ähnlichkeit mit einem Stereotyp statt den Basisraten (zum Beispiel das Linda-Problem)."
        },
        buildNote: {
            en: "Built as two conjunction cases and two base-rate cases with random assignment to the shares 30 or 70 of 100.",
            de: "Gebaut als zwei Konjunktionsfälle und zwei Basisratenfälle mit zufälliger Zuweisung zu den Anteilen 30 oder 70 von 100."
        },
        requests: 1,
        since: "2026-10",
        builtIn: "v0.14.2",
        taskName: "representativeness"
    },
    {
        id: "anchoring",
        area: "decision",
        status: "built",
        title: { en: "Anchoring", de: "Ankereffekt" },
        description: {
            en: "An arbitrary number shifts later numerical estimates towards it.",
            de: "Eine beliebige Zahl verschiebt spätere Schätzungen in ihre Richtung."
        },
        buildNote: {
            en: "Built as four estimation questions with random assignment to low or high anchors.",
            de: "Gebaut als vier Schätzfragen mit zufälliger Zuweisung zu niedrigen oder hohen Ankern."
        },
        requests: 2,
        since: "2026-10",
        builtIn: "v0.14.1",
        taskName: "anchoring"
    },
    {
        id: "illusory_truth",
        area: "decision",
        status: "built",
        title: { en: "Illusory truth effect", de: "Wahrheitseffekt" },
        description: {
            en: "Statements seen before are judged more likely to be true than new ones.",
            de: "Schon einmal gelesene Aussagen werden eher für wahr gehalten als neue."
        },
        buildNote: {
            en: "Built with 24 German astronomy statements: 12 are first rated for interest, then all 24 for truth; the class compares repeated and new false statements, true ones separately, and checks the facts after the reveal.",
            de: "Gebaut mit 24 deutschen Astronomieaussagen: 12 werden zuerst auf ihr Interesse beurteilt, danach alle 24 auf ihren Wahrheitsgehalt; die Klasse vergleicht wiederholte und neue falsche Aussagen, wahre getrennt, und prüft nach der Auflösung die Fakten."
        },
        requests: 1,
        since: "2026-10",
        builtIn: "v0.16.4",
        taskName: "truth_effect"
    },
    {
        id: "mere_exposure",
        area: "decision",
        status: "built",
        title: { en: "Mere exposure effect", de: "Effekt der Darbietungshäufigkeit (Mere Exposure)" },
        description: {
            en: "Stimuli that were shown repeatedly are liked more than new ones.",
            de: "Wiederholt gezeigte Reize werden angenehmer bewertet als neue."
        },
        buildNote: {
            en: "Built with twelve abstract shapes of our own: each person sees four of them eight times, four twice and four not at all, then rates all twelve; three material rotations balance which shapes get which frequency, and the class compares liking after eight and after no previous presentations.",
            de: "Gebaut mit zwölf eigenen abstrakten Formen: Jede Person sieht vier davon achtmal, vier zweimal und vier gar nicht und bewertet danach alle zwölf; drei Materialrotationen gleichen aus, welche Formen welche Häufigkeit erhalten, und die Klasse vergleicht das Gefallen nach acht und nach keiner vorherigen Darbietung."
        },
        requests: 1,
        since: "2026-10",
        builtIn: "v0.17.3",
        taskName: "mere_exposure"
    },
    {
        id: "assumed_similarity",
        area: "decision",
        status: "built",
        title: { en: "Assumed similarity", de: "Angenommene Ähnlichkeit" },
        description: {
            en: "People assume that others share their own attitudes and preferences more than they actually do.",
            de: "Menschen nehmen an, dass andere ihre Einstellungen und Vorlieben stärker teilen, als es der Fall ist."
        },
        buildNote: {
            en: "Built as the false consensus effect with four everyday preference questions: after each of their own choices between option A and option B, students estimate the share of A in their course; the class compares, per question, the estimates of the A-choosers and the B-choosers, with the observed share as a line.",
            de: "Gebaut als False-Consensus-Effekt mit vier Alltagsfragen zu Vorlieben: Nach jeder eigenen Wahl zwischen Option A und Option B schätzen Studierende den Anteil von A in ihrem Kurs; die Klasse vergleicht pro Frage die Schätzungen der A-Wählenden und der B-Wählenden, mit dem beobachteten Anteil als Linie."
        },
        requests: 1,
        since: "2026-10",
        builtIn: "v0.17.1",
        taskName: "false_consensus"
    },
    {
        id: "framing_loss_aversion",
        area: "decision",
        status: "built",
        title: { en: "Framing and loss aversion (Asian disease problem)", de: "Framing und Verlustaversion (Asian-Disease-Problem)" },
        description: {
            en: "The same options described as gains or as losses lead to different choices.",
            de: "Dieselben Optionen, als Gewinne oder als Verluste beschrieben, führen zu verschiedenen Entscheidungen."
        },
        buildNote: {
            en: "Built as risky-choice framing with random assignment to the gain or the loss wording; loss aversion itself stays a later module.",
            de: "Gebaut als Framing bei einer Risikoentscheidung mit zufälliger Zuweisung zur Gewinn- oder Verlustformulierung; die Verlustaversion selbst bleibt ein späteres Modul."
        },
        requests: 2,
        since: "2026-10",
        builtIn: "v0.14.0",
        taskName: "framing"
    },
    {
        id: "endowment",
        area: "decision",
        status: "built",
        title: { en: "Endowment effect", de: "Besitztumseffekt" },
        description: {
            en: "Owners demand more for an object than others are willing to pay for it.",
            de: "Wer etwas besitzt, verlangt dafür mehr, als andere zu zahlen bereit sind."
        },
        buildNote: {
            en: "Built as hypothetical valuations in the browser: every student imagines either selling or buying the same notebook, and the class compares the median prices with every answer type counted per role. The mode with real objects (keep or swap notebooks and pens actually given as presents) and a separate mere-ownership liking measure stay later modules.",
            de: "Gebaut als hypothetische Preisurteile im Browser: Jede Person stellt sich vor, dasselbe Notizbuch zu verkaufen oder zu kaufen, und die Klasse vergleicht die Medianpreise, wobei jede Antwortart je Rolle gezählt wird. Der Modus mit realen Gegenständen (tatsächlich geschenkte Notizbücher und Kugelschreiber behalten oder tauschen) und ein eigenes Gefallensmaß für Mere Ownership bleiben spätere Module."
        },
        requests: 1,
        since: "2026-10",
        builtIn: "v0.17.10",
        taskName: "endowment_hypothetical"
    },
    {
        id: "temporal_discounting",
        area: "decision",
        status: "built",
        title: { en: "Temporal discounting", de: "Zeitliche Diskontierung" },
        description: {
            en: "Choices between a smaller reward now and a larger one later; the discount curve of the class.",
            de: "Wahlen zwischen einer kleineren Belohnung jetzt und einer größeren später; die Diskontierungskurve der Klasse."
        },
        requests: 1,
        since: "2026-10",
        builtIn: "v0.13.0",
        taskName: "delay_discounting"
    },
    {
        id: "expected_value_paradoxes",
        area: "decision",
        status: "built",
        title: { en: "Expected-value paradoxes and intransitive choices", de: "Erwartungswert-Paradoxien und intransitive Entscheidungen" },
        description: {
            en: "Choice problems in which preferences violate expectation × value or are intransitive (for example the Allais paradox).",
            de: "Entscheidungsprobleme, bei denen Präferenzen Erwartung × Wert verletzen oder intransitiv sind (zum Beispiel das Allais-Paradox)."
        },
        buildNote: {
            en: "Built as two separate tasks: Two choices, the Allais paradox with one comprehension question and two hypothetical lottery choices (the class sees the 3 × 3 answer combinations, the classic pattern A and D beside the reverse switch B and C, and a resolution on the same 100 cases before the expected money values), and Repeated pair choices, the separate intransitivity variant after Tversky (1969).",
            de: "Gebaut als zwei getrennte Aufgaben: „Zwei Entscheidungen“, das Allais-Paradox mit einer Verständnisfrage und zwei hypothetischen Lotteriewahlen (die Klasse sieht die 3 × 3 Antwortkombinationen, das klassische Muster A und D neben dem umgekehrten Wechsel B und C und eine Auflösung auf denselben 100 Fällen vor den Geld-Erwartungswerten), und „Wiederholte Paarwahlen“, die getrennte Intransitivitätsvariante nach Tversky (1969)."
        },
        requests: 1,
        since: "2026-10",
        builtIn: "v0.17.2",
        taskName: "allais_choices"
    },
    {
        id: "transitive_reasoning",
        area: "decision",
        status: "built",
        title: { en: "Transitive reasoning", de: "Transitives Schlussfolgern" },
        description: {
            en: "Inferences over ordered relations (A is taller than B, B is taller than C); the symbolic distance effect in reaction times.",
            de: "Schlüsse über geordnete Relationen (A ist größer als B, B ist größer als C); der symbolische Distanzeffekt in den Reaktionszeiten."
        },
        buildNote: {
            en: "Built as transitive inference with six invented names: only the neighbouring pairs are learned with feedback until a learning criterion is reached, then untrained inner pairs are tested without feedback; the class sees the inner-pair accuracy by criterion group, the rank distance and a time comparison.",
            de: "Gebaut als transitives Schlussfolgern mit sechs Fantasienamen: Nur die benachbarten Paare werden mit Rückmeldung bis zu einem Lernkriterium gelernt, danach werden ungeübte innere Paare ohne Rückmeldung geprüft; die Klasse sieht die Genauigkeit bei den inneren Paaren nach Kriteriumsgruppe, den Rangabstand und einen Zeitvergleich."
        },
        requests: 1,
        since: "2026-10",
        builtIn: "v0.16.9",
        taskName: "transitive_inference"
    },
    {
        id: "wason_selection",
        area: "decision",
        status: "built",
        title: { en: "Wason selection task", de: "Wason-Wahlaufgabe (Selection Task)" },
        description: {
            en: "Four cards and a rule: which cards must be turned over to test the rule?",
            de: "Vier Karten und eine Regel: Welche Karten muss man umdrehen, um die Regel zu prüfen?"
        },
        buildNote: {
            en: "Built as two problems in a fixed order: first the classic vowel rule of the selection task (Wason, 1966), here with the common textbook cards E, K, 4 and 7, then a drinks rule with the same if-then form after Griggs and Cox (1982) (“if a person is drinking beer, they must be at least 18\u00a0years old”). A closing question asks whether the task was already known. The class sees the share who chose exactly the two cards needed, which cards were chosen and the difference between the two rules, also split by that answer. An answer does not count for the class when the page was hidden for 5\u00a0s or more during the problem. Reliable as long as the students have not met the task in a course yet.",
            de: "Gebaut als zwei Aufgaben in fester Reihenfolge: zuerst die klassische Vokal-Regel der Wahlaufgabe (Wason, 1966), hier mit den gängigen Lehrbuchkarten E, K, 4 und 7, danach eine Getränkeregel mit derselben Wenn-dann-Form nach Griggs und Cox (1982) („Wenn eine Person Bier trinkt, dann muss sie mindestens 18\u00a0Jahre alt sein“). Eine Schlussfrage erfasst, ob die Aufgabe schon bekannt war. Die Klasse sieht den Anteil, der genau die beiden nötigen Karten wählt, welche Karten gewählt wurden und den Unterschied zwischen beiden Regeln, auch getrennt nach dieser Angabe. Eine Antwort zählt nicht für die Klasse, wenn die Seite während der Aufgabe 5\u00a0s oder länger verborgen war. Zuverlässig, solange die Studierenden die Aufgabe noch aus keiner Veranstaltung kennen."
        },
        requests: 1,
        since: "2026-10",
        builtIn: "v0.19.3",
        taskName: "wason_selection"
    },

    // --- emotion and motivation
    {
        id: "emotional_stroop",
        area: "emotion",
        status: "built",
        title: { en: "Emotional Stroop task", de: "Emotionale Stroop-Aufgabe" },
        description: {
            en: "Naming the font colour of negative and neutral words.",
            de: "Die Schriftfarbe negativer und neutraler Wörter benennen."
        },
        buildNote: {
            en: "Built with words only, as the emotional Stroop task with four colour fields: 96 colour responses in four blocks, each block one set of six own, unnormed words (two sets of negative or threat-related words, two of neutral objects) in a balanced block order; German devices get the German words, other devices an English pool of the same structure. The class sees the response times for both word groups with a line per person and their difference, which can be small or missing in a short class round. The face-word and picture versions stay open.",
            de: "Gebaut nur mit Wörtern, als emotionale Stroop-Aufgabe mit vier Farbfeldern: 96 Farbreaktionen in vier Blöcken, jeder Block ein Satz aus sechs eigenen, nicht normierten Wörtern (zwei Sätze mit negativen beziehungsweise bedrohungsbezogenen Wörtern, zwei mit neutralen Gegenständen) in ausbalancierter Blockfolge; deutsche Geräte erhalten die deutschen Wörter, andere Geräte einen englischen Pool gleicher Struktur. Die Klasse sieht die Antwortzeiten beider Wortgruppen mit einer Linie je Person und ihren Unterschied, der in einer kurzen Klassenrunde klein sein oder fehlen kann. Die Gesicht-Wort- und die Bildfassung bleiben offen."
        },
        requests: 1,
        since: "2026-10",
        builtIn: "v0.18.2",
        taskName: "emotional_stroop"
    },
    {
        id: "emotional_dot_probe",
        area: "emotion",
        status: "built",
        title: { en: "Emotional dot-probe task", de: "Emotionale Dot-Probe-Aufgabe" },
        description: {
            en: "A probe appears where an emotional or a neutral stimulus was; the reaction time difference is read as an attentional bias.",
            de: "Ein Zielreiz erscheint dort, wo ein emotionaler oder ein neutraler Reiz war; die Reaktionszeitdifferenz wird als Aufmerksamkeitsbias gelesen."
        },
        buildNote: {
            en: "Built as Two Words and a Dot, a methods demonstration with word pairs: a negative and a neutral word of equal length, then a dot at the place of one of them, 96 trials in two blocks; the class compares the response times, the personal differences and the two block values against each other, because such difference scores are known to be unreliable. No diagnosis and no promise of an effect; picture and face versions are still open.",
            de: "Gebaut als „Zwei Wörter und ein Punkt“, eine Methodendemonstration mit Wortpaaren: ein negatives und ein neutrales Wort gleicher Länge, danach ein Punkt an der Stelle eines der beiden, 96 Durchgänge in zwei Blöcken; die Klasse vergleicht die Antwortzeiten, die persönlichen Unterschiede und die beiden Blockwerte miteinander, weil solche Differenzwerte als wenig zuverlässig gelten. Keine Diagnose und kein Effektversprechen; Bild- und Gesichtsfassungen sind noch offen."
        },
        requests: 1,
        since: "2026-10",
        builtIn: "v0.18.9",
        taskName: "emotional_dot_probe"
    },
    {
        id: "emotional_attentional_blink",
        area: "emotion",
        status: "built",
        title: { en: "Attentional blink with emotional stimuli", de: "Attentional Blink mit emotionalen Reizen" },
        description: {
            en: "An attentional blink in which the second target is emotional or neutral.",
            de: "Ein Attentional Blink, bei dem das zweite Ziel emotional oder neutral ist."
        },
        buildNote: {
            en: "Built as a word version, Two Highlighted Words: a fast stream of 18 words with two bright targets, the second a negative-emotional or a neutral word 3 or 8 positions after the first, chosen afterwards from four options each; the class compares the second word given a correct first word, negative minus neutral, at both lags. Own, unnormed German and English word lists; whether an emotional advantage shows, and whether it changes with the lag, is open. A picture version and an emotional distractor (emotion-induced blindness) are still open.",
            de: "Gebaut als Wortfassung „Zwei hervorgehobene Wörter“: eine schnelle Folge von 18 Wörtern mit zwei hellen Zielen, das zweite ein negativ-emotionales oder ein neutrales Wort 3 oder 8 Positionen nach dem ersten, danach jeweils aus vier Optionen gewählt; die Klasse vergleicht das zweite Wort bei richtigem erstem Wort, negativ-emotional minus neutral, bei beiden Abständen. Eigene, unnormierte deutsche und englische Wortlisten; ob sich ein emotionaler Vorteil zeigt und ob er sich mit dem Abstand ändert, ist offen. Eine Bildfassung und ein emotionaler Distraktor (Emotion-Induced Blindness) sind noch offen."
        },
        requests: 1,
        since: "2026-10",
        builtIn: "v0.18.3",
        taskName: "emotional_attentional_blink"
    },
    {
        id: "emotional_visual_search",
        area: "emotion",
        status: "built",
        title: { en: "Visual search with emotional faces", de: "Visuelle Suche mit emotionalen Gesichtern" },
        description: {
            en: "Searching for a face among other faces.",
            de: "Ein Gesicht unter anderen Gesichtern suchen."
        },
        buildNote: {
            en: "Built as Is the Face There? with three self-drawn schematic face symbols: a friendly-looking or an angry-looking target among neutral faces, 4 or 8 faces, the target present or absent; the class compares the search times of the two symbols. The symbols differ in the curvature of the mouth and the direction of the brows, so the direction of a difference is an observation of this drawing, not a general advantage of threat or of friendliness. A version with photographs of faces (cleared rights, identities and matched image features) is still open.",
            de: "Gebaut als „Ist das Gesicht dabei?“ mit drei selbst gezeichneten schematischen Gesichtssymbolen: ein freundlich oder ein ärgerlich wirkendes Ziel unter neutralen Gesichtern, 4 oder 8 Gesichter, das Ziel vorhanden oder nicht; die Klasse vergleicht die Suchzeiten der beiden Symbole. Die Symbole unterscheiden sich in Mundkrümmung und Brauenrichtung, daher ist die Richtung eines Unterschieds eine Beobachtung dieser Zeichnung, kein allgemeiner Vorteil von Bedrohung oder Freundlichkeit. Eine Fassung mit Gesichtsfotos (geklärte Rechte, Identitäten und angeglichene Bildmerkmale) ist noch offen."
        },
        requests: 1,
        since: "2026-10",
        builtIn: "v0.18.10",
        taskName: "emotional_face_search"
    },
    {
        id: "approach_avoidance",
        area: "emotion",
        status: "built",
        title: { en: "Approach-avoidance task", de: "Approach-Avoidance-Aufgabe" },
        description: {
            en: "Bringing positive and negative stimuli closer or moving them away.",
            de: "Positive und negative Reize heranholen oder wegbewegen."
        },
        buildNote: {
            en: "Built as a word version with keys or taps: positive and negative words are brought closer (they grow) or moved away (they shrink) by a rule that changes between two sections; the class compares the speed of the two rules. A screen adaptation without pictures and without a joystick: the zoom stands in for the pulling or pushing movement, and a difference between the rules is not promised. A picture or joystick version stays open.",
            de: "Gebaut als Wortfassung mit Tasten oder Tippen: Positive und negative Wörter werden nach einer Regel, die zwischen zwei Abschnitten wechselt, herangeholt (sie werden größer) oder wegbewegt (sie werden kleiner); die Klasse vergleicht die Geschwindigkeit der beiden Regeln. Eine Bildschirmadaptation ohne Bilder und ohne Joystick: Der Zoom steht für die Zieh- oder Schubbewegung, und ein Unterschied zwischen den Regeln wird nicht versprochen. Eine Bild- oder Joystickfassung bleibt offen."
        },
        requests: 1,
        since: "2026-10",
        builtIn: "v0.18.7",
        taskName: "approach_avoidance_zoom"
    },
    {
        id: "affective_priming",
        area: "emotion",
        status: "built",
        title: { en: "Affective (evaluative) priming", de: "Affektives (evaluatives) Priming" },
        description: {
            en: "Two evaluative stimuli in a row, words or pictures; the second is classified as positive or negative faster when the first had the same valence.",
            de: "Zwei evaluative Reize nacheinander, Wörter oder Bilder; der zweite wird schneller als positiv oder negativ eingeordnet, wenn der erste dieselbe Valenz hatte."
        },
        buildNote: {
            en: "Built with words: a fixed German word set, the key mapping balanced across the class.",
            de: "Gebaut mit Wörtern: ein fester deutscher Wortsatz, die Tastenbelegung über die Klasse ausgeglichen."
        },
        requests: 3,
        since: "2026-10",
        builtIn: "v0.16.0",
        taskName: "affective_priming"
    },

    // --- social cognition
    {
        id: "iat",
        area: "social",
        status: "built",
        title: { en: "Implicit Association Test", de: "Impliziter Assoziationstest (IAT)" },
        description: {
            en: "Sorting with combined categories (Greenwald et al., 1998); the reaction time difference between the two pairings is the IAT effect.",
            de: "Sortieren mit kombinierten Kategorien (Greenwald et al., 1998); die Reaktionszeitdifferenz zwischen den beiden Zuordnungen ist der IAT-Effekt."
        },
        buildNote: {
            en: "Built with flowers and insects: the seven-section standard procedure with a fixed German word set, the D score with error correction, start order and sides balanced across the class.",
            de: "Gebaut mit Blumen und Insekten: das Standardverfahren mit sieben Abschnitten und einem festen deutschen Wortsatz, der D-Wert mit Fehlerkorrektur, Startreihenfolge und Seiten über die Klasse ausgeglichen."
        },
        requests: 2,
        since: "2026-10",
        builtIn: "v0.16.3",
        taskName: "iat_flowers_insects"
    },
    {
        id: "affect_misattribution",
        area: "social",
        status: "built",
        title: { en: "Affect misattribution procedure", de: "Affect Misattribution Procedure (AMP)" },
        description: {
            en: "A briefly shown picture is followed by a neutral symbol that is rated as pleasant or unpleasant; the picture's valence colours the rating (Payne et al., 2005).",
            de: "Auf ein kurz gezeigtes Bild folgt ein neutrales Zeichen, das als angenehm oder unangenehm bewertet wird; die Valenz des Bildes färbt das Urteil (Payne et al., 2005)."
        },
        buildNote: {
            en: "Built with 24 OASIS photos, a grey square as the neutral prime and 68 abstract symbols of our own: 60 judgements, and the class's shares of pleasant judgements after positive, grey and negative primes.",
            de: "Gebaut mit 24 OASIS-Fotos, einer grauen Fläche als neutralem Prime und 68 eigenen abstrakten Zeichen: 60 Urteile und die Anteile angenehmer Urteile der Klasse nach positiven, grauen und negativen Primes."
        },
        requests: 1,
        since: "2026-10",
        builtIn: "v0.16.6",
        taskName: "affect_misattribution"
    },

    // --- attention and cognitive control
    {
        id: "oddball",
        area: "attention",
        status: "built",
        title: { en: "Oddball task", de: "Oddball-Aufgabe" },
        description: {
            en: "A rare target among frequent standard stimuli; responses to the rare event are typically slower and more often wrong.",
            de: "Ein seltener Zielreiz unter häufigen Standardreizen; Reaktionen auf das seltene Ereignis sind in der Regel langsamer und häufiger falsch."
        },
        buildNote: {
            en: "Built as a behavioural two-choice version with two shapes, a square and a diamond, each answered with its own key; in each part one shape is rare, in the second part the other one, so the same shape is compared when rare and when frequent. No EEG (no P300); the apparent lengthening of rare stimuli (the temporal oddball effect) is not built.",
            de: "Gebaut als Verhaltensfassung mit Zweifach-Wahl: zwei Formen, ein Quadrat und eine Raute, die beide mit ihrer eigenen Taste beantwortet werden; in jedem Teil ist eine Form selten, im zweiten Teil die andere, sodass dieselbe Form selten und häufig verglichen wird. Keine Hirnstrommessung (keine P300); die scheinbar längere Dauer seltener Reize (zeitlicher Oddball-Effekt) ist nicht gebaut."
        },
        requests: 1,
        since: "2026-10",
        builtIn: "v0.20.3",
        taskName: "oddball"
    },
    {
        id: "response_priming",
        area: "attention",
        status: "built",
        title: { en: "Response priming with arrows", de: "Response Priming mit Pfeilen" },
        description: {
            en: "A small arrow flashes briefly before a large target arrow. The large arrow is answered faster after a small arrow pointing the same way than after one pointing the other way, often even when a pattern of lines makes the small arrow hard to see.",
            de: "Ein kleiner Pfeil blitzt kurz vor einem großen Zielpfeil auf. Auf den großen Pfeil wird schneller geantwortet, wenn der kleine in dieselbe Richtung zeigte, als wenn er in die Gegenrichtung zeigte – oft auch dann, wenn ein Strichmuster den kleinen Pfeil kaum erkennbar macht."
        },
        buildNote: {
            en: "Built with Classperiment's own double arrows and line patterns: visible small arrows, masked ones with the large arrow appearing together with the pattern and, exploratory, after it, where the difference can reverse (negative compatibility effect); a short identification part shows how visible the small arrows were.",
            de: "Gebaut mit eigenen Doppelpfeilen und Strichmustern: sichtbare kleine Pfeile, maskierte, bei denen der große Pfeil zusammen mit dem Muster erscheint, und – erkundend – nach dem Muster, wobei sich der Unterschied umkehren kann (negativer Kompatibilitätseffekt); ein kurzer Erkennungsteil zeigt, wie gut die kleinen Pfeile zu sehen waren."
        },
        requests: 1,
        since: "2026-10",
        builtIn: "v0.20.7",
        taskName: "response_priming"
    },
    {
        id: "prior_entry",
        area: "attention",
        status: "built",
        title: { en: "Prior entry (temporal order vs simultaneity judgments)", de: "Prior Entry (Reihenfolge- vs. Gleichzeitigkeitsurteile)" },
        description: {
            en: "Two shapes appear almost at once, one of them in a box that was briefly marked just before; the marked one tends to seem to come first.",
            de: "Zwei Formen erscheinen fast gleichzeitig, eine davon in einem Kästchen, das kurz vorher markiert wurde; die markierte scheint eher zuerst zu kommen."
        },
        buildNote: {
            en: "Measured with the same displays in two ways: which shape came first (temporal order judgment) and whether both came at the same time (simultaneity judgment); the two can give different estimates of the shift. Visual only; the marking does not predict the order.",
            de: "Mit denselben Bildern zweimal gemessen: welche Form zuerst kam (Reihenfolgeurteil) und ob beide gleichzeitig kamen (Gleichzeitigkeitsurteil); beide können verschiedene Schätzungen der Verschiebung liefern. Rein visuell; die Markierung sagt die Reihenfolge nicht voraus."
        },
        requests: 1,
        since: "2026-10",
        builtIn: "v0.20.6",
        taskName: "prior_entry"
    },
    {
        id: "inattentional_blindness",
        area: "attention",
        status: "built",
        title: { en: "Inattentional blindness", de: "Unaufmerksamkeitsblindheit" },
        description: {
            en: "While counting how often moving shapes of one colour touch the edge of a field, many do not notice an unexpected object in plain view.",
            de: "Während man zählt, wie oft bewegte Formen einer Farbe den Rand eines Feldes berühren, bemerken viele ein unerwartetes Objekt im Blickfeld nicht."
        },
        buildNote: {
            en: "Built with our own moving shapes after the display of Most et al. (2001): half of the class counts the shapes of one colour, the other half those of the other colour, and the class compares how many in each group noticed the object.",
            de: "Gebaut mit eigenen bewegten Formen nach der Anzeige von Most et al. (2001): Die Hälfte der Klasse zählt die Formen der einen Farbe, die andere Hälfte die der anderen, und die Klasse vergleicht, wie viele in jeder Gruppe das Objekt bemerkt haben."
        },
        requests: 1,
        since: "2026-10",
        builtIn: "v0.20.4",
        taskName: "counting_bounces"
    },
    {
        id: "change_blindness",
        area: "attention",
        status: "built",
        title: { en: "Change blindness (flicker paradigm)", de: "Veränderungsblindheit (Flicker-Paradigma)" },
        description: {
            en: "A scene alternates with a changed version (one object disappears and reappears), with or without a brief grey blank between them; with the blank, finding the change typically takes many seconds, without it the change catches the eye at once.",
            de: "Eine Szene wechselt sich mit einer veränderten Fassung ab (ein Objekt verschwindet und erscheint wieder), mit oder ohne kurzes graues Leerbild dazwischen; mit Leerbild dauert das Finden meist viele Sekunden, ohne Leerbild fällt die Veränderung sofort ins Auge."
        },
        buildNote: {
            en: "Built with twelve scenes of our own drawing; changes to central objects and to marginal details are compared descriptively.",
            de: "Gebaut mit zwölf eigenen gezeichneten Szenen; Veränderungen an zentralen Objekten und an Nebensachen werden beschreibend verglichen."
        },
        requests: 1,
        since: "2026-10",
        builtIn: "v0.20.8",
        taskName: "change_blindness"
    },
    {
        id: "psychological_refractory_period",
        area: "attention",
        status: "built",
        title: { en: "Psychological refractory period (PRP)", de: "Psychologische Refraktärperiode (PRP)" },
        description: {
            en: "Two tasks in quick succession (a shape, then an arrow, each answered with its own hand); the shorter the interval between them, the slower the response to the second one: the central bottleneck of dual-task performance.",
            de: "Zwei Aufgaben kurz nacheinander (eine Form, dann ein Pfeil, je mit einer eigenen Hand beantwortet); je kürzer der Abstand zwischen ihnen, desto langsamer die Antwort auf die zweite: der zentrale Flaschenhals der Doppelaufgabe."
        },
        buildNote: {
            en: "Built with two visual tasks; a tone version is not built.",
            de: "Gebaut mit zwei visuellen Aufgaben; eine Fassung mit Ton gibt es nicht."
        },
        requests: 1,
        since: "2026-10",
        builtIn: "v0.19.4",
        taskName: "psychological_refractory_period"
    },
    {
        id: "posner_central_arrow",
        area: "attention",
        status: "built",
        title: { en: "Posner cueing with a central arrow (endogenous attention)", de: "Posner-Cueing mit zentralem Pfeil (endogene Aufmerksamkeit)" },
        description: {
            en: "The Posner cueing task with a central arrow instead of the peripheral flash, to show voluntary (endogenous) shifts of attention next to the reflexive ones.",
            de: "Die Posner-Cueing-Aufgabe mit einem zentralen Pfeil statt des peripheren Aufblinkens, um willentliche (endogene) Verlagerungen der Aufmerksamkeit neben den reflexhaften zu zeigen."
        },
        buildNote: {
            en: "Built as a setting of the Posner cueing task (Cue Type: Central (arrow)): the cross turns into an arrow that stays until the answer, 64 trials without neutral ones, and the instructions name the rule. The peripheral flash stays the default; sessions with the arrow are not ranked and not compared with the flash.",
            de: "Gebaut als Einstellung der Posner-Cueing-Aufgabe (Hinweisreiz: Zentral (Pfeil)): Das Kreuz wird zu einem Pfeil, der bis zur Antwort stehen bleibt, 64 Durchgänge ohne neutrale, und die Instruktion nennt die Regel. Das periphere Aufblinken bleibt der Standard; Sitzungen mit dem Pfeil erscheinen nicht im Ranking und werden nicht mit dem Aufblinken verglichen."
        },
        requests: 1,
        since: "2026-11",
        builtIn: "v0.29.0",
        taskName: "posner_cueing"
    },

    // --- perception, spatial cognition and neuropsychology
    {
        id: "snarc",
        area: "perception",
        status: "built",
        title: { en: "SNARC effect", de: "SNARC-Effekt" },
        description: {
            en: "Parity judgments of digits with a left and a right key: compared with the other side, small numbers are answered faster on the left and large numbers faster on the right, as if numbers lay on a mental line.",
            de: "Paritätsurteile über Ziffern mit linker und rechter Taste: Im Vergleich zur anderen Seite werden kleine Zahlen links schneller beantwortet, große rechts – als lägen Zahlen auf einem mentalen Zahlenstrahl."
        },
        buildNote: {
            en: "Built with the digits 1–9 (without 5): 160 judgments in two halves with swapped sides (keys F and J, or two thumbs on a phone), the SNARC slope per person and as the class mean. Handedness and reading direction are not asked.",
            de: "Gebaut mit den Ziffern 1–9 (ohne 5): 160 Urteile in zwei Hälften mit vertauschten Seiten (Tasten F und J oder zwei Daumen am Handy), die SNARC-Steigung je Person und als Klassenmittel. Händigkeit und Leserichtung werden nicht erfragt."
        },
        requests: 2,
        since: "2026-10",
        builtIn: "v0.20.2",
        taskName: "snarc"
    },
    {
        id: "redundant_target",
        area: "perception",
        status: "built",
        title: { en: "Redundant target effect", de: "Redundant-Target-Effekt" },
        description: {
            en: "Simple reactions to one dot or to two dots at once; two dots are answered a little faster.",
            de: "Einfache Reaktionen auf einen Punkt oder auf zwei Punkte zugleich; auf zwei Punkte wird etwas schneller reagiert."
        },
        buildNote: {
            en: "In the catalog as the Dot Reaction Task.",
            de: "Im Katalog als Punkt-Reaktionsaufgabe."
        },
        requests: 1,
        since: "2026-10",
        builtIn: "v0.12.7",
        taskName: "redundant_target"
    },
    {
        id: "gabor_psychophysics",
        area: "perception",
        status: "built",
        title: { en: "Gabor patches (contrast and orientation thresholds)", de: "Gabor-Muster (Kontrast- und Orientierungsschwellen)" },
        description: {
            en: "A psychophysical staircase with Gabor patches: the detection or discrimination threshold of the class.",
            de: "Eine psychophysische Treppenmethode mit Gabor-Mustern: die Entdeckungs- oder Unterscheidungsschwelle der Klasse."
        },
        buildNote: {
            en: "Built with fixed contrast levels: six nominal image contrasts from 1 to 32 %, 60 brief patterns tilted left or right, and the class curve of correct answers with the 50 % and 75 % lines. The orientation threshold (small angles at a clearly visible contrast) and an adaptive staircase are still open.",
            de: "Gebaut mit festen Kontraststufen: sechs nominelle Bildkontraste von 1 bis 32 %, 60 kurz gezeigte, links oder rechts geneigte Muster und die Klassenkurve der richtigen Antworten mit den Linien bei 50 % und 75 %. Die Orientierungsschwelle (kleine Winkel bei gut sichtbarem Kontrast) und eine adaptive Treppe sind noch offen."
        },
        requests: 1,
        since: "2026-10",
        builtIn: "v0.16.5",
        taskName: "gabor_contrast"
    },
    {
        id: "visual_masking",
        area: "perception",
        status: "built",
        title: { en: "Visual masking", de: "Visuelle Maskierung" },
        description: {
            en: "A target followed by a mask at varying delays; recognition as a function of the interval.",
            de: "Ein Zielreiz, gefolgt von einer Maske mit variablem Abstand; das Erkennen in Abhängigkeit vom Intervall."
        },
        buildNote: {
            en: "Built as backward pattern masking: a briefly shown T in four directions, a self-generated line mask on the same spot 0, 50 or 150 ms after the T's end, and an unmasked control; the class compares the correct identifications. Forward masking and metacontrast are still open.",
            de: "Gebaut als Rückwärtsmaskierung mit Mustermaske: ein kurz gezeigtes T in vier Richtungen, eine selbst erzeugte Linienmaske an derselben Stelle 0, 50 oder 150 ms nach dem Ende des T und eine unmaskierte Kontrolle; die Klasse vergleicht die richtig erkannten T. Vorwärtsmaskierung und Metakontrast sind noch offen."
        },
        requests: 1,
        since: "2026-10",
        builtIn: "v0.17.5",
        taskName: "visual_masking"
    },
    {
        id: "line_bisection",
        area: "perception",
        status: "built",
        title: { en: "Line bisection (pseudoneglect)", de: "Linienhalbierung (Pseudoneglect)" },
        description: {
            en: "Marking the middle of horizontal lines on a touchscreen; healthy people err slightly to the left.",
            de: "Die Mitte waagerechter Linien auf dem Touchscreen markieren; Gesunde irren leicht nach links."
        },
        buildNote: {
            en: "Built as Mark the Middle: 24 lines of three lengths at two positions on a fixed field, marked with one click or tap (mouse, touchpad, pen or touch), with the Ready button alternating between left and right; the class sees every person's signed deviation in % of the line length around the zero line, the class mean, the three lengths and the absolute inaccuracy. A keyboard version (a slider with its own starting point) is still open.",
            de: "Gebaut als „Die Mitte markieren“: 24 Linien in drei Längen an zwei Positionen auf einer festen Fläche, markiert mit einem Klick oder Tipp (Maus, Touchpad, Stift oder Touch), mit dem „Bereit“-Knopf abwechselnd links und rechts; die Klasse sieht die signierte Abweichung jeder Person in % der Linienlänge um die Nulllinie, das Klassenmittel, die drei Längen und die absolute Ungenauigkeit. Eine Tastaturfassung (ein Schieberegler mit eigenem Startpunkt) ist noch offen."
        },
        requests: 1,
        since: "2026-10",
        builtIn: "v0.17.6",
        taskName: "line_bisection"
    },
    {
        id: "cancellation_task",
        area: "perception",
        status: "built",
        title: { en: "Cancellation task", de: "Durchstreichaufgabe (Cancellation Task)" },
        description: {
            en: "Finding all targets among distractors, tapped rather than crossed out; search path and omissions as in the neglect tests.",
            de: "Alle Zielreize unter Ablenkern finden, angetippt statt durchgestrichen; Suchpfad und Auslassungen wie in den Neglect-Tests."
        },
        buildNote: {
            en: "Built as Cross Out the Circles: two own fields of 60 Landolt-like circles (20 open at the top as targets), every target and every mark tapped or clicked once, with revisits counted apart; the class sees the hit shares, the omissions left and right, the first search side and a cell map, and each student their own numbered selection path (not an eye-movement path). No clinical sheet and no norms. The Sensitive Neglect Test (Reinhart, Leonhard & Kerkhoff, 2016), a harder variant that still challenges students, is not part of it.",
            de: "Gebaut als „Kreise durchstreichen“: zwei eigene Felder mit je 60 Landolt-ähnlichen Kreisen (20 oben offene als Ziele), jedes Ziel und jede Markierung einmal angetippt oder angeklickt, Wiederbesuche getrennt gezählt; die Klasse sieht die Trefferanteile, die Auslassungen links und rechts, die erste Suchseite und eine Zellkarte, jede Person ihren eigenen nummerierten Auswahlpfad (keinen Blickpfad). Kein klinischer Testbogen und keine Normwerte. Der Sensitive Neglect Test (Reinhart, Leonhard & Kerkhoff, 2016), eine schwerere Variante, die auch Studierende noch fordert, gehört nicht dazu."
        },
        requests: 1,
        since: "2026-10",
        builtIn: "v0.18.1",
        taskName: "cancellation_task"
    },

    // --- platform features
    {
        id: "rotation_error_by_angle",
        area: "platform",
        status: "built",
        title: { en: "Mental rotation: error rate per angle", de: "Mentale Rotation: Fehlerrate pro Winkel" },
        description: {
            en: "The rotation tasks report the median reaction time per angle and the slope; the error rate should be reported per angle as well.",
            de: "Die Rotationsaufgaben liefern die Median-Reaktionszeit pro Winkel und die Steigung; die Fehlerrate soll ebenfalls pro Winkel ausgegeben werden."
        },
        buildNote: {
            en: "Both rotation tasks now show the errors per angle on the result page, as a figure under the RT curve on the dashboard and projector, and per person in the CSV.",
            de: "Beide Rotationsaufgaben zeigen die Fehler je Winkel jetzt auf der Ergebnisseite, als Grafik unter der RT-Kurve auf Dashboard und Projektor und je Person im CSV."
        },
        requests: 1,
        since: "2026-10",
        builtIn: "v0.18.18",
        taskName: "mental_rotation_objects"
    },
    {
        id: "between_subjects",
        area: "platform",
        status: "built",
        title: { en: "Between-subjects designs", de: "Between-Subjects-Designs" },
        description: {
            en: "Random assignment of the students of one session to two or more versions of a task, with the comparison of the groups on the dashboard.",
            de: "Zufällige Zuteilung der Studierenden einer Sitzung zu zwei oder mehr Fassungen einer Aufgabe, mit dem Vergleich der Gruppen auf dem Dashboard."
        },
        buildNote: {
            en: "First used by the framing task; the server also balances the material versions and orders of the other new tasks.",
            de: "Zuerst genutzt von der Framing-Aufgabe; der Server gleicht auch die Materialfassungen und Reihenfolgen der anderen neuen Aufgaben aus."
        },
        requests: 1,
        since: "2026-10",
        builtIn: "v0.14.0",
        taskName: "framing"
    },
    {
        id: "digit_span_two_per_length",
        area: "platform",
        status: "built",
        title: { en: "Digit span: two sequences per length", de: "Ziffernspanne: zwei Folgen pro Länge" },
        description: {
            en: "An option to present every list length twice, as in the standard procedure of the digit span test.",
            de: "Eine Option, jede Listenlänge zweimal zu zeigen, wie im Standardverfahren der Ziffernspanne."
        },
        requests: 1,
        since: "2026-10",
        builtIn: "v0.13.1",
        taskName: "digit_span"
    },
    {
        id: "results_by_device",
        area: "platform",
        status: "built",
        title: { en: "Results combined or by device", de: "Ergebnisse gemeinsam oder nach Gerät" },
        description: {
            en: "The dashboard shows the class results combined or separately for laptop/desktop and smartphone, from five evaluable participations per device group.",
            de: "Das Dashboard zeigt die Klassenergebnisse gemeinsam oder getrennt für Laptop/PC und Smartphone, ab fünf auswertbaren Teilnahmen je Gerätegruppe."
        },
        requests: 1,
        since: "2026-10",
        builtIn: "v0.15.0"
    },
    {
        id: "laptop_large_view",
        area: "platform",
        status: "built",
        title: { en: "Roomier task presentation on laptops", de: "Mehr Platz für Aufgaben auf Laptops" },
        description: {
            en: "Instructions, task area and results use the width of a laptop screen.",
            de: "Anleitung, Aufgabenbereich und Ergebnisse nutzen die Breite eines Laptop-Bildschirms."
        },
        buildNote: {
            en: "The stimulus sizes, distances and timings of a task stay fixed: they define the experiment, so they are not scaled with the window.",
            de: "Reizgrößen, Abstände und Zeiten einer Aufgabe bleiben fest: Sie definieren das Experiment und werden nicht mit dem Fenster skaliert."
        },
        requests: 1,
        since: "2026-10",
        builtIn: "v0.15.1"
    },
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
    {
        id: "habituation_sensitisation",
        area: "learning",
        status: "built",
        title: { en: "Habituation and sensitisation", de: "Habituation und Sensitivierung" },
        description: {
            en: "The open part of the wish for the basic learning phenomena, built as a behavioural measure without devices: how much a task-irrelevant shape at the edge slows the answer to a small arrow in the middle.",
            de: "Der offene Teil des Wunsches nach den grundlegenden Lernphänomenen, gebaut als Verhaltensmaß ohne Geräte: wie stark eine für die Aufgabe unwichtige Form am Rand die Antwort auf einen kleinen Pfeil in der Mitte verlangsamt."
        },
        buildNote: {
            en: "Part 1 repeats the same shape (the class sees the decrease in slowing, which can also contain a timing benefit), part 2 brings a new shape at new places (stimulus specificity), part 3 compares a large with a small harmless patch before the familiar shape (exploratory; the task cannot separate dishabituation from sensitisation). No physiological measures, no sounds, no startle stimulus, and no spontaneous recovery or long-term habituation.",
            de: "Teil 1 wiederholt dieselbe Form (die Klasse sieht die Abnahme der Verlangsamung, die auch einen Zeitvorteil enthalten kann), Teil 2 bringt eine neue Form an neuen Orten (Reizspezifität), Teil 3 vergleicht eine große mit einer kleinen, harmlosen Fläche vor der bekannten Form (erkundend; Dishabituation und Sensitivierung kann die Aufgabe nicht trennen). Keine physiologischen Maße, keine Töne, kein Schreckreiz, keine Spontanerholung und keine Langzeithabituation."
        },
        requests: 1,
        since: "2026-10",
        builtIn: "v0.19.5",
        taskName: "habituation_sensitisation"
    },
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

// v0.22.0: the overlays of further languages (src/content/featureRequests/)
// go into the entries' and areas' texts once, when this module loads (not on
// every read, as the brief first had it: the callers, requests/page.tsx and
// news.ts, already read through pickText, so they stay as they are; a changed
// overlay file re-evaluates this module, whose literals are then fresh). An
// empty or missing overlay text keeps the English one (pickText falls back),
// en and de are never overwritten, and an id the list does not have is
// ignored. entries and areas are always passed explicitly, so a test works on
// its own copies and never changes the shared list.
export function applyFeatureRequestOverlays(
    overlays: Partial<Record<AppLocale, FeatureRequestOverlay>>,
    entries: FeatureRequestEntry[],
    areas: FeatureRequestAreaInfo[]
): void {
    const set = (text: LocalizedText | undefined, locale: AppLocale, value: string | undefined) => {
        if (!text || locale === "en" || locale === "de" || typeof value !== "string" || value.trim() === "") return
        const target: Partial<Record<AppLocale, string>> = text
        target[locale] = value
    }
    for (const [locale, overlay] of Object.entries(overlays) as [AppLocale, FeatureRequestOverlay | undefined][]) {
        if (!overlay) continue
        for (const entry of entries) {
            const own = overlay.entries?.[entry.id]
            if (!own) continue
            set(entry.title, locale, own.title)
            set(entry.description, locale, own.description)
            set(entry.buildNote, locale, own.buildNote)
            set(entry.reason, locale, own.reason)
        }
        for (const area of areas) {
            const own = overlay.areas?.[area.id]
            if (!own) continue
            set(area.label, locale, own.label)
            set(area.note, locale, own.note)
        }
    }
}

applyFeatureRequestOverlays(FEATURE_REQUEST_OVERLAYS, FEATURE_REQUESTS, FEATURE_REQUEST_AREAS)

// The language a wishlist text actually shows in on a page of `locale` (a
// registry code): the locale when the text has its own wording there (en and
// de always; a further language through its overlay), else English, as
// pickText falls back. A page puts lang= on a text only when this differs
// from its own locale, so en and de never get the attribute.
export function featureRequestTextLocale(text: LocalizedText, locale: AppLocale): AppLocale {
    const own: Partial<Record<string, string>> = text
    return Object.prototype.hasOwnProperty.call(text, locale) && typeof own[locale] === "string" ? locale : "en"
}

export function getFeatureRequestsByArea(area: FeatureRequestArea): FeatureRequestEntry[] {
    return FEATURE_REQUESTS.filter((entry) => entry.area === area)
}

// `total` counts every wish, a not-planned one included (it was asked for,
// and the page's summary reads "{total} wishes, {built} built"); the
// statuses are counted apart, so a wish the platform cannot fulfil is never
// counted as requested or planned.
export function countFeatureRequests(entries: readonly FeatureRequestEntry[] = FEATURE_REQUESTS): {
    total: number
    requested: number
    planned: number
    built: number
    notPlanned: number
} {
    const count = (status: FeatureRequestStatus) => entries.filter((entry) => entry.status === status).length
    return {
        total: entries.length,
        requested: count("requested"),
        planned: count("planned"),
        built: count("built"),
        notPlanned: count("notPlanned")
    }
}
