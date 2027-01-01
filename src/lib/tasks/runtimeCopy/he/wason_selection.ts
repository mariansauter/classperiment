import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    // the problems, the cards, the closing question, the result and the
    // panel come from the material in the device's language
    // (wasonSelectionMaterials.ts); these are the instructions and the
    // preview, verbatim from the specification (lower-case du)
    instructions: section({
        "Four cards, one rule": "ארבעה קלפים, כלל אחד",
        "You will see four cards and a rule, twice. Each time, think about which cards you would have to turn over to check the rule, and select exactly those. There is no time limit. Please work on your own, without searching the internet, and talk to others about it only after the shared explanation. Please stay on this page until you have finished. A short question follows at the end.": "פעמיים יופיעו ארבעה קלפים וכלל. בכל פעם חשבו אילו קלפים צריך להפוך כדי לבדוק את הכלל, ובחרו בדיוק אותם. אין הגבלת זמן. עבדו לבד, בלי לחפש באינטרנט, ודברו על זה עם אחרים רק אחרי ההסבר בכיתה. הישארו בדף הזה עד שתסיימו. בסוף תופיע שאלה קצרה.",
        "How to answer": "איך עונים",
        "Tap or click the cards you want to select, then save your selection. You can deselect a card before saving.": "לחצו על הקלפים שאתם רוצים לבחור, ואחר כך שמרו את הבחירה. לפני השמירה אפשר לבטל בחירה של קלף.",
        "Problems: 2 and one short question": "בעיות: 2 ושאלה קצרה אחת"
    }),
    // the preview on the instructions page
    runner: section({
        "Two rules, four cards each": "שני כללים, ארבעה קלפים לכל כלל",
        // the interface texts the material module holds (wasonSelectionMaterials.ts): German from here since v0.23; the problems' texts, the faces and the last question stay material
        "Problem 1 of 2": "בעיה 1 מתוך 2",
        "Problem 2 of 2": "בעיה 2 מתוך 2",
        "Tap or click a card to select it. Tap or click it again to deselect it.": "לחצו על קלף כדי לבחור בו. לחיצה נוספת מבטלת את הבחירה.",
        "No card selected yet.": "עדיין לא נבחר קלף.",
        "selected": "נבחר",
        "Save selection": "שמירת הבחירה",
        "Skip this question": "דילוג על השאלה",
        "One last question": "שאלה אחרונה",
        "Save answer": "שמירת התשובה",
        "Your answers have been saved.": "התשובות שלכם נשמרו."
    }, {
        "Selected: ": "נבחרו: ",
        "Card: ": "קלף: ",
        "Card ": "קלף "
    }),
    // the interface texts the material module holds (wasonSelectionMaterials.ts): German from here since v0.23; the problems' texts, the faces and the last question stay material
    summary: section({
        "Letter rule": "כלל האותיות",
        "Drinks rule": "כלל המשקאות",
        "Problem 1: letter rule": "בעיה 1: כלל האותיות",
        "Problem 2: drinks rule": "בעיה 2: כלל המשקאות",
        "Must be turned over": "צריך להפוך",
        "if there is an odd number on the back, the rule is broken.": "אם בצד השני יש מספר אי־זוגי, הכלל מופר.",
        "Not needed": "לא צריך להפוך",
        "the rule says nothing about cards with a consonant.": "הכלל לא אומר דבר על קלפים עם עיצור.",
        "even a consonant behind the 4 does not break the rule.": "גם עיצור בצד השני של הקלף 4 לא מפר את הכלל.",
        "if there is a vowel on the back, the rule is broken.": "אם בצד השני יש אות תנועה, הכלל מופר.",
        "if the person is under 18, the rule is broken.": "אם הגיל נמוך מ־18, הכלל מופר.",
        "someone who is not drinking beer cannot break this rule.": "בלי בירה אי אפשר להפר את הכלל הזה.",
        "at 25 the person never breaks the rule, whatever they drink.": "בגיל 25 הכלל לא מופר בשום מקרה, ולא משנה מה שותים.",
        "if the person is drinking beer, the rule is broken.": "אם שותים בירה, הכלל מופר.",
        "Wason selection task": "מטלת הבחירה של וייסון",
        "You chose it.": "בחרתם בו.",
        "You did not choose it.": "לא בחרתם בו.",
        "Matches the solution: yes": "הבחירה תואמת לפתרון: כן",
        "Matches the solution: no": "הבחירה תואמת לפתרון: לא",
        "You skipped this question.": "דילגתם על השאלה הזאת.",
        "This answer does not count in the class results because the page was left, or the screen was locked, for a longer time during the problem.": "התשובה הזאת לא נכללת בתוצאות הכיתה, כי במהלך הבעיה יצאתם מהדף או שהמסך היה נעול לזמן ממושך.",
        "This answer does not count in the class results because the page was left, or the screen was locked, for a longer time during problem 1.": "התשובה הזאת לא נכללת בתוצאות הכיתה, כי במהלך בעיה 1 יצאתם מהדף או שהמסך היה נעול לזמן ממושך.",
        "Your answer on prior knowledge: ": "התשובה שלכם על היכרות קודמת: ",
        "Yes": "כן",
        "No": "לא",
        "Not sure": "קשה לי לומר",
        "skipped": "דילוג",
        "Which cards can break the rule?": "אילו קלפים יכולים להפר את הכלל?",
        "Show solution": "הצגת הפתרון",
        "Hide solution": "הסתרת הפתרון",
        "Both rules have the same if-then form: if p, then q. Such a rule is broken only by a card with p on one side and not-q on the other. The drinks rule is also an obligation: the search is for rule breakers.": "לשני הכללים אותה צורה: אם p, אז q. כלל כזה מופר רק בקלף שיש בו p בצד אחד ולא־q בצד השני. כלל המשקאות הוא גם כלל של חובה: מחפשים מקרים שבהם הכלל מופר."
    }, {
        "Card: ": "קלף: ",
        "Card ": "קלף ",
        "Your selection: ": "הבחירה שלכם: ",
        " · Needed: ": " · צריך להפוך: "
    })
} satisfies TaskRuntimeCopyEntry
