import { section, type TaskRuntimeCopyEntry } from "../types"

// Since v0.23 the runner renders English copy (STROOP_COPY in stroop.tsx) and
// this block translates it like every other task; the colour words ROT and
// BLAU are stimuli (STROOP_WORDS in codeCopyWords.ts), never keys here
export default {
    instructions: section({
        "Stroop Task": "Stroop görevi",
        "You will see words appear in the center of the screen.": "Ekranın ortasında kelimeler görünür.",
        "Your task is to identify the ink color of the word as quickly and accurately as possible, ignoring what the word says.": "Harflerin rengine göre olabildiğince hızlı ve doğru yanıt verin. Yazılan kelimeyi dikkate almayın.",
        // the shared table says "Reaktionstasten"; this task always said "Antworttasten"
        // the ink colours of the keys R and B (the letters stay)
        "Red": "Kırmızı"
        // the colon is part of the text (French sets a narrow space before it); the shared table says
        // "Trials gesamt: ", this task always said "Gesamtzahl Trials"
    }),
    // the runner and the preview on the instructions page
    runner: section({
        "Red": "Kırmızı",
        "Blue": "Mavi"
    }),
    summary: section({
        "Stroop Effect": "Stroop etkisi"
        // label of the error rate, colon inside; the shared table says "Fehler: "
        // label of a count, colon inside; the shared table says "Verdächtig: ". "Timeout: " comes
        // from the shared table
    })
} satisfies TaskRuntimeCopyEntry
