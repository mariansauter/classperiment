import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Inhibition of Return": "Geri dönüşün ketlenmesi",
        "▲ Up": "▲ Yukarı",
        "▼ Down": "▼ Aşağı",
        "You will see three boxes on the screen. Keep your eyes on the center box.": "Ekranda üç kutu görünür. Gözlerinizi ortadaki kutudan ayırmayın.",
        "One of the outer boxes will briefly flash (the cue). ": "Dıştaki kutulardan biri kısa süre parlar (ipucu). ",
        "Ignore the flash": "Parlamayı dikkate almayın",
        "Shortly after the flash, a triangle (the target) appears in the left or the right box, pointing up or down.": "Parlamadan hemen sonra soldaki ya da sağdaki kutuda yukarıyı ya da aşağıyı gösteren bir üçgen (hedef) görünür.",
        "Respond as quickly as possible to the direction of the triangle; the box it appears in does not matter.": "Üçgenin yönüne göre olabildiğince hızlı yanıt verin. Üçgenin hangi kutuda göründüğü önemli değildir."
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Answer the direction of the triangle; ignore the flash and the box.": "Üçgenin yönüne göre yanıt verin. Parlamayı ve kutuyu dikkate almayın."
    }),
    summary: section({
        // established term, kept as-is in German
        "Inhibition of Return (IOR)": "Geri dönüşün ketlenmesi (IOR)",
        "Time relative difference (Cued vs Uncued)": "İpucu verilen ve verilmeyen konum arasındaki TS farkı",
        "Cued RT - Uncued RT": "İpuçlu − ipuçsuz",
        "Uncued RT": "TS (ipuçsuz)",
        "Cued RT": "TS (ipuçlu)",
        "(Slower)": "(daha yavaş)"
    })
} satisfies TaskRuntimeCopyEntry
