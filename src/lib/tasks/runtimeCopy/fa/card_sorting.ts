import { section, type TaskRuntimeCopyEntry } from "../types"

// The card descriptions for screen readers (aria-labels of the key cards,
// the card to sort and the preview) are English sentences assembled in
// cardSortingLogic.ts; since v0.23 their German comes from the substring
// pairs of the runner below (cardSortingLogic.ts applies them for German, the
// DOM rewrite for a further language): one pair per description, because
// gender and plural depend on the whole phrase, and one per frame
export default {
    instructions: section({
        "Card Sorting": "دسته‌بندی کارت‌ها",
        "Four key cards lie in a row. Below them, one new card appears at a time.": "چهار کارت الگو در یک ردیف قرار دارند. زیر آنها هر بار یک کارت تازه ظاهر می‌شود.",
        "Put each new card on the key card where you think it belongs.": "هر کارت تازه را روی کارت الگویی بگذارید که به نظرتان با آن جور است.",
        "We cannot tell you how to match the cards. After each card you only see whether you were right or wrong. Use that to get as many cards right as possible.": "نمی‌توانیم به شما بگوییم که کارت‌ها را چگونه باید جور کرد. بعد از هر کارت فقط می‌بینید که پاسخ شما درست بوده است یا نادرست. به کمک همین بازخورد، هرچه بیشتر کارت‌ها را درست دسته‌بندی کنید.",
        "Tap the key card.": "کارت الگو را لمس کنید.",
        "Click the key card or press 1–4.": "روی کارت الگو کلیک کنید یا یکی از کلیدهای 1 تا 4 را فشار دهید.",
        "Take your time: only correct sorting counts, not speed.": "عجله نکنید: فقط دسته‌بندی درست مهم است، نه سرعت.",
        "If you do not answer for ": "اگر به مدت ",
        " seconds, the next card appears.": " ثانیه پاسخ ندهید، کارت بعدی ظاهر می‌شود.",
        "In the practice round every card is identical to one key card. Put it on its twin.": "در تمرین، هر کارت عین یکی از کارت‌های الگو است. آن را روی کارت همانند خودش بگذارید.",
        "At most ": "حداکثر ",
        " cards. The task ends on its own.": " کارت. تکلیف خودبه‌خود تمام می‌شود."
    }),
    runner: section(
        {
            "Key cards": "کارت‌های الگو",
            // the instructions say "richtig oder falsch"; the shared entry
            // (practice feedback of other tasks) says "Korrekt"
            "Correct": "درست",
            "Wrong": "نادرست",
            "No response": "بدون پاسخ"
        },
        {
            // the frames: "Key card 2: two green stars", "Card to sort: one
            // red triangle", "Example: key cards one red triangle, two green
            // stars, three yellow crosses, four blue circles; card to sort:
            // two red circles" (the list joined with ", ")
            "Key card ": "کارت الگو ",
            "Card to sort: ": "کارتی که باید دسته‌بندی شود: ",
            "Example: key cards ": "نمونه: کارت‌های الگو ",
            "; card to sort: ": "؛ کارتی که باید دسته‌بندی شود: ",
            // every card: number, colour and shape
            "one red triangle": "یک مثلث قرمز",
            "two red triangles": "دو مثلث قرمز",
            "three red triangles": "سه مثلث قرمز",
            "four red triangles": "چهار مثلث قرمز",
            "one green triangle": "یک مثلث سبز",
            "two green triangles": "دو مثلث سبز",
            "three green triangles": "سه مثلث سبز",
            "four green triangles": "چهار مثلث سبز",
            "one yellow triangle": "یک مثلث زرد",
            "two yellow triangles": "دو مثلث زرد",
            "three yellow triangles": "سه مثلث زرد",
            "four yellow triangles": "چهار مثلث زرد",
            "one blue triangle": "یک مثلث آبی",
            "two blue triangles": "دو مثلث آبی",
            "three blue triangles": "سه مثلث آبی",
            "four blue triangles": "چهار مثلث آبی",
            "one red star": "یک ستاره قرمز",
            "two red stars": "دو ستاره قرمز",
            "three red stars": "سه ستاره قرمز",
            "four red stars": "چهار ستاره قرمز",
            "one green star": "یک ستاره سبز",
            "two green stars": "دو ستاره سبز",
            "three green stars": "سه ستاره سبز",
            "four green stars": "چهار ستاره سبز",
            "one yellow star": "یک ستاره زرد",
            "two yellow stars": "دو ستاره زرد",
            "three yellow stars": "سه ستاره زرد",
            "four yellow stars": "چهار ستاره زرد",
            "one blue star": "یک ستاره آبی",
            "two blue stars": "دو ستاره آبی",
            "three blue stars": "سه ستاره آبی",
            "four blue stars": "چهار ستاره آبی",
            "one red cross": "یک علامت به‌علاوه قرمز",
            "two red crosses": "دو علامت به‌علاوه قرمز",
            "three red crosses": "سه علامت به‌علاوه قرمز",
            "four red crosses": "چهار علامت به‌علاوه قرمز",
            "one green cross": "یک علامت به‌علاوه سبز",
            "two green crosses": "دو علامت به‌علاوه سبز",
            "three green crosses": "سه علامت به‌علاوه سبز",
            "four green crosses": "چهار علامت به‌علاوه سبز",
            "one yellow cross": "یک علامت به‌علاوه زرد",
            "two yellow crosses": "دو علامت به‌علاوه زرد",
            "three yellow crosses": "سه علامت به‌علاوه زرد",
            "four yellow crosses": "چهار علامت به‌علاوه زرد",
            "one blue cross": "یک علامت به‌علاوه آبی",
            "two blue crosses": "دو علامت به‌علاوه آبی",
            "three blue crosses": "سه علامت به‌علاوه آبی",
            "four blue crosses": "چهار علامت به‌علاوه آبی",
            "one red circle": "یک دایره قرمز",
            "two red circles": "دو دایره قرمز",
            "three red circles": "سه دایره قرمز",
            "four red circles": "چهار دایره قرمز",
            "one green circle": "یک دایره سبز",
            "two green circles": "دو دایره سبز",
            "three green circles": "سه دایره سبز",
            "four green circles": "چهار دایره سبز",
            "one yellow circle": "یک دایره زرد",
            "two yellow circles": "دو دایره زرد",
            "three yellow circles": "سه دایره زرد",
            "four yellow circles": "چهار دایره زرد",
            "one blue circle": "یک دایره آبی",
            "two blue circles": "دو دایره آبی",
            "three blue circles": "سه دایره آبی",
            "four blue circles": "چهار دایره آبی"
        }
    ),
    summary: section({
        "Total Errors": "تعداد کل خطاها",
        // the label before the count ("No response: 3"; the colon is part of the text)
        "No response: ": "بدون پاسخ: ",
        "Perseverative Errors": "خطاهای درجاماندگی",
        "kept to a wrong rule": "پافشاری بر قاعده نادرست",
        "Categories Completed": "دسته‌های کامل‌شده",
        "Cards to 1st Category": "تعداد کارت تا کامل شدن دسته 1",
        "Lost the Rule": "از دست دادن قاعده",
        "error after a correct run": "خطا بعد از چند پاسخ درست پیاپی",
        "Cards Shown": "کارت‌های نمایش‌داده‌شده",
        "Errors per Category": "خطاها در هر دسته",
        "Color": "رنگ",
        "Shape": "شکل",
        "Number": "تعداد",
        "Completed categories only.": "فقط دسته‌های کامل‌شده.",
        // results of version 1.0
        "Perseverative": "درجاماندگی"
    })
} satisfies TaskRuntimeCopyEntry
