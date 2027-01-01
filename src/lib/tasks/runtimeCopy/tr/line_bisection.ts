import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, "Markierung
// erfasst", "Keine Markierung erfasst", the practice hint "Klicke oder
// tippe direkt auf die Linie", the main part's introduction) in its
// du-form; the field and the lines carry no words.
export default {
    instructions: section({
        "Mark the Middle": "Ortayı işaretleme",
        // the specification's instruction, verbatim
        "Mark the middle of the line as precisely as you can. Click or tap there once. Use the same hand and the same input method for all lines. What counts is your estimate; you do not need to be particularly fast.": "Çizginin ortasını olabildiğince doğru işaretleyin. Oraya bir kez tıklayın ya da dokunun. Bütün çizgilerde aynı eli ve aynı yanıt yöntemini kullanın. Önemli olan sizin tahmininizdir; özellikle hızlı olmanız gerekmez.",
        "Before each line, press “Ready” and let go; the line appears a moment later and stays for up to 10 seconds. Only your first click or tap on the line counts, and it cannot be corrected. In a classroom session, the explanation and results appear after the instructor releases them.": "Her çizgiden önce “Hazır” düğmesine basın ve bırakın. Çizgi kısa süre sonra görünür ve en fazla 10 saniye kalır. Yalnızca çizgiye ilk tıklamanız ya da dokunuşunuz sayılır ve düzeltilemez. Sınıf oturumunda açıklama ve sonuçlar, derste gösterildikten sonra burada görünür.",
        // 1.1: the adjustable marker (the default marking)
        "Mark the middle of the line as precisely as you can. Tap or click there; a marker appears. You can drag the marker or tap again to move it. Then choose “Confirm”. Use the same hand and the same input method for all lines. What counts is your estimate; you do not need to be particularly fast.": "Çizginin ortasını olabildiğince doğru işaretleyin. Oraya dokunun ya da tıklayın; bir işaret görünür. İşareti sürükleyerek ya da yeniden dokunarak taşıyabilirsiniz. Sonra “Onayla” düğmesine basın. Bütün çizgilerde aynı eli ve aynı yanıt yöntemini kullanın. Önemli olan sizin tahmininizdir; özellikle hızlı olmanız gerekmez.",
        "Before each line, press “Ready” and let go; the line appears a moment later and stays for up to 10 seconds until your first tap or click. After that you have up to 20 seconds to confirm. In a classroom session, the explanation and results appear after the instructor releases them.": "Her çizgiden önce “Hazır” düğmesine basın ve bırakın. Çizgi kısa süre sonra görünür ve ilk dokunuşunuza ya da tıklamanıza kadar en fazla 10 saniye kalır. Ardından onaylamak için en fazla 20 saniyeniz var. Sınıf oturumunda açıklama ve sonuçlar, derste gösterildikten sonra burada görünür.",
        "4 practice lines, then 24 lines": "4 alıştırma çizgisi, sonra 24 çizgi"
    }),
    runner: section({
        // the start screen
        "For this task you need a mouse, a touchpad, a pen or a touchscreen.": "Bu görev için fare, dokunmatik yüzey, dijital kalem ya da dokunmatik ekran gerekir.",
        "Before each line, press “Ready” and let go; the line appears a moment later. Mark its middle with one click or tap. First 4 practice lines, then 24 lines.": "Her çizgiden önce “Hazır” düğmesine basın ve bırakın. Çizgi kısa süre sonra görünür. Ortasını bir tıklama ya da dokunuşla işaretleyin. Önce 4 alıştırma çizgisi, sonra 24 çizgi gelir.",
        "Before each line, press “Ready” and let go; the line appears a moment later. Tap or click its middle. A marker appears; you can move it, then choose “Confirm”. First 4 practice lines, then 24 lines.": "Her çizgiden önce “Hazır” düğmesine basın ve bırakın. Çizgi kısa süre sonra görünür. Ortasına dokunun ya da tıklayın. Bir işaret görünür; onu taşıyabilir, sonra “Onayla” düğmesine basabilirsiniz. Önce 4 alıştırma çizgisi, sonra 24 çizgi gelir.",
        "Start practice": "Alıştırmayı başlat",
        "Skip task": "Görevi atla",
        // the status line
        "Practice ": "Alıştırma ",
        " of 4": " / 4",
        "Line ": "Çizgi ",
        " of 24": " / 24",
        "Marking recorded": "İşaretleme kaydedildi",
        "No marking recorded": "İşaretleme kaydedilmedi",
        "Click or tap directly on the line": "Doğrudan çizginin üzerine tıklayın ya da dokunun",
        "Scroll or zoom out until the whole grey field is visible, then press Ready again.": "Gri alanın tamamı görünene kadar sayfayı kaydırın ya da görünümü küçültün, sonra yeniden “Hazır” düğmesine basın.",
        // the field and its button (also the preview on the instructions page)
        "Task field": "Görev alanı",
        "Ready": "Hazır",
        // 1.1: the row below the field (the first practice line, then "Confirm")
        "Tap the line, move the marker if needed, then confirm.": "Çizgiye dokunun, gerekirse işareti taşıyın, sonra onaylayın.",
        "Confirm": "Onayla",
        // the screens
        "Now 24 lines follow. There is no feedback on accuracy.": "Şimdi 24 çizgi geliyor. Doğruluk hakkında geri bildirim verilmez.",
        "Start": "Başlat",
        "The task paused because the window size, the zoom or the orientation changed while a line was shown. This line is not counted. Keep the device still and continue when you are ready.": "Bir çizgi gösterilirken pencere boyutu, yakınlaştırma ya da ekran yönü değiştiği için görev duraklatıldı. Bu çizgi sayılmaz. Cihazı sabit tutun ve hazır olduğunuzda devam edin.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "Pencere boyutu, yakınlaştırma ya da ekran yönü değiştiği için görev duraklatıldı. Cihazı sabit tutun ve hazır olduğunuzda devam edin.",
        "The task paused because the page was in the background while a line was shown. This line is not counted. Continue when you are ready.": "Bir çizgi gösterilirken sayfa arka planda kaldığı için görev duraklatıldı. Bu çizgi sayılmaz. Hazır olduğunuzda devam edin.",
        "The task paused because the page was in the background. Continue when you are ready.": "Sayfa arka planda kaldığı için görev duraklatıldı. Hazır olduğunuzda devam edin.",
        "Continue": "Devam et",
        "Done. Thank you.": "Bitti. Teşekkürler."
    }),
    summary: section({
        "Line bisection: midpoint and lateral bias": "Çizgi bölme: orta nokta ve yana sapma",
        "You skipped the task. Your participation is counted.": "Görevi atladınız. Katılımınız sayılır.",
        "Your mean deviation from the true middle:": "Gerçek orta noktadan ortalama sapmanız çizgi uzunluğuna göre yüzde",
        "% of the line length": "oldu",
        "(a leftward deviation in this round).": "(bu turda sola sapma).",
        "(a rightward deviation in this round).": "(bu turda sağa sapma).",
        "(no lateral deviation in this round).": "(bu turda yana sapma yok).",
        "This describes this run only. It shows neither neglect of one side of space nor any other neuropsychological characteristic.": "Bu, yalnızca bu seferki sonucunuzu anlatır. Ne uzamsal ihmale (neglect) ne de başka bir nöropsikolojik özelliğe işaret eder.",
        "No complete result for this run: for each combination of line length and position, at least 3 of 4 valid markings are needed, at least one of them after Ready on the left and one after Ready on the right.": "Bu görev için tam bir sonuç yok: Çizgi uzunluğu ile konumunun her birleşiminde 4 işaretlemenin en az 3’ü geçerli olmalıdır. Bunların en az biri “Hazır” düğmesi soldayken, en az biri de sağdayken yapılmış olmalıdır.",
        "Signed deviation": "Yönlü sapma",
        "of the line length; minus = left": "çizgi uzunluğuna oranla; eksi = sol",
        "Absolute inaccuracy": "Mutlak sapma",
        "of the line length, without direction": "çizgi uzunluğuna oranla, yön dikkate alınmadan",
        "120 px lines": "120 px’lik çizgiler",
        "180 px lines": "180 px’lik çizgiler",
        "240 px lines": "240 px’lik çizgiler",
        "signed deviation": "yönlü sapma",
        "Valid markings:": "Geçerli işaretlemeler:",
        "of 24; no marking within 10 s:": "/ 24; 10 sn içinde işaretlenmeyen:",
        "; technically interrupted:": "; teknik nedenle yarıda kesilen:",
        "The percentages refer to the length of each line on your screen; screen pixels are not centimetres.": "Yüzdeler, her çizginin ekranınızdaki uzunluğuna göredir. Ekran pikselleri santimetre değildir."
    })
} satisfies TaskRuntimeCopyEntry
