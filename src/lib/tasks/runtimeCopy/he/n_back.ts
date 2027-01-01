import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "N-Back Task": "מטלת n-back",
        "You will see one letter at a time in the center of the screen.": "במרכז המסך יופיעו אותיות, אחת בכל פעם.",
        "Press ": "לחצו על ",
        "Tap ": "לחצו על ",
        " if the current letter matches the one shown ": " אם האות שעל המסך זהה לאות שהופיעה ",
        ". Otherwise press ": ". אחרת לחצו על ",
        ". Otherwise tap ": ". אחרת לחצו על ",
        // "{n} step{s} back" renders as separate text nodes; together they become "{n} Schritt(en)"
        " step": " צעד",
        "s": "ים",
        " back": " אחורה"
    }),
    runner: section({
        "Match": "התאמה",
        "-Back": "-back"
    })
} satisfies TaskRuntimeCopyEntry
