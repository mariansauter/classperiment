import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Global vs Local Processing (Navon Task)": "Globális és lokális feldolgozás (Navon-feladat)",
        "You will see a large letter that is made up of smaller letters.": "Egy nagy betűt látsz, amely kisebb betűkből áll.",
        "Before each trial, an instruction will tell you to focus on either the ": "Minden próba előtt egy felirat mutatja, mire figyelj: ",
        " letter or the ": " (a nagy betűre) vagy ",
        " letters.": " (a kis betűkre).",
        "Identify whether the letter you are focusing on is an ": "Döntsd el, hogy az a betű, amelyre figyelsz, ",
        " or an ": " vagy ",
        ".": ".",
        "LARGE": "NAGY",
        "SMALL": "KICSI"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "LARGE: answer the big letter. SMALL: answer the small letters.": "NAGY: a nagy betűre válaszolj. KICSI: a kis betűkre válaszolj."
    }),
    summary: section({
        "Global Precedence": "Globális elsőbbség",
        "Interference Effect": "Interferenciahatás",
        "Congruent RT": "Kongruens RI",
        "Global RT": "RI (globális)",
        "Local RT": "RI (lokális)",
        "Local RT - Global RT": "RI: lokális − globális",
        "Incongruent RT - Congruent RT": "RI: inkongruens − kongruens",
        "Time difference identifying Local vs Global targets": "A reakcióidő különbsége a lokális és a globális célingerek között",
        "Interference from the distractor level": "Az elterelő szint okozta interferencia"
    })
} satisfies TaskRuntimeCopyEntry
