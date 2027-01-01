import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Signal Detection Task": "Detekcja sygnału",
        "You will see a square patch of visual static or noise, like an untuned television.": "Na ekranie pojawia się kwadratowe pole wypełnione szumem, jak w telewizorze bez sygnału.",
        "On some trials, a very faint ": "W niektórych próbach bardzo słabo widoczne ",
        " will be hidden in the center of the noise. On other trials, it is just pure noise.": " jest ukryte w środku szumu. W innych próbach jest tylko szum.",
        "Your task is to detect whether the target signal was PRESENT or ABSENT.": "Zdecyduj, czy sygnał BYŁ, czy go NIE BYŁO.",
        "Example: the target at high visibility.": "Przykład: tak wygląda cel, gdy jest dobrze widoczny.",
        "← Noise Only": "← Tylko szum",
        "Signal Present →": "Jest sygnał →"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "A faint circle in the center → Signal, only noise → Noise.": "Słabo widoczne koło na środku → Sygnał, tylko szum → Szum."
    }),
    summary: section(
        {
            "Sensitivity (d-prime)": "Czułość (d′)",
            "Criterion (c)": "Kryterium (c)"
        },
        {
            "Hit Rate: ": "Odsetek trafień: ",
            "FA Rate: ": "Odsetek FA: "
        }
    )
} satisfies TaskRuntimeCopyEntry
