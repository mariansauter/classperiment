import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Four short judgement questions": "ארבע שאלות שיפוט קצרות",
        "You read four invented short cases. In two cases you compare statements; in two cases you give a probability in percent. Please use only the information of the respective text and answer on your own.": "לפניכם ארבעה מקרים קצרים ובדויים. בשניים מהם משווים בין היגדים, ובשניים מעריכים הסתברות באחוזים. הסתמכו רק על המידע שבטקסט וענו לבד.",
        "Statements are meant literally: additional attributes remain open when a statement does not mention them. There is no time limit. You may skip any case. The explanation follows after the shared reveal.": "קראו כל היגד כלשונו: אם היגד לא מזכיר תכונה מסוימת, אי אפשר לדעת ממנו אם היא מתקיימת או לא. אין מגבלת זמן, ואפשר לדלג על כל מקרה. ההסבר יבוא אחרי הצגת התוצאות בכיתה.",
        "How to respond": "איך עונים",
        "Choose a statement or type a percentage": "בחרו היגד או הקלידו אחוז",
        "Total cases: 4": "סך כל המקרים: 4"
    }),
    runner: section({
        "Case 1 of 2": "מקרה 1 מתוך 2",
        "Which statement is more probable?": "איזה היגד סביר יותר?",
        "Statement 1": "היגד 1",
        "Statement 2": "היגד 2",
        "Both equally probable": "שניהם סבירים באותה מידה",
        "Then two probability questions": "אחר כך שתי שאלות הסתברות",
        "Continue": "המשך",
        "Confirm answer": "אישור התשובה",
        "Confirm probability": "אישור ההסתברות",
        "Skip this case": "דילוג על המקרה",
        "Your answers are saved.": "התשובות שלכם נשמרו.",
        // material interface texts (v0.23): the German variant derives them from these keys
        "Two probability questions follow now.": "עכשיו שתי שאלות הסתברות.",
        "Please enter a whole number from 0 to 100, or skip the case.": "הקלידו מספר שלם מ־0 עד 100, או דלגו על המקרה."
    }, {
        "Part 1 · Compare statements · Case ": "חלק 1 · השוואת היגדים · מקרה ",
        "Part 2 · Estimate probabilities · Case ": "חלק 2 · אומדן הסתברויות · מקרה ",
        " of 2": " מתוך 2"
    }),
    summary: section({
        "Representativeness: conjunction and base rates": "ייצוגיות: צירוף ושיעורי בסיס",
        "Part 1: comparing statements": "חלק 1: השוואת היגדים",
        "Part 2: estimating probabilities": "חלק 2: אומדן הסתברויות",
        "Your answer: ": "התשובה שלכם: ",
        "skipped / not answered": "דילוג / ללא תשובה",
        "Your probability": "ההסתברות שהערכתם",
        "Share given": "השיעור הנתון",
        "Deviation": "סטייה",
        "matches the share given": "זהה לשיעור הנתון",
        "pts": "נק׳"
    })
} satisfies TaskRuntimeCopyEntry
