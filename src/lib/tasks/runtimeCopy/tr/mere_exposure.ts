import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, introduction, start
// button, "Betrachtungsphase", question, anchors, buttons, progress line,
// personal failure note) in its lower-case du-form; the room sentence
// comes from the page's shared notice (pages.task.space).
export default {
    instructions: section({
        "Looking at shapes": "Şekillere bakma",
        "First you will see a short sequence of abstract shapes. Look at the shapes attentively; you do not need to click anything or memorise anything. Afterwards you will rate some shapes based on your personal impression. There are no right or wrong ratings. The explanation and the class results appear after the shared reveal.": "Önce kısa bir soyut şekil dizisi görünür. Şekillere dikkatle bakın. Bir şeye tıklamanız ya da bir şey ezberlemeniz gerekmez. Ardından bazı şekilleri kişisel izleniminize göre değerlendirin. Doğru ya da yanlış değerlendirme yoktur. Açıklama ve sınıf sonucu, derste gösterildikten sonra burada görünür.",
        "About one minute of looking, then 12 ratings": "Yaklaşık bir dakika izleme, ardından 12 değerlendirme"
    }),
    runner: section({
        "Abstract shape": "Soyut şekil",
        "The viewing phase takes about one minute. Keep this page in front during it; you do not need to click anything.": "İzleme bölümü yaklaşık bir dakika sürer. Bu sırada sayfayı ön planda tutun. Bir şeye tıklamanız gerekmez.",
        "Start looking at the shapes": "Şekilleri izlemeye başla",
        "Viewing phase": "İzleme bölümü",
        "The viewing phase was interrupted because a shape was not shown for the planned time.": "Bir şekil planlanan süre boyunca gösterilmediği için izleme bölümü kesintiye uğradı.",
        "The viewing phase was interrupted because the page was in the background or another window was in front.": "Sayfa arka planda kaldığı ya da başka bir pencere öne geçtiği için izleme bölümü kesintiye uğradı.",
        "The viewing phase was interrupted because the window size, the zoom or the orientation changed.": "Pencere boyutu, yakınlaştırma ya da ekran yönü değiştiği için izleme bölümü kesintiye uğradı.",
        "You can finish the task, but this run is not part of the class comparison. The viewing phase continues with the next shapes. Continue when you are ready.": "Görevi tamamlayabilirsiniz, ancak yanıtlarınız sınıfla karşılaştırmaya dâhil edilmez. İzleme bölümü sonraki şekillerle devam eder. Hazır olduğunuzda devam edin.",
        "You can finish the task, but this run is not part of the class comparison. The viewing phase is over; the ratings follow. Continue when you are ready.": "Görevi tamamlayabilirsiniz, ancak yanıtlarınız sınıfla karşılaştırmaya dâhil edilmez. İzleme bölümü bitti, şimdi değerlendirmeler geliyor. Hazır olduğunuzda devam edin.",
        "Continue": "Devam et",
        "The viewing phase is over.": "İzleme bölümü bitti.",
        "Now you will rate shapes based on your personal impression: 1 means you do not like the shape at all, 4 means medium, 7 means you like it very much. There are no right or wrong ratings.": "Şimdi şekilleri kişisel izleniminize göre değerlendirin: 1, şekli hiç beğenmediğiniz; 4, orta derecede beğendiğiniz; 7, çok beğendiğiniz anlamına gelir. Doğru ya da yanlış değerlendirme yoktur.",
        "An example, not part of the task: if you liked this triangle very much, you would choose 7; not at all, 1; somewhere in between, a value in the middle.": "Göreve dâhil olmayan bir örnek: Bu üçgeni çok beğenseydiniz 7, hiç beğenmeseydiniz 1, ikisinin arasında kalsaydınız ortalarda bir değer seçerdiniz.",
        "You can change a value until you save it. Saved ratings cannot be changed.": "Bir değeri kaydedene kadar değiştirebilirsiniz. Kaydedilen değerlendirmeler değiştirilemez.",
        "Start rating": "Değerlendirmeyi başlat",
        "Rating ": "Değerlendirme ",
        " of 12": " / 12",
        "How much do you like this shape?": "Bu şekli ne kadar beğeniyorsunuz?",
        "I do not like it at all": "hiç beğenmiyorum",
        "medium": "orta",
        "I like it very much": "çok beğeniyorum",
        "Save rating": "Değerlendirmeyi kaydet",
        "Skip this shape": "Bu şekli atla",
        "Done. Thank you.": "Bitti. Teşekkürler."
    }),
    summary: section({
        "Mere exposure: repetition and liking": "Salt maruz kalma etkisi: tekrar ve beğeni",
        "Your ratings": "Değerlendirmeleriniz",
        "This device had already started this task in this session. Such a run is counted apart and is not part of the class results.": "Bu görev bu oturumda bu cihazda daha önce de başlatıldı. Böyle bir katılım ayrı sayılır ve sınıf sonucuna dâhil edilmez.",
        "Your run contains missing ratings or an interrupted viewing phase. Your individual ratings remain visible; no reliable comparison of the repetition levels is calculated from them.": "Eksik değerlendirmeler var ya da izleme bölümü kesintiye uğradı. Tek tek değerlendirmelerinizi yine de görebilirsiniz, ancak bunlardan tekrar düzeylerinin güvenilir bir karşılaştırması hesaplanmaz.",
        "Difference: 8 − 0 previous presentations": "Fark: 8 − 0 önceki gösterim",
        "scale points": "ölçek puanı",
        "mean liking, scale 1 to 7": "ortalama beğeni, 1–7 ölçeği",
        "Shown 0 times before": "Önceden 0 kez gösterilen",
        "Shown 2 times before": "Önceden 2 kez gösterilen",
        "Shown 8 times before": "Önceden 8 kez gösterilen",
        "mean of 4 ratings": "4 değerlendirmenin ortalaması",
        "Ratings given: ": "Yapılan değerlendirme: ",
        " of 12": " / 12",
        " · skipped: ": " · atlanan: ",
        "A positive difference means that you liked the shapes you had seen eight times before more than the shapes that were new when you rated them. With four shapes per level a single run varies a lot; the class comparison says more. This short task allows no conclusion about how easily an individual person is influenced.": "Pozitif bir fark, önceden sekiz kez gördüğünüz şekilleri, değerlendirme sırasında ilk kez gördüğünüz şekillerden daha çok beğendiğinizi gösterir. Her düzeyde yalnızca dört şekil olduğu için tek bir kişinin değeri çok değişkendir; sınıfla karşılaştırma daha çok şey söyler. Bu kısa görevden, bir kişinin ne kadar kolay etkilendiği hakkında bir sonuç çıkarılamaz.",
        "Show the twelve shapes with your ratings": "On iki şekli değerlendirmelerinizle birlikte göster",
        "The numbers of presentations are the planned ones; your viewing phase was interrupted.": "Gösterim sayıları planlanan sayılardır; izleme bölümünüz kesintiye uğradı.",
        "Not shown before (new when rated)": "Önceden gösterilmedi (değerlendirmede yeni)",
        "your rating: ": "değerlendirmeniz: ",
        "skipped": "atlandı",
        "not reached": "sıra gelmedi",
        "Group ": "Grup ",
        "How often each group was shown before the rating, by material rotation (every person had one rotation)": "Her grubun değerlendirmeden önce kaç kez gösterildiği, materyal rotasyonuna göre (her kişi tek bir rotasyonu gördü)",
        "Rotation": "Rotasyon"
    })
} satisfies TaskRuntimeCopyEntry
