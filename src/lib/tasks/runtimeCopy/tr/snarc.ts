import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// screens, the assignment lines, the feedback, the pause page, the end
// dialog, the result tiles and sentences); the stimuli are the digits
// 1-9 without 5, which equal no key here (tests/snarc.test.ts)
export default {
    instructions: section({
        "Even or Odd?": "Tek mi, çift mi?",
        // the specification's introduction, verbatim
        "In each trial a digit appears in the middle. Decide as quickly and as accurately as possible whether it is even or odd.": "Her denemede ekranın ortasında bir rakam görünür. Rakamın tek mi, çift mi olduğuna olabildiğince hızlı ve doğru karar verin.",
        "One of the two answers belongs to the left side, the other to the right. The task has two parts; after the first part the assignment switches. Before each part you see the assignment and practise 8 trials with feedback.": "İki yanıttan biri sol tarafa, diğeri sağ tarafa aittir. Görevde iki bölüm var; ilk bölümden sonra yanıtlar taraf değiştirir. Her bölümden önce hangi yanıtın hangi tarafta olduğu gösterilir ve geri bildirimli 8 alıştırma denemesi yapılır.",
        "On a laptop: left index finger on F, right index finger on J – please do not use the mouse. On a phone: hold it upright with both hands and tap the left field with your left thumb and the right field with your right thumb.": "Dizüstü bilgisayarda: Sol işaret parmağınızı F, sağ işaret parmağınızı J tuşunun üzerinde tutun; fareyi kullanmayın. Telefonda: Telefonu iki elinizle dikey tutun, soldaki düğmeye sol, sağdaki düğmeye sağ başparmağınızla dokunun.",
        "There are 160 trials in all. The whole task takes about 5 minutes.": "Toplam 160 deneme var. Görevin tamamı yaklaşık 5 dakika sürer."
    }),
    runner: section({
        // the preview on the instructions page (it speaks like the runner)
        "left (F)": "sol (F)",
        "right (J)": "sağ (J)",
        "Which side is even and which is odd is shown before each part.": "Hangi tarafın çift, hangi tarafın tek için olduğu her bölümden önce gösterilir.",
        // the progress line
        "Get ready …": "Hazırlanın…",
        "Practice · trial ": "Alıştırma · Deneme ",
        " of 8": " / 8",
        "Part ": "Bölüm ",
        " of 2 · trial ": " / 2 · Deneme ",
        " of 80": " / 80",
        // the answer fields (lower case on purpose: not the noun „Gerade“)
        "even": "çift",
        "odd": "tek",
        // the assignment, always left first, in the device's wording
        "Left side – key F: even · Right side – key J: odd": "Sol taraf, F tuşu: çift · Sağ taraf, J tuşu: tek",
        "Left side – key F: odd · Right side – key J: even": "Sol taraf, F tuşu: tek · Sağ taraf, J tuşu: çift",
        "Left field – left thumb: even · Right field – right thumb: odd": "Soldaki düğme, sol başparmak: çift · Sağdaki düğme, sağ başparmak: tek",
        "Left field – left thumb: odd · Right field – right thumb: even": "Soldaki düğme, sol başparmak: tek · Sağdaki düğme, sağ başparmak: çift",
        // the screens, verbatim
        "Part 1 of 2": "Bölüm 1 / 2",
        "Answer as quickly and as accurately as possible. You first practise 8 trials with feedback.": "Olabildiğince hızlı ve doğru yanıt verin. Önce geri bildirimli 8 alıştırma denemesi yapılır.",
        "Start practice": "Alıştırmayı başlat",
        "Skip task": "Görevi atla",
        "Practice is over: ": "Alıştırma bitti: ",
        " of 8 correct. Part ": " / 8 doğru. Şimdi başlayan bölüm: ",
        " of 2 starts now: 80 trials with this assignment. From now on, feedback only follows errors.": " / 2. 80 deneme boyunca yanıtların tarafları aynı kalır. Bundan sonra yalnızca yanlış yanıtlarda geri bildirim verilir.",
        "Please answer with the keys F and J, not with the mouse.": "Fareyle değil, F ve J tuşlarıyla yanıt verin.",
        "Start part 1": "1. bölümü başlat",
        "Start part 2": "2. bölümü başlat",
        "Repeat practice": "Alıştırmayı tekrarla",
        "Part 1 is done – take a short break. Now the assignment switches:": "1. bölüm bitti. Kısa bir ara verin. Şimdi yanıtlar taraf değiştiriyor:",
        "You first practise 8 trials with feedback again.": "Önce yine geri bildirimli 8 alıştırma denemesi yapılır.",
        "Done – thank you!": "Bitti, teşekkürler!",
        // the feedback: the practice words (PracticeFeedback) and the main part's lines
        "Correct": "Doğru",
        "Wrong": "Yanlış",
        "Too slow": "Çok yavaş",
        "Too early": "Çok erken",
        "Left: even · Right: odd": "Sol: çift · Sağ: tek",
        "Left: odd · Right: even": "Sol: tek · Sağ: çift",
        "Too early – wait until the digit appears.": "Çok erken: Rakam görünene kadar bekleyin.",
        // the pause page, verbatim
        "The task is paused.": "Görev duraklatıldı.",
        "The last trial does not count.": "Son deneme sayılmaz.",
        "Make sure the light grey digit field and both answer fields are fully visible, then choose “Resume”.": "Açık gri rakam alanının ve iki yanıt düğmesinin tamamının göründüğünden emin olun, sonra “Sürdür” düğmesine basın.",
        "Resume": "Sürdür",
        // "End task" and its dialog, verbatim
        "End task": "Görevi bitir",
        "End the task? Your answers so far will then not count towards the class result.": "Görev bitirilsin mi? Bitirirseniz şimdiye kadarki yanıtlarınız sınıf sonucuna dâhil edilmez.",
        "Keep going": "Devam et",
        "End": "Bitir",
        "The question about ending appears after this trial.": "Bitirme sorusu bu denemeden sonra görünür."
    }),
    summary: section(
        {
            "SNARC effect: numbers and space in parity judgments": "SNARC etkisi: teklik–çiftlik yargılarında sayılar ve uzamsal konum",
            "You skipped the task.": "Görevi atladınız.",
            "Your participation is counted.": "Katılımınız sayılır.",
            "You ended the task early. This round gives no slope.": "Görevi erken bitirdiniz. Bu katılımdan bir eğim hesaplanamıyor.",
            "It does not count towards the class result.": "Bu katılım sınıf sonucuna dâhil edilmez.",
            // the tiles, verbatim; a missing value is a dash read as "missing"
            "Your slope": "Eğiminiz",
            "per number step": "sayı adımı başına",
            "Large minus small digits": "Büyük − küçük rakamlar",
            "Correct": "Doğru",
            "Response time (median)": "Tepki süresi (medyan)",
            "missing": "yok",
            // the personal figure
            "right minus left (ms)": "sağ − sol (ms)",
            "Digit": "Rakam",
            "Above 0: faster on the left · below 0: faster on the right": "0’ın üstü: solda daha hızlı · 0’ın altı: sağda daha hızlı",
            // the result sentences, verbatim (the number in its own text node)
            "With every number one step larger, the right side gained ": "Sayı her bir adım büyüdüğünde sağ taraftaki yanıtlarınız soldakilere göre ortalama ",
            " ms on the left, on average: small numbers were relatively faster on the left, large ones relatively faster on the right.": " ms hızlandı: Küçük sayılarda sol taraf, büyük sayılarda sağ taraf göreli olarak daha hızlıydı.",
            "With every number one step larger, the left side gained ": "Sayı her bir adım büyüdüğünde sol taraftaki yanıtlarınız sağdakilere göre ortalama ",
            " ms on the right, on average – the reverse of the pattern that is typical for people who read from left to right.": " ms hızlandı. Bu, soldan sağa okuyan kişilerde tipik olan örüntünün tersidir.",
            "For you, the difference between right and left did not depend on the size of the number (slope 0.0).": "Sizde sağ ile sol arasındaki fark, sayının büyüklüğüne bağlı değildi (eğim 0,0).",
            "A single value from 160 trials is very uncertain: a second round would probably give a clearly different value, and even with a real effect many individuals show the reverse direction by chance.": "160 denemeden elde edilen tek bir değer çok belirsizdir: İkinci bir katılımda büyük olasılıkla belirgin biçimde farklı bir değer çıkar. Etki gerçekten var olsa bile birçok kişide rastlantı sonucu ters yön görülür.",
            "Your slope needs more valid answers: for every digit, at least 5 correct answers between 200 and 1,500 ms on each side.": "Eğiminizi hesaplamak için daha fazla geçerli yanıt gerekiyor: her rakam için iki tarafta da 200 ile 1.500 ms arasında en az 5 doğru yanıt.",
            "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "Bu görevi bu cihazda tekrarladınız: Değerleriniz burada görünür, ama sınıf sonucuna yalnızca ilk katılım dâhil edilir.",
            "You answered mostly with the mouse or a pen. A pointer that travels between the fields changes the response times for each side.": "Yanıtlarınızın çoğunu fareyle ya da kalemle verdiniz. Düğmeler arasında gidip gelen bir imleç, her tarafın tepki sürelerini değiştirir.",
            "That is why this round does not count towards the class result.": "Bu yüzden bu katılım sınıf sonucuna dâhil edilmez."
        },
        {
            // the personal figure's accessible name around the slope (aria-label)
            "Right-minus-left difference by digit with the fitted line, slope ": "Uyum doğrusuyla birlikte rakama göre sağ − sol farkı, eğim ",
            " ms per number step": " ms (sayı adımı başına)"
        }
    )
} satisfies TaskRuntimeCopyEntry
