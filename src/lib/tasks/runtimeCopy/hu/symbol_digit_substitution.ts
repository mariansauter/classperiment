import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Symbol Digit Substitution": "Szimbólum–számjegy helyettesítés",
        "Use the visible code table to decide which digit matches the current symbol.": "A látható kódtábla alapján döntsd el, melyik számjegy tartozik az aktuális szimbólumhoz.",
        "The code table stays the same for the entire task. The mapping never changes.": "A kódtábla az egész feladat alatt ugyanaz marad. A párosítások nem változnak.",
        "Respond as quickly as you can, using the number keys or the on-screen 1-4 keypad.": "Válaszolj olyan gyorsan, ahogy csak tudsz, a számbillentyűkkel vagy a képernyőn lévő 1–4 számgombokkal.",
        "Respond as quickly as you can by tapping the on-screen 1-4 keypad beneath the symbol.": "Válaszolj olyan gyorsan, ahogy csak tudsz: koppints a szimbólum alatti 1–4 számgombok egyikére."
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Find the symbol in the code table and give the digit under it.": "Keresd meg a szimbólumot a kódtáblában, és add meg az alatta álló számjegyet."
    })
} satisfies TaskRuntimeCopyEntry
