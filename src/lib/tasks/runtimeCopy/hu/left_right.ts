import { section, type TaskRuntimeCopyEntry } from "../types"

// Since v0.23 the runner renders English copy (LEFT_RIGHT_COPY in
// left_right.tsx) and this block translates it like every other task; the
// words LINKS and RECHTS are stimuli (LEFT_RIGHT_WORDS in codeCopyWords.ts), never keys
// here
export default {
    instructions: section({
        "Left-Right Task": "Bal–jobb feladat",
        // "You will see the word " LEFT " or " RIGHT "." (the words are the material's)
        "You will see the word ": "Ezt a szót látod: ",
        " or ": " vagy ",
        "Respond to the meaning of the word, not where it appears on the screen.": "A szó jelentésére reagálj. Az nem számít, hol jelenik meg a képernyőn."
        // the shared table says "Reaktionstasten"; this task always said "Antworttasten"
        // the colon is part of the text; the shared table says "Trials gesamt: "
    }),
    runner: section({
        "Answer what the word says, not where it appears.": "A szó jelentésére reagálj, nem a helyére."
    }),
    summary: section({
        "Spatial Effect": "Téri hatás",
        "Corresponding RT": "RI (egyező hely)",
        "Non-Corresponding RT": "RI (eltérő hely)",
        // label of the accuracy in %, colon inside; the shared table says "Genauigkeit: "
        // "Suspect: High" / "Timeouts: OK": the label carries its colon; "Timeouts: " comes from the
        // shared table
        "OK": "Rendben"
    })
} satisfies TaskRuntimeCopyEntry
