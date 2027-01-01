import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    // the runner, the result and the panel take their texts from the
    // material in the device's language (mouselabSearchMaterials.ts);
    // these are the instructions and the preview, verbatim from the
    // specification (lower-case du).
    // tests/mouselabSearch.test.ts checks that no German table changes a
    // text of the German material
    instructions: section({
        "Choosing a room": "Oda seçme",
        "Imagine you are looking for a room in a shared flat. You are about to make four decisions between rooms. Each room has four details: rent per month in € (bills included), travel time to the university in minutes, room size in m² and light from 1 (dark) to 5 (very bright). The details are covered. Tap or click a field to uncover it; it stays open until you open another field. Look at as many or as few details as you like, then choose the room you would take. There is no right or wrong choice and no time limit. The rooms and amounts are made up.": "Ev arkadaşlarıyla paylaşılan bir evde oda aradığınızı düşünün. Birazdan odalar arasında dört karar vereceksiniz. Her oda için dört bilgi var: aylık kira (€, faturalar dâhil), üniversiteye ulaşım süresi (dakika), oda büyüklüğü (m²) ve 1 (karanlık) ile 5 (çok aydınlık) arasında ışık düzeyi. Bilgiler kapalıdır. Açmak için bir alana dokunun ya da tıklayın; başka bir alan açana kadar açık kalır. İstediğiniz kadar çok ya da az bilgiye bakın, ardından tutacağınız odayı seçin. Doğru ya da yanlış seçim yoktur, süre sınırı da yoktur. Odalar ve tutarlar gerçek değildir.",
        "Tap or click a grey field to see the detail; tapping it again closes it. Then choose the room's letter below and tap Save choice. With a keyboard: Tab takes you into the grid, the arrow keys move between fields, Enter or Space opens one.": "Bilgiyi görmek için gri bir alana dokunun ya da tıklayın; aynı alana yeniden basarsanız kapanır. Sonra aşağıdan odanın harfini seçip “Seçimi kaydet” düğmesine basın. Klavyeyle: Tab tuşuyla tabloya girilir, yön tuşlarıyla alanlar arasında geçilir, Enter ya da boşluk tuşuyla alan açılır.",
        "How to respond": "Nasıl yanıt verilir?",
        "One practice round, then four decisions": "Bir alıştırma, ardından dört karar"
    }),
    // the preview on the instructions page (the café board, Café A · Price open)
    runner: section({
        // the interface texts the material module holds (mouselabSearchMaterials.ts): German from here since v0.23; the details, values, places and questions stay material
        "First you practise with two cafés.": "Önce iki kafeyle alıştırma yaparsınız.",
        "Start practice": "Alıştırmayı başlat",
        "Skip task": "Görevi atla",
        "Practice": "Alıştırma",
        "Tap or click a grey field to see the detail.": "Bilgiyi görmek için gri bir alana dokunun ya da tıklayın.",
        "In practice: first open a field, then choose and save.": "Alıştırmada: Önce bir alan açın, sonra seçip kaydedin.",
        "Save choice": "Seçimi kaydet",
        "The practice is over. Next come four decisions between rooms in a shared flat. The fields work as in the practice.": "Alıştırma bitti. Şimdi, ev arkadaşlarıyla paylaşılan evlerdeki odalar arasında dört karar var. Alanlar alıştırmadaki gibi açılır.",
        "Start the decisions": "Kararları başlat",
        "Decision 1 of 4": "Karar 1 / 4",
        "Decision 2 of 4": "Karar 2 / 4",
        "Decision 3 of 4": "Karar 3 / 4",
        "Decision 4 of 4": "Karar 4 / 4",
        "Grid with 2 rooms and four details. Arrow keys move between the fields, Enter or Space opens one.": "Tablo: 2 oda ve dört bilgi. Yön tuşlarıyla alanlar arasında geçilir, Enter ya da boşluk tuşuyla alan açılır.",
        "Grid with 5 rooms and four details. Arrow keys move between the fields, Enter or Space opens one.": "Tablo: 5 oda ve dört bilgi. Yön tuşlarıyla alanlar arasında geçilir, Enter ya da boşluk tuşuyla alan açılır.",
        "Grid with two cafés and two details. Arrow keys move between the fields, Enter or Space opens one.": "Tablo: iki kafe ve iki bilgi. Yön tuşlarıyla alanlar arasında geçilir, Enter ya da boşluk tuşuyla alan açılır.",
        "Done – thank you! Your choices have been saved.": "Bitti, teşekkürler! Seçimleriniz kaydedildi.",
        "End task": "Görevi bitir",
        "End the task? Your choices so far will then not count towards the class result.": "Görev bitirilsin mi? Bitirirseniz şimdiye kadarki seçimleriniz sınıf sonucuna dâhil edilmez.",
        "Keep going": "Devam et",
        "End": "Bitir"
    }),
    // the interface texts the material module holds (mouselabSearchMaterials.ts): German from here since v0.23; the details, values, places and questions stay material
    summary: section({
        "Information search (Mouselab)": "Bilgi arama (Mouselab)",
        "You skipped the task; there are no values.": "Görevi atladınız; gösterilecek değer yok.",
        "Fields opened with 2 rooms": "Açılan alanlar (2 oda)",
        "Fields opened with 5 rooms": "Açılan alanlar (5 oda)",
        "Difference 5 − 2 rooms": "Fark: 5 − 2 oda",
        "Search index with 2 rooms": "Arama indeksi (2 oda)",
        "Search index with 5 rooms": "Arama indeksi (5 oda)",
        "Openings in total": "Toplam açma sayısı",
        "points": "yüzde puan",
        "Your search in your first decision with five rooms": "Beş odalı ilk kararınızdaki aramanız",
        "Chosen: room A": "Seçilen oda: A",
        "Chosen: room B": "Seçilen oda: B",
        "Chosen: room C": "Seçilen oda: C",
        "Chosen: room D": "Seçilen oda: D",
        "Chosen: room E": "Seçilen oda: E",
        "The numbers show the order in which you first opened the fields. You did not open the grey fields.": "Sayılar, alanları ilk kez hangi sırayla açtığınızı gösterir. Gri alanları açmadınız.",
        "In at least one decision you chose without opening a field. Your values therefore do not count towards the class's main value; your decisions appear only in the table of search extent.": "En az bir kararda hiçbir alan açmadan seçim yaptınız. Bu yüzden değerleriniz sınıfın ana değerine dâhil edilmez; kararlarınız yalnızca arama kapsamı tablosunda yer alır.",
        "You ended the task early. Your values do not count towards the class result.": "Görevi erken bitirdiniz. Değerleriniz sınıf sonucuna dâhil edilmez.",
        "This was a repeat on the same device; it does not count towards the class result.": "Bu görevi aynı cihazda tekrarladınız; bu katılım sınıf sonucuna dâhil edilmez.",
        "For every decision, what was saved is which fields you opened, in which order, for how long and with what (mouse, finger, pen or keyboard), how long the decision took, whether the page was hidden meanwhile and which room you chose; from the practice only the number of openings. The rooms were made up; there was no right choice.": "Her karar için şunlar kaydedildi: hangi alanları, hangi sırayla, ne kadar süre ve neyle (fare, parmak, kalem ya da klavye) açtığınız, kararın ne kadar sürdüğü, bu sırada sayfanın gizlenip gizlenmediği ve hangi odayı seçtiğiniz. Alıştırmadan yalnızca açma sayısı kaydedildi. Odalar gerçek değildi; doğru bir seçim yoktu.",
        "Board S1 (5 rooms)": "Tablo S1 (5 oda)",
        "Board S2 (5 rooms)": "Tablo S2 (5 oda)",
        "Board L1 (5 rooms)": "Tablo L1 (5 oda)",
        "Board L2 (5 rooms)": "Tablo L2 (5 oda)",
        "Room 1": "Oda 1",
        "Room 2": "Oda 2",
        "Room 3": "Oda 3",
        "Room 4": "Oda 4",
        "Room 5": "Oda 5",
        "chosen": "seçildi",
        "Share of persons who opened the field at least once; the positions were mixed for each person.": "Alanı en az bir kez açan kişilerin oranı; yerler her kişi için ayrı karıştırıldı.",
        "No data yet.": "Henüz veri yok."
    }, {
        // a label glued to the index ("random order: +0.12")
        "random order: ": "rastgele sıra: "
    })
} satisfies TaskRuntimeCopyEntry
