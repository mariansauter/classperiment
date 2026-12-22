import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Stimulus Quality": "Reizqualität",
        "You will see either the digit ": "Du siehst entweder die Ziffer ",
        " or ": " oder ",
        "Some digits will be clear and some will be visually degraded. Identify the digit as quickly and accurately as you can.": "Manche Ziffern sind klar, andere visuell degradiert. Identifiziere die Ziffer so schnell und genau wie möglich."
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "2 → left, 5 → right, however clear the digit looks.": "2 → links, 5 → rechts, egal wie deutlich die Ziffer ist."
    })
} satisfies TaskRuntimeCopyEntry
