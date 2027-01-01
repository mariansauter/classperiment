import { section, type TaskRuntimeCopyEntry } from "../types"

// v0.17.1: Choosing and estimating (false consensus); the specification's
// German wording with the lower-case "du"
export default {
    instructions: section({
        "Choosing and estimating": "Seçme ve tahmin etme",
        "You answer four short questions about your preferences. Each time, choose the alternative that suits you better at the moment. Then you estimate how many of the people doing this task in your course today will choose option A. Include yourself.": "Tercihlerinizle ilgili dört kısa soruyu yanıtlayın. Her seferinde şu anda size daha uygun gelen seçeneği seçin. Ardından, bugün sınıfınızda bu görevi yapanların yüzde kaçının A seçeneğini seçeceğini tahmin edin. Kendinizi de sayın.",
        "Please do not discuss your answers with others yet. You can skip a question. ": "Yanıtlarınızı şimdilik başkalarıyla konuşmayın. Bir soruyu atlayabilirsiniz. ",
        "The explanation and the results are shown after the shared reveal.": "Açıklama ve sonuçlar, derste gösterildikten sonra burada görünür.",
        "The explanation appears right after the last question.": "Açıklama, son sorudan hemen sonra görünür.",
        "How to respond": "Nasıl yanıt verilir?",
        "Choose A or B, then type a percentage": "A ya da B seçeneğini seçin, sonra bir yüzde değeri yazın",
        "Total questions: 4": "Toplam soru: 4"
    }),
    runner: section({
        "Question 1 of 4": "Soru 1 / 4",
        "A short question about your preferences": "Tercihlerinizle ilgili kısa bir soru",
        "Option A": "A seçeneği",
        "Option B": "B seçeneği",
        "Then your estimate in percent": "Ardından yüzde olarak tahmininiz",
        "Your answers so far are saved. The task continues with the next open question.": "Şimdiye kadarki yanıtlarınız kaydedildi. Görev, yanıtlanmamış bir sonraki soruyla devam ediyor.",
        "Continue to the estimate": "Tahmine geç",
        "Skip question": "Soruyu atla",
        "Your choice": "Seçiminiz",
        "0 % = nobody; 100 % = everybody": "%0 = hiç kimse; %100 = herkes",
        "Please enter a whole number from 0 to 100.": "0 ile 100 arasında bir tam sayı girin.",
        "Save estimate": "Tahmini kaydet",
        "Your answers are saved.": "Yanıtlarınız kaydedildi."
    }, {
        "Question ": "Soru ",
        " of 4": " / 4"
    }),
    summary: section({
        "False consensus: assumed similarity": "Yanlış uzlaşı etkisi: varsayılan benzerlik",
        "Your four answers": "Dört yanıtınız",
        "Your choice": "Seçiminiz",
        "skipped": "atlandı",
        "not answered": "yanıtlanmadı",
        "Your estimate for option A": "A seçeneği için tahmininiz",
        "No complete pair: this question is not in the comparison.": "Çift tamamlanmadı: Bu soru karşılaştırmaya dâhil edilmez.",
        "More people are needed to compare the choice groups.": "A ve B seçeneklerini seçen grupları karşılaştırmak için daha fazla kişi gerekiyor.",
        "Explanation": "Açıklama"
    })
} satisfies TaskRuntimeCopyEntry
