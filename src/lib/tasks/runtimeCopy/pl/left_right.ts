import { section, type TaskRuntimeCopyEntry } from "../types"

// Since v0.23 the runner renders English copy (LEFT_RIGHT_COPY in
// left_right.tsx) and this block translates it like every other task; the
// words LINKS and RECHTS are stimuli (LEFT_RIGHT_WORDS in codeCopyWords.ts), never keys
// here
export default {
    instructions: section({
        "Left-Right Task": "Zadanie lewo–prawo",
        // "You will see the word " LEFT " or " RIGHT "." (the words are the material's)
        "You will see the word ": "Na ekranie pojawia się słowo ",
        " or ": " lub ",
        "Respond to the meaning of the word, not where it appears on the screen.": "Reaguj na znaczenie słowa, a nie na to, gdzie pojawia się ono na ekranie."
        // the shared table says "Reaktionstasten"; this task always said "Antworttasten"
        // the colon is part of the text; the shared table says "Trials gesamt: "
    }),
    runner: section({
        "Answer what the word says, not where it appears.": "Reaguj na to, co znaczy słowo, a nie na to, gdzie się pojawia."
    }),
    summary: section({
        "Spatial Effect": "Efekt przestrzenny",
        "Corresponding RT": "RT (zgodne położenie)",
        "Non-Corresponding RT": "RT (niezgodne położenie)",
        // label of the accuracy in %, colon inside; the shared table says "Genauigkeit: "
        // "Suspect: High" / "Timeouts: OK": the label carries its colon; "Timeouts: " comes from the
        // shared table
        "OK": "OK"
    })
} satisfies TaskRuntimeCopyEntry
