import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Word or Nonword?": "Kelime mi, değil mi?",
        "You will briefly see two strings of letters, one after the other. Decide only for the second string whether it is a real word.": "Kısa aralıklarla art arda iki harf dizisi görünür. Yalnızca ikinci dizinin gerçek bir kelime olup olmadığına karar verin.",
        "Look at the plus sign in the middle. First a word appears briefly, then the string you respond to. Choose Word if this second string is a real word. Choose Nonword if it is not a real word. Respond as fast and as accurately as you can. There is nothing to remember.": "Ortadaki artı işaretine bakın. Önce kısa süre bir kelime, sonra yanıt vereceğiniz harf dizisi görünür. Bu ikinci dizi gerçek bir kelimeyse “Kelime”, değilse “Uydurma kelime” yanıtını verin. Olabildiğince hızlı ve doğru yanıt verin. Aklınızda bir şey tutmanız gerekmez.",
        "Use the left button for Word and the right button for Nonword.": "“Kelime” için soldaki, “Uydurma kelime” için sağdaki düğmeyi kullanın.",
        "Place one finger on F for Word and one on J for Nonword.": "“Kelime” için bir parmağınızı F tuşuna, “Uydurma kelime” için bir parmağınızı J tuşuna koyun.",
        "First come 12 practice trials with feedback. Then 96 test trials follow.": "Önce geri bildirimli 12 alıştırma denemesi gelir. Ardından 96 asıl deneme yapılır.",
        "Total trials: 96 in 3 blocks": "Toplam deneme: 96 (3 blok)",
        "Word": "Kelime", "Nonword": "Uydurma kelime", "Left": "Sol", "Right": "Sağ",
        // the example of the preview: a word, then a nonword (in neither material)
        "pillow": "yastık", "marpel": "mardak"
    }),
    runner: section({
        "First come 12 practice trials with feedback. Then 96 test trials follow.": "Önce geri bildirimli 12 alıştırma denemesi gelir. Ardından 96 asıl deneme yapılır.",
        "Start practice": "Alıştırmayı başlat",
        "Skip today": "Bugünlük atla",
        "Practice": "Alıştırma",
        "Correct": "Doğru",
        "Too slow": "Çok yavaş",
        "Wrong – word": "Yanlış: kelime",
        "Wrong – nonword": "Yanlış: uydurma kelime",
        "The task paused while the page was in the background. Continue when you are ready.": "Sayfa arka planda kaldığı için görev duraklatıldı. Hazır olduğunuzda devam edin.",
        "The practice is over. In the test there is no feedback after single answers. The keys and buttons stay the same.": "Alıştırma bitti. Asıl denemelerde tek tek yanıtlardan sonra geri bildirim verilmez. Tuşlar ve düğmeler aynı kalır.",
        "Start test": "Asıl görevi başlat",
        "Please check the mapping: F / left means Word; J / right means Nonword.": "Tuş atamalarını kontrol edin. F / sol: Kelime. J / sağ: Uydurma kelime.",
        "Repeat practice once": "Alıştırmayı bir kez tekrarla",
        "The task does not fit safely today. You can follow the class discussion.": "Bu görev bugün için uygun değil. Sınıftaki tartışmayı izleyebilirsiniz.",
        "Short break. Continue when you are ready.": "Kısa ara. Hazır olduğunuzda devam edin.",
        "Continue": "Devam et",
        "Done. Thank you.": "Bitti. Teşekkürler.",
        "Word": "Kelime", "Nonword": "Uydurma kelime", "Left": "Sol", "Right": "Sağ",
        // the example of the preview: a word, then a nonword (in neither material)
        "pillow": "yastık", "marpel": "mardak",
        "Block ": "Blok ",
        " of 3": " / 3",
        " of 96": " / 96",
        " of 12": " / 12",
        "Trial ": "Deneme "
    }),
    summary: section({
        "Semantic priming": "Anlamsal hazırlama",
        "Priming effect": "Hazırlama etkisi",
        "unrelated − related": "ilişkisiz − ilişkili",
        "run skipped": "görev atlandı",
        "practice not passed": "alıştırma geçilemedi",
        "too few usable responses": "kullanılabilir yanıt çok az",
        "accuracy below 80 %": "doğruluk %80’in altında",
        "Related": "İlişkili",
        "Unrelated": "İlişkisiz",
        "Accuracy": "Doğruluk",
        "Accuracy:": "Doğruluk:",
        "Nonwords": "Uydurma kelimeler",
        "Overall accuracy": "Genel doğruluk",
        "Timeouts: ": "Süre aşımı: "
    })
} satisfies TaskRuntimeCopyEntry
