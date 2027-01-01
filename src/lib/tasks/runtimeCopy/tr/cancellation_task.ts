import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, the sentence for
// too little room) verbatim in its du-form; the other screens, the
// resolution, the result view and the panel are drafted (for review)
export default {
    instructions: section({
        "Cross Out the Circles": "Çemberleri işaretleme",
        // the specification's instruction, verbatim
        "Find all circles that are open at the top and tap or click them. Circles you have marked stay crossed out. Search as completely as you can. When you are done, choose “Done”. The field ends after one minute at the latest.": "Üstü açık olan bütün çemberleri bulun ve her birine dokunun ya da tıklayın. İşaretlediğiniz çemberlerin üzeri çizili kalır. Hiçbir hedefi atlamamaya çalışın. Bitirdiğinizde “Tamam” düğmesine basın. Alan en geç bir dakika sonra kapanır.",
        "Every new tap or click marks one circle; tapping it again does not remove the mark. In the two search fields there is no feedback. In a classroom session, the explanation and results appear after the instructor releases them.": "Her yeni dokunuş ya da tıklama bir çemberi işaretler; yeniden dokunmak işareti kaldırmaz. İki arama alanında geri bildirim verilmez. Sınıf oturumunda açıklama ve sonuçlar, derste gösterildikten sonra burada görünür.",
        "1 practice field (up to 30 s), then 2 search fields (up to 60 s each)": "1 alıştırma alanı (en çok 30 sn), ardından 2 arama alanı (her biri en çok 60 sn)",
        // v0.20.9: the closed set (the specification's instruction with its own target) and the wide field
        "Find all closed circles (circles without a gap) and tap or click them. Circles you have marked stay crossed out. Search as completely as you can. When you are done, choose “Done”. The field ends after one minute at the latest.": "Bütün kapalı çemberleri (boşluğu olmayan çemberleri) bulun ve her birine dokunun ya da tıklayın. İşaretlediğiniz çemberlerin üzeri çizili kalır. Hiçbir hedefi atlamamaya çalışın. Bitirdiğinizde “Tamam” düğmesine basın. Alan en geç bir dakika sonra kapanır.",
        "The search fields are wide. If you use a phone, turn it to landscape.": "Arama alanları geniştir. Telefon kullanıyorsanız yatay çevirin."
    }),
    runner: section({
        // the preview on the instructions page
        "Target: open at the top": "Hedef: üstü açık",
        "Target: closed": "Hedef: kapalı",
        "Not a target": "Hedef değil",
        // the start screen
        "For this task you need a mouse, a touchpad, a pen or a touchscreen.": "Bu görev için fare, dokunmatik yüzey, kalem ya da dokunmatik ekran gerekir.",
        "First a practice field with 12 circles (up to 30 s), then two search fields with 60 circles each (up to 60 s each). Every circle you tap or click stays crossed out.": "Önce 12 çemberli bir alıştırma alanı (en çok 30 sn), ardından her birinde 60 çember olan iki arama alanı (her biri en çok 60 sn) gelir. Dokunduğunuz ya da tıkladığınız her çemberin üzeri çizili kalır.",
        // the specification's sentence for too little room, verbatim
        "The whole search field must be visible. Enlarge the window or turn your device.": "Arama alanının tamamı görünmelidir. Pencereyi büyütün ya da cihazınızı çevirin.",
        // v0.20.9: the closed set's target on the start screen; the wide field in a window higher than wide
        "The targets are the closed circles, the circles without a gap.": "Hedefler kapalı, yani boşluğu olmayan çemberlerdir.",
        "The wide search field needs more width. Widen the window or turn your device to landscape.": "Bu arama alanı daha geniş bir ekran gerektirir. Pencereyi genişletin ya da cihazınızı yatay çevirin.",
        "Start practice": "Alıştırmayı başlat",
        "Skip task": "Görevi atla",
        // the field
        "Practice": "Alıştırma",
        "Field ": "Alan ",
        " of 2": " / 2",
        "Done": "Tamam",
        "Search field": "Arama alanı",
        "The time for this field is up.": "Bu alan için süre doldu.",
        // the practice resolution
        "Resolution of the practice field": "Alıştırma alanının çözümü",
        " of 4 targets found": " / 4 hedef bulundu",
        "target found": "bulunan hedef",
        "target left out": "atlanan hedef",
        "circle marked without a target": "hedef olmadığı hâlde işaretlenen çember",
        "Continue": "Devam et",
        // the screens
        "Now two search fields follow, without feedback. Choose “Done” when you are finished; after 60 seconds a field ends by itself.": "Şimdi iki arama alanı geliyor; bunlarda geri bildirim verilmez. Bitirdiğinizde “Tamam” düğmesine basın; alan 60 saniye sonra kendiliğinden kapanır.",
        "Start": "Başlat",
        "Short break – about 5 seconds are recommended. Continue when you are ready.": "Kısa ara. Yaklaşık 5 saniye dinlenmeniz önerilir. Hazır olduğunuzda devam edin.",
        "Recommended pause: ": "Önerilen ara: ",
        "The practice field was interrupted for technical reasons (the page was in the background, or the window, the zoom or the orientation changed). The task goes on without the resolution.": "Alıştırma alanı teknik bir nedenle yarıda kesildi (sayfa arka planda kaldı ya da pencere, yakınlaştırma veya ekran yönü değişti). Görev, çözüm gösterilmeden devam ediyor.",
        "This field was interrupted for technical reasons (the page was in the background, or the window, the zoom or the orientation changed). It is not replaced.": "Bu alan teknik bir nedenle yarıda kesildi (sayfa arka planda kaldı ya da pencere, yakınlaştırma veya ekran yönü değişti). Yerine yeni bir alan gelmez.",
        "Done. Thank you.": "Bitti. Teşekkürler."
    }),
    summary: section({
        // the colon that code puts after a number or a name ("Row 3, column 4: marked") is a text of
        // its own, so a language can write it with a space before it (French)
        ": ": ": ",
        "Cancellation task: visualizing search paths": "İşaretleme görevi: arama yollarını görmek",
        "You skipped the task. Your participation is counted.": "Görevi atladınız. Katılımınız sayılır.",
        "This run follows an earlier start on this device. It is counted apart and is not part of the class results.": "Bu görev bu cihazda daha önce de başlatıldı. Bu katılım ayrı sayılır ve sınıf sonucuna dâhil edilmez.",
        "Your hit share over both fields:": "İki alandaki isabet oranınız: yüzde",
        "% of the targets (both fields with equal weight).": "(iki alan eşit ağırlıkta).",
        "Only one field ended regularly. Its hit share:": "Yalnızca bir alan kesintisiz tamamlandı. Bu alandaki isabet oranınız: yüzde",
        "% of the 20 targets of that field. A summary over both fields needs two regularly ended fields.": "(bu alandaki 20 hedef üzerinden). İki alanın ortak özeti için iki alanın da kesintisiz tamamlanması gerekir.",
        "No field ended regularly, so there is no result for this run.": "Hiçbir alan kesintisiz tamamlanmadı, bu yüzden bu görev için sonuç yok.",
        "You left out no target in either field. That is common in this task (a ceiling effect); what stays informative is the order of your selections.": "İki alanda da hiçbir hedefi atlamadınız. Bu görevde bu durum sık görülür (tavan etkisi); çemberleri hangi sırayla seçtiğiniz yine de bilgi verir.",
        // v0.20.9: the closed set's false marks by gap
        "Circles you marked without a target:": "Hedef olmadığı hâlde işaretlediğiniz çemberler:",
        "open on the left,": "solu açık,",
        "open on the right.": "sağı açık.",
        "The selection path shows the order of your selections, not your eye movements. These self-made fields are not a clinical test.": "Seçim yolu göz hareketlerinizi değil, çemberleri hangi sırayla seçtiğinizi gösterir. Bu görev için hazırlanan alanlar klinik bir test değildir.",
        "Show larger": "Büyüt",
        "Show smaller": "Küçült",
        // the legend of the path
        "first selection of a target": "bir hedefin ilk seçimi",
        "circle marked without a target": "hedef olmadığı hâlde işaretlenen çember",
        "revisit": "yeniden işaretleme",
        "target left out": "atlanan hedef",
        // one field
        "Field ": "Alan ",
        "This field was not reached.": "Bu alana gelinmedi.",
        "This field was interrupted for technical reasons and is not evaluated.": "Bu alan teknik bir nedenle yarıda kesildi ve analiz edilmiyor.",
        "Targets found": "Bulunan hedefler",
        "of 20": "/ 20",
        "Targets left out": "Atlanan hedefler",
        "left ": "solda ",
        " · right ": " · sağda ",
        "Side measure": "Sol–sağ farkı",
        "left out on the left − on the right": "solda atlanan − sağda atlanan",
        "Marked without a target": "Yanlış işaretleme",
        "of 40": "/ 40",
        "Revisits": "Yeniden işaretleme",
        "immediately ": "hemen ",
        " · later ": " · daha sonra ",
        "Presses beside the circles": "Çember dışı basışlar",
        "Time": "Süre",
        "ended with “Done”": "“Tamam” ile bitirildi",
        "ended after 60 s (no time to completion)": "60 sn sonra sona erdi (tamamlama süresi yok)",
        "First search side": "Aramanın başladığı taraf",
        "left": "sol",
        "right": "sağ",
        "not determinable": "belirlenemiyor",
        // the playback of the path
        "Step back": "Bir adım geri",
        "Step forward": "Bir adım ileri",
        "Play": "Oynat",
        "Pause": "Duraklat",
        "Show all": "Tümünü göster",
        "Step ": "Adım ",
        " of ": " / ",
        "Further presses not in the record:": "Kayda girmeyen diğer basışlar:",
        "All steps as a list": "Bütün adımların listesi",
        "Row ": "Satır ",
        ", column ": ", sütun ",
        "target, first selection": "hedef, ilk seçim",
        "no target, marked": "hedef değil, işaretlendi",
        "revisit (immediately)": "yeniden işaretleme (hemen)",
        "revisit (later)": "yeniden işaretleme (daha sonra)",
        "beside the circles": "çember dışı",
        // the panel "Cell map and search paths" (after the reveal)
        "No complete search fields yet.": "Henüz tamamlanmış arama alanı yok.",
        "Cell map": "Hücre haritası",
        // the cell map's table for screen readers ("Row " stands above)
        "Column ": "Sütun ",
        "no target": "hedef yok",
        "For this summary, two regularly ended fields per person are needed.": "Bu özet için kişi başına kesintisiz tamamlanmış iki alan gerekir.",
        "Share of the targets found at each grid position (%), over both fields of the persons with two regularly ended fields; n = the targets that stood there. Empty positions held no target.": "Izgaranın her konumu için hedeflerin bulunma oranı (%); iki alanı da kesintisiz tamamlayan kişilerin iki alanı birlikte hesaplanır; n = o konumda yer alan hedeflerin sayısı. Boş konumlarda hedef yoktu.",
        "Search paths (anonymous)": "Arama yolları (anonim)",
        "Single search paths are offered from 3 persons with a regularly ended field.": "Tek tek arama yolları, en az 3 kişi bir alanı kesintisiz tamamladığında sunulur.",
        // the choice of a path: the letters in a list, "Choose" first
        "Search path": "Arama yolu",
        "Choose": "Seçin",
        "Choose a search path to show it. Nothing is shown before.": "Görmek istediğiniz arama yolunu seçin. Seçim yapılmadan hiçbir şey gösterilmez.",
        "This field did not end regularly.": "Bu alan kesintisiz tamamlanmadı.",
        "The selection path shows the order of the selections, not eye movements.": "Seçim yolu göz hareketlerini değil, çemberlerin hangi sırayla seçildiğini gösterir.",
        // more than 60 persons (or very long logs): the paths beyond the cap
        "Not offered (the list is capped): ": "Listede yer almayanlar (liste sınırlıdır): "
    })
} satisfies TaskRuntimeCopyEntry
