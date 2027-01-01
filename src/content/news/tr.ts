import { NEWS_CONTACT_EMAIL } from "../../lib/news"

import type { NewsContent } from "./types"

export const content: NewsContent = {
    eyebrow: "Yenilikler",
    title: "Classperiment’te neler yeni?",
    subtitle: "Burada her birkaç haftada bir yenilik oluyor: yeni deneyler, yeni ayarlar, daha iyi bir kontrol paneli. Değişiklikleri bu sayfaya yazıyorum, en yenisi en üstte. Notlar geliştiriciler için değil, derste oturum yönetenler için.",
    update: {
        eyebrow: "Dönem güncellemesi",
        title: "Yılda iki e-posta, fazlası yok",
        body: "Bu sayfaya sürekli bakmak istemiyorsanız: Her dönem başlamadan önce, şubat ya da mart ve ağustos ya da eylül aylarında, bir önceki e-postadan bu yana eklenen her şeyi anlatan kısa bir e-posta gönderiyorum. Reklam yok, hatırlatma yok. Artık almak istemezseniz e-postayı yanıtlamanız yeterli.",
        mailLabel: "Dönem güncellemesini iste",
        feedLabel: "Yenilikler akışı (Atom)",
        howNote: `Düğme, e-posta programınızı konu satırı doldurulmuş olarak açar. Bir şey yazmanız gerekmez, ${NEWS_CONTACT_EMAIL} adresine boş bir e-posta göndermeniz yeterli.`,
        privacyNote: "Adresiniz yalnızca benim posta kutumda kalır. Classperiment hiçbir şey kaydetmez ve adresinizin oturumlarınızla ya da sonuçlarınızla bir ilgisi yoktur."
    },
    entriesTitle: "Ne zaman ne eklendi?",
    fromWishlist: "İstek üzerine eklendi:",
    tryLabel: "Dene"
}
