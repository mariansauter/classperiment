import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Stop Signal Task": "Zadanie z sygnałem stop",
        "Most of the time you will respond to the direction of the arrow as quickly as possible.": "W większości prób reaguj jak najszybciej na kierunek strzałki.",
        "On some trials a ": "W niektórych próbach sygnał ",
        " signal will appear shortly after the arrow. If that happens, try to withhold your response.": " pojawia się tuż po strzałce. Postaraj się wtedy powstrzymać reakcję.",
        " stop trials expected)": " z sygnałem stop)"
    }),
    summary: section(
        {
            "Approx. SSRT": "Przybliżony SSRT",
            "Stop Success": "Udane zatrzymania"
        },
        {
            "Mean SSD: ": "Średnie SSD: "
        }
    )
} satisfies TaskRuntimeCopyEntry
