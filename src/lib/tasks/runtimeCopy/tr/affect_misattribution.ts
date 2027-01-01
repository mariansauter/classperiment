import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Judging symbols": "Sembolleri değerlendirme",
        // the specification's intro (lower-case du)
        "You will briefly see a photograph or a grey square, followed by an unfamiliar symbol. Judge only the symbol: does it look more pleasant or more unpleasant to you? There is no correct answer. Respond with your first impression when the black-and-white pattern appears. The preceding image may influence your impression; try to base your answer only on the symbol. There are six practice trials and two sections of 30 trials. In a classroom session, the explanation and results appear after the instructor releases them.": "Önce kısa süre bir fotoğraf ya da gri bir kare, ardından tanımadığınız bir sembol görünür. Yalnızca sembolü değerlendirin: Size daha çok hoş mu, yoksa daha çok nahoş mu geliyor? Doğru ya da yanlış yanıt yoktur. Siyah beyaz desen görününce ilk izleniminize göre yanıt verin. Önceki resim izleniminizi etkileyebilir; yine de yanıtınızı yalnızca sembole göre vermeye çalışın. Altı alıştırma denemesi ve 30’ar denemelik iki kısım var. Sınıf oturumunda açıklama ve sonuçlar, derste gösterildikten sonra burada görünür.",
        "Answer with F and J or with the two answer fields under the picture frame. Which side stands for rather pleasant is shown before the practice.": "F ve J tuşlarıyla ya da resim çerçevesinin altındaki iki düğmeyle yanıt verin. Hangi tarafın “daha çok hoş” anlamına geldiği alıştırmadan önce gösterilir.",
        "Two symbols of the kind you will judge:": "Değerlendireceğiniz türden iki sembol:",
        "6 practice trials, then 60 trials in 2 sections": "6 alıştırma denemesi, ardından 2 kısımda 60 deneme"
    }),
    runner: section({
        // the specification's mapping line, mirrored for the right side
        "F / left: rather pleasant. J / right: rather unpleasant.": "F / sol: daha çok hoş. J / sağ: daha çok nahoş.",
        "F / left: rather unpleasant. J / right: rather pleasant.": "F / sol: daha çok nahoş. J / sağ: daha çok hoş.",
        "rather pleasant": "daha çok hoş",
        "rather unpleasant": "daha çok nahoş",
        // the specification's content note
        "The task contains pleasant and unpleasant pictures of everyday scenes, animals and nature.": "Görevde günlük yaşam, hayvan ve doğa konulu hoş ve nahoş resimler yer alır.",
        "Loading the pictures …": "Resimler yükleniyor…",
        // the specification's load-error text
        "The pictures have not fully loaded yet. Please try again.": "Resimlerin hepsi henüz yüklenmedi. Yeniden deneyin.",
        "Try again": "Yeniden dene",
        "First six practice trials, then two sections of 30 symbols.": "Önce altı alıştırma denemesi, ardından her birinde 30 sembol olan iki kısım.",
        "Start practice": "Alıştırmayı başlat",
        "Skip today": "Bugünlük atla",
        "Get ready …": "Hazırlanın…",
        "Practice": "Alıştırma",
        "Trial ": "Deneme ",
        " of 6": " / 6",
        "Section ": "Kısım ",
        " of 2": " / 2",
        " of 60 done": " / 60 tamamlandı",
        // the practice interval (the specification's texts)
        "Answer recorded": "Yanıt kaydedildi",
        "Please answer once the pattern appears": "Desen görününce yanıt verin",
        "Fewer than four answers came in time. Please answer as soon as the black-and-white pattern appears. The practice is repeated once in a new order.": "Zamanında verdiğiniz yanıt sayısı dörtten az. Siyah beyaz desen görünür görünmez yanıt verin. Alıştırma yeni bir sırayla bir kez tekrarlanır.",
        "Repeat practice": "Alıştırmayı tekrarla",
        "In the practice, fewer than four answers came in time again, so the task ends here without the main part.": "Alıştırmada zamanında verdiğiniz yanıt sayısı yine dörtten az. Bu yüzden görev asıl bölüme geçmeden burada sona eriyor.",
        "Your participation is counted.": "Katılımınız sayılır.",
        "Continue": "Devam et",
        "The practice is over. Two sections of 30 symbols follow; from now on, no message appears after your answers.": "Alıştırma bitti. Şimdi her birinde 30 sembol olan iki kısım geliyor. Bundan sonra yanıtlarınızın ardından ileti görünmez.",
        "Section 1 of 2 – Start": "Kısım 1 / 2: Başlat",
        "Short break. Continue when you are ready.": "Kısa ara. Hazır olduğunuzda devam edin.",
        // the specification's button before the second section
        "Section 2 of 2 – Continue": "Kısım 2 / 2: Devam et",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This practice trial is shown again. Continue when you are ready.": "Bir deneme sırasında pencere boyutu, yakınlaştırma ya da ekran yönü değiştiği için görev duraklatıldı. Bu alıştırma denemesi yeniden gösterilir. Hazır olduğunuzda devam edin.",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Continue when you are ready.": "Bir deneme sırasında pencere boyutu, yakınlaştırma ya da ekran yönü değiştiği için görev duraklatıldı. Bu deneme sayılmaz. Hazır olduğunuzda devam edin.",
        "The task paused because the window size, the zoom or the orientation changed. Continue when you are ready.": "Pencere boyutu, yakınlaştırma ya da ekran yönü değiştiği için görev duraklatıldı. Hazır olduğunuzda devam edin.",
        "The task paused because the page was in the background or not in focus. This practice trial is shown again. Continue when you are ready.": "Sayfa arka planda kaldığı ya da etkin olmadığı için görev duraklatıldı. Bu alıştırma denemesi yeniden gösterilir. Hazır olduğunuzda devam edin.",
        "The task paused because the page was in the background or not in focus. This trial is not counted. Continue when you are ready.": "Sayfa arka planda kaldığı ya da etkin olmadığı için görev duraklatıldı. Bu deneme sayılmaz. Hazır olduğunuzda devam edin.",
        "The task paused because the page was in the background or not in focus. Continue when you are ready.": "Sayfa arka planda kaldığı ya da etkin olmadığı için görev duraklatıldı. Hazır olduğunuzda devam edin.",
        // the specification's closing question and its five options
        "Did you base your answers mainly on the symbols or on the preceding pictures?": "Yanıtlarınızı daha çok sembollere göre mi, yoksa önceki resimlere göre mi verdiniz?",
        "The symbols": "Sembollere göre",
        "The preceding pictures": "Önceki resimlere göre",
        "Both": "Her ikisine göre de",
        "Unsure": "Emin değilim",
        "Prefer not to say": "Belirtmek istemiyorum",
        // the specification's closing line in a session
        "You are done. Please wait for the joint evaluation.": "Bitirdiniz. Sonuçlar derste birlikte incelenecek.",
        "Done. Thank you.": "Bitti. Teşekkürler."
    }),
    summary: section({
        "Affect Misattribution Procedure (AMP)": "Duygunun yanlış atfedilmesi yöntemi (AMP)",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "Bu görev bu cihazda daha önce de başlatıldı. Bu katılım ayrı sayılır ve sınıf sonucuna dâhil edilmez.",
        "You skipped the task today.": "Görevi bugünlük atladınız.",
        "Your participation is counted.": "Katılımınız sayılır.",
        "In both practice rounds, fewer than four answers came in time, so the main part did not take place.": "İki alıştırmada da zamanında verdiğiniz yanıt sayısı dörtten azdı, bu yüzden asıl bölüm yapılmadı.",
        "Your observed difference (positive minus negative photo): ": "Gözlenen farkınız (olumlu eksi olumsuz fotoğraf): ",
        " points.": " yüzde puan.",
        "The value describes this run only.": "Değer yalnızca bu seferki sonucunuzu gösterir.",
        "Not all 60 trials were completed, so no comparison value is calculated for your run.": "60 denemenin hepsi tamamlanmadığı için sizin için karşılaştırma değeri hesaplanmadı.",
        // the specification's personal failure text
        "In at least one picture condition there are fewer than twelve valid judgements. Therefore no comparison value is calculated for your run.": "Resim koşullarından en az birinde on ikiden az geçerli değerlendirme var. Bu yüzden sizin için karşılaştırma değeri hesaplanmadı.",
        "Judged rather pleasant, of your valid judgements": "“Daha çok hoş” yanıtlarının geçerli değerlendirmeleriniz içindeki oranı",
        "Before the symbol": "Sembolden önce",
        "Rather pleasant": "Daha çok hoş",
        "Share": "Oran",
        "Positive photo": "Olumlu fotoğraf",
        "Grey square": "Gri kare",
        "Negative photo": "Olumsuz fotoğraf",
        " of ": " / ",
        "Difference": "Fark",
        "points": "yüzde puan",
        "positive minus negative photo": "olumlu eksi olumsuz fotoğraf",
        "Valid judgements": "Geçerli değerlendirmeler",
        "of 60": "/ 60",
        "No answer in time": "Süre içinde yanıt verilmedi",
        "Answers under 100 ms": "100 ms altındaki yanıtlar",
        "Technically invalid trials (interruptions, display timing):": "Teknik nedenle dışlanan denemeler (kesinti, gösterim süresi):",
        // F / J presses and touches of an answer field
        "Presses before the pattern:": "Desenden önceki basışlar:",
        // the specification's material note
        "The neutral condition showed a grey square. It therefore also differed from the photographs in its picture content and its visual complexity. For the main conclusion we compare the positive and the negative photographs.": "Nötr koşulda gri bir kare gösterildi. Bu nedenle nötr koşul, resim içeriği ve görsel karmaşıklık bakımından da fotoğraflardan farklıydı. Asıl sonuç için olumlu ve olumsuz fotoğrafları karşılaştırıyoruz."
    })
} satisfies TaskRuntimeCopyEntry
