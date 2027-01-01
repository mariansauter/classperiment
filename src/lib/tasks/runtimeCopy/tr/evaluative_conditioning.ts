import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, introduction, rating
// question, scale labels, the sentence before the ratings after,
// attribution question and options, buttons, "Keine Bewertung erfasst")
// verbatim in the du-form; the further screens as the decisions word
// them. The names and words of the material are never translated (they
// are no keys here).
export default {
    instructions: section({
        "Names and Impressions": "İsimler ve izlenimler",
        // the specification's introduction, verbatim
        "First you rate a few made-up names. Then names appear together with words. Watch the pairings carefully. Afterwards you rate the names again based on your personal impression. There is no right or wrong answer in these ratings.": "Önce birkaç uydurma ismi değerlendirin. Sonra isimler kelimelerle birlikte görünür. Eşleştirmeleri dikkatle izleyin. Ardından isimleri kişisel izleniminize göre yeniden değerlendirin. Bu değerlendirmelerde doğru ya da yanlış yanıt yoktur.",
        "You answer with one of seven buttons from −3 (very unpleasant) to +3 (very pleasant), by tapping or clicking; with the keyboard use the arrow keys and Enter. You have at most 6 seconds for each name.": "−3 (çok nahoş) ile +3 (çok hoş) arasındaki yedi düğmeden birine dokunarak ya da tıklayarak yanıt verin. Klavyede yön tuşlarını ve Enter tuşunu kullanın. Her isim için en fazla 6 saniyeniz var.",
        "Keep this page in front while the names and words are shown: if the page is hidden or another window comes to the front, the round ends. In a classroom session, the explanation and results appear after the instructor releases them.": "İsimler ve kelimeler gösterilirken bu sayfayı ön planda tutun: Sayfa gizlenirse ya da başka bir pencere öne geçerse görev biter. Sınıf oturumunda açıklama ve sonuçlar, derste gösterildikten sonra burada görünür.",
        "1 practice rating, 6 names, 48 pairings in two halves, the 6 names again, 12 words, 6 short questions": "1 alıştırma değerlendirmesi, 6 isim, iki yarıda 48 eşleştirme, yeniden aynı 6 isim, 12 kelime, 6 kısa soru"
    }),
    runner: section({
        "Names and Impressions": "İsimler ve izlenimler",
        "First you rate a few made-up names. Then names appear together with words. Watch the pairings carefully. Afterwards you rate the names again based on your personal impression. There is no right or wrong answer in these ratings.": "Önce birkaç uydurma ismi değerlendirin. Sonra isimler kelimelerle birlikte görünür. Eşleştirmeleri dikkatle izleyin. Ardından isimleri kişisel izleniminize göre yeniden değerlendirin. Bu değerlendirmelerde doğru ya da yanlış yanıt yoktur.",
        // the specification's buttons
        "Start rating": "Değerlendirmeyi başlat",
        "Start pairings": "Eşleştirmeleri başlat",
        "Continue": "Devam et",
        "Skip task": "Görevi atla",
        "Pairings: part ": "Eşleştirmeler: bölüm ",
        " of 2": " / 2",
        "Name ": "İsim ",
        " of 6": " / 6",
        "Word ": "Kelime ",
        " of 12": " / 12",
        "Question ": "Soru ",
        // the specification's question and scale labels
        "How pleasant does this name seem to you?": "Bu isim size ne kadar hoş geliyor?",
        "very unpleasant": "çok nahoş",
        "neutral": "nötr",
        "very pleasant": "çok hoş",
        // the word check (the decisions' wording)
        "How pleasant does this word seem to you?": "Bu kelime size ne kadar hoş geliyor?",
        // the specification's attribution question and options
        "Which words appeared most often with this name?": "Bu isimle en sık hangi kelimeler göründü?",
        "pleasant words": "hoş kelimeler",
        "unpleasant words": "nahoş kelimeler",
        "neutral words": "nötr kelimeler",
        "don't know": "bilmiyorum",
        // the specification's timeout hint; the questions' own variant
        "No rating recorded": "Değerlendirme kaydedilmedi",
        "No answer recorded": "Yanıt kaydedilmedi",
        // the practice rating
        "Practice rating: this name does not appear again.": "Alıştırma değerlendirmesi: Bu isim bir daha görünmez.",
        "With the keyboard: arrow keys, then Enter.": "Klavyeyle: yön tuşları, sonra Enter.",
        "Recorded: ": "Kaydedildi: ",
        "In the ratings that follow, your first choice counts, as it did here; you have at most 6 seconds for each name.": "Sonraki değerlendirmelerde de burada olduğu gibi ilk seçiminiz sayılır. Her isim için en fazla 6 saniyeniz var.",
        // the screens between the parts (the decisions' wording)
        "In a moment, names appear together with words. Watch the pairings carefully.": "Birazdan isimler kelimelerle birlikte görünecek. Eşleştirmeleri dikkatle izleyin.",
        "Keep this page in front while the pairings run (about one minute per half); otherwise the round ends.": "Eşleştirmeler sürerken bu sayfayı ön planda tutun (her yarı yaklaşık bir dakika). Yoksa görev biter.",
        "Short break. When you are ready, press “Continue”.": "Kısa ara. Hazır olduğunuzda “Devam et” düğmesine basın.",
        // the specification's sentence before the ratings after, verbatim
        "How pleasant do the names seem to you now? Rate each name based on your current impression.": "İsimler size şimdi ne kadar hoş geliyor? Her ismi şu anki izleniminize göre değerlendirin.",
        "To finish, you rate single words on the same scale.": "Son olarak tek tek kelimeleri aynı ölçekte değerlendirin.",
        "Last, a few short questions about the pairings.": "En son, eşleştirmelerle ilgili birkaç kısa soru var.",
        // a hidden page or another window during a rating
        "The task paused because the page was in the background or another window was in front.": "Sayfa arka planda kaldığı ya da başka bir pencere öne geçtiği için görev duraklatıldı.",
        "This rating will be shown again.": "Bu değerlendirme yeniden gösterilecek.",
        "This question will be shown again.": "Bu soru yeniden gösterilecek.",
        "This rating is not counted.": "Bu değerlendirme sayılmaz.",
        "This question is not counted.": "Bu soru sayılmaz.",
        "Continue when you are ready.": "Hazır olduğunuzda devam edin.",
        // an interrupted pairing phase
        "Round interrupted": "Görev yarıda kesildi",
        "During the pairings the page was hidden, another window came to the front or the view changed. This round is saved as interrupted and is not part of the class results; the pairings are not shown again.": "Eşleştirmeler sırasında sayfa gizlendi, başka bir pencere öne geçti ya da görünüm değişti. Bu katılım “yarıda kesildi” olarak kaydedilir ve sınıf sonucuna dâhil edilmez. Eşleştirmeler yeniden gösterilmez.",
        "Done. Thank you.": "Bitti. Teşekkürler."
    }),
    summary: section({
        "Evaluative conditioning: names and word pairings": "Değerlendirici koşullama: isim–kelime eşleştirmeleri",
        "Round interrupted: during the pairings the page was hidden, another window came to the front or the view changed. This round is not evaluated and is not part of the class results.": "Görev yarıda kesildi: Eşleştirmeler sırasında sayfa gizlendi, başka bir pencere öne geçti ya da görünüm değişti. Bu katılım analiz edilmez ve sınıf sonucuna dâhil edilmez.",
        "You skipped the task.": "Görevi atladınız.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "Bu görev bu cihazda daha önce de başlatıldı. Bu katılım ayrı sayılır ve sınıf sonucuna dâhil edilmez.",
        "Your difference: pleasantly − unpleasantly paired names": "Farkınız: hoş − nahoş kelimelerle eşleştirilen isimler",
        "scale points": "ölçek puanı",
        "change after minus before, mean of the two names in each group": "değişim: sonra − önce; her gruptaki iki ismin ortalaması",
        "Names paired with pleasant words": "Hoş kelimelerle eşleştirilen isimler",
        "Names paired with unpleasant words": "Nahoş kelimelerle eşleştirilen isimler",
        "Names paired with neutral words": "Nötr kelimelerle eşleştirilen isimler",
        "mean change": "ortalama değişim",
        // the specification's empty text, verbatim
        "For the before-and-after comparison, ratings of the same names are missing.": "Öncesi ile sonrasını karşılaştırmak için aynı isimlerin değerlendirmeleri eksik.",
        "Your names": "Gördüğünüz isimler",
        "Name": "İsim",
        "Paired with": "Eşleştirildiği kelimeler",
        "Before": "Önce",
        "After": "Sonra",
        "Change": "Değişim",
        "pleasant words": "hoş kelimeler",
        "unpleasant words": "nahoş kelimeler",
        "neutral words": "nötr kelimeler",
        "Ratings from −3 (very unpleasant) to +3 (very pleasant); — no valid rating.": "Değerlendirmeler −3 (çok nahoş) ile +3 (çok hoş) arasındadır; — işareti: geçerli değerlendirme yok.",
        // a run without a pairing for every name: the ratings before, no word groups
        "Your ratings of the names": "İsim değerlendirmeleriniz",
        "The pairings did not run for every name, so the names are shown without word groups.": "Eşleştirmeler her isim için gösterilmedi; bu yüzden isimler burada kelime grupları olmadan yer alıyor.",
        "Rating": "Değerlendirme",
        "Your word ratings": "Kelime değerlendirmeleriniz",
        "Pleasant words": "Hoş kelimeler",
        "Unpleasant words": "Nahoş kelimeler",
        "Neutral words": "Nötr kelimeler",
        "The mean of the four words of a group, with at least three of them rated.": "Bir gruptaki dört kelimenin ortalaması (en az üçü değerlendirildiyse).",
        "Which words appeared most often with each name?": "Her isimle en sık hangi kelimeler göründü?",
        "Your answer": "Yanıtınız",
        "pleasant": "hoş",
        "unpleasant": "nahoş",
        "neutral": "nötr",
        "don't know": "bilmiyorum",
        "no answer in time": "süre içinde yanıt verilmedi",
        "not counted (interruption)": "sayılmadı (kesinti)",
        "No rating in time: ": "Süre içinde değerlendirilmeyen: ",
        " of 12 names, ": " / 12 isim, ",
        " of 12 words; questions without an answer in time: ": " / 12 kelime; süre içinde yanıtlanmayan soru: ",
        " of 6.": " / 6.",
        "A positive difference means that the names paired with pleasant words gained more in your ratings than the names paired with unpleasant words. With two names per group a single run varies a lot; the class comparison says more. This short task allows no judgement about individual persons.": "Pozitif bir fark, hoş kelimelerle eşleştirilen isimlere verdiğiniz değerlendirme puanlarının, nahoş kelimelerle eşleştirilenlere göre daha çok yükseldiğini gösterir. Her grupta yalnızca iki isim olduğu için tek bir kişinin değeri çok değişkendir; sınıfla karşılaştırma daha çok şey söyler. Bu kısa göreve dayanarak tek tek kişiler hakkında bir yargıya varılamaz."
    })
} satisfies TaskRuntimeCopyEntry
