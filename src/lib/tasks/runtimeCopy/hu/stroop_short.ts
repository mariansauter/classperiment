import { section, type TaskRuntimeCopyEntry } from "../types"

// Since v0.23 the runner renders English copy (STROOP_COPY in stroop.tsx) and
// this block translates it like every other task; the colour words ROT and
// BLAU are stimuli (STROOP_WORDS in codeCopyWords.ts), never keys here
export default {
    instructions: section({
        "Stroop Task": "Stroop-feladat",
        "You will see words appear in the center of the screen.": "A képernyő közepén szavak jelennek meg.",
        "Your task is to identify the ink color of the word as quickly and accurately as possible, ignoring what the word says.": "A betűk színére reagálj, minél gyorsabban és pontosabban. A leírt szót hagyd figyelmen kívül.",
        // the shared table says "Reaktionstasten"; this task always said "Antworttasten"
        // the ink colours of the keys R and B (the letters stay)
        "Red": "Piros"
        // the colon is part of the text (French sets a narrow space before it); the shared table says
        // "Trials gesamt: ", this task always said "Gesamtzahl Trials"
    }),
    // the runner and the preview on the instructions page
    runner: section({
        "Red": "Piros",
        "Blue": "Kék"
    }),
    summary: section({
        "Stroop Effect": "Stroop-hatás"
        // label of the error rate, colon inside; the shared table says "Fehler: "
        // label of a count, colon inside; the shared table says "Verdächtig: ". "Timeout: " comes
        // from the shared table
    })
} satisfies TaskRuntimeCopyEntry
