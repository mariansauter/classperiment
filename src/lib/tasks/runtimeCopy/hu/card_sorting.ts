import { section, type TaskRuntimeCopyEntry } from "../types"

// The card descriptions for screen readers (aria-labels of the key cards,
// the card to sort and the preview) are English sentences assembled in
// cardSortingLogic.ts; since v0.23 their German comes from the substring
// pairs of the runner below (cardSortingLogic.ts applies them for German, the
// DOM rewrite for a further language): one pair per description, because
// gender and plural depend on the whole phrase, and one per frame
export default {
    instructions: section({
        "Card Sorting": "Kártyaszortírozás",
        "Four key cards lie in a row. Below them, one new card appears at a time.": "Négy mintakártya fekszik egymás mellett. Alattuk mindig egy új kártya jelenik meg.",
        "Put each new card on the key card where you think it belongs.": "Minden új kártyát arra a mintakártyára tegyél, amelyikhez szerinted tartozik.",
        "We cannot tell you how to match the cards. After each card you only see whether you were right or wrong. Use that to get as many cards right as possible.": "Azt nem mondhatjuk meg, hogyan kell besorolni a kártyákat. Minden kártya után csak azt látod, hogy helyes vagy hibás volt-e a válaszod. Ennek alapján próbálj minél több kártyát helyesen besorolni.",
        "Tap the key card.": "Koppints a mintakártyára.",
        "Click the key card or press 1–4.": "Kattints a mintakártyára, vagy nyomd meg az 1–4 billentyűk egyikét.",
        "Take your time: only correct sorting counts, not speed.": "Nem kell sietned: csak a helyes besorolás számít, a gyorsaság nem.",
        "If you do not answer for ": "Ha ",
        " seconds, the next card appears.": " másodpercig nem válaszolsz, megjelenik a következő kártya.",
        "In the practice round every card is identical to one key card. Put it on its twin.": "Gyakorlás közben minden kártya megegyezik az egyik mintakártyával. Tedd a párjára.",
        "At most ": "Legfeljebb ",
        " cards. The task ends on its own.": " kártya. A feladat magától véget ér."
    }),
    runner: section(
        {
            "Key cards": "Mintakártyák",
            // the instructions say "richtig oder falsch"; the shared entry
            // (practice feedback of other tasks) says "Korrekt"
            "Correct": "Helyes",
            "Wrong": "Hibás",
            "No response": "Nincs válasz"
        },
        {
            // the frames: "Key card 2: two green stars", "Card to sort: one
            // red triangle", "Example: key cards one red triangle, two green
            // stars, three yellow crosses, four blue circles; card to sort:
            // two red circles" (the list joined with ", ")
            "Key card ": "Mintakártya ",
            "Card to sort: ": "Besorolandó kártya: ",
            "Example: key cards ": "Példa. Mintakártyák: ",
            "; card to sort: ": "; besorolandó kártya: ",
            // every card: number, colour and shape
            "one red triangle": "egy piros háromszög",
            "two red triangles": "két piros háromszög",
            "three red triangles": "három piros háromszög",
            "four red triangles": "négy piros háromszög",
            "one green triangle": "egy zöld háromszög",
            "two green triangles": "két zöld háromszög",
            "three green triangles": "három zöld háromszög",
            "four green triangles": "négy zöld háromszög",
            "one yellow triangle": "egy sárga háromszög",
            "two yellow triangles": "két sárga háromszög",
            "three yellow triangles": "három sárga háromszög",
            "four yellow triangles": "négy sárga háromszög",
            "one blue triangle": "egy kék háromszög",
            "two blue triangles": "két kék háromszög",
            "three blue triangles": "három kék háromszög",
            "four blue triangles": "négy kék háromszög",
            "one red star": "egy piros csillag",
            "two red stars": "két piros csillag",
            "three red stars": "három piros csillag",
            "four red stars": "négy piros csillag",
            "one green star": "egy zöld csillag",
            "two green stars": "két zöld csillag",
            "three green stars": "három zöld csillag",
            "four green stars": "négy zöld csillag",
            "one yellow star": "egy sárga csillag",
            "two yellow stars": "két sárga csillag",
            "three yellow stars": "három sárga csillag",
            "four yellow stars": "négy sárga csillag",
            "one blue star": "egy kék csillag",
            "two blue stars": "két kék csillag",
            "three blue stars": "három kék csillag",
            "four blue stars": "négy kék csillag",
            "one red cross": "egy piros kereszt",
            "two red crosses": "két piros kereszt",
            "three red crosses": "három piros kereszt",
            "four red crosses": "négy piros kereszt",
            "one green cross": "egy zöld kereszt",
            "two green crosses": "két zöld kereszt",
            "three green crosses": "három zöld kereszt",
            "four green crosses": "négy zöld kereszt",
            "one yellow cross": "egy sárga kereszt",
            "two yellow crosses": "két sárga kereszt",
            "three yellow crosses": "három sárga kereszt",
            "four yellow crosses": "négy sárga kereszt",
            "one blue cross": "egy kék kereszt",
            "two blue crosses": "két kék kereszt",
            "three blue crosses": "három kék kereszt",
            "four blue crosses": "négy kék kereszt",
            "one red circle": "egy piros kör",
            "two red circles": "két piros kör",
            "three red circles": "három piros kör",
            "four red circles": "négy piros kör",
            "one green circle": "egy zöld kör",
            "two green circles": "két zöld kör",
            "three green circles": "három zöld kör",
            "four green circles": "négy zöld kör",
            "one yellow circle": "egy sárga kör",
            "two yellow circles": "két sárga kör",
            "three yellow circles": "három sárga kör",
            "four yellow circles": "négy sárga kör",
            "one blue circle": "egy kék kör",
            "two blue circles": "két kék kör",
            "three blue circles": "három kék kör",
            "four blue circles": "négy kék kör"
        }
    ),
    summary: section({
        "Total Errors": "Összes hiba",
        // the label before the count ("No response: 3"; the colon is part of the text)
        "No response: ": "Nincs válasz: ",
        "Perseverative Errors": "Perszeveratív hibák",
        "kept to a wrong rule": "kitartás egy hibás szabály mellett",
        "Categories Completed": "Teljesített kategóriák",
        "Cards to 1st Category": "Kártyák az 1. kategóriáig",
        "Lost the Rule": "Elvesztett szabály",
        "error after a correct run": "hiba helyes sorozat után",
        "Cards Shown": "Bemutatott kártyák",
        "Errors per Category": "Hibák kategóriánként",
        "Color": "Szín",
        "Shape": "Alak",
        "Number": "Szám",
        "Completed categories only.": "Csak a teljesített kategóriák.",
        // results of version 1.0
        "Perseverative": "Perszeveratív"
    })
} satisfies TaskRuntimeCopyEntry
