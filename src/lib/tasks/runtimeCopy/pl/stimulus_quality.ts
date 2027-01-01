import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Stimulus Quality": "Jakość bodźca",
        "You will see either the digit ": "Na ekranie pojawia się cyfra ",
        " or ": " albo ",
        "Some digits will be clear and some will be visually degraded. Identify the digit as quickly and accurately as you can.": "Niektóre cyfry są wyraźne, inne niewyraźne. Rozpoznaj cyfrę jak najszybciej i jak najdokładniej."
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "2 → left, 5 → right, however clear the digit looks.": "2 → lewo, 5 → prawo, niezależnie od tego, jak wyraźna jest cyfra."
    })
} satisfies TaskRuntimeCopyEntry
