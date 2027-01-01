import { section, type TaskRuntimeCopyEntry } from "../types"

// v0.17.1: Choosing and estimating (false consensus); the specification's
// German wording with the lower-case "du"
export default {
    instructions: section({
        "Choosing and estimating": "בחירה ואומדן",
        "You answer four short questions about your preferences. Each time, choose the alternative that suits you better at the moment. Then you estimate how many of the people doing this task in your course today will choose option A. Include yourself.": "תענו על ארבע שאלות קצרות על ההעדפות שלכם. בכל שאלה בחרו את האפשרות שמתאימה לכם יותר כרגע. אחר כך העריכו כמה מהאנשים שעושים היום את המטלה בכיתה שלכם יבחרו באפשרות A. כללו גם את עצמכם.",
        "Please do not discuss your answers with others yet. You can skip a question. ": "אל תדברו עדיין עם אחרים על התשובות שלכם. אפשר לדלג על שאלה. ",
        "The explanation and the results are shown after the shared reveal.": "ההסבר והתוצאות יופיעו אחרי אישור המרצה.",
        "The explanation appears right after the last question.": "ההסבר יופיע מייד אחרי השאלה האחרונה.",
        "How to respond": "איך עונים",
        "Choose A or B, then type a percentage": "בוחרים A או B, ואז מקלידים אחוז",
        "Total questions: 4": "סך כל השאלות: 4"
    }),
    runner: section({
        "Question 1 of 4": "שאלה 1 מתוך 4",
        "A short question about your preferences": "שאלה קצרה על ההעדפות שלכם",
        "Option A": "אפשרות A",
        "Option B": "אפשרות B",
        "Then your estimate in percent": "אחר כך האומדן שלכם באחוזים",
        "Your answers so far are saved. The task continues with the next open question.": "התשובות שעניתם עד עכשיו נשמרו. המטלה ממשיכה בשאלה הבאה שעוד לא נענתה.",
        "Continue to the estimate": "המשך לאומדן",
        "Skip question": "דילוג על השאלה",
        "Your choice": "הבחירה שלכם",
        "0 % = nobody; 100 % = everybody": "0% = אף אחד; 100% = כולם",
        "Please enter a whole number from 0 to 100.": "הקלידו מספר שלם מ־0 עד 100.",
        "Save estimate": "שמירת האומדן",
        "Your answers are saved.": "התשובות שלכם נשמרו."
    }, {
        "Question ": "שאלה ",
        " of 4": " מתוך 4"
    }),
    summary: section({
        "False consensus: assumed similarity": "אפקט הקונצנזוס הכוזב: דמיון משוער",
        "Your four answers": "ארבע התשובות שלכם",
        "Your choice": "הבחירה שלכם",
        "skipped": "דילוג",
        "not answered": "ללא תשובה",
        "Your estimate for option A": "האומדן שלכם לאפשרות A",
        "No complete pair: this question is not in the comparison.": "הזוג לא שלם, ולכן השאלה הזאת לא נכללת בהשוואה.",
        "More people are needed to compare the choice groups.": "כדי להשוות בין מי שבחרו A למי שבחרו B דרושים עוד משתתפים.",
        "Explanation": "הסבר"
    })
} satisfies TaskRuntimeCopyEntry
