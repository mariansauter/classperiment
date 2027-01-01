import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "N-Back Task": "مهمة N-Back",
        "You will see one letter at a time in the center of the screen.": "تظهر الحروف في وسط الشاشة، حرفًا بعد حرف.",
        "Press ": "اضغط على ",
        "Tap ": "اضغط على ",
        " if the current letter matches the one shown ": " إذا كان الحرف الحالي هو نفسه الحرف الذي ظهر قبله بهذا العدد من الخطوات: ",
        ". Otherwise press ": ". وإلا فاضغط على ",
        ". Otherwise tap ": ". وإلا فاضغط على ",
        // "{n} step{s} back" renders as separate text nodes; together they become "{n} Schritt(en)"
        " step": "",
        "s": "",
        " back": ""
    }),
    runner: section({
        "Match": "مطابق",
        "-Back": "-Back"
    })
} satisfies TaskRuntimeCopyEntry
