import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, the labels
// oben / rechts / unten / links, the feedback "Passend" / "Dieses T war
// zu sehen", "Keine Antwort erfasst") in its du-form; the screens follow
// the Gabor patches and the Sperling partial report.
export default {
    instructions: section({
        "Recognising Brief Shapes": "Kısa süre görünen şekilleri tanıma",
        // the specification's instruction, verbatim
        "Look at the dot in the middle. A T will appear briefly. Remember which way its crossbar points. Lines may appear afterwards. Then choose the matching T. Decide even if you are unsure.": "Ortadaki noktaya bakın. Kısa süre bir T görünür. T’nin enine çizgisinin hangi yönde olduğunu aklınızda tutun. Ardından çizgiler görünebilir. Sonra gördüğünüz T’yi seçin. Emin olmasanız da karar verin.",
        "Four answer fields show the T in its four directions: 1 up, 2 right, 3 down, 4 left. Press the digit or tap the field; you have up to 2 seconds, and the first choice counts.": "Dört yanıt alanı T’yi dört yönüyle gösterir: 1 yukarı, 2 sağ, 3 aşağı, 4 sol. Rakam tuşuna basın ya da alana dokunun. En fazla 2 saniyeniz var ve ilk seçiminiz sayılır.",
        "First you practise 8 times with feedback. In a classroom session, the explanation and results appear after the instructor releases them.": "Önce geri bildirimli 8 alıştırma denemesi vardır. Sınıf oturumunda açıklama ve sonuçlar, derste gösterildikten sonra burada görünür.",
        "8 practice trials, then 64 trials in 2 blocks": "8 alıştırma denemesi, sonra 2 blokta 64 deneme"
    }),
    runner: section({
        // the example on the instructions page
        "A T (crossbar up)": "T (enine çizgi yukarıda)",
        "Lines that may follow": "Ardından görünebilecek çizgiler",
        // the answer fields (the specification's labels)
        "up": "yukarı",
        "right": "sağ",
        "down": "aşağı",
        "left": "sol",
        "Answer fields": "Yanıt alanları",
        // the start screen and the status line
        "Place your device on a steady surface. Keep the brightness and the display settings unchanged during the task.": "Cihazınızı sabit bir yere koyun. Görev boyunca ekran parlaklığını ve görüntü ayarlarını değiştirmeyin.",
        "Start 8 practice trials": "8 alıştırma denemesini başlat",
        "Skip task": "Görevi atla",
        "Get ready …": "Hazırlanın…",
        "Practice trial ": "Alıştırma denemesi ",
        " of 8": " / 8",
        "Trial ": "Deneme ",
        " of 64": " / 64",
        // the practice feedback and the timeout note (the specification's words)
        "A match": "Doğru",
        "This T was shown": "Gösterilen T buydu",
        "This T was shown:": "Gösterilen T:",
        "No answer recorded": "Yanıt kaydedilmedi",
        // the screens
        "The practice is over. 64 trials follow, with a short break after 32, now without feedback.": "Alıştırma bitti. Şimdi geri bildirimsiz 64 deneme geliyor. 32 denemeden sonra kısa bir ara var.",
        "Start 64 trials": "64 denemeyi başlat",
        "Short break. Continue when you are ready.": "Kısa ara. Hazır olduğunuzda devam edin.",
        "Continue": "Devam et",
        // the display check below 50 frames per second
        "The brief display could not be shown reliably just now. Close other active windows or try the task on another device.": "Kısa süreli gösterim az önce güvenilir biçimde yapılamadı. Açık olan diğer pencereleri kapatın ya da görevi başka bir cihazda yapmayı deneyin.",
        "Turn off power-saving mode.": "Güç tasarrufu modunu kapatın.",
        "Try again": "Yeniden dene",
        "Skip today": "Bugünlük atla",
        // the irregular-display notice before the next part (drafted, no refusal)
        "The brief display ran irregularly just now. Close other windows, turn off power-saving mode and keep this page in front.": "Kısa süreli gösterimde az önce bir düzensizlik oldu. Diğer pencereleri kapatın, güç tasarrufu modunu kapatın ve bu sayfayı ön planda tutun.",
        "Continue when you are ready.": "Hazır olduğunuzda devam edin.",
        // the platform's pause texts
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "Bir deneme sırasında pencere boyutu, yakınlaştırma ya da ekran yönü değiştiği için görev duraklatıldı. Bu deneme sayılmaz. Cihazı sabit tutun ve hazır olduğunuzda devam edin.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "Sayfa arka planda kaldığı için görev duraklatıldı. Bu deneme sayılmaz. Hazır olduğunuzda devam edin.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "Pencere boyutu, yakınlaştırma ya da ekran yönü değiştiği için görev duraklatıldı. Cihazı sabit tutun ve hazır olduğunuzda devam edin.",
        "The task paused because the page was in the background. Continue when you are ready.": "Sayfa arka planda kaldığı için görev duraklatıldı. Hazır olduğunuzda devam edin.",
        "To continue, set the zoom back to how it was when this block began.": "Devam etmek için yakınlaştırmayı bu bloğun başındaki ayara geri getirin.",
        "Done. Thank you.": "Bitti. Teşekkürler."
    }),
    summary: section({
        "Visual masking: backward pattern mask": "Görsel maskeleme: geriye dönük desen maskesi",
        "You skipped the task.": "Görevi atladınız.",
        "Your participation is counted.": "Katılımınız sayılır.",
        "Correct identifications without a mask:": "Maskesiz denemelerde doğru yanıt oranınız:",
        ", with the mask right after the T (ISI 0):": ", maske T’nin hemen ardından geldiğinde (ISI 0):",
        ". Your difference:": ". Farkınız:",
        "points. The values describe this run only.": "yüzde puan. Bu değerler yalnızca bu seferki sonucunuzu gösterir.",
        "The display showed fewer than 50 frames per second, so the brief T could not be shown reliably and the task ended early.": "Ekran saniyede 50 kareden az gösterdi. Bu yüzden kısa süre görünen T güvenilir biçimde gösterilemedi ve görev erken bitti.",
        "For a comparison, at least 12 valid answers are needed in each condition, at least 2 for each direction.": "Karşılaştırma için her koşulda en az 12 geçerli yanıt gerekir; bu yanıtlar arasında her yön için en az 2 yanıt bulunmalıdır.",
        "The task was ended early.": "Görev erken bitirildi.",
        "Difference": "Fark",
        "points": "yüzde puan",
        "without a mask minus ISI 0": "maskesiz − ISI 0",
        "Valid answers": "Geçerli yanıtlar",
        "of": "/",
        "No answer in time": "Süre içinde yanıt verilmedi",
        "Technical failures": "Teknik nedenle dışlanan",
        "Your answers per condition: share correct, valid answers out of the trials shown, no answer within 2 seconds, technically invalid trials (ISI: the interval from the end of the T to the mask).": "Koşullara göre yanıtlarınız: doğru yanıt oranı, gösterilen denemelerdeki geçerli yanıtlar, 2 saniye içinde yanıt verilmeyen denemeler, teknik nedenle dışlanan denemeler (ISI: T’nin bitişinden maskeye kadar geçen süre).",
        "Condition": "Koşul",
        "Correct": "Doğru",
        "Valid": "Geçerli",
        "No answer": "Yanıt yok",
        "Technical": "Teknik",
        "No mask": "Maskesiz",
        // the ISI names stay the same in German
        "ISI 0 ms": "ISI 0 ms",
        "ISI 50 ms": "ISI 50 ms",
        "ISI 150 ms": "ISI 150 ms",
        "With four answer options, guessing alone gives about 25 % correct answers. The share of a condition is the mean of its four directions; answers after 2 seconds and technically invalid trials are not counted.": "Dört yanıt seçeneği varken yalnızca rastgele yanıt vererek yaklaşık %25 doğru yanıt elde edilir. Bir koşulun oranı, dört yönün ortalamasıdır. 2 saniyeden sonra verilen yanıtlar ve teknik nedenle dışlanan denemeler sayılmaz."
    })
} satisfies TaskRuntimeCopyEntry
