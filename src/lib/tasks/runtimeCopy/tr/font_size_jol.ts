import { section, type TaskRuntimeCopyEntry } from "../types"

// No entry may match a word of the pool (fontSizeJolMaterials.ts): the
// stimulus words and the word key pass through these tables too
// (tests/fontSizeJol.test.ts). The German sentences are the
// specification's, in its du-form.
export default {
    instructions: section({
        "Learning and rating words": "Kelimeleri öğrenme ve değerlendirme",
        "You will see 24 words one at a time. Try to remember as many as you can. After each word, estimate the chance that you will recall it at the end, from 0% to 100%.": "24 kelime tek tek görünür. Olabildiğince çoğunu aklınızda tutmaya çalışın. Her kelimeden sonra, onu en sonda hatırlama olasılığınızı %0 ile %100 arasında tahmin edin.",
        "You will then have one minute to type the words you remember in any order.": "Ardından hatırladığınız kelimeleri istediğiniz sırayla yazmak için bir dakikanız var.",
        "You will then have 45 seconds to type the words you remember in any order.": "Ardından hatırladığınız kelimeleri istediğiniz sırayla yazmak için 45 saniyeniz var.",
        "Please do not take notes.": "Not almayın.",
        "First you practise with two words and 10 seconds of typing. In a classroom session, the explanation and results appear after the instructor releases them.": "Önce iki kelimeyle ve 10 saniyelik yazma süresiyle alıştırma yaparsınız. Sınıf oturumunda açıklama ve sonuçlar, derste gösterildikten sonra burada görünür.",
        "2 practice words, then 24 words and one recall": "2 alıştırma kelimesi, ardından 24 kelime ve bir hatırlama bölümü"
    }),
    runner: section({
        "First a short practice: two words, each followed by your estimate, then 10 seconds to type them.": "Önce kısa bir alıştırma: iki kelime, her birinden sonra tahmininiz, ardından kelimeleri yazmak için 10 saniye.",
        "Start practice": "Alıştırmayı başlat",
        "Practice word ": "Alıştırma kelimesi ",
        " of 2": " / 2",
        "Word ": "Kelime ",
        " of 24": " / 24",
        // the judgement page (and the preview)
        "How likely are you to remember this word at the end?": "Bu kelimeyi en sonda hatırlama olasılığınız ne kadar?",
        "0% – certainly not": "%0: kesinlikle hatırlamam",
        "100% – certainly": "%100: kesinlikle hatırlarım",
        "Choose a value within 5 seconds. The bar shows the time left.": "5 saniye içinde bir değer seçin. Çubuk kalan süreyi gösterir.",
        // the recall
        "Type all the words you remember – in any order. Press Enter or choose Add after each word. Your entries so far stay visible.": "Hatırladığınız tüm kelimeleri istediğiniz sırayla yazın. Her kelimeden sonra Enter tuşuna ya da “Ekle” düğmesine basın. O ana kadar yazdıklarınız görünür kalır.",
        "Remaining: ": "Kalan süre: ",
        "Remembered word": "Hatırlanan kelime",
        "Add": "Ekle",
        "Remove": "Kaldır",
        "Your entries": "Yazdıklarınız",
        "Time is up. Your entries have been recorded.": "Süre doldu. Yazdıklarınız kaydedildi.",
        "Added: ": "Eklendi: ",
        "Please enter one word per entry.": "Her seferinde tek bir kelime girin.",
        "At most 40 characters per entry.": "Her seferinde en fazla 40 karakter girebilirsiniz.",
        "This word is already in your list.": "Bu kelime listenizde zaten var.",
        "Input limit reached: 40 entries.": "Sınıra ulaşıldı: En fazla 40 kelime girebilirsiniz.",
        "The practice is over. Next come the 24 words, then the recall.": "Alıştırma bitti. Şimdi 24 kelime, ardından hatırlama bölümü geliyor.",
        "Start main task": "Asıl görevi başlat",
        "Run interrupted": "Görev yarıda kesildi",
        "The page was hidden, or the window size or the zoom changed during the task. This run is saved as interrupted and is not part of the class results.": "Görev sırasında sayfa görünür değildi ya da pencere boyutu veya yakınlaştırma değişti. Görev yarıda kesilmiş olarak kaydedilir ve yanıtlarınız sınıf sonucuna dâhil edilmez.",
        "Continue": "Devam et"
    }),
    summary: section({
        "Metamemory: font size and judgments of learning": "Üstbellek: yazı boyutu ve öğrenme yargıları",
        "Run interrupted: this run is not evaluated and is not part of the class results.": "Görev yarıda kesildi: Yanıtlarınız analiz edilmez ve sınıf sonucuna dâhil edilmez.",
        "This run repeats an earlier start on this device. It is counted separately and is not part of the class results.": "Bu görev bu cihazda daha önce de başlatıldı. Bu katılım ayrı sayılır ve sınıf sonucuna dâhil edilmez.",
        "There are too few ratings in one or both font sizes to compare expectations.": "Yazı boyutlarından birinde ya da ikisinde, beklentileri karşılaştırmaya yetecek kadar değerlendirme yok.",
        "You did not enter any words. The recall rate is 0 %.": "Hiç kelime girmediniz. Hatırlama oranı %0.",
        "Expectation: large − small": "Beklenti: büyük − küçük",
        "Recall: large − small": "Hatırlama: büyük − küçük",
        "pts": "yüzde puan",
        "mean rating, large minus small print": "ortalama değerlendirme, büyük − küçük yazı",
        "recalled share, large minus small print": "hatırlanan oran, büyük − küçük yazı",
        "Small print": "Küçük yazı",
        "Large print": "Büyük yazı",
        "mean rating; recalled": "ortalama değerlendirme; hatırlanan:",
        "of 12": "/ 12",
        "Rating minus recall on the words you rated (over- or underestimation): small print": "Değerlendirdiğiniz kelimelerde değerlendirme eksi hatırlama (olduğundan yüksek ya da düşük tahmin): küçük yazı",
        ", large print": ", büyük yazı",
        "This describes your run. A short run of 24 words varies a lot; the class comparison says more.": "Bu değerler yalnızca bu görevdeki yanıtlarınızı yansıtır. 24 kelimelik kısa bir görevde sonuç çok değişkendir; sınıfla karşılaştırma daha çok şey söyler.",
        "Show the words": "Kelimeleri göster",
        "Word": "Kelime",
        "Print": "Yazı boyutu",
        "Your rating": "Değerlendirmeniz",
        "Recalled": "Hatırlandı",
        "large": "büyük",
        "small": "küçük",
        "none": "yok",
        "yes": "evet",
        "with a typo": "yazım hatasıyla",
        "no": "hayır",
        "Other entries are counted but not kept.": "Yazılan diğer kelimeler sayılır, ama saklanmaz."
    })
} satisfies TaskRuntimeCopyEntry
