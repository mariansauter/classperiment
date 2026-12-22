import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Stop Signal Task": "Compito stop-signal",
        "Most of the time you will respond to the direction of the arrow as quickly as possible.": "Nella maggior parte delle prove indica la direzione della freccia, il più velocemente possibile.",
        "On some trials a ": "In alcune prove, poco dopo la freccia, compare il segnale ",
        " signal will appear shortly after the arrow. If that happens, try to withhold your response.": ". Se succede, cerca di non rispondere.",
        " stop trials expected)": " prove stop previste)"
    }),
    summary: section(
        {
            "Approx. SSRT": "SSRT stimato",
            "Stop Success": "Stop riusciti"
        },
        {
            "Mean SSD: ": "SSD medio: "
        }
    )
} satisfies TaskRuntimeCopyEntry
