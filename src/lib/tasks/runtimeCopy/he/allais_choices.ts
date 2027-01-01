import { section, type TaskRuntimeCopyEntry } from "../types"

// Allais choices (v0.17.2): every text of the runner, the result view and
// the projector panel comes from the locale's material
// (allaisChoicesMaterials.ts); only the instructions and the preview
// are English JSX
export default {
    instructions: section({
        "Two choices": "שתי בחירות",
        // the specification's introduction, verbatim (lower-case du)
        "You compare two imagined prize offers, twice. Imagine that exactly one of the offers would be played out once for you. There is no participation fee and there are no losses; in fact, no money is paid out in this task. Each time, choose the offer you would rather have. You can also say that both are equally attractive. The explanation and the class results appear once they are released to the whole class.": "תשוו פעמיים בין שתי הצעות פרס היפותטיות. דמיינו שתיערך עבורכם הגרלה אחת, לפי אחת ההצעות בלבד. אין דמי השתתפות ואין הפסדים. בפועל לא משולם כסף במטלה הזאת. בכל פעם בחרו את ההצעה שהייתם מעדיפים לקבל. אפשר גם לענות ששתי ההצעות אטרקטיביות באותה מידה. ההסבר ותוצאות הכיתה יופיעו אחרי אישור המרצה.",
        "How to respond": "איך עונים",
        "First one short question on chances, then two decisions. Choose an offer or one of the two other answers, then save.": "קודם שאלה קצרה אחת על סיכויים, ואחריה שתי החלטות. בחרו הצעה או אחת משתי התשובות האחרות, ואז שמרו.",
        "Total decisions: 2": "סך כל ההחלטות: 2"
    }),
    // the preview on the instructions page
    runner: section({
        "Offer": "הצעה",
        "One question, then two decisions": "שאלה אחת, ואז שתי החלטות",
        // the interface texts the material module holds (allaisChoicesMaterials.ts): German from here since v0.23
        "Before the decisions: one question": "לפני ההחלטות: שאלה אחת",
        "Confirm answer": "אישור התשובה",
        "Skip the question": "דילוג על השאלה",
        "Thank you. This run ends here; no decisions will be evaluated.": "תודה. המטלה מסתיימת כאן, ואין החלטות לניתוח.",
        "Decision 1 of 2": "החלטה 1 מתוך 2",
        "Decision 2 of 2": "החלטה 2 מתוך 2",
        "Offer A": "הצעה A",
        "Offer B": "הצעה B",
        "Offer C": "הצעה C",
        "Offer D": "הצעה D",
        "Skip this decision": "דילוג על ההחלטה",
        "Save decision": "שמירת ההחלטה",
        "Your decisions are saved.": "ההחלטות שלכם נשמרו.",
        // the note under the offers (v0.23)
        "All figures refer to a single draw.": "כל הנתונים מתייחסים להגרלה אחת בלבד."
    }),
    // the interface texts the material module holds (allaisChoicesMaterials.ts): German from here since v0.23
    summary: section({
        "Offer A": "הצעה A",
        "Offer B": "הצעה B",
        "Offer C": "הצעה C",
        "Offer D": "הצעה D",
        "Allais paradox: two lottery choices": "פרדוקס אלה (Allais): שתי בחירות בין הגרלות",
        "This run ended after the question before the decisions; no decisions were recorded. The resolution of the two decisions follows.": "המטלה הסתיימה אחרי השאלה שלפני ההחלטות, ולא נקלטו החלטות. עכשיו ההסבר לשתי ההחלטות.",
        "Your two choices": "שתי הבחירות שלכם",
        "Decision between A and B": "החלטה בין A ל־B",
        "Decision between C and D": "החלטה בין C ל־D",
        "Both equally attractive": "שתיהן אטרקטיביות באותה מידה",
        "You skipped this decision": "דילגתם על ההחלטה הזאת",
        "Your combination": "הצירוף שלכם",
        "A and C": "A ו־C",
        "A and D": "A ו־D",
        "A and both equally attractive (C or D)": "A; שתיהן אטרקטיביות באותה מידה (C או D)",
        "A and skipped (C or D)": "A; דילוג (C או D)",
        "B and C": "B ו־C",
        "B and D": "B ו־D",
        "B and both equally attractive (C or D)": "B; שתיהן אטרקטיביות באותה מידה (C או D)",
        "B and skipped (C or D)": "B; דילוג (C או D)",
        "both equally attractive (A or B) and C": "שתיהן אטרקטיביות באותה מידה (A או B); C",
        "both equally attractive (A or B) and D": "שתיהן אטרקטיביות באותה מידה (A או B); D",
        "both equally attractive (A or B) and both equally attractive (C or D)": "שתיהן אטרקטיביות באותה מידה (A או B); שתיהן אטרקטיביות באותה מידה (C או D)",
        "both equally attractive (A or B) and skipped (C or D)": "שתיהן אטרקטיביות באותה מידה (A או B); דילוג (C או D)",
        "skipped (A or B) and C": "דילוג (A או B); C",
        "skipped (A or B) and D": "דילוג (A או B); D",
        "skipped (A or B) and both equally attractive (C or D)": "דילוג (A או B); שתיהן אטרקטיביות באותה מידה (C או D)",
        "skipped (A or B) and skipped (C or D)": "דילוג (A או B); דילוג (C או D)",
        "There is no right or wrong answer here, and two answers say nothing general about how reasonable someone is.": "אין כאן תשובה נכונה או לא נכונה, ושתי תשובות לא אומרות שום דבר כללי על מידת ההיגיון של אדם.",
        "Resolution: the same 100 cases": "ההסבר: אותם 100 מקרים",
        "Think of the 100 equally likely cases of each offer as numbered 1 to 100. Each column shows what an offer pays in these cases.": "בכל הצעה יש 100 מקרים, והסיכוי לכל מקרה שווה. דמיינו שהם ממוספרים מ־1 עד 100. כל עמודה מראה כמה כל הצעה משלמת במקרים האלה.",
        "Choice between A and B": "בחירה בין A ל־B",
        "Choice between C and D": "בחירה בין C ל־D",
        "Cases 1–89 give €1,000,000 with A and with B, and €0 with C and with D.": "במקרים 1 עד 89 מקבלים 1,000,000 אירו ב־A וב־B, ו־0 אירו ב־C וב־D.",
        "Cases 90–99 give €1,000,000 with A and with C, and €5,000,000 with B and with D.": "במקרים 90 עד 99 מקבלים 1,000,000 אירו ב־A וב־C, ו־5,000,000 אירו ב־B וב־D.",
        "Case 100 gives €1,000,000 with A and with C, and €0 with B and with D.": "במקרה 100 מקבלים 1,000,000 אירו ב־A וב־C, ו־0 אירו ב־B וב־D.",
        "This makes the common change visible: the choice between C and D arises from the choice between A and B by changing the same cases 1–89 from €1,000,000 to €0 in both offers. In cases 90–100, A and C are the same, and so are B and D.": "כך רואים את השינוי המשותף: הבחירה בין C ל־D מתקבלת מהבחירה בין A ל־B כשבשתי ההצעות משנים את אותם מקרים, 1 עד 89, מ־1,000,000 אירו ל־0 אירו. במקרים 90 עד 100 אין הבדל בין A ל־C, וגם לא בין B ל־D.",
        "With strict preferences, the classic pattern A and D, like the reverse switch B and C, reverses the ranking under the same common change; that is what the independence axiom of expected utility theory rules out.": "כשיש העדפה ברורה בשתי ההחלטות, הדפוס הקלאסי A ו־D, וכמוהו המעבר ההפוך B ו־C, הופך את סדר ההעדפה אף שהשינוי בשתי ההצעות זהה. את זה בדיוק שוללת אקסיומת האי־תלות של תאוריית התועלת הצפויה.",
        "Show the expected money values": "הצגת התוחלות הכספיות",
        "Hide the expected money values": "הסתרת התוחלות הכספיות",
        "Expected money values": "תוחלות כספיות",
        "The expected money value weights every amount by its chance and adds the results.": "כדי לחשב את התוחלת הכספית מכפילים כל סכום בסיכוי שלו ומחברים את התוצאות.",
        "For example B: 0.89 × €1,000,000 + 0.10 × €5,000,000 + 0.01 × €0 = €1,390,000.": "לדוגמה B: 0.89 × €1,000,000 + 0.10 × €5,000,000 + 0.01 × €0 = €1,390,000.",
        "A higher expected money value does not make an offer the right choice that everyone must make. Expected utility theory weights the utility of the amounts, and with a curved utility function, preferring the sure €1,000,000 can be consistent with it.": "תוחלת כספית גבוהה יותר לא הופכת הצעה לבחירה הנכונה שכולם חייבים לבחור בה. תאוריית התועלת הצפויה משקללת את התועלת של הסכומים, וכשפונקציית התועלת לא לינארית, גם העדפה של 1,000,000 אירו בטוחים יכולה להתיישב איתה.",
        "Cases 1–89": "מקרים 1-89",
        "Cases 90–99": "מקרים 90-99",
        "Case 100": "מקרה 100"
    })
} satisfies TaskRuntimeCopyEntry
