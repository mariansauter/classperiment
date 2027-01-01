import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Change Detection Task": "Değişim saptama görevi",
        "You will briefly see an array of colored squares.": "Kısa süre bir grup renkli kare görünür.",
        "Then, the screen will go blank for a short moment.": "Ardından ekran kısa bir an boş kalır.",
        "Another array of squares will appear. Your task is to decide if this second array is exactly the ": "Sonra ikinci bir kare grubu görünür. Karar verin: İkinci grup ilkiyle ",
        " as the first, or if one square has a ": " mı, yoksa bir karenin rengi ",
        " color.": " mı?",
        "← Same": "← Aynı",
        "Different →": "Farklı →"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Same if every square kept its color, Different if one changed.": "Karelerin hepsinin rengi aynı kaldıysa “Aynı”, birinin rengi değiştiyse “Farklı” yanıtını verin."
    }),
    summary: section({
        "Visual WM Capacity": "Görsel ÇB kapasitesi",
        "Cowan's K Capacity": "Cowan K kapasitesi",
        "Set Size 2": "2 öge",
        "Set Size 4": "4 öge",
        "Set Size 6": "6 öge",
        "items": "öge",
        // established abbreviation, kept as-is in German
        "ACC": "doğruluk"
    })
} satisfies TaskRuntimeCopyEntry
