import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    // the introduction, the question, the cards and the teaching sentence
    // come from the material in the device's language
    // (repeatedPairChoicesMaterials.ts); these are the runner's own words
    instructions: section({
        "Repeated pair choices": "Tekrarlanan ikili seçimler",
        "First comes one question about chances. Then choose one of the two offers, “Both equally attractive” or “Skip this decision”, and confirm with “Save decision”. There is no time limit, no feedback and no going back to an earlier decision. You can take a short break between the four sections.": "Önce olasılıklarla ilgili bir soru gelir. Sonra iki tekliften birini, “İkisi de eşit derecede çekici” ya da “Bu kararı atla” yanıtını seçin ve “Kararı kaydet” düğmesiyle onaylayın. Süre sınırı ve geri bildirim yoktur, önceki bir karara geri dönülemez. Dört kısım arasında kısa aralar verebilirsiniz.",
        "One question, then 40 decisions in four sections of ten": "Bir soru, sonra onarlık dört kısımda 40 karar",
        // the interface texts the material module holds (repeatedPairChoicesMaterials.ts): German from here since v0.23
        "You compare two imagined offers several times. Each offer can pay out an amount of money once, or €0 otherwise. No money is paid out. Decide afresh for each comparison which offer you would rather have, or choose “both equally attractive”. Offers can appear again. The results appear once they are released to the whole class.": "Varsayımsal teklifleri ikişer ikişer, birçok kez karşılaştırın. Her teklif bir kez ya bir tutar ya da 0 € kazandırabilir. Gerçekte para ödenmez. Her karşılaştırmada hangi teklifi tercih edeceğinize yeniden karar verin ya da “İkisi de eşit derecede çekici” yanıtını seçin. Teklifler yeniden görünebilir. Sonuçlar, derste gösterildikten sonra burada görünür."
    }),
    runner: section({
        // the example on the instructions page
        "Two offers per comparison": "Her karşılaştırmada iki teklif",
        // the comprehension question (its text is the material's)
        "Before the decisions: one question": "Kararlardan önce bir soru",
        "Save answer": "Yanıtı kaydet",
        "Skip this question": "Bu soruyu atla",
        // the specification's answers and button
        "Both equally attractive": "İkisi de eşit derecede çekici",
        "Skip this decision": "Bu kararı atla",
        "Save decision": "Kararı kaydet",
        // "Decision 7 of 40 · Section 1 of 4"
        "Decision ": "Karar ",
        " of 40": " / 40",
        "Section ": "Kısım ",
        " of 4": " / 4",
        // the voluntary pause between two sections
        " of 4 is complete. You can take a short break here. Continue when you are ready.": " / 4 tamamlandı. Burada kısa bir ara verebilirsiniz. Hazır olduğunuzda devam edin.",
        "Continue": "Devam et",
        "Your decisions are saved.": "Kararlarınız kaydedildi.",
        // the interface texts the material module holds (repeatedPairChoicesMaterials.ts): German from here since v0.23
        "Thank you. This run ends here; no decisions will be evaluated.": "Teşekkürler. Görev burada bitiyor. Analiz edilecek bir karar olmayacak."
    }),
    summary: section({
        "Intransitivity: repeated pair choices (after Tversky, 1969)": "Geçişsizlik: tekrarlanan ikili seçimler (Tversky, 1969’a dayanarak)",
        "This run follows an earlier start on this device. It is counted apart and is not part of the class results.": "Bu görev bu cihazda daha önce de başlatıldı. Bu katılım ayrı sayılır ve sınıf sonucuna dâhil edilmez.",
        "The question about chances was not solved in this run, so it ended without decisions.": "Olasılıklarla ilgili soru bu sefer çözülmedi, bu yüzden görev kararlara geçilmeden bitti.",
        "Decisions": "Kararlar",
        "of 40 · equally attractive: ": "/ 40 · eşit derecede çekici: ",
        " · skipped: ": " · atlanan: ",
        " · equally attractive: ": " · eşit derecede çekici: ",
        "Pair directions": "Çift yönleri",
        "of 10 pairs with at least 3 of 4 answers for the same offer": "10 çift içinde; 4 yanıtın en az 3’ü aynı teklifte",
        "Checked triads": "Kontrol edilen üçlüler",
        "of 10, all three directions determined": "10 üçlü içinde; üç yönü de belirli olanlar",
        "Observed cycles": "Gözlenen döngüler",
        "in ": "kontrol edilen ",
        " checked triads": " üçlüde",
        " checked triad": " üçlüde",
        // no checked triad: no statement about cycles
        "no triad checked": "kontrol edilen üçlü yok",
        "No triad could be checked in this run: no triad has three determined pair directions. So this run allows no conclusion about cycles.": "Bu sefer hiçbir üçlü kontrol edilemedi: Hiçbir üçlünün üç çift yönü birden belirli değil. Bu yüzden bu sonuç döngüler hakkında bir şey söylemez.",
        "Directed cycles in your answers:": "Yanıtlarınızdaki yönlü döngüler (> = tercih edildi):",
        // "L1 over L2": the terms' "A vor B"
        " over ": " > ",
        "No directed cycle in the checked triads of this run.": "Kontrol edilen üçlülerde bu sefer yönlü döngü yok.",
        "Your answers per pair": "Çiftlere göre yanıtlarınız",
        "Pair": "Çift",
        "Your four answers": "Dört yanıtınız",
        "Direction": "Yön",
        "undetermined": "belirsiz",
        // the terms of the view (after the reveal; not in the glossary, which is open while the result is held)
        "Pair direction": "Çift yönü",
        "A pair has a direction when at least three of your four answers to it chose the same offer. Otherwise it stays undetermined; four answers prove no stable preference.": "Bir çifte verdiğiniz dört yanıtın en az üçünde aynı teklifi seçtiyseniz o çiftin bir yönü vardır. Yoksa yön belirsiz kalır. Dört yanıt, kararlı bir tercihi kanıtlamaz.",
        "Triad": "Üçlü",
        "Three of the five offers with their three pairs. A triad is checked only when all three pairs have a direction.": "Beş tekliften üçü ve bunların oluşturduğu üç çift. Bir üçlü yalnızca üç çiftin de yönü belirliyse kontrol edilir.",
        "Directed cycle": "Yönlü döngü",
        "The three directions of a triad form a closed loop: A over B, B over C and C over A. Random fluctuations and indifference can produce such a pattern too.": "Bir üçlünün üç yönü kapalı bir döngü oluşturur: A, B’ye; B, C’ye; C de A’ya tercih edilir. Rastgele dalgalanmalar ya da teklifler arasında fark görmemek de böyle bir örüntü oluşturabilir.",
        "These patterns describe this one run; they are neither a score nor a diagnosis.": "Bu örüntüler yalnızca bu seferki yanıtlarınızı anlatır; bir puan ya da bir tanı değildir.",
        // the interface texts the material module holds (repeatedPairChoicesMaterials.ts): German from here since v0.23
        "Repeated decisions can produce directed cycles. Random fluctuations, indifference and changing trade-offs can also produce such patterns. This short task shows descriptive choice patterns; it does not prove a stable intransitivity in any person.": "Tekrarlanan kararlar yönlü döngüler oluşturabilir. Rastgele dalgalanmalar, teklifler arasında fark görmemek ve özelliklere verilen ağırlığın değişmesi de böyle örüntülere yol açabilir. Bu kısa görev seçim örüntülerini betimler; hiçbir kişide kararlı bir geçişsizliği kanıtlamaz."
    })
} satisfies TaskRuntimeCopyEntry
