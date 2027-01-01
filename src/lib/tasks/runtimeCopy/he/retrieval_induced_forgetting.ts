import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form; the words,
// categories, stems and practice words are stimuli and never keys here,
// and the task has no substring entry (tests/retrievalInducedForgetting.test.ts
// checks both pools against every section).
export default {
    instructions: section({
        // the neutral title and the specification's intro, verbatim (lower-case du)
        "Categories and examples": "קטגוריות ודוגמאות",
        "You will see pairs of a category and an example, such as WEATHER – Hail. Remember the pairs well. Afterwards you will be asked for some of the examples: you see the category and the beginning of the word and type the whole word. After a short task with digits, there are more questions about the pairs. Please do not take notes and keep this page in front.": "על המסך יופיעו זוגות של קטגוריה ודוגמה, למשל מזג האוויר – ברד. זכרו היטב את הזוגות. אחר כך תישאלו על חלק מהדוגמאות: תראו את הקטגוריה ואת תחילת המילה ותקלידו את המילה כולה. אחרי מטלה קצרה עם ספרות יהיו עוד שאלות על הזוגות. אל תרשמו לעצמכם דבר, והשאירו את הדף בחזית.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "במפגש בכיתה, ההסבר והתוצאות יופיעו אחרי אישור המרצה."
    }),
    runner: section({
        // the example on the instructions page and the field's button
        "Next": "הבא",
        // the start screen: the title, the intro and the specification's buttons
        "Categories and examples": "קטגוריות ודוגמאות",
        "You will see pairs of a category and an example, such as WEATHER – Hail. Remember the pairs well. Afterwards you will be asked for some of the examples: you see the category and the beginning of the word and type the whole word. After a short task with digits, there are more questions about the pairs. Please do not take notes and keep this page in front.": "על המסך יופיעו זוגות של קטגוריה ודוגמה, למשל מזג האוויר – ברד. זכרו היטב את הזוגות. אחר כך תישאלו על חלק מהדוגמאות: תראו את הקטגוריה ואת תחילת המילה ותקלידו את המילה כולה. אחרי מטלה קצרה עם ספרות יהיו עוד שאלות על הזוגות. אל תרשמו לעצמכם דבר, והשאירו את הדף בחזית.",
        "Try the procedure": "התנסות קצרה",
        "Skip task": "דילוג על המטלה",
        // the screens between the phases: the specification's sentences, verbatim
        "The practice was paused. Continue when you are ready.": "התרגול נעצר. המשיכו כשתהיו מוכנים.",
        "Continue": "המשך",
        "Now two sample questions. Type the whole word and press Enter or “Next”.": "עכשיו שתי שאלות לדוגמה. הקלידו את המילה כולה ולחצו על המקש Enter או על ״הבא״.",
        "Start the sample questions": "התחלת השאלות לדוגמה",
        "You will now see 24 pairs of a category and an example, each for 3 seconds. Remember as many pairs as you can. Please do not take notes.": "עכשיו יופיעו 24 זוגות של קטגוריה ודוגמה, כל זוג למשך 3 שניות. נסו לזכור כמה שיותר זוגות. אל תרשמו לעצמכם דבר.",
        "Start the pairs": "הצגת הזוגות",
        "The page was in the background, so the pairs were interrupted. This run does not count for the class comparison; you can still finish the task.": "הדף היה ברקע, ולכן הצגת הזוגות הופסקה באמצע. התשובות שלכם לא ייכללו בתוצאות הכיתה, אבל עדיין אפשר להשלים את המטלה.",
        "Now some questions about the pairs. You see the category and the first two letters of a word from the pairs. Type the whole word and press Enter or “Next”. If nothing comes to mind, just press “Next”. You have up to 7 seconds each.": "עכשיו כמה שאלות על הזוגות. על המסך יופיעו קטגוריה ושתי האותיות הראשונות של מילה מהזוגות. הקלידו את המילה כולה ולחצו על המקש Enter או על ״הבא״. אם אתם לא נזכרים במילה, פשוט לחצו על ״הבא״. יש לכם עד 7 שניות לכל שאלה.",
        "Start the questions": "התחלת השאלות",
        "The page was in the background, so the questions were interrupted. This run does not count for the class comparison; you can still finish the task.": "הדף היה ברקע, ולכן השאלות הופסקו באמצע. התשובות שלכם לא ייכללו בתוצאות הכיתה, אבל עדיין אפשר להשלים את המטלה.",
        "A short task with digits: decide for each digit whether it is even or odd. Key F or “even”, key J or “odd”. Each digit stays for 3 seconds.": "מטלה קצרה עם ספרות: ציינו לגבי כל ספרה אם היא מספר זוגי או אי־זוגי. המקש F או הכפתור ״זוגי״, המקש J או הכפתור ״אי־זוגי״. כל ספרה מופיעה למשך 3 שניות.",
        "Start the digits": "התחלת מטלת הספרות",
        "Finally: you see a category and the first letter of a word from the pairs. Type the whole word. There is no feedback. You have up to 8 seconds each.": "לסיום: על המסך יופיעו קטגוריה והאות הראשונה של מילה מהזוגות. הקלידו את המילה כולה. אין משוב. יש לכם עד 8 שניות לכל שאלה.",
        "Start the final questions": "התחלת השאלות האחרונות",
        "The page was in the background. This question does not count. The next question follows.": "הדף היה ברקע. השאלה הזו לא נספרת. עכשיו השאלה הבאה.",
        "Done. Your answers are saved.": "סיימתם. התשובות שלכם נשמרו.",
        // the progress lines: exact entries only (no key of this task occurs in a stimulus)
        "Practice · Pair ": "תרגול · זוג ",
        " of 2": " מתוך 2",
        "Pair ": "זוג ",
        " of 24": " מתוך 24",
        "Practice · Question ": "תרגול · שאלה ",
        "Question ": "שאלה ",
        " of 18": " מתוך 18",
        "Digit ": "ספרה ",
        " of 10": " מתוך 10",
        // the sample questions' feedback, the field's name and status lines, the practice hint
        "Correct.": "נכון.",
        "The word was: ": "המילה הייתה: ",
        "word begins with": "תחילת המילה:",
        "Please type one word only.": "הקלידו מילה אחת בלבד.",
        "At most 40 characters.": "עד 40 תווים.",
        "Nothing comes to mind? Just press “Next”.": "לא נזכרים במילה? פשוט לחצו על ״הבא״.",
        // the digits
        "Even or odd?": "זוגי או אי־זוגי?",
        "even": "זוגי",
        "odd": "אי־זוגי",
        // "End task" (the platform's EndTaskControl): the specification's wording
        "End task": "סיום המטלה",
        "End the task now? Your answers so far will then not be analysed.": "לסיים את המטלה עכשיו? התשובות שעניתם עד עכשיו לא ינותחו.",
        "Continue task": "חזרה למטלה",
        "The task stops after the current pair, question or digit.": "המטלה תיעצר אחרי הזוג, השאלה או הספרה שעל המסך."
    }),
    summary: section({
        "You skipped the task.": "דילגתם על המטלה.",
        "You ended the task early. No result was computed.": "סיימתם את המטלה לפני הזמן. לא חושבה תוצאה.",
        // the specification's four tiles and two sentences
        "Practised words (Rp+)": "מילים שתורגלו (Rp+)",
        "Comparison words for Rp+ (Nrp+)": "מילות השוואה ל־Rp+ (Nrp+)",
        "Unpractised words from practised categories (Rp−)": "מילים שלא תורגלו מקטגוריות שתורגלו (Rp−)",
        "Comparison words for Rp− (Nrp−)": "מילות השוואה ל־Rp− (Nrp−)",
        " of ": " מתוך ",
        "Your difference Nrp− minus Rp−: ": "ההפרש שלכם, Nrp− פחות Rp−: ",
        "Your practice benefit Rp+ minus Nrp+: ": "התועלת מהתרגול אצלכם, Rp+ פחות Nrp+: ",
        "cannot be determined": "אי אפשר לחשב",
        " points": " נקודות אחוז",
        "In the first questions you practised words from: ": "בשאלות הראשונות תרגלתם מילים מהקטגוריות: ",
        "With six words each, a single word shifts your value by about 17 points. Your own value is therefore very uncertain; only the class mean says something.": "כשיש שש מילים מכל סוג, מילה אחת בלבד משנה את הערך שלכם בכ־17 נקודות אחוז. לכן הערך האישי שלכם מאוד לא ודאי; רק מממוצע הכיתה אפשר ללמוד משהו.",
        // why the run is not in the comparison (the specification's example for the study)
        "Your run is not in the class comparison because it repeats an earlier start on this device.": "התוצאה שלכם לא נכללת בתוצאות הכיתה, כי המטלה כבר הופעלה קודם במכשיר הזה.",
        "Your run is not in the class comparison because the first questions were interrupted.": "התוצאה שלכם לא נכללת בתוצאות הכיתה, כי השאלות הראשונות הופסקו באמצע.",
        "Your run is not in the class comparison because the pairs were interrupted.": "התוצאה שלכם לא נכללת בתוצאות הכיתה, כי הצגת הזוגות הופסקה באמצע.",
        "Your run is not in the class comparison because the first questions have no answer.": "התוצאה שלכם לא נכללת בתוצאות הכיתה, כי אין אף תשובה לשאלות הראשונות.",
        "Your run is not in the class comparison because the final questions have no answer.": "התוצאה שלכם לא נכללת בתוצאות הכיתה, כי אין אף תשובה לשאלות האחרונות.",
        "Your run is not in the class comparison because too few questions were valid.": "התוצאה שלכם לא נכללת בתוצאות הכיתה, כי היו מעט מדי שאלות תקינות.",
        "Your run is not in the class comparison because it used an earlier word list.": "התוצאה שלכם לא נכללת בתוצאות הכיתה, כי היא מבוססת על רשימת מילים קודמת.",
        // the specification's debriefing: in a session, and on /try
        "Which categories you practised was assigned at random. The server handed out four versions in turn, so across the class every category and every word was practised about equally often. The question was how practising some words affects the other words of the same category.": "הקטגוריות שתרגלתם נקבעו באקראי. השרת חילק ארבע גרסאות לסירוגין, כך שבכיתה כולה תורגלו כל הקטגוריות וכל המילים בערך באותה תדירות. השאלה הייתה איך תרגול של חלק מהמילים משפיע על המילים האחרות באותה קטגוריה.",
        "Which categories you practised was assigned at random. Across many people, every category and every word is practised equally often. The question was how practising some words affects the other words of the same category.": "הקטגוריות שתרגלתם נקבעו באקראי. כשמשתתפים אנשים רבים, כל הקטגוריות וכל המילים מתורגלות באותה תדירות. השאלה הייתה איך תרגול של חלק מהמילים משפיע על המילים האחרות באותה קטגוריה.",
        // the projector's panel (rendered with this section)
        "German word material": "רשימת המילים בגרמנית",
        "English word material": "רשימת המילים באנגלית",
        "Half": "מחצית",
        "Category": "קטגוריה",
        "Set 1": "סדרה 1",
        "Set 2": "סדרה 2",
        "The server assigned per person which half and which set were practised (versions A1, A2, B1, B2).": "השרת קבע לכל אחד מהמשתתפים איזו מחצית ואיזו סדרה יתורגלו (גרסאות A1, A2, B1, B2)."
    })
} satisfies TaskRuntimeCopyEntry
