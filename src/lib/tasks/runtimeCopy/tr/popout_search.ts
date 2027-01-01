import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Visual Search Task": "Görsel arama görevi",
        "You will see a grid containing several shapes.": "Ekranda çeşitli şekiller görünür.",
        "Your task is to determine whether a ": "Ekranda ",
        " is PRESENT or ABSENT as quickly and accurately as possible.": " var mı, yok mu? Olabildiğince hızlı ve doğru yanıt verin.",
        "Blue Circle": "mavi daire",
        "← Absent": "← Yok",
        "Present →": "Var →"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Present if you see a blue circle, Absent if there is none.": "Mavi daire görüyorsanız “Var”, görmüyorsanız “Yok” yanıtını verin."
    }),
    summary: section(
        {
            "Feature Slope": "Özellik eğimi",
            "Conjunction Slope": "Birleşim eğimi",
            "ms / item": "ms/öge",
            "Reaction time increase per additional item": "Eklenen her öge için tepki süresindeki artış"
        },
        {
            "Error Rate: ": "Hata oranı: ",
            "Conjunction: ": "Birleşim: ",
            "Feature: ": "Özellik: "
        }
    )
} satisfies TaskRuntimeCopyEntry
