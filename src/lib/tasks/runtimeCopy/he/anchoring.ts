import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Four estimation questions": "ארבע שאלות אומדן",
        "You answer four knowledge questions. For each question you first compare a given number with the value you suspect. Then you enter your own estimate. Round to whole numbers.": "לפניכם ארבע שאלות ידע. בכל שאלה השוו קודם בין מספר נתון ובין הערך שנראה לכם נכון. אחר כך הקלידו אומדן משלכם. עגלו למספרים שלמים.",
        "Please estimate without looking anything up, without a calculator and without talking to others. There is no time limit. You may skip any question. The given numbers and the purpose of the task are explained after the shared reveal.": "העריכו בלי לחפש מידע, בלי מחשבון ובלי לדבר עם אחרים. אין מגבלת זמן, ואפשר לדלג על כל שאלה. ההסבר על המספרים הנתונים ועל מטרת המטלה יבוא אחרי הצגת התוצאות בכיתה.",
        "How to respond": "איך עונים",
        "Compare, then type your estimate": "השוו, ואז הקלידו אומדן",
        "Total questions: 4": "סך כל השאלות: 4"
    }),
    runner: section({
        "Question 1 of 4": "שאלה 1 מתוך 4",
        "Smaller or larger than a given number?": "קטן או גדול ממספר נתון?",
        "Then your own estimate as a whole number": "אחר כך אומדן משלכם, במספר שלם",
        "Continue to the estimate": "המשך לאומדן",
        "Skip the comparison": "דילוג על ההשוואה",
        "Confirm estimate": "אישור האומדן",
        "Skip this estimate": "דילוג על האומדן",
        "Your answers are saved.": "התשובות שלכם נשמרו.",
        // material interface texts (v0.23): the German variant derives them from these keys
        "Whole numbers only; you may skip the estimate.": "מספרים שלמים בלבד. אפשר לדלג על האומדן.",
        "Please enter a whole number from 1 to 999999999 without thousands separators, or skip the estimate.": "הקלידו מספר שלם מ־1 עד 999999999 בלי פסיקים, או דלגו על האומדן."
    }, {
        "Question ": "שאלה ",
        " of 4 · Comparison": " מתוך 4 · השוואה",
        " of 4 · Estimate": " מתוך 4 · אומדן"
    }),
    summary: section({
        "Anchoring": "עיגון",
        "Your four estimates": "ארבעת האומדנים שלכם",
        "Your estimate": "האומדן שלכם",
        "skipped / not answered": "דילוג / ללא תשובה",
        "Number you compared with": "המספר להשוואה",
        "Reference value": "ערך הייחוס",
        "The reference values are for orientation only. Accuracy and the anchoring effect are two different questions.": "ערכי הייחוס נועדו להתמצאות בלבד. הדיוק ואפקט העיגון הם שתי שאלות שונות."
    })
} satisfies TaskRuntimeCopyEntry
