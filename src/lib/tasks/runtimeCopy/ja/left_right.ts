import { section, type TaskRuntimeCopyEntry } from "../types"

// Since v0.23 the runner renders English copy (LEFT_RIGHT_COPY in
// left_right.tsx) and this block translates it like every other task; the
// words LINKS and RECHTS are stimuli (LEFT_RIGHT_WORDS in codeCopyWords.ts), never keys
// here
export default {
    instructions: section({
        "Left-Right Task": "左右課題",
        // "You will see the word " LEFT " or " RIGHT "." (the words are the material's)
        "You will see the word ": "画面に次の単語のどちらかが表示されます： ",
        " or ": " または ",
        "Respond to the meaning of the word, not where it appears on the screen.": "単語の意味を答えてください。画面のどこに現れるかは関係ありません。"
        // the shared table says "Reaktionstasten"; this task always said "Antworttasten"
        // the colon is part of the text; the shared table says "Trials gesamt: "
    }),
    runner: section({
        "Answer what the word says, not where it appears.": "単語が現れる位置ではなく、単語の意味を答えてください。"
    }),
    summary: section({
        "Spatial Effect": "位置の効果",
        "Corresponding RT": "対応 RT",
        "Non-Corresponding RT": "非対応 RT",
        // label of the accuracy in %, colon inside; the shared table says "Genauigkeit: "
        // "Suspect: High" / "Timeouts: OK": the label carries its colon; "Timeouts: " comes from the
        // shared table
        "OK": "OK"
    })
} satisfies TaskRuntimeCopyEntry
