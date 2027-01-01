import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Global vs Local Processing (Navon Task)": "Bütünü ve parçaları işleme (Navon görevi)",
        "You will see a large letter that is made up of smaller letters.": "Küçük boyutlu harflerden oluşan, boyutça büyük bir harf görünür.",
        "Before each trial, an instruction will tell you to focus on either the ": "Her denemeden önce hangi harfe dikkat edeceğiniz bildirilir: ",
        " letter or the ": " (boyutça büyük olan harf) ya da ",
        " letters.": " (içindeki küçük boyutlu harfler).",
        "Identify whether the letter you are focusing on is an ": "Dikkat ettiğiniz harfe göre yanıt verin: ",
        " or an ": " ya da ",
        ".": ".",
        "LARGE": "BÜYÜK",
        "SMALL": "KÜÇÜK"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "LARGE: answer the big letter. SMALL: answer the small letters.": "BÜYÜK: Boyutça büyük olan harfe göre yanıt verin. KÜÇÜK: İçindeki küçük boyutlu harflere göre yanıt verin."
    }),
    summary: section({
        "Global Precedence": "Bütünün önceliği",
        "Interference Effect": "Bozucu etki",
        "Congruent RT": "Uyumlu TS",
        "Global RT": "TS (bütün)",
        "Local RT": "TS (parça)",
        "Local RT - Global RT": "Parça − bütün",
        "Incongruent RT - Congruent RT": "Uyumsuz − uyumlu",
        "Time difference identifying Local vs Global targets": "Parça ve bütün düzeyindeki hedeflere verilen yanıtlar arasındaki süre farkı",
        "Interference from the distractor level": "Çeldirici düzeyin bozucu etkisi"
    })
} satisfies TaskRuntimeCopyEntry
