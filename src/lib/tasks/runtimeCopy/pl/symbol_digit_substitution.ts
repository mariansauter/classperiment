import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Symbol Digit Substitution": "Zastępowanie symboli cyframi",
        "Use the visible code table to decide which digit matches the current symbol.": "Sprawdź w widocznej tabeli kodów, która cyfra odpowiada aktualnemu symbolowi.",
        "The code table stays the same for the entire task. The mapping never changes.": "Tabela kodów jest taka sama przez całe zadanie. Przypisanie cyfr do symboli się nie zmienia.",
        "Respond as quickly as you can, using the number keys or the on-screen 1-4 keypad.": "Odpowiadaj jak najszybciej klawiszami z cyframi albo przyciskami 1–4 na ekranie.",
        "Respond as quickly as you can by tapping the on-screen 1-4 keypad beneath the symbol.": "Odpowiadaj jak najszybciej: naciskaj przyciski 1–4 na ekranie, pod symbolem."
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Find the symbol in the code table and give the digit under it.": "Znajdź symbol w tabeli kodów i podaj cyfrę, która jest pod nim."
    })
} satisfies TaskRuntimeCopyEntry
