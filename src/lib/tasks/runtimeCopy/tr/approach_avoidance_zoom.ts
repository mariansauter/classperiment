import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the introduction, the rule
// sentences A and B, the field labels "Heranholen" / "Wegbewegen", the
// practice feedback, the progress "Abschnitt x von 2", the personal
// text and the closing line) in its lower-case du-form; the other
// screens are drafted (listed in the CHANGELOG for review) and follow
// the AMP and the IAT.
export default {
    instructions: section({
        "Moving words": "Kelimeleri hareket ettirme",
        // the specification's introduction (its last sentence stands on the start screen in a session)
        "You will see positive and negative words. Depending on the section, you are to bring certain words closer and move others away. Bringing a word closer makes it larger; moving it away makes it smaller. Use the keys or answer fields shown, as quickly and accurately as possible. The keys and fields keep their meaning; the rule for positive and negative words changes after the first section. Before each section you practise.": "Olumlu ve olumsuz kelimeler görünür. Bulunduğunuz kısma göre bazı kelimeleri yaklaştırın, bazılarını uzaklaştırın. Yaklaştırdığınız kelime büyür, uzaklaştırdığınız kelime küçülür. Gösterilen tuşları ya da yanıt alanlarını olabildiğince hızlı ve doğru kullanın. Tuşların ve alanların anlamı değişmez; olumlu ve olumsuz kelimelerle ilgili kural ilk kısımdan sonra değişir. Her kısımdan önce alıştırma yaparsınız.",
        "The two answer fields lie under the frame, one above the other: the upper one moves a word away, the lower one brings it closer. On a keyboard, use O (away) and M (closer) with your right hand, or E and C with your left. Please use one kind of input throughout: the keys, the mouse or touchpad, your finger or a pen.": "İki yanıt alanı çerçevenin altında, alt alta durur: Üstteki alan kelimeyi uzaklaştırır, alttaki yaklaştırır. Klavyede sağ elinizle O (uzaklaştır) ve M (yaklaştır) ya da sol elinizle E ve C tuşlarını kullanın. Görev boyunca tek bir yanıt yöntemi kullanın: tuşlar, fare ya da dokunmatik yüzey, parmağınız veya kalem.",
        "2 × 8 practice words and 2 sections of 64 words": "2 × 8 alıştırma kelimesi, 2 kısım ve her kısımda 64 kelime",
        // the example on the instructions page
        "Bring closer": "Yaklaştır",
        "Move away": "Uzaklaştır"
    }),
    runner: section({
        // the example on the instructions page and the two movement fields
        "Bring closer": "Yaklaştır",
        "Move away": "Uzaklaştır",
        // the specification's rule sentences
        "Bring positive words closer; move negative words away.": "Olumlu kelimeleri yaklaştırın, olumsuz kelimeleri uzaklaştırın.",
        "Move positive words away; bring negative words closer.": "Olumlu kelimeleri uzaklaştırın, olumsuz kelimeleri yaklaştırın.",
        "Upper field, key O or E: move away. Lower field, key M or C: bring closer.": "Üstteki alan, O ya da E tuşu: uzaklaştır. Alttaki alan, M ya da C tuşu: yaklaştır.",
        "Upper field: move away. Lower field: bring closer.": "Üstteki alan: uzaklaştır. Alttaki alan: yaklaştır.",
        // the start screen
        "The explanation and the results follow after the joint release.": "Açıklama ve sonuçlar, derste gösterildikten sonra burada görünür.",
        "Section 1 of 2 follows this rule:": "1. kısım için kural (toplam 2 kısım):",
        "Please use one kind of input throughout: the keys, the mouse or touchpad, your finger or a pen.": "Görev boyunca tek bir yanıt yöntemi kullanın: tuşlar, fare ya da dokunmatik yüzey, parmağınız veya kalem.",
        "First you practise with 8 words, then section 1 follows with 64 words.": "Önce 8 kelimeyle alıştırma yaparsınız, ardından 1. kısım başlar (64 kelime).",
        "The rule, the frame and both fields must be fully visible. Scroll or enlarge the window, then try again.": "Kural, çerçeve ve iki alan bütünüyle görünmelidir. Sayfayı kaydırın ya da pencereyi büyütün ve yeniden deneyin.",
        "Start practice": "Alıştırmayı başlat",
        // the progress line (the specification's "Abschnitt x von 2")
        "Get ready …": "Hazırlanın…",
        "Practice": "Alıştırma",
        "Trial ": "Deneme ",
        " of 8": " / 8",
        "Section ": "Kısım ",
        " of 2": " / 2",
        " of 128": " / 128",
        // the specification's practice feedback
        "Correct": "Doğru",
        "Other movement": "Diğer hareket",
        "Please answer faster": "Daha hızlı yanıt verin",
        // the practice screens
        "Fewer than 6 of the 8 answers were correct and in time. Please read the rule again: the practice is repeated once in a new order.": "Doğru ve zamanında verdiğiniz yanıt sayısı 6’nın altında kaldı (toplam 8 yanıt). Kuralı yeniden okuyun: Alıştırma, farklı bir sırayla bir kez daha yapılır.",
        "Repeat practice": "Alıştırmayı tekrarla",
        "Again fewer than 6 of the 8 answers were correct and in time, so the task ends here without a valid main comparison.": "Doğru ve zamanında verdiğiniz yanıt sayısı yine 6’nın altında kaldı (toplam 8 yanıt). Bu yüzden görev burada, geçerli bir asıl karşılaştırma yapılmadan bitiyor.",
        "Your participation is counted.": "Katılımınız sayılır.",
        "Continue": "Devam et",
        "The practice is over. Section 1 of 2 follows with 64 words; from now on there is no feedback.": "Alıştırma bitti. Sırada 1. kısım var (toplam 2 kısım): 64 kelime. Bundan sonra geri bildirim verilmez.",
        "The practice is over. Section 2 of 2 follows with 64 words; from now on there is no feedback.": "Alıştırma bitti. Sırada 2. kısım var (toplam 2 kısım): 64 kelime. Bundan sonra geri bildirim verilmez.",
        "Start section 1 of 2": "1. kısmı başlat (toplam 2 kısım)",
        "Start section 2 of 2": "2. kısmı başlat (toplam 2 kısım)",
        // the voluntary pause and the rule change, confirmed before the second practice
        "Section 1 of 2 is done. Take a short break if you like and continue when you are ready.": "1. kısım tamamlandı (toplam 2 kısım). İsterseniz kısa bir ara verin ve hazır olduğunuzda devam edin.",
        "New rule for section 2:": "2. kısım için yeni kural:",
        "The movement fields keep their meaning; the word rule changes.": "Hareket alanlarının anlamı değişmez, kelimelerle ilgili kural değişir.",
        "First you practise the new rule with 8 words.": "Önce yeni kuralla 8 kelimelik bir alıştırma yaparsınız.",
        "New rule read – start practice": "Yeni kuralı okudum, alıştırmayı başlat",
        // the pauses after an interruption or another input
        "You answered with another kind of input than before. Please use one kind of input from now on. Continue when you are ready.": "Öncekinden farklı bir yanıt yöntemi kullandınız. Bundan sonra tek bir yanıt yöntemi kullanın. Hazır olduğunuzda devam edin.",
        "You answered with another kind of input than before. This trial is not counted. Please use one kind of input from now on. Continue when you are ready.": "Öncekinden farklı bir yanıt yöntemi kullandınız. Bu deneme sayılmaz. Bundan sonra tek bir yanıt yöntemi kullanın. Hazır olduğunuzda devam edin.",
        // which input before and which now (the four input classes; a touchpad reports as a mouse)
        "Before:": "Önceki yöntem:",
        ". Now:": ". Şimdiki yöntem:",
        "the keys": "tuşlar",
        "the mouse or touchpad": "fare ya da dokunmatik yüzey",
        "your finger": "parmak",
        "a pen": "kalem",
        "The task paused because the window size, the zoom or the orientation changed during a word. This practice trial counts as not correct. Continue when you are ready.": "Bir kelime gösterilirken pencere boyutu, yakınlaştırma ya da ekran yönü değiştiği için görev duraklatıldı. Bu alıştırma denemesi yanlış sayılır. Hazır olduğunuzda devam edin.",
        "The task paused because the window size, the zoom or the orientation changed during a word. This trial is not counted. Continue when you are ready.": "Bir kelime gösterilirken pencere boyutu, yakınlaştırma ya da ekran yönü değiştiği için görev duraklatıldı. Bu deneme sayılmaz. Hazır olduğunuzda devam edin.",
        "The task paused because the window size, the zoom or the orientation changed. Continue when you are ready.": "Pencere boyutu, yakınlaştırma ya da ekran yönü değiştiği için görev duraklatıldı. Hazır olduğunuzda devam edin.",
        "The task paused because the page was in the background or not in focus during a word. This practice trial counts as not correct. Continue when you are ready.": "Bir kelime gösterilirken sayfa arka planda kaldığı ya da etkin olmadığı için görev duraklatıldı. Bu alıştırma denemesi yanlış sayılır. Hazır olduğunuzda devam edin.",
        "The task paused because the page was in the background or not in focus during a word. This trial is not counted. Continue when you are ready.": "Bir kelime gösterilirken sayfa arka planda kaldığı ya da etkin olmadığı için görev duraklatıldı. Bu deneme sayılmaz. Hazır olduğunuzda devam edin.",
        "The task paused because the page was in the background or not in focus. Continue when you are ready.": "Sayfa arka planda kaldığı ya da etkin olmadığı için görev duraklatıldı. Hazır olduğunuzda devam edin.",
        // the specification's closing line before the reveal
        "You are done. Please wait for the joint evaluation.": "Bitirdiniz. Sonuçlar derste birlikte incelenecek.",
        "Done. Thank you.": "Bitti. Teşekkürler."
    }),
    summary: section({
        "Approach–avoidance: word zoom adaptation": "Yaklaşma–kaçınma: kelime yakınlaştırma uyarlaması",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "Bu görev bu cihazda daha önce de başlatıldı. Bu katılım ayrı sayılır ve sınıf sonucuna dâhil edilmez.",
        "In both practice attempts before section 1, fewer than 6 of 8 answers were correct and in time, so the main comparison did not take place.": "1. kısımdan önceki iki alıştırmada da doğru ve zamanında verdiğiniz yanıt sayısı 6’nın altında kaldı (her birinde 8 yanıt). Bu yüzden asıl karşılaştırma yapılmadı.",
        "In both practice attempts before section 2, fewer than 6 of 8 answers were correct and in time, so the main comparison did not take place.": "2. kısımdan önceki iki alıştırmada da doğru ve zamanında verdiğiniz yanıt sayısı 6’nın altında kaldı (her birinde 8 yanıt). Bu yüzden asıl karşılaştırma yapılmadı.",
        "Your participation is counted.": "Katılımınız sayılır.",
        // the specification's personal text
        "Your observed mapping difference is ": "Gözlenen kural farkınız: ",
        "This value describes the run with these words, rules and your input device. It is not a diagnosis of your approach or avoidance tendency.": "Bu değer yalnızca bu kelimelerle, bu kurallarla ve kullandığınız cihazla elde edilen sonucu betimler. Yaklaşma ya da kaçınma eğiliminize ilişkin bir tanı değildir.",
        "Not all 128 main trials were completed, so no comparison value is calculated for your run.": "128 asıl denemenin bazıları tamamlanmadı, bu yüzden sizin için bir karşılaştırma değeri hesaplanmadı.",
        "In at least one of the four conditions there are fewer than 16 usable answers, so no comparison value is calculated for your run.": "Dört koşulun en az birinde kullanılabilir yanıt sayısı 16’nın altında, bu yüzden sizin için bir karşılaştırma değeri hesaplanmadı.",
        // the tiles: "passend" / "unpassend" appear only here, after the reveal
        "Difference I − C": "Fark I − C",
        "non-matching minus matching rule": "uyumsuz kural − uyumlu kural",
        "Matching rule (C)": "Uyumlu kural (C)",
        "positive closer, negative away": "olumluyu yaklaştır, olumsuzu uzaklaştır",
        "Non-matching rule (I)": "Uyumsuz kural (I)",
        "positive away, negative closer": "olumluyu uzaklaştır, olumsuzu yaklaştır",
        "Main trials": "Asıl denemeler",
        "of 128": "/ 128",
        // the table of the four conditions
        "Your four conditions: median of the usable times, correct first answers and the trials per reason": "Dört koşulunuz: kullanılabilir sürelerin medyanı, doğru ilk yanıtlar ve nedenlere göre deneme sayıları",
        "Condition": "Koşul",
        "Median": "Medyan",
        "Correct": "Doğru",
        "Usable": "Kullanılabilir",
        "Other movement": "Diğer hareket",
        "Over 2000 ms": "2.000 ms üstü",
        "Under 200 ms": "200 ms altı",
        "Technical": "Teknik",
        "Positive · bring closer": "Olumlu · yaklaştır",
        "Positive · move away": "Olumlu · uzaklaştır",
        "Negative · bring closer": "Olumsuz · yaklaştır",
        "Negative · move away": "Olumsuz · uzaklaştır",
        "Usable: correct first answers from 200 to 2000 ms in technically valid trials; at least 16 per condition are needed.": "Kullanılabilir: teknik açıdan geçerli denemelerde 200–2.000 ms arasındaki doğru ilk yanıtlar; her koşulda en az 16 tane gerekir.",
        "Correct: correct first answers of the technically valid trials, whatever their time.": "Doğru: teknik açıdan geçerli denemelerdeki doğru ilk yanıtlar, süreleri ne olursa olsun.",
        "Presses during the cross (ignored):": "Artı işareti ekrandayken yapılan basışlar (dikkate alınmadı):",
        "Input:": "Yanıt yöntemi:",
        "keys": "tuşlar",
        "touch": "dokunma",
        "mouse": "fare",
        "pen": "kalem",
        "mixed": "karışık",
        "none": "yok"
    })
} satisfies TaskRuntimeCopyEntry
