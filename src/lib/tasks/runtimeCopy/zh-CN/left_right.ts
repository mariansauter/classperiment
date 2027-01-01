import { section, type TaskRuntimeCopyEntry } from "../types"

// Since v0.23 the runner renders English copy (LEFT_RIGHT_COPY in
// left_right.tsx) and this block translates it like every other task; the
// words LINKS and RECHTS are stimuli (LEFT_RIGHT_WORDS in codeCopyWords.ts), never keys
// here
export default {
    instructions: section({
        "Left-Right Task": "左右任务",
        // "You will see the word " LEFT " or " RIGHT "." (the words are the material's)
        "You will see the word ": "屏幕上会出现一个字： ",
        " or ": " 或 ",
        "Respond to the meaning of the word, not where it appears on the screen.": "根据字的意思作出反应，不管它出现在屏幕的什么位置。"
        // the shared table says "Reaktionstasten"; this task always said "Antworttasten"
        // the colon is part of the text; the shared table says "Trials gesamt: "
    }),
    runner: section({
        "Answer what the word says, not where it appears.": "判断字的意思，不管它出现在哪里。"
    }),
    summary: section({
        "Spatial Effect": "空间效应",
        "Corresponding RT": "对应条件反应时",
        "Non-Corresponding RT": "不对应条件反应时",
        // label of the accuracy in %, colon inside; the shared table says "Genauigkeit: "
        // "Suspect: High" / "Timeouts: OK": the label carries its colon; "Timeouts: " comes from the
        // shared table
        "OK": "不多"
    })
} satisfies TaskRuntimeCopyEntry
