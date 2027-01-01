import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// material note, the screens between the parts, the feedback, the
// interruption and visibility pages, the end dialog, the final question,
// the result tiles and texts); the stimuli are drawn shapes, no words
export default {
    instructions: section({
        "Which Way Does the Arrow Point?": "Ok hangi yönü gösteriyor?",
        // the specification's intro, verbatim
        "A small arrow appears briefly in the middle. Indicate as quickly and accurately as you can which way it points: F for left, J for right – on a phone or tablet, tap the left or right field below the picture. Sometimes shapes appear briefly at the edge. They do not matter for the task; attend only to the arrow. The task has a short practice and three parts with breaks and takes about six minutes.": "Ortada kısa süre küçük bir ok görünür. Gösterdiği yöne göre olabildiğince hızlı ve doğru yanıt verin: Sol için F, sağ için J tuşuna basın; telefonda ya da tablette resmin altındaki sol ya da sağ düğmeye dokunun. Bazen kenarda kısa süre şekiller görünür. Bunların görevle ilgisi yoktur; yalnızca oka dikkat edin. Görev kısa bir alıştırmadan ve aralarla ayrılan üç bölümden oluşur, yaklaşık altı dakika sürer.",
        "In a classroom session, the explanation and the results appear after the instructor releases them.": "Sınıf oturumunda açıklama ve sonuçlar, derste gösterildikten sonra burada görünür.",
        "8 practice trials, then 3 parts with 180 trials in all": "8 alıştırma denemesi, ardından toplam 180 denemelik 3 bölüm",
        // the example on the instructions page
        "A cross in the middle": "Ortada bir artı işareti",
        "Then the arrow: here to the left (F)": "Ardından ok: burada solu gösteriyor (F)",
        "left": "sol",
        "right": "sağ"
    }),
    runner: section({
        // the example on the instructions page
        "A cross in the middle": "Ortada bir artı işareti",
        "Then the arrow: here to the left (F)": "Ardından ok: burada solu gösteriyor (F)",
        // the start screen: the specification's intro and material note
        "A small arrow appears briefly in the middle. Indicate as quickly and accurately as you can which way it points: F for left, J for right – on a phone or tablet, tap the left or right field below the picture. Sometimes shapes appear briefly at the edge. They do not matter for the task; attend only to the arrow. The task has a short practice and three parts with breaks and takes about six minutes.": "Ortada kısa süre küçük bir ok görünür. Gösterdiği yöne göre olabildiğince hızlı ve doğru yanıt verin: Sol için F, sağ için J tuşuna basın; telefonda ya da tablette resmin altındaki sol ya da sağ düğmeye dokunun. Bazen kenarda kısa süre şekiller görünür. Bunların görevle ilgisi yoktur; yalnızca oka dikkat edin. Görev kısa bir alıştırmadan ve aralarla ayrılan üç bölümden oluşur, yaklaşık altı dakika sürer.",
        "In the last part, a large dark patch appears briefly a few times (a single change, no flicker). You can skip the task.": "Son bölümde birkaç kez kısa süre büyük, koyu bir leke görünür (her seferinde tek bir değişim, yanıp sönme yok). Görevi atlayabilirsiniz.",
        "Start practice": "Alıştırmayı başlat",
        "Skip task": "Görevi atla",
        // the answer fields
        "left": "sol",
        "right": "sağ",
        // the status line (updated between two trials only)
        "Practice": "Alıştırma",
        " of 8": " / 8",
        "Part 1 of 3": "Bölüm 1 / 3",
        " of 96": " / 96",
        "Part 2 of 3": "Bölüm 2 / 3",
        " of 36": " / 36",
        "Part 3 of 3": "Bölüm 3 / 3",
        " of 48": " / 48",
        // the message box: the practice feedback and the timeout note
        "Correct": "Doğru",
        "Wrong side": "Yanlış taraf",
        "Too slow": "Çok yavaş",
        "Too early": "Çok erken",
        "No answer recorded": "Yanıt kaydedilmedi",
        // the screens between the parts
        "Part 1 of 3 starts now (96 trials, without feedback). Attend only to the arrow.": "Bölüm 1 / 3 şimdi başlıyor (96 deneme, geri bildirim yok). Yalnızca oka dikkat edin.",
        "Start part 1": "1. bölümü başlat",
        "Some practice answers were wrong. As a reminder: arrow pointing left = F (left field), arrow pointing right = J (right field).": "Alıştırmada bazı yanıtlar yanlıştı. Hatırlatma: solu gösteren ok = F (soldaki düğme), sağı gösteren ok = J (sağdaki düğme).",
        "Practise again": "Alıştırmayı tekrarla",
        "Continue to part 1": "1. bölüme geç",
        "Part 1 is done. Short break. Part 2 of 3 (36 trials) continues the same way: attend only to the arrow.": "1. bölüm bitti. Kısa ara. Bölüm 2 / 3 (36 deneme) aynı şekilde devam eder: Yalnızca oka dikkat edin.",
        "Start part 2": "2. bölümü başlat",
        "Part 2 is done. Part 3 of 3 (48 trials) continues the same way. Now and then a patch appears briefly in the middle between two arrows; it needs no response.": "2. bölüm bitti. Bölüm 3 / 3 (48 deneme) aynı şekilde devam eder. Bazen bir oktan sonra, yenisi gelmeden önce, ortada kısa süre bir leke görünür; buna yanıt vermeniz gerekmez.",
        "Start part 3": "3. bölümü başlat",
        // the interruption and visibility pages (the specification's; the second interruption text drafted)
        "The picture and the answer fields are not fully visible. Scroll so that both are fully visible, or turn the device to portrait or enlarge the window. Then continue.": "Resim ve yanıt düğmeleri tamamen görünmüyor. Sayfayı ikisi de tamamen görünecek şekilde kaydırın, cihazı dikey çevirin ya da pencereyi büyütün. Sonra devam edin.",
        "The task was briefly interrupted (page in the background or window changed). This trial does not count. The next trial follows.": "Görev kısa süre kesintiye uğradı (sayfa arka planda kaldı ya da pencere boyutu, yakınlaştırma veya ekran yönü değişti). Bu deneme sayılmaz. Sonraki denemeyle devam edilir.",
        "The task was briefly interrupted (page in the background or window changed). The next trial follows.": "Görev kısa süre kesintiye uğradı (sayfa arka planda kaldı ya da pencere boyutu, yakınlaştırma veya ekran yönü değişti). Sonraki denemeyle devam edilir.",
        "Continue": "Devam et",
        // the end dialog (the specification's)
        "End task": "Görevi bitir",
        "End the task? Your answers so far are saved but only partly evaluated.": "Görev bitirilsin mi? Şimdiye kadarki yanıtlarınız kaydedilir, ama yalnızca bir kısmı analiz edilir.",
        "Continue the task": "Göreve devam et",
        "The dialog opens after this trial.": "Bitirme sorusu bu denemeden sonra görünür.",
        // the final question
        "One last question: have you done this task (arrows with shapes at the edge) before this run – also today or to try it out?": "Son bir soru: Bu görevi (oklar ve kenarda görünen şekiller) daha önce yaptınız mı? Bugün ya da yalnızca denemek için yapmış olmanız da sayılır.",
        "Yes": "Evet",
        "No": "Hayır",
        "Not sure": "Emin değilim",
        "Done": "Tamam",
        "Skip question": "Soruyu atla",
        "Thank you! Your answers are saved.": "Teşekkürler! Yanıtlarınız kaydedildi."
    }),
    summary: section({
        "Habituation and sensitisation: distraction by a repeated shape": "Alışma ve duyarlılaşma: tekrarlanan şeklin dikkat dağıtması",
        "You skipped the task.": "Görevi atladınız.",
        "Your participation is counted.": "Katılımınız sayılır.",
        "You ended the task early.": "Görevi erken bitirdiniz.",
        // the specification's note on the device marker
        "This device has shown this task before. Such runs are counted separately and are not part of the class result.": "Bu görev bu cihazda daha önce de gösterildi. Böyle katılımlar ayrı sayılır ve sınıf sonucuna dâhil edilmez.",
        // the specification's seven tiles and the two missing-value texts
        "Slowing by the shape at the start (section 1)": "Başlangıçta şeklin yol açtığı yavaşlama (kısım 1)",
        "Slowing at the end of part 1 (section 4)": "1. bölümün sonundaki yavaşlama (kısım 4)",
        "Decrease in slowing (section 1 minus 4)": "Yavaşlamadaki azalma (kısım 1 eksi 4)",
        "New minus familiar shape (part 2)": "Yeni eksi tanıdık şekil (2. bölüm)",
        "After the large minus after the small patch (part 3)": "Büyük lekeden sonra eksi küçük lekeden sonra (3. bölüm)",
        "Correct answers": "Doğru yanıtlar",
        "Typical response time without a shape (median)": "Şekil yokken tipik tepki süresi (medyan)",
        "not reached (task ended earlier)": "ulaşılmadı (görev daha önce bitirildi)",
        "not available (too few valid answers)": "hesaplanamıyor (geçerli yanıt sayısı çok az)",
        // the own figure (drafted caption; the groups as in the specification)
        "Your slowing by the shape (response time with minus without a shape, in ms): part 1 by section, part 2 with the familiar and the new shape, part 3 after the small and after the large patch. The dashed line is zero.": "Şeklin sizde yol açtığı yavaşlama (şekil varken eksi şekil yokken tepki süresi, ms): 1. bölüm kısımlara göre, 2. bölüm tanıdık ve yeni şekille, 3. bölüm küçük ve büyük lekeden sonra. Kesikli çizgi sıfırı gösterir.",
        "Your slowing by the shape per part (ms)": "Şeklin sizde yol açtığı yavaşlama, bölümlere göre (ms)",
        "familiar": "tanıdık",
        "new": "yeni",
        "after small": "küçükten sonra",
        "after large": "büyükten sonra",
        "Part 1": "1. bölüm",
        "Part 2": "2. bölüm",
        "Part 3": "3. bölüm",
        // the own figure's eight values for screen readers (drafted)
        "Part 1, section 1": "1. bölüm, kısım 1",
        "Part 1, section 2": "1. bölüm, kısım 2",
        "Part 1, section 3": "1. bölüm, kısım 3",
        "Part 1, section 4": "1. bölüm, kısım 4",
        "Part 2, familiar shape": "2. bölüm, tanıdık şekil",
        "Part 2, new shape": "2. bölüm, yeni şekil",
        "Part 3, after the small patch": "3. bölüm, küçük lekeden sonra",
        "Part 3, after the large patch": "3. bölüm, büyük lekeden sonra",
        "Your own values rest on few trials and vary a lot; a negative value is not an error.": "Kişisel değerleriniz az sayıda denemeye dayanır ve çok değişkendir; negatif bir değer hata değildir."
    })
} satisfies TaskRuntimeCopyEntry
