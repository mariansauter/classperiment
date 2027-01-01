import { section, type TaskRuntimeCopyEntry } from "../types"

// Since v0.23 the interface texts of endowmentHypotheticalMaterials.ts come
// from here (the English variant's texts are the keys); the introduction, the
// object, the roles, the price prompt and the answers to choose from, the
// role question and the awareness question stay material
export default {
    instructions: section({
        "An object and its price": "חפץ והמחיר שלו"
    }),
    runner: section({
        "Drawing: an upright dark grey A5 notebook with a darker spine on the left and a light grey page edge on the right": "ציור: מחברת A5 בצבע אפור כהה, עומדת לאורכה, עם שדרה כהה יותר משמאל ושולי דפים אפורים בהירים מימין",
        "Amount in euros": "סכום באירו",
        "Or choose an alternative answer:": "או בחרו תשובה אחרת:",
        "Please enter 0 to 1000 € or choose the matching alternative answer.": "הקלידו סכום בין 0 ל־1,000 אירו או בחרו את התשובה האחרת שמתאימה.",
        "Please enter a number with at most two decimal places and without a thousands separator.": "הקלידו מספר עם שתי ספרות לכל היותר אחרי הנקודה, בלי מפריד אלפים.",
        "After you press “Continue”, the answer can no longer be changed.": "אחרי לחיצה על ״המשך״ אי אפשר לשנות את התשובה.",
        "Your role": "התפקיד שלכם",
        "Thank you. This run ends here; no price is recorded.": "תודה. המטלה מסתיימת כאן, ולא נרשם מחיר.",
        "The object and your role": "החפץ והתפקיד שלכם",
        "A question about your role": "שאלה על התפקיד שלכם",
        "Your price": "המחיר שלכם",
        "One last question": "שאלה אחרונה",
        "Continue": "המשך",
        "Thank you. Your answers are saved.": "תודה. התשובות שלכם נשמרו."
    }),
    summary: section({
        "Drawing: an upright dark grey A5 notebook with a darker spine on the left and a light grey page edge on the right": "ציור: מחברת A5 בצבע אפור כהה, עומדת לאורכה, עם שדרה כהה יותר משמאל ושולי דפים אפורים בהירים מימין",
        "Endowment effect: hypothetical valuations": "אפקט הבעלות: הערכות מחיר היפותטיות",
        "“My amount is above 1000 €”": "״הסכום שלי גבוה מ־1,000 אירו״",
        "“I would not give it up for any amount of money”": "״לא אוותר על המחברת תמורת שום סכום״",
        "“I do not want to give an amount”": "״לא רוצה לציין סכום״",
        "“I would not buy it” (a highest buying price of 0 €)": "״לא הייתי קונה את המחברת״ (מחיר קנייה מרבי של 0 אירו)",
        "Your imagined role": "התפקיד שדמיינתם",
        "Selling role: the lowest price at which you would give up the notebook (WTA, willingness to accept)": "מוכרים: המחיר הנמוך ביותר שתמורתו הייתם מוותרים על המחברת (WTA, נכונות לקבל)",
        "Buying role: the highest price you would pay for the notebook (WTP, willingness to pay)": "קונים: המחיר הגבוה ביותר שהייתם משלמים על המחברת (WTP, נכונות לשלם)",
        "Was it clear to you that the situation was only imagined?": "היה לכם ברור שהמצב דמיוני בלבד?",
        "not asked": "השאלה לא נשאלה",
        "This run follows an earlier run on this device. It is counted apart and is not part of the class results.": "המטלה כבר הופעלה קודם במכשיר הזה. הפעם היא נספרת בנפרד ולא נכללת בתוצאות הכיתה.",
        "The object": "החפץ",
        "You answered in the imagined selling role: ": "דמיינתם שאתם מוכרים, ועניתם: ",
        "You answered in the imagined buying role: ": "דמיינתם שאתם קונים, ועניתם: ",
        ". Neither your personal endowment effect nor a measure of your loss aversion can be determined from this.": ". מכאן אי אפשר לקבוע מהו אפקט הבעלות האישי שלכם, וגם לא עד כמה חזקה אצלכם שנאת ההפסד.",
        "Your imagined role was the selling role. The role question was answered differently twice, so this run contains no price. Neither your personal endowment effect nor a measure of your loss aversion can be determined from this.": "דמיינתם שאתם מוכרים. בשאלה על התפקיד נבחרה פעמיים תשובה שלא התאימה לו, ולכן לא נרשם מחיר. מכאן אי אפשר לקבוע מהו אפקט הבעלות האישי שלכם, וגם לא עד כמה חזקה אצלכם שנאת ההפסד.",
        "Your imagined role was the buying role. The role question was answered differently twice, so this run contains no price. Neither your personal endowment effect nor a measure of your loss aversion can be determined from this.": "דמיינתם שאתם קונים. בשאלה על התפקיד נבחרה פעמיים תשובה שלא התאימה לו, ולכן לא נרשם מחיר. מכאן אי אפשר לקבוע מהו אפקט הבעלות האישי שלכם, וגם לא עד כמה חזקה אצלכם שנאת ההפסד."
    })
} satisfies TaskRuntimeCopyEntry
