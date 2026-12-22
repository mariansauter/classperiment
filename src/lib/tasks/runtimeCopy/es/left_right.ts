import { section, type TaskRuntimeCopyEntry } from "../types"

// Since v0.23 the runner renders English copy (LEFT_RIGHT_COPY in
// left_right.tsx) and this block translates it like every other task; the
// words LINKS and RECHTS are stimuli (LEFT_RIGHT_WORDS in codeCopyWords.ts), never keys
// here
export default {
    instructions: section({
        "Left-Right Task": "Tarea izquierda-derecha",
        // "You will see the word " LEFT " or " RIGHT "." (the words are the material's)
        "You will see the word ": "Verás la palabra ",
        " or ": " o ",
        "Respond to the meaning of the word, not where it appears on the screen.": "Responde según el significado de la palabra, no según dónde aparece en la pantalla."
        // the shared table says "Reaktionstasten"; this task always said "Antworttasten"
        // the colon is part of the text; the shared table says "Trials gesamt: "
    }),
    runner: section({
        "Answer what the word says, not where it appears.": "Responde según el significado de la palabra, no según dónde aparece."
    }),
    summary: section({
        "Spatial Effect": "Efecto espacial",
        "Corresponding RT": "TR corresp.",
        "Non-Corresponding RT": "TR no corresp.",
        // label of the accuracy in %, colon inside; the shared table says "Genauigkeit: "
        // "Suspect: High" / "Timeouts: OK": the label carries its colon; "Timeouts: " comes from the
        // shared table
        "OK": "OK"
    })
} satisfies TaskRuntimeCopyEntry
