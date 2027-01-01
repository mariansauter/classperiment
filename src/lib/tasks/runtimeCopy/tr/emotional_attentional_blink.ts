import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German instruction and content note in its
// du-form; the prompts, the feedback, the timeout note, the pause and
// display texts drafted (the masking task's wording where it fits). The
// stream words and the options are the material itself: a German
// device shows the German list, which no entry here may equal
// (tests/emotionalAttentionalBlink.test.ts)
export default {
    instructions: section({
        "Two Highlighted Words": "Vurgulanan iki kelime",
        // the specification's instruction, verbatim
        "Remember the two bright words in their order. Afterwards choose first the first and then the second bright word. If you did not recognise any word, choose “Don’t know”. Pay attention to both words.": "Açık renkli iki kelimeyi sırasıyla aklınızda tutun. Ardından önce birinci, sonra ikinci açık renkli kelimeyi seçin. Hiçbir kelimeyi tanımadıysanız “Bilmiyorum” yanıtını seçin. İki kelimeye de dikkat edin.",
        "Words appear one after another very quickly in the middle of a grey field. Most are black; two are bright (white). After each sequence four words appear for each question: press the digit 1–4 or tap the word; 5 or the button below them means “Don’t know”. You have up to 3 seconds per question, and the first choice counts.": "Gri bir alanın ortasında kelimeler çok hızlı biçimde art arda görünür. Çoğu siyahtır, ikisi açık renklidir (beyaz). Her diziden sonra iki soru gelir ve her soruda dört kelime görünür: 1–4 tuşlarından birine basın ya da kelimeye dokunun; 5 tuşu ya da kelimelerin altındaki düğme “Bilmiyorum” demektir. Her soru için en çok 3 saniyeniz var ve ilk seçiminiz sayılır.",
        "First you practise 8 times; afterwards you briefly see the two bright words and your choices. In a classroom session, the explanation and results appear after the instructor releases them.": "Önce 8 alıştırma denemesi yaparsınız; her birinden sonra açık renkli iki kelimeyi ve seçimlerinizi kısa süre görürsünüz. Sınıf oturumunda açıklama ve sonuçlar, derste gösterildikten sonra burada görünür.",
        "8 practice trials, then 48 trials in 2 blocks": "8 alıştırma denemesi, ardından 2 blokta 48 deneme"
    }),
    runner: section({
        // the example on the instructions page
        "Most words: black": "Kelimelerin çoğu: siyah",
        "The two words to remember: bright": "Aklınızda tutacağınız iki kelime: açık renkli",
        // the start screen (the content note: the specification's sentence) and the status line
        "Place your device on a steady surface. Keep the brightness and the display settings unchanged during the task.": "Cihazınızı sabit bir yere koyun. Görev boyunca ekran parlaklığını ve görüntü ayarlarını değiştirmeyin.",
        "The task contains words about fear, conflicts and pain. You can skip it.": "Görevde korku, çatışma ve acıyla ilgili kelimeler var. Görevi atlayabilirsiniz.",
        "Start 8 practice trials": "8 alıştırma denemesini başlat",
        "Skip task": "Görevi atla",
        "Get ready …": "Hazırlanın…",
        "Practice trial ": "Alıştırma denemesi ",
        " of 8": " / 8",
        "Trial ": "Deneme ",
        " of 48": " / 48",
        // the two questions (drafted prompts; "Weiß ich nicht" is the specification's)
        "Which was the first bright word?": "Birinci açık renkli kelime hangisiydi?",
        "Which was the second bright word?": "İkinci açık renkli kelime hangisiydi?",
        "Don’t know": "Bilmiyorum",
        // the practice feedback and the timeout note (drafted)
        "First bright word": "Birinci açık renkli kelime",
        "Second bright word": "İkinci açık renkli kelime",
        "Your choice: ": "Seçiminiz: ",
        "no answer": "yanıt yok",
        "First bright word: ": "Birinci açık renkli kelime: ",
        "Second bright word: ": "İkinci açık renkli kelime: ",
        ". Your choice: ": ". Seçiminiz: ",
        "No answer recorded": "Yanıt kaydedilmedi",
        // the screens
        "The practice is over. 48 trials follow, with a short break after 24, now without the solution.": "Alıştırma bitti. Şimdi 48 deneme geliyor; 24. denemeden sonra kısa bir ara var. Artık doğru kelimeler gösterilmez.",
        "Start 48 trials": "48 denemeyi başlat",
        "Short break. Continue when you are ready.": "Kısa ara. Hazır olduğunuzda devam edin.",
        "Continue": "Devam et",
        // the display check below 50 frames per second
        "The fast word sequence could not be shown reliably just now. Close other active windows or try the task on another device.": "Hızlı kelime dizisi şu anda güvenilir biçimde gösterilemedi. Diğer etkin pencereleri kapatın ya da görevi başka bir cihazda deneyin.",
        "Turn off power-saving mode.": "Güç tasarrufu modunu kapatın.",
        "Try again": "Yeniden dene",
        "Skip today": "Bugünlük atla",
        // the irregular-display notice before block 2 (drafted, no refusal)
        "The fast word sequence ran irregularly just now. Close other windows, turn off power-saving mode and keep this page in front.": "Hızlı kelime dizisi az önce düzensiz gösterildi. Diğer pencereleri kapatın, güç tasarrufu modunu kapatın ve bu sayfayı ön planda tutun.",
        "Continue when you are ready.": "Hazır olduğunuzda devam edin.",
        // the pause texts (the platform's, with the task's word sequence and the practice repetition)
        "The task paused because the window size, the zoom or the orientation changed during the word sequence. This trial is not counted. Keep the device still and continue when you are ready.": "Kelime dizisi sırasında pencere boyutu, yakınlaştırma ya da ekran yönü değiştiği için görev duraklatıldı. Bu deneme sayılmaz. Cihazı sabit tutun ve hazır olduğunuzda devam edin.",
        "The task paused because the window size, the zoom or the orientation changed during the word sequence. This practice trial will be shown again. Keep the device still and continue when you are ready.": "Kelime dizisi sırasında pencere boyutu, yakınlaştırma ya da ekran yönü değiştiği için görev duraklatıldı. Bu alıştırma denemesi yeniden gösterilir. Cihazı sabit tutun ve hazır olduğunuzda devam edin.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "Pencere boyutu, yakınlaştırma ya da ekran yönü değiştiği için görev duraklatıldı. Cihazı sabit tutun ve hazır olduğunuzda devam edin.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "Sayfa arka planda kaldığı için görev duraklatıldı. Bu deneme sayılmaz. Hazır olduğunuzda devam edin.",
        "The task paused because the page was in the background. This practice trial will be shown again. Continue when you are ready.": "Sayfa arka planda kaldığı için görev duraklatıldı. Bu alıştırma denemesi yeniden gösterilir. Hazır olduğunuzda devam edin.",
        "The task paused because the page was in the background. Continue when you are ready.": "Sayfa arka planda kaldığı için görev duraklatıldı. Hazır olduğunuzda devam edin.",
        // the field not fully on screen before a stream (stageReveal; drafted)
        "The task paused because the grey field was not fully visible. Close anything that covers it and continue when you are ready.": "Gri alanın tamamı görünmediği için görev duraklatıldı. Alanı örten her şeyi kapatın ve hazır olduğunuzda devam edin.",
        // a part starts at the normal page size only (drafted)
        "First zoom out to the normal page size, so that the whole grey field fits on the screen.": "Önce sayfayı normal boyutuna kadar uzaklaştırın; gri alanın tamamı ekrana sığmalıdır.",
        "To continue, set the zoom back to how it was when this block began.": "Devam etmek için yakınlaştırmayı bu bloğun başındaki ayara geri getirin.",
        "Done. Thank you.": "Bitti. Teşekkürler."
    }),
    summary: section({
        "Emotional attentional blink: second word target": "Duygusal dikkat kırpması: ikinci hedef kelime",
        "You skipped the task.": "Görevi atladınız.",
        "Your participation is counted.": "Katılımınız sayılır.",
        "Second word recognised after a correctly recognised first word, negative minus neutral: at Lag 3": "İlk kelime doğru tanındığında ikinci kelimenin tanınma oranı, olumsuz eksi nötr: Lag 3 için",
        "points, at Lag 8": "yüzde puan, Lag 8 için",
        "points. The values describe this run only.": "yüzde puan. Değerler yalnızca bu seferki sonucunuzu gösterir.",
        "The display showed fewer than 50 frames per second, so the fast word sequence could not be shown reliably and the task ended early.": "Ekran saniyede 50 kareden az gösterdiği için hızlı kelime dizisi güvenilir biçimde gösterilemedi ve görev erken sona erdi.",
        "No complete comparison yet. At least 8 trials with a correctly recognised first word are needed in each of the four conditions.": "Henüz tam bir karşılaştırma yok. Dört koşulun her birinde ilk kelimenin doğru tanındığı en az 8 deneme gerekir.",
        "The task was ended early.": "Görev erken bitirildi.",
        "Lag 3: negative − neutral": "Lag 3: olumsuz − nötr",
        "Lag 8: negative − neutral": "Lag 8: olumsuz − nötr",
        "Difference of the two": "İkisinin farkı",
        "points": "yüzde puan",
        "second word given a correct first word": "ilk kelime doğruyken ikinci kelime",
        "Lag 3 minus Lag 8": "Lag 3 eksi Lag 8",
        "Technical failures": "Teknik nedenle dışlanan",
        "of": "/",
        "Your answers per condition: the second word correct among the trials with a correct first word (with the number of these trials), the first word correct, and the second word correct over all valid trials.": "Koşullara göre yanıtlarınız: ilk kelimenin doğru olduğu denemelerde doğru ikinci kelime (bu denemelerin sayısıyla birlikte), doğru ilk kelime ve bütün geçerli denemelerde doğru ikinci kelime.",
        "Condition": "Koşul",
        "2nd | 1st correct": "2. | 1. doğru",
        "1st word": "1. kelime",
        "2nd word": "2. kelime",
        "Negative, Lag 3": "Olumsuz, Lag 3",
        "Negative, Lag 8": "Olumsuz, Lag 8",
        "Neutral, Lag 3": "Nötr, Lag 3",
        "Neutral, Lag 8": "Nötr, Lag 8",
        "“Don’t know”: first word": "“Bilmiyorum”: ilk kelime",
        ", second word": ", ikinci kelime",
        ". No answer within 3 s: first word": ". 3 sn içinde yanıt yok: ilk kelime",
        "With four options, guessing alone gives about 25 % correct answers; this reference is not an estimate of your own guessing. A trial with a wrong first word is left out of the column “2nd | 1st correct” only; technically invalid trials are not counted.": "Dört seçenek olduğunda yalnızca rastgele yanıt vermek yaklaşık %25 doğru yanıt sağlar; bu referans değer sizin ne kadar rastgele yanıt verdiğinizin tahmini değildir. İlk kelimenin yanlış olduğu bir deneme yalnızca “2. | 1. doğru” sütununa alınmaz; teknik nedenle dışlanan denemeler sayılmaz."
    })
} satisfies TaskRuntimeCopyEntry
