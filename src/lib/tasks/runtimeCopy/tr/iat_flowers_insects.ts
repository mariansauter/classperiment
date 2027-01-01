import { section, type TaskRuntimeCopyEntry } from "../types"

// No entry may match a word or a category label of the material
// (iatMaterials.ts): they render through these tables too
// (tests/iat.test.ts). The German sentences are the specification's, in
// its du-form.
export default {
    instructions: section({
        "Sorting words": "Kelimeleri gruplama",
        "Sort words using the two response sides. The category labels at the top tell you which side to use. Respond as quickly and accurately as possible. If a cross appears, correct your response to continue. Check the instructions when categories change. There are seven sections. In a classroom session, the explanation and results appear after the instructor releases them.": "Kelimeleri sol ya da sağ tarafa ayırın. Hangi kategorilerin sola, hangilerinin sağa ait olduğu yukarıda yazar. Olabildiğince hızlı ve doğru yanıt verin. Çarpı işareti çıkarsa devam etmek için doğru tarafı seçin. Kategoriler değiştiğinde yeni düzeni dikkatle okuyun. Görev yedi kısımdan oluşur. Sınıf oturumunda açıklama ve sonuçlar, derste gösterildikten sonra burada görünür.",
        // shown on English pages only (the German introduction names the keys)
        "Use F for the left side and J for the right side, or the two side buttons on a touch screen.": "Sol taraf için F, sağ taraf için J tuşuna basın ya da dokunmatik ekranda yandaki iki düğmeyi kullanın.",
        "Total trials: 190 in 7 sections": "Toplam deneme: 7 kısımda 190"
    }),
    runner: section({
        "For this task, every word belongs to exactly one of these categories. Always sort the words according to this assignment.": "Bu görevde her kelime bu kategorilerden yalnızca birine aittir. Kelimeleri her zaman bu gruplamaya göre ayırın.",
        "Start the first section": "İlk kısmı başlat",
        "Back to the section": "Kısma geri dön",
        "End run": "Görevi bitir",
        "End the run now? Your answers so far are saved, but without all seven sections there is no D score.": "Görev bitirilsin mi? Şimdiye kadarki yanıtlarınız kaydedilir, ancak yedi kısmın hepsi tamamlanmadan D puanı hesaplanmaz.",
        "Continue the task": "Göreve devam et",
        "Yes, end the run": "Evet, görevi bitir",
        "The sides for Blumen and Insekten are now swapped. Angenehm and Unangenehm keep their sides.": "Blumen ve Insekten kategorileri şimdi taraf değiştirdi. Angenehm ve Unangenehm aynı tarafta kaldı.",
        "The sides for Çiçekler and Böcekler are now swapped. Hoş and Nahoş keep their sides.": "Çiçekler ve Böcekler kategorileri şimdi taraf değiştirdi. Hoş ve Nahoş aynı tarafta kaldı.",
        "When you are ready, start section 1 of 7.": "Kısım 1 / 7: Hazır olduğunuzda başlatın.",
        "When you are ready, start section 2 of 7.": "Kısım 2 / 7: Hazır olduğunuzda başlatın.",
        "When you are ready, start section 3 of 7.": "Kısım 3 / 7: Hazır olduğunuzda başlatın.",
        "When you are ready, start section 4 of 7.": "Kısım 4 / 7: Hazır olduğunuzda başlatın.",
        "When you are ready, start section 5 of 7.": "Kısım 5 / 7: Hazır olduğunuzda başlatın.",
        "When you are ready, start section 6 of 7.": "Kısım 6 / 7: Hazır olduğunuzda başlatın.",
        "When you are ready, start section 7 of 7.": "Kısım 7 / 7: Hazır olduğunuzda başlatın.",
        "Start section 1": "1. kısmı başlat",
        "Start section 2": "2. kısmı başlat",
        "Start section 3": "3. kısmı başlat",
        "Start section 4": "4. kısmı başlat",
        "Start section 5": "5. kısmı başlat",
        "Start section 6": "6. kısmı başlat",
        "Start section 7": "7. kısmı başlat",
        "Show the category overview": "Kategorileri göster",
        "Section ": "Kısım ",
        " of 7": " / 7",
        " of ": " / ",
        "Please sort the word to one of the two sides.": "Kelimeyi iki taraftan birine ayırın.",
        "Wrong side": "Yanlış taraf",
        // a phone turned upright mid-run (the rotate overlay covered the task)
        "The task paused because the phone was turned upright. This word is not counted. Continue when you are ready.": "Telefon dikey konuma getirildiği için görev duraklatıldı. Bu kelime sayılmaz. Hazır olduğunuzda devam edin.",
        "The task paused because the phone was turned upright. Continue when you are ready.": "Telefon dikey konuma getirildiği için görev duraklatıldı. Hazır olduğunuzda devam edin.",
        "The task paused because the page was in the background or not in focus. This word is not counted. Continue when you are ready.": "Sayfa arka planda kaldığı ya da etkin olmadığı için görev duraklatıldı. Bu kelime sayılmaz. Hazır olduğunuzda devam edin.",
        "The task paused because the page was in the background or not in focus. Continue when you are ready.": "Sayfa arka planda kaldığı ya da etkin olmadığı için görev duraklatıldı. Hazır olduğunuzda devam edin.",
        "Continue": "Devam et",
        "Done. Thank you.": "Bitti. Teşekkürler."
    }),
    summary: section({
        "IAT: flowers and insects": "Örtük Çağrışım Testi (IAT): çiçekler ve böcekler",
        "Your observed D score is ": "Gözlenen D puanınız: ",
        ". In this task, positive values mean faster answers for flowers + pleasant; negative values mean faster answers for insects + pleasant. The result can vary between runs.": ". Bu görevde pozitif değerler, çiçekler + hoş birlikteyken; negatif değerler, böcekler + hoş birlikteyken daha hızlı yanıt verildiği anlamına gelir. Görev yinelendiğinde sonuç değişebilir.",
        "No D score could be computed for your run:": "D puanınız hesaplanamadı:",
        "The run was ended early.": "Görev erken bitirildi.",
        "Too few usable answers after an interruption.": "Görev yarıda kesildiği için kullanılabilir yanıt sayısı çok az.",
        "Too few usable answers because some answers took longer than 10 seconds.": "Bazı yanıtlar 10 saniyeden uzun sürdüğü için kullanılabilir yanıt sayısı çok az.",
        "Too many answers were faster than 300 ms.": "Çok sayıda yanıt 300 ms altındaydı.",
        "Too few usable answers in at least one combined section.": "Birleşik kısımlardan en az birinde kullanılabilir yanıt sayısı çok az.",
        "The answer times showed no measurable spread.": "Tepki süreleri arasında ölçülebilir bir farklılık yoktu.",
        "Your participation is counted.": "Katılımınız sayılır.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "Bu görev bu cihazda daha önce de başlatıldı. Bu katılım ayrı sayılır ve sınıf sonucuna dâhil edilmez.",
        "D score": "D puanı",
        "positive: faster for flowers + pleasant": "pozitif: çiçekler + hoş için daha hızlı",
        "Time A: flowers + pleasant": "Süre A: çiçekler + hoş",
        "Time B: insects + pleasant": "Süre B: böcekler + hoş",
        "mean, incl. error correction": "ortalama, hata düzeltmesi dâhil",
        "First answer wrong, A": "İlk yanıt yanlış, A",
        "First answer wrong, B": "İlk yanıt yanlış, B",
        "of the valid trials": "geçerli denemeler içinde",
        "Usable answers": "Kullanılabilir yanıtlar",
        "of 120 in sections 3, 4, 6 and 7": "/ 120 (3, 4, 6 ve 7 numaralı kısımlar)",
        "Your start: insects + pleasant together in sections 3 and 4.": "Başlangıcınız: 3. ve 4. kısımlarda böcekler + hoş birlikteydi.",
        "Your start: flowers + pleasant together in sections 3 and 4.": "Başlangıcınız: 3. ve 4. kısımlarda çiçekler + hoş birlikteydi.",
        "Times run from the appearance of a word to the correct answer, including the correction after a cross. Answers over 10 s and technically invalid trials are not used.": "Süre, kelimenin görünmesinden doğru yanıta kadar ölçülür; çarpı işaretinden sonraki düzeltme de buna dâhildir. 10 sn üzerindeki yanıtlar ve teknik nedenle dışlanan denemeler kullanılmaz."
    })
} satisfies TaskRuntimeCopyEntry
