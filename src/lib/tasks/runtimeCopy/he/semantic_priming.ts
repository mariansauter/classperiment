import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Word or Nonword?": "מילה או מילת תפל?",
        "You will briefly see two strings of letters, one after the other. Decide only for the second string whether it is a real word.": "בכל צעד יופיעו לזמן קצר שני רצפי אותיות, זה אחרי זה. החליטו רק לגבי הרצף השני: האם הוא מילה אמיתית?",
        "Look at the plus sign in the middle. First a word appears briefly, then the string you respond to. Choose Word if this second string is a real word. Choose Nonword if it is not a real word. Respond as fast and as accurately as you can. There is nothing to remember.": "הסתכלו על סימן הפלוס שבמרכז. קודם מופיעה לזמן קצר מילה, ואחריה רצף האותיות שעליו עונים. בחרו ״מילה״ אם הרצף השני הוא מילה אמיתית. בחרו ״מילת תפל״ אם הוא לא מילה אמיתית. הגיבו מהר ובדיוק ככל האפשר. אין צורך לזכור שום דבר.",
        "Use the left button for Word and the right button for Nonword.": "הכפתור השמאלי: מילה. הכפתור הימני: מילת תפל.",
        "Place one finger on F for Word and one on J for Nonword.": "הניחו אצבע אחת על F (מילה) ואצבע אחת על J (מילת תפל).",
        "First come 12 practice trials with feedback. Then 96 test trials follow.": "בתחילה 12 צעדי תרגול עם משוב. אחריהם 96 צעדים במטלה עצמה.",
        "Total trials: 96 in 3 blocks": "סך כל הצעדים: 96 ב־3 בלוקים",
        "Word": "מילה", "Nonword": "מילת תפל", "Left": "שמאל", "Right": "ימין",
        // the example of the preview: a word, then a nonword (in neither material)
        "pillow": "pillow", "marpel": "marpel"
    }),
    runner: section({
        "First come 12 practice trials with feedback. Then 96 test trials follow.": "בתחילה 12 צעדי תרגול עם משוב. אחריהם 96 צעדים במטלה עצמה.",
        "Start practice": "התחלת התרגול",
        "Skip today": "דילוג הפעם",
        "Practice": "תרגול",
        "Correct": "נכון",
        "Too slow": "לאט מדי",
        "Wrong – word": "לא נכון: מילה",
        "Wrong – nonword": "לא נכון: מילת תפל",
        "The task paused while the page was in the background. Continue when you are ready.": "המטלה נעצרה כי הדף היה ברקע. המשיכו כשתהיו מוכנים.",
        "The practice is over. In the test there is no feedback after single answers. The keys and buttons stay the same.": "התרגול הסתיים. מכאן והלאה אין משוב אחרי כל תשובה. המקשים והכפתורים לא משתנים.",
        "Start test": "התחלת המטלה עצמה",
        "Please check the mapping: F / left means Word; J / right means Nonword.": "בדקו שוב את ההתאמה. המקש F או הכפתור השמאלי: מילה. המקש J או הכפתור הימני: מילת תפל.",
        "Repeat practice once": "תרגול חוזר, פעם אחת",
        "The task does not fit safely today. You can follow the class discussion.": "המטלה לא מתאימה הפעם. אפשר לעקוב אחרי הדיון בכיתה.",
        "Short break. Continue when you are ready.": "הפסקה קצרה. המשיכו כשתהיו מוכנים.",
        "Continue": "המשך",
        "Done. Thank you.": "סיימתם. תודה.",
        "Word": "מילה", "Nonword": "מילת תפל", "Left": "שמאל", "Right": "ימין",
        // the example of the preview: a word, then a nonword (in neither material)
        "pillow": "pillow", "marpel": "marpel",
        "Block ": "בלוק ",
        " of 3": " מתוך 3",
        " of 96": " מתוך 96",
        " of 12": " מתוך 12",
        "Trial ": "צעד "
    }),
    summary: section({
        "Semantic priming": "הטרמה סמנטית",
        "Priming effect": "אפקט ההטרמה",
        "unrelated − related": "לא קשור − קשור",
        "run skipped": "דילוג על המטלה",
        "practice not passed": "התרגול לא הושלם בהצלחה",
        "too few usable responses": "מעט מדי תגובות שמישות",
        "accuracy below 80 %": "דיוק נמוך מ־80%",
        "Related": "קשור",
        "Unrelated": "לא קשור",
        "Accuracy": "דיוק",
        "Accuracy:": "דיוק:",
        "Nonwords": "מילות תפל",
        "Overall accuracy": "דיוק בסך הכול",
        "Timeouts: ": "חריגות מהזמן: "
    })
} satisfies TaskRuntimeCopyEntry
