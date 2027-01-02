import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Stop Signal Task": "Stopszignál-feladat",
        "Most of the time you will respond to the direction of the arrow as quickly as possible.": "A legtöbb próbában a nyíl irányára reagálj, minél gyorsabban.",
        "On some trials a ": "Egyes próbákban röviddel a nyíl után megjelenik a ",
        " signal will appear shortly after the arrow. If that happens, try to withhold your response.": " jel. Ilyenkor próbáld visszatartani a választ.",
        " stop trials expected)": " várható Stop-próba)"
    }),
    summary: section(
        {
            "Approx. SSRT": "Közelítő SSRT",
            "Stop Success": "Sikeres visszatartás"
        },
        {
            "Mean SSD: ": "Átlagos SSD: "
        }
    )
} satisfies TaskRuntimeCopyEntry
