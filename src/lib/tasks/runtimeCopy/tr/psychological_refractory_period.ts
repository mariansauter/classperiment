import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the introduction, the feedback
// lines, the screens, the pause and end texts, the result sentences) in
// its du-form; every German meaning has its own English key ("Continue" =
// „Weiter", "Resume" = „Fortsetzen", "Keep going" = „Weitermachen", "End
// task" = „Aufgabe beenden", "End" = „Beenden", "Skip task" = „Aufgabe
// überspringen"). The stimuli are shapes without text.
export default {
    instructions: section({
        "Shape and Arrow": "Şekil ve ok",
        // the specification's introduction, verbatim
        "Each trial shows two signs in quick succession: first a shape on the left, then an arrow on the right. Answer both – always the shape first, then the arrow.": "Her denemede kısa aralıkla iki simge görünür: önce solda bir şekil, sonra sağda bir ok. İkisi için de yanıt verin, her zaman önce şekil, sonra ok için.",
        "Shape with your left hand: D for a circle, F for a square.": "Şekil için sol elinizi kullanın: daire için D, kare için F tuşuna basın.",
        "Arrow with your right hand: J for an arrow pointing left, K for an arrow pointing right.": "Ok için sağ elinizi kullanın: ok solu gösteriyorsa J, sağı gösteriyorsa K tuşuna basın.",
        "On a phone, hold it upright and tap the shape with your left thumb and the arrow with your right thumb. On a laptop, please use the keys, not the mouse.": "Telefonu dikey tutun; şekil için sol, ok için sağ başparmağınızla dokunun. Dizüstü bilgisayarda fareyi değil, tuşları kullanın.",
        "Answer the shape as soon as it appears, without waiting for the arrow. Then answer the arrow as quickly and accurately as possible.": "Şekil görünür görünmez yanıt verin, oku beklemeyin. Ardından ok için olabildiğince hızlı ve doğru yanıt verin.",
        "You start with 8 practice trials with feedback. Then come 80 trials in two blocks with a short break. The whole task takes about 4 minutes.": "Önce geri bildirimli 8 alıştırma denemesi var. Ardından kısa bir arayla iki blokta 80 deneme gelir. Görevin tamamı yaklaşık 4 dakika sürer."
    }),
    runner: section({
        // the progress line
        "Practice · trial ": "Alıştırma · Deneme ",
        " of 8": " / 8",
        "Block ": "Blok ",
        " of 2 · trial ": " / 2 · Deneme ",
        " of 40": " / 40",
        // the four answer fields' accessible names (the specification's)
        "Circle (D)": "Daire (D)",
        "Square (F)": "Kare (F)",
        "Arrow pointing left (J)": "Solu gösteren ok (J)",
        "Arrow pointing right (K)": "Sağı gösteren ok (K)",
        // the feedback lines, verbatim
        "Correct": "Doğru",
        "Shape: wrong key": "Şekil: yanlış tuş",
        "Arrow: wrong key": "Ok: yanlış tuş",
        "Shape first, then the arrow": "Önce şekil, sonra ok",
        "Too slow": "Çok yavaş",
        "Too early": "Çok erken",
        "Almost at the same time – answer the shape right away, without waiting for the arrow": "Neredeyse aynı anda: Şekil için hemen yanıt verin, oku beklemeyin",
        "One pointer for both answers does not count – use the keys D, F, J, K or two fingers": "İki yanıt da aynı işaretçiyle verilirse sayılmaz: D, F, J, K tuşlarını ya da iki parmağınızı kullanın",
        // the screens, verbatim
        "Start practice": "Alıştırmayı başlat",
        "Skip task": "Görevi atla",
        "Practice is over: ": "Alıştırma bitti: ",
        " of 8 trials were fully correct.": " / 8 deneme tümüyle doğru.",
        "The main part starts now: 80 trials in two blocks. From now on, feedback only follows errors and answers given almost at the same time.": "Şimdi asıl bölüm başlıyor: iki blokta 80 deneme. Bundan sonra yalnızca hatalardan ve neredeyse aynı anda verilen yanıtlardan sonra geri bildirim görünür.",
        "Start the main part": "Asıl bölümü başlat",
        "Repeat practice": "Alıştırmayı tekrarla",
        "Break. Block 1 of 2 is done. Remember: answer the shape as soon as it appears, then the arrow.": "Ara. Blok 1 / 2 bitti. Unutmayın: Şekil görünür görünmez yanıt verin, ardından ok için yanıt verin.",
        "Continue": "Devam et",
        "The task is paused. The last trial does not count.": "Görev duraklatıldı. Son deneme sayılmaz.",
        // a pause that voided nothing, and an area that could not be shown whole (drafted)
        "The task is paused.": "Görev duraklatıldı.",
        "The task is paused. Make sure the grey field and the four answer fields are fully visible.": "Görev duraklatıldı. Gri alanın ve dört yanıt düğmesinin tamamen göründüğünden emin olun.",
        "Resume": "Sürdür",
        "Done – thank you!": "Bitti, teşekkürler!",
        // "End task" and its dialog, verbatim
        "End task": "Görevi bitir",
        "End the task? Your answers so far will then not count towards the class result.": "Görev bitirilsin mi? Bitirirseniz şimdiye kadarki yanıtlarınız sınıf sonucuna dâhil edilmez.",
        "Keep going": "Devam et",
        "End": "Bitir",
        "The question about ending appears after this trial.": "Bitirme sorusu bu denemeden sonra görünür."
    }),
    summary: section({
        "Psychological refractory period (PRP): two tasks in quick succession": "Psikolojik refrakter dönem (PRP): art arda iki görev",
        "You skipped the task.": "Görevi atladınız.",
        "Your participation is counted.": "Katılımınız sayılır.",
        "You ended the task early. This round gives no PRP effect.": "Görevi erken bitirdiniz. Bu yüzden PRP etkiniz hesaplanamıyor.",
        "It does not count towards the class result.": "Bu katılım sınıf sonucuna dâhil edilmez.",
        // the tiles, verbatim; a missing value is a dash read as "missing"
        "Arrow at a 50 ms interval": "Ok, 50 ms aralıkta",
        "Arrow at a 950 ms interval": "Ok, 950 ms aralıkta",
        "Your PRP effect": "PRP etkiniz",
        "Shape at 50 / 950 ms": "Şekil, 50 / 950 ms aralıkta",
        "Correct: shape / arrow": "Doğru yanıtlar: şekil / ok",
        "Answered almost at the same time": "Neredeyse aynı anda yanıtlanan",
        "missing": "yok",
        // the personal figure (the title drafted, the legend verbatim)
        "Your median response times at the four intervals, each counted from its own sign": "Dört aralıktaki medyan tepki süreleriniz; her süre kendi simgesinin ortaya çıkışından itibaren ölçülür",
        "Shape (first)": "Şekil (önce)",
        "Arrow (second)": "Ok (sonra)",
        // the result sentences, verbatim
        "Your PRP effect needs more valid trials: at every interval at least 8 trials with both answers correct, the shape first, not at the same time and not both with the mouse or a pen.": "PRP etkinizi hesaplamak için geçerli deneme sayısı yetersiz: Her aralıkta, iki yanıtın da doğru olduğu, önce şekil için yanıt verilen, yanıtların aynı anda gelmediği ve ikisinin birden fareyle ya da kalemle verilmediği en az 8 deneme gerekir.",
        "At a 50 ms interval you needed just as long (median, counted from the arrow's appearance) as at 950 ms.": "50 ms aralıkta ok için tepki süreniz (medyan, okun ortaya çıkışından itibaren) 950 ms aralıktakiyle aynı.",
        "At a 50 ms interval you needed ": "50 ms aralıkta ok için tepki süreniz ",
        " ms longer (median, counted from the arrow's appearance) than at 950 ms.": " ms daha uzun (950 ms aralıkla karşılaştırıldığında; medyan, okun ortaya çıkışından itibaren).",
        " ms less (median, counted from the arrow's appearance) than at 950 ms.": " ms daha kısa (950 ms aralıkla karşılaştırıldığında; medyan, okun ortaya çıkışından itibaren).",
        "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "Bu görevi bu cihazda tekrarladınız: Değerleriniz burada görünür, ama sınıf sonucuna yalnızca ilk katılım dâhil edilir.",
        "You answered mostly with the mouse or a pen. One pointer for both tasks slows the second answer further.": "Çoğunlukla fareyle ya da kalemle yanıt verdiniz. İki görev için tek bir işaretçi kullanmak ikinci yanıtı ayrıca yavaşlatır.",
        "That is why this round does not count towards the class result.": "Bu yüzden bu katılım sınıf sonucuna dâhil edilmez."
    })
} satisfies TaskRuntimeCopyEntry
