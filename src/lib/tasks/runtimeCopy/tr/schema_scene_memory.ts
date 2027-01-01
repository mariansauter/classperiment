import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, intro, the size-check
// message, the question, "Gesehen" / "Nicht gesehen", the instruction
// before the test, the insufficiency line and the resolution) in its
// wording with lower-case du; the object names are German on every device
export default {
    instructions: section({
        // the specification's neutral title and intro, verbatim (lower-case du)
        "A Room and Its Objects": "Bir oda ve içindeki nesneler",
        "Look at the room carefully. A few short tasks follow.": "Odaya dikkatle bakın. Ardından birkaç kısa görev gelir.",
        // the size check takes its buttons only; F and J answer the digits and the objects (the keys only where a keyboard is likely)
        "First a short size check shows how large the room will appear; answer it with the buttons on the screen.": "Önce kısa bir boyut kontrolü, odanın ne büyüklükte görüneceğini gösterir. Kontrolü ekrandaki düğmelerle yanıtlayın.",
        "Later you answer with two buttons on the screen or with the keys F and J.": "Daha sonra ekrandaki iki düğmeyle ya da F ve J tuşlarıyla yanıt verin.",
        "Later you answer with two buttons on the screen.": "Daha sonra ekrandaki iki düğmeyle yanıt verin.",
        "Keep this page in front while the room is shown: if the page is hidden, another window comes to the front or the view changes, the run ends. In a classroom session, the explanation and results appear after the instructor releases them.": "Oda gösterilirken bu sayfayı ön planda tutun: Sayfa gizlenirse, başka bir pencere öne geçerse ya da görünüm değişirse görev biter. Sınıf oturumunda açıklama ve sonuçlar, derste gösterildikten sonra burada görünür.",
        "A size check, a room for 30 seconds, then a few short tasks": "Bir boyut kontrolü, 30 saniye boyunca bir oda, sonra birkaç kısa görev"
    }),
    runner: section({
        "Seen: left button. Not seen: right button.": "Gördüm: soldaki düğme. Görmedim: sağdaki düğme.",
        "Not seen: left button. Seen: right button.": "Görmedim: soldaki düğme. Gördüm: sağdaki düğme.",
        "Seen: left button or F. Not seen: right button or J.": "Gördüm: soldaki düğme ya da F. Görmedim: sağdaki düğme ya da J.",
        "Not seen: left button or F. Seen: right button or J.": "Görmedim: soldaki düğme ya da F. Gördüm: sağdaki düğme ya da J.",
        // the size check
        "Before the start: a short size check.": "Başlamadan önce kısa bir boyut kontrolü.",
        "The room will be shown at this size. Can you clearly make out both objects?": "Oda bu boyutta gösterilecek. İki nesneyi de net olarak görebiliyor musunuz?",
        // the specification's message, verbatim (lower-case du)
        "Please use a larger view or turn your device.": "Daha büyük bir görünüm kullanın ya da cihazınızı çevirin.",
        "Please zoom the page back to its normal size before you start.": "Başlamadan önce sayfanın yakınlaştırmasını normal boyuta getirin.",
        "I can clearly make out both": "İkisini de net görebiliyorum",
        "Not clearly": "Net göremiyorum",
        // the screen before the picture
        "The room will now be shown for 30 seconds. Look at it carefully.": "Oda şimdi 30 saniye boyunca gösterilecek. Dikkatle bakın.",
        "Then ten digits follow, one every 3 seconds. Decide for each digit whether it is even or odd.": "Sonra 3 saniyede bir olmak üzere on rakam gelir. Her rakamın çift mi, tek mi olduğuna karar verin.",
        "Even: left button or F. Odd: right button or J.": "Çift: soldaki düğme ya da F. Tek: sağdaki düğme ya da J.",
        "Even: left button. Odd: right button.": "Çift: soldaki düğme. Tek: sağdaki düğme.",
        "Keep this page in front while the room is shown; otherwise the run ends.": "Oda gösterilirken bu sayfayı ön planda tutun. Yoksa görev biter.",
        "Show the room": "Odayı göster",
        // the picture's neutral accessible name
        "Picture of a room": "Bir oda resmi",
        // the digits
        "Even or odd?": "Çift mi, tek mi?",
        "even": "çift",
        "odd": "tek",
        // the test
        "Object ": "Nesne ",
        " of 16": " / 16",
        // the specification's question and buttons
        "Was this object visible in the picture?": "Bu nesne resimde var mıydı?",
        "Seen": "Gördüm",
        "Not seen": "Görmedim",
        // the specification's instruction before the test, verbatim (lower-case du)
        "Decide for each object whether it was visible in the picture. Answer from memory. You cannot look at the picture again now.": "Her nesnenin resimde olup olmadığına karar verin. Aklınızda kaldığı gibi yanıt verin. Artık resme yeniden bakamazsınız.",
        "You have up to 6 seconds for each object.": "Her nesne için en fazla 6 saniyeniz var.",
        "Start": "Başlat",
        // the neutral pages after an interruption
        "The page was in the background or another window was in front. This object is not counted and will not be shown again. Continue when you are ready.": "Sayfa arka planda kaldı ya da başka bir pencere öne geçti. Bu nesne sayılmaz ve yeniden gösterilmez. Hazır olduğunuzda devam edin.",
        "Continue": "Devam et",
        "Run interrupted": "Görev yarıda kesildi",
        "While the room was shown, the page was hidden, another window came to the front or the view changed. This run is saved as interrupted and is not part of the class results; the room will not be shown again.": "Oda gösterilirken sayfa gizlendi, başka bir pencere öne geçti ya da görünüm değişti. Bu katılım “yarıda kesildi” olarak kaydedilir ve sınıf sonucuna dâhil edilmez. Oda yeniden gösterilmez.",
        "OK": "Tamam",
        "Done. Thank you.": "Bitti. Teşekkürler."
    }),
    summary: section({
        "Schema-guided scene memory: what was in the office?": "Şemaya dayalı sahne belleği: ofiste ne vardı?",
        "Run interrupted: while the room was shown, the page was hidden, another window came to the front or the view changed. This run is not evaluated and is not part of the class results.": "Görev yarıda kesildi: Oda gösterilirken sayfa gizlendi, başka bir pencere öne geçti ya da görünüm değişti. Bu katılım analiz edilmez ve sınıf sonucuna dâhil edilmez.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "Bu görev bu cihazda daha önce de başlatıldı. Bu katılım ayrı sayılır ve sınıf sonucuna dâhil edilmez.",
        "Your difference in false recognitions (missing office-typical minus missing unusual objects): ": "Yanlış tanımadaki farkınız (resimde olmayan tipik ofis nesneleri − resimde olmayan alışılmadık nesneler): ",
        " points.": " yüzde puan.",
        "With four objects per kind, this value moves in coarse steps and is very uncertain.": "Her türden yalnızca dört nesne olduğu için bu değer büyük adımlarla değişir ve çok belirsizdir.",
        // the specification's sentence, verbatim
        "Answers to several objects are missing for the comparison.": "Karşılaştırma için birkaç nesnenin yanıtı eksik.",
        // the four cells
        "In the picture: judged as seen": "Resimde olanlar: “Gördüm” yanıtı",
        "Not in the picture: judged as seen": "Resimde olmayanlar: “Gördüm” yanıtı",
        "Office-typical objects": "Tipik ofis nesneleri",
        "Unusual objects": "Alışılmadık nesneler",
        " of ": " / ",
        "no valid answer": "geçerli yanıt yok",
        "No answer in time:": "Süre içinde yanıt verilmeyen:",
        " of 16": " / 16",
        "Not counted after an interruption:": "Kesinti nedeniyle sayılmayan:",
        // the specification's resolution, verbatim; both pictures (also the projector panel) and the solution by form
        "The two pictures contained different objects. This makes it possible to compare, for each object, how often it was remembered when it was actually present or absent.": "İki resimde farklı nesneler vardı. Böylece her nesne için, resimde gerçekten olduğunda ve olmadığında ne sıklıkla hatırlandığı karşılaştırılabilir.",
        "Picture A": "Resim A",
        "Picture B": "Resim B",
        "your picture": "sizin resminiz",
        "Office-typical: ": "Tipik ofis nesneleri: ",
        "Unusual: ": "Alışılmadık nesneler: ",
        "Object": "Nesne",
        "In picture": "Resimde",
        "Shaded rows: objects in your picture. Bold answers: judged as seen although the object was missing from your picture.": "Gölgeli satırlar: sizin resminizdeki nesneler. Kalın yazılan yanıtlar: Nesne sizin resminizde olmadığı hâlde “Gördüm” yanıtı verildi.",
        "Your answer": "Yanıtınız",
        "office-typical": "ofis için tipik",
        "unusual": "alışılmadık",
        "Seen": "Gördüm",
        "Not seen": "Görmedim",
        "No answer in time": "Süre içinde yanıt verilmedi",
        "Not counted (interruption)": "Sayılmadı (kesinti)",
        "not asked": "sorulmadı"
    })
} satisfies TaskRuntimeCopyEntry
