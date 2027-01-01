import { section, type TaskRuntimeCopyEntry } from "../types"

// The card descriptions for screen readers (aria-labels of the key cards,
// the card to sort and the preview) are English sentences assembled in
// cardSortingLogic.ts; since v0.23 their German comes from the substring
// pairs of the runner below (cardSortingLogic.ts applies them for German, the
// DOM rewrite for a further language): one pair per description, because
// gender and plural depend on the whole phrase, and one per frame
export default {
    instructions: section({
        "Card Sorting": "Kart eşleme",
        "Four key cards lie in a row. Below them, one new card appears at a time.": "Ekranda yan yana dört anahtar kart durur. Altlarında her seferinde yeni bir kart görünür.",
        "Put each new card on the key card where you think it belongs.": "Her yeni kartı, ait olduğunu düşündüğünüz anahtar kartın üzerine koyun.",
        "We cannot tell you how to match the cards. After each card you only see whether you were right or wrong. Use that to get as many cards right as possible.": "Kartların nasıl eşleneceğini size söyleyemeyiz. Her karttan sonra yalnızca yanıtınızın doğru mu yanlış mı olduğunu görürsünüz. Bundan yararlanarak olabildiğince çok kartı doğru eşleyin.",
        "Tap the key card.": "Anahtar karta dokunun.",
        "Click the key card or press 1–4.": "Anahtar karta tıklayın ya da 1–4 tuşlarından birine basın.",
        "Take your time: only correct sorting counts, not speed.": "Acele etmeyin: Hız değil, yalnızca doğru eşleme sayılır.",
        "If you do not answer for ": "Yanıt vermeden ",
        " seconds, the next card appears.": " saniye geçerse sonraki kart gelir.",
        "In the practice round every card is identical to one key card. Put it on its twin.": "Alıştırmada her kart, anahtar kartlardan birinin aynısıdır. Kartı aynısının üzerine koyun.",
        "At most ": "En fazla ",
        " cards. The task ends on its own.": " kart gösterilir. Görev kendiliğinden biter."
    }),
    runner: section(
        {
            "Key cards": "Anahtar kartlar",
            // the instructions say "richtig oder falsch"; the shared entry
            // (practice feedback of other tasks) says "Korrekt"
            "Correct": "Doğru",
            "Wrong": "Yanlış",
            "No response": "Yanıt yok"
        },
        {
            // the frames: "Key card 2: two green stars", "Card to sort: one
            // red triangle", "Example: key cards one red triangle, two green
            // stars, three yellow crosses, four blue circles; card to sort:
            // two red circles" (the list joined with ", ")
            "Key card ": "Anahtar kart ",
            "Card to sort: ": "Eşlenecek kart: ",
            "Example: key cards ": "Örnek: anahtar kartlar ",
            "; card to sort: ": "; eşlenecek kart: ",
            // every card: number, colour and shape
            "one red triangle": "bir kırmızı üçgen",
            "two red triangles": "iki kırmızı üçgen",
            "three red triangles": "üç kırmızı üçgen",
            "four red triangles": "dört kırmızı üçgen",
            "one green triangle": "bir yeşil üçgen",
            "two green triangles": "iki yeşil üçgen",
            "three green triangles": "üç yeşil üçgen",
            "four green triangles": "dört yeşil üçgen",
            "one yellow triangle": "bir sarı üçgen",
            "two yellow triangles": "iki sarı üçgen",
            "three yellow triangles": "üç sarı üçgen",
            "four yellow triangles": "dört sarı üçgen",
            "one blue triangle": "bir mavi üçgen",
            "two blue triangles": "iki mavi üçgen",
            "three blue triangles": "üç mavi üçgen",
            "four blue triangles": "dört mavi üçgen",
            "one red star": "bir kırmızı yıldız",
            "two red stars": "iki kırmızı yıldız",
            "three red stars": "üç kırmızı yıldız",
            "four red stars": "dört kırmızı yıldız",
            "one green star": "bir yeşil yıldız",
            "two green stars": "iki yeşil yıldız",
            "three green stars": "üç yeşil yıldız",
            "four green stars": "dört yeşil yıldız",
            "one yellow star": "bir sarı yıldız",
            "two yellow stars": "iki sarı yıldız",
            "three yellow stars": "üç sarı yıldız",
            "four yellow stars": "dört sarı yıldız",
            "one blue star": "bir mavi yıldız",
            "two blue stars": "iki mavi yıldız",
            "three blue stars": "üç mavi yıldız",
            "four blue stars": "dört mavi yıldız",
            "one red cross": "bir kırmızı artı",
            "two red crosses": "iki kırmızı artı",
            "three red crosses": "üç kırmızı artı",
            "four red crosses": "dört kırmızı artı",
            "one green cross": "bir yeşil artı",
            "two green crosses": "iki yeşil artı",
            "three green crosses": "üç yeşil artı",
            "four green crosses": "dört yeşil artı",
            "one yellow cross": "bir sarı artı",
            "two yellow crosses": "iki sarı artı",
            "three yellow crosses": "üç sarı artı",
            "four yellow crosses": "dört sarı artı",
            "one blue cross": "bir mavi artı",
            "two blue crosses": "iki mavi artı",
            "three blue crosses": "üç mavi artı",
            "four blue crosses": "dört mavi artı",
            "one red circle": "bir kırmızı daire",
            "two red circles": "iki kırmızı daire",
            "three red circles": "üç kırmızı daire",
            "four red circles": "dört kırmızı daire",
            "one green circle": "bir yeşil daire",
            "two green circles": "iki yeşil daire",
            "three green circles": "üç yeşil daire",
            "four green circles": "dört yeşil daire",
            "one yellow circle": "bir sarı daire",
            "two yellow circles": "iki sarı daire",
            "three yellow circles": "üç sarı daire",
            "four yellow circles": "dört sarı daire",
            "one blue circle": "bir mavi daire",
            "two blue circles": "iki mavi daire",
            "three blue circles": "üç mavi daire",
            "four blue circles": "dört mavi daire"
        }
    ),
    summary: section({
        "Total Errors": "Toplam hata",
        // the label before the count ("No response: 3"; the colon is part of the text)
        "No response: ": "Yanıt yok: ",
        "Perseverative Errors": "Perseveratif hatalar",
        "kept to a wrong rule": "yanlış kuralda ısrar",
        "Categories Completed": "Tamamlanan kategoriler",
        "Cards to 1st Category": "1. kategoriye kadar kart",
        "Lost the Rule": "Kuralı kaybetme",
        "error after a correct run": "doğru seriden sonra hata",
        "Cards Shown": "Gösterilen kartlar",
        "Errors per Category": "Kategori başına hata",
        "Color": "Renk",
        "Shape": "Şekil",
        "Number": "Sayı",
        "Completed categories only.": "Yalnızca tamamlanan kategoriler.",
        // results of version 1.0
        "Perseverative": "Perseveratif"
    })
} satisfies TaskRuntimeCopyEntry
