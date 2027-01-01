import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Letter Search": "Harf arama",
        "Each screen shows one T among several Ls. The T lies on its side.": "Her ekranda birkaç L harfinin arasında bir T harfi vardır. T harfi yan yatmış olarak görünür.",
        "Find the T and decide which way its stem points.": "T harfini bulun ve gövdesinin hangi yönü gösterdiğine karar verin.",
        "Stem points left": "Gövde solu gösteriyor",
        "Press F": "F tuşuna basın",
        "Tap the left button": "Soldaki düğmeye dokunun",
        "Stem points right": "Gövde sağı gösteriyor",
        "Press J": "J tuşuna basın",
        "Tap the right button": "Sağdaki düğmeye dokunun",
        "Answer as quickly as you can without making mistakes.": "Hata yapmadan, olabildiğince hızlı yanıt verin.",
        "A short message appears after a wrong or late answer.": "Yanlış ya da geç verilen yanıttan sonra kısa bir mesaj görünür.",
        "Look at the cross in the middle before each screen.": "Her ekrandan önce ortadaki artı işaretine bakın.",
        "Rest your thumbs on the outer half of the two buttons and hold your phone the same way until the end.": "Başparmaklarınızı iki düğmenin dış yarısına koyun ve telefonunuzu sonuna kadar aynı şekilde tutun.",
        "Keep your fingers on F and J.": "Parmaklarınızı F ve J tuşlarının üzerinde tutun.",
        "There are no breaks.": "Görevde ara yoktur."
    }),
    // the Preview is rewritten with the runner table, so its chip labels
    // ("Stem left/right") live here too
    runner: section({
        "Too slow": "Çok yavaş",
        "One last question": "Son bir soru",
        "In which quarter did the T appear most often?": "T harfi en çok hangi çeyrekte göründü?",
        "Choose that quarter. If you are not sure, guess.": "Ekranın o çeyreğini seçin. Emin değilseniz tahmin edin.",
        "How sure are you?": "Ne kadar eminsiniz?",
        "I guessed": "Tahmin ettim",
        "I had a feeling": "İçimde bir his vardı",
        "I am fairly sure": "Oldukça eminim",
        "Top left quarter": "Sol üst çeyrek",
        "Top right quarter": "Sağ üst çeyrek",
        "Bottom left quarter": "Sol alt çeyrek",
        "Bottom right quarter": "Sağ alt çeyrek",
        "Stem left": "Gövde solda",
        "Stem right": "Gövde sağda"
    }),
    summary: section({
        "Your Advantage, Part 1": "Avantajınız, 1. bölüm",
        "Other quarters minus your frequent quarter": "Diğer çeyrekler − sık çeyreğiniz",
        "Frequent Quarter": "Sık çeyrek",
        "Other Quarters": "Diğer çeyrekler",
        "Part 1": "1. bölüm",
        "Advantage, Part 2": "Avantaj, 2. bölüm",
        "All quarters equally often": "Tüm çeyrekler eşit sıklıkta",
        "Your Frequent Quarter": "Sık çeyreğiniz",
        // exact text node including its trailing space; the quarter name
        // follows in its own span
        "Your answer: ": "Yanıtınız: ",
        "No answer": "Yanıt yok",
        "Top left": "Sol üst",
        "Top right": "Sağ üst",
        "Bottom left": "Sol alt",
        "Bottom right": "Sağ alt",
        "Too many errors for a reliable effect": "Güvenilir bir etki hesaplamak için hata sayısı çok yüksek"
    })
} satisfies TaskRuntimeCopyEntry
