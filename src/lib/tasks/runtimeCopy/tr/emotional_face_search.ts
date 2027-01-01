import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the block intro "Suche in
// diesem Block dieses Gesicht.", the instruction, "Keine Antwort
// erfasst", the rating question with its anchors, "Überspringen", the
// accuracy empty text) in its du-form; the screens follow the visual
// masking task (pause texts), the rest drafted for review.
export default {
    instructions: section({
        "Is the Face There?": "Yüz orada mı?",
        "You search for a given face among other faces and decide whether it is there.": "Verilen bir yüzü diğer yüzlerin arasında arar ve orada olup olmadığına karar verirsiniz.",
        "Before each block you see the face you are looking for. Then several faces appear on a light field. Decide as quickly and accurately as possible whether the face is among them: “Present” or “Absent”. Answer with the two answer fields below the field or with the keys F and J; tapping or clicking a face does nothing. Which side means “Present” is shown before the practice.": "Her bloktan önce, arayacağınız yüz gösterilir. Ardından açık renkli bir alanda birkaç yüz görünür. Aradığınız yüzün bunların arasında olup olmadığına olabildiğince hızlı ve doğru karar verin: “Var” ya da “Yok”. Yanıt için alanın altındaki iki yanıt alanını ya da F ve J tuşlarını kullanın; bir yüze dokunmanın ya da tıklamanın etkisi yoktur. Hangi tarafın “Var” anlamına geldiği alıştırmadan önce gösterilir.",
        "First you practise 8 times with the solution shown. Then 4 blocks of 16 trials follow, with a break between the blocks. At the end you can give your impression of two faces. In a classroom session, the explanation and results appear after the instructor releases them.": "Önce doğru yanıtın da gösterildiği 8 alıştırma denemesi yaparsınız. Ardından 4 blok gelir; her blokta 16 deneme vardır ve bloklar arasında ara verilir. Sonunda iki yüzün sizde bıraktığı izlenimi belirtebilirsiniz. Sınıf oturumunda açıklama ve sonuçlar, derste gösterildikten sonra burada görünür.",
        "For this task you need to see and tell apart the face symbols. You can skip the task.": "Bu görev için yüz sembollerini görebilmeniz ve birbirinden ayırt edebilmeniz gerekir. Görevi atlayabilirsiniz.",
        "8 practice trials, then 64 trials in 4 blocks": "8 alıştırma denemesi, ardından 64 deneme (4 blok)"
    }),
    runner: section({
        // the example on the instructions page
        "An example field with four faces": "Dört yüzlü bir örnek alan",
        // the answer fields and the mapping (the specification's words)
        "Present": "Var",
        "Absent": "Yok",
        ": F (left field)": ": F (soldaki alan)",
        ": J (right field)": ": J (sağdaki alan)",
        ": left field": ": soldaki alan",
        ": right field": ": sağdaki alan",
        // the block intro and the instruction, verbatim
        "Search for this face in this block.": "Bu blokta bu yüzü arayın.",
        "Decide as quickly and accurately as possible whether this face appears among the other faces. Choose “Present” or “Absent”. It can appear at most once.": "Bu yüzün diğer yüzlerin arasında olup olmadığına olabildiğince hızlı ve doğru karar verin. “Var” ya da “Yok” yanıtını verin. Yüz en fazla bir kez görünür.",
        // the start screen
        "Place your device on a steady surface and keep this page in front during the task.": "Cihazınızı sabit bir yere koyun ve görev boyunca bu sayfayı ön planda tutun.",
        "For this task you need to see and tell apart the face symbols. You can skip the task.": "Bu görev için yüz sembollerini görebilmeniz ve birbirinden ayırt edebilmeniz gerekir. Görevi atlayabilirsiniz.",
        "Start the practice": "Alıştırmayı başlat",
        "Skip task": "Görevi atla",
        // the intros of the practice halves and the blocks
        "Practice: 4 trials with this face, then 4 with another one. You see the solution after each trial.": "Alıştırma: bu yüzle 4 deneme, ardından başka bir yüzle 4 deneme. Her denemeden sonra doğru yanıtı görürsünüz.",
        "Practice: now 4 trials with another face.": "Alıştırma: şimdi başka bir yüzle 4 deneme.",
        "Continue the practice": "Alıştırmaya devam et",
        "The practice is over. Now the main part follows. There is no feedback any more.": "Alıştırma bitti. Şimdi asıl bölüm başlıyor. Artık geri bildirim verilmez.",
        "Block ": "Blok ",
        " of 4 done. Take a break for as long as you like.": " / 4 tamamlandı. İstediğiniz kadar ara verebilirsiniz.",
        "Start block ": "Bloğu başlat: ",
        " of 4": " / 4",
        "Get ready …": "Hazırlanın…",
        // the practice solution and the timeout note
        "Correct": "Doğru",
        "Not correct": "Yanlış",
        "No answer recorded": "Yanıt kaydedilmedi",
        "The face was there.": "Yüz oradaydı.",
        "The face was not there.": "Yüz orada değildi.",
        // the pause texts (the platform's, and one for a field out of view)
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "Bir deneme sırasında pencere boyutu, yakınlaştırma ya da ekran yönü değiştiği için görev duraklatıldı. Bu deneme sayılmaz. Cihazı sabit tutun ve hazır olduğunuzda devam edin.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "Pencere boyutu, yakınlaştırma ya da ekran yönü değiştiği için görev duraklatıldı. Cihazı sabit tutun ve hazır olduğunuzda devam edin.",
        "The task paused because the search field and the two answer fields were not completely visible. Continue when you are ready.": "Arama alanı ve iki yanıt alanı bütünüyle görünmediği için görev duraklatıldı. Hazır olduğunuzda devam edin.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "Sayfa arka planda kaldığı için görev duraklatıldı. Bu deneme sayılmaz. Hazır olduğunuzda devam edin.",
        "The task paused because the page was in the background. Continue when you are ready.": "Sayfa arka planda kaldığı için görev duraklatıldı. Hazır olduğunuzda devam edin.",
        "Continue": "Devam et",
        // the optional ratings (the specification's question, anchors and skip)
        "Finally, two optional questions about the two faces you searched for.": "Son olarak, aradığınız iki yüzle ilgili isteğe bağlı iki soru.",
        "Question ": "Soru ",
        " of 2": " / 2",
        "How does this face seem to you?": "Bu yüz size nasıl görünüyor?",
        "very unfriendly": "hiç dostça değil",
        "very friendly": "çok dostça",
        "Save": "Kaydet",
        "Skip": "Atla",
        "Done. Thank you.": "Bitti. Teşekkürler."
    }),
    summary: section({
        "Emotional visual search: schematic faces": "Duygusal görsel arama: şematik yüzler",
        "You skipped the task.": "Görevi atladınız.",
        "Your participation is counted.": "Katılımınız sayılır.",
        "Your search difference friendly − angry: at 4 faces": "Arama farkınız (dostça − kızgın): 4 yüz varken",
        ", at 8 faces": ", 8 yüz varken",
        ". Positive values mean that you found the angry-looking face faster in this run. The values describe this run only.": ". Pozitif değerler, bu görevde kızgın görünen yüzü daha hızlı bulduğunuz anlamına gelir. Değerler yalnızca bu katılımınızı betimler.",
        // the specification's RT empty text
        "No complete search comparison yet. For each target type and set size, at least 5 correct, valid answers with the target present are needed.": "Henüz tam bir arama karşılaştırması yok. Her hedef türü ve öge sayısı için, hedefin var olduğu denemelerde en az 5 doğru ve geçerli yanıt gerekir.",
        "The task was ended early.": "Görev erken bitirildi.",
        "Your median response times with the face present (correct, valid answers only):": "Yüzün var olduğu denemelerdeki medyan tepki süreleriniz (yalnızca doğru ve geçerli yanıtlar):",
        "Searched face": "Aranan yüz",
        "4 faces": "4 yüz",
        "8 faces": "8 yüz",
        "friendly-looking": "dostça görünen",
        "angry-looking": "kızgın görünen",
        "Your correct answers per cell, with the face present and without it (a missing answer within 3 seconds counts as not correct; premature answers and technically invalid trials are not counted):": "Aranan yüz varken ve yokken, her hücredeki doğru yanıtlarınız (3 saniye içinde yanıt verilmemesi yanlış sayılır; çok erken yanıtlar ve teknik nedenle dışlanan denemeler sayılmaz):",
        "Trials": "Denemeler",
        "Present · 4 faces": "Var · 4 yüz",
        "Present · 8 faces": "Var · 8 yüz",
        "Absent · 4 faces": "Yok · 4 yüz",
        "Absent · 8 faces": "Yok · 8 yüz",
        // the specification's accuracy empty text
        "There are still too few valid trials for this cell.": "Bu hücre için geçerli deneme sayısı henüz çok az.",
        "This device had already started the task in this session; this run is kept apart.": "Bu görev bu oturumda bu cihazda daha önce de başlatıldı; bu katılım ayrı tutulur.",
        "Of the ": "Toplam ",
        " main trials: ": " asıl deneme: ",
        " without an answer within 3 s, ": " denemede 3 sn içinde yanıt yok, ",
        " technically invalid, ": " deneme teknik nedenle dışlandı, ",
        " premature (under 150 ms).": " denemede yanıt çok erken (150 ms altı).",
        // the projector's panel "The three faces" (rendered with this section)
        "“friendly-looking”": "“dostça görünen”",
        "“angry-looking”": "“kızgın görünen”",
        "neutral (the other faces)": "nötr (diğer yüzler)",
        "Corners of the mouth up": "Ağız köşeleri yukarıda",
        "Corners of the mouth down": "Ağız köşeleri aşağıda",
        "Mouth straight": "Ağız düz",
        "Brows higher at the inside": "Kaşların iç ucu yukarıda",
        "Brows lower at the inside": "Kaşların iç ucu aşağıda",
        "Brows horizontal": "Kaşlar yatay",
        "Working labels of our own drawings: outline, eyes, nose and line width are the same; the two searched faces differ from the others in the curvature of the mouth and the direction of the brows. The drawings are not normed. In the search each face was 40 CSS pixels wide.": "Bunlar kendi çizimlerimize verdiğimiz çalışma adlarıdır. Dış hat, gözler, burun ve çizgi kalınlığı aynıdır; aranan iki yüz, ağzın eğriliği ve kaşların yönü bakımından diğerlerinden ayrılır. Çizimlerin norm çalışması yapılmadı. Aramada her yüz 40 CSS pikseli genişliğindeydi."
    })
} satisfies TaskRuntimeCopyEntry
