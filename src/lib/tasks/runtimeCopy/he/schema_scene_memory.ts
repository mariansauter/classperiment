import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, intro, the size-check
// message, the question, "Gesehen" / "Nicht gesehen", the instruction
// before the test, the insufficiency line and the resolution) in its
// wording with lower-case du; the object names are German on every device
export default {
    instructions: section({
        // the specification's neutral title and intro, verbatim (lower-case du)
        "A Room and Its Objects": "חדר והחפצים שבו",
        "Look at the room carefully. A few short tasks follow.": "התבוננו היטב בחדר. אחר כך יש כמה מטלות קצרות.",
        // the size check takes its buttons only; F and J answer the digits and the objects (the keys only where a keyboard is likely)
        "First a short size check shows how large the room will appear; answer it with the buttons on the screen.": "קודם תופיע בדיקת גודל קצרה, שמראה באיזה גודל יוצג החדר. ענו עליה בעזרת הכפתורים שעל המסך.",
        "Later you answer with two buttons on the screen or with the keys F and J.": "אחר כך עונים בשני כפתורים על המסך או במקשים F ו־J.",
        "Later you answer with two buttons on the screen.": "אחר כך עונים בשני כפתורים על המסך.",
        "Keep this page in front while the room is shown: if the page is hidden, another window comes to the front or the view changes, the run ends. In a classroom session, the explanation and results appear after the instructor releases them.": "השאירו את הדף הזה בחזית כל עוד מוצג החדר: אם הדף מוסתר, חלון אחר עובר לחזית או התצוגה משתנה, המטלה מסתיימת. במפגש בכיתה, ההסבר והתוצאות יופיעו אחרי אישור המרצה.",
        "A size check, a room for 30 seconds, then a few short tasks": "בדיקת גודל, חדר שמוצג 30 שניות, ואז כמה מטלות קצרות"
    }),
    runner: section({
        "Seen: left button. Not seen: right button.": "״ראיתי״: הכפתור השמאלי. ״לא ראיתי״: הכפתור הימני.",
        "Not seen: left button. Seen: right button.": "״לא ראיתי״: הכפתור השמאלי. ״ראיתי״: הכפתור הימני.",
        "Seen: left button or F. Not seen: right button or J.": "״ראיתי״: הכפתור השמאלי או F. ״לא ראיתי״: הכפתור הימני או J.",
        "Not seen: left button or F. Seen: right button or J.": "״לא ראיתי״: הכפתור השמאלי או F. ״ראיתי״: הכפתור הימני או J.",
        // the size check
        "Before the start: a short size check.": "לפני ההתחלה: בדיקת גודל קצרה.",
        "The room will be shown at this size. Can you clearly make out both objects?": "החדר יוצג בגודל הזה. האם אתם רואים בבירור את שני החפצים?",
        // the specification's message, verbatim (lower-case du)
        "Please use a larger view or turn your device.": "הגדילו את התצוגה או סובבו את המכשיר.",
        "Please zoom the page back to its normal size before you start.": "לפני ההתחלה החזירו את הדף לגודל הרגיל.",
        "I can clearly make out both": "אני רואה בבירור את שניהם",
        "Not clearly": "לא בבירור",
        // the screen before the picture
        "The room will now be shown for 30 seconds. Look at it carefully.": "החדר יוצג עכשיו במשך 30 שניות. התבוננו בו היטב.",
        "Then ten digits follow, one every 3 seconds. Decide for each digit whether it is even or odd.": "אחר כך יופיעו עשרה מספרים בני ספרה אחת, מספר חדש כל 3 שניות. החליטו על כל מספר אם הוא זוגי או אי־זוגי.",
        "Even: left button or F. Odd: right button or J.": "זוגי: הכפתור השמאלי או F. אי־זוגי: הכפתור הימני או J.",
        "Even: left button. Odd: right button.": "זוגי: הכפתור השמאלי. אי־זוגי: הכפתור הימני.",
        "Keep this page in front while the room is shown; otherwise the run ends.": "השאירו את הדף הזה בחזית כל עוד מוצג החדר, אחרת המטלה מסתיימת.",
        "Show the room": "הצגת החדר",
        // the picture's neutral accessible name
        "Picture of a room": "תמונה של חדר",
        // the digits
        "Even or odd?": "זוגי או אי־זוגי?",
        "even": "זוגי",
        "odd": "אי־זוגי",
        // the test
        "Object ": "חפץ ",
        " of 16": " מתוך 16",
        // the specification's question and buttons
        "Was this object visible in the picture?": "האם החפץ הזה היה בתמונה?",
        "Seen": "ראיתי",
        "Not seen": "לא ראיתי",
        // the specification's instruction before the test, verbatim (lower-case du)
        "Decide for each object whether it was visible in the picture. Answer from memory. You cannot look at the picture again now.": "החליטו על כל חפץ אם הוא היה בתמונה. ענו לפי הזיכרון. עכשיו אי אפשר לראות שוב את התמונה.",
        "You have up to 6 seconds for each object.": "לכל חפץ יש לכם עד 6 שניות.",
        "Start": "התחלה",
        // the neutral pages after an interruption
        "The page was in the background or another window was in front. This object is not counted and will not be shown again. Continue when you are ready.": "הדף היה ברקע או שחלון אחר היה בחזית. החפץ הזה לא נספר ולא יוצג שוב. המשיכו כשתהיו מוכנים.",
        "Continue": "המשך",
        "Run interrupted": "המטלה הופסקה באמצע",
        "While the room was shown, the page was hidden, another window came to the front or the view changed. This run is saved as interrupted and is not part of the class results; the room will not be shown again.": "בזמן שהוצג החדר, הדף היה מוסתר, חלון אחר עבר לחזית או שהתצוגה השתנתה. המטלה נשמרה כמטלה שהופסקה ולא נכללת בתוצאות הכיתה. החדר לא יוצג שוב.",
        "OK": "אישור",
        "Done. Thank you.": "סיימתם. תודה."
    }),
    summary: section({
        "Schema-guided scene memory: what was in the office?": "זיכרון סצנה מונחה סכמה: מה היה במשרד?",
        "Run interrupted: while the room was shown, the page was hidden, another window came to the front or the view changed. This run is not evaluated and is not part of the class results.": "המטלה הופסקה באמצע: בזמן שהוצג החדר, הדף היה מוסתר, חלון אחר עבר לחזית או שהתצוגה השתנתה. התשובות שלכם לא מנותחות ולא נכללות בתוצאות הכיתה.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "המטלה כבר הופעלה קודם במכשיר הזה. הפעם היא נספרת בנפרד ולא נכללת בתוצאות הכיתה.",
        "Your difference in false recognitions (missing office-typical minus missing unusual objects): ": "ההפרש שלכם בזיהויים הכוזבים (חפצים חסרים אופייניים למשרד פחות חפצים חסרים יוצאי דופן): ",
        " points.": " נקודות אחוז.",
        "With four objects per kind, this value moves in coarse steps and is very uncertain.": "יש רק ארבעה חפצים מכל סוג, ולכן הערך הזה משתנה בקפיצות גדולות והוא מאוד לא ודאי.",
        // the specification's sentence, verbatim
        "Answers to several objects are missing for the comparison.": "חסרות תשובות על כמה חפצים, ולכן אי אפשר להשוות.",
        // the four cells
        "In the picture: judged as seen": "היו בתמונה, סומנו ״ראיתי״",
        "Not in the picture: judged as seen": "לא היו בתמונה, סומנו ״ראיתי״",
        "Office-typical objects": "חפצים אופייניים למשרד",
        "Unusual objects": "חפצים יוצאי דופן",
        " of ": " מתוך ",
        "no valid answer": "אין תשובה תקינה",
        "No answer in time:": "ללא תשובה בזמן:",
        " of 16": " מתוך 16",
        "Not counted after an interruption:": "לא נספרו בגלל הפסקה באמצע:",
        // the specification's resolution, verbatim; both pictures (also the projector panel) and the solution by form
        "The two pictures contained different objects. This makes it possible to compare, for each object, how often it was remembered when it was actually present or absent.": "בשתי התמונות היו חפצים שונים. כך אפשר להשוות לגבי כל חפץ כמה פעמים זכרו אותו כשהוא באמת היה בתמונה וכמה פעמים כשלא היה בה.",
        "Picture A": "תמונה A",
        "Picture B": "תמונה B",
        "your picture": "התמונה שלכם",
        "Office-typical: ": "אופייניים למשרד: ",
        "Unusual: ": "יוצאי דופן: ",
        "Object": "חפץ",
        "In picture": "בתמונה",
        "Shaded rows: objects in your picture. Bold answers: judged as seen although the object was missing from your picture.": "שורות מוצללות: חפצים שהיו בתמונה שלכם. תשובות מודגשות: סומנו ״ראיתי״ אף שהחפץ לא היה בתמונה שלכם.",
        "Your answer": "התשובה שלכם",
        "office-typical": "אופייני למשרד",
        "unusual": "יוצא דופן",
        "Seen": "ראיתי",
        "Not seen": "לא ראיתי",
        "No answer in time": "ללא תשובה בזמן",
        "Not counted (interruption)": "לא נספרה (הפסקה באמצע)",
        "not asked": "השאלה לא נשאלה"
    })
} satisfies TaskRuntimeCopyEntry
