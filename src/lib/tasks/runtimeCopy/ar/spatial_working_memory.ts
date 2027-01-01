import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Spatial Working Memory": "الذاكرة العاملة المكانية",
        "You will see a grid of squares on the screen.": "تظهر على الشاشة شبكة من المربعات.",
        "On each trial, a sequence of squares will flash one by one.": "في كل محاولة تومض عدة مربعات، مربعًا بعد مربع.",
        "Your task is to memorize the sequence and then ": "تذكّر السلسلة، ثم ",
        "tap the squares in the exact same order": "اضغط على المربعات بالترتيب نفسه تمامًا",
        "Wait until the GO signal before you start clicking.": "انتظر كلمة «ابدأ!» قبل النقر على المربعات.",
        "Wait until the GO signal before you start tapping.": "انتظر كلمة «ابدأ!» قبل الضغط على المربعات.",
        "The sequences will range from 3 to 7 items long.": "طول السلسلة من 3 إلى 7 مربعات.",
        "Response Input": "طريقة الإجابة",
        "Use your ": "استخدم ",
        "mouse or touchscreen": "الفأرة أو شاشة اللمس",
        " to tap the squares.": " لاختيار المربعات.",
        "Tap the squares directly on the screen.": "اضغط على المربعات مباشرة على الشاشة.",
        "You can also use the arrow keys and Enter to select squares.": "يمكنك أيضًا اختيار المربعات بمفاتيح الأسهم والمفتاح Enter."
    }),
    runner: section({
        // matches the instructions, which keep the "GO" signal untranslated
        "GO!": "ابدأ!",
        // the reminder after a wrong practice answer (v0.25.0)
        "Pick the squares in the same order as they flashed.": "اختر المربعات بالترتيب الذي ومضت به."
    }, {
        // substring entries: the grid cells' dynamic aria-labels
        // ("Row 2, column 3") are rewritten piecewise
        "Row ": "السطر ",
        ", column ": "، العمود "
    }),
    summary: section({
        "Memory Span Threshold": "مدى الذاكرة (العتبة)",
        "Average highest sequence length recalled successfully": "متوسط طول أطول سلسلة استُدعيت بنجاح",
        "Items Capacity": "السعة (عدد العناصر)"
    })
} satisfies TaskRuntimeCopyEntry
