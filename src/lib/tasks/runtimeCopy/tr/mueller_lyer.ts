import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Mueller-Lyer Illusion": "Müller-Lyer yanılsaması",
        "You will see two horizontal lines with different arrowhead patterns.": "Uçlarında farklı ok işaretleri olan iki yatay çizgi görünür.",
        "Your task is to decide which ": "Her denemede karar verin: ",
        "central line looks longer": "Hangi yatay çizgi daha uzun görünüyor",
        ", even when they are physically similar.": "? Çizgilerin gerçek uzunlukları birbirine yakın olsa da birini seçin."
    }),
    runner: section({
        "Left": "Sol",
        "Right": "Sağ"
    }),
    summary: section({
        "Illusion Strength": "Yanılsama gücü",
        "Chose the wings-out line as longer when both were equal": "Uzunluklar eşitken okları dışa açılan çizginin daha uzun seçilme oranı",
        "Illusion vs. Reality": "Yanılsama ve gerçek",
        "Chose wings-out even when the wings-in line was truly longer": "Okları içe dönük çizgi gerçekte daha uzunken bile okları dışa açılan çizginin seçilme oranı"
    })
} satisfies TaskRuntimeCopyEntry
