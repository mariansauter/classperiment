import { section, type TaskRuntimeCopyEntry } from "../types"

// The German sentences of the specification (instruction, try-out,
// the screen before the main part, the start screen, the omission
// message, the feedback line) in its du-form; no number or colour name
// is shown during the task. The wheel's aria-valuetext is set by the
// runner in the page's language (not a localized attribute).
export default {
    instructions: section({
        "Colours in Memory": "Bellekteki renkler",
        "Remember the colours and their positions. After a short pause, one position is highlighted. On the colour wheel, choose the colour that was there as precisely as you can, and confirm your choice. Accuracy matters more than speed. You have up to 8 seconds for this.": "Renkleri ve konumlarını aklınızda tutun. Kısa bir aradan sonra bir konum vurgulanır. Bu konumda bulunan rengi renk çemberinde olabildiğince doğru seçin ve seçiminizi onaylayın. Doğruluk hızdan daha önemlidir. Bunun için en fazla 8 saniyeniz var.",
        "First you try out the colour wheel, then you practise 6 times. In a classroom session, the explanation and results appear after the instructor releases them.": "Önce renk çemberini denersiniz, ardından 6 alıştırma denemesi yaparsınız. Sınıf oturumunda açıklama ve sonuçlar, derste gösterildikten sonra burada görünür.",
        "1 try-out, 6 practice trials, then 48 trials in 2 blocks": "1 kullanım örneği, 6 alıştırma denemesi, ardından 2 blokta 48 deneme"
    }),
    runner: section({
        "For this task you need to be able to tell colours apart. You can skip the task.": "Bu görev için renkleri birbirinden ayırt edebilmeniz gerekir. Görevi atlayabilirsiniz.",
        "Start": "Başlat",
        "Skip task": "Görevi atla",
        "Try out the colour wheel. Here the target colour stays visible. Click or tap the matching hue, then choose “Confirm colour”.": "Renk çemberini deneyin. Hedef renk burada ekranda kalır. Aynı renk tonuna tıklayın ya da dokunun, ardından “Rengi onayla” düğmesine basın.",
        "You can also drag along the ring. With the keyboard, the arrow keys move the choice from the top of the wheel in small steps, with Shift in larger steps; Enter or the space bar confirms.": "Seçimi halka boyunca sürükleyerek de yapabilirsiniz. Klavyede yön tuşları, seçimi çemberin en üstünden başlayarak küçük adımlarla, Shift tuşuyla birlikte daha büyük adımlarla kaydırır; Enter tuşu ya da boşluk tuşu seçimi onaylar.",
        "Get ready …": "Hazırlanın…",
        "Try-out": "Kullanım örneği",
        "Practice": "Alıştırma",
        "Block ": "Blok ",
        " of 2": " / 2",
        "Colour wheel": "Renk çemberi",
        "Arrow keys choose a colour, Enter or the space bar confirms.": "Yön tuşlarıyla renk seçilir, Enter tuşu ya da boşluk tuşuyla onaylanır.",
        "Confirm colour": "Rengi onayla",
        "Target": "Hedef",
        "Your colour": "Seçtiğiniz renk",
        "Deviation: ": "Sapma: ",
        "° on the colour wheel": "° (renk çemberinde)",
        "No confirmed colour recorded": "Onaylanan renk yok",
        "Choose a colour on the wheel and confirm it within 8 seconds.": "Çemberde bir renk seçin ve 8 saniye içinde onaylayın.",
        "Now 6 practice trials follow, with the timing of the task. After each one you see the target colour, your colour and the deviation.": "Şimdi görevin gerçek akışıyla 6 alıştırma denemesi geliyor. Her denemeden sonra hedef rengi, kendi renginizi ve sapmayı görürsünüz.",
        "Start practice": "Alıştırmayı başlat",
        "Now 48 trials follow. You will get a summary only at the end.": "Şimdi 48 deneme geliyor. Sonuç özetini ancak görevin sonunda görürsünüz.",
        "Short break. Continue when you are ready.": "Kısa ara. Hazır olduğunuzda devam edin.",
        "Continue": "Devam et",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "Bir deneme sırasında pencere boyutu, yakınlaştırma ya da ekran yönü değiştiği için görev duraklatıldı. Bu deneme sayılmaz. Cihazı sabit tutun ve hazır olduğunuzda devam edin.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "Sayfa arka planda kaldığı için görev duraklatıldı. Bu deneme sayılmaz. Hazır olduğunuzda devam edin.",
        // the pauses that void no trial (between trials, after an answer, during the frame measurement)
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "Pencere boyutu, yakınlaştırma ya da ekran yönü değiştiği için görev duraklatıldı. Cihazı sabit tutun ve hazır olduğunuzda devam edin.",
        "The task paused because the page was in the background. Continue when you are ready.": "Sayfa arka planda kaldığı için görev duraklatıldı. Hazır olduğunuzda devam edin.",
        "Done. Thank you.": "Bitti. Teşekkürler."
    }),
    summary: section({
        "Continuous colour report: two or six colours": "Sürekli renk bildirimi: iki ya da altı renk",
        "Continuous colour report: two or four colours": "Sürekli renk bildirimi: iki ya da dört renk",
        "You skipped the task. Your participation is counted.": "Görevi atladınız. Katılımınız sayılır.",
        "Your additional deviation with 6 colours is": "6 renkte ek sapmanız:",
        "Your additional deviation with 4 colours is": "4 renkte ek sapmanız:",
        ": the mean deviation on the colour wheel with six colours minus that with two.": ". Bu değer, renk çemberinde altı renkteki ortalama sapmadan iki renkteki ortalama sapma çıkarılarak bulunur.",
        ": the mean deviation on the colour wheel with four colours minus that with two.": ". Bu değer, renk çemberinde dört renkteki ortalama sapmadan iki renkteki ortalama sapma çıkarılarak bulunur.",
        "This describes this run; a short run does not show a fixed number of memory slots.": "Yalnızca bu seferki sonucunuzu gösterir; kısa bir görevden bellekte sabit sayıda yer olduğu sonucu çıkmaz.",
        "For a comparison, at least 16 confirmed, technically valid answers with two colours and 16 with six colours are needed.": "Karşılaştırma için iki renkte en az 16, altı renkte de en az 16 onaylanmış ve teknik açıdan geçerli yanıt gerekir.",
        "For a comparison, at least 16 confirmed, technically valid answers with two colours and 16 with four colours are needed.": "Karşılaştırma için iki renkte en az 16, dört renkte de en az 16 onaylanmış ve teknik açıdan geçerli yanıt gerekir.",
        "Additional deviation with 6 colours": "6 renkte ek sapma",
        "Additional deviation with 4 colours": "4 renkte ek sapma",
        // the tile's sub-line (a variable in the SummaryView)
        "task skipped": "görev atlandı",
        "fewer than 16 valid answers with 2 or 6 colours": "2 ya da 6 renkte 16’dan az geçerli yanıt",
        "fewer than 16 valid answers with 2 or 4 colours": "2 ya da 4 renkte 16’dan az geçerli yanıt",
        "6 minus 2 colours": "6 renk eksi 2 renk",
        "4 minus 2 colours": "4 renk eksi 2 renk",
        "2 colours": "2 renk",
        "6 colours": "6 renk",
        "4 colours": "4 renk",
        "mean deviation; valid": "ortalama sapma; geçerli yanıt:",
        "of 24": "/ 24",
        "Your answers by the size of the deviation (share of your valid answers)": "Sapmanın büyüklüğüne göre yanıtlarınız (geçerli yanıtlarınız içindeki oran)",
        "Deviation": "Sapma",
        "Omissions:": "Yanıt verilmeyen denemeler:",
        "(2 colours),": "(2 renk),",
        "(6 colours); technically invalid:": "(6 renk); teknik nedenle dışlanan denemeler:",
        "(4 colours); technically invalid:": "(4 renk); teknik nedenle dışlanan denemeler:",
        "(6 colours).": "(6 renk).",
        "(4 colours).": "(4 renk).",
        "Degrees refer to the colour wheel, not to visual angle.": "Dereceler görme açısını değil, renk çemberindeki açıyı gösterir."
    })
} satisfies TaskRuntimeCopyEntry
