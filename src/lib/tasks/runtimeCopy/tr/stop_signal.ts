import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Stop Signal Task": "Dur sinyali görevi",
        "Most of the time you will respond to the direction of the arrow as quickly as possible.": "Denemelerin çoğunda okun yönüne göre olabildiğince hızlı yanıt verin.",
        "On some trials a ": "Bazı denemelerde okun hemen ardından ",
        " signal will appear shortly after the arrow. If that happens, try to withhold your response.": " sinyali görünür. O zaman yanıt vermemeye çalışın.",
        " stop trials expected)": " dur denemesi bekleniyor)"
    }),
    summary: section(
        {
            "Approx. SSRT": "Yaklaşık SSRT",
            "Stop Success": "Durma başarısı"
        },
        {
            "Mean SSD: ": "Ortalama SSD: "
        }
    )
} satisfies TaskRuntimeCopyEntry
