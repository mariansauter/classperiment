import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, the content
// note, the practice feedback, the quality sentence) in its du-form; the
// colour check, the practice screens, the pauses, the end question and
// the personal view are drafted for review. The words are stimuli and
// never keys of this table (tests/emotionalStroop.test.ts).
export default {
    instructions: section({
        "Words in Colour": "Renkli kelimeler",
        // the specification's instruction, verbatim (lower-case du)
        "Press the key or tap the field for the font colour. Respond as quickly and accurately as possible. The meaning of the word does not matter for your answer.": "Harflerin rengine karşılık gelen tuşa basın ya da alana dokunun. Olabildiğince hızlı ve doğru yanıt verin. Kelimenin anlamı yanıtınız için önemli değildir.",
        "Four fixed fields from left to right: Blue, Green, Orange, Violet (keys F, G, H, J). They keep their places throughout.": "Soldan sağa dört sabit alan: Mavi, Yeşil, Turuncu, Mor (F, G, H, J tuşları). Yerleri görev boyunca değişmez.",
        "Blue": "Mavi",
        "Green": "Yeşil",
        "Orange": "Turuncu",
        "Violet": "Mor",
        "First 12 practice trials with ####, then four blocks with words, with a short automatic pause after each of the first three.": "Önce #### ile 12 alıştırma denemesi, ardından kelimelerle dört blok gelir. İlk üç bloğun her birinden sonra kendiliğinden biten kısa bir ara var.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "Sınıf oturumunda açıklama ve sonuçlar, derste gösterildikten sonra burada görünür.",
        "Total trials: 12 practice trials, then 96 in 4 blocks": "Toplam deneme: 12 alıştırma denemesi, ardından 4 blokta 96 deneme"
    }),
    runner: section({
        // the field names (the specification's colour names) and the group's name
        "Blue": "Mavi",
        "Green": "Yeşil",
        "Orange": "Turuncu",
        "Violet": "Mor",
        "Font colour": "Yazı rengi",
        // the progress lines
        "Block ": "Blok ",
        " of 4": " / 4",
        "Practice": "Alıştırma",
        "Trial ": "Deneme ",
        " of 12": " / 12",
        // the colour check (the content note is the specification's)
        "This task also contains unpleasant words, for example about danger and loss. You can end your participation at any time.": "Bu görevde hoş olmayan kelimeler de var, örneğin tehlike ve kayıpla ilgili kelimeler. Katılımınızı istediğiniz zaman sonlandırabilirsiniz.",
        "First 12 practice trials with ####, then four blocks with words.": "Önce #### ile 12 alıştırma denemesi, ardından kelimelerle dört blok gelir.",
        "Can you tell the four font colours apart here?": "Buradaki dört yazı rengini birbirinden ayırt edebiliyor musunuz?",
        "Yes, start practice": "Evet, alıştırmayı başlat",
        "Skip today": "Bugünlük atla",
        // the specification's practice feedback
        "Correct": "Doğru",
        "Other colour": "Diğer renk",
        "Please answer faster": "Daha hızlı yanıt verin",
        // the block pause (the specification's neutral cross and block progress)
        " of 4 done": " / 4 tamamlandı",
        "The next block starts in": "Sonraki bloğa kalan süre:",
        // the screens
        "The task was interrupted because the page was in the background or another window was in front. Continue when you are ready.": "Sayfa arka planda kaldığı ya da önüne başka bir pencere geldiği için görev duraklatıldı. Hazır olduğunuzda devam edin.",
        "Continue": "Devam et",
        "The practice is over. Now words will appear. Keep responding only to the font colour. There is no feedback in the main part.": "Alıştırma bitti. Şimdi kelimeler görünecek. Yine yalnızca harflerin rengine göre yanıt verin. Asıl bölümde geri bildirim verilmez.",
        "Start main part": "Asıl bölümü başlat",
        "Please check the colour keys again. You can repeat the practice once.": "Renk tuşlarını bir kez daha kontrol edin. Alıştırmayı bir kez tekrarlayabilirsiniz.",
        "Repeat practice": "Alıştırmayı tekrarla",
        "Please check the colour keys again before you start.": "Başlamadan önce renk tuşlarını bir kez daha kontrol edin.",
        "Done. Thank you.": "Bitti. Teşekkürler.",
        // "End task" and its question
        "End task": "Görevi bitir",
        "The run will remain incomplete and is not part of the comparison. End the task?": "Görev yarım kalır ve karşılaştırmaya dâhil edilmez. Görev bitirilsin mi?",
        "The question about ending follows after this trial.": "Görevi bitirmek isteyip istemediğiniz bu denemeden sonra sorulur."
    }),
    summary: section({
        "Emotional Stroop task: naming colours": "Duygusal Stroop görevi: renk belirleme",
        "You skipped the task today. You can still take part in the discussion.": "Bugün görevi atladınız. Dersteki tartışmaya yine de katılabilirsiniz.",
        "You ended the task early. This run is incomplete and is not part of the comparison.": "Görevi erken bitirdiniz. Bu katılım yarım kaldığı için karşılaştırmaya dâhil edilmez.",
        "Your observed difference is": "Sizde gözlenen fark (olumsuz eksi nötr kelimeler):",
        ": negative minus neutral words.": ".",
        "A single run varies a lot; it is not a test result.": "Tek bir katılımın değeri çok değişkendir; bu bir test sonucu değildir.",
        // the specification's sentence for a run without the comparison
        "Too few correct and timely usable answers for this comparison.": "Bu karşılaştırma için yeterli sayıda doğru ve süresi kullanılabilir yanıt yok.",
        "This run follows an earlier start on this device. It is counted apart and is not part of the class results.": "Bu görev bu cihazda daha önce de başlatıldı. Bu katılım ayrı sayılır ve sınıf sonucuna dâhil edilmez.",
        "Difference": "Fark",
        "negative minus neutral words": "olumsuz eksi nötr kelimeler",
        "Negative words": "Olumsuz kelimeler",
        "Neutral words": "Nötr kelimeler",
        "Errors:": "Hata:",
        "Your four blocks in the order shown": "Gösterildikleri sırayla dört bloğunuz",
        "Block": "Blok",
        "Words": "Kelimeler",
        "Median": "Medyan",
        "Correct of 24": "Doğru (24 denemede)",
        "Usable times": "Kullanılabilir süreler",
        "Not shown": "Gösterilmedi",
        "Usable times are correct answers from 200 to 1,800 ms in trials without an interruption. A block counts with at least 18 of 24 correct answers and at least 12 usable times; your values need all four blocks.": "Kullanılabilir süreler, kesintiye uğramayan denemelerde 200–1.800 ms içinde verilen doğru yanıtların süreleridir. Bir bloğun sayılması için 24 yanıttan en az 18 tanesinin doğru olması ve en az 12 kullanılabilir süre gerekir. Değerlerinizin hesaplanması için dört bloğun hepsi gerekir.",
        "Errors: another colour or no answer in time.": "Hata: başka bir renk ya da süre içinde verilmeyen yanıt."
    })
} satisfies TaskRuntimeCopyEntry
