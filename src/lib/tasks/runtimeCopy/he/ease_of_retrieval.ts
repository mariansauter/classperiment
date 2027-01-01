import { section, type TaskRuntimeCopyEntry } from "../types"

// Ease of retrieval (v0.17.4): the chrome of "Remembering and judging"
// (the specification's buttons and steps); the task's texts (the two
// recall instructions, the privacy sentence, both questions and their
// labels) come from easeOfRetrievalMaterials.ts in the device's language
export default {
    instructions: section({
        "Remembering and judging": "היזכרות ושיפוט",
        // the specification's common introduction, verbatim (lower-case du)
        "First you recall a few everyday situations, then you answer two short questions. Write only brief keywords, and no names or confidential details. Your notes are not shown to the class.": "קודם היזכרו בכמה מצבים מחיי היום־יום, ואחר כך ענו על שתי שאלות קצרות. רשמו רק מילות מפתח קצרות, בלי שמות ובלי פרטים אישיים רגישים. מה שתרשמו לא יוצג לכיתה.",
        "Afterwards, answer according to your impression at this moment. ": "אחר כך ענו לפי הרושם שלכם ברגע זה. ",
        // in a session; on /try the explanation and the own result follow the task at once
        "The explanation and the results appear once they are released to the whole class.": "ההסבר והתוצאות יופיעו אחרי אישור המרצה.",
        "The explanation and your result appear right after the task.": "ההסבר והתוצאה שלכם יופיעו מייד אחרי המטלה."
    }),
    runner: section({
        // the step line: Erinnern → Einschätzen → Abschluss
        "Progress": "התקדמות",
        "Remember": "היזכרות",
        "Judge": "שיפוט",
        "Finish": "סיום",
        // the specification's buttons (a no-break space before the dash:
        // on a phone the second line never starts with it)
        "Start the recall phase": "התחלת שלב ההיזכרות",
        "Continue to judging": "המשך לשיפוט",
        "I can't think of anything else right now – continue": "לא עולה לי כרגע שום דבר נוסף – המשך",
        "Save answer": "שמירת התשובה",
        "Skip question": "דילוג על השאלה",
        // the countdown, its announcements and the line after the deadline
        "Seconds left": "שניות שנותרו",
        "seconds left": "שניות נותרו",
        "Time is up.": "הזמן נגמר.",
        // the fields' accessible names and the disabled button's hint
        "Situation": "מצב",
        "Available once every field holds at least three characters, or when the time is up.": "הכפתור יהיה פעיל כשבכל שדה יהיו לפחות שלושה תווים, או כשהזמן ייגמר.",
        "Choose a value first, then save it.": "קודם בחרו ערך, ואז שמרו אותו.",
        "Your answers are saved.": "התשובות שלכם נשמרו.",
        // material interface texts (v0.23): the German variant derives them from these keys
        "Your keywords are for you alone. What is kept for the analysis is the number of keywords, the time you needed and your answers on the two scales.": "מילות המפתח מיועדות לכם בלבד. לניתוח נשמרים מספר מילות המפתח, הזמן שלקח לכם והתשובות שלכם בשני הסולמות."
    }),
    summary: section({
        "Availability heuristic: ease of retrieval": "יוריסטיקת הזמינות: קלות השליפה",
        "Situations requested": "מספר המצבים המבוקש",
        "Keywords entered": "מילות מפתח שנרשמו",
        "fields with at least 3 characters": "שדות עם 3 תווים לפחות",
        "Your self-rating": "הדירוג העצמי שלכם",
        "Ease of recall": "קלות ההיזכרות",
        "Skipped": "דילוג",
        // the specification's sentence (lower-case du)
        "This is your judgement in this run. The task is not a personality test.": "זה השיפוט שלכם בפעם הזאת. המטלה היא לא מבחן אישיות.",
        "This device had already started the recall in this session. Such a run is counted apart and is not part of the class results.": "שלב ההיזכרות כבר הופעל קודם במכשיר הזה במפגש הנוכחי. הפעם המטלה נספרת בנפרד ולא נכללת בתוצאות הכיתה."
    })
} satisfies TaskRuntimeCopyEntry
