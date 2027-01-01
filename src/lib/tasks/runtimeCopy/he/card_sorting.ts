import { section, type TaskRuntimeCopyEntry } from "../types"

// The card descriptions for screen readers (aria-labels of the key cards,
// the card to sort and the preview) are English sentences assembled in
// cardSortingLogic.ts; since v0.23 their German comes from the substring
// pairs of the runner below (cardSortingLogic.ts applies them for German, the
// DOM rewrite for a further language): one pair per description, because
// gender and plural depend on the whole phrase, and one per frame
export default {
    instructions: section({
        "Card Sorting": "מיון קלפים",
        "Four key cards lie in a row. Below them, one new card appears at a time.": "ארבעה קלפי מפתח מונחים בשורה. מתחתיהם מופיע בכל פעם קלף חדש אחד.",
        "Put each new card on the key card where you think it belongs.": "הניחו כל קלף חדש על קלף המפתח שלדעתכם הוא שייך אליו.",
        "We cannot tell you how to match the cards. After each card you only see whether you were right or wrong. Use that to get as many cards right as possible.": "אי אפשר לגלות לכם לפי מה להתאים את הקלפים. אחרי כל קלף תראו רק אם זה היה נכון או לא נכון. היעזרו בכך כדי למיין נכון כמה שיותר קלפים.",
        "Tap the key card.": "לחצו על קלף המפתח.",
        "Click the key card or press 1–4.": "לחצו על קלף המפתח או על אחד המקשים 1 עד 4.",
        "Take your time: only correct sorting counts, not speed.": "אין צורך למהר: רק מיון נכון נחשב, לא המהירות.",
        "If you do not answer for ": "אם לא תענו במשך ",
        " seconds, the next card appears.": " שניות, יופיע הקלף הבא.",
        "In the practice round every card is identical to one key card. Put it on its twin.": "בסבב התרגול כל קלף זהה לאחד מקלפי המפתח. הניחו אותו על הקלף הזהה לו.",
        "At most ": "לכל היותר ",
        " cards. The task ends on its own.": " קלפים. המטלה מסתיימת מעצמה."
    }),
    runner: section(
        {
            "Key cards": "קלפי המפתח",
            // the instructions say "richtig oder falsch"; the shared entry
            // (practice feedback of other tasks) says "Korrekt"
            "Correct": "נכון",
            "Wrong": "לא נכון",
            "No response": "ללא תשובה"
        },
        {
            // the frames: "Key card 2: two green stars", "Card to sort: one
            // red triangle", "Example: key cards one red triangle, two green
            // stars, three yellow crosses, four blue circles; card to sort:
            // two red circles" (the list joined with ", ")
            "Key card ": "קלף מפתח ",
            "Card to sort: ": "הקלף למיון: ",
            "Example: key cards ": "דוגמה: קלפי המפתח ",
            "; card to sort: ": "; הקלף למיון: ",
            // every card: number, colour and shape
            "one red triangle": "משולש אדום אחד",
            "two red triangles": "שני משולשים אדומים",
            "three red triangles": "שלושה משולשים אדומים",
            "four red triangles": "ארבעה משולשים אדומים",
            "one green triangle": "משולש ירוק אחד",
            "two green triangles": "שני משולשים ירוקים",
            "three green triangles": "שלושה משולשים ירוקים",
            "four green triangles": "ארבעה משולשים ירוקים",
            "one yellow triangle": "משולש צהוב אחד",
            "two yellow triangles": "שני משולשים צהובים",
            "three yellow triangles": "שלושה משולשים צהובים",
            "four yellow triangles": "ארבעה משולשים צהובים",
            "one blue triangle": "משולש כחול אחד",
            "two blue triangles": "שני משולשים כחולים",
            "three blue triangles": "שלושה משולשים כחולים",
            "four blue triangles": "ארבעה משולשים כחולים",
            "one red star": "כוכב אדום אחד",
            "two red stars": "שני כוכבים אדומים",
            "three red stars": "שלושה כוכבים אדומים",
            "four red stars": "ארבעה כוכבים אדומים",
            "one green star": "כוכב ירוק אחד",
            "two green stars": "שני כוכבים ירוקים",
            "three green stars": "שלושה כוכבים ירוקים",
            "four green stars": "ארבעה כוכבים ירוקים",
            "one yellow star": "כוכב צהוב אחד",
            "two yellow stars": "שני כוכבים צהובים",
            "three yellow stars": "שלושה כוכבים צהובים",
            "four yellow stars": "ארבעה כוכבים צהובים",
            "one blue star": "כוכב כחול אחד",
            "two blue stars": "שני כוכבים כחולים",
            "three blue stars": "שלושה כוכבים כחולים",
            "four blue stars": "ארבעה כוכבים כחולים",
            "one red cross": "צלב אדום אחד",
            "two red crosses": "שני צלבים אדומים",
            "three red crosses": "שלושה צלבים אדומים",
            "four red crosses": "ארבעה צלבים אדומים",
            "one green cross": "צלב ירוק אחד",
            "two green crosses": "שני צלבים ירוקים",
            "three green crosses": "שלושה צלבים ירוקים",
            "four green crosses": "ארבעה צלבים ירוקים",
            "one yellow cross": "צלב צהוב אחד",
            "two yellow crosses": "שני צלבים צהובים",
            "three yellow crosses": "שלושה צלבים צהובים",
            "four yellow crosses": "ארבעה צלבים צהובים",
            "one blue cross": "צלב כחול אחד",
            "two blue crosses": "שני צלבים כחולים",
            "three blue crosses": "שלושה צלבים כחולים",
            "four blue crosses": "ארבעה צלבים כחולים",
            "one red circle": "עיגול אדום אחד",
            "two red circles": "שני עיגולים אדומים",
            "three red circles": "שלושה עיגולים אדומים",
            "four red circles": "ארבעה עיגולים אדומים",
            "one green circle": "עיגול ירוק אחד",
            "two green circles": "שני עיגולים ירוקים",
            "three green circles": "שלושה עיגולים ירוקים",
            "four green circles": "ארבעה עיגולים ירוקים",
            "one yellow circle": "עיגול צהוב אחד",
            "two yellow circles": "שני עיגולים צהובים",
            "three yellow circles": "שלושה עיגולים צהובים",
            "four yellow circles": "ארבעה עיגולים צהובים",
            "one blue circle": "עיגול כחול אחד",
            "two blue circles": "שני עיגולים כחולים",
            "three blue circles": "שלושה עיגולים כחולים",
            "four blue circles": "ארבעה עיגולים כחולים"
        }
    ),
    summary: section({
        "Total Errors": "סך כל הטעויות",
        // the label before the count ("No response: 3"; the colon is part of the text)
        "No response: ": "ללא תשובה: ",
        "Perseverative Errors": "טעויות פרסברטיביות",
        "kept to a wrong rule": "היצמדות לכלל לא נכון",
        "Categories Completed": "קטגוריות שהושלמו",
        "Cards to 1st Category": "קלפים עד קטגוריה 1",
        "Lost the Rule": "איבוד הכלל",
        "error after a correct run": "טעות אחרי רצף נכון",
        "Cards Shown": "קלפים שהוצגו",
        "Errors per Category": "טעויות בכל קטגוריה",
        "Color": "צבע",
        "Shape": "צורה",
        "Number": "מספר",
        "Completed categories only.": "רק קטגוריות שהושלמו.",
        // results of version 1.0
        "Perseverative": "פרסברטיביות"
    })
} satisfies TaskRuntimeCopyEntry
