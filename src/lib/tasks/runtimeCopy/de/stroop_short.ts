import { section, type TaskRuntimeCopyEntry } from "../types"

// Since v0.23 the runner renders English copy (STROOP_COPY in stroop.tsx) and
// this block translates it like every other task; the colour words ROT and
// BLAU are stimuli (STROOP_WORDS in codeCopyWords.ts), never keys here
export default {
    instructions: section({
        "Stroop Task": "Stroop-Aufgabe",
        "You will see words appear in the center of the screen.": "In der Mitte des Bildschirms erscheinen Wörter.",
        "Your task is to identify the ink color of the word as quickly and accurately as possible, ignoring what the word says.": "Deine Aufgabe ist es, die Farbe der Schrift so schnell und genau wie möglich zu benennen und dabei das geschriebene Wort zu ignorieren.",
        // the shared table says "Reaktionstasten"; this task always said "Antworttasten"
        "Response Keys": "Antworttasten",
        "Touch Buttons": "Touch-Tasten",
        "Tap the matching button beside the task area.": "Tippe auf die passende Taste neben dem Aufgabenbereich.",
        // the ink colours of the keys R and B (the letters stay)
        "Red": "Rot",
        "Blue": "Blau",
        // the colon is part of the text (French sets a narrow space before it); the shared table says
        // "Trials gesamt: ", this task always said "Gesamtzahl Trials"
        "Total trials: ": "Gesamtzahl Trials: "
    }),
    // the runner and the preview on the instructions page
    runner: section({
        "Red": "Rot",
        "Blue": "Blau",
        "Get Ready...": "Bereit machen..."
    }),
    summary: section({
        "Stroop Effect": "Stroop-Effekt",
        "Congr. RT": "Kongr. RT",
        "Incong. RT": "Inkongr. RT",
        // label of the error rate, colon inside; the shared table says "Fehler: "
        "Err: ": "Fehl.: ",
        "Data Quality": "Datenqualität",
        // label of a count, colon inside; the shared table says "Verdächtig: ". "Timeout: " comes
        // from the shared table
        "Suspect: ": "Auffällig: "
    })
} satisfies TaskRuntimeCopyEntry
