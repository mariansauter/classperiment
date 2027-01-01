import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, subtitle, instruction,
// start note, buttons, pause, "Keine Antwort erfasst.", "Richtig",
// "Richtig wäre:") in its du-form; the room sentence comes from the
// page's shared notice (pages.task.space).
export default {
    instructions: section({
        "Spot the Stripes": "Çizgileri fark etme",
        "Decide which way the stripes were tilted.": "Çizgilerin hangi yöne eğik olduğuna karar verin.",
        "Look at the dot in the middle. Then a striped pattern appears very briefly. Choose tilted left or tilted right. If you are unsure, choose a direction anyway. Answer as soon as the two answer buttons appear.": "Ortadaki noktaya bakın. Ardından çok kısa süre çizgili bir desen görünür. Sola eğik ya da sağa eğik seçeneğini seçin. Emin değilseniz yine de bir yön seçin. İki yanıt düğmesi görünür görünmez yanıt verin.",
        "Use F for tilted left and J for tilted right, or tap or click the two buttons under the grey field.": "Sola eğik için F, sağa eğik için J tuşuna basın ya da gri alanın altındaki iki düğmeye dokunun veya tıklayın.",
        "First you practise 8 times with feedback. In a classroom session, the explanation and results appear after the instructor releases them.": "Önce geri bildirimli 8 alıştırma denemesi yaparsınız. Sınıf oturumunda açıklama ve sonuçlar, derste gösterildikten sonra burada görünür.",
        "8 practice trials, then 60 trials in 2 blocks": "8 alıştırma denemesi, ardından 2 blokta 60 deneme"
    }),
    runner: section({
        "Place your device on a steady surface. Keep the brightness and the display settings unchanged during the task.": "Cihazınızı sabit bir yere koyun. Görev sırasında ekran parlaklığını ve görüntü ayarlarını değiştirmeyin.",
        "Start 8 practice trials": "8 alıştırma denemesini başlat",
        "Skip task": "Görevi atla",
        "Get ready …": "Hazırlanın…",
        "Practice trial ": "Alıştırma denemesi ",
        " of 8": " / 8",
        "Trial ": "Deneme ",
        " of 60": " / 60",
        // the answer buttons, the feedback and the example on the instructions page
        "Tilted left": "Sola eğik",
        "Tilted right": "Sağa eğik",
        "Correct": "Doğru",
        "Correct answer:": "Doğru yanıt:",
        "No answer recorded.": "Yanıt kaydedilmedi.",
        "The practice is over. Next come 60 trials without feedback, with a short break after 30.": "Alıştırma bitti. Şimdi geri bildirimsiz 60 deneme geliyor; 30 denemeden sonra kısa bir ara var.",
        "Start 60 trials": "60 denemeyi başlat",
        "Short break. Continue when you are ready.": "Kısa ara. Hazır olduğunuzda devam edin.",
        "Continue": "Devam et",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "Bir deneme sırasında pencere boyutu, yakınlaştırma ya da ekran yönü değiştiği için görev duraklatıldı. Bu deneme sayılmaz. Cihazı sabit tutun ve hazır olduğunuzda devam edin.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "Sayfa arka planda kaldığı için görev duraklatıldı. Bu deneme sayılmaz. Hazır olduğunuzda devam edin.",
        // the pauses that void no trial (a fixation starts again, a recorded answer stays)
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "Pencere boyutu, yakınlaştırma ya da ekran yönü değiştiği için görev duraklatıldı. Cihazı sabit tutun ve hazır olduğunuzda devam edin.",
        "The task paused because the page was in the background. Continue when you are ready.": "Sayfa arka planda kaldığı için görev duraklatıldı. Hazır olduğunuzda devam edin.",
        // the pause screen while the zoom or the pinch zoom differs from the block's start
        "To continue, set the zoom back to how it was when this block began.": "Devam etmek için yakınlaştırmayı bu bloğun başındaki düzeye geri getirin.",
        "Done. Thank you.": "Bitti. Teşekkürler."
    }),
    summary: section({
        "Gabor patches: contrast and detectability": "Gabor desenleri: kontrast ve algılanabilirlik",
        "You skipped the task.": "Görevi atladınız.",
        "Your participation is counted.": "Katılımınız sayılır.",
        "Your share of correct answers at each of the six contrast levels. With ten answers per level the values vary a lot; this is not an eyesight test.": "Altı kontrast düzeyinin her birinde doğru yanıt oranınız. Düzey başına on yanıt olduğu için değerler çok değişkendir; bu bir göz testi değildir.",
        "For the class curve, at least 8 valid answers are needed at every contrast level.": "Sınıf eğrisi için her kontrast düzeyinde en az 8 geçerli yanıt gerekir.",
        "The task was ended early.": "Görev erken bitirildi.",
        "Correct answers, mean of the six levels": "Doğru yanıtlar, altı düzeyin ortalaması",
        "chance level: 50 %": "şans düzeyi: %50",
        "Valid answers": "Geçerli yanıtlar",
        "of 60": "/ 60",
        "No answer in time": "Süre içinde yanıt verilmedi",
        "Technical failures": "Teknik nedenle dışlanan",
        "Your answers per nominal image contrast": "Nominal görüntü kontrastına göre yanıtlarınız",
        "Contrast": "Kontrast",
        "Correct": "Doğru",
        "The percentages describe the image file (nominal image contrast), not what reached your eyes: screen, brightness, viewing distance and the display time change what is visible.": "Yüzdeler görüntü dosyasını (nominal görüntü kontrastını) tanımlar, gözünüze ulaşanı değil: Ekran, parlaklık, bakış uzaklığı ve gösterim süresi neyin görülebildiğini değiştirir."
    })
} satisfies TaskRuntimeCopyEntry
