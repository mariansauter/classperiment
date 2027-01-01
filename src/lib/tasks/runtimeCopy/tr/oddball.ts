import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// screens, the progress lines, the feedback, the pause page, the
// visibility notice, the end dialog, the result tiles and sentences); the
// stimuli are two shapes drawn in code, without any text
export default {
    instructions: section({
        "Square or Diamond?": "Kare mi, eşkenar dörtgen mi?",
        // the specification's introduction, verbatim
        "A shape keeps appearing in the middle: a square or a diamond (a square standing on its tip). Indicate as quickly and accurately as you can which shape you see: F for the square, J for the diamond – keep one index finger on F and one on J, and do not answer with the mouse or touchpad. On a phone or tablet, tap the left or the right field below the picture; keep one finger ready over each field (on a phone, both thumbs). The shape stays until you answer, at most 1.5 seconds; the first press counts.": "Ekranın ortasında art arda şekiller görünür: Her biri ya kare ya da eşkenar dörtgendir (köşesi üzerinde duran bir kare). Hangi şekli gördüğünüzü olabildiğince hızlı ve doğru belirtin: Kare için F, eşkenar dörtgen için J tuşuna basın. Bir işaret parmağınızı F, diğerini J tuşunun üzerinde tutun; fareyle ya da dokunmatik yüzeyle yanıt vermeyin. Telefonda ya da tablette resmin altındaki sol ya da sağ düğmeye dokunun ve her düğmenin üzerinde bir parmağınızı hazır bekletin (telefonda iki başparmağınızı). Şekil, siz yanıt verene kadar, en fazla 1,5 saniye ekranda kalır; ilk basışınız sayılır.",
        "You start with 8 practice trials with feedback. Then come two parts of 84 trials each with a short break in between. The whole task takes about 4 minutes.": "Önce geri bildirimli 8 alıştırma denemesi yapılır. Ardından, aralarında kısa bir ara olan, her biri 84 denemelik iki bölüm gelir. Görevin tamamı yaklaşık 4 dakika sürer.",
        "8 practice trials, then 2 parts of 84 trials each": "8 alıştırma denemesi, ardından her biri 84 denemelik 2 bölüm"
    }),
    runner: section({
        // the preview on the instructions page (it speaks like the runner)
        "Square: key F or left field": "Kare: F tuşu ya da soldaki düğme",
        "Diamond: key J or right field": "Eşkenar dörtgen: J tuşu ya da sağdaki düğme",
        // the answer fields
        "Square": "Kare",
        "Diamond": "Eşkenar dörtgen",
        // the progress line
        "Get ready …": "Hazırlanın…",
        "Practice · trial ": "Alıştırma · Deneme ",
        " of 8": " / 8",
        "Part ": "Bölüm ",
        " of 2 · trial ": " / 2 · Deneme ",
        " of 84": " / 84",
        // the start screen: the specification's introduction, verbatim
        "A shape keeps appearing in the middle: a square or a diamond (a square standing on its tip). Indicate as quickly and accurately as you can which shape you see: F for the square, J for the diamond – keep one index finger on F and one on J, and do not answer with the mouse or touchpad. On a phone or tablet, tap the left or the right field below the picture; keep one finger ready over each field (on a phone, both thumbs). The shape stays until you answer, at most 1.5 seconds; the first press counts.": "Ekranın ortasında art arda şekiller görünür: Her biri ya kare ya da eşkenar dörtgendir (köşesi üzerinde duran bir kare). Hangi şekli gördüğünüzü olabildiğince hızlı ve doğru belirtin: Kare için F, eşkenar dörtgen için J tuşuna basın. Bir işaret parmağınızı F, diğerini J tuşunun üzerinde tutun; fareyle ya da dokunmatik yüzeyle yanıt vermeyin. Telefonda ya da tablette resmin altındaki sol ya da sağ düğmeye dokunun ve her düğmenin üzerinde bir parmağınızı hazır bekletin (telefonda iki başparmağınızı). Şekil, siz yanıt verene kadar, en fazla 1,5 saniye ekranda kalır; ilk basışınız sayılır.",
        "You start with 8 practice trials with feedback. Then come two parts of 84 trials each with a short break in between. The whole task takes about 4 minutes.": "Önce geri bildirimli 8 alıştırma denemesi yapılır. Ardından, aralarında kısa bir ara olan, her biri 84 denemelik iki bölüm gelir. Görevin tamamı yaklaşık 4 dakika sürer.",
        "Start practice": "Alıştırmayı başlat",
        "Skip task": "Görevi atla",
        // the practice end (the score in its own text node) and its input hint
        "Practice is over: ": "Alıştırma bitti: ",
        " of 8 trials were correct. Part 1 starts now with 84 trials. From now on, feedback only appears when you press the wrong key or answer too early or too slowly.": " / 8 deneme doğru. Şimdi 84 denemelik 1. bölüm başlıyor. Bundan sonra yalnızca yanlış tuşa bastığınızda, çok erken ya da çok yavaş yanıt verdiğinizde geri bildirim görünür.",
        "Please do not answer with a mouse, touchpad or pen in the main part: on a laptop use F and J (one index finger on each), on a phone or tablet keep one finger over each field.": "Asıl bölümde fare, dokunmatik yüzey ya da kalemle yanıt vermeyin: Dizüstü bilgisayarda F ve J tuşlarını kullanın (her birinin üzerinde bir işaret parmağınız olsun), telefonda ya da tablette her düğmenin üzerinde bir parmağınızı tutun.",
        "Start part 1": "1. bölümü başlat",
        "Repeat practice": "Alıştırmayı tekrarla",
        // the break between the parts
        "Break. Part 1 of 2 is done. Continue when you are ready.": "Kısa ara. Bölüm 1 / 2 bitti. Hazır olduğunuzda devam edin.",
        "Start part 2": "2. bölümü başlat",
        "Done – thank you!": "Bitti, teşekkürler!",
        // the feedback (practice: every outcome; main part: a wrong key, too early, too slow)
        "Correct": "Doğru",
        "Wrong key – that was the square (F)": "Yanlış tuş: Bu şekil kareydi (F)",
        "Wrong key – that was the diamond (J)": "Yanlış tuş: Bu şekil eşkenar dörtgendi (J)",
        "Wrong key": "Yanlış tuş",
        "Too slow": "Çok yavaş",
        "Too early": "Çok erken",
        // the pause page and the visibility notice, verbatim
        "The task is paused.": "Görev duraklatıldı.",
        "The last trial does not count.": "Son deneme sayılmaz.",
        "Resume": "Sürdür",
        "Make sure the grey field with both answer fields is fully visible, then continue.": "Gri alanın ve iki yanıt düğmesinin tamamının göründüğünden emin olun, sonra devam edin.",
        "Continue": "Devam et",
        // "End task" and its dialog, verbatim
        "End task": "Görevi bitir",
        "End the task? Your answers so far will then not count towards the class result.": "Görev bitirilsin mi? Bitirirseniz şimdiye kadarki yanıtlarınız sınıf sonucuna dâhil edilmez.",
        "Keep going": "Devam et",
        "End": "Bitir",
        "The question about ending appears after this trial.": "Bitirme sorusu bu denemeden sonra görünür."
    }),
    summary: section({
        "Oddball task: rare and frequent shapes": "Oddball görevi: seyrek ve sık şekiller",
        "You skipped the task.": "Görevi atladınız.",
        "Your participation is counted.": "Katılımınız sayılır.",
        "You ended the task early. This round gives no difference value.": "Görevi erken bitirdiniz. Bu katılımdan bir fark değeri hesaplanamıyor.",
        "It does not count towards the class result.": "Bu katılım sınıf sonucuna dâhil edilmez.",
        // the tiles, verbatim; a missing value is a dash read as "missing"
        "Frequent shape": "Sık şekil",
        "Rare shape": "Seyrek şekil",
        "Your difference": "Farkınız",
        "Right after a change of shape": "Şekil değiştikten hemen sonra",
        "varies a lot: fewer trials": "çok değişken: daha az deneme",
        "Wrong key: frequent / rare": "Yanlış tuş: sık / seyrek",
        "Too slow / too early": "Çok yavaş / çok erken",
        "missing": "yok",
        // the result sentences, verbatim (the number in its own text node)
        "Your difference needs more valid answers: in both parts at least 10 correct answers to the rare and 40 to the frequent shape, each between 150 ms and 1.5 s.": "Farkınızı hesaplamak için daha fazla geçerli yanıt gerekiyor: Her iki bölümde de seyrek şekil için en az 10, sık şekil için en az 40 doğru yanıt gerekir. Yanıtların her biri 150 ms ile 1,5 sn arasında olmalıdır.",
        "Averaged over both parts, you answered the same shape ": "İki bölümün ortalamasında aynı şekil için tepki süreniz, şekil seyrek olduğunda sık olduğu duruma göre ",
        " ms more slowly when it was rare than when it was frequent.": " ms daha uzundu.",
        " ms faster when it was rare than when it was frequent.": " ms daha kısaydı.",
        "You answered the same shape just as fast whether it was rare or frequent.": "Aynı şekil için tepki süreniz, şekil seyrek olduğunda da sık olduğunda da aynıydı.",
        // the input sentence of a run answered with a mouse, touchpad or pen
        "More than one in ten of your answers came from a mouse, touchpad or pen. Then every change of shape costs a movement to the other field, and the rare shape almost always follows the other shape – so your difference also contains this movement time.": "Yanıtlarınızın onda birinden fazlası fare, dokunmatik yüzey ya da kalemle verildi. Bu durumda şekil her değiştiğinde diğer düğmeye gitmek gerekir. Seyrek şekil de neredeyse her zaman diğer şekilden sonra gelir. Bu yüzden farkınız bu hareketin süresini de içerir.",
        "That is why it does not count towards the class result.": "Bu yüzden sınıf sonucuna dâhil edilmez.",
        // the resolution: which shape was rare in which part
        "In part 1 the square was rare, in part 2 the diamond.": "1. bölümde kare, 2. bölümde eşkenar dörtgen seyrekti.",
        "In part 1 the diamond was rare, in part 2 the square.": "1. bölümde eşkenar dörtgen, 2. bölümde kare seyrekti.",
        "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "Bu görevi bu cihazda tekrarladınız: Değerleriniz burada görünür, ama sınıf sonucuna yalnızca ilk katılım dâhil edilir."
    })
} satisfies TaskRuntimeCopyEntry
