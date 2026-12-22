import { section, type TaskRuntimeCopyEntry } from "../types"

// Since v0.23 the runner renders English copy (LEFT_RIGHT_COPY in
// left_right.tsx) and this block translates it like every other task; the
// words LINKS and RECHTS are stimuli (LEFT_RIGHT_WORDS in codeCopyWords.ts), never keys
// here
export default {
    instructions: section({
        "Left-Right Task": "Links-Rechts-Aufgabe",
        // "You will see the word " LEFT " or " RIGHT "." (the words are the material's)
        "You will see the word ": "Du siehst das Wort ",
        " or ": " oder ",
        "Respond to the meaning of the word, not where it appears on the screen.": "Reagiere auf die Bedeutung des Wortes, nicht auf seine Position auf dem Bildschirm.",
        // the shared table says "Reaktionstasten"; this task always said "Antworttasten"
        "Response Keys": "Antworttasten",
        "Touch Buttons": "Touch-Tasten",
        "Tap the matching button beside the task area.": "Tippe auf die passende Taste neben dem Aufgabenbereich.",
        // the colon is part of the text; the shared table says "Trials gesamt: "
        "Total trials: ": "Gesamtzahl Trials: "
    }),
    runner: section({
        "Get Ready...": "Bereit machen...",
        "Answer what the word says, not where it appears.": "Reagiere auf die Bedeutung des Wortes, nicht auf seine Position."
    }),
    summary: section({
        "Spatial Effect": "Raumeffekt",
        "Corresponding RT": "Korresp. RT",
        "Non-Corresponding RT": "Nicht-korresp. RT",
        // label of the accuracy in %, colon inside; the shared table says "Genauigkeit: "
        "Acc: ": "Genau.: ",
        "Quality Flags": "Qualitätsmarker",
        // "Suspect: High" / "Timeouts: OK": the label carries its colon; "Timeouts: " comes from the
        // shared table
        "Suspect: ": "Auffällig: ",
        "High": "Hoch",
        "OK": "OK"
    })
} satisfies TaskRuntimeCopyEntry
