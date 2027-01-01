import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Four short judgement questions": "Dört kısa yargı sorusu",
        "You read four invented short cases. In two cases you compare statements; in two cases you give a probability in percent. Please use only the information of the respective text and answer on your own.": "Dört kısa kurgusal vaka okursunuz. İki vakada ifadeleri karşılaştırır, iki vakada yüzde olarak bir olasılık verirsiniz. Yalnızca o metindeki bilgileri kullanın ve tek başınıza yanıt verin.",
        "Statements are meant literally: additional attributes remain open when a statement does not mention them. There is no time limit. You may skip any case. The explanation follows after the shared reveal.": "İfadeleri olduğu gibi anlayın: Bir ifadede geçmeyen ek özellikler belirsiz kalır. Süre sınırı yoktur. İstediğiniz vakayı atlayabilirsiniz. Açıklama derste yapılacak.",
        "How to respond": "Nasıl yanıt verilir?",
        "Choose a statement or type a percentage": "Bir ifade seçin ya da bir yüzde değeri yazın",
        "Total cases: 4": "Toplam vaka: 4"
    }),
    runner: section({
        "Case 1 of 2": "Vaka 1 / 2",
        "Which statement is more probable?": "Hangi ifade daha olası?",
        "Statement 1": "İfade 1",
        "Statement 2": "İfade 2",
        "Both equally probable": "İkisi eşit derecede olası",
        "Then two probability questions": "Sonra iki olasılık sorusu",
        "Continue": "Devam et",
        "Confirm answer": "Yanıtı onayla",
        "Confirm probability": "Olasılığı onayla",
        "Skip this case": "Bu vakayı atla",
        "Your answers are saved.": "Yanıtlarınız kaydedildi.",
        // material interface texts (v0.23): the German variant derives them from these keys
        "Two probability questions follow now.": "Şimdi iki olasılık sorusu geliyor.",
        "Please enter a whole number from 0 to 100, or skip the case.": "0 ile 100 arasında bir tam sayı girin ya da vakayı atlayın."
    }, {
        "Part 1 · Compare statements · Case ": "1. bölüm · İfadeleri karşılaştırma · Vaka ",
        "Part 2 · Estimate probabilities · Case ": "2. bölüm · Olasılıkları tahmin etme · Vaka ",
        " of 2": " / 2"
    }),
    summary: section({
        "Representativeness: conjunction and base rates": "Temsil edicilik: birleşim ve temel oranlar",
        "Part 1: comparing statements": "1. bölüm: ifadeleri karşılaştırma",
        "Part 2: estimating probabilities": "2. bölüm: olasılıkları tahmin etme",
        "Your answer: ": "Yanıtınız: ",
        "skipped / not answered": "atlandı / yanıtlanmadı",
        "Your probability": "Verdiğiniz olasılık",
        "Share given": "Metindeki oran",
        "Deviation": "Sapma",
        "matches the share given": "metindeki oranla aynı",
        "pts": "yüzde puan"
    })
} satisfies TaskRuntimeCopyEntry
