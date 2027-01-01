import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, instruction, the sentence
// before the main part, the closing line, the instability sentence,
// "Weiß ich nicht", "Zeile bestätigen", "Aufgabe überspringen") in its
// du-form; the room sentence comes from the page's shared notice
// (pages.task.space). The letters of the field and of the pad are never
// translated (they are no keys here).
export default {
    instructions: section({
        "Letters at a Glance": "Bir bakışta harfler",
        // v0.20.9: the letters per row and the time to answer follow the settings
        "Look at the middle. In a moment a field with three rows will appear very briefly. Remember as much as you can from the whole field. Only afterwards does an arrow show which row you should report. Enter its": "Ekranın ortasına bakın. Birazdan çok kısa süre üç satırlı bir harf tablosu görünür. Tablonun tamamından olabildiğince çok harfi aklınızda tutun. Hangi satırı bildireceğinizi bir ok ancak bundan sonra gösterir. Bu satırdaki",
        "four letters": "dört harfi",
        "three letters": "üç harfi",
        "from left to right. If you do not know one, choose “Don’t know”. Confirm your row; you have up to": "soldan sağa doğru girin. Bir harfi bilmiyorsanız “Bilmiyorum” seçeneğini seçin. Satırınızı onaylayın; bunun için en fazla",
        "seconds for this.": "saniyeniz var.",
        "Tap or click the letters on the letter pad, or type them on the keyboard: ? stands for “Don’t know”, Backspace deletes, Enter confirms. Tap a position to correct it.": "Harf klavyesindeki harflere dokunun ya da tıklayın veya harfleri klavyeyle yazın: ? “Bilmiyorum” anlamına gelir, Backspace siler, Enter onaylar. Bir konumu düzeltmek için ona dokunun.",
        "First, three examples in which the field stays visible, then 6 practice trials. In a classroom session, the explanation and results appear after the instructor releases them.": "Önce harf tablosunun ekranda kaldığı üç örnek, ardından 6 alıştırma denemesi var. Sınıf oturumunda açıklama ve sonuçlar, derste gösterildikten sonra burada görünür.",
        "3 examples, 6 practice trials, then 36 trials in 3 blocks": "3 örnek, 6 alıştırma denemesi, ardından 3 blokta 36 deneme"
    }),
    runner: section({
        // the start screen
        "Lay your device down so that it stays still, and keep the brightness and the display settings unchanged during the task.": "Cihazınızı sabit duracak biçimde bir yere koyun; görev sırasında ekran parlaklığını ve görüntü ayarlarını değiştirmeyin.",
        "First, three examples in which the field stays visible, then 6 practice trials and 36 trials in 3 blocks.": "Önce harf tablosunun ekranda kaldığı üç örnek, ardından 6 alıştırma denemesi ve 3 blokta 36 deneme var.",
        "Start the examples": "Örnekleri başlat",
        "Skip task": "Görevi atla",
        // the status line
        "Get ready …": "Hazırlanın…",
        "Example ": "Örnek ",
        " of 3": " / 3",
        "Practice ": "Alıştırma ",
        " of 6": " / 6",
        "Block ": "Blok ",
        "Trial ": "Deneme ",
        " of 36": " / 36",
        // the examples
        "The arrow points to the top row. Enter its four letters from left to right, then confirm.": "Ok üst satırı gösteriyor. Bu satırdaki dört harfi soldan sağa doğru girin, sonra onaylayın.",
        "The arrow points to the middle row. Enter its four letters from left to right, then confirm.": "Ok orta satırı gösteriyor. Bu satırdaki dört harfi soldan sağa doğru girin, sonra onaylayın.",
        "The arrow points to the bottom row. Enter its four letters from left to right, then confirm.": "Ok alt satırı gösteriyor. Bu satırdaki dört harfi soldan sağa doğru girin, sonra onaylayın.",
        // v0.20.9: rows of three letters
        "The arrow points to the top row. Enter its three letters from left to right, then confirm.": "Ok üst satırı gösteriyor. Bu satırdaki üç harfi soldan sağa doğru girin, sonra onaylayın.",
        "The arrow points to the middle row. Enter its three letters from left to right, then confirm.": "Ok orta satırı gösteriyor. Bu satırdaki üç harfi soldan sağa doğru girin, sonra onaylayın.",
        "The arrow points to the bottom row. Enter its three letters from left to right, then confirm.": "Ok alt satırı gösteriyor. Bu satırdaki üç harfi soldan sağa doğru girin, sonra onaylayın.",
        " of 3 letters in the right position.": " / 3 harf doğru konumda.",
        "In the examples the field stays visible and there is no time limit. Later the field appears only very briefly, and the arrow follows afterwards.": "Örneklerde harf tablosu ekranda kalır ve süre sınırı yoktur. Daha sonra tablo yalnızca çok kısa süre görünür, ok da ondan sonra gelir.",
        " of 4 letters in the right position.": " / 4 harf doğru konumda.",
        "Next": "İleri",
        // the queried row (the heading of the answer) and the answer positions
        "Top row": "Üst satır",
        "Middle row": "Orta satır",
        "Bottom row": "Alt satır",
        "Answer positions": "Yanıt konumları",
        "Position ": "Konum ",
        "empty": "boş",
        "right position": "doğru konum",
        "not right": "doğru değil",
        // the letter pad
        "Letter pad": "Harf klavyesi",
        "Don’t know": "Bilmiyorum",
        "Confirm row": "Satırı onayla",
        // the practice feedback
        "Correct row": "Doğru satır",
        "Your answer": "Yanıtınız",
        // the screens
        "Now 6 practice trials follow with the real timing: the field appears only very briefly, then the arrow. After each trial you see the correct row and your answer for a moment.": "Şimdi gerçek akışla 6 alıştırma denemesi geliyor: Harf tablosu yalnızca çok kısa süre görünür, ardından ok gelir. Her denemeden sonra kısa süre doğru satırı ve kendi yanıtınızı görürsünüz.",
        "Start practice": "Alıştırmayı başlat",
        "Now 36 trials follow. After each trial you enter only the marked row. During this round we do not show the correct answers.": "Şimdi 36 deneme geliyor. Her denemede yalnızca işaretlenen satırı girin. Bu bölümde doğru yanıtlar gösterilmez.",
        "Start": "Başlat",
        "Short break. Continue when you are ready.": "Kısa ara. Hazır olduğunuzda devam edin.",
        "Continue": "Devam et",
        // the display check below 50 frames per second, and the instability sentence
        "The brief display could not be shown reliably just now. Close other active windows or try the task on another device.": "Kısa süreli görüntü az önce güvenilir biçimde gösterilemedi. Açık olan diğer pencereleri kapatın ya da görevi başka bir cihazda deneyin.",
        "Turn off power-saving mode.": "Güç tasarrufu modunu kapatın.",
        "Try again": "Yeniden dene",
        "Skip today": "Bugünlük atla",
        // the platform's pause texts
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "Pencere boyutu, yakınlaştırma ya da ekran yönü değiştiği için görev duraklatıldı. Cihazı sabit tutun ve hazır olduğunuzda devam edin.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "Sayfa arka planda kaldığı için görev duraklatıldı. Bu deneme sayılmaz. Hazır olduğunuzda devam edin.",
        "The task paused because the page was in the background. Continue when you are ready.": "Sayfa arka planda kaldığı için görev duraklatıldı. Hazır olduğunuzda devam edin.",
        "To continue, set the zoom back to how it was when this block began.": "Devam etmek için yakınlaştırmayı bu bloğun başındaki düzeye geri getirin.",
        // the specification's closing line
        "Done. The results can now be looked at together.": "Bitti. Sonuçlar şimdi birlikte incelenebilir."
    }),
    summary: section({
        "Sperling partial report: cue delay": "Sperling kısmi rapor: ipucu gecikmesi",
        "You skipped the task.": "Görevi atladınız.",
        "Your participation is counted.": "Katılımınız sayılır.",
        "Letters in the right position: with the immediate cue": "Doğru konumdaki harfler: ipucu hemen geldiğinde",
        ", with the cue after 1 second": ", ipucu 1 saniye sonra geldiğinde",
        ". Your difference:": ". Farkınız:",
        "points. The values describe this run only.": "yüzde puan. Değerler yalnızca bu seferki sonucunuzu gösterir.",
        "The display showed fewer than 50 frames per second, so the brief field could not be shown reliably and the task ended early.": "Ekran saniyede 50 kareden az gösterdi. Bu yüzden kısa süre görünen harf tablosu güvenilir biçimde gösterilemedi ve görev erken sona erdi.",
        "For a comparison, at least 12 technically valid trials with each cue time are needed, at least 3 of them for each row.": "Karşılaştırma için her ipucu gecikmesinde teknik açıdan geçerli en az 12 deneme, bunların içinde de her satır için en az 3 deneme gerekir.",
        "The task was ended early.": "Görev erken bitirildi.",
        "Advantage of the immediate cue": "Hemen gelen ipucunun avantajı",
        "points": "yüzde puan",
        "immediately minus after 1 second": "hemen eksi 1 saniye sonra",
        "Cue immediately": "İpucu hemen",
        "Cue after 1 second": "İpucu 1 saniye sonra",
        "letters in the right position; valid trials": "doğru konumdaki harfler; geçerli deneme:",
        // the denominators: the main trials the run showed (fewer after an early end)
        " of ": " / ",
        "of": "/",
        "Technical failures": "Teknik nedenle dışlanan",
        "Letters in the right position per row (valid trials in brackets)": "Satıra göre doğru konumdaki harfler (parantez içinde geçerli deneme sayısı)",
        "Row": "Satır",
        "Top row": "Üst satır",
        "Middle row": "Orta satır",
        "Bottom row": "Alt satır",
        "Of your valid trials – deadline passed:": "Geçerli denemelerinizde süre aşımı:",
        "; all positions empty:": "; tüm konumları boş kalan:",
        // v0.20.9: the settings of the run, when they differ from the standard
        "Settings of this run: letters shown for": "Bu görevin ayarları: harflerin ekranda kalma süresi",
        "ms;": "ms; satır uzunluğu",
        "letters per row;": "harf; yanıt süresi",
        "seconds to answer.": "saniye.",
        "; empty positions:": "; boş konum oranı:",
        "%; “Don’t know”:": "%; “Bilmiyorum” oranı:",
        "A letter counts only at its original position.": "Bir harf yalnızca tabloda bulunduğu konuma girilirse doğru sayılır."
    })
} satisfies TaskRuntimeCopyEntry
