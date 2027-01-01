import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Four estimation questions": "Dört tahmin sorusu",
        "You answer four knowledge questions. For each question you first compare a given number with the value you suspect. Then you enter your own estimate. Round to whole numbers.": "Dört bilgi sorusu yanıtlarsınız. Her soruda ilk olarak, verilen bir sayıyı doğru olduğunu düşündüğünüz değerle karşılaştırın. Sonra kendi tahmininizi girin. Tam sayıya yuvarlayın.",
        "Please estimate without looking anything up, without a calculator and without talking to others. There is no time limit. You may skip any question. The given numbers and the purpose of the task are explained after the shared reveal.": "Hiçbir kaynağa bakmadan, hesap makinesi kullanmadan ve başkalarıyla konuşmadan tahmin edin. Süre sınırı yoktur. İstediğiniz soruyu atlayabilirsiniz. Verilen sayılar ve görevin amacı derste yapılacak açıklamada anlatılır.",
        "How to respond": "Nasıl yanıt verilir?",
        "Compare, then type your estimate": "Önce karşılaştırın, sonra tahmininizi yazın",
        "Total questions: 4": "Toplam soru: 4"
    }),
    runner: section({
        "Question 1 of 4": "Soru 1 / 4",
        "Smaller or larger than a given number?": "Verilen sayıdan küçük mü, büyük mü?",
        "Then your own estimate as a whole number": "Sonra tam sayı olarak kendi tahmininiz",
        "Continue to the estimate": "Tahmine geç",
        "Skip the comparison": "Karşılaştırmayı atla",
        "Confirm estimate": "Tahmini onayla",
        "Skip this estimate": "Bu tahmini atla",
        "Your answers are saved.": "Yanıtlarınız kaydedildi.",
        // material interface texts (v0.23): the German variant derives them from these keys
        "Whole numbers only; you may skip the estimate.": "Yalnızca tam sayı girin; isterseniz tahmini atlayabilirsiniz.",
        "Please enter a whole number from 1 to 999999999 without thousands separators, or skip the estimate.": "Binlik ayırıcı kullanmadan 1 ile 999999999 arasında bir tam sayı girin ya da tahmini atlayın."
    }, {
        "Question ": "Soru ",
        " of 4 · Comparison": " / 4 · Karşılaştırma",
        " of 4 · Estimate": " / 4 · Tahmin"
    }),
    summary: section({
        "Anchoring": "Çıpalama",
        "Your four estimates": "Dört tahmininiz",
        "Your estimate": "Tahmininiz",
        "skipped / not answered": "atlandı / yanıtlanmadı",
        "Number you compared with": "Karşılaştırdığınız sayı",
        "Reference value": "Referans değer",
        "The reference values are for orientation only. Accuracy and the anchoring effect are two different questions.": "Referans değerler yalnızca fikir vermek içindir. Tahminlerin doğruluğu ve çıpalama etkisi iki ayrı sorudur."
    })
} satisfies TaskRuntimeCopyEntry
