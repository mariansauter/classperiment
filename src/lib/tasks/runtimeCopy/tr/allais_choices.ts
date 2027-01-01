import { section, type TaskRuntimeCopyEntry } from "../types"

// Allais choices (v0.17.2): every text of the runner, the result view and
// the projector panel comes from the locale's material
// (allaisChoicesMaterials.ts); only the instructions and the preview
// are English JSX
export default {
    instructions: section({
        "Two choices": "İki seçim",
        // the specification's introduction, verbatim (lower-case du)
        "You compare two imagined prize offers, twice. Imagine that exactly one of the offers would be played out once for you. There is no participation fee and there are no losses; in fact, no money is paid out in this task. Each time, choose the offer you would rather have. You can also say that both are equally attractive. The explanation and the class results appear once they are released to the whole class.": "İki karşılaştırma yapın. Her birinde varsayımsal iki kazanç teklifi görünür. Bu tekliflerden yalnızca biriyle sizin için bir kez çekiliş yapılacağını düşünün. Katılım ücreti ve kayıp yoktur; aslında bu görevde hiç para ödenmez. Her seferinde hangi teklifi tercih edecekseniz onu seçin. İki teklifin eşit derecede çekici olduğunu da belirtebilirsiniz. Açıklama ve sınıf sonucu, derste gösterildikten sonra burada görünür.",
        "How to respond": "Nasıl yanıt verilir?",
        "First one short question on chances, then two decisions. Choose an offer or one of the two other answers, then save.": "Önce olasılıklarla ilgili kısa bir soru, sonra iki karar gelir. Bir teklifi ya da diğer iki yanıttan birini seçin, sonra kaydedin.",
        "Total decisions: 2": "Toplam karar: 2"
    }),
    // the preview on the instructions page
    runner: section({
        "Offer": "Teklif",
        "One question, then two decisions": "Bir soru, sonra iki karar",
        // the interface texts the material module holds (allaisChoicesMaterials.ts): German from here since v0.23
        "Before the decisions: one question": "Kararlardan önce bir soru",
        "Confirm answer": "Yanıtı onayla",
        "Skip the question": "Soruyu atla",
        "Thank you. This run ends here; no decisions will be evaluated.": "Teşekkürler. Görev burada bitiyor. Analiz edilecek bir karar olmayacak.",
        "Decision 1 of 2": "Karar 1 / 2",
        "Decision 2 of 2": "Karar 2 / 2",
        "Offer A": "A teklifi",
        "Offer B": "B teklifi",
        "Offer C": "C teklifi",
        "Offer D": "D teklifi",
        "Skip this decision": "Bu kararı atla",
        "Save decision": "Kararı kaydet",
        "Your decisions are saved.": "Kararlarınız kaydedildi.",
        // the note under the offers (v0.23)
        "All figures refer to a single draw.": "Tüm değerler tek bir çekiliş içindir."
    }),
    // the interface texts the material module holds (allaisChoicesMaterials.ts): German from here since v0.23
    summary: section({
        "Offer A": "A teklifi",
        "Offer B": "B teklifi",
        "Offer C": "C teklifi",
        "Offer D": "D teklifi",
        "Allais paradox: two lottery choices": "Allais paradoksu: iki piyango seçimi",
        "This run ended after the question before the decisions; no decisions were recorded. The resolution of the two decisions follows.": "Görev, kararlardan önceki sorudan sonra bitti. Kaydedilmiş bir karar yok. İki kararın açıklaması aşağıda.",
        "Your two choices": "İki seçiminiz",
        "Decision between A and B": "A ile B arasındaki karar",
        "Decision between C and D": "C ile D arasındaki karar",
        "Both equally attractive": "İkisi de eşit derecede çekici",
        "You skipped this decision": "Bu kararı atladınız",
        "Your combination": "İki seçiminiz birlikte",
        "A and C": "A ve C",
        "A and D": "A ve D",
        "A and both equally attractive (C or D)": "A; C ile D eşit derecede çekici",
        "A and skipped (C or D)": "A; C ile D arasındaki karar atlandı",
        "B and C": "B ve C",
        "B and D": "B ve D",
        "B and both equally attractive (C or D)": "B; C ile D eşit derecede çekici",
        "B and skipped (C or D)": "B; C ile D arasındaki karar atlandı",
        "both equally attractive (A or B) and C": "A ile B eşit derecede çekici; C",
        "both equally attractive (A or B) and D": "A ile B eşit derecede çekici; D",
        "both equally attractive (A or B) and both equally attractive (C or D)": "A ile B eşit derecede çekici; C ile D eşit derecede çekici",
        "both equally attractive (A or B) and skipped (C or D)": "A ile B eşit derecede çekici; C ile D arasındaki karar atlandı",
        "skipped (A or B) and C": "A ile B arasındaki karar atlandı; C",
        "skipped (A or B) and D": "A ile B arasındaki karar atlandı; D",
        "skipped (A or B) and both equally attractive (C or D)": "A ile B arasındaki karar atlandı; C ile D eşit derecede çekici",
        "skipped (A or B) and skipped (C or D)": "A ile B arasındaki karar atlandı; C ile D arasındaki karar atlandı",
        "There is no right or wrong answer here, and two answers say nothing general about how reasonable someone is.": "Burada doğru ya da yanlış yanıt yoktur. İki yanıt, bir kişinin genel olarak ne kadar mantıklı davrandığı hakkında bir şey söylemez.",
        "Resolution: the same 100 cases": "Açıklama: aynı 100 durum",
        "Think of the 100 equally likely cases of each offer as numbered 1 to 100. Each column shows what an offer pays in these cases.": "Her teklifin eşit olasılıklı 100 durumunu 1’den 100’e kadar numaralanmış olarak düşünün. Her sütun, bir teklifin bu durumlarda ne kazandırdığını gösterir.",
        "Choice between A and B": "A ile B arasındaki seçim",
        "Choice between C and D": "C ile D arasındaki seçim",
        "Cases 1–89 give €1,000,000 with A and with B, and €0 with C and with D.": "1–89 arası durumlarda A ve B 1.000.000 €, C ve D 0 € kazandırır.",
        "Cases 90–99 give €1,000,000 with A and with C, and €5,000,000 with B and with D.": "90–99 arası durumlarda A ve C 1.000.000 €, B ve D 5.000.000 € kazandırır.",
        "Case 100 gives €1,000,000 with A and with C, and €0 with B and with D.": "100. durumda A ve C 1.000.000 €, B ve D 0 € kazandırır.",
        "This makes the common change visible: the choice between C and D arises from the choice between A and B by changing the same cases 1–89 from €1,000,000 to €0 in both offers. In cases 90–100, A and C are the same, and so are B and D.": "Böylece ortak değişiklik görülür: İki teklifte de aynı 1–89 arası durumlarda 1.000.000 € yerine 0 € yazılınca, A ile B arasındaki seçim C ile D arasındaki seçime dönüşür. 90–100 arası durumlarda A ile C aynıdır, B ile D de aynıdır.",
        "With strict preferences, the classic pattern A and D, like the reverse switch B and C, reverses the ranking under the same common change; that is what the independence axiom of expected utility theory rules out.": "Kesin tercihlerde klasik A ve D örüntüsü, ters yöndeki B ve C değişimi gibi, aynı ortak değişiklikle tercih sırasını tersine çevirir. Beklenen fayda kuramının bağımsızlık aksiyomu tam da bunu dışlar.",
        "Show the expected money values": "Beklenen parasal değerleri göster",
        "Hide the expected money values": "Beklenen parasal değerleri gizle",
        "Expected money values": "Beklenen parasal değerler",
        "The expected money value weights every amount by its chance and adds the results.": "Beklenen parasal değer, her tutarı kendi olasılığıyla ağırlıklandırır ve sonuçları toplar.",
        "For example B: 0.89 × €1,000,000 + 0.10 × €5,000,000 + 0.01 × €0 = €1,390,000.": "Örneğin B: 0,89 × 1.000.000 € + 0,10 × 5.000.000 € + 0,01 × 0 € = 1.390.000 €.",
        "A higher expected money value does not make an offer the right choice that everyone must make. Expected utility theory weights the utility of the amounts, and with a curved utility function, preferring the sure €1,000,000 can be consistent with it.": "Beklenen parasal değeri daha yüksek olan teklif, herkesin seçmesi gereken doğru teklif demek değildir. Beklenen fayda kuramı tutarların faydasını ağırlıklandırır. Fayda fonksiyonu eğriyse, kesin olan 1.000.000 € tutarını tercih etmek de bu kuramla uyumlu olabilir.",
        "Cases 1–89": "Durum 1–89",
        "Cases 90–99": "Durum 90–99",
        "Case 100": "Durum 100"
    })
} satisfies TaskRuntimeCopyEntry
