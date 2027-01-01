import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section(
        {
            "Visual Search Task": "Görsel arama görevi",
            "You will see two boxes side-by-side filled with colored shapes.": "Yan yana iki kutu görünür. Kutularda renkli şekiller vardır.",
            // segment-wise rewrite cannot move the German verb to the end
            // ("... den blauen Kreis zu finden"), so use the imperative
            "Your task is to find the ": "Aradığınız şekil: ",
            "Exactly ONE of the boxes will contain a Blue Circle. Find it as quickly as possible without making mistakes.": "Kutulardan yalnızca BİRİNDE mavi daire vardır. Hata yapmadan, olabildiğince hızlı bulun.",
            "Blue Circle": "mavi daire",
            "The task starts with a short practice block of 6 trials.": "Görev 6 denemelik kısa bir alıştırmayla başlar."
        },
        {
            "Target is on Left": "Hedef solda",
            "Target is on Right": "Hedef sağda",
            "(+6 practice)": "(+6 alıştırma)"
        }
    ),
    runner: section({
        "Target is on Left": "Hedef solda",
        "Target is on Right": "Hedef sağda"
    }),
    summary: section({
        "Feature Slope": "Özellik eğimi",
        "Conj. Slope": "Birleşim eğimi",
        "Gap Effect": "Eğim farkı",
        "ms/item": "ms/öge"
    })
} satisfies TaskRuntimeCopyEntry
