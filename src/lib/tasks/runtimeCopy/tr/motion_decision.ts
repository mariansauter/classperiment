import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Perceptual Decision Task": "Algısal karar görevi",
        "You will see a cloud of moving dots.": "Ekranda hareket eden bir nokta bulutu görünür.",
        "Some of the dots randomly jump around, but a portion of them are moving ": "Noktaların bir kısmı rastgele hareket eder, bir kısmı ise ",
        "together": "birlikte",
        " either to the LEFT or to the RIGHT.": " SOLA ya da SAĞA doğru hareket eder.",
        "Your task is to determine the main direction of the moving wind or flow as quickly and accurately as possible.": "Noktaların genel olarak hangi yöne hareket ettiğine olabildiğince hızlı ve doğru karar verin.",
        "Sometimes it will be very obvious.": "Bazen yön çok açıktır.",
        "Other times it will be very difficult to tell. Trust your gut.": "Bazen de yönü ayırt etmek çok zordur. O zaman içinizden gelen yanıtı verin.",
        "← Left": "← Sol",
        "Right →": "Sağ →"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Answer the direction the dots move together in, left or right.": "Noktaların birlikte hareket ettiği yöne göre yanıt verin: sol ya da sağ."
    }),
    summary: section({
        "Accuracy / Coherence Unit": "Tutarlılık birimi başına doğruluk",
        "Psychometric Slope (% Accuracy / % Coherence)": "Psikometrik eğim (% doğruluk / % tutarlılık)",
        "5% Coherence": "%5 tutarlılık",
        "15% Coherence": "%15 tutarlılık",
        "30% Coherence": "%30 tutarlılık"
    })
} satisfies TaskRuntimeCopyEntry
