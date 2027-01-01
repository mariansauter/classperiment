import { section, type TaskRuntimeCopyEntry } from "../types"

// The card descriptions for screen readers (aria-labels of the key cards,
// the card to sort and the preview) are English sentences assembled in
// cardSortingLogic.ts; since v0.23 their German comes from the substring
// pairs of the runner below (cardSortingLogic.ts applies them for German, the
// DOM rewrite for a further language): one pair per description, because
// gender and plural depend on the whole phrase, and one per frame
export default {
    instructions: section({
        "Card Sorting": "فرز البطاقات",
        "Four key cards lie in a row. Below them, one new card appears at a time.": "أربع بطاقات مرجعية في صف واحد، وتحتها تظهر في كل مرة بطاقة جديدة.",
        "Put each new card on the key card where you think it belongs.": "ضع كل بطاقة جديدة على البطاقة المرجعية التي تناسبها في رأيك.",
        "We cannot tell you how to match the cards. After each card you only see whether you were right or wrong. Use that to get as many cards right as possible.": "لا يمكننا أن نقول لك كيف تُفرز البطاقات. بعد كل بطاقة يظهر فقط هل كانت إجابتك صحيحة أم خاطئة. استفد من ذلك حتى يكون أكبر عدد ممكن من إجاباتك صحيحًا.",
        "Tap the key card.": "اضغط على البطاقة المرجعية.",
        "Click the key card or press 1–4.": "انقر على البطاقة المرجعية أو اضغط على أحد مفاتيح الأرقام من 1 إلى 4.",
        "Take your time: only correct sorting counts, not speed.": "خذ وقتك: المهم هو الفرز الصحيح، لا السرعة.",
        "If you do not answer for ": "إذا لم تُسجل إجابة خلال ",
        " seconds, the next card appears.": " ثانية، تظهر البطاقة التالية.",
        "In the practice round every card is identical to one key card. Put it on its twin.": "في التدريب، كل بطاقة مطابقة تمامًا لإحدى البطاقات المرجعية. ضعها على البطاقة المطابقة لها.",
        "At most ": "في المهمة ",
        " cards. The task ends on its own.": " بطاقة على الأكثر، وتنتهي المهمة تلقائيًا."
    }),
    runner: section(
        {
            "Key cards": "البطاقات المرجعية",
            // the instructions say "richtig oder falsch"; the shared entry
            // (practice feedback of other tasks) says "Korrekt"
            "Correct": "صحيح",
            "Wrong": "خطأ",
            "No response": "لا توجد إجابة"
        },
        {
            // the frames: "Key card 2: two green stars", "Card to sort: one
            // red triangle", "Example: key cards one red triangle, two green
            // stars, three yellow crosses, four blue circles; card to sort:
            // two red circles" (the list joined with ", ")
            "Key card ": "البطاقة المرجعية ",
            "Card to sort: ": "البطاقة المطلوب فرزها: ",
            "Example: key cards ": "مثال، البطاقات المرجعية: ",
            "; card to sort: ": "؛ البطاقة المطلوب فرزها: ",
            // every card: number, colour and shape
            "one red triangle": "مثلث أحمر واحد",
            "two red triangles": "مثلثان أحمران",
            "three red triangles": "ثلاثة مثلثات حمراء",
            "four red triangles": "أربعة مثلثات حمراء",
            "one green triangle": "مثلث أخضر واحد",
            "two green triangles": "مثلثان أخضران",
            "three green triangles": "ثلاثة مثلثات خضراء",
            "four green triangles": "أربعة مثلثات خضراء",
            "one yellow triangle": "مثلث أصفر واحد",
            "two yellow triangles": "مثلثان أصفران",
            "three yellow triangles": "ثلاثة مثلثات صفراء",
            "four yellow triangles": "أربعة مثلثات صفراء",
            "one blue triangle": "مثلث أزرق واحد",
            "two blue triangles": "مثلثان أزرقان",
            "three blue triangles": "ثلاثة مثلثات زرقاء",
            "four blue triangles": "أربعة مثلثات زرقاء",
            "one red star": "نجمة حمراء واحدة",
            "two red stars": "نجمتان حمراوان",
            "three red stars": "ثلاث نجوم حمراء",
            "four red stars": "أربع نجوم حمراء",
            "one green star": "نجمة خضراء واحدة",
            "two green stars": "نجمتان خضراوان",
            "three green stars": "ثلاث نجوم خضراء",
            "four green stars": "أربع نجوم خضراء",
            "one yellow star": "نجمة صفراء واحدة",
            "two yellow stars": "نجمتان صفراوان",
            "three yellow stars": "ثلاث نجوم صفراء",
            "four yellow stars": "أربع نجوم صفراء",
            "one blue star": "نجمة زرقاء واحدة",
            "two blue stars": "نجمتان زرقاوان",
            "three blue stars": "ثلاث نجوم زرقاء",
            "four blue stars": "أربع نجوم زرقاء",
            "one red cross": "علامة + حمراء واحدة",
            "two red crosses": "علامتا + حمراوان",
            "three red crosses": "ثلاث علامات + حمراء",
            "four red crosses": "أربع علامات + حمراء",
            "one green cross": "علامة + خضراء واحدة",
            "two green crosses": "علامتا + خضراوان",
            "three green crosses": "ثلاث علامات + خضراء",
            "four green crosses": "أربع علامات + خضراء",
            "one yellow cross": "علامة + صفراء واحدة",
            "two yellow crosses": "علامتا + صفراوان",
            "three yellow crosses": "ثلاث علامات + صفراء",
            "four yellow crosses": "أربع علامات + صفراء",
            "one blue cross": "علامة + زرقاء واحدة",
            "two blue crosses": "علامتا + زرقاوان",
            "three blue crosses": "ثلاث علامات + زرقاء",
            "four blue crosses": "أربع علامات + زرقاء",
            "one red circle": "دائرة حمراء واحدة",
            "two red circles": "دائرتان حمراوان",
            "three red circles": "ثلاث دوائر حمراء",
            "four red circles": "أربع دوائر حمراء",
            "one green circle": "دائرة خضراء واحدة",
            "two green circles": "دائرتان خضراوان",
            "three green circles": "ثلاث دوائر خضراء",
            "four green circles": "أربع دوائر خضراء",
            "one yellow circle": "دائرة صفراء واحدة",
            "two yellow circles": "دائرتان صفراوان",
            "three yellow circles": "ثلاث دوائر صفراء",
            "four yellow circles": "أربع دوائر صفراء",
            "one blue circle": "دائرة زرقاء واحدة",
            "two blue circles": "دائرتان زرقاوان",
            "three blue circles": "ثلاث دوائر زرقاء",
            "four blue circles": "أربع دوائر زرقاء"
        }
    ),
    summary: section({
        "Total Errors": "مجموع الأخطاء",
        // the label before the count ("No response: 3"; the colon is part of the text)
        "No response: ": "دون إجابة: ",
        "Perseverative Errors": "أخطاء المواظبة",
        "kept to a wrong rule": "التمسك بقاعدة خاطئة",
        "Categories Completed": "الفئات المكتملة",
        "Cards to 1st Category": "البطاقات حتى إكمال الفئة 1",
        "Lost the Rule": "فقدان القاعدة",
        "error after a correct run": "خطأ بعد سلسلة صحيحة",
        "Cards Shown": "البطاقات المعروضة",
        "Errors per Category": "الأخطاء في كل فئة",
        "Color": "اللون",
        "Shape": "الشكل",
        "Number": "العدد",
        "Completed categories only.": "الفئات المكتملة فقط.",
        // results of version 1.0
        "Perseverative": "أخطاء المواظبة"
    })
} satisfies TaskRuntimeCopyEntry
