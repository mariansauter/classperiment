import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Similar shapes, similar expectations": "Benzer şekiller, benzer beklentiler",
        // the specification's introduction, verbatim
        "Watch what happens after the circles. For each circle, estimate how likely it is that a star appears afterwards. You learn the relations from the events on the screen. The events do not depend on your answer.": "Dairelerden sonra ne olduğunu izleyin. Her dairede, ardından bir yıldızın görünmesinin ne kadar olası olduğunu tahmin edin. Neyin neyle ilişkili olduğunu ekrandaki olaylardan öğrenirsiniz. Olaylar yanıtınıza bağlı değildir.",
        "Tap or click one of the eleven percentages from 0 to 100 %, or move to it with the arrow keys and press Enter. Your first choice counts.": "%0–100 arasındaki on bir yüzde değerinden birine dokunun ya da tıklayın. İsterseniz yön tuşlarıyla bir değere gidip Enter tuşuna basın. İlk seçiminiz sayılır.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "Sınıf oturumunda açıklama ve sonuçlar, derste gösterildikten sonra burada görünür.",
        "2 practice runs, a learning phase with 32 circles, then a test with 28 comparisons": "2 alıştırma denemesi, 32 daireli bir öğrenme aşaması, ardından 28 karşılaştırmalı bir test"
    }),
    runner: section({
        // the specification's questions, scale ends and outcome texts
        "How likely is a star to appear now?": "Şimdi bir yıldızın görünmesi ne kadar olası?",
        "How likely would a star be with this circle?": "Bu daireden sonra bir yıldızın görünmesi ne kadar olası olurdu?",
        "0 % – certainly no star": "%0: yıldız kesinlikle görünmez",
        "100 % – certainly a star": "%100: yıldız kesinlikle görünür",
        "Star appeared": "Yıldız göründü",
        "No star": "Yıldız yok",
        "Your choice is saved.": "Seçiminiz kaydedildi.",
        // the start screen
        "First, two practice runs with a square. They are not scored.": "Önce kareyle iki alıştırma denemesi. Bunlar sonuca dâhil edilmez.",
        "Tap or click a percentage, or move to it with the arrow keys and press Enter.": "Bir yüzde değerine dokunun ya da tıklayın veya yön tuşlarıyla bir değere gidip Enter tuşuna basın.",
        "The circle and the scale did not fully fit on the screen. Check the window size and the zoom, then start again.": "Daire ve ölçek ekrana tam sığmadı. Pencere boyutunu ve yakınlaştırmayı kontrol edin, sonra yeniden başlatın.",
        // the specification's buttons
        "Try the procedure": "Akışı dene",
        "Start the learning phase": "Öğrenme aşamasını başlat",
        "Start the test": "Testi başlat",
        "Skip task": "Görevi atla",
        "Continue": "Devam et",
        // the progress lines (the specification's "Vergleich 1 von 28"; the others drafted)
        "Practice run ": "Alıştırma denemesi ",
        " of 2": " / 2",
        "Trial ": "Deneme ",
        " of 32": " / 32",
        "Comparison ": "Karşılaştırma ",
        " of 28": " / 28",
        // the screens (drafted; the transition text is the specification's, verbatim)
        "The practice paused because the page was in the background or another window was in front. This practice run is shown again.": "Sayfa arka planda kaldığı ya da başka bir pencere öne geçtiği için alıştırma duraklatıldı. Bu alıştırma denemesi yeniden gösterilir.",
        "The practice is over. Now the learning phase with circles follows.": "Alıştırma bitti. Şimdi dairelerle öğrenme aşaması geliyor.",
        "Watch what happens after each circle and estimate each time how likely a star is to appear. Keep the page in front until the end and do not change the window size or the zoom.": "Her daireden sonra ne olduğunu izleyin ve her seferinde bir yıldızın görünmesinin ne kadar olası olduğunu tahmin edin. Sonuna kadar sayfayı ön planda tutun, pencere boyutunu ve yakınlaştırmayı değiştirmeyin.",
        "Now you will see known and new circle sizes. Estimate how likely a star would be for this size. You will not get any feedback about the event.": "Şimdi hem daha önce gördüğünüz hem de yeni daire boyutları görünür. Gösterilen boyuttaki bir daireden sonra yıldız görünmesinin ne kadar olası olacağını tahmin edin. Yıldızın gelip gelmediği gösterilmez.",
        "Run interrupted": "Görev yarıda kesildi",
        "The page was in the background, another window was in front, or the window size or zoom changed. This run therefore ends here; its curve is not part of the class results.": "Sayfa arka planda kaldı, başka bir pencere öne geçti ya da pencere boyutu veya yakınlaştırma değişti. Bu yüzden görev burada bitiyor; eğriniz sınıf sonucuna dâhil edilmiyor.",
        "Done. Thank you.": "Bitti. Teşekkürler.",
        // the end dialog
        "The task will be skipped and this run stays incomplete. Skip the task?": "Görev atlanacak ve bu katılım tamamlanmamış sayılacak. Görev atlansın mı?",
        "The question follows after this trial.": "Bu denemeden sonra size sorulur."
    }),
    summary: section({
        "Discrimination and generalization: judging similar circles": "Ayırt etme ve genelleme: benzer daireleri değerlendirme",
        "You skipped the task.": "Görevi atladınız.",
        "You ended the task early. This run has no complete test curve.": "Görevi erken bitirdiniz. Bu katılımın tam bir test eğrisi yok.",
        "The run was interrupted: the page was in the background, another window was in front, or the window size or zoom changed. Its curve is not part of the class results; your values describe this run only.": "Görev yarıda kesildi: Sayfa arka planda kaldı, başka bir pencere öne geçti ya da pencere boyutu veya yakınlaştırma değişti. Eğriniz sınıf sonucuna dâhil edilmiyor; değerleriniz yalnızca bu katılımınızı betimler.",
        "This run follows an earlier start on this device (a repeated learning experience). It is counted apart and is not part of the class results.": "Bu görev bu cihazda daha önce de başlatıldı (öğrenme yinelendi). Bu katılım ayrı sayılır ve sınıf sonucuna dâhil edilmez.",
        // the contingencies and the names, after the test
        "In the learning phase only two sizes appeared. For you the small circle (40 px) was always followed by the star, 16 of 16 times; the large circle (130 px) never, 0 of 16 times.": "Öğrenme aşamasında yalnızca iki boyut vardı. Sizde küçük daireden (40 px) sonra her seferinde yıldız geldi (16 / 16), büyük daireden (130 px) sonra hiç gelmedi (0 / 16).",
        "In the learning phase only two sizes appeared. For you the large circle (130 px) was always followed by the star, 16 of 16 times; the small circle (40 px) never, 0 of 16 times.": "Öğrenme aşamasında yalnızca iki boyut vardı. Sizde büyük daireden (130 px) sonra her seferinde yıldız geldi (16 / 16), küçük daireden (40 px) sonra hiç gelmedi (0 / 16).",
        // a skipped or early-ended run: the planned design, not what it showed
        "In the full learning phase only two sizes appear. For your run the star was planned after the small circle (40 px) every time, 16 of 16 times, and after the large circle (130 px) never, 0 of 16 times.": "Tam öğrenme aşamasında yalnızca iki boyut görünür. Sizin için plan şuydu: Yıldız küçük daireden (40 px) sonra her seferinde gelir (16 / 16), büyük daireden (130 px) sonra hiç gelmez (0 / 16).",
        "In the full learning phase only two sizes appear. For your run the star was planned after the large circle (130 px) every time, 16 of 16 times, and after the small circle (40 px) never, 0 of 16 times.": "Tam öğrenme aşamasında yalnızca iki boyut görünür. Sizin için plan şuydu: Yıldız büyük daireden (130 px) sonra her seferinde gelir (16 / 16), küçük daireden (40 px) sonra hiç gelmez (0 / 16).",
        "The circle followed by the star is called CS+, the other one CS−. Telling the two apart is discrimination. In the test five new sizes in between were added; carrying an expectation over to similar sizes is generalization. The new sizes had no set probability of a star: there is no right or wrong answer for them.": "Ardından yıldız gelen daireye CS+, diğerine CS− denir. Bu ikisini birbirinden ayırmak ayırt etmedir. Testte ikisinin arasında kalan beş yeni boyut eklendi; bir beklentiyi benzer boyutlara aktarmak genellemedir. Yeni boyutlar için belirlenmiş bir yıldız olasılığı yoktu: Bunlarda doğru ya da yanlış yanıt yoktur.",
        "Learning criterion (last 8 learning trials)": "Öğrenme ölçütü (son 8 öğrenme denemesi)",
        "Reached.": "Ulaşıldı.",
        "Not reached.": "Ulaşılmadı.",
        // the specification's sentence
        "The learning status cannot be determined because ratings are missing.": "Tahminler eksik olduğu için ölçüte ulaşılıp ulaşılmadığı belirlenemiyor.",
        "No complete learning phase.": "Öğrenme aşaması tamamlanmadı.",
        "After the circle with the star: ": "Yıldızlı daireden sonra: ",
        " · after the other one: ": " · diğer daireden sonra: ",
        "The criterion: at least 3 ratings after each trained circle, after the circle with the star on average at least 70 %, after the other one at most 30 %.": "Ölçüt: öğrenme aşamasındaki iki dairenin her birinden sonra en az 3 tahmin; tahminlerin ortalaması yıldızlı daireden sonra en az %70, diğerinden sonra en fazla %30.",
        "Your expectations in the test": "Testteki beklentileriniz",
        "Your expectation of a star per distance": "Uzaklığa göre yıldız beklentiniz",
        "Distance from your circle with the star (0) to the other trained circle (6); below it the circle's outer diameter in px. Open squares: the two trained sizes.": "Yıldızlı dairenizden (0) öğrenme aşamasındaki diğer daireye (6) kadar uzaklık; altında dairenin dış çapı (px). İçi boş kareler: öğrenme aşamasındaki iki boyut.",
        // the specification's sentence
        "The curve needs at least three ratings per circle size.": "Eğri için her daire boyutunda en az üç tahmin gerekir.",
        "No complete test.": "Test tamamlanmadı.",
        "Near minus far new sizes": "Yakın − uzak yeni boyutlar",
        "points": "yüzde puan",
        "distances 1, 2 minus 4, 5": "uzaklık 1, 2 − uzaklık 4, 5",
        "Near new sizes (1, 2)": "Yakın yeni boyutlar (1, 2)",
        "Far new sizes (4, 5)": "Uzak yeni boyutlar (4, 5)",
        "No choice in time": "Süre içinde seçim yok",
        "learning phase ": "öğrenme aşaması: ",
        " · test ": " · test: ",
        "These values describe this one run. They are not a diagnosis or a grade.": "Bu değerler yalnızca bu katılımınızı betimler. Bir tanı ya da not değildir."
    })
} satisfies TaskRuntimeCopyEntry
