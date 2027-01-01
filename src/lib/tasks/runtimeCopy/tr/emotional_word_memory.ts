import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        // the neutral title and the specification's instruction, verbatim (lower-case du)
        "Remembering a word list": "Bir kelime listesini hatırlama",
        "You will see single words in a moment. Try to remember them. After a short task in between, type all the words you still remember. The order is up to you.": "Birazdan kelimeler tek tek görünür. Bu kelimeleri aklınızda tutmaya çalışın. Kısa bir ara görevden sonra hâlâ hatırladığınız bütün kelimeleri yazın. Sıra önemli değil.",
        "Please do not take notes.": "Not almayın.",
        "First you practise with two words and 10 seconds of typing.": "Önce iki kelimeyle alıştırma yaparsınız; yazmak için 10 saniyeniz olur.",
        "Keep this page in front while the words and the digits are shown. In a classroom session, the explanation and results appear after the instructor releases them.": "Kelimeler ve rakamlar gösterilirken bu sayfayı ön planda tutun. Sınıf oturumunda açıklama ve sonuçlar, derste gösterildikten sonra burada görünür.",
        "2 practice words, then 36 words, ten digits and 90 seconds of typing": "2 alıştırma kelimesi, ardından 36 kelime, on rakam ve yazmak için 90 saniye"
    }),
    runner: section({
        // the example on the instructions page
        "Remembered word": "Hatırladığınız kelime",
        "Add": "Ekle",
        // the start screen: the specification's sentence before the start (lower-case du)
        "Some words refer to danger or unpleasant feelings. You can skip this task or end it at any time.": "Bazı kelimeler tehlike ya da hoş olmayan duygularla ilgilidir. Bu görevi atlayabilir ya da istediğiniz zaman bitirebilirsiniz.",
        "First a short practice: two words, then 10 seconds to type them.": "Önce kısa bir alıştırma: iki kelime, ardından bunları yazmak için 10 saniye.",
        "Start practice": "Alıştırmayı başlat",
        "Skip task": "Görevi atla",
        // the digits
        "Even or odd?": "Çift mi, tek mi?",
        "even": "çift",
        "odd": "tek",
        // the recall: the specification's hint, verbatim (lower-case du), and the panel's lines
        "Time left: ": "Kalan süre: ",
        "Enter one word at a time and confirm it with Enter or “Add”. You can remove or correct entries until the time is up.": "Kelimeleri tek tek yazın ve her birini Enter tuşuyla ya da “Ekle” düğmesiyle onaylayın. Süre bitene kadar yazdıklarınızı kaldırabilir ya da düzeltebilirsiniz.",
        "Remove": "Kaldır",
        "Your entries": "Yazdığınız kelimeler",
        "Your entries have been recorded.": "Yazdığınız kelimeler kaydedildi.",
        "Added: ": "Eklendi: ",
        "Please enter one word per entry.": "Her seferinde tek bir kelime yazın.",
        "At most 40 characters per entry.": "Bir kelime en fazla 40 karakter olabilir.",
        "This word is already in your list.": "Bu kelime listenizde zaten var.",
        "Input limit reached: 40 entries.": "Sınıra ulaşıldı: 40 kelime.",
        "Finish recall": "Hatırlamayı bitir",
        "Finish the recall now? You cannot enter more words afterwards.": "Hatırlama bölümü şimdi bitirilsin mi? Bitirirseniz artık kelime yazamazsınız.",
        "Keep typing": "Yazmaya devam et",
        "Finish": "Bitir",
        "Your recall took": "Hatırlama süreniz:",
        " seconds": " saniye",
        " second": " saniye",
        "Time is up.": "Süre doldu.",
        // the screens between
        "The practice was paused. The two practice words are shown again. Continue when you are ready.": "Alıştırma duraklatıldı. İki alıştırma kelimesi yeniden gösterilir. Hazır olduğunuzda devam edin.",
        "Continue": "Devam et",
        "The practice is over. The word list follows now.": "Alıştırma bitti. Şimdi kelime listesi geliyor.",
        "Then ten digits appear, 3 seconds each. Decide for each digit whether it is even or odd. Then you have 90 seconds to type the words.": "Ardından on rakam görünür, her biri 3 saniye kalır. Her rakamın çift mi, tek mi olduğuna karar verin. Sonra kelimeleri yazmak için 90 saniyeniz var.",
        "Even: left button or F. Odd: right button or J.": "Çift: soldaki düğme ya da F. Tek: sağdaki düğme ya da J.",
        "Even: left button. Odd: right button.": "Çift: soldaki düğme. Tek: sağdaki düğme.",
        "Keep this page in front while the words and the digits are shown.": "Kelimeler ve rakamlar gösterilirken bu sayfayı ön planda tutun.",
        "Start the word list": "Kelime listesini başlat",
        // the specification's sentence for a missing study phase, verbatim; the digits drafted alike
        "The word list was interrupted; this recall is not part of the class comparison.": "Kelime listesi yarıda kesildi, bu yüzden hatırladığınız kelimeler sınıfla karşılaştırmaya dâhil edilmiyor.",
        "The digit task was interrupted; this recall is not part of the class comparison.": "Rakam görevi yarıda kesildi, bu yüzden hatırladığınız kelimeler sınıfla karşılaştırmaya dâhil edilmiyor.",
        "The list is not shown again. The digits and the recall follow; you will see your own result.": "Liste yeniden gösterilmez. Sırada rakamlar ve hatırlama bölümü var; sonunda kendi sonucunuzu görürsünüz.",
        "The remaining digits and the recall follow; you will see your own result.": "Sırada kalan rakamlar ve hatırlama bölümü var; sonunda kendi sonucunuzu görürsünüz.",
        "The recall follows; you will see your own result.": "Sırada hatırlama bölümü var; sonunda kendi sonucunuzu görürsünüz.",
        // "End task" (the platform's EndTaskControl)
        "End task": "Görevi bitir",
        "End the task now? Your answers so far are then not evaluated.": "Görev şimdi bitirilsin mi? Bitirirseniz şimdiye kadarki yanıtlarınız analiz edilmez.",
        "Continue the task": "Göreve devam et",
        "End the task": "Bitir",
        "The task ends after the current word or digit.": "Görev, şu anki kelime ya da rakamdan sonra biter."
    }),
    summary: section({
        // the specification's group headings (held until the resolution)
        "Negative / threat": "Olumsuz / tehdit",
        "Neutral / tools": "Nötr / aletler",
        "Neutral / mixed": "Nötr / karışık",
        "(recalled)": "(hatırlandı)",
        "Emotional word memory and semantic relatedness": "Duygusal kelime belleği ve anlamsal ilişkililik",
        "You skipped the task.": "Görevi atladınız.",
        "You ended the task early. No result was computed.": "Görevi erken bitirdiniz. Sonuç hesaplanmadı.",
        "The word list was interrupted; this recall is not part of the class comparison.": "Kelime listesi yarıda kesildi, bu yüzden hatırladığınız kelimeler sınıfla karşılaştırmaya dâhil edilmiyor.",
        "The digit task was interrupted; this recall is not part of the class comparison.": "Rakam görevi yarıda kesildi, bu yüzden hatırladığınız kelimeler sınıfla karşılaştırmaya dâhil edilmiyor.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "Bu görev bu cihazda daha önce de başlatıldı. Bu katılım ayrı sayılır ve sınıf sonucuna dâhil edilmez.",
        "Your difference, negative minus tool words: ": "Farkınız (olumsuz kelimeler − alet kelimeleri): ",
        " points.": " yüzde puan.",
        "Descriptive comparisons: negative minus mixed words": "Betimsel karşılaştırmalar. Olumsuz − karışık kelimeler:",
        " points, tool minus mixed words": " yüzde puan, alet kelimeleri − karışık kelimeler:",
        "With twelve words per group, each value moves in steps of about 8 points.": "Her grupta on iki kelime olduğu için her değer yaklaşık 8 puanlık adımlarla değişir.",
        " of 12": " / 12",
        "Your recall took": "Hatırlama süreniz:",
        " seconds": " saniye",
        " second": " saniye",
        " (finished early)": " (erken bitirildi)",
        "Other entries (counted, not kept):": "Diğer yazılanlar (sayıldı, saklanmadı):",
        "; repeated entries of a word:": "; aynı kelimenin yeniden yazılması:",
        "You did not enter any words. Your recall counts as 0 %.": "Hiç kelime yazmadınız. Hatırlama oranınız %0 sayılır.",
        "The three word groups": "Üç kelime grubu",
        // the specification's resolution, verbatim
        "A difference can be linked to emotional content, relatedness, familiarity or properties of individual words. The tool group offers a thematically related neutral comparison. The words of this teaching version have not yet been normed for this.": "Fark, duygusal içerikle, kelimelerin birbiriyle ilişkisiyle, ne kadar tanıdık olduklarıyla ya da tek tek kelimelerin özellikleriyle bağlantılı olabilir. Alet grubu, aynı konuya ait nötr kelimelerle karşılaştırma yapmayı sağlar. Dersler için hazırlanan bu sürümdeki kelimelerin norm çalışması henüz yapılmadı.",
        "Ticked and bold: the words you recalled.": "İşaretli ve kalın yazılanlar: hatırladığınız kelimeler.",
        "This task is a short version of its own with immediate recall. Long-term memory, emotional consolidation and individual psychological traits cannot be judged from it.": "Bu görev, öğrenmenin hemen ardından hatırlamaya dayanan ayrı bir kısa sürümdür. Buradan uzun süreli bellek, duygusal pekişme (konsolidasyon) ya da kişinin psikolojik özellikleri hakkında yargıya varılamaz.",
        // the projector's panel (rendered with this section)
        "German word list": "Almanca kelime listesi",
        "English word list": "İngilizce kelime listesi"
    })
} satisfies TaskRuntimeCopyEntry
