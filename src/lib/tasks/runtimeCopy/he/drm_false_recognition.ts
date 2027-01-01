import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Recognising Words": "זיהוי מילים",
        // the specification's introduction, verbatim (lower-case du)
        "You will study two short word lists. Try to remember the words. Afterwards, decide whether each test word appeared in either list. Judge the exact word, and choose the answer that seems more likely even if you are unsure. Please do not take notes.": "למדו שתי רשימות מילים קצרות ונסו לזכור את המילים. אחר כך החליטו על כל מילת מבחן אם הופיעה באחת הרשימות. הכוונה למילה המדויקת. גם אם אתם לא בטוחים, בחרו את התשובה הסבירה יותר. אל תרשמו לעצמכם את המילים.",
        "Answer with the buttons Seen and Not seen or with the keys F and J; which side stands for Seen is shown before the practice.": "ענו בכפתורים ״ראיתי״ ו״לא ראיתי״ או במקשים F ו־J. לפני התרגול תראו איזה צד הוא ״ראיתי״.",
        "You have up to 6 seconds for each answer.": "יש לכם עד 6 שניות לכל תשובה.",
        "You have up to 10 seconds for each answer.": "יש לכם עד 10 שניות לכל תשובה.",
        "Keep this page in front while the word lists are shown: if the page is hidden or another window comes to the front, the run ends. In a classroom session, the explanation and results appear after the instructor releases them.": "השאירו את הדף בחזית כל עוד רשימות המילים מוצגות: אם הדף מוסתר או שחלון אחר עובר לחזית, המטלה מסתיימת. במפגש בכיתה, ההסבר והתוצאות יופיעו אחרי אישור המרצה.",
        "2 practice words, then 2 lists of 12 words and 28 questions": "2 מילות תרגול, ואחריהן 2 רשימות של 12 מילים ו־28 שאלות"
    }),
    runner: section({
        "Seen: left button. Not seen: right button.": "״ראיתי״: הכפתור השמאלי. ״לא ראיתי״: הכפתור הימני.",
        "Not seen: left button. Seen: right button.": "״לא ראיתי״: הכפתור השמאלי. ״ראיתי״: הכפתור הימני.",
        "Seen: left button or F. Not seen: right button or J.": "״ראיתי״: הכפתור השמאלי או F. ״לא ראיתי״: הכפתור הימני או J.",
        "Not seen: left button or F. Seen: right button or J.": "״לא ראיתי״: הכפתור השמאלי או F. ״ראיתי״: הכפתור הימני או J.",
        "First a short practice: two words, then two practice decisions.": "קודם תרגול קצר: שתי מילים, ואחריהן שתי החלטות תרגול.",
        // the specification's buttons
        "Start practice": "התחלת התרגול",
        "Start main task": "התחלת המטלה עצמה",
        "Seen": "ראיתי",
        "Not seen": "לא ראיתי",
        // the specification's screens
        "Next list": "הרשימה הבאה",
        "Decide now for each word whether it appeared in the two lists.": "עכשיו החליטו על כל מילה אם הופיעה באחת משתי הרשימות.",
        "Question ": "שאלה ",
        " of 28": " מתוך 28",
        "No answer recorded": "לא נקלטה תשובה",
        "Practice decision ": "החלטת תרגול ",
        " of 2": " מתוך 2",
        // operating feedback after the practice (no correctness feedback)
        "Both practice answers were recorded.": "שתי תשובות התרגול נקלטו.",
        "One practice decision was not answered.": "באחת מהחלטות התרגול לא נקלטה תשובה.",
        "Neither practice decision was answered.": "בשתי החלטות התרגול לא נקלטה תשובה.",
        "Now the two word lists follow. Keep this page in front while they are shown; otherwise the run ends.": "עכשיו שתי רשימות המילים. השאירו את הדף בחזית כל עוד הן מוצגות, אחרת המטלה מסתיימת.",
        // the neutral pages after an interruption
        "The page was in the background or another window was in front. This question is not counted and will not be shown again. Continue when you are ready.": "הדף היה ברקע או שחלון אחר היה לפניו. השאלה הזו לא נספרת ולא תוצג שוב. המשיכו כשתהיו מוכנים.",
        "The practice paused because the page was in the background or another window was in front. The two practice words are shown again. Continue when you are ready.": "התרגול נעצר כי הדף היה ברקע או שחלון אחר היה לפניו. שתי מילות התרגול יוצגו שוב. המשיכו כשתהיו מוכנים.",
        "The practice paused because the page was in the background or another window was in front. This practice decision is shown again. Continue when you are ready.": "התרגול נעצר כי הדף היה ברקע או שחלון אחר היה לפניו. החלטת התרגול הזו תוצג שוב. המשיכו כשתהיו מוכנים.",
        "The task paused because the page was in the background or another window was in front. Continue when you are ready.": "המטלה נעצרה כי הדף היה ברקע או שחלון אחר היה לפניו. המשיכו כשתהיו מוכנים.",
        // the specification's neutral continue page
        "Continue": "המשך",
        "Run interrupted": "המטלה הופסקה באמצע",
        "The page was hidden or another window came to the front while the word lists were shown. This run is saved as interrupted and is not part of the class results; the lists are not shown again.": "הדף הוסתר או שחלון אחר עבר לחזית בזמן שרשימות המילים הוצגו. המטלה נשמרת כמטלה שהופסקה באמצע ולא נכללת בתוצאות הכיתה. הרשימות לא יוצגו שוב.",
        "Done. Thank you.": "סיימתם. תודה."
    }),
    summary: section({
        "DRM: semantic lists and false recognition": "DRM: רשימות סמנטיות וזיהוי כוזב",
        "Run interrupted: the page was hidden or another window came to the front during the word lists. This run is not evaluated and is not part of the class results.": "המטלה הופסקה באמצע: הדף הוסתר או שחלון אחר עבר לחזית בזמן רשימות המילים. התשובות לא מנותחות ולא נכללות בתוצאות הכיתה.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "המטלה כבר הופעלה קודם במכשיר הזה. הפעם היא נספרת בנפרד ולא נכללת בתוצאות הכיתה.",
        "Your difference for the theme words (theme studied minus not studied): ": "ההפרש שלכם במילות הנושא (״הנושא נלמד קודם״ פחות ״הנושא לא נלמד קודם״): ",
        " points.": " נקודות אחוז.",
        "With two theme words on each side, this value moves in steps of 50 points and is very uncertain.": "עם שתי מילות נושא בכל צד, הערך הזה משתנה בקפיצות של 50 נקודות אחוז והוא מאוד לא ודאי.",
        // the specification's sentences, verbatim
        "The comparison of the theme words is incomplete; the answers given are shown individually.": "ההשוואה בין מילות הנושא חלקית. התשובות שניתנו מוצגות אחת אחת.",
        "You did not judge either of the two theme words of the studied lists as seen.": "לא עניתם ״ראיתי״ על אף אחת משתי מילות הנושא של הרשימות שלמדתם.",
        // the specification's result headings and sub-labels
        "Studied words recognised": "מילים שנלמדו וזוהו",
        "New control words judged as seen": "מילות ביקורת חדשות שנשפטו ״ראיתי״",
        "Never-shown theme words judged as seen": "מילות נושא שלא הוצגו ונשפטו ״ראיתי״",
        "Theme studied before": "הנושא נלמד קודם",
        "Theme not studied before": "הנושא לא נלמד קודם",
        " of ": " מתוך ",
        "no valid answer": "אין תשובה תקינה",
        "No answer in time:": "ללא תשובה בזמן:",
        " of 28": " מתוך 28",
        "Not counted after an interruption:": "לא נספרו בגלל הפסקה באמצע:",
        // the specification's resolution
        "Show the lists and test words": "הצגת הרשימות ומילות המבחן",
        // an interrupted run: the lists and the four theme words, no answers
        "Show the lists and theme words": "הצגת הרשימות ומילות הנושא",
        "The four theme words (marked) were never shown in a list: two belong to the lists above, two to lists you did not study.": "ארבע מילות הנושא (מסומנות) לא הוצגו באף רשימה: שתיים שייכות לרשימות שלמעלה, ושתיים לרשימות שלא למדתם.",
        "List ": "רשימה ",
        " · theme word ": " · מילת הנושא: ",
        "The four theme words (marked) were never shown in a list. Every theme word was tested once: two after their list, two without it.": "ארבע מילות הנושא (מסומנות) לא הוצגו באף רשימה. כל מילת נושא נבחנה פעם אחת: שתיים אחרי הרשימה שלהן, ושתיים בלי הרשימה.",
        "Word": "מילה",
        "From": "מקור",
        "Your answer": "התשובה שלכם",
        "Theme word, never shown; list studied": "מילת נושא, לא הוצגה; הרשימה נלמדה",
        "Theme word, never shown; list not studied": "מילת נושא, לא הוצגה; הרשימה לא נלמדה",
        "New (in neither list)": "חדשה (לא הופיעה באף רשימה)",
        "Seen": "ראיתי",
        "Not seen": "לא ראיתי",
        "No answer in time": "ללא תשובה בזמן",
        "Not counted (interruption)": "לא נספרה (הפסקה באמצע)"
    })
} satisfies TaskRuntimeCopyEntry
