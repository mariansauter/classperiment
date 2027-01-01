import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the title, the introduction, the
// operation text, the buttons "4 Übungsdurchgänge starten", "112
// Vorhersagen starten", "Weiter", "Aufgabe beenden", the progress text,
// the feedback lines, the tie sentence, the empty text, the button
// "Wahrscheinlichkeitstabelle ansehen") in its du-form; the pause text is
// the owner's. The symbols carry no words.
export default {
    instructions: section({
        "Predicting the weather from cues": "İpuçlarından hava durumunu tahmin etme",
        // the specification's introduction and operation text, verbatim
        "On each screen you see some cards. Predict whether sun or rain follows. You learn the relations from the feedback. The same cards can lead to different weather. So try to find the prediction that is more likely in the long run. Do not take notes.": "Her ekranda birkaç kart görünür. Ardından güneş mi, yağmur mu geleceğini tahmin edin. İlişkileri geri bildirimden öğrenirsiniz. Aynı kartlardan sonra hava farklı olabilir. Bu yüzden uzun vadede daha olası olan tahmini bulmaya çalışın. Not almayın.",
        "F stands for the left answer, J for the right one. You can also tap an answer. Decide even when you are unsure.": "F soldaki, J sağdaki yanıt içindir. İsterseniz bir yanıta dokunabilirsiniz. Emin olmasanız da karar verin.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "Sınıf oturumunda açıklama ve sonuçlar, derste gösterildikten sonra burada görünür.",
        "4 practice trials, then 112 predictions in 4 blocks with a pause after each of the first three": "4 alıştırma denemesi, sonra 4 blokta 112 tahmin; ilk üç bloğun her birinden sonra ara"
    }),
    runner: section({
        // the answer areas and the example screen
        "Sun": "Güneş",
        "Rain": "Yağmur",
        // the start screen
        "First, four practice trials with a star card. They are not scored.": "Önce yıldız kartıyla dört alıştırma denemesi gelir. Bu denemeler sonuca dâhil edilmez.",
        "F stands for the left answer, J for the right one. You can also tap or click an answer.": "F soldaki, J sağdaki yanıt içindir. İsterseniz bir yanıta dokunabilir ya da tıklayabilirsiniz.",
        "Tap the answer Sun or Rain.": "“Güneş” ya da “Yağmur” yanıtına dokunun.",
        // the specification's buttons
        "Start 4 practice trials": "4 alıştırma denemesini başlat",
        "Start 112 predictions": "112 tahmini başlat",
        "Continue": "Devam et",
        "End task": "Görevi bitir",
        // the specification's progress text ("Vorhersage 17 von 112")
        "Practice trial ": "Alıştırma denemesi ",
        " of 4": " / 4",
        "Prediction ": "Tahmin ",
        " of 112": " / 112",
        // the specification's feedback
        "Today: Sun": "Bugün: Güneş",
        "Today: Rain": "Bugün: Yağmur",
        "Your prediction was right": "Tahmininiz tuttu",
        "It turned out differently today": "Bugün hava farklı çıktı",
        "No prediction made": "Tahmin yapılmadı",
        // the screens
        "The practice is over. Now 112 predictions follow with four other cards.": "Alıştırma bitti. Şimdi başka dört kartla 112 tahmin geliyor.",
        "After every prediction you see the weather of that day. After 28, 56 and 84 predictions there is a pause.": "Her tahminden sonra o günün havası gösterilir. 28, 56 ve 84 tahminden sonra ara vardır.",
        // the owner's pause text
        "Pause. When you are ready, press “Continue”.": "Ara. Hazır olduğunuzda “Devam et” düğmesine basın.",
        "The practice paused because the page was in the background or another window was in front. This practice trial is shown again.": "Sayfa arka planda kaldığı ya da başka bir pencere öne geçtiği için alıştırma duraklatıldı. Bu alıştırma denemesi yeniden gösterilir.",
        "Run interrupted": "Görev yarıda kesildi",
        "The page was in the background, another window was in front, or the window size or zoom changed during a prediction. This run therefore ends here and is not part of the class results.": "Bir tahmin sırasında sayfa arka planda kaldı, başka bir pencere öne geçti ya da pencere boyutu veya yakınlaştırma değişti. Bu yüzden görev burada bitiyor ve yanıtlarınız sınıf sonucuna dâhil edilmiyor.",
        "The run will remain incomplete and will give no learning curve. End the task?": "Görev yarım kalır ve öğrenme eğrisi hesaplanmaz. Görev bitirilsin mi?",
        "Done. Thank you.": "Bitti. Teşekkürler."
    }),
    summary: section({
        "Probabilistic category learning: weather prediction": "Olasılıksal kategori öğrenme: hava tahmini",
        "You ended the task early. This run gives no learning curve.": "Görevi erken bitirdiniz. Bu yüzden öğrenme eğrisi hesaplanmadı.",
        "The run was interrupted: the page was in the background, another window was in front, or the window size or zoom changed during a prediction. It is not part of the class results; your values describe this run only.": "Görev yarıda kesildi: Bir tahmin sırasında sayfa arka planda kaldı, başka bir pencere öne geçti ya da pencere boyutu veya yakınlaştırma değişti. Yanıtlarınız sınıf sonucuna dâhil edilmiyor. Değerleriniz yalnızca bu seferki sonucunuzu gösterir.",
        "This run follows an earlier start on this device (a repeated learning experience). It is counted apart and is not part of the class results.": "Bu görev bu cihazda daha önce de başlatıldı (yinelenen öğrenme deneyimi). Bu katılım ayrı sayılır ve sınıf sonucuna dâhil edilmez.",
        // the specification's figure title
        "Choice of the more frequent category": "Daha sık görülen kategoriyi seçme",
        "Your choices of the more frequent category per block": "Daha sık görülen kategoriyi seçme oranınız (bloklara göre)",
        "Block ": "Blok ",
        // the colon after the block number ("Block 1: 14 of 20") is a text of
        // its own, so a language can write it with a space before it (French)
        ": ": ": ",
        " of ": " / ",
        "no value": "değer yok",
        // the specification's empty text
        "No complete learning curve yet: at least 18 answered non-tie trials are needed in every block.": "Henüz tam bir öğrenme eğrisi yok: Her blokta, iki havanın eşit sıklıkta olduğu denemeler dışında en az 18 yanıtlanmış deneme gerekir.",
        "The twelve combinations with a more frequent category are counted: a prediction fits when it names the category that is more frequent for these cards, whatever the weather of that day.": "Kategorilerden birinin daha sık görüldüğü on iki kart birleşimi sayılır. O günkü hava ne olursa olsun, bu kartlarda daha sık görülen kategoriyi söyleyen tahmin uygun sayılır.",
        "Block 4 minus block 1": "4. blok − 1. blok",
        "points": "yüzde puan",
        "choice of the more frequent category": "daha sık görülen kategoriyi seçme",
        "Hits on the actual weather": "Doğru tahmin edilen hava",
        " answered predictions": " yanıtlanan tahmin",
        "only for a complete run with at least 84 answered predictions": "yalnızca en az 84 tahminin yanıtlandığı, tamamlanmış görevde",
        "No prediction in time": "Süre içinde tahmin yok",
        "of ": "gösterilen ",
        " predictions shown": " tahmin içinde",
        "Always choosing the more frequent category (and one fixed choice on the two 50/50 combinations) hits exactly 76 of 112 days, ": "Hep daha sık görülen kategoriyi seçen (ve 50/50 olan iki birleşimde hep aynı seçimi yapan) biri, hazırlanan her dizide 112 günün tam 76 tanesinde doğru tahmin yapar. Bu, yüzde ",
        " %, with every prepared sequence: a good prediction can still be wrong on a single day.": "doğruluk demektir: İyi bir tahmin de tek bir günde yanlış çıkabilir.",
        "On the two 50/50 combinations (16 predictions): Sun ": "50/50 olan iki birleşimde (16 tahmin): Güneş ",
        ", Rain ": ", Yağmur ",
        ", no prediction ": ", tahmin yok ",
        "These values describe this one run. They are not a diagnosis or a grade, and they do not measure memory ability.": "Bu değerler yalnızca bu seferki sonucunuzu anlatır. Bir tanı ya da not değildir ve bellek becerisini ölçmez.",
        // the specification's button and the table
        "View the probability table": "Olasılık tablosunu göster",
        "Every combination appeared 8 times. The table shows how often it was followed by sun, which weather was more frequent and how you predicted it. The cards are in the same places as on your screen.": "Her birleşim 8 kez göründü. Tablo, ardından kaç kez güneş geldiğini, hangi havanın daha sık olduğunu ve sizin nasıl tahmin ettiğinizi gösterir. Kartlar ekranınızdakiyle aynı yerlerdedir.",
        // a run that ended before the 112th prediction
        "Every combination was planned 8 times. The table shows how often sun was planned for it, which weather was more frequent and how you predicted it in the predictions shown before the end. The cards are in the same places as on your screen.": "Her birleşim 8 kez planlandı. Tablo, bu birleşim için kaç kez güneş planlandığını, hangi havanın daha sık olduğunu ve görev bitene kadar gösterilen denemelerde sizin nasıl tahmin ettiğinizi gösterir. Kartlar ekranınızdakiyle aynı yerlerdedir.",
        // the symbols' names for screen readers (the glyphs are hidden from them)
        "circle": "daire",
        "triangle": "üçgen",
        "square": "kare",
        "plus": "artı",
        "Your symbols for cues 1 to 4:": "1–4 arası ipuçları için sembolleriniz:",
        "Cards": "Kartlar",
        "Sun of 8": "Güneş (8 günde)",
        "More frequent": "Daha sık",
        "Your predictions": "Tahminleriniz",
        "Sun": "Güneş",
        "Rain": "Yağmur",
        // the specification's tie sentence
        "For this combination both kinds of weather are equally frequent.": "Bu birleşimde iki hava durumu da eşit sıklıktadır.",
        "Sun ": "Güneş ",
        " · Rain ": " · Yağmur ",
        " · none ": " · yok ",
        // the projector's panel after the reveal
        "Every student had their own symbols for cues 1 to 4 (24 balanced assignments); their personal result shows their own. Each combination appeared 8 times; 56 days were sunny and 56 rainy.": "Her öğrencinin 1–4 arası ipuçları için kendi sembolleri vardı (24 dengelenmiş atama); kişisel sonuçta kendi sembolleri görünür. Her birleşim 8 kez göründü; 56 gün güneşli, 56 gün yağmurluydu.",
        "Cues present": "Görünen ipuçları",
        // the cues of a row for screen readers ("Cues 1, 2")
        "Cue ": "İpucu ",
        "Cues ": "İpuçları ",
        "P(sun)": "P(güneş)",
        "Cues 1 and 2 point towards rain, cues 3 and 4 towards sun, cues 1 and 4 most strongly. The weights −2, −1, +1 and +2 were only used to build the table: P(sun) = (4 + the sum of the weights) / 8.": "1. ve 2. ipucu yağmura, 3. ve 4. ipucu güneşe işaret eder; 1. ve 4. ipucu en güçlü olanlardır. −2, −1, +1 ve +2 ağırlıkları yalnızca tabloyu oluşturmak için kullanıldı: P(güneş) = (4 + ağırlıkların toplamı) / 8."
    })
} satisfies TaskRuntimeCopyEntry
