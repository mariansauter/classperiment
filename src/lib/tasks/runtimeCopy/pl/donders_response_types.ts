import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Donders Response Types": "Typy reakcji Dondersa",
        "You will complete three short blocks:": "Zadanie składa się z trzech krótkich bloków:",
        "Simple RT:": "Czas reakcji prostej:",
        " press J (or Space) as soon as the blue circle appears. Other keys do nothing.": " naciśnij J (lub spację), gdy tylko pojawi się niebieskie koło. Inne klawisze nie działają.",
        " tap the right (Go) button as soon as the blue circle appears. The left button does nothing.": " naciśnij prawy przycisk (Go), gdy tylko pojawi się niebieskie koło. Lewy przycisk nie działa.",
        "Go / No-Go:": "Go / No-Go:",
        " press J for the blue circle. Do not press anything for the orange circle.": " naciśnij J, gdy zobaczysz niebieskie koło. Gdy zobaczysz pomarańczowe koło, nic nie naciskaj.",
        " tap the right (Go) button for the blue circle. Do not tap anything for the orange circle.": " naciśnij prawy przycisk (Go), gdy zobaczysz niebieskie koło. Gdy zobaczysz pomarańczowe koło, nic nie naciskaj.",
        "Choice RT:": "Czas reakcji z wyborem:",
        " press F for a left arrow (<) and J for a right arrow (>).": " naciśnij F, jeśli strzałka wskazuje w lewo (<), a J, jeśli wskazuje w prawo (>).",
        " tap the left button for a left arrow (<) and the right button for a right arrow (>).": " naciśnij lewy przycisk, jeśli strzałka wskazuje w lewo (<), a prawy, jeśli wskazuje w prawo (>).",
        "Each block starts with a short practice round that is not scored.": "Każdy blok zaczyna się od krótkiego treningu, który nie wlicza się do wyniku."
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Blue circle → Go. Orange circle → do nothing.": "Niebieskie koło → Go. Pomarańczowe koło → nic nie naciskaj.",
        "< → left, > → right.": "< → lewo, > → prawo."
    }),
    summary: section(
        {
            "Choice: ": "Z wyborem: ",
            "No-Go: ": "No-Go: "
        },
        {
            // the shared "Cost: " entry is a runner entry; the result tiles need their own
            "Cost: ": "Koszt: "
        }
    )
} satisfies TaskRuntimeCopyEntry
