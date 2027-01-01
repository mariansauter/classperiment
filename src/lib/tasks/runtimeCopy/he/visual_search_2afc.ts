import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section(
        {
            "Visual Search Task": "מטלת חיפוש חזותי",
            "You will see two boxes side-by-side filled with colored shapes.": "על המסך יופיעו זו לצד זו שתי מסגרות עם צורות צבעוניות.",
            // segment-wise rewrite cannot move the German verb to the end
            // ("... den blauen Kreis zu finden"), so use the imperative
            "Your task is to find the ": "מצאו את ",
            "Exactly ONE of the boxes will contain a Blue Circle. Find it as quickly as possible without making mistakes.": "עיגול כחול מופיע רק באחת משתי המסגרות. מצאו אותו מהר ככל האפשר, אבל בלי לטעות.",
            "Blue Circle": "העיגול הכחול",
            "The task starts with a short practice block of 6 trials.": "המטלה מתחילה בתרגול קצר של 6 צעדים."
        },
        {
            "Target is on Left": "המטרה משמאל",
            "Target is on Right": "המטרה מימין",
            "(+6 practice)": "(ועוד 6 צעדי תרגול)"
        }
    ),
    runner: section({
        "Target is on Left": "המטרה משמאל",
        "Target is on Right": "המטרה מימין"
    }),
    summary: section({
        "Feature Slope": "שיפוע התכונה",
        "Conj. Slope": "שיפוע הצירוף",
        "Gap Effect": "הפרש השיפועים",
        "ms/item": "ms לפריט"
    })
} satisfies TaskRuntimeCopyEntry
