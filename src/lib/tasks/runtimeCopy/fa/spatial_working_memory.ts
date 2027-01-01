import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Spatial Working Memory": "حافظه کاری فضایی",
        "You will see a grid of squares on the screen.": "شبکه‌ای از مربع‌ها در صفحه ظاهر می‌شود.",
        "On each trial, a sequence of squares will flash one by one.": "در هر کوشش، چند مربع یکی‌یکی برای یک لحظه روشن می‌شوند.",
        "Your task is to memorize the sequence and then ": "توالی را به خاطر بسپارید و بعد ",
        "tap the squares in the exact same order": "مربع‌ها را دقیقاً با همان ترتیب انتخاب کنید",
        "Wait until the GO signal before you start clicking.": "پیش از علامت «شروع!» کلیک نکنید.",
        "Wait until the GO signal before you start tapping.": "پیش از علامت «شروع!» مربعی را لمس نکنید.",
        "The sequences will range from 3 to 7 items long.": "هر توالی 3 تا 7 مربع دارد.",
        "Response Input": "شیوه پاسخ",
        "Use your ": "مربع‌ها را با ",
        "mouse or touchscreen": "ماوس یا صفحه لمسی",
        " to tap the squares.": " انتخاب کنید.",
        "Tap the squares directly on the screen.": "مربع‌ها را مستقیماً روی صفحه لمس کنید.",
        "You can also use the arrow keys and Enter to select squares.": "می‌توانید مربع‌ها را با کلیدهای جهت و کلید Enter هم انتخاب کنید."
    }),
    runner: section({
        // matches the instructions, which keep the "GO" signal untranslated
        "GO!": "شروع!",
        // the reminder after a wrong practice answer (v0.25.0)
        "Pick the squares in the same order as they flashed.": "مربع‌ها را با همان ترتیبی که روشن شدند انتخاب کنید."
    }, {
        // substring entries: the grid cells' dynamic aria-labels
        // ("Row 2, column 3") are rewritten piecewise
        "Row ": "ردیف ",
        ", column ": "، ستون "
    }),
    summary: section({
        "Memory Span Threshold": "آستانه فراخنای حافظه",
        "Average highest sequence length recalled successfully": "میانگین بلندترین توالی‌هایی که درست به یاد آورده شد",
        "Items Capacity": "ظرفیت (تعداد مربع)"
    })
} satisfies TaskRuntimeCopyEntry
