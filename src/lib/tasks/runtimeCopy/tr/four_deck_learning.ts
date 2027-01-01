import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction and its
// addition, the pause line, the end sentence, the empty text, the type
// names, the table headers) in lower-case du; the rest drafted for
// review. The decks carry no words; numbers are formatted by the page.
export default {
    instructions: section({
        // the specification's neutral title
        "Four Decks": "Dört deste",
        // the specification's instruction, verbatim
        "You start with 2,000 points. Choose one of the four decks 100 times. Each draw brings points and can also cost points. Try to have as many points as possible at the end. On every draw you can freely decide which deck you choose.": "2.000 puanla başlarsınız. Dört desteden birini 100 kez seçin. Her çekiş puan kazandırır, puan kaybettirdiği de olur. Sonunda olabildiğince çok puanınız olmasına çalışın. Her çekişte hangi desteyi seçeceğinize kendiniz karar verirsiniz.",
        // the specification's addition, verbatim
        "The points are hypothetical. A low score has no consequences. The four decks stay available; their rules do not change during your participation.": "Puanlar varsayımsaldır. Düşük bir puanın hiçbir sonucu yoktur. Dört deste de görev boyunca seçilebilir; kuralları bu sırada değişmez.",
        "F, G, H and J choose decks 1 to 4 from left to right; you can also tap or click a deck. After each choice you first see the gain, then the whole result with your new score.": "F, G, H ve J tuşları soldan sağa 1–4 numaralı desteleri seçer. Bir desteye dokunarak ya da tıklayarak da seçim yapabilirsiniz. Her seçimden sonra önce kazanç, ardından yeni puanınızla birlikte sonucun tamamı görünür.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "Sınıf oturumunda açıklama ve sonuçlar, derste gösterildikten sonra burada görünür.",
        "2 practice draws, then 100 decisions; about 8–12 minutes, longer at your own pace": "2 alıştırma çekişi, ardından 100 karar; yaklaşık 8–12 dakika, kendi hızınıza göre daha uzun da sürebilir"
    }),
    runner: section({
        // the progress ("Entscheidung 17 von 100") and the score; also the example screen
        "Decision ": "Karar ",
        " of 100": " / 100",
        "Score ": "Puan: ",
        // the start screen
        "First, two practice draws from a separate practice deck. They are not scored.": "Önce ayrı bir alıştırma destesinden iki kart çekersiniz. Bunlar sonuca dâhil edilmez.",
        "In the practice, F, G, H or J or a click on the practice deck draws a card.": "Alıştırmada kart çekmek için F, G, H ya da J tuşuna basın veya alıştırma destesine tıklayın.",
        "In the practice, tap the practice deck.": "Alıştırmada alıştırma destesine dokunun.",
        "Start two practice draws": "İki alıştırma çekişini başlat",
        // after a reload
        "Your decisions so far are saved. The task continues where you left off.": "Şimdiye kadarki kararlarınız kaydedildi. Görev kaldığınız yerden devam eder.",
        // the practice
        "Practice draw ": "Alıştırma çekişi ",
        " of 2": " / 2",
        "Practice score ": "Alıştırma puanı: ",
        "Practice": "Alıştırma",
        "Practice deck": "Alıştırma destesi",
        // a deck's name for screen readers ("Stapel 2")
        "Deck ": "Deste ",
        // the keys under the practice deck
        "F G H J": "F G H J",
        // the feedback (the specification's steps)
        "Shown again after an interruption": "Kesintiden sonra yeniden gösteriliyor",
        "Gain ": "Kazanç: ",
        "Gain": "Kazanç",
        "Extra loss": "Ek kayıp",
        "Change": "Değişim",
        "New practice score": "Yeni alıştırma puanı",
        "New score": "Yeni puan",
        // the specification's line after 30 s without a choice
        "Do you need a break? You can continue here.": "Ara vermek ister misiniz? Sonra buradan devam edebilirsiniz.",
        // the whole result for screen readers
        ", extra loss ": ", ek kayıp: ",
        ", change ": ", değişim: ",
        ", new practice score ": ", yeni alıştırma puanı: ",
        ", new score ": ", yeni puan: ",
        // the screen after the practice
        "Now the task begins with 2,000 points and four new decks.": "Şimdi görev 2.000 puanla ve dört yeni desteyle başlıyor.",
        "The practice deck tells you nothing about the four new decks.": "Alıştırma destesi, dört yeni deste hakkında bilgi vermez.",
        "F, G, H and J choose decks 1 to 4 from left to right; you can also click a deck.": "F, G, H ve J tuşları soldan sağa 1–4 numaralı desteleri seçer. Bir desteye tıklayarak da seçim yapabilirsiniz.",
        "Tap a deck to choose it.": "Seçmek istediğiniz desteye dokunun.",
        "Start 100 decisions": "100 kararı başlat",
        // the specification's sentence after an end
        "Your decisions so far have been recorded. The full learning comparison needs 100 decisions.": "Şimdiye kadarki kararlarınız kaydedildi. Öğrenmeyle ilgili tam karşılaştırma için 100 karar gerekir.",
        "Done. Thank you.": "Bitti. Teşekkürler.",
        // the specification's button and the drafted dialog
        "End task": "Görevi bitir",
        "End the task now? Your decisions so far are kept, but the full learning comparison needs 100 decisions.": "Görev şimdi bitirilsin mi? Şimdiye kadarki kararlarınız saklanır, ama öğrenmeyle ilgili tam karşılaştırma için 100 karar gerekir.",
        "Continue": "Devam et",
        "The question to end the task follows after this feedback.": "Görevin bitirilip bitirilmeyeceği bu geri bildirimden sonra sorulur."
    }),
    summary: section({
        // the colon that code puts after a number or a name ("Block 1: 8 of 20", "Deck 2: C") is a text of
        // its own, so a language can write it with a space before it (French)
        ": ": ": ",
        // the task's name after the reveal (no IGT on the students' side)
        "Four decks: learning from gains and losses": "Dört deste: kazançlardan ve kayıplardan öğrenme",
        // the specification's sentence
        "Your decisions so far have been recorded. The full learning comparison needs 100 decisions.": "Şimdiye kadarki kararlarınız kaydedildi. Öğrenmeyle ilgili tam karşılaştırma için 100 karar gerekir.",
        "This run follows an earlier start on this device in this session. It is counted apart and is not part of the class results.": "Bu görev bu oturumda bu cihazda daha önce de başlatıldı. Bu katılım ayrı sayılır ve sınıf sonucuna dâhil edilmez.",
        // the own decks with their types (the specification's type names)
        "Your four decks": "Dört desteniz",
        "Each deck had one of four point schedules. Positions and schedules stayed the same for all 100 decisions.": "Her destenin dört puan planından biri vardı. Destelerin yerleri ve puan planları 100 karar boyunca aynı kaldı.",
        "Deck ": "Deste ",
        "A: frequent losses, unfavourable": "A: sık kayıplar, dezavantajlı",
        "B: rare large loss, unfavourable": "B: seyrek ve büyük kayıp, dezavantajlı",
        "C: frequent small losses, favourable": "C: sık ve küçük kayıplar, avantajlı",
        "D: rare medium loss, favourable": "D: seyrek ve orta büyüklükte kayıp, avantajlı",
        "Gain per draw ": "Çekiş başına kazanç: ",
        " · extra losses in ten draws ": " · on çekişteki ek kayıplar: ",
        " · net per ten draws ": " · on çekişte net: ",
        "Your choices: ": "Seçimleriniz: ",
        " of ": " / ",
        // the own curve
        "Your choices from C and D per block": "Bloklara göre C ve D seçimleriniz",
        "Your share of choices from C and D per block": "Bloklara göre C ve D seçimlerinizin oranı",
        "Block ": "Blok ",
        " from C or D": " seçim C ya da D destesinden",
        " (incomplete block)": " (tamamlanmamış blok)",
        "Show your incomplete curve": "Tamamlanmamış eğriyi göster",
        "Incomplete: only blocks with all 20 decisions have a share. This curve is in no class figure.": "Tamamlanmadı: Yalnızca 20 kararın tümünün verildiği bloklar için oran hesaplanır. Bu eğri hiçbir sınıf grafiğinde yer almaz.",
        // the tiles
        "Block 5 minus block 1": "5. blok − 1. blok",
        "percentage points": "yüzde puan",
        "share of choices from C and D": "C ve D seçimlerinin oranı",
        "Net choice score": "Net seçim puanı",
        "choices from C and D minus A and B, from −100 to +100": "C ve D seçimleri − A ve B seçimleri, −100 ile +100 arasında",
        "Final score": "Son puan",
        "game points": "oyun puanı",
        "after ": "toplam ",
        " decisions": " karardan sonra",
        " decision": " karardan sonra",
        "Extra losses": "Ek kayıplar",
        "in ": "kayıplı: ",
        " draws": " çekiş",
        " draw": " çekiş",
        "Switches": "Deste değiştirme",
        "between consecutive decisions": "art arda gelen kararlar arasında",
        "These values describe this one run. Single gains and the final total can turn out favourable or unfavourable by chance; they are not a diagnosis or a grade.": "Bu değerler yalnızca bu katılımınızı betimler. Tek tek kazançlar ve son toplam, şans eseri iyi ya da kötü çıkabilir; bu değerler bir tanı ya da not değildir.",
        // the projector's panel after the reveal (the specification's table headers)
        "Every student had the four deck types at their own positions 1 to 4 (24 balanced orders); their personal result shows their own. Within every ten draws from a deck the extra losses came in a random order.": "Dört deste türü her öğrencide 1–4 numaralı yerlere ayrı bir sırayla yerleştirildi (24 dengelenmiş sıra); kişisel sonuçta kişinin kendi sırası görünür. Bir desteden yapılan her on çekişte ek kayıplar rastgele bir sırayla geldi.",
        "Type": "Tür",
        "Gain on every draw": "Her çekişteki kazanç",
        "Extra losses in ten own draws": "Aynı desteden on çekişteki ek kayıplar",
        "Net / ten draws": "Net / on çekiş",
        "Mean net / draw over a full cycle": "Tam döngüde ortalama net / çekiş",
        "Always A or always B: ": "Hep A ya da hep B: ",
        " points after 100 draws; always C or always D: ": " puan (100 çekişten sonra); hep C ya da hep D: ",
        " points (start: ": " puan (başlangıç: "
    })
} satisfies TaskRuntimeCopyEntry
