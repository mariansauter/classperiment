import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, the material
// note, "Richtig" / the dot's side, "Keine Antwort erfasst", both empty
// texts) in its du-form; the words of the pairs are stimuli and never
// keys here (tests/emotionalDotProbe.test.ts checks both pools).
export default {
    instructions: section({
        "Two Words and a Dot": "İki kelime ve bir nokta",
        // the specification's instruction, verbatim
        "Look at the mark in the middle. Then two words appear. As soon as the dot appears, indicate as quickly and accurately as possible whether it is on the left or on the right. You do not have to rate the words.": "Ortadaki işarete bakın. Ardından iki kelime görünür. Nokta görünür görünmez solda mı, sağda mı olduğunu olabildiğince hızlı ve doğru belirtin. Kelimeleri değerlendirmeniz gerekmez.",
        "Press F or tap the left area when the dot is on the left, and J or the right area when it is on the right. You have up to 1.5 seconds; the first press counts.": "Nokta soldaysa F tuşuna basın ya da soldaki alana dokunun; sağdaysa J tuşuna basın ya da sağdaki alana dokunun. En fazla 1,5 saniyeniz var; ilk yanıtınız sayılır.",
        "First you practise 8 times with feedback. In a classroom session, the explanation and results appear after the instructor releases them.": "Önce geri bildirimli 8 alıştırma denemesi yaparsınız. Sınıf oturumunda açıklama ve sonuçlar, derste gösterildikten sonra burada görünür.",
        "8 practice trials, then 96 trials in 2 blocks": "8 alıştırma denemesi, ardından 96 deneme (2 blok)",
        // the example on the instructions page
        "Two words": "İki kelime",
        "Then a dot: here on the left": "Sonra bir nokta: burada solda",
        "left": "sol",
        "right": "sağ"
    }),
    runner: section({
        // the example on the instructions page
        "Two words": "İki kelime",
        "Then a dot: here on the left": "Sonra bir nokta: burada solda",
        // the answer areas (the specification's sides)
        "left": "sol",
        "right": "sağ",
        // the start screen: the specification's instruction and material note
        "Look at the mark in the middle. Then two words appear. As soon as the dot appears, indicate as quickly and accurately as possible whether it is on the left or on the right. You do not have to rate the words.": "Ortadaki işarete bakın. Ardından iki kelime görünür. Nokta görünür görünmez solda mı, sağda mı olduğunu olabildiğince hızlı ve doğru belirtin. Kelimeleri değerlendirmeniz gerekmez.",
        "Press F or tap the left area when the dot is on the left, and J or the right area when it is on the right.": "Nokta soldaysa F tuşuna basın ya da soldaki alana dokunun; sağdaysa J tuşuna basın ya da sağdaki alana dokunun.",
        "Some words relate to fear, conflict and pain. You can skip the task.": "Bazı kelimeler korku, çatışma ve acıyla ilgilidir. Görevi atlayabilirsiniz.",
        "Start practice": "Alıştırmayı başlat",
        "Skip task": "Görevi atla",
        // the status line
        "Get ready …": "Hazırlanın…",
        "Practice trial ": "Alıştırma denemesi ",
        " of 8": " / 8",
        "Trial ": "Deneme ",
        " of 96": " / 96",
        // the practice feedback and the timeout note (the specification's words)
        "Correct": "Doğru",
        "The dot was on the left.": "Nokta soldaydı.",
        "The dot was on the right.": "Nokta sağdaydı.",
        "No answer recorded": "Yanıt kaydedilmedi",
        // the screens
        "The practice is over. 96 trials follow in two blocks with a short break after 48, now without feedback.": "Alıştırma bitti. Şimdi iki blok hâlinde 96 deneme geliyor; 48 denemeden sonra kısa bir ara var. Artık geri bildirim verilmez.",
        "Start 96 trials": "96 denemeyi başlat",
        "Short break. Continue when you are ready.": "Kısa ara. Hazır olduğunuzda devam edin.",
        "Continue": "Devam et",
        // the end control at the break and on the pause screens (drafted)
        "End the task here": "Görevi burada bitir",
        "End the task here? Your answers so far are saved, but this round then gives no difference value.": "Görev burada bitirilsin mi? Şimdiye kadarki yanıtlarınız kaydedilir, ama bu turdan bir fark değeri çıkmaz.",
        "Continue the task": "Göreve devam et",
        "End the task": "Bitir",
        // the stage could not be shown whole before a part (drafted)
        "Make sure the grey field with both answer areas is fully visible, then continue.": "Gri alanın ve iki yanıt alanının bütünüyle göründüğünden emin olun, sonra devam edin.",
        // the platform's pause texts
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "Bir deneme sırasında pencere boyutu, yakınlaştırma ya da ekran yönü değiştiği için görev duraklatıldı. Bu deneme sayılmaz. Cihazı sabit tutun ve hazır olduğunuzda devam edin.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "Sayfa arka planda kaldığı için görev duraklatıldı. Bu deneme sayılmaz. Hazır olduğunuzda devam edin.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "Pencere boyutu, yakınlaştırma ya da ekran yönü değiştiği için görev duraklatıldı. Cihazı sabit tutun ve hazır olduğunuzda devam edin.",
        "The task paused because the page was in the background. Continue when you are ready.": "Sayfa arka planda kaldığı için görev duraklatıldı. Hazır olduğunuzda devam edin.",
        "Done. Thank you.": "Bitti. Teşekkürler."
    }),
    summary: section({
        "Emotional dot probe: a methods demonstration": "Duygusal nokta izleme (dot probe): bir yöntem gösterimi",
        "You skipped the task.": "Görevi atladınız.",
        "Your participation is counted.": "Katılımınız sayılır.",
        "You ended the task early. This round gives no difference value.": "Görevi erken bitirdiniz. Bu turdan bir fark değeri çıkmaz.",
        "Your difference in this round:": "Bu turdaki farkınız:",
        "(dot at the neutral word minus dot at the emotional word). It describes this single round only and says nothing about personal anxiety.": "(nokta nötr kelimedeyken − nokta duygusal kelimedeyken). Bu değer yalnızca bu turu betimler ve kişisel kaygı düzeyi hakkında bir şey söylemez.",
        // the specification's empty texts, verbatim
        "For the comparison, at least 16 valid correct answers are missing in one of the four combinations.": "Karşılaştırma yapılamıyor: Dört kombinasyonun en az birinde 16 geçerli ve doğru yanıta ulaşılmadı.",
        "For both block values, at least 8 valid correct answers per combination and block are needed.": "İki blok değeri için her kombinasyonda ve her blokta en az 8 geçerli ve doğru yanıt gerekir.",
        // congruent and incongruent, explained only after the run
        "One word of each pair was emotional (negative), the other neutral. Congruent: the dot appeared where the emotional word had been. Incongruent: it appeared where the neutral word had been. Both kinds were equally frequent. A positive difference means that dots at the emotional word were answered faster in this round; zero and negative values are just as valid.": "Her çiftte bir kelime duygusal (olumsuz), diğeri nötrdü. Uyumlu: Nokta, duygusal kelimenin durduğu yerde göründü. Uyumsuz: Nokta, nötr kelimenin durduğu yerde göründü. İki tür de eşit sıklıktaydı. Pozitif bir fark, bu turda duygusal kelimenin yerindeki noktalara daha hızlı yanıt verdiğiniz anlamına gelir; sıfır ve negatif değerler de aynı ölçüde geçerlidir.",
        "Difference": "Fark",
        "incongruent minus congruent": "uyumsuz − uyumlu",
        "Block 1": "Blok 1",
        "Block 2": "Blok 2",
        "Block 1 (ms)": "Blok 1 (ms)",
        "Block 2 (ms)": "Blok 2 (ms)",
        "difference in block 1": "1. bloktaki fark",
        "difference in block 2": "2. bloktaki fark",
        "Correct answers": "Doğru yanıtlar",
        "of": "/",
        "Your median response time per combination (correct answers of 150 to 1500 ms), with the valid answers out of the trials shown and the medians of both blocks. Congruent is the mean of the first two rows, incongruent the mean of the last two.": "Her kombinasyondaki medyan tepki süreniz (150–1.500 ms arasındaki doğru yanıtlar), gösterilen denemeler içindeki geçerli yanıtlarınız ve iki bloğun medyanları. Uyumlu değer ilk iki satırın, uyumsuz değer son iki satırın ortalamasıdır.",
        "Combination": "Kombinasyon",
        "Median": "Medyan",
        "Valid": "Geçerli",
        "Emotional left, dot left": "Duygusal solda, nokta solda",
        "Emotional right, dot right": "Duygusal sağda, nokta sağda",
        "Emotional left, dot right": "Duygusal solda, nokta sağda",
        "Emotional right, dot left": "Duygusal sağda, nokta solda",
        "congruent": "uyumlu",
        "incongruent": "uyumsuz",
        "Correct answers when the dot was at the emotional word:": "Doğru yanıtlar, nokta duygusal kelimenin yerindeyken:",
        ", at the neutral word:": ", nötr kelimenin yerindeyken:",
        ". Errors:": ". Hata:",
        ", no answer within 1.5 seconds:": ", süre içinde (1,5 saniye) yanıt yok:",
        ", too early (under 150 ms):": ", çok erken (150 ms altı):",
        ", technically disturbed:": ", teknik nedenle dışlanan:"
    })
} satisfies TaskRuntimeCopyEntry
