import { section, type TaskRuntimeCopyEntry } from "../types"

// valence_contingency (v0.18.4): the specification's German sentences
// (the title, the introduction, the answer areas "Angenehm" /
// "Unangenehm", the feedback "Falsche Kategorie" / "Keine Antwort", the
// buttons "12 Übungsdurchgänge starten", "Hauptaufgabe starten",
// "Weiter", "Fortsetzen", "Aufgabe überspringen", "k von 12 richtig und
// rechtzeitig", the question with "angenehm" / "unangenehm" / "weiß ich
// nicht", the main value's wording, the empty text and "Fehlende oder
// falsche Antworten belegen keine Unbewusstheit."), lower-case du; the
// other screen texts are drafted for review. The letter strings and the
// words are material: no entry ever names them.
export default {
    instructions: section({
        "Assigning words quickly": "Kelimeleri hızlı sınıflandırma",
        // the specification's introduction, verbatim
        "Decide as quickly and accurately as possible whether the lower word names something pleasant or unpleasant. Before it, a meaningless string of letters appears each time. Respond to the lower word. The keys for this are shown at the bottom of the screen.": "Alttaki kelimenin hoş bir şeyi mi, yoksa nahoş bir şeyi mi anlattığına olabildiğince hızlı ve doğru karar verin. Her kelimeden önce anlamsız bir harf dizisi görünür. Alttaki kelimeye göre yanıt verin. Bunun için kullanılan tuşlar ekranın altında gösterilir.",
        "You can also tap the two areas at the bottom. Keep this page in front while the words are shown. You can skip the task at any time.": "Tuşlar yerine alttaki iki alandan birine de dokunabilirsiniz. Kelimeler gösterilirken bu sayfayı ön planda tutun. Görevi istediğiniz zaman atlayabilirsiniz.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "Sınıf oturumunda açıklama ve sonuçlar, derste gösterildikten sonra burada görünür.",
        "12 practice trials, then 3 blocks of 48 trials and 4 short questions": "12 alıştırma denemesi, ardından 48 denemelik 3 blok ve 4 kısa soru"
    }),
    runner: section({
        // the answer areas, the word table and the example
        "Pleasant": "Hoş",
        "Unpleasant": "Nahoş",
        "pleasant": "hoş",
        "unpleasant": "nahoş",
        "left": "sol",
        "right": "sağ",
        "F or the left area: pleasant. J or the right area: unpleasant.": "F tuşu ya da soldaki alan: hoş. J tuşu ya da sağdaki alan: nahoş.",
        "F or the left area: unpleasant. J or the right area: pleasant.": "F tuşu ya da soldaki alan: nahoş. J tuşu ya da sağdaki alan: hoş.",
        "Left area: pleasant. Right area: unpleasant.": "Soldaki alan: hoş. Sağdaki alan: nahoş.",
        "Left area: unpleasant. Right area: pleasant.": "Soldaki alan: nahoş. Sağdaki alan: hoş.",
        // the start screen
        "These six words appear. Sort each one into its category:": "Görevde bu altı kelime görünür. Her birini kendi kategorisine ayırın:",
        "First 12 practice trials with the sign XXXX, then 3 blocks of 48 trials and 4 short questions.": "Önce XXXX işaretiyle 12 alıştırma denemesi, ardından 48 denemelik 3 blok ve 4 kısa soru gelir.",
        "Start 12 practice trials": "12 alıştırma denemesini başlat",
        // the progress line ("Block 2 von 3 · Durchgang 17 von 48")
        "Practice": "Alıştırma",
        "Trial ": "Deneme ",
        " of 12": " / 12",
        "Block ": "Blok ",
        " of 3": " / 3",
        " of 48": " / 48",
        // the specification's feedback
        "Wrong category": "Yanlış kategori",
        "No answer": "Yanıt yok",
        // the practice screen ("k von 12 richtig und rechtzeitig")
        "The practice is over.": "Alıştırma bitti.",
        " of 12 correct and in time": " / 12 yanıt doğru ve süre içinde",
        "For these words the answer did not fit or came too late:": "Bu kelimelerde yanıt uymadı ya da çok geç geldi:",
        "Some answers came in under 200 ms, too fast to count. Answer once you have read the lower word.": "Bazı yanıtlar 200 ms dolmadan geldi; sayılmayacak kadar hızlıydı. Alttaki kelimeyi okuduktan sonra yanıt verin.",
        "Some trials were technically disturbed (page in the background, another window in front, a changed window or irregular display timing); they do not count here.": "Bazı denemelerde teknik aksaklık oldu (sayfa arka planda kaldı, önüne başka bir pencere geldi, pencere boyutu veya yakınlaştırma değişti ya da gösterim süresi düzensizdi); bu denemeler burada sayılmaz.",
        "If the words or the task are difficult for you, you can skip the task with “Skip task”. That is fine.": "Kelimeler ya da görev size zor geliyorsa “Görevi atla” düğmesiyle görevi atlayabilirsiniz. Bunda bir sakınca yok.",
        "The words and their categories:": "Kelimeler ve kategorileri:",
        "In the main part a letter string appears above instead of XXXX. Keep responding to the lower word. 3 blocks of 48 trials with a pause between the blocks.": "Asıl bölümde üstte XXXX yerine bir harf dizisi görünür. Yine alttaki kelimeye göre yanıt verin. 48 denemelik 3 blok var; bloklar arasında ara verilir.",
        "Start main task": "Asıl görevi başlat",
        // the pause between blocks
        "Pause. When you are ready, continue with “Continue”.": "Ara. Hazır olduğunuzda “Devam et” düğmesine basın.",
        "Next: block ": "Sıradaki: blok ",
        " of 3.": " / 3.",
        "Continue": "Devam et",
        // the four questions
        "Finally, four short questions about the letter strings follow, each for at most 6 seconds.": "Son olarak harf dizileriyle ilgili dört kısa soru gelir; her biri için en çok 6 saniyeniz var.",
        "Question ": "Soru ",
        " of 4": " / 4",
        "Which kind of word followed more often?": "Ardından hangi tür kelime daha sık geldi?",
        "don't know": "bilmiyorum",
        "Keys 1 to 3, or the arrow keys and Enter.": "1–3 tuşları ya da yön tuşları ve Enter tuşu.",
        // the pause after a disturbance
        "The task paused: the page was in the background, another window was in front, or the window size or zoom changed during a trial. This trial is not counted. With “Resume”, the next trial follows.": "Görev duraklatıldı: Sayfa arka planda kaldı, önüne başka bir pencere geldi ya da bir deneme sırasında pencere boyutu veya yakınlaştırma değişti. Bu deneme sayılmaz. “Sürdür” düğmesine bastığınızda sonraki deneme gelir.",
        "The task paused because the page was in the background or another window was in front. Your last answer was saved. With “Resume”, the next trial follows.": "Sayfa arka planda kaldığı ya da önüne başka bir pencere geldiği için görev duraklatıldı. Son yanıtınız kaydedildi. “Sürdür” düğmesine bastığınızda sonraki deneme gelir.",
        "The task paused because the page was in the background or another window was in front. With “Resume”, the next trial follows.": "Sayfa arka planda kaldığı ya da önüne başka bir pencere geldiği için görev duraklatıldı. “Sürdür” düğmesine bastığınızda sonraki deneme gelir.",
        "The task paused because the page was in the background or another window was in front. With “Resume”, the next question follows.": "Sayfa arka planda kaldığı ya da önüne başka bir pencere geldiği için görev duraklatıldı. “Sürdür” düğmesine bastığınızda sonraki soru gelir.",
        "The task paused because the page was in the background or another window was in front. With “Resume”, the question is shown again.": "Sayfa arka planda kaldığı ya da önüne başka bir pencere geldiği için görev duraklatıldı. “Sürdür” düğmesine bastığınızda soru yeniden gösterilir.",
        "Resume": "Sürdür",
        "Done. Thank you.": "Bitti. Teşekkürler.",
        // "Skip task" and its question
        "Skip task": "Görevi atla",
        "Skip the task? Your run is then not part of the class results.": "Görev atlansın mı? Atlarsanız katılımınız sınıf sonucuna dâhil edilmez.",
        "Back to the task": "Göreve dön",
        "The question follows after this trial.": "Onay sorusu bu denemeden sonra gelir.",
        "You can confirm skipping after this question.": "Görevi atlamayı bu sorudan sonra onaylayabilirsiniz."
    }),
    summary: section({
        "Valence contingency learning: predictable word categories": "Değerlik olumsallığını öğrenme: öngörülebilir kelime kategorileri",
        "You skipped the task. This run gives no values and is not part of the class results.": "Görevi atladınız. Bu katılım için değer hesaplanmaz ve katılım sınıf sonucuna dâhil edilmez.",
        "This run follows an earlier start on this device. It is counted apart and is not part of the class results.": "Bu görev bu cihazda daha önce de başlatıldı. Bu katılım ayrı sayılır ve sınıf sonucuna dâhil edilmez.",
        "More than 7 trials were technically disturbed (page in the background, another window in front, a changed window or irregular display timing). This run is therefore not part of the class comparison.": "7 denemeden fazlasında teknik aksaklık oldu (sayfa arka planda kaldı, önüne başka bir pencere geldi, pencere boyutu veya yakınlaştırma değişti ya da gösterim süresi düzensizdi). Bu nedenle bu katılım sınıf karşılaştırmasına dâhil edilmez.",
        // the specification's main value
        "Additional time for rare combinations: ": "Seyrek kombinasyonlarda ek süre: ",
        "Per letter string, the median of your correct answers in rare combinations minus that in frequent combinations (blocks 2 and 3), then the mean of the four differences. A minus sign means faster in rare combinations.": "Her harf dizisi için seyrek kombinasyonlardaki doğru yanıtlarınızın medyanından sık kombinasyonlardakilerin medyanı çıkarılır (2. ve 3. bloklar), ardından dört farkın ortalaması alınır. Eksi işareti, seyrek kombinasyonlarda daha hızlı olduğunuzu gösterir.",
        // the specification's empty text
        "For a complete RT comparison, there are not enough correct answers for all four letter strings.": "Tam bir TS karşılaştırması için dört harf dizisinin hepsinde yeterli sayıda doğru yanıt yok.",
        "Frequent combination": "Sık kombinasyon",
        "Rare combination": "Seyrek kombinasyon",
        "mean of four medians": "dört medyanın ortalaması",
        "Errors, frequent": "Hata, sık",
        "Errors, rare": "Hata, seyrek",
        "blocks 2 and 3": "blok 2 ve 3",
        "No answer in time": "Süre içinde yanıt verilmedi",
        "blocks 2 and 3, of 96": "blok 2 ve 3 (96 denemede)",
        "Under 200 ms": "200 ms altı",
        "logged, not scored": "kaydedildi, sonuca dâhil edilmedi",
        "Rare − frequent, category named": "Seyrek − sık, kategori bilindi",
        "Rare − frequent, category not named": "Seyrek − sık, kategori bilinmedi",
        " of 4 letter strings": " / 4 harf dizisi",
        "Block 1 (lead-in, not in the main value): ": "Blok 1 (öğrenmenin başlangıcı, ana değere dâhil değil): ",
        "Block 2: ": "Blok 2: ",
        "Block 3: ": "Blok 3: ",
        "frequent ": "sık ",
        " · rare ": " · seyrek ",
        "Your four letter strings": "Dört harf diziniz",
        "Letter string": "Harf dizisi",
        "Mostly followed by": "Ardından çoğunlukla gelen",
        "Your answer": "Yanıtınız",
        "Fits?": "Uyuyor mu?",
        "pleasant words": "hoş kelimeler",
        "unpleasant words": "nahoş kelimeler",
        "pleasant": "hoş",
        "unpleasant": "nahoş",
        "don't know": "bilmiyorum",
        "no answer": "yanıt yok",
        "fits": "uyuyor",
        "does not fit": "uymuyor",
        // the specification's sentence
        "Missing or wrong answers do not show that you learned without awareness.": "Eksik ya da yanlış yanıtlar, farkında olmadan öğrendiğinizi göstermez.",
        "These values describe this one run. They are not a diagnosis and say nothing about whether you like a letter string more or less.": "Bu değerler yalnızca bu seferki sonucunuzu gösterir. Bir tanı değildir ve bir harf dizisini daha çok ya da daha az beğenip beğenmediğiniz hakkında bir şey söylemez."
    })
} satisfies TaskRuntimeCopyEntry
