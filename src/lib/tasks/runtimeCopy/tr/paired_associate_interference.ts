import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German texts (lower-case du), keyed by the exact
// English strings of paired_associate_interference.tsx; the words of the
// pairs are stimuli and never keys here (tests/pairedAssociateInterference.test.ts
// checks both pools and every pair string).
export default {
    instructions: section({
        // the neutral title and the specification's intro, verbatim (lower-case du)
        "Remembering word pairs": "Kelime çiftlerini hatırlama",
        "In a moment you will see pairs of words, one pair at a time, for four seconds each. For each first word, remember the second word. There are two lists, one after the other. Afterwards you see the first word of a pair and type the second word: first for the first list, then for the second. If you are unsure, you may guess. Please do not take notes.": "Birazdan kelime çiftleri görünür: Çiftler tek tek gelir, her biri dört saniye ekranda kalır. Her ilk kelimeyle birlikte ikinci kelimeyi aklınızda tutun. Art arda iki liste var. Sonra bir çiftin ilk kelimesi görünür, siz ikinci kelimeyi yazarsınız: önce birinci liste, ardından ikinci liste için. Emin değilseniz tahmin edebilirsiniz. Not almayın.",
        "First you practise with two word pairs.": "Önce iki kelime çiftiyle alıştırma yaparsınız.",
        "Keep this page in front while the word pairs are shown.": "Kelime çiftleri gösterilirken bu sayfa ön planda kalsın.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "Sınıf oturumunda açıklama ve sonuçlar, derste gösterildikten sonra burada görünür.",
        "2 practice pairs, then two lists of 15 word pairs and 20 questions": "2 alıştırma çifti, ardından her birinde 15 kelime çifti olan iki liste ve 20 soru"
    }),
    runner: section({
        // the start screen: the specification's intro and its lines (lower-case du)
        "In a moment you will see pairs of words, one pair at a time, for four seconds each. For each first word, remember the second word. There are two lists, one after the other. Afterwards you see the first word of a pair and type the second word: first for the first list, then for the second. If you are unsure, you may guess. Please do not take notes.": "Birazdan kelime çiftleri görünür: Çiftler tek tek gelir, her biri dört saniye ekranda kalır. Her ilk kelimeyle birlikte ikinci kelimeyi aklınızda tutun. Art arda iki liste var. Sonra bir çiftin ilk kelimesi görünür, siz ikinci kelimeyi yazarsınız: önce birinci liste, ardından ikinci liste için. Emin değilseniz tahmin edebilirsiniz. Not almayın.",
        "First you practise with two word pairs.": "Önce iki kelime çiftiyle alıştırma yaparsınız.",
        "Keep this page in front while the word pairs are shown.": "Kelime çiftleri gösterilirken bu sayfa ön planda kalsın.",
        "Please hold the phone upright: in landscape the on-screen keyboard covers the words.": "Telefonu dikey tutun: Yatay konumda ekran klavyesi kelimeleri kapatır.",
        "Start practice": "Alıştırmayı başlat",
        "Skip task": "Görevi atla",
        // the progress lines
        "Practice · Pair ": "Alıştırma · Çift ",
        " of 2": " / 2",
        "List 1 · Pair ": "Liste 1 · Çift ",
        "List 2 · Pair ": "Liste 2 · Çift ",
        " of 15": " / 15",
        "Practice · Question ": "Alıştırma · Soru ",
        "First list · Question ": "Birinci liste · Soru ",
        "Second list · Question ": "İkinci liste · Soru ",
        " of 10": " / 10",
        // the practice
        "Now two practice questions. You see the first word of a pair. Type the second word and confirm with Enter or “Next”.": "Şimdi iki alıştırma sorusu var. Bir çiftin ilk kelimesi görünür. İkinci kelimeyi yazıp Enter tuşuyla ya da “İleri” düğmesiyle onaylayın.",
        "Start practice questions": "Alıştırma sorularını başlat",
        "Second word": "İkinci kelime",
        "Correct.": "Doğru.",
        "The word was: ": "Aranan kelime: ",
        "The practice is over. The first list with 15 word pairs starts in a moment.": "Alıştırma bitti. Birazdan 15 kelime çiftinden oluşan birinci liste başlıyor.",
        "Start the first list": "Birinci listeyi başlat",
        "The practice was paused. Continue when you are ready.": "Alıştırma duraklatıldı. Hazır olduğunuzda devam edin.",
        "Continue": "Devam et",
        // the break and the lists
        "The first list is over. The second list with 15 word pairs starts in a moment. Remember these pairs too; later we will ask about both lists.": "Birinci liste bitti. Birazdan 15 kelime çiftinden oluşan ikinci liste başlıyor. Bu çiftleri de aklınızda tutun; daha sonra iki liste de sorulacak.",
        "Start the second list": "İkinci listeyi başlat",
        "The list was interrupted because the page was not in front. You can continue; your answers will then appear only in your own result, not in the class comparison.": "Sayfa ön planda olmadığı için liste yarıda kesildi. Devam edebilirsiniz; bu durumda yanıtlarınız yalnızca kendi sonucunuzda görünür, sınıfla karşılaştırmada yer almaz.",
        // the questions
        "Now we ask about the first list. You see the first word of a pair. Type the second word that went with it in the first list and confirm with Enter or “Next”. If it does not come to mind, choose “Don’t know”. You have twelve seconds for each question.": "Şimdi sorular birinci listeyle ilgili. Bir çiftin ilk kelimesi görünür. Birinci listede onunla birlikte gösterilen ikinci kelimeyi yazıp Enter tuşuyla ya da “İleri” düğmesiyle onaylayın. Aklınıza gelmiyorsa “Bilmiyorum” düğmesine basın. Her soru için on iki saniyeniz var.",
        "Questions about the first list": "Birinci listeyle ilgili sorular",
        "Word from the first list": "Birinci listedeki kelime",
        "Now we ask about the second list. Each time, type the second word that went with it in the second list.": "Şimdi sorular ikinci listeyle ilgili. Her soruda, ikinci listede onunla birlikte gösterilen ikinci kelimeyi yazın.",
        "Questions about the second list": "İkinci listeyle ilgili sorular",
        "Word from the second list": "İkinci listedeki kelime",
        "Next": "İleri",
        "Don’t know": "Bilmiyorum",
        "Type a word or choose “Don’t know”.": "Bir kelime yazın ya da “Bilmiyorum” düğmesine basın.",
        "Only one word, please.": "Yalnızca bir kelime yazın.",
        "At most 40 characters.": "En fazla 40 karakter.",
        "Time is up": "Süre doldu",
        "This question was interrupted and is not scored.": "Bu soru yarıda kesildi ve sonuca dâhil edilmez.",
        // the final question and the closing line
        "One last question: did the second list contain words that had already been in the first list?": "Son bir soru: İkinci listede, birinci listede de geçen kelimeler var mıydı?",
        "Yes": "Evet",
        "No": "Hayır",
        "Not sure": "Emin değilim",
        "Save answer": "Yanıtı kaydet",
        "Continue without answering": "Yanıt vermeden devam et",
        "Done. Thank you!": "Bitti. Teşekkürler!",
        // "End task" (the platform's EndTaskControl)
        "End task": "Görevi bitir",
        "End the task now? Your answers will then not be analysed.": "Görev şimdi bitirilsin mi? Bitirirseniz yanıtlarınız analiz edilmez.",
        "Keep going": "Devam et",
        "End": "Bitir",
        "The task will pause after this word pair.": "Görev bu kelime çiftinden sonra duraklatılacak.",
        "The task will pause after this question.": "Görev bu sorudan sonra duraklatılacak."
    }),
    summary: section({
        // the own result (the specification's labels and explanation, lower-case du)
        "Your result": "Sonucunuz",
        "You skipped the task.": "Görevi atladınız.",
        "You ended the task early. Your answers were not analysed.": "Görevi erken bitirdiniz. Yanıtlarınız analiz edilmedi.",
        "A study list was interrupted; your answers are not part of the class comparison.": "Öğrenme listelerinden biri yarıda kesildi; yanıtlarınız sınıfla karşılaştırmaya dâhil edilmez.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "Bu görev bu cihazda daha önce de başlatıldı. Bu katılım ayrı sayılır ve sınıf sonucuna dâhil edilmez.",
        "First list asked": "Sorulan: birinci liste",
        "Second list asked": "Sorulan: ikinci liste",
        "Cue word only in the first list": "İpucu kelimesi yalnızca birinci listede",
        "Cue word also in the second list": "İpucu kelimesi ikinci listede de var",
        "Cue word only in the second list": "İpucu kelimesi yalnızca ikinci listede",
        "Cue word also in the first list": "İpucu kelimesi birinci listede de var",
        " of ": " / ",
        "Retroactive interference": "Geriye dönük bozucu etki",
        "Proactive interference": "İleriye dönük bozucu etki",
        "Answers from the other list": "Diğer listeden verilen yanıtlar",
        "points": "yüzde puan",
        "not available": "hesaplanamıyor",
        "This is how the task was built: ten cue words appeared in both lists, each time with a different second word – for you, for example, first “": "Görev şöyle hazırlandı: On ipucu kelimesi iki listede de vardı, ama her listede başka bir ikinci kelimeyle eşleştirildi. Size gösterilenlerden bir örnek: önce “",
        "”, then “": "”, sonra “",
        "”. Ten more cue words stood in only one of the two lists. When the second list disturbs remembering the first, this is called retroactive interference; when the first list disturbs remembering the second, proactive interference. A positive value means that you remembered fewer words for cue words from both lists. With five pairs per condition, every single answer moves your value by 20 points or more, so your value says nothing about your memory. Few correct answers are normal after seeing 30 pairs once.": "”. On ipucu kelimesi daha vardı; bunlar listelerin yalnızca birinde yer aldı. İkinci liste birinciyi hatırlamayı zorlaştırırsa buna geriye dönük bozucu etki, birinci liste ikinciyi hatırlamayı zorlaştırırsa ileriye dönük bozucu etki denir. Pozitif bir değer, iki listede de bulunan ipucu kelimelerinde daha az kelime hatırladığınızı gösterir. Koşul başına beş çift olduğu için tek bir yanıt değerinizi 20 yüzde puan ya da daha fazla değiştirir; bu yüzden değeriniz belleğiniz hakkında bir şey söylemez. 30 çifti yalnızca bir kez gördükten sonra az sayıda doğru yanıt vermek normaldir.",
        // the projector's panel "Show the design" (rendered with this section)
        "Cue word": "İpucu kelimesi",
        "First list": "Birinci liste",
        "Second list": "İkinci liste",
        "Asked about": "Sorulan",
        "only in the first list": "yalnızca birinci listede",
        "in both lists": "iki listede de",
        "only in the second list": "yalnızca ikinci listede",
        "cue – word": "ipucu – kelime",
        "cue – word 1": "ipucu – kelime 1",
        "cue – word 2": "ipucu – kelime 2",
        "first list": "birinci liste",
        "second list": "ikinci liste",
        "Example of a cue word in both lists: “": "İki listede de bulunan bir ipucu kelimesi örneği: birinci listede “",
        "” in the first list, “": "”, ikinci listede “",
        "” in the second.": "”.",
        "Five cue words in each row; every cue word was asked once. Retroactive interference: rows 1 minus 2. Proactive interference: rows 3 minus 4.": "Her satırda beş ipucu kelimesi var; her ipucu kelimesi bir kez soruldu. Geriye dönük bozucu etki: 1. satır eksi 2. satır. İleriye dönük bozucu etki: 3. satır eksi 4. satır."
    })
} satisfies TaskRuntimeCopyEntry
