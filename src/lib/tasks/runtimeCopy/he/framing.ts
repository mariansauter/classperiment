import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "A decision about two programmes": "החלטה על שתי תוכניות",
        "Read the hypothetical situation and choose the programme you prefer, using only the stated outcomes. Decide independently and discuss it after the shared explanation.": "קראו את תיאור המצב ההיפותטי ובחרו את התוכנית שאתם מעדיפים, רק לפי התוצאות שכתובות בו. החליטו לבד, ודונו בזה רק אחרי ההסבר בכיתה.",
        "There is no time limit, and you may skip the decision. The explanation will be released to the class together.": "אין מגבלת זמן, ואפשר לדלג על ההחלטה. ההסבר יוצג לכל הכיתה יחד.",
        "How to respond": "איך עונים",
        "Choose a programme, then confirm": "בחרו תוכנית ואשרו",
        "Total decisions: 1": "סך כל ההחלטות: 1"
    }),
    runner: section({
        "Programme A": "תוכנית A",
        "Programme B": "תוכנית B",
        "One decision between two programmes": "החלטה אחת בין שתי תוכניות",
        "Decision 1 of 1": "החלטה 1 מתוך 1",
        "The situation": "המצב",
        "Choose Programme A": "בחירה בתוכנית A",
        "Choose Programme B": "בחירה בתוכנית B",
        "Confirm choice": "אישור הבחירה",
        "Skip the decision": "דילוג על ההחלטה",
        "Your decision is saved.": "ההחלטה שלכם נשמרה."
    }),
    summary: section({
        "Risky-choice framing": "מסגור בבחירה בתנאי סיכון",
        "Your wording": "הניסוח שקיבלתם",
        "Gains: the people saved": "רווחים: האנשים שיינצלו",
        "Losses: the people who die": "הפסדים: האנשים שימותו",
        "Your choice": "הבחירה שלכם",
        "The safe programme": "התוכנית הבטוחה",
        "The risky programme": "התוכנית עם הסיכון",
        "Skipped": "דילוג",
        "shown as Programme A": "הוצגה בתור תוכנית A",
        "shown as Programme B": "הוצגה בתור תוכנית B",
        "Decision time": "זמן ההחלטה",
        "s": "שנ׳",
        "Both wordings describe the same outcomes": "שני הניסוחים מתארים את אותן התוצאות",
        "Wording": "ניסוח",
        "Safe programme": "תוכנית בטוחה",
        "Risky programme": "תוכנית עם סיכון",
        "Gains": "רווחים",
        "Losses": "הפסדים"
    })
} satisfies TaskRuntimeCopyEntry
