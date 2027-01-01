import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Recognising Words": "Kelimeleri tanıma",
        // the specification's introduction, verbatim (lower-case du)
        "You will study two short word lists. Try to remember the words. Afterwards, decide whether each test word appeared in either list. Judge the exact word, and choose the answer that seems more likely even if you are unsure. Please do not take notes.": "Ekranda iki kısa kelime listesi görünür. Kelimeleri aklınızda tutmaya çalışın. Ardından tek tek kelimeler gösterilir. Her birinin bu iki listeden birinde olup olmadığına karar verin. Tam olarak o kelimeyi değerlendirin; emin olmasanız da size daha olası gelen yanıtı seçin. Not almayın.",
        "Answer with the buttons Seen and Not seen or with the keys F and J; which side stands for Seen is shown before the practice.": "“Gördüm” ve “Görmedim” düğmeleriyle ya da F ve J tuşlarıyla yanıt verin. Hangi tarafın “Gördüm” anlamına geldiği alıştırmadan önce gösterilir.",
        "You have up to 6 seconds for each answer.": "Her yanıt için en fazla 6 saniyeniz var.",
        "You have up to 10 seconds for each answer.": "Her yanıt için en fazla 10 saniyeniz var.",
        "Keep this page in front while the word lists are shown: if the page is hidden or another window comes to the front, the run ends. In a classroom session, the explanation and results appear after the instructor releases them.": "Kelime listeleri gösterilirken bu sayfayı ön planda tutun: Sayfa gizlenirse ya da başka bir pencere öne gelirse görev sona erer. Sınıf oturumunda açıklama ve sonuçlar, derste gösterildikten sonra burada görünür.",
        "2 practice words, then 2 lists of 12 words and 28 questions": "2 alıştırma kelimesi, ardından her birinde 12 kelime olan 2 liste ve 28 soru"
    }),
    runner: section({
        "Seen: left button. Not seen: right button.": "Gördüm: soldaki düğme. Görmedim: sağdaki düğme.",
        "Not seen: left button. Seen: right button.": "Görmedim: soldaki düğme. Gördüm: sağdaki düğme.",
        "Seen: left button or F. Not seen: right button or J.": "Gördüm: soldaki düğme ya da F. Görmedim: sağdaki düğme ya da J.",
        "Not seen: left button or F. Seen: right button or J.": "Görmedim: soldaki düğme ya da F. Gördüm: sağdaki düğme ya da J.",
        "First a short practice: two words, then two practice decisions.": "Önce kısa bir alıştırma: iki kelime, ardından iki alıştırma sorusu.",
        // the specification's buttons
        "Start practice": "Alıştırmayı başlat",
        "Start main task": "Asıl görevi başlat",
        "Seen": "Gördüm",
        "Not seen": "Görmedim",
        // the specification's screens
        "Next list": "Sonraki liste",
        "Decide now for each word whether it appeared in the two lists.": "Şimdi her kelimenin iki listeden birinde olup olmadığına karar verin.",
        "Question ": "Soru ",
        " of 28": " / 28",
        "No answer recorded": "Yanıt kaydedilmedi",
        "Practice decision ": "Alıştırma sorusu ",
        " of 2": " / 2",
        // operating feedback after the practice (no correctness feedback)
        "Both practice answers were recorded.": "İki alıştırma yanıtı da kaydedildi.",
        "One practice decision was not answered.": "Bir alıştırma sorusuna yanıt verilmedi.",
        "Neither practice decision was answered.": "İki alıştırma sorusuna da yanıt verilmedi.",
        "Now the two word lists follow. Keep this page in front while they are shown; otherwise the run ends.": "Şimdi iki kelime listesi geliyor. Listeler gösterilirken bu sayfayı ön planda tutun; aksi hâlde görev sona erer.",
        // the neutral pages after an interruption
        "The page was in the background or another window was in front. This question is not counted and will not be shown again. Continue when you are ready.": "Sayfa arka planda kaldı ya da başka bir pencere öne geldi. Bu soru sayılmaz ve yeniden gösterilmez. Hazır olduğunuzda devam edin.",
        "The practice paused because the page was in the background or another window was in front. The two practice words are shown again. Continue when you are ready.": "Sayfa arka planda kaldığı ya da başka bir pencere öne geldiği için alıştırma duraklatıldı. İki alıştırma kelimesi yeniden gösterilir. Hazır olduğunuzda devam edin.",
        "The practice paused because the page was in the background or another window was in front. This practice decision is shown again. Continue when you are ready.": "Sayfa arka planda kaldığı ya da başka bir pencere öne geldiği için alıştırma duraklatıldı. Bu alıştırma sorusu yeniden gösterilir. Hazır olduğunuzda devam edin.",
        "The task paused because the page was in the background or another window was in front. Continue when you are ready.": "Sayfa arka planda kaldığı ya da başka bir pencere öne geldiği için görev duraklatıldı. Hazır olduğunuzda devam edin.",
        // the specification's neutral continue page
        "Continue": "Devam et",
        "Run interrupted": "Görev yarıda kesildi",
        "The page was hidden or another window came to the front while the word lists were shown. This run is saved as interrupted and is not part of the class results; the lists are not shown again.": "Kelime listeleri gösterilirken sayfa gizlendi ya da başka bir pencere öne geldi. Bu katılım yarıda kesilmiş olarak kaydedilir ve sınıf sonucuna dâhil edilmez; listeler yeniden gösterilmez.",
        "Done. Thank you.": "Bitti. Teşekkürler."
    }),
    summary: section({
        "DRM: semantic lists and false recognition": "DRM: anlamsal listeler ve yanlış tanıma",
        "Run interrupted: the page was hidden or another window came to the front during the word lists. This run is not evaluated and is not part of the class results.": "Görev yarıda kesildi: Kelime listeleri sırasında sayfa gizlendi ya da başka bir pencere öne geldi. Bu katılım analiz edilmez ve sınıf sonucuna dâhil edilmez.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "Bu görev bu cihazda daha önce de başlatıldı. Bu katılım ayrı sayılır ve sınıf sonucuna dâhil edilmez.",
        "Your difference for the theme words (theme studied minus not studied): ": "Tema kelimelerindeki farkınız (teması çalışılan eksi çalışılmayan): ",
        " points.": " yüzde puan.",
        "With two theme words on each side, this value moves in steps of 50 points and is very uncertain.": "Her iki grupta yalnızca ikişer tema kelimesi olduğu için bu değer 50 puanlık adımlarla değişir ve çok belirsizdir.",
        // the specification's sentences, verbatim
        "The comparison of the theme words is incomplete; the answers given are shown individually.": "Tema kelimelerinin karşılaştırması eksik; verilen yanıtlar tek tek gösteriliyor.",
        "You did not judge either of the two theme words of the studied lists as seen.": "Çalıştığınız listelerin iki tema kelimesinden hiçbirine “Gördüm” yanıtı vermediniz.",
        // the specification's result headings and sub-labels
        "Studied words recognised": "Tanınan liste kelimeleri",
        "New control words judged as seen": "“Gördüm” yanıtı verilen yeni kontrol kelimeleri",
        "Never-shown theme words judged as seen": "Hiç gösterilmeyen tema kelimelerine verilen “Gördüm” yanıtları",
        "Theme studied before": "Teması önceden çalışılan",
        "Theme not studied before": "Teması önceden çalışılmayan",
        " of ": " / ",
        "no valid answer": "geçerli yanıt yok",
        "No answer in time:": "Süre içinde yanıt verilmeyen:",
        " of 28": " / 28",
        "Not counted after an interruption:": "Kesinti nedeniyle sayılmayan:",
        // the specification's resolution
        "Show the lists and test words": "Listeleri ve test kelimelerini göster",
        // an interrupted run: the lists and the four theme words, no answers
        "Show the lists and theme words": "Listeleri ve tema kelimelerini göster",
        "The four theme words (marked) were never shown in a list: two belong to the lists above, two to lists you did not study.": "Dört tema kelimesi (işaretli) hiçbir listede gösterilmedi: İkisi yukarıdaki listelere, ikisi çalışmadığınız listelere ait.",
        "List ": "Liste ",
        " · theme word ": " · tema kelimesi ",
        "The four theme words (marked) were never shown in a list. Every theme word was tested once: two after their list, two without it.": "Dört tema kelimesi (işaretli) hiçbir listede gösterilmedi. Her tema kelimesi bir kez soruldu: ikisi listesi çalışıldıktan sonra, ikisi listesi hiç gösterilmeden.",
        "Word": "Kelime",
        "From": "Nereden",
        "Your answer": "Yanıtınız",
        "Theme word, never shown; list studied": "Tema kelimesi, hiç gösterilmedi; listesi çalışıldı",
        "Theme word, never shown; list not studied": "Tema kelimesi, hiç gösterilmedi; listesi çalışılmadı",
        "New (in neither list)": "Yeni (iki listede de yok)",
        "Seen": "Gördüm",
        "Not seen": "Görmedim",
        "No answer in time": "Süre içinde yanıt verilmedi",
        "Not counted (interruption)": "Sayılmadı (kesinti)"
    })
} satisfies TaskRuntimeCopyEntry
