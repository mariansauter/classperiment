import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form; the words,
// categories, stems and practice words are stimuli and never keys here,
// and the task has no substring entry (tests/retrievalInducedForgetting.test.ts
// checks both pools against every section).
export default {
    instructions: section({
        // the neutral title and the specification's intro, verbatim (lower-case du)
        "Categories and examples": "Kategoriler ve örnekler",
        "You will see pairs of a category and an example, such as WEATHER – Hail. Remember the pairs well. Afterwards you will be asked for some of the examples: you see the category and the beginning of the word and type the whole word. After a short task with digits, there are more questions about the pairs. Please do not take notes and keep this page in front.": "Bir kategori ve bir örnekten oluşan çiftler görünür, örneğin HAVA DURUMU – Dolu. Çiftleri iyice aklınızda tutun. Sonra örneklerin bazıları sorulur: Kategoriyi ve kelimenin başını görür, kelimenin tamamını yazarsınız. Rakamlarla kısa bir görevin ardından çiftlerle ilgili yeni sorular gelir. Not almayın ve bu sayfayı ön planda tutun.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "Sınıf oturumunda açıklama ve sonuçlar, derste gösterildikten sonra burada görünür."
    }),
    runner: section({
        // the example on the instructions page and the field's button
        "Next": "İleri",
        // the start screen: the title, the intro and the specification's buttons
        "Categories and examples": "Kategoriler ve örnekler",
        "You will see pairs of a category and an example, such as WEATHER – Hail. Remember the pairs well. Afterwards you will be asked for some of the examples: you see the category and the beginning of the word and type the whole word. After a short task with digits, there are more questions about the pairs. Please do not take notes and keep this page in front.": "Bir kategori ve bir örnekten oluşan çiftler görünür, örneğin HAVA DURUMU – Dolu. Çiftleri iyice aklınızda tutun. Sonra örneklerin bazıları sorulur: Kategoriyi ve kelimenin başını görür, kelimenin tamamını yazarsınız. Rakamlarla kısa bir görevin ardından çiftlerle ilgili yeni sorular gelir. Not almayın ve bu sayfayı ön planda tutun.",
        "Try the procedure": "Akışı dene",
        "Skip task": "Görevi atla",
        // the screens between the phases: the specification's sentences, verbatim
        "The practice was paused. Continue when you are ready.": "Alıştırma duraklatıldı. Hazır olduğunuzda devam edin.",
        "Continue": "Devam et",
        "Now two sample questions. Type the whole word and press Enter or “Next”.": "Şimdi iki örnek soru. Kelimenin tamamını yazın ve Enter tuşuna ya da “İleri” düğmesine basın.",
        "Start the sample questions": "Örnek soruları başlat",
        "You will now see 24 pairs of a category and an example, each for 3 seconds. Remember as many pairs as you can. Please do not take notes.": "Şimdi kategori ve örnekten oluşan 24 çift görünür, her biri 3 saniye kalır. Olabildiğince çok çifti aklınızda tutun. Not almayın.",
        "Start the pairs": "Çiftleri başlat",
        "The page was in the background, so the pairs were interrupted. This run does not count for the class comparison; you can still finish the task.": "Sayfa arka planda kaldığı için çiftlerin gösterimi yarıda kesildi. Bu katılım sınıfla karşılaştırmaya dâhil edilmez; yine de görevi tamamlayabilirsiniz.",
        "Now some questions about the pairs. You see the category and the first two letters of a word from the pairs. Type the whole word and press Enter or “Next”. If nothing comes to mind, just press “Next”. You have up to 7 seconds each.": "Şimdi çiftlerle ilgili bazı sorular. Kategoriyi ve çiftlerdeki bir kelimenin ilk iki harfini görürsünüz. Kelimenin tamamını yazın ve Enter tuşuna ya da “İleri” düğmesine basın. Aklınıza bir şey gelmezse doğrudan “İleri” düğmesine basın. Her soru için en fazla 7 saniyeniz var.",
        "Start the questions": "Soruları başlat",
        "The page was in the background, so the questions were interrupted. This run does not count for the class comparison; you can still finish the task.": "Sayfa arka planda kaldığı için sorular yarıda kesildi. Bu katılım sınıfla karşılaştırmaya dâhil edilmez; yine de görevi tamamlayabilirsiniz.",
        "A short task with digits: decide for each digit whether it is even or odd. Key F or “even”, key J or “odd”. Each digit stays for 3 seconds.": "Rakamlarla kısa bir görev: Her rakamın çift mi, tek mi olduğuna karar verin. Çift için F tuşu ya da “çift” düğmesi, tek için J tuşu ya da “tek” düğmesi. Her rakam 3 saniye kalır.",
        "Start the digits": "Rakamları başlat",
        "Finally: you see a category and the first letter of a word from the pairs. Type the whole word. There is no feedback. You have up to 8 seconds each.": "Son bölüm: Bir kategori ve çiftlerdeki bir kelimenin ilk harfini görürsünüz. Kelimenin tamamını yazın. Geri bildirim verilmez. Her soru için en fazla 8 saniyeniz var.",
        "Start the final questions": "Son soruları başlat",
        "The page was in the background. This question does not count. The next question follows.": "Sayfa arka planda kaldı. Bu soru sayılmaz. Şimdi sonraki soru geliyor.",
        "Done. Your answers are saved.": "Bitti. Yanıtlarınız kaydedildi.",
        // the progress lines: exact entries only (no key of this task occurs in a stimulus)
        "Practice · Pair ": "Alıştırma · Kelime çifti ",
        " of 2": " / 2",
        "Pair ": "Kelime çifti ",
        " of 24": " / 24",
        "Practice · Question ": "Alıştırma · Soru ",
        "Question ": "Soru ",
        " of 18": " / 18",
        "Digit ": "Rakam ",
        " of 10": " / 10",
        // the sample questions' feedback, the field's name and status lines, the practice hint
        "Correct.": "Doğru.",
        "The word was: ": "Doğru kelime: ",
        "word begins with": "kelimenin başı:",
        "Please type one word only.": "Yalnızca bir kelime yazın.",
        "At most 40 characters.": "En fazla 40 karakter.",
        "Nothing comes to mind? Just press “Next”.": "Aklınıza bir şey gelmiyor mu? Doğrudan “İleri” düğmesine basın.",
        // the digits
        "Even or odd?": "Çift mi, tek mi?",
        "even": "çift",
        "odd": "tek",
        // "End task" (the platform's EndTaskControl): the specification's wording
        "End task": "Görevi bitir",
        "End the task now? Your answers so far will then not be analysed.": "Görev şimdi bitirilsin mi? Bitirirseniz şimdiye kadarki yanıtlarınız analiz edilmez.",
        "Continue task": "Göreve devam et",
        "The task stops after the current pair, question or digit.": "Görev, şu anki kelime çifti, soru ya da rakamdan sonra durur."
    }),
    summary: section({
        "You skipped the task.": "Görevi atladınız.",
        "You ended the task early. No result was computed.": "Görevi erken bitirdiniz. Sonuç hesaplanmadı.",
        // the specification's four tiles and two sentences
        "Practised words (Rp+)": "Alıştırma yapılan kelimeler (Rp+)",
        "Comparison words for Rp+ (Nrp+)": "Rp+ için karşılaştırma kelimeleri (Nrp+)",
        "Unpractised words from practised categories (Rp−)": "Alıştırma yapılan kategorilerde alıştırma yapılmayan kelimeler (Rp−)",
        "Comparison words for Rp− (Nrp−)": "Rp− için karşılaştırma kelimeleri (Nrp−)",
        " of ": " / ",
        "Your difference Nrp− minus Rp−: ": "Farkınız (Nrp− eksi Rp−): ",
        "Your practice benefit Rp+ minus Nrp+: ": "Alıştırma kazancınız (Rp+ eksi Nrp+): ",
        "cannot be determined": "belirlenemiyor",
        " points": " yüzde puan",
        "In the first questions you practised words from: ": "İlk sorularda alıştırma yaptığınız kategoriler: ",
        "With six words each, a single word shifts your value by about 17 points. Your own value is therefore very uncertain; only the class mean says something.": "Her birinde altı kelime olduğu için tek bir kelime değerinizi yaklaşık 17 yüzde puan değiştirir. Bu yüzden kendi değeriniz çok belirsizdir; bir sonuç yalnızca sınıf ortalamasından çıkarılabilir.",
        // why the run is not in the comparison (the specification's example for the study)
        "Your run is not in the class comparison because it repeats an earlier start on this device.": "Sonucunuz sınıfla karşılaştırmada yer almıyor, çünkü görev bu cihazda daha önce de başlatıldı.",
        "Your run is not in the class comparison because the first questions were interrupted.": "Sonucunuz sınıfla karşılaştırmada yer almıyor, çünkü ilk sorular yarıda kesildi.",
        "Your run is not in the class comparison because the pairs were interrupted.": "Sonucunuz sınıfla karşılaştırmada yer almıyor, çünkü çiftlerin gösterimi yarıda kesildi.",
        "Your run is not in the class comparison because the first questions have no answer.": "Sonucunuz sınıfla karşılaştırmada yer almıyor, çünkü ilk sorularda hiç yanıt yok.",
        "Your run is not in the class comparison because the final questions have no answer.": "Sonucunuz sınıfla karşılaştırmada yer almıyor, çünkü son sorularda hiç yanıt yok.",
        "Your run is not in the class comparison because too few questions were valid.": "Sonucunuz sınıfla karşılaştırmada yer almıyor, çünkü geçerli soru sayısı çok az.",
        "Your run is not in the class comparison because it used an earlier word list.": "Sonucunuz sınıfla karşılaştırmada yer almıyor, çünkü daha eski bir kelime listesi kullanıldı.",
        // the specification's debriefing: in a session, and on /try
        "Which categories you practised was assigned at random. The server handed out four versions in turn, so across the class every category and every word was practised about equally often. The question was how practising some words affects the other words of the same category.": "Hangi kategorilerle alıştırma yapacağınız rastgele belirlendi. Sunucu dört biçimi sırayla dağıttı; böylece sınıfın genelinde her kategori ve her kelimeyle yaklaşık eşit sıklıkta alıştırma yapıldı. Soru şuydu: Bazı kelimelerle alıştırma yapmak, aynı kategorideki diğer kelimeleri nasıl etkiler?",
        "Which categories you practised was assigned at random. Across many people, every category and every word is practised equally often. The question was how practising some words affects the other words of the same category.": "Hangi kategorilerle alıştırma yapacağınız rastgele belirlendi. Çok sayıda kişide her kategori ve her kelimeyle eşit sıklıkta alıştırma yapılır. Soru şuydu: Bazı kelimelerle alıştırma yapmak, aynı kategorideki diğer kelimeleri nasıl etkiler?",
        // the projector's panel (rendered with this section)
        "German word material": "Almanca kelime materyali",
        "English word material": "İngilizce kelime materyali",
        "Half": "Yarı",
        "Category": "Kategori",
        "Set 1": "Küme 1",
        "Set 2": "Küme 2",
        "The server assigned per person which half and which set were practised (versions A1, A2, B1, B2).": "Hangi yarı ve hangi kümeyle alıştırma yapılacağını sunucu her kişi için ayrı belirledi (biçimler: A1, A2, B1, B2)."
    })
} satisfies TaskRuntimeCopyEntry
