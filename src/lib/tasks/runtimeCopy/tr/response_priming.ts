import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// screens, the progress lines, the feedback and question line, the
// fields, the pause texts, the end dialogs, the result tiles, the table
// and the sentences); the stimuli are arrows and line patterns drawn in
// code, without any text. Every German meaning has its own English
// text: Continue / Resume / Keep going / End task / End / Skip task /
// Skip today
export default {
    instructions: section({
        "Arrows and Patterns": "Oklar ve desenler",
        // the specification's introduction, verbatim
        "In each trial a large arrow appears above or below the middle. Indicate as quickly and accurately as possible which way it points: F for left, J for right. On a phone, tap the left or the right field below the picture.": "Her denemede ekranın orta noktasının üstünde ya da altında büyük bir ok görünür. Bu okun hangi yönü gösterdiğini olabildiğince hızlı ve doğru belirtin: Sol için F, sağ için J tuşuna basın. Telefonda resmin altındaki sol ya da sağ düğmeye dokunun.",
        "Keep looking at the middle. Shortly before the large arrow, a small arrow flashes there each time, often followed by a pattern of lines. The small arrow does not tell you which way the large one points: respond only to the large arrow.": "Gözlerinizi ekranın ortasından ayırmayın. Büyük oktan hemen önce orada her seferinde küçük bir ok parlar; çoğu zaman onu çizgilerden oluşan bir desen izler. Küçük ok, büyük okun hangi yönü göstereceğini haber vermez: Yalnızca büyük okun yönüne göre yanıt verin.",
        "You start with 12 practice trials with feedback. Then come 168 trials in two blocks with a short break, and finally a short part with 24 trials about the small arrow. The whole task takes about 6 minutes.": "Önce geri bildirimli 12 alıştırma denemesi yapılır. Ardından, aralarında kısa bir ara olan iki blokta 168 deneme, en sonda da küçük okla ilgili 24 denemelik kısa bir bölüm gelir. Görevin tamamı yaklaşık 6 dakika sürer.",
        "12 practice trials, then 168 trials in 2 blocks and 24 trials about the small arrow": "12 alıştırma denemesi, ardından 2 blokta 168 deneme ve küçük okla ilgili 24 deneme",
        // the preview's captions and the fields' words
        "small arrow": "küçük ok",
        "pattern": "desen",
        "large arrow (above or below)": "büyük ok (üstte ya da altta)",
        "left": "sol",
        "right": "sağ"
    }),
    runner: section({
        // the answer fields (the preview on the instructions page speaks like the runner)
        "small arrow": "küçük ok",
        "pattern": "desen",
        "large arrow (above or below)": "büyük ok (üstte ya da altta)",
        "left": "sol",
        "right": "sağ",
        // the fields' accessible names
        "Left (F)": "Sol (F)",
        "Right (J)": "Sağ (J)",
        // the question line of the identification part
        "Which way did the small arrow point?": "Küçük ok hangi yönü gösteriyordu?",
        // the start screen
        "Place your device on a steady surface or hold it still. Do not set the brightness too low, and keep it unchanged during the task.": "Cihazınızı sağlam bir yere koyun ya da sabit tutun. Ekran parlaklığını çok düşük ayarlamayın ve görev boyunca değiştirmeyin.",
        "Start practice": "Alıştırmayı başlat",
        "Skip task": "Görevi atla",
        // the display check (the wording of visual_masking, as the task's own entries)
        "The brief display could not be shown reliably just now. Close other active windows or try the task on another device.": "Kısa süreli gösterim az önce güvenilir biçimde yapılamadı. Açık olan diğer pencereleri kapatın ya da görevi başka bir cihazda yapmayı deneyin.",
        "Turn off power-saving mode.": "Güç tasarrufu modunu kapatın.",
        "Try again": "Yeniden dene",
        "Skip today": "Bugünlük atla",
        "The brief display ran irregularly just now. Close other windows, turn off power-saving mode and keep this page in front.": "Kısa süreli gösterim az önce düzensiz çalıştı. Diğer pencereleri kapatın, güç tasarrufu modunu kapatın ve bu sayfayı ön planda tutun.",
        "Continue when you are ready.": "Hazır olduğunuzda devam edin.",
        "Continue": "Devam et",
        // the practice end (the score in its own text node)
        "Practice is over: ": "Alıştırma bitti: ",
        " of 12 trials were correct. Now come 168 trials in two blocks with a short break. From now on, feedback only follows errors.": " / 12 deneme doğru. Şimdi, aralarında kısa bir ara olan iki blokta 168 deneme geliyor. Bundan sonra yalnızca yanlış yanıtlarda geri bildirim verilir.",
        "Start the main part": "Asıl bölümü başlat",
        "Repeat practice": "Alıştırmayı tekrarla",
        // the break and the screen before the identification part
        "Break. Block 1 of 2 is done. Keep responding only to the large arrow, as quickly and accurately as possible.": "Kısa ara. Blok 1 / 2 bitti. Yine yalnızca büyük okun yönüne göre, olabildiğince hızlı ve doğru yanıt verin.",
        "Almost done. Finally, 24 trials with a different task. The small arrow was there in every trial, even when the pattern came. Now watch the small arrow in the middle: after each trial we ask which way it pointed. If you did not see it, guess. You have up to 4 seconds for each answer; you do not need to be fast here. You do not need to respond to the large arrow.": "Bitmek üzere. Son olarak farklı bir görevle 24 deneme var. Küçük ok her denemede ekrandaydı, desen geldiğinde bile. Şimdi ekranın ortasındaki küçük oka dikkat edin: Her denemeden sonra bu okun hangi yönü gösterdiği sorulur. Oku görmediyseniz tahmin edin. Her yanıt için en fazla 4 saniyeniz var; burada hızlı olmanız gerekmez. Büyük ok için yanıt vermeniz gerekmez.",
        "Start the identification part": "Küçük ok bölümünü başlat",
        "Done – thank you!": "Bitti, teşekkürler!",
        // the progress line (the numbers in their own text nodes)
        "Get ready …": "Hazırlanın…",
        "Practice · trial ": "Alıştırma · Deneme ",
        " of 12": " / 12",
        "Identification · trial ": "Küçük ok · Deneme ",
        " of 24": " / 24",
        "Block ": "Blok ",
        " of 2 · trial ": " / 2 · Deneme ",
        " of 84": " / 84",
        // the feedback line
        "Correct": "Doğru",
        "Wrong direction": "Yanlış yön",
        "Too early": "Çok erken",
        "Too slow": "Çok yavaş",
        "No answer recorded": "Yanıt kaydedilmedi",
        // the pause page and the zoom sentence (visual_masking's wording, as the task's own entries)
        "The task is paused.": "Görev duraklatıldı.",
        "The last trial does not count.": "Son deneme sayılmaz.",
        "To continue, set the zoom back to how it was when this block began.": "Devam etmek için yakınlaştırmayı bu bloğun başındaki düzeye geri getirin.",
        "Resume": "Sürdür",
        // "End task" and its two dialogs, verbatim
        "End task": "Görevi bitir",
        "End the task? Your answers so far will then not count towards the class result.": "Görev bitirilsin mi? Bitirirseniz şimdiye kadarki yanıtlarınız sınıf sonucuna dâhil edilmez.",
        "End the identification part? Your answers from the main part stay saved.": "Küçük okla ilgili bölüm bitirilsin mi? Asıl bölümdeki yanıtlarınız kayıtlı kalır.",
        "Keep going": "Devam et",
        "End": "Bitir",
        "The question about ending appears after this trial.": "Bitirme sorusu bu denemeden sonra görünür."
    }),
    summary: section({
        "Response priming with arrows: visible and masked primes": "Oklarla tepki hazırlama: görünen ve maskelenen hazırlayıcılar",
        "The display showed fewer than 50 frames per second, so the brief arrows could not be shown reliably.": "Ekranınız saniyede 50 kareden az gösterdi. Bu yüzden kısa süreli oklar güvenilir biçimde gösterilemedi.",
        "You skipped the task.": "Görevi atladınız.",
        "Your participation is counted.": "Katılımınız sayılır.",
        "You ended the task early. This round gives no priming effect.": "Görevi erken bitirdiniz. Bu katılımdan bir hazırlama etkisi hesaplanamıyor.",
        "It does not count towards the class result.": "Bu katılım sınıf sonucuna dâhil edilmez.",
        // the tiles, verbatim; a missing value is the platform's dash
        "No pattern": "Desen yok",
        "Pattern with the large arrow": "Desen büyük okla birlikte",
        "Pattern before the large arrow": "Desen büyük oktan önce",
        "opposite minus same direction": "zıt yön − aynı yön",
        "Small arrow identified – with pattern": "Küçük ok doğru (desenli)",
        "Small arrow identified – without pattern": "Küçük ok doğru (desensiz)",
        "Large arrow correct": "Büyük ok doğru",
        " of ": " / ",
        // the table
        "Your response times (median, ms)": "Tepki süreleriniz (medyan, ms)",
        "Condition": "Koşul",
        "same direction": "aynı yön",
        "opposite direction": "zıt yön",
        "difference": "fark",
        "no pattern": "desen yok",
        "pattern with the large arrow": "desen büyük okla birlikte",
        "pattern before the large arrow": "desen büyük oktan önce",
        // the result sentences, verbatim (the numbers in their own text nodes)
        "Your values need more valid trials: with the pattern, each of the two pattern conditions needs at least 22 of 36 correct answers within 1.5 s, for the same direction and for the opposite direction each.": "Değerlerinizi hesaplamak için daha fazla geçerli deneme gerekiyor: Desenli iki koşulun her birinde, aynı yön ve zıt yön için ayrı ayrı, 36 yanıttan en az 22 tanesi doğru olmalı ve 1,5 sn içinde verilmelidir.",
        "When the pattern came together with the large arrow, your median answer was ": "Desen büyük okla birlikte geldiğinde medyan tepki süreniz, küçük ok zıt yönü gösterdiğinde aynı yönü gösterdiği duruma göre ",
        " ms slower when the small arrow pointed the other way than when it pointed the same way.": " ms daha uzundu.",
        " ms faster when the small arrow pointed the other way than when it pointed the same way.": " ms daha kısaydı.",
        "When the pattern came together with the large arrow, your median answer was just as fast whether the small arrow pointed the same way or the other way.": "Desen büyük okla birlikte geldiğinde medyan tepki süreniz, küçük ok aynı yönü de gösterse zıt yönü de gösterse aynıydı.",
        "Your value without the pattern needs more valid trials (at least 6 of 12 for each direction).": "Desensiz değerinizi hesaplamak için daha fazla geçerli deneme gerekiyor (her yön için 12 denemeden en az 6 tanesi).",
        "You identified the small arrow with the pattern correctly in ": "Desenli denemelerde küçük okun yönünü doğru bildirdiğiniz deneme sayısı: ",
        " trials (": " (%",
        " %). Pure guessing gives half on average. Fewer hits do not show that you did not see the small arrow – ": "doğru). Yalnızca tahminle verilen yanıtların ortalama yarısı doğru çıkar. Doğru sayısının bundan az olması, küçük oku görmediğinizi göstermez: Bunun için ",
        " trials are too few for that.": " deneme çok az.",
        "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "Bu görevi bu cihazda tekrarladınız: Değerleriniz burada görünür, ama sınıf sonucuna yalnızca ilk katılım dâhil edilir.",
        "You ended the part about the small arrow; there are no values for it.": "Küçük okla ilgili bölümü erken bitirdiniz; bu bölüm için değer yok."
    })
} satisfies TaskRuntimeCopyEntry
