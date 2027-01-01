import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the title, the introduction, the
// buttons "Übung starten", "Lernphase starten", "Test starten", the
// counters, the feedback, the end dialog, the criterion sentences, the
// time-comparison sentence) in its du-form. The names on the cards are
// never translated (the same material in both languages).
export default {
    instructions: section({
        "Discover a ranking": "Bir sıralamayı keşfetme",
        // the specification's introduction, verbatim
        "Six invented names form one fixed ranking. For each pair, choose the name that ranks higher. You may guess at first. During learning, feedback shows which name ranks higher. Later, familiar and new pairs will be tested without feedback. The ranking stays the same. Please do not take notes.": "Altı uydurma ad sabit bir sıralama oluşturur. Her çiftte, daha üst sırada olan adı seçin. Başta tahmin edebilirsiniz. Öğrenme aşamasında geri bildirim, hangi adın daha üst sırada olduğunu gösterir. Daha sonra tanıdık ve yeni çiftler geri bildirim olmadan sorulur. Sıralama hep aynı kalır. Not almayın.",
        "Answer with the left or the right card, or with the keys F (left) and J (right). Each pair stays on screen for at most 4 seconds. There is no “Don’t know” and no skipping of individual pairs; you can end the task at any time with “End task”.": "Soldaki ya da sağdaki kartla veya F (sol) ve J (sağ) tuşlarıyla yanıt verin. Her çift ekranda en fazla 4 saniye kalır. “Bilmiyorum” seçeneği yoktur ve tek tek çiftler atlanamaz; “Görevi bitir” düğmesiyle görevi istediğiniz zaman bırakabilirsiniz.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "Sınıf oturumunda açıklama ve sonuçlar, derste gösterildikten sonra burada görünür.",
        "4 practice comparisons, 2 to 4 learning blocks of 20 comparisons, then 48 test comparisons": "4 alıştırma karşılaştırması, her birinde 20 karşılaştırma olan 2 ila 4 öğrenme bloğu, ardından 48 test karşılaştırması"
    }),
    runner: section({
        // the start screen
        "First, four practice comparisons with two other names. They are not scored.": "Önce başka iki adla dört alıştırma karşılaştırması yapılır. Bunlar sonuca dâhil edilmez.",
        "Choose the name that ranks higher: the left card or F, the right card or J.": "Daha üst sırada olan adı seçin: soldaki kart ya da F, sağdaki kart ya da J.",
        "Choose the name that ranks higher: tap its card.": "Daha üst sırada olan adı seçin: Kartına dokunun.",
        // the specification's buttons
        "Start practice": "Alıştırmayı başlat",
        "Start learning": "Öğrenmeyi başlat",
        "Start test": "Testi başlat",
        // the specification's counters
        "Practice comparison ": "Alıştırma karşılaştırması ",
        " of 4": " / 4",
        "Learning block ": "Öğrenme bloğu ",
        " of at most 4": " / en fazla 4",
        "Comparison ": "Karşılaştırma ",
        // the same word after the dot of the learning line ("Learning block 2
        // of at most 4 · Comparison 5 of 20"): its own text, so a language that
        // writes lower case after the dot can do so
        " · Comparison ": " · Karşılaştırma ",
        " of 20": " / 20",
        " of 48": " / 48",
        // the specification's feedback: "Richtig: [Name] steht höher." /
        // "[Name] steht höher." / "Keine Antwort. [Name] steht höher."
        "Correct: ": "Doğru: ",
        " ranks higher.": " daha üst sırada.",
        "No answer. ": "Yanıt yok. ",
        // the neutral note between two blocks
        "Short pause. Learning block ": "Kısa ara. Birazdan başlıyor: öğrenme bloğu ",
        " of at most 4 follows in a moment.": " / en fazla 4.",
        // the screens
        "The practice is over. Now the learning phase begins with the six names of the ranking.": "Alıştırma bitti. Şimdi sıralamadaki altı adla öğrenme aşaması başlıyor.",
        "After each answer you see which name ranks higher. There are 2 to 4 learning blocks of 20 comparisons.": "Her yanıttan sonra hangi adın daha üst sırada olduğunu görürsünüz. Her birinde 20 karşılaştırma olan 2 ila 4 öğrenme bloğu var.",
        // the end of learning, called neutrally
        "The learning phase is over.": "Öğrenme aşaması bitti.",
        "Now 48 comparisons follow without feedback. Some pairs are familiar from the learning phase, others are new. As before, choose the name that ranks higher; the ranking is the same. If you are unsure, decide as best you can.": "Şimdi geri bildirimsiz 48 karşılaştırma geliyor. Bazı çiftleri öğrenme aşamasından tanıyorsunuz, diğerleri yeni. Önceki gibi daha üst sırada olan adı seçin; sıralama aynı. Emin değilseniz size en doğru gelen adı seçin.",
        // the pages after an interruption
        "The practice paused because the page was in the background or another window was in front. This practice comparison is shown again. Continue when you are ready.": "Sayfa arka planda kaldığı ya da başka bir pencere öne geldiği için alıştırma duraklatıldı. Bu alıştırma karşılaştırması yeniden gösterilir. Hazır olduğunuzda devam edin.",
        // the practice comparison was answered already: the next one, or the end of the practice
        "The practice paused because the page was in the background or another window was in front. The next practice comparison follows. Continue when you are ready.": "Sayfa arka planda kaldığı ya da başka bir pencere öne geldiği için alıştırma duraklatıldı. Sıradaki alıştırma karşılaştırması geliyor. Hazır olduğunuzda devam edin.",
        "The practice paused because the page was in the background or another window was in front. The practice is complete. Continue when you are ready.": "Sayfa arka planda kaldığı ya da başka bir pencere öne geldiği için alıştırma duraklatıldı. Alıştırma tamamlandı. Hazır olduğunuzda devam edin.",
        "The page was in the background or another window was in front. This run is therefore not part of the class results; you will still see your own result. Continue when you are ready.": "Sayfa arka planda kaldı ya da başka bir pencere öne geldi. Bu yüzden katılımınız sınıf sonucuna dâhil edilmez; kendi sonucunuzu yine de görürsünüz. Hazır olduğunuzda devam edin.",
        "Continue": "Devam et",
        // the specification's end dialog
        "The run will remain incomplete. End the task?": "Görev tamamlanmamış olarak kalır. Görev bitirilsin mi?",
        "End task": "Görevi bitir",
        "Done. Thank you.": "Bitti. Teşekkürler."
    }),
    summary: section({
        "Transitive inference: learning a hidden order": "Geçişli çıkarım: gizli bir sırayı öğrenme",
        "You ended the task early. This run gives no transfer value.": "Görevi erken bitirdiniz. Bu yüzden aktarım değeri hesaplanamıyor.",
        "The run was interrupted: the page was in the background, another window was in front or the end dialog was opened during a comparison. It is not part of the class results; your values describe this run only.": "Görev yarıda kesildi: Bir karşılaştırma sırasında sayfa arka planda kaldı, başka bir pencere öne geldi ya da görevi bitirme penceresi açıldı. Yanıtlarınız sınıf sonucuna dâhil edilmez; değerleriniz yalnızca bu seferki sonucunuzu gösterir.",
        "This run follows an earlier start on this device (prior exposure). It is counted apart and is not part of the class results.": "Bu görev bu cihazda daha önce de başlatıldı (sıralama önceden görülmüş olabilir). Bu katılım ayrı sayılır ve sınıf sonucuna dâhil edilmez.",
        // the specification's criterion sentences, verbatim
        "The learning criterion was reached.": "Öğrenme ölçütüne ulaşıldı.",
        "The learning criterion was not reached within the available blocks. The test value therefore describes a ranking that may not yet have been learned securely.": "Eldeki bloklar içinde öğrenme ölçütüne ulaşılmadı. Bu yüzden test değeri, belki de henüz tam öğrenilmemiş bir sıralamayı yansıtır.",
        "Learning blocks completed:": "Tamamlanan öğrenme bloğu:",
        "Block ": "Blok ",
        // the colon after the block number ("Block 1: 15 of 20 correct") is a
        // text of its own, so a language can write it with a space before it
        ": ": ": ",
        " of 20 correct": " / 20 doğru",
        // the specification's label for more than 9 test timeouts
        "Too many missing decisions:": "Yanıtsız karşılaştırma sayısı çok yüksek:",
        " of 48 test comparisons without an answer. The test values are shown to you only, as a description.": " / 48 test karşılaştırmasında yanıt yok. Test değerleri yalnızca size, bilgi olarak gösterilir.",
        "Untrained inner pairs": "Çalışılmamış iç çiftler",
        "correct: ": "doğru: ",
        " of 24": " / 24",
        "Trained neighbouring pairs": "Çalışılan komşu çiftler",
        " of 10": " / 10",
        "Untrained pairs with an endpoint": "Uç ad içeren çalışılmamış çiftler",
        " of 14": " / 14",
        "First encounter with each inner pair": "Her iç çiftle ilk karşılaşma",
        "correct out of 3 – very few comparisons, very uncertain": "3 karşılaştırmadan doğru olanlar; sayı çok az, değer çok belirsiz",
        "Rank distance": "Sıra uzaklığı",
        "Distance 2: ": "Uzaklık 2: ",
        "Distance 3: ": "Uzaklık 3: ",
        "Accuracy at distance 3 minus distance 2:": "Doğruluk, uzaklık 3 eksi uzaklık 2:",
        " points": " yüzde puan",
        "Time of correct answers (median): distance 2 ": "Doğru yanıtların süresi (medyan): uzaklık 2 için ",
        " ms, distance 3 ": " ms, uzaklık 3 için ",
        " ms; distance 2 minus distance 3: ": " ms; uzaklık 2 eksi uzaklık 3: ",
        // the specification's sentence
        "For the time comparison there are not enough correct answers in all three inner pairs.": "Süre karşılaştırması için üç iç çiftin hepsinde yeterli sayıda doğru yanıt yok.",
        "No answer within 4 s:": "4 sn içinde yanıt verilmeyen:",
        " of 48": " / 48",
        "These values describe this one run. They are not a diagnosis or a grade; how the ranking was learned cannot be decided from this task alone.": "Bu değerler yalnızca bu seferki sonucunuzu gösterir. Bir tanı ya da not değildir; sıralamanın nasıl öğrenildiği yalnızca bu görevden anlaşılamaz.",
        // the specification's "Rangfolge ansehen": the six names from the highest to the lowest rank
        "Show the ranking": "Sıralamayı göster",
        "highest rank": "en üst sıra",
        "lowest rank": "en alt sıra"
    })
} satisfies TaskRuntimeCopyEntry
