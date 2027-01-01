import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Simon Task": "Zadanie Simona",
        "You will see a colored circle appear on either the left or right side of the screen.": "Po lewej lub po prawej stronie ekranu pojawia się kolorowe koło.",
        "Your task is to respond to the ": "Reaguj na ",
        "COLOR": "KOLOR",
        " of the circle as quickly and accurately as possible, while ignoring where it appears.": " koła jak najszybciej i jak najdokładniej. Ignoruj to, gdzie koło się pojawia.",
        " Blue": " Niebieski",
        " Green": " Zielony"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Blue → left, green → right, wherever the circle appears.": "Niebieski → lewo, zielony → prawo, bez względu na to, gdzie pojawia się koło."
    })
} satisfies TaskRuntimeCopyEntry
