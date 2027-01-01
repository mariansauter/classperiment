import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Letter Search": "חיפוש אות",
        "Each screen shows one T among several Ls. The T lies on its side.": "בכל מסך מופיעה אות T אחת בין כמה אותיות L. האות T שוכבת על הצד.",
        "Find the T and decide which way its stem points.": "מצאו את האות T והחליטו לאיזה כיוון פונה הרגל שלה.",
        "Stem points left": "הרגל פונה שמאלה",
        "Press F": "לחצו על F",
        "Tap the left button": "לחצו על הכפתור השמאלי",
        "Stem points right": "הרגל פונה ימינה",
        "Press J": "לחצו על J",
        "Tap the right button": "לחצו על הכפתור הימני",
        "Answer as quickly as you can without making mistakes.": "ענו מהר ככל האפשר, אבל בלי לטעות.",
        "A short message appears after a wrong or late answer.": "אחרי תשובה לא נכונה או מאוחרת תופיע הודעה קצרה.",
        "Look at the cross in the middle before each screen.": "לפני כל מסך הסתכלו על הצלב שבמרכז.",
        "Rest your thumbs on the outer half of the two buttons and hold your phone the same way until the end.": "הניחו את האגודלים על החצי החיצוני של שני הכפתורים, והחזיקו את הטלפון באותה צורה עד הסוף.",
        "Keep your fingers on F and J.": "השאירו את האצבעות על המקשים F ו־J.",
        "There are no breaks.": "אין הפסקות."
    }),
    // the Preview is rewritten with the runner table, so its chip labels
    // ("Stem left/right") live here too
    runner: section({
        "Too slow": "לאט מדי",
        "One last question": "שאלה אחרונה",
        "In which quarter did the T appear most often?": "באיזה רבע הופיעה האות T הכי הרבה פעמים?",
        "Choose that quarter. If you are not sure, guess.": "בחרו את הרבע הזה. אם אתם לא בטוחים, נחשו.",
        "How sure are you?": "עד כמה אתם בטוחים?",
        "I guessed": "ניחשתי",
        "I had a feeling": "הייתה לי תחושה",
        "I am fairly sure": "ביטחון די גבוה",
        "Top left quarter": "הרבע השמאלי העליון",
        "Top right quarter": "הרבע הימני העליון",
        "Bottom left quarter": "הרבע השמאלי התחתון",
        "Bottom right quarter": "הרבע הימני התחתון",
        "Stem left": "הרגל שמאלה",
        "Stem right": "הרגל ימינה"
    }),
    summary: section({
        "Your Advantage, Part 1": "היתרון שלכם, חלק 1",
        "Other quarters minus your frequent quarter": "הרבעים האחרים פחות הרבע השכיח שלכם",
        "Frequent Quarter": "הרבע השכיח",
        "Other Quarters": "הרבעים האחרים",
        "Part 1": "חלק 1",
        "Advantage, Part 2": "יתרון, חלק 2",
        "All quarters equally often": "כל הרבעים באותה שכיחות",
        "Your Frequent Quarter": "הרבע השכיח שלכם",
        // exact text node including its trailing space; the quarter name
        // follows in its own span
        "Your answer: ": "התשובה שלכם: ",
        "No answer": "ללא תשובה",
        "Top left": "למעלה משמאל",
        "Top right": "למעלה מימין",
        "Bottom left": "למטה משמאל",
        "Bottom right": "למטה מימין",
        "Too many errors for a reliable effect": "יותר מדי טעויות, ולכן אי אפשר לחשב אפקט מהימן"
    })
} satisfies TaskRuntimeCopyEntry
