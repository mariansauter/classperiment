import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// screens, the question line, the fields, the progress lines, the
// feedback, the pause texts, the end dialog, the result tiles, the
// figure and the sentences); the stimuli are boxes, a cross, a circle and
// a square drawn in code, without any text
export default {
    instructions: section({
        "First or at the Same Time?": "Önce mi, aynı anda mı?",
        // the specification's introduction, verbatim
        "In each trial you see two boxes to the left and right of a cross. A circle appears in one box and a square in the other – one shortly after the other or exactly at the same time.": "Her denemede bir artı işaretinin solunda ve sağında iki kutu görünür. Kutuların birinde daire, diğerinde kare belirir: biri diğerinden kısa süre sonra ya da ikisi tam aynı anda.",
        "Just before, one of the boxes is marked: its outline turns thick for a moment. The marking says nothing about which shape comes first: the shape in the marked box comes first just as often as the other one.": "Bundan hemen önce kutulardan biri işaretlenir: Kenar çizgisi bir an kalınlaşır. Bu işaret, hangi şeklin önce geleceğini haber vermez: İşaretli kutudaki şekil, diğeriyle aynı sıklıkta önce gelir.",
        "Keep your eyes on the cross in the middle during a trial.": "Deneme sırasında gözlerinizi ortadaki artı işaretinden ayırmayın.",
        "The task has two parts. In one part you say which shape came first: F for the circle, J for the square. In the other you say whether both came at the same time: F for ‘same time’, J for ‘in sequence’. On a phone, tap the two fields below the boxes.": "Görevde iki bölüm var. Bir bölümde hangi şeklin önce geldiğini belirtirsiniz: daire için F, kare için J tuşu. Diğer bölümde ikisinin aynı anda gelip gelmediğini belirtirsiniz: “Aynı anda” için F, “Art arda” için J tuşu. Telefonda kutuların altındaki iki düğmeden birine dokunun.",
        "Speed does not matter; you have 2.5 seconds for each answer. If you are unsure, go with your impression.": "Hız önemli değil; her yanıt için 2,5 saniyeniz var. Emin değilseniz izleniminize göre karar verin.",
        "Before each part you practise 4 trials with feedback; then 54 trials follow in each part without feedback. The whole task takes about 5 minutes.": "Her bölümden önce geri bildirimli 4 alıştırma denemesi yapılır; ardından her bölümde geri bildirimsiz 54 deneme gelir. Görevin tamamı yaklaşık 5 dakika sürer.",
        // the preview's caption
        "A circle and a square appear – one after the other or at the same time.": "Bir daire ve bir kare görünür: art arda ya da aynı anda."
    }),
    runner: section({
        // the answer fields (the preview on the instructions page speaks like the runner)
        "Circle": "Daire",
        "Square": "Kare",
        "Same time": "Aynı anda",
        "In sequence": "Art arda",
        "A circle and a square appear – one after the other or at the same time.": "Bir daire ve bir kare görünür: art arda ya da aynı anda.",
        // the question line of a part
        "Which shape came first?": "Hangi şekil önce geldi?",
        "Did both come at the same time?": "İkisi aynı anda mı geldi?",
        // the instruction of a part (start screen and switch screen; the part's number in its own text node)
        "Part ": "Bölüm ",
        " of 2: Which shape came first? Press F if the circle came first and J if the square came first – or tap the matching field. If they seemed simultaneous to you, go with your impression.": " / 2: Hangi şekil önce geldi? Önce daire geldiyse F, önce kare geldiyse J tuşuna basın ya da ilgili düğmeye dokunun. Size aynı anda gelmiş gibi göründüyse izleniminize göre karar verin.",
        " of 2: Did both shapes come at the same time? Press F for ‘same time’ and J for ‘in sequence’ – or tap the matching field.": " / 2: İki şekil aynı anda mı geldi? “Aynı anda” için F, “Art arda” için J tuşuna basın ya da ilgili düğmeye dokunun.",
        // the start screen
        "Keep your eyes on the cross during a trial. The brief marking of a box says nothing about the order.": "Deneme sırasında gözlerinizi artı işaretinden ayırmayın. Bir kutunun kısa süre işaretlenmesi, sıra hakkında bilgi vermez.",
        "Start practice": "Alıştırmayı başlat",
        "Skip task": "Görevi atla",
        // the practice end (the score in its own text node)
        "Practice is over: ": "Alıştırma bitti: ",
        " of 4 correct. Now 54 trials follow without feedback.": " / 4 doğru. Şimdi geri bildirimsiz 54 deneme geliyor.",
        "Start part 1": "1. bölümü başlat",
        "Start part 2": "2. bölümü başlat",
        "Repeat practice": "Alıştırmayı tekrarla",
        // the switch between the parts
        "Part 1 is done. Now the question changes.": "1. bölüm bitti. Şimdi soru değişiyor.",
        "Done – thank you!": "Bitti, teşekkürler!",
        // the progress line (the numbers in their own text nodes)
        "Get ready …": "Hazırlanın…",
        " of 2 · practice · trial ": " / 2 · Alıştırma · Deneme ",
        " of 4": " / 4",
        " of 2 · trial ": " / 2 · Deneme ",
        " of 54": " / 54",
        // the feedback line
        "Correct": "Doğru",
        "The circle came first.": "Önce daire geldi.",
        "The square came first.": "Önce kare geldi.",
        "Both came at the same time.": "İkisi aynı anda geldi.",
        "They came one after the other.": "Art arda geldiler.",
        "No answer recorded": "Yanıt kaydedilmedi",
        "Too early – wait for both shapes": "Çok erken: İki şekli de bekleyin",
        // the pause texts (the wording of emotional_dot_probe, as the task's own entries) and the visibility notice
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "Sayfa arka planda kaldığı için görev duraklatıldı. Bu deneme sayılmaz. Hazır olduğunuzda devam edin.",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "Bir deneme sırasında pencere boyutu, yakınlaştırma ya da ekran yönü değiştiği için görev duraklatıldı. Bu deneme sayılmaz. Cihazı sabit tutun ve hazır olduğunuzda devam edin.",
        "The task paused because the page was in the background. Continue when you are ready.": "Sayfa arka planda kaldığı için görev duraklatıldı. Hazır olduğunuzda devam edin.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "Pencere boyutu, yakınlaştırma ya da ekran yönü değiştiği için görev duraklatıldı. Cihazı sabit tutun ve hazır olduğunuzda devam edin.",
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
        "Prior entry: temporal order vs simultaneity judgments": "Öncelikli giriş (prior entry): sıra ve eş zamanlılık yargıları",
        "You skipped the task.": "Görevi atladınız.",
        "Your participation is counted.": "Katılımınız sayılır.",
        "You ended the task early.": "Görevi erken bitirdiniz.",
        "This round does not count towards the class result.": "Bu katılım sınıf sonucuna dâhil edilmez.",
        // the tiles, verbatim; a missing value is a dash read as "missing"
        "Order: shift towards the marked shape": "Sıra: işaretli şeklin lehine kayma",
        "Simultaneity: shift towards the marked shape": "Eş zamanlılık: işaretli şeklin lehine kayma",
        "At 0 ms: marked shape chosen first": "0 ms farkta: “işaretli şekil önce” yanıtı",
        "Order correct at 100 and 133 ms": "100 ve 133 ms farkta sıra doğru",
        "missing": "yok",
        // the personal figure (the axis title in two text nodes after the colon)
        "Your answers by onset difference": "Zaman farkına göre yanıtlarınız",
        "Onset difference:": "Zaman farkı:",
        "marked shape first (+) or later (−) (ms)": "işaretli şekil önce (+) ya da sonra (−) (ms)",
        "Marked shape first": "İşaretli şekil önce",
        "Answer ‘same time’": "“Aynı anda” yanıtı",
        // the result sentences, verbatim (the number in its own text node)
        "When both appeared at the same time, you chose the shape in the marked box first in ": "Şekillerin aynı anda göründüğü denemelerin yüzde ",
        " % of the trials.": "kadarında önce gelen şekil olarak işaretli kutudakini seçtiniz.",
        "Across all onset differences, you chose the marked shape as if it had come ": "Bütün zaman farkları birlikte ele alındığında, işaretli şekli sanki ",
        " ms earlier.": " ms daha erken gelmiş gibi seçtiniz.",
        " ms later.": " ms daha geç gelmiş gibi seçtiniz.",
        "Across all onset differences, your order judgments were shifted neither towards the marked nor towards the other shape.": "Bütün zaman farkları birlikte ele alındığında, sıra yargılarınız ne işaretli şeklin ne de diğer şeklin lehine kaydı.",
        // the simultaneity sentence: its closing period apart, so its words differ from the order sentence's
        "On average, your ‘same time’ answers centred on about the point where the marked shape came ": "“Aynı anda” yanıtlarınız, ortalama olarak, işaretli şeklin yaklaşık ",
        " ms later": " ms daha geç geldiği noktada toplandı",
        " ms earlier": " ms daha erken geldiği noktada toplandı",
        "On average, your ‘same time’ answers centred on about the point where both shapes came exactly at the same time.": "“Aynı anda” yanıtlarınız, ortalama olarak, iki şeklin tam aynı anda geldiği noktanın yakınında toplandı.",
        // why a value is missing
        "Your order value needs more valid answers: at least 3 at every onset difference and at least 40 of 54 in total.": "Sıra değerinizi hesaplamak için daha fazla geçerli yanıt gerekiyor: zaman farklarının her birinde en az 3, toplamda 54 denemeden en az 40 geçerli yanıt.",
        "For your order value, you chose the shape that really came first too rarely at the large onset differences (100 and 133 ms; below 75 %). Perhaps the keys were swapped.": "Sıra değeriniz hesaplanamadı: Büyük zaman farklarında (100 ve 133 ms) gerçekten önce gelen şekli çok seyrek seçtiniz (%75’in altında). Tuşları karıştırmış olabilirsiniz.",
        "For your order value, your device’s frame rate changed during the part, so the onset differences are no longer comparable.": "Sıra değeriniz hesaplanamadı: Bu bölüm sırasında cihazınızın görüntü hızı değişti. Bu yüzden zaman farkları artık karşılaştırılamıyor.",
        "Your simultaneity value needs more valid answers: at least 3 at every onset difference and at least 40 of 54 in total.": "Eş zamanlılık değerinizi hesaplamak için daha fazla geçerli yanıt gerekiyor: zaman farklarının her birinde en az 3, toplamda 54 denemeden en az 40 geçerli yanıt.",
        "For your simultaneity value, you chose ‘same time’ about as often at small as at large onset differences; no centre can be determined from that.": "Eş zamanlılık değeriniz hesaplanamadı: Küçük ve büyük zaman farklarında yaklaşık aynı sıklıkta “Aynı anda” yanıtını seçtiniz; bundan bir orta nokta belirlenemiyor.",
        "For your simultaneity value, your device’s frame rate changed during the part, so the onset differences are no longer comparable.": "Eş zamanlılık değeriniz hesaplanamadı: Bu bölüm sırasında cihazınızın görüntü hızı değişti. Bu yüzden zaman farkları artık karşılaştırılamıyor.",
        "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "Bu görevi bu cihazda tekrarladınız: Değerleriniz burada görünür, ama sınıf sonucuna yalnızca ilk katılım dâhil edilir."
    })
} satisfies TaskRuntimeCopyEntry
