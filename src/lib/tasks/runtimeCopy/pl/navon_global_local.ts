import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Global vs Local Processing (Navon Task)": "Przetwarzanie globalne i lokalne (litery Navona)",
        "You will see a large letter that is made up of smaller letters.": "Na ekranie pojawia się duża litera zbudowana z mniejszych liter.",
        "Before each trial, an instruction will tell you to focus on either the ": "Przed każdą próbą zobaczysz, na co masz odpowiadać: ",
        " letter or the ": " litera albo ",
        " letters.": " litery.",
        "Identify whether the letter you are focusing on is an ": "Określ, jaka to litera: ",
        " or an ": " czy ",
        ".": ".",
        "LARGE": "DUŻA",
        "SMALL": "MAŁE"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "LARGE: answer the big letter. SMALL: answer the small letters.": "DUŻA: podaj, jaka jest duża litera. MAŁE: podaj, jakie są małe litery."
    }),
    summary: section({
        "Global Precedence": "Pierwszeństwo globalne",
        "Interference Effect": "Efekt interferencji",
        "Congruent RT": "RT (zgodne)",
        "Global RT": "RT (globalne)",
        "Local RT": "RT (lokalne)",
        "Local RT - Global RT": "RT lokalne − globalne",
        "Incongruent RT - Congruent RT": "RT niezgodne − zgodne",
        "Time difference identifying Local vs Global targets": "Różnica czasu rozpoznawania celów lokalnych i globalnych",
        "Interference from the distractor level": "Interferencja ze strony ignorowanego poziomu"
    })
} satisfies TaskRuntimeCopyEntry
