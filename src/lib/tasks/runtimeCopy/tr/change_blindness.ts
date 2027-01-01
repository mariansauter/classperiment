import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// content note, the screens, the message row, the grid, the pause texts,
// the end dialog, the result, the figure and the lecturer panel); the
// scenes are drawn in code without any text
export default {
    instructions: section({
        "What Changes?": "Ne değişiyor?",
        // the specification's introduction, verbatim
        "You will see pictures of everyday scenes. Each picture keeps alternating with a second version in which exactly one thing is different: an object is there one moment and gone the next. Sometimes a grey field appears briefly between the two versions, so the picture flickers.": "Birazdan gündelik sahnelerin resimleri görünür. Her resim, tek bir şeyin farklı olduğu ikinci hâliyle sürekli dönüşümlü görünür: Bir nesne bir an vardır, bir an yoktur. Bazen iki hâl arasında kısa süre gri bir alan görünür, bu yüzden resim yanıp söner.",
        "Look for the change. As soon as you have clearly seen it, press “Found it” (the button below the picture, or the space bar). Then choose the box in which something changed and confirm. You have one try per picture. Please do not guess: if you find nothing, the next picture follows by itself after 30 seconds.": "Değişimi arayın. Onu net olarak görür görmez “Buldum” düğmesine (resmin altındaki düğme ya da boşluk tuşu) basın. Ardından değişimin olduğu kutuyu seçip onaylayın. Her resim için bir hakkınız var. Rastgele yanıt vermeyin: Bir şey bulamazsanız 30 saniye sonra kendiliğinden sonraki resme geçilir.",
        "You start with 2 practice pictures. Then come 12 pictures. The whole task takes about 3 to 5 minutes.": "Önce 2 alıştırma resmi var. Ardından 12 resim gelir. Görevin tamamı yaklaşık 3–5 dakika sürer.",
        // the preview: the first practice picture with the button as a pattern
        "Found it": "Buldum",
        "Space": "Boşluk",
        "Each picture alternates with a changed version.": "Her resim, değiştirilmiş hâliyle dönüşümlü görünür."
    }),
    runner: section({
        // the start screen: the introduction, the content note, the motion line, the buttons
        "You will see pictures of everyday scenes. Each picture keeps alternating with a second version in which exactly one thing is different: an object is there one moment and gone the next. Sometimes a grey field appears briefly between the two versions, so the picture flickers.": "Birazdan gündelik sahnelerin resimleri görünür. Her resim, tek bir şeyin farklı olduğu ikinci hâliyle sürekli dönüşümlü görünür: Bir nesne bir an vardır, bir an yoktur. Bazen iki hâl arasında kısa süre gri bir alan görünür, bu yüzden resim yanıp söner.",
        "Look for the change. As soon as you have clearly seen it, press “Found it” (the button below the picture, or the space bar). Then choose the box in which something changed and confirm. You have one try per picture. Please do not guess: if you find nothing, the next picture follows by itself after 30 seconds.": "Değişimi arayın. Onu net olarak görür görmez “Buldum” düğmesine (resmin altındaki düğme ya da boşluk tuşu) basın. Ardından değişimin olduğu kutuyu seçip onaylayın. Her resim için bir hakkınız var. Rastgele yanıt vermeyin: Bir şey bulamazsanız 30 saniye sonra kendiliğinden sonraki resme geçilir.",
        "You start with 2 practice pictures. Then come 12 pictures. The whole task takes about 3 to 5 minutes.": "Önce 2 alıştırma resmi var. Ardından 12 resim gelir. Görevin tamamı yaklaşık 3–5 dakika sürer.",
        "In this task, pictures alternate with a grey field about two and a half times per second, so they flicker. If flickering pictures are unpleasant for you or you are sensitive to flickering light, skip the task. You can choose “End task” at any time; the flickering stops at once.": "Bu görevde resimler saniyede yaklaşık iki buçuk kez gri bir alanla dönüşümlü görünür, bu yüzden yanıp söner. Yanıp sönen resimler sizi rahatsız ediyorsa ya da yanıp sönen ışığa duyarlıysanız görevi atlayın. İstediğiniz zaman “Görevi bitir” düğmesine basabilirsiniz; yanıp sönme hemen durur.",
        "Your device is set to reduce motion. This task flickers; you can skip it.": "Cihazınızda hareketi azaltma ayarı açık. Bu görevde görüntü yanıp söner; görevi atlayabilirsiniz.",
        "Start practice": "Alıştırmayı başlat",
        "Skip task": "Görevi atla",
        // the status row (the numbers in their own text nodes)
        "One moment …": "Biraz bekleyin…",
        "Practice · picture ": "Alıştırma · Resim ",
        " of 2": " / 2",
        "Picture ": "Resim ",
        " of 12": " / 12",
        // the message row (each at most 60 characters)
        "Press “Found it” as soon as you see the change.": "Değişimi görür görmez “Buldum” düğmesine basın.",
        "Where did something change? Choose the box.": "Değişim neredeydi? Kutuyu seçin.",
        "Correct – this is where something changed.": "Doğru, değişim buradaydı.",
        "Not quite – the change was here.": "Yanlış, değişim buradaydı.",
        "Time is up – the change was here.": "Süre doldu, değişim buradaydı.",
        // the picture, the grid and the action button
        "Picture": "Resim",
        "Box of the change": "Değişimin olduğu kutu",
        "Found it": "Buldum",
        "Space": "Boşluk",
        "Confirm choice": "Seçimi onayla",
        "Next picture": "Sonraki resim",
        "Continue": "Devam et",
        // the practice end
        "Practice is over. Now come 12 pictures. In each one, look for the change, press “Found it” and then choose the box. You have one try per picture and at most 30 seconds. Please do not tell anyone what you found.": "Alıştırma bitti. Şimdi 12 resim gelir. Her birinde değişimi arayın, “Buldum” düğmesine basın, ardından kutuyu seçin. Her resim için bir hakkınız ve en fazla 30 saniyeniz var. Ne bulduğunuzu kimseye söylemeyin.",
        "Start the pictures": "Resimleri başlat",
        // the pause screen (the restart text is drafted for review)
        "The picture does not fit into the window right now. Enlarge the window or turn your device, then tap “Resume”.": "Resim şu anda pencereye sığmıyor. Pencereyi büyütün ya da cihazınızı çevirin, ardından “Sürdür” düğmesine basın.",
        "The task is paused. The last picture does not count.": "Görev duraklatıldı. Son resim sayılmaz.",
        "The task is paused. The picture starts again when you continue.": "Görev duraklatıldı. Devam ettiğinizde resim baştan başlar.",
        "Resume": "Sürdür",
        "Done – thank you!": "Bitti, teşekkürler!",
        // "End task" and its dialog, verbatim
        "End task": "Görevi bitir",
        "End the task? Your answers so far will then not count towards the class result.": "Görev bitirilsin mi? Bitirirseniz şimdiye kadarki yanıtlarınız sınıf sonucuna dâhil edilmez.",
        "Keep going": "Devam et",
        "End": "Bitir"
    }, {
        // the grid's accessible names "Row r, column c" piece by piece
        "Row ": "Satır ",
        ", column ": ", sütun "
    }),
    summary: section({
        "Change blindness: the flicker paradigm with and without a blank": "Değişim körlüğü: boş ekranlı ve boş ekransız titreşim paradigması",
        "You skipped the task.": "Görevi atladınız.",
        "Your participation is counted.": "Katılımınız sayılır.",
        "You ended the task early. This round gives no comparison.": "Görevi erken bitirdiniz. Bu yüzden karşılaştırma yapılamıyor.",
        "It does not count towards the class result.": "Bu katılım sınıf sonucuna dâhil edilmez.",
        // the tiles, verbatim; a missing value is a dash read as "missing"
        "With the blank (median)": "Boş ekranla (medyan)",
        "Without the blank (median)": "Boş ekransız (medyan)",
        "Your difference": "Farkınız",
        "Found with / without the blank": "Bulunan: boş ekranla / boş ekransız",
        "With the blank: central object / marginal detail": "Boş ekranla: ana nesne / ikincil ayrıntı",
        "30 s (time limit)": "30 sn (süre sınırı)",
        " of 6": " / 6",
        "missing": "yok",
        "Blank = the brief grey field between the two versions.": "Boş ekran = iki hâl arasında kısa süre görünen gri alan.",
        // the personal figure
        "Your 12 searches": "12 aramanız",
        "with the blank": "boş ekranla",
        "without the blank": "boş ekransız",
        "found": "bulundu",
        "wrong box (counts as 30 s)": "yanlış kutu (30 sn sayılır)",
        "not found (30 s)": "bulunamadı (30 sn)",
        "median": "medyan",
        // the result sentences, verbatim (the numbers in their own text nodes)
        "With the blank, your median search time was ": "Medyan arama süreniz boş ekranla ",
        " s; without it, ": " sn, boş ekransız ",
        " s, that is ": " sn. Boş ekranla aramanız ",
        " s longer.": " sn daha uzun sürdü.",
        " s shorter.": " sn daha kısa sürdü.",
        " s, the same.": " sn: İki süre aynı.",
        "With the blank, you did not find most changes correctly within 30 s (median at the time limit); without it, ": "Boş ekranla değişimlerin çoğunu 30 sn içinde doğru bulamadınız (medyan, süre sınırına eşit); boş ekransız medyan arama süreniz ",
        " s, that is at least ": " sn. Boş ekranla aramanız en az ",
        "Your comparison needs more valid pictures: at least 4 valid pictures with and without the blank, and at least 4 changes found correctly without the blank.": "Karşılaştırma için geçerli resim sayısı yetersiz: Hem boş ekranla hem boş ekransız en az 4 geçerli resim, ayrıca boş ekransız doğru bulunan en az 4 değişim gerekir.",
        "This device had seen these pictures in an earlier round. Your values are shown here; they do not count towards the class result.": "Bu resimler bu cihazda daha önceki bir katılımda gösterilmişti. Değerleriniz burada görünür; sınıf sonucuna dâhil edilmez.",
        // the lecturer panel "Show the scenes" (localised with the summary section)
        "Central objects": "Ana nesneler",
        "Marginal details": "İkincil ayrıntılar",
        "with the blank: ": "boş ekranla: ",
        "without the blank: ": "boş ekransız: ",
        " s · ": " sn · yüzde ",
        " % found (n = ": "bulundu (n = ",
        "The scenes differ a lot; the comparison of central objects and marginal details rests on exactly these twelve drawings.": "Sahneler birbirinden çok farklı; ana nesneler ile ikincil ayrıntıların karşılaştırması yalnızca bu on iki çizime dayanır.",
        "Play with the blank": "Boş ekranla oynat",
        "Play without the blank": "Boş ekransız oynat",
        "Stop": "Durdur",
        "Show the change": "Değişimi göster",
        "Back to all scenes": "Tüm sahnelere dön",
        "Playback with the blank flickers about two and a half times per second. Announce it; anyone sensitive can look away.": "Boş ekranla oynatıldığında görüntü saniyede yaklaşık iki buçuk kez yanıp söner. Bunu önceden duyurun; duyarlı olanlar başka yere bakabilir.",
        // the scenes' names (the material table)
        "Kitchen": "Mutfak",
        "Harbour": "Liman",
        "Street": "Sokak",
        "Market": "Pazar",
        "Living room": "Oturma odası",
        "Farm": "Çiftlik",
        "Workshop": "Atölye",
        "Station": "İstasyon",
        "Beach": "Plaj",
        "Playground": "Oyun parkı"
    })
} satisfies TaskRuntimeCopyEntry
