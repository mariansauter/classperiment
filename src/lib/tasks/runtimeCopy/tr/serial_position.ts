import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Remembering Words": "Kelimeleri hatırlama",
        "You will see words one at a time. Remember as many as you can. You then have ": "Kelimeler tek tek görünür. Olabildiğince çoğunu aklınızda tutun. Ardından ",
        " seconds to enter the words you remember, in any order. Type one word and press Enter or tap Add. Your entries remain visible and can be removed and entered again until time runs out. Recall only words from the most recent list. Please do not take notes. First, practise the input with three words.": " saniye içinde hatırladığınız kelimeleri istediğiniz sırayla girin. Her seferinde bir kelime yazıp Enter tuşuna basın ya da “Ekle” düğmesine dokunun. Yazdıklarınız görünür kalır; süre dolana kadar bunları kaldırabilir ve yeniden girebilirsiniz. Yalnızca son gösterilen listedeki kelimeleri girin. Not almayın. Önce üç kelimeyle alıştırma yaparsınız.",
        "One list of 15 words": "15 kelimelik bir liste",
        "Two lists of 15 words": "15 kelimelik iki liste",
        // v0.20.9: the filler task for every student
        "After the last word of each list, you first count backwards in threes for 30 seconds. Then you enter the words.": "Her listenin son kelimesinden sonra önce 30 saniye boyunca üçer üçer geriye sayarsınız. Sonra kelimeleri girersiniz.",
        "Violin": "Keman",
        "Enter one word": "Bir kelime girin",
        "Add": "Ekle"
    }),
    runner: section({
        "First, practise the input with three words.": "Önce üç kelimeyle alıştırma yaparsınız.",
        "Practise input": "Alıştırmayı başlat",
        // v0.20.9: the filler task
        "After the words you count backwards in threes for a moment, one number per entry. Then you enter the words.": "Kelimelerden sonra kısa bir süre üçer üçer geriye sayar, her seferinde tek bir sayı girersiniz. Sonra kelimeleri girersiniz.",
        "Count backwards in threes from this number.": "Bu sayıdan başlayarak üçer üçer geriye sayın.",
        "Type one number and press Enter or tap Add.": "Her seferinde bir sayı yazıp Enter tuşuna basın ya da “Ekle” düğmesine dokunun.",
        "Your next number": "Sıradaki sayı",
        "Number": "Sayı",
        "After each list you count backwards in threes for 30 seconds, then you enter the words.": "Her listeden sonra 30 saniye boyunca üçer üçer geriye sayar, sonra kelimeleri girersiniz.",
        // the example word of the preview (in neither pool)
        "Violin": "Keman",
        "Practice": "Alıştırma",
        "List ": "Liste ",
        " of ": " / ",
        "Which words do you remember?": "Hangi kelimeleri hatırlıyorsunuz?",
        "Which words do you remember from this list?": "Bu listeden hangi kelimeleri hatırlıyorsunuz?",
        "Enter one word": "Bir kelime girin",
        "Add": "Ekle",
        "Your entries": "Yazdıklarınız",
        "Remove entry": "Kelimeyi kaldır",
        "Added: ": "Eklendi: ",
        "Time is up. Your entries have been recorded.": "Süre doldu. Yazdıklarınız kaydedildi.",
        "Please enter one word per entry.": "Her seferinde tek bir kelime girin.",
        "At most 40 characters per entry.": "Her seferinde en fazla 40 karakter girebilirsiniz.",
        "You have already added this entry.": "Bu kelimeyi zaten eklediniz.",
        "Input limit reached: 40 entries.": "Sınıra ulaşıldı: En fazla 40 kelime girebilirsiniz.",
        "The practice is over. Now the words to remember follow.": "Alıştırma bitti. Şimdi aklınızda tutacağınız kelimeler geliyor.",
        "Start the list": "Listeyi başlat",
        "Start the two lists": "İki listeyi başlat",
        "The next list will begin shortly. Remember the new words.": "Sonraki liste birazdan başlıyor. Yeni kelimeleri aklınızda tutun."
    }),
    summary: section({
        "Words recalled": "Hatırlanan kelimeler",
        "of 15": "/ 15",
        "of 30": "/ 30",
        "run incomplete": "görev tamamlanmadı",
        "List 1": "Liste 1",
        "List 2": "Liste 2",
        "Position effects": "Konum etkileri",
        "Other entries": "Yazılan diğer kelimeler",
        "From the other list: ": "Diğer listeden: ",
        "On neither list: ": "Listelerde olmayan: ",
        "recalled": "hatırlandı",
        "Primacy:": "Öncelik etkisi:",
        "Recency:": "Sonralık etkisi:",
        "pts": "yüzde puan",
        "Show the lists": "Listeleri göster",
        "Recalled words are marked; other entries are counted but not kept.": "Hatırlanan kelimeler işaretlidir; yazılan diğer kelimeler sayılır, ama saklanmaz.",
        // v0.20.9: the filler task, in sessions with the setting
        "Before each recall you counted backwards in threes for 30 seconds.": "Her hatırlama bölümünden önce 30 saniye boyunca üçer üçer geriye saydınız.",
        "In this run you entered the words right after each list, without counting backwards.": "Bu görevde kelimeleri her listeden hemen sonra, geriye saymadan girdiniz."
    })
} satisfies TaskRuntimeCopyEntry
