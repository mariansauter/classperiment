import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Global vs Local Processing (Navon Task)": "Globale vs. lokale Verarbeitung (Navon-Aufgabe)",
        "You will see a large letter that is made up of smaller letters.": "Du siehst einen großen Buchstaben, der aus kleineren Buchstaben besteht.",
        "Before each trial, an instruction will tell you to focus on either the ": "Vor jedem Durchgang sagt dir ein Hinweis, dass du dich entweder auf den ",
        " letter or the ": " Buchstaben oder die ",
        " letters.": " Buchstaben konzentrieren sollst.",
        "Identify whether the letter you are focusing on is an ": "Entscheide, ob der Buchstabe, auf den du dich konzentrierst, ein ",
        " or an ": " oder ein ",
        ".": " ist.",
        "LARGE": "GROSSEN",
        "SMALL": "KLEINEN"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "LARGE: answer the big letter. SMALL: answer the small letters.": "GROSS: Antworte auf den großen Buchstaben. KLEIN: Antworte auf die kleinen Buchstaben."
    }),
    summary: section({
        "Global Precedence": "Globalitätsvorsprung",
        "Interference Effect": "Interferenz-Effekt",
        "Congruent RT": "Kongruente RT",
        "Global RT": "Globale RT",
        "Local RT": "Lokale RT",
        "Local RT - Global RT": "Lokale RT - Globale RT",
        "Incongruent RT - Congruent RT": "Inkongruente RT - Kongruente RT",
        "Time difference identifying Local vs Global targets": "Zeitdifferenz zwischen lokalen und globalen Zielen",
        "Interference from the distractor level": "Interferenz durch die Distraktorebene"
    })
} satisfies TaskRuntimeCopyEntry
