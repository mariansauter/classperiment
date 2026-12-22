import { section, type TaskRuntimeCopyEntry } from "../types"

// Since v0.23 the runner renders English copy (STROOP_COPY in stroop.tsx) and
// this block translates it like every other task; the colour words ROT and
// BLAU are stimuli (STROOP_WORDS in codeCopyWords.ts), never keys here
export default {
    instructions: section({
        "Stroop Task": "Tarefa de Stroop",
        "You will see words appear in the center of the screen.": "No centro da tela aparecem palavras.",
        "Your task is to identify the ink color of the word as quickly and accurately as possible, ignoring what the word says.": "Indique a cor em que a palavra está escrita, o mais rápido possível, tentando não errar. Ignore o que a palavra diz.",
        // the shared table says "Reaktionstasten"; this task always said "Antworttasten"
        // the ink colours of the keys R and B (the letters stay)
        "Red": "Vermelho"
        // the colon is part of the text (French sets a narrow space before it); the shared table says
        // "Trials gesamt: ", this task always said "Gesamtzahl Trials"
    }),
    // the runner and the preview on the instructions page
    runner: section({
        "Red": "Vermelho",
        "Blue": "Azul"
    }),
    summary: section({
        "Stroop Effect": "Efeito Stroop"
        // label of the error rate, colon inside; the shared table says "Fehler: "
        // label of a count, colon inside; the shared table says "Verdächtig: ". "Timeout: " comes
        // from the shared table
    })
} satisfies TaskRuntimeCopyEntry
