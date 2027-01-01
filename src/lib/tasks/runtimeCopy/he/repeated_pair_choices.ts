import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    // the introduction, the question, the cards and the teaching sentence
    // come from the material in the device's language
    // (repeatedPairChoicesMaterials.ts); these are the runner's own words
    instructions: section({
        "Repeated pair choices": "בחירות חוזרות בזוגות",
        "First comes one question about chances. Then choose one of the two offers, “Both equally attractive” or “Skip this decision”, and confirm with “Save decision”. There is no time limit, no feedback and no going back to an earlier decision. You can take a short break between the four sections.": "קודם תופיע שאלה אחת על סיכויים. אחר כך בחרו אחת משתי ההצעות, ״שתיהן אטרקטיביות באותה מידה״ או ״דילוג על ההחלטה״, ואשרו בלחיצה על ״שמירת ההחלטה״. אין מגבלת זמן, אין משוב ואי אפשר לחזור להחלטה קודמת. בין ארבעת השלבים אפשר לעשות הפסקה קצרה.",
        "One question, then 40 decisions in four sections of ten": "שאלה אחת, ואז 40 החלטות בארבעה שלבים של עשר החלטות",
        // the interface texts the material module holds (repeatedPairChoicesMaterials.ts): German from here since v0.23
        "You compare two imagined offers several times. Each offer can pay out an amount of money once, or €0 otherwise. No money is paid out. Decide afresh for each comparison which offer you would rather have, or choose “both equally attractive”. Offers can appear again. The results appear once they are released to the whole class.": "תשוו כמה פעמים בין שתי הצעות היפותטיות. כל הצעה יכולה לתת פעם אחת סכום כסף, ואם לא, 0 אירו. לא משולם כסף. בכל השוואה החליטו מחדש איזו הצעה הייתם מעדיפים, או בחרו ״שתיהן אטרקטיביות באותה מידה״. הצעות עשויות להופיע שוב. התוצאות יופיעו אחרי אישור המרצה."
    }),
    runner: section({
        // the example on the instructions page
        "Two offers per comparison": "שתי הצעות בכל השוואה",
        // the comprehension question (its text is the material's)
        "Before the decisions: one question": "לפני ההחלטות: שאלה אחת",
        "Save answer": "שמירת התשובה",
        "Skip this question": "דילוג על השאלה",
        // the specification's answers and button
        "Both equally attractive": "שתיהן אטרקטיביות באותה מידה",
        "Skip this decision": "דילוג על ההחלטה",
        "Save decision": "שמירת ההחלטה",
        // "Decision 7 of 40 · Section 1 of 4"
        "Decision ": "החלטה ",
        " of 40": " מתוך 40",
        "Section ": "שלב ",
        " of 4": " מתוך 4",
        // the voluntary pause between two sections
        " of 4 is complete. You can take a short break here. Continue when you are ready.": " מתוך 4 הסתיים. אפשר לעשות כאן הפסקה קצרה. המשיכו כשתהיו מוכנים.",
        "Continue": "המשך",
        "Your decisions are saved.": "ההחלטות שלכם נשמרו.",
        // the interface texts the material module holds (repeatedPairChoicesMaterials.ts): German from here since v0.23
        "Thank you. This run ends here; no decisions will be evaluated.": "תודה. המטלה מסתיימת כאן, ואין החלטות לניתוח."
    }),
    summary: section({
        "Intransitivity: repeated pair choices (after Tversky, 1969)": "אי־טרנזיטיביות: בחירות חוזרות בזוגות (על פי Tversky, 1969)",
        "This run follows an earlier start on this device. It is counted apart and is not part of the class results.": "המטלה כבר הופעלה קודם במכשיר הזה. הפעם היא נספרת בנפרד ולא נכללת בתוצאות הכיתה.",
        "The question about chances was not solved in this run, so it ended without decisions.": "הפעם לא ניתנה תשובה נכונה לשאלה על הסיכויים, ולכן המטלה הסתיימה בלי החלטות.",
        "Decisions": "החלטות",
        "of 40 · equally attractive: ": "מתוך 40 · אטרקטיביות באותה מידה: ",
        " · skipped: ": " · דילוגים: ",
        " · equally attractive: ": " · אטרקטיביות באותה מידה: ",
        "Pair directions": "כיווני הזוגות",
        "of 10 pairs with at least 3 of 4 answers for the same offer": "מתוך 10 זוגות: לפחות 3 מתוך 4 תשובות לטובת אותה הצעה",
        "Checked triads": "שלשות שנבדקו",
        "of 10, all three directions determined": "מתוך 10: כל שלושת הכיוונים נקבעו",
        "Observed cycles": "מעגלים שנמצאו",
        "in ": "מתוך ",
        " checked triads": " שלשות שנבדקו",
        " checked triad": " שלשה שנבדקה",
        // no checked triad: no statement about cycles
        "no triad checked": "לא נבדקה אף שלשה",
        "No triad could be checked in this run: no triad has three determined pair directions. So this run allows no conclusion about cycles.": "הפעם לא היה אפשר לבדוק אף שלשה: אין שלשה שנקבעו בה הכיוונים של כל שלושת הזוגות. לכן אי אפשר להסיק מכאן שום דבר על מעגלים.",
        "Directed cycles in your answers:": "מעגלים מכוונים בתשובות שלכם:",
        // "L1 over L2": the terms' "A vor B"
        " over ": " על פני ",
        "No directed cycle in the checked triads of this run.": "לא נמצא מעגל מכוון בשלשות שנבדקו הפעם.",
        "Your answers per pair": "התשובות שלכם לכל זוג",
        "Pair": "זוג",
        "Your four answers": "ארבע התשובות שלכם",
        "Direction": "כיוון",
        "undetermined": "לא נקבע",
        // the terms of the view (after the reveal; not in the glossary, which is open while the result is held)
        "Pair direction": "כיוון הזוג",
        "A pair has a direction when at least three of your four answers to it chose the same offer. Otherwise it stays undetermined; four answers prove no stable preference.": "לזוג יש כיוון כשלפחות בשלוש מתוך ארבע התשובות שלכם נבחרה אותה הצעה. אחרת הכיוון לא נקבע. ארבע תשובות לא מוכיחות העדפה יציבה.",
        "Triad": "שלשה",
        "Three of the five offers with their three pairs. A triad is checked only when all three pairs have a direction.": "שלוש מתוך חמש ההצעות, עם שלושת הזוגות שהן יוצרות. שלשה נבדקת רק כשלכל שלושת הזוגות יש כיוון.",
        "Directed cycle": "מעגל מכוון",
        "The three directions of a triad form a closed loop: A over B, B over C and C over A. Random fluctuations and indifference can produce such a pattern too.": "שלושת הכיוונים של השלשה יוצרים לולאה סגורה: A על פני B, B על פני C ו־C על פני A. גם תנודות אקראיות ואדישות בין ההצעות יכולות ליצור דפוס כזה.",
        "These patterns describe this one run; they are neither a score nor a diagnosis.": "הדפוסים האלה מתארים רק את הפעם הזאת. הם לא ציון ולא אבחון.",
        // the interface texts the material module holds (repeatedPairChoicesMaterials.ts): German from here since v0.23
        "Repeated decisions can produce directed cycles. Random fluctuations, indifference and changing trade-offs can also produce such patterns. This short task shows descriptive choice patterns; it does not prove a stable intransitivity in any person.": "החלטות חוזרות יכולות ליצור מעגלים מכוונים. גם תנודות אקראיות, אדישות בין ההצעות ושינויים בשיקולים יכולים ליצור דפוסים כאלה. המטלה הקצרה הזאת מתארת דפוסי בחירה. היא לא מוכיחה אי־טרנזיטיביות יציבה אצל אף אדם."
    })
} satisfies TaskRuntimeCopyEntry
