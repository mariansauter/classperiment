import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Stimulus Quality": "Ingerminőség",
        "You will see either the digit ": "Minden próbában egy számjegy jelenik meg: ",
        " or ": " vagy ",
        "Some digits will be clear and some will be visually degraded. Identify the digit as quickly and accurately as you can.": "Egyes számjegyek tisztán látszanak, mások rontott minőségben. Döntsd el minél gyorsabban és pontosabban, melyik számjegyet látod."
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "2 → left, 5 → right, however clear the digit looks.": "2 → bal oldal, 5 → jobb oldal, akármilyen tisztán látszik a számjegy."
    })
} satisfies TaskRuntimeCopyEntry
