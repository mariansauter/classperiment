import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Visual Search Task": "Przeszukiwanie wzrokowe",
        "You will see a grid containing several shapes.": "Na ekranie pojawia się siatka z różnymi kształtami.",
        "Your task is to determine whether a ": "Zdecyduj jak najszybciej i jak najdokładniej, czy ",
        " is PRESENT or ABSENT as quickly and accurately as possible.": " JEST na ekranie, czy go NIE MA.",
        "Blue Circle": "niebieskie koło",
        "← Absent": "← Nie ma",
        "Present →": "Jest →"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Present if you see a blue circle, Absent if there is none.": "Jest, jeśli widzisz niebieskie koło. Nie ma, jeśli go nie widać."
    }),
    summary: section(
        {
            "Feature Slope": "Nachylenie: cecha",
            "Conjunction Slope": "Nachylenie: koniunkcja",
            "ms / item": "ms / element",
            "Reaction time increase per additional item": "Wzrost czasu reakcji na każdy dodatkowy element"
        },
        {
            "Error Rate: ": "Odsetek błędów: ",
            "Conjunction: ": "Koniunkcja: ",
            "Feature: ": "Cecha: "
        }
    )
} satisfies TaskRuntimeCopyEntry
