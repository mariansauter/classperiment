import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "N-Back Task": "تکلیف N-Back",
        "You will see one letter at a time in the center of the screen.": "حرف‌ها یکی‌یکی در وسط صفحه ظاهر می‌شوند.",
        "Press ": "پاسخ ",
        "Tap ": "پاسخ ",
        " if the current letter matches the one shown ": " یعنی حرف فعلی همان حرف ",
        ". Otherwise press ": ". در غیر این صورت این پاسخ را بدهید: ",
        ". Otherwise tap ": ". در غیر این صورت این پاسخ را بدهید: ",
        // "{n} step{s} back" renders as separate text nodes; together they become "{n} Schritt(en)"
        " step": " گام",
        "s": "",
        " back": " قبل است"
    }),
    runner: section({
        "Match": "مطابق",
        "-Back": "-Back"
    })
} satisfies TaskRuntimeCopyEntry
