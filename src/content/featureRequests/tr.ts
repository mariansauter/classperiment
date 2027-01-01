import type { FeatureRequestOverlay } from "./types"

export const overlay: FeatureRequestOverlay = {
    areas: {
        memory: {
            label: "Bellek"
        },
        language: {
            label: "Dil"
        },
        learning: {
            label: "Öğrenme ve koşullama"
        },
        decision: {
            label: "Yargı ve karar verme",
            note: "Bu etkilerin çoğunda, bir problemin farklı biçimlerini gören iki grup karşılaştırılır. Bunun için platform özellikleri altında yer alan katılımcılar arası desen gerekir."
        },
        emotion: {
            label: "Duygu ve motivasyon",
            note: "Çoğunlukla duygusal uyaranlarla yapılan bilişsel deneyler. Resimler için lisanslı ya da kendi hazırladığımız bir uyaran seti gerekir. Birkaç duygusal resim seti Creative Commons lisansıyla yayımlandı."
        },
        social: {
            label: "Sosyal biliş"
        },
        attention: {
            label: "Dikkat ve bilişsel kontrol"
        },
        perception: {
            label: "Algı, uzamsal biliş ve nöropsikoloji"
        },
        platform: {
            label: "Platform özellikleri"
        }
    },
    entries: {
        serial_position: {
            title: "Seri konum eğrisi (serbest hatırlama)",
            description: "Bir kelime listesi gösterilir, ardından kelimeler sıra gözetmeden hatırlanır. Listedeki konuma göre hatırlama, öncelik (primacy) ve sonralık (recency) etkilerini gösterir."
        },
        sperling_partial_report: {
            title: "Sperling kısmi rapor yöntemi (ikonik bellek)",
            description: "Bir harf düzeni çok kısa süre gösterilir, sonra bir ipucu tek bir satırı belirtir. Kısmi rapor, tam raporun düşündürdüğünden daha fazla harfin erişilebilir olduğunu gösterir.",
            buildNote: "İki ipucu gecikmesinin karşılaştırması olarak geliştirildi: 3 × 4 harflik bir düzen yaklaşık 50 ms görünür, satırı gösteren ok hemen ya da 1 saniye sonra gelir. Sınıf, doğru konumda bildirilen harfleri karşılaştırır. Tam rapor ve sesli ipuçları henüz yok."
        },
        drm_false_memory: {
            title: "Roediger–McDermott kelime listeleri (sahte anılar)",
            description: "Birbirini çağrıştıran kelimelerden oluşan listeler öğrenilir. Tanıma testinde birçok kişi, hiç gösterilmeyen kritik kelimeyi gördüğünden emindir.",
            buildNote: "Kendi hazırladığımız dört Almanca tema listesiyle geliştirildi. Herkes iki liste öğrenir. Sınıf, hiç gösterilmeyen tema kelimelerini karşılaştırır: listesi öğrenilmiş olanlar ve listesi öğrenilmemiş olanlar."
        },
        schema_scene_memory: {
            title: "Şemaya dayalı sahne belleği",
            description: "Bir sahneye (ofis, mutfak) kısaca bakıldıktan sonra, şemaya uyan nesneler orada olmasalar bile hatırlanır.",
            buildNote: "Kendi hazırladığımız iki ofis resmiyle geliştirildi. Herkes birini 30 saniye görür. Sınıf, resimde olmayan iki tür nesne için yanlış tanımaları karşılaştırır: ofise özgü nesneler ve ofiste beklenmeyen nesneler."
        },
        emotional_memory: {
            title: "Duygusal bellek (kelime listesini tanıma)",
            description: "Öğrenilen tek bir listedeki duygusal ve nötr kelimeler hatırlanır.",
            buildNote: "Tanıma yerine hemen yapılan serbest hatırlama olarak geliştirildi: 36 kelime (orta düzeyde tehditle ilgili 12 kelime, birbiriyle ilişkili 12 alet adı, birbiriyle ilişkisiz 12 nötr kelime), 30 saniyelik bir rakam görevi ve kelimeleri yazmak için 90 saniye. Sınıf, her grupta hatırlanan kelimelerin oranını karşılaştırır. İki nötr grup, anlamsal ilişkililik için kontrol işlevi görür. Duygusal kelimelerin daha iyi hatırlanacağı garanti edilmez. Tanıma testi ve daha uzun bir gecikme henüz yok."
        },
        color_continuous_report: {
            title: "Sürekli renk bildirimi (çalışma belleğinin kesinliği)",
            description: "Renkler akılda tutulur ve sonra bir renk çemberinde yeniden seçilir. Değişim saptama görevinin tamamlayıcısıdır.",
            buildNote: "İki ya da altı renkle geliştirildi. Sınıf, iki bellek yükü için renk çemberindeki ortalama sapmayı karşılaştırır ve hataların 30 derecelik aralıklara göre dağılımını görür. Rastgele yanıt oranı ya da kapasite kestirilmez."
        },
        metamemory_font_size: {
            title: "Üstbellek yanılsaması (yazı boyutu etkisi)",
            description: "Büyük yazılan kelimeler çoğu zaman daha yüksek öğrenme yargıları alır. Daha iyi hatırlanıp hatırlanmadıkları ise o kadar açık değildir.",
            buildNote: "24 Almanca kelimeyle geliştirildi: her kelimeden sonra bir değerlendirme ve sonda bir serbest hatırlama. Sınıf her iki farkı da karşılaştırır."
        },
        proactive_retroactive_interference: {
            title: "İleriye ve geriye dönük bozucu etki",
            description: "İki kelime çifti listesinde ipucu kelimeleri ortaktır (önce A–B, sonra A–C).",
            buildNote: "Karışık listelerle kısa bir uyarlama olarak geliştirildi: 15 çiftlik iki liste birer kez gösterilir (her çift 4 sn), ardından ipucu kelimelerine 20 yanıt yazılır, önce birinci, sonra ikinci liste için. On ipucu kelimesi iki listede de farklı ikinci kelimelerle yer alır, on tanesi karşılaştırma için yalnızca bir listededir. Sınıf, hatırlanan kelimelerin oranını karşılaştırır. Beklenen ana etki geriye dönük bozucu etkidir (birinci liste), ancak açıkça görünmesi için çoğu zaman yaklaşık 30 kişi gerekir. İleriye dönük bozucu etki (ikinci liste) anında hatırlamada genellikle küçüktür. İki etkinin de ortaya çıkacağı garanti edilmez."
        },
        retrieval_induced_forgetting: {
            title: "Geri getirmenin yol açtığı unutma (retrieval-induced forgetting)",
            description: "Kategori–kelime çiftleri öğrenilir. Kategorilerin yarısında kelimelerin yarısı üç kez geri getirilir. Sondaki ipuçlu test, alıştırma yapılan kategorilerin alıştırma yapılmayan kelimelerini, alıştırma yapılmayan kategorilerin karşılaştırma kelimeleriyle karşılaştırır (Anderson, Bjork ve Bjork, 1994 temel alınarak).",
            buildNote: "24 çift, 30 saniyelik gecikme ve kategori ile ilk harften oluşan ipuçlarıyla kısa bir ders uyarlaması. Tek bir sınıf, etkiyi çoğu zaman sıfırdan ayırt edemez."
        },
        semantic_priming_lexical_decision: {
            title: "Sözcüksel karar görevinde anlamsal hazırlama (priming)",
            description: "Kelime mi, uydurma kelime mi? İlişkili bir hazırlayıcı (doktor → hemşire) kararı hızlandırır (Neely, 1977). Uyaranlar SPAML projesinden alınabilir."
        },
        color_word_contingency: {
            title: "Renk–kelime olumsallığını öğrenme",
            description: "Öğrenciler nötr kelimelerde harflerin rengine göre yanıt verir. Her kelime çoğunlukla tek bir renkte görünür ve sık eşleşmelere verilen yanıtlar hızlanır (Schmidt ve ark., 2007).",
            buildNote: "Sonda kısa bir soruyla bu ilişkinin fark edilip edilmediği sorulur."
        },
        valence_contingency: {
            title: "Değerlik olumsallığını öğrenme",
            description: "Anlamsız harf dizileri, çoğunlukla hoş ya da çoğunlukla nahoş kelimeleri haber verir. Sık görülen kombinasyonlara verilen yanıtlar hızlanabilir (Schmidt ve De Houwer, 2012).",
            buildNote: "Kendi hazırladığımız dört harf dizisi ve altı kelimeyle (cihazın diline göre Almanca ya da İngilizce) bir tepki süresi görevi olarak geliştirildi: üç blokta 144 deneme. Temel ölçüm, 2. ve 3. bloklarda seyrek kombinasyonlar için gereken ek süredir. Hatalar ayrı bir eksende gösterilir. Dört soru, her harf dizisinin gerçekte haber verdiği değerliğe göre kodlanır (2019 düzeltmesi). Harf dizilerinin değerlendirilmesindeki değişim ölçülmez (bu bulgu Gast, Richter ve Ruszpel, 2020 çalışmasında tekrarlanmadı). Değerlendirici koşullama ayrı bir görevdir."
        },
        evaluative_conditioning: {
            title: "Değerlendirici koşullama",
            description: "Hoşa giden ya da gitmeyen uyaranlarla eşleştirilen nötr uyaranların değerlendirilmesi değişir.",
            buildNote: "Altı uydurma isim ve kendi hazırladığımız on iki Almanca kelimeyle geliştirildi. İsimler, 48 görünür isim–kelime eşleştirmesinden önce ve sonra değerlendirilir (iki isim hoş, iki isim nahoş, iki isim nötr kelimelerle, sınıf genelinde dengelenmiş). Ardından kelimeler değerlendirilir ve eşleştirmeler hakkında altı soru sorulur. Sınıf, hoş kelimelerle eşleştirilen isimlerdeki değişim ile nahoş kelimelerle eşleştirilenlerdeki değişim arasındaki farkı (hoş − nahoş), üç önce–sonra çizgisini ve kelimelerin kontrolünü görür."
        },
        classical_conditioning: {
            title: "Klasik koşullama",
            description: "Koşullu ve koşulsuz uyaranla edinim ve sönmenin gösterimi, bir telefonun izin verdiği ölçüde.",
            buildNote: "Yalnızca açık beklenti öğrenme olarak geliştirildi: Kendi hazırladığımız iki şekil, çizilmiş bir yıldızı farklı sıklıkta haber verir (biri 16 denemenin 12 tanesinde, diğeri 16 denemenin 4 tanesinde), sonra yıldız ikisinin ardından da gelmez. Öğrenciler her denemede yıldızın gelme olasılığını değerlendirir. Sınıf, altı kısım boyunca iki beklenti eğrisini ve edinimin sonundaki CS+ − CS− farkını görür. Bedensel tepkiler ölçülmez. Fizyolojik koşullama, olayın değerlendirilmesi, ketleme testleri ve olayın şekillerden gerçekten bağımsız olduğu bir grup henüz yok (fizyolojik koşullama planlanmıyor, çünkü bedensel bir ölçüm gerektirir)."
        },
        operant_conditioning: {
            title: "Edimsel koşullama",
            description: "Pekiştirme tarifelerinin yanıt hızını nasıl biçimlendirdiğinin gösterimi.",
            buildNote: "Kendi sembollerimiz ve oyun puanlarıyla iki sabit tarife olarak geliştirildi: sabit oranlı (her 8. basışta bir puan) ve sabit aralıklı (en az 6 sn geçtikten sonraki ilk basışta bir puan). Her tarife, 75 saniyelik dört turda ikişer kez uygulanır. Sınıf, kurala göre basış hızlarını, birinci ve ikinci karşılaşmayı ve 15 saniyelik dilimlerdeki basış sayılarını görür. Öğrenciler kendi birikimli eğrilerini görür. Puanlar programlanmış sonuçlardır, pekiştireç oldukları kanıtlanmış değildir ve klasik eğri biçimleri garanti edilmez. Değişken tarifeler (VR/VI) ayrı bir uyarlama olarak henüz yapılmadı."
        },
        habituation_generalisation: {
            title: "Alışma, duyarlılaşma, ayırt etme ve genelleme",
            description: "İkinci giriş dersindeki temel öğrenme olguları.",
            buildNote: "Geliştirilen bölüm: ayırt etme ve genelleme. Küçük ve büyük bir daireden birinin ardından her zaman yıldız gelir, diğerinin ardından hiç gelmez. Sonra aradaki beş yeni boyut için beklenti değerlendirilir ve sınıf genelleme eğrisini görür. Alışma ve duyarlılaşma, v0.19.5 sürümünde davranışsal bir ölçüm ve karşılaştırma koşullarıyla ayrı bir görev olarak eklendi (bkz. ilgili istek)."
        },
        serial_reaction_time: {
            title: "Dizisel tepki süresi görevi (örtük dizi öğrenme)",
            description: "Tekrarlanan bir konum dizisine verilen yanıtlar, rastgele bir diziye verilenlerden daha hızlı hâle gelir: dizinin farkında olmadan oluşan beceri belleği.",
            buildNote: "İlk sürümden beri katalogda, temel görevlerden biri: Dizisel tepki süresi görevi."
        },
        weather_prediction: {
            title: "Olasılıksal kategori öğrenme (hava tahmini görevi)",
            description: "İpucu kartları yağmuru ya da güneşi belirli bir olasılıkla haber verir. Geri bildirimle, daha sık görülen kategorinin seçilme oranı artabilir.",
            buildNote: "Kendi hazırladığımız dört sembol ve 14 kombinasyonluk bir tabloyla hava tahmini olarak geliştirildi: dört blokta geri bildirimli 112 tahmin. Sınıf, daha sık görülen kategorinin blok başına seçilme oranını kişi başına bir çizgiyle, gerçekleşen hava durumuna göre isabetleri ise ayrı olarak görür. Bilinçli kurallar da etkili olabilir. Görev, örtük belleği tek başına ölçmez."
        },
        iowa_gambling: {
            title: "Iowa Kumar Testi (Iowa Gambling Task)",
            description: "Kazanç ve kayıp yapısı farklı kart desteleri arasında seçimler. Avantajlı destelere yönelme, geri bildirimden öğrenmeyi gösterebilir.",
            buildNote: "“Dört deste” adıyla, puana dayalı kendi ders uyarlamamız olarak geliştirildi: dört nötr deste arasında 100 serbest seçim. Destelerin onar çekilişlik döngülerle ilerleyen kendi puan planları vardır (iki dezavantajlı ve iki avantajlı tür, sık ve seyrek kayıplar). Sınıf, 20 seçimlik bloklarda avantajlı seçimlerin oranını kişi başına bir çizgiyle ve deste türüne göre seçimleri görür. IGT2 materyali, normlar ya da klinik puanlama içermez. Artış beklenebilir, ama garanti değildir."
        },
        risky_lotteries: {
            title: "Riskli piyangolar: riskten kaçınma ve yansıma etkisi",
            description: "Kesin bir tutar ile beklenen değeri aynı olan ve 100 durumun 50, 75 ya da 90 tanesinde sonuç veren bir piyango arasında, hayali kazançlar ve aynı tutardaki kayıplar için yapılan seçimler (Kahneman ve Tversky, 1979 temel alınarak).",
            buildNote: "Birçok kişi kazançlarda kesin tutarı, kayıplarda piyangoyu daha sık seçer. Tek bir sınıf bunu bir fark olarak gösterir, her zaman çoğunluk olarak değil. Kayıptan kaçınma, küçük olasılıklar ve gerçek para kapsam dışındadır."
        },
        multi_attribute_mouselab: {
            title: "Bilgi arayarak çok özellikli karar verme (MouseLab)",
            description: "Birden çok özelliği olan seçenekler. Özellikler, tek tek açılan alanların arkasındadır.",
            buildNote: "Ev arkadaşlarıyla paylaşılan evlerdeki odalar arasında dört seçim olarak geliştirildi: iki kez iki oda, iki kez beş oda arasında. Her odanın dört kapalı bilgisi vardır (kira, yol süresi, büyüklük, ışık) ve bunlar dokunarak ya da tıklayarak açılır. Sınıf, iki ve beş odalı kararlarda bilgilerin ne kadarının açıldığını ve aramanın hangi yönde ilerlediğini görür (Payne arama indeksi, rastgele bir sıra için alacağı değerle birlikte)."
        },
        availability: {
            title: "Bulunabilirlik kestirme yolu",
            description: "Sıklık yargıları, örneklerin akla ne kadar kolay geldiğine bağlıdır.",
            buildNote: "Hatırlama kolaylığı olarak geliştirildi (Schwarz ve ark., 1991 temel alınarak, kısa bir uyarlama). Öğrenciler, seçkisiz atamaya göre kendi günlük yaşamlarından üç ya da sekiz durum hatırlar, ardından kendilerini ve hatırlamanın ne kadar kolay olduğunu değerlendirir. Olayların ne sıklıkta yaşandığı tahmin edilmez."
        },
        representativeness: {
            title: "Temsil edicilik kestirme yolu",
            description: "Olasılık yargıları temel oranlara değil, bir kalıp yargıya olan benzerliğe dayanır (örneğin Linda problemi).",
            buildNote: "İki birleşim ve iki temel oran vakası olarak geliştirildi. Temel oran, 100 kişide 30 ya da 70 olarak seçkisiz atanır."
        },
        anchoring: {
            title: "Çıpalama",
            description: "Rastgele bir sayı, sonraki sayısal tahminleri kendine doğru kaydırır.",
            buildNote: "Düşük ya da yüksek çıpalara seçkisiz atamayla, dört tahmin sorusu olarak geliştirildi."
        },
        illusory_truth: {
            title: "Yanıltıcı doğruluk etkisi",
            description: "Daha önce görülen ifadeler, yeni olanlara göre daha büyük olasılıkla doğru sayılır.",
            buildNote: "Astronomiyle ilgili 24 Almanca ifadeyle geliştirildi: 12 ifade önce ilgi çekicilik, ardından 24 ifadenin tümü doğruluk açısından değerlendirilir. Sınıf, tekrarlanan ve yeni yanlış ifadeleri karşılaştırır, doğru ifadeleri ayrı görür ve sonuçlar gösterildikten sonra bilgilerin doğrusuna bakar."
        },
        mere_exposure: {
            title: "Salt maruz kalma etkisi",
            description: "Tekrar tekrar gösterilen uyaranlar, yeni olanlardan daha çok beğenilir.",
            buildNote: "Kendi hazırladığımız on iki soyut şekille geliştirildi. Herkes bunların dördünü sekiz kez, dördünü iki kez görür, dördünü hiç görmez, sonra on ikisini de değerlendirir. Hangi şeklin hangi sıklıkta gösterildiği, üç materyal düzeniyle dengelenir. Sınıf, önceden sekiz kez gösterilen şekillerle hiç gösterilmeyenlerin beğenilmesini karşılaştırır."
        },
        assumed_similarity: {
            title: "Varsayılan benzerlik",
            description: "İnsanlar, başkalarının tutum ve tercihlerinin kendilerininkine gerçekte olduğundan daha çok benzediğini varsayar.",
            buildNote: "Günlük tercihlerle ilgili dört soruyla yanlış uzlaşı etkisi olarak geliştirildi. Öğrenciler, A ve B seçenekleri arasında kendi seçimlerini yaptıktan sonra derstekilerin ne kadarının A seçeneğini seçtiğini tahmin eder. Sınıf her soruda, A seçeneğini seçenlerin tahminlerini B seçeneğini seçenlerinkiyle karşılaştırır. Gözlenen oran bir çizgiyle gösterilir."
        },
        framing_loss_aversion: {
            title: "Çerçeveleme ve kayıptan kaçınma (Asya hastalığı problemi)",
            description: "Aynı seçenekler kazanç ya da kayıp olarak anlatıldığında farklı seçimlere yol açar.",
            buildNote: "Kazanç ya da kayıp ifadesine seçkisiz atamayla, riskli seçimde çerçeveleme olarak geliştirildi. Kayıptan kaçınmanın kendisi ilerideki bir modüle bırakıldı."
        },
        endowment: {
            title: "Sahiplik etkisi",
            description: "Bir eşyanın sahibi, onun için başkalarının ödemeye hazır olduğundan daha fazlasını ister.",
            buildNote: "Tarayıcıda varsayımsal değer biçme olarak geliştirildi. Her öğrenci aynı defteri sattığını ya da satın aldığını hayal eder. Sınıf medyan fiyatları karşılaştırır ve her yanıt türünün sayısını role göre görür. Gerçek eşyalarla yapılan biçim (gerçekten hediye edilen defter ve kalemleri elde tutmak ya da değiştirmek) ve salt sahiplik (mere ownership) için ayrı bir beğeni ölçümü ilerideki modüllere bırakıldı."
        },
        temporal_discounting: {
            title: "Gecikme indirimi (temporal discounting)",
            description: "Hemen alınacak küçük bir ödül ile daha sonra alınacak büyük bir ödül arasında seçimler ve sınıfın indirim eğrisi."
        },
        expected_value_paradoxes: {
            title: "Beklenen değer paradoksları ve geçişsiz seçimler",
            description: "Tercihlerin “beklenti × değer” ilkesine uymadığı ya da geçişsiz olduğu seçim problemleri (örneğin Allais paradoksu).",
            buildNote: "İki ayrı görev olarak geliştirildi. “İki seçim”: bir anlama sorusu ve iki varsayımsal piyango seçimiyle Allais paradoksu. Sınıf, 3 × 3 yanıt birleşimini, klasik örüntüyü (A ve D), ters yöndeki değişimi (B ve C) ve beklenen para değerlerinden önce aynı 100 durum üzerinden yapılan açıklamayı görür. “Tekrarlanan ikili seçimler”: Tversky’nin (1969) çalışmasına dayanan ayrı geçişsizlik görevi."
        },
        transitive_reasoning: {
            title: "Geçişli akıl yürütme",
            description: "Sıralı ilişkilerden çıkarımlar (A, B kişisinden uzun; B, C kişisinden uzun) ve tepki sürelerinde sembolik uzaklık etkisi.",
            buildNote: "Altı uydurma isimle geçişli çıkarım olarak geliştirildi. Yalnızca komşu çiftler, bir öğrenme ölçütüne ulaşılana kadar geri bildirimle öğrenilir. Ardından çalışılmamış iç çiftler geri bildirim olmadan sınanır. Sınıf, iç çiftlerdeki doğruluğu ölçüte ulaşan ve ulaşmayan gruplara göre, sıra uzaklığını ve bir süre karşılaştırmasını görür."
        },
        wason_selection: {
            title: "Wason seçim görevi",
            description: "Dört kart ve bir kural: Kuralı sınamak için hangi kartlar çevrilmelidir?",
            buildNote: "Sabit sırayla iki problem olarak geliştirildi: önce seçim görevinin klasik sesli harf kuralı (Wason, 1966), burada ders kitaplarında sık kullanılan E, K, 4 ve 7 kartlarıyla, sonra aynı “ise” yapısında, Griggs ve Cox (1982) temel alınarak hazırlanan bir içecek kuralı (“Bir kişi bira içiyorsa en az 18 yaşında olmalıdır”). Sonda, görevin önceden bilinip bilinmediği sorulur. Sınıf, tam olarak gerekli iki kartı seçenlerin oranını, hangi kartların seçildiğini ve iki kural arasındaki farkı, bu yanıta göre ayrılmış olarak da görür. Problem sırasında sayfa 5 saniye ya da daha uzun süre gizli kaldıysa yanıt sınıf sonucunda sayılmaz. Öğrenciler görevle henüz bir derste karşılaşmadığı sürece güvenilir sonuç verir."
        },
        emotional_stroop: {
            title: "Duygusal Stroop görevi",
            description: "Olumsuz ve nötr kelimelerde harflerin rengine göre yanıt verilir.",
            buildNote: "Yalnızca kelimelerle, dört renk alanı olan duygusal Stroop görevi olarak geliştirildi: dört blokta 96 renk yanıtı. Her blokta, kendi hazırladığımız ve norm çalışması yapılmamış altı kelimelik bir set kullanılır (iki set olumsuz ya da tehditle ilgili kelime, iki set nötr nesne adı). Blok sırası dengelenir. Dili Almanca olan cihazlarda Almanca kelimeler, diğerlerinde aynı yapıda İngilizce kelimeler görünür. Sınıf, iki kelime grubunun tepki sürelerini kişi başına bir çizgiyle ve aralarındaki farkı görür. Kısa bir sınıf oturumunda bu fark küçük olabilir ya da hiç çıkmayabilir. Yüz–kelime ve resim biçimleri henüz yok."
        },
        emotional_dot_probe: {
            title: "Duygusal nokta izleme görevi (dot probe)",
            description: "Duygusal ya da nötr bir uyaranın bulunduğu yerde bir hedef belirir. Tepki süresi farkı, dikkat yanlılığı olarak yorumlanır.",
            buildNote: "“İki kelime ve bir nokta” adıyla, kelime çiftleriyle bir yöntem gösterimi olarak geliştirildi: aynı uzunlukta bir olumsuz ve bir nötr kelime, ardından birinin yerinde bir nokta, iki blokta 96 deneme. Sınıf tepki sürelerini, kişisel farkları ve iki bloğun değerlerini birbiriyle karşılaştırır, çünkü bu tür fark puanlarının güvenirliğinin düşük olduğu bilinir. Tanı koymaz, bir etkinin ortaya çıkacağı da garanti edilmez. Resim ve yüz biçimleri henüz yok."
        },
        emotional_attentional_blink: {
            title: "Duygusal uyaranlarla dikkat kırpması (attentional blink)",
            description: "İkinci hedefin duygusal ya da nötr olduğu bir dikkat kırpması görevi.",
            buildNote: "“Vurgulanan iki kelime” adıyla kelimelerle geliştirildi: 18 kelimelik hızlı bir dizide iki parlak hedef. İkinci hedef, birinciden 3 ya da 8 konum sonra gelen olumsuz duygusal ya da nötr bir kelimedir. Her hedef sonda dört seçenekten seçilir. Sınıf, birinci kelime doğruyken ikinci kelimenin doğruluğunu iki lag değerinde karşılaştırır (olumsuz − nötr). Almanca ve İngilizce kelime listelerini kendimiz hazırladık, norm çalışması yapılmadı. Duygusal kelimelerin avantajlı olup olmadığı ve bunun lag ile değişip değişmediği açık bir sorudur. Resimli biçim ve duygusal çeldirici (emotion-induced blindness) henüz yok."
        },
        emotional_visual_search: {
            title: "Duygusal yüzlerle görsel arama",
            description: "Başka yüzler arasında bir yüzü arama.",
            buildNote: "“Yüz orada mı?” adıyla, kendi çizdiğimiz üç şematik yüz sembolüyle geliştirildi: nötr yüzler arasında dostça ya da kızgın görünen bir hedef, 4 ya da 8 yüz, hedef var ya da yok. Sınıf, iki sembolün arama sürelerini karşılaştırır. Semboller ağzın eğriliği ve kaşların yönü bakımından farklıdır. Bu yüzden bir farkın yönü bu çizime ait bir gözlemdir, tehdidin ya da dostça ifadenin genel bir avantajı değildir. Yüz fotoğraflı biçim (hakları alınmış, kimlikleri ve görüntü özellikleri denkleştirilmiş) henüz yok."
        },
        approach_avoidance: {
            title: "Yaklaşma–kaçınma görevi",
            description: "Olumlu ve olumsuz uyaranlar yaklaştırılır ya da uzaklaştırılır.",
            buildNote: "Tuşlarla ya da dokunarak yapılan bir kelime görevi olarak geliştirildi. Olumlu ve olumsuz kelimeler, iki kısım arasında değişen bir kurala göre yaklaştırılır (büyür) ya da uzaklaştırılır (küçülür). Sınıf, iki kuraldaki hızı karşılaştırır. Resimsiz ve kumanda kolu (joystick) olmayan bir ekran uyarlamasıdır: Yakınlaştırma, çekme ya da itme hareketinin yerini tutar ve kurallar arasında bir fark çıkacağı garanti edilmez. Resimli ya da kumanda kollu biçim henüz yok."
        },
        affective_priming: {
            title: "Duygusal (değerlendirici) hazırlama",
            description: "Art arda, olumlu ya da olumsuz değerlik taşıyan iki uyaran: kelime ya da resim. Birincisinin değerliği aynıysa ikincisi daha hızlı olumlu ya da olumsuz olarak sınıflandırılır.",
            buildNote: "Kelimelerle geliştirildi: sabit bir Almanca kelime seti kullanılır, tuş atamaları sınıf genelinde dengelenir."
        },
        iat: {
            title: "Örtük Çağrışım Testi (IAT)",
            description: "Birleştirilmiş kategorilerle gruplama (Greenwald ve ark., 1998). İki eşleştirme arasındaki tepki süresi farkı IAT etkisidir.",
            buildNote: "Çiçekler ve böceklerle geliştirildi: sabit bir Almanca kelime setiyle yedi kısımlık standart yöntem, hata düzeltmeli D puanı. Başlangıç sırası ve taraflar sınıf genelinde dengelenir."
        },
        affect_misattribution: {
            title: "Duygunun yanlış atfedilmesi yöntemi (AMP)",
            description: "Kısa süre gösterilen bir resmin ardından, hoş ya da nahoş olarak değerlendirilen nötr bir sembol gelir. Resmin değerliği bu değerlendirmeyi etkiler (Payne ve ark., 2005).",
            buildNote: "24 OASIS fotoğrafı, nötr hazırlayıcı olarak gri bir kare ve kendi hazırladığımız 68 soyut sembolle geliştirildi: 60 yargı ve sınıfın olumlu, gri ve olumsuz hazırlayıcılardan sonraki “hoş” yargılarının oranları."
        },
        oddball: {
            title: "Oddball görevi",
            description: "Sık görülen standart uyaranlar arasında seyrek bir hedef. Seyrek olaya verilen yanıtlar genellikle daha yavaştır ve daha sık yanlıştır.",
            buildNote: "Davranışsal, iki seçenekli bir görev olarak geliştirildi: Kare ve eşkenar dörtgenin her biri için ayrı bir tuş vardır. Her bölümde şekillerden biri seyrektir, ikinci bölümde diğeri. Böylece aynı şekil hem seyrek hem sık olduğunda karşılaştırılır. EEG yok (P300 yok). Seyrek uyaranların daha uzun sürüyor gibi görünmesi (zamansal oddball etkisi) göreve dâhil değildir."
        },
        response_priming: {
            title: "Oklarla tepki hazırlama (response priming)",
            description: "Büyük bir hedef oktan hemen önce küçük bir ok kısa süre parlar. Küçük ok aynı yönü gösterdiğinde büyük oka göre verilen yanıt, ters yönü gösterdiğinde verilenden daha hızlıdır. Bu çoğu zaman, çizgilerden oluşan bir desen küçük oku zor görünür kıldığında bile geçerlidir.",
            buildNote: "Classperiment için çizilen çift oklar ve çizgi desenleriyle geliştirildi: görünen küçük oklar ve maskelenen küçük oklar. Maskelenenlerde büyük ok desenle birlikte ya da keşif amacıyla desenden sonra gelir. Desenden sonra geldiğinde fark tersine dönebilir (negatif uyumluluk etkisi). Kısa bir tanıma bölümü, küçük okların ne kadar görünür olduğunu gösterir."
        },
        prior_entry: {
            title: "Öncelikli giriş (prior entry): zamansal sıra ve eş zamanlılık yargıları",
            description: "İki şekil neredeyse aynı anda görünür. Biri, hemen önce kısa süre işaretlenen bir kutunun içindedir. İşaretlenen şekil çoğu zaman önce gelmiş gibi görünür.",
            buildNote: "Aynı görüntülerle iki yoldan ölçülür: hangi şeklin önce geldiği (zamansal sıra yargısı) ve ikisinin aynı anda gelip gelmediği (eş zamanlılık yargısı). İkisi, kayma için farklı kestirimler verebilir. Yalnızca görseldir. İşaret, sırayı haber vermez."
        },
        inattentional_blindness: {
            title: "Dikkatsizlik körlüğü",
            description: "Tek bir renkteki hareketli şekillerin bir alanın kenarına kaç kez değdiği sayılırken, birçok kişi göz önündeki beklenmedik bir nesneyi fark etmez.",
            buildNote: "Most ve ark. (2001) çalışmasındaki düzen temel alınarak, kendi hareketli şekillerimizle geliştirildi. Sınıfın yarısı bir rengin, diğer yarısı öbür rengin şekillerini sayar. Sınıf, her grupta kaç kişinin nesneyi fark ettiğini karşılaştırır."
        },
        change_blindness: {
            title: "Değişim körlüğü (titreşim paradigması)",
            description: "Bir sahne, değiştirilmiş biçimiyle dönüşümlü olarak gösterilir (bir nesne kaybolur ve yeniden görünür). Arada kısa süreli gri bir boş ekran vardır ya da yoktur. Boş ekran varken değişikliği bulmak genellikle saniyeler sürer, boş ekran yokken değişiklik hemen göze çarpar.",
            buildNote: "Kendi çizdiğimiz on iki sahneyle geliştirildi. Ana nesnelerde ve ikincil ayrıntılarda yapılan değişiklikler betimsel olarak karşılaştırılır."
        },
        psychological_refractory_period: {
            title: "Psikolojik refrakter dönem (PRP)",
            description: "Hızla art arda gelen iki görev: önce bir şekil, sonra bir ok, her biri ayrı bir elle yanıtlanır. Aradaki süre kısaldıkça ikinciye verilen yanıt yavaşlar. Bu, ikili görev performansının merkezi darboğazıdır.",
            buildNote: "İki görsel görevle geliştirildi. Sesli bir biçimi yok."
        },
        posner_central_arrow: {
            title: "Merkezi okla Posner ipucu görevi (içsel dikkat)",
            description: "Çevresel parlama yerine merkezi bir okun kullanıldığı Posner ipucu görevi. Amaç, dikkatin refleksif kaymalarının yanında istemli (içsel) kaymalarını da göstermektir.",
            buildNote: "Posner ipucu görevinin bir ayarı olarak geliştirildi (İpucu türü: Merkezi (ok)). Artı işareti, yanıt verilene kadar ekranda kalan bir oka dönüşür. 64 deneme vardır, nötr deneme yoktur ve yönerge kuralı açıklar. Çevresel parlama varsayılan ayar olarak kalır. Oklu oturumlar sıralamalara girmez ve parlamayla karşılaştırılmaz."
        },
        snarc: {
            title: "SNARC etkisi",
            description: "Rakamlar için sol ve sağ tuşla teklik–çiftlik yargıları. Diğer tarafla karşılaştırıldığında küçük sayılara solda, büyük sayılara sağda daha hızlı yanıt verilir, sanki sayılar zihinsel bir sayı doğrusu üzerinde diziliymiş gibi.",
            buildNote: "1–9 arası rakamlarla (5 hariç) geliştirildi: tarafların yer değiştirdiği iki yarıda 160 yargı (F ve J tuşları ya da telefonda iki başparmak), kişi başına ve sınıf ortalaması olarak SNARC eğimi. El tercihi ve okuma yönü sorulmaz."
        },
        redundant_target: {
            title: "Hedef artıklığı etkisi (redundant target effect)",
            description: "Tek bir noktaya ya da aynı anda iki noktaya basit tepkiler. İki noktaya biraz daha hızlı yanıt verilir.",
            buildNote: "Katalogdaki adı: Noktaya tepki görevi."
        },
        gabor_psychophysics: {
            title: "Gabor desenleri (kontrast ve yönelim eşikleri)",
            description: "Gabor desenleriyle psikofiziksel merdiven yöntemi: sınıfın algılama ya da ayırt etme eşiği.",
            buildNote: "Sabit kontrast düzeyleriyle geliştirildi: %1 ile %32 arasında altı nominal görüntü kontrastı, sola ya da sağa eğik, kısa süre gösterilen 60 desen ve %50 ve %75 çizgileriyle sınıfın doğru yanıt eğrisi. Yönelim eşiği (iyi görünen bir kontrastta küçük açılar) ve uyarlanabilir merdiven yöntemi henüz yok."
        },
        visual_masking: {
            title: "Görsel maskeleme",
            description: "Bir hedefin ardından değişen gecikmelerle bir maske gelir. Tanımanın bu aralığa göre nasıl değiştiği incelenir.",
            buildNote: "Geriye dönük desen maskesi olarak geliştirildi: dört yönden birinde kısa süre gösterilen bir T, T kaybolduktan 0, 50 ya da 150 ms sonra aynı yerde beliren, uygulamanın oluşturduğu bir çizgi maskesi ve maskesiz bir kontrol koşulu. Sınıf, doğru tanımaları karşılaştırır. İleriye dönük maskeleme ve metakontrast henüz yok."
        },
        line_bisection: {
            title: "Çizgi bölme (pseudoneglect)",
            description: "Dokunmatik ekranda yatay çizgilerin ortası işaretlenir. Sağlıklı kişiler hafifçe sola sapar.",
            buildNote: "“Ortayı işaretleme” adıyla geliştirildi: sabit bir alanda, iki konumda, üç uzunlukta 24 çizgi. Her çizgi tek bir tıklama ya da dokunuşla işaretlenir (fare, dokunmatik yüzey, kalem ya da parmak), “Hazır” düğmesi sırayla solda ve sağda görünür. Sınıf, herkesin yönlü sapmasını çizgi uzunluğunun yüzdesi olarak sıfır çizgisinin çevresinde, ayrıca sınıf ortalamasını, üç uzunluğu ve mutlak sapmayı görür. Klavyeli bir biçim (kendi başlangıç noktası olan bir kaydırıcı) henüz yok."
        },
        cancellation_task: {
            title: "İşaretleme görevi (cancellation task)",
            description: "Çeldiriciler arasındaki tüm hedefler bulunur ve üstleri çizilmek yerine dokunularak işaretlenir. Arama yolu ve atlamalar, ihmal (neglect) testlerindeki gibi görülür.",
            buildNote: "“Çemberleri işaretleme” adıyla geliştirildi: kendi hazırladığımız iki alanda Landolt halkasına benzer 60’ar çember (hedefler, üstü açık olan 20 çember). Her hedefe ve her işarete bir kez dokunulur ya da tıklanır, yeniden işaretlemeler ayrı sayılır. Sınıf isabet oranlarını, soldaki ve sağdaki atlamaları, aramaya başlanan tarafı ve bir hücre haritasını görür. Her öğrenci kendi numaralı seçim yolunu görür (göz hareketi yolu değildir). Klinik bir test formu ve normlar içermez. Öğrencileri de zorlayan daha güç bir test olan Sensitive Neglect Test (Reinhart, Leonhard ve Kerkhoff, 2016) buna dâhil değildir."
        },
        rotation_error_by_angle: {
            title: "Zihinsel döndürme: açıya göre hata oranı",
            description: "Döndürme görevleri açıya göre medyan tepki süresini ve eğimi veriyor. Hata oranı da açıya göre verilmeli.",
            buildNote: "Her iki döndürme görevi de artık açıya göre hataları gösteriyor: sonuç sayfasında; kontrol panelinde ve perdede, TS eğrisinin altındaki bir grafikte; CSV dosyasında ise her kişi için ayrı ayrı."
        },
        between_subjects: {
            title: "Katılımcılar arası desenler",
            description: "Bir oturumdaki öğrencilerin bir görevin iki ya da daha fazla biçimine seçkisiz atanması ve grupların kontrol panelinde karşılaştırılması.",
            buildNote: "İlk olarak çerçeveleme görevinde kullanıldı. Sunucu, diğer yeni görevlerin materyal biçimlerini ve sıralarını da dengeler."
        },
        digit_span_two_per_length: {
            title: "Sayı uzamı: her uzunlukta iki dizi",
            description: "Sayı uzamı testinin standart yönteminde olduğu gibi her dizi uzunluğunu iki kez sunma seçeneği."
        },
        results_by_device: {
            title: "Sonuçlar birlikte ya da cihaza göre",
            description: "Kontrol paneli, sınıf sonuçlarını birlikte ya da dizüstü/masaüstü bilgisayar ve akıllı telefon için ayrı ayrı gösterir. Bunun için her cihaz grubunda en az beş kullanılabilir katılım gerekir."
        },
        laptop_large_view: {
            title: "Dizüstü bilgisayarda görevler için daha geniş alan",
            description: "Yönerge, görev alanı ve sonuçlar dizüstü bilgisayar ekranının genişliğini kullanır.",
            buildNote: "Bir görevin uyaran boyutları, uzaklıkları ve süreleri sabit kalır. Deneyi bunlar tanımladığı için pencereyle birlikte ölçeklenmezler."
        },
        habituation_sensitisation: {
            title: "Alışma ve duyarlılaşma",
            description: "Temel öğrenme olguları isteğinin açık kalan bölümü, ek cihaz gerektirmeyen davranışsal bir ölçüm olarak geliştirildi: Kenarda görünen ve görevle ilgisi olmayan bir şekil, ortadaki küçük oka göre verilen yanıtı ne kadar yavaşlatır?",
            buildNote: "1. bölümde aynı şekil tekrarlanır (sınıf yavaşlamanın azaldığını görür, bunda zamanlamadan gelen bir kazanç da olabilir). 2. bölümde yeni yerlerde yeni bir şekil gelir (uyarana özgülük). 3. bölümde tanıdık şekilden önce gelen büyük ve küçük zararsız birer leke karşılaştırılır (keşif amaçlı, görev alışmanın bozulmasını duyarlılaşmadan ayıramaz). Fizyolojik ölçüm, ses, irkiltici uyaran, kendiliğinden geri gelme ve uzun süreli alışma yoktur."
        }
    }
}
