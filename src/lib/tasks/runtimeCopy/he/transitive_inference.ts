import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the title, the introduction, the
// buttons "Übung starten", "Lernphase starten", "Test starten", the
// counters, the feedback, the end dialog, the criterion sentences, the
// time-comparison sentence) in its du-form. The names on the cards are
// never translated (the same material in both languages).
export default {
    instructions: section({
        "Discover a ranking": "מה הסדר?",
        // the specification's introduction, verbatim
        "Six invented names form one fixed ranking. For each pair, choose the name that ranks higher. You may guess at first. During learning, feedback shows which name ranks higher. Later, familiar and new pairs will be tested without feedback. The ranking stays the same. Please do not take notes.": "שישה שמות מומצאים מסודרים בדירוג אחד קבוע. בכל זוג בחרו את השם שנמצא במקום גבוה יותר. בהתחלה אפשר לנחש. בשלב הלמידה תראו אחרי כל תשובה איזה שם נמצא במקום גבוה יותר. אחר כך יופיעו זוגות מוכרים וזוגות חדשים, בלי משוב. הדירוג לא משתנה. אל תרשמו לעצמכם את השמות.",
        "Answer with the left or the right card, or with the keys F (left) and J (right). Each pair stays on screen for at most 4 seconds. There is no “Don’t know” and no skipping of individual pairs; you can end the task at any time with “End task”.": "לחצו על הכרטיס השמאלי או הימני, או על המקשים F (שמאל) ו־J (ימין). כל זוג נשאר על המסך לכל היותר 4 שניות. אין אפשרות ״לא ידוע לי״, ואי אפשר לדלג על זוגות. אפשר לסיים את המטלה בכל רגע בכפתור ״סיום המטלה״.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "במפגש בכיתה, ההסבר והתוצאות יופיעו אחרי אישור המרצה.",
        "4 practice comparisons, 2 to 4 learning blocks of 20 comparisons, then 48 test comparisons": "4 השוואות תרגול, 2 עד 4 בלוקי למידה של 20 השוואות, ואחריהם 48 השוואות מבחן"
    }),
    runner: section({
        // the start screen
        "First, four practice comparisons with two other names. They are not scored.": "קודם ארבע השוואות תרגול עם שני שמות אחרים. הן לא נכללות בתוצאה.",
        "Choose the name that ranks higher: the left card or F, the right card or J.": "בחרו את השם שבמקום הגבוה יותר: הכרטיס השמאלי או F, הכרטיס הימני או J.",
        "Choose the name that ranks higher: tap its card.": "בחרו את השם שבמקום הגבוה יותר: לחצו על הכרטיס שלו.",
        // the specification's buttons
        "Start practice": "התחלת התרגול",
        "Start learning": "התחלת שלב הלמידה",
        "Start test": "התחלת שלב המבחן",
        // the specification's counters
        "Practice comparison ": "השוואת תרגול ",
        " of 4": " מתוך 4",
        "Learning block ": "בלוק למידה ",
        " of at most 4": " מתוך 4 לכל היותר",
        "Comparison ": "השוואה ",
        // the same word after the dot of the learning line ("Learning block 2
        // of at most 4 · Comparison 5 of 20"): its own text, so a language that
        // writes lower case after the dot can do so
        " · Comparison ": " · השוואה ",
        " of 20": " מתוך 20",
        " of 48": " מתוך 48",
        // the specification's feedback: "Richtig: [Name] steht höher." /
        // "[Name] steht höher." / "Keine Antwort. [Name] steht höher."
        "Correct: ": "נכון: ",
        " ranks higher.": " במקום גבוה יותר.",
        "No answer. ": "ללא תשובה. ",
        // the neutral note between two blocks
        "Short pause. Learning block ": "הפסקה קצרה. עוד רגע מתחיל בלוק למידה ",
        " of at most 4 follows in a moment.": " מתוך 4 לכל היותר.",
        // the screens
        "The practice is over. Now the learning phase begins with the six names of the ranking.": "התרגול הסתיים. עכשיו מתחיל שלב הלמידה עם ששת השמות של הדירוג.",
        "After each answer you see which name ranks higher. There are 2 to 4 learning blocks of 20 comparisons.": "אחרי כל תשובה תראו איזה שם נמצא במקום גבוה יותר. יש 2 עד 4 בלוקי למידה של 20 השוואות.",
        // the end of learning, called neutrally
        "The learning phase is over.": "שלב הלמידה הסתיים.",
        "Now 48 comparisons follow without feedback. Some pairs are familiar from the learning phase, others are new. As before, choose the name that ranks higher; the ranking is the same. If you are unsure, decide as best you can.": "עכשיו 48 השוואות בלי משוב. חלק מהזוגות מוכרים לכם משלב הלמידה, ואחרים חדשים. כמו קודם, בחרו את השם שבמקום הגבוה יותר. הדירוג הוא אותו דירוג. אם אתם לא בטוחים, בחרו את מה שנראה לכם נכון.",
        // the pages after an interruption
        "The practice paused because the page was in the background or another window was in front. This practice comparison is shown again. Continue when you are ready.": "התרגול נעצר כי הדף היה ברקע או שחלון אחר היה לפניו. השוואת התרגול הזו תוצג שוב. המשיכו כשתהיו מוכנים.",
        // the practice comparison was answered already: the next one, or the end of the practice
        "The practice paused because the page was in the background or another window was in front. The next practice comparison follows. Continue when you are ready.": "התרגול נעצר כי הדף היה ברקע או שחלון אחר היה לפניו. עכשיו השוואת התרגול הבאה. המשיכו כשתהיו מוכנים.",
        "The practice paused because the page was in the background or another window was in front. The practice is complete. Continue when you are ready.": "התרגול נעצר כי הדף היה ברקע או שחלון אחר היה לפניו. התרגול הסתיים. המשיכו כשתהיו מוכנים.",
        "The page was in the background or another window was in front. This run is therefore not part of the class results; you will still see your own result. Continue when you are ready.": "הדף היה ברקע או שחלון אחר היה לפניו. לכן התשובות שלכם לא נכללות בתוצאות הכיתה, אבל את התוצאה שלכם תראו בכל זאת. המשיכו כשתהיו מוכנים.",
        "Continue": "המשך",
        // the specification's end dialog
        "The run will remain incomplete. End the task?": "אם תסיימו עכשיו, המטלה לא תושלם. לסיים אותה?",
        "End task": "סיום המטלה",
        "Done. Thank you.": "סיימתם. תודה."
    }),
    summary: section({
        "Transitive inference: learning a hidden order": "היסק טרנזיטיבי: למידת סדר נסתר",
        "You ended the task early. This run gives no transfer value.": "סיימתם את המטלה לפני הזמן, ולכן אין ערך העברה.",
        "The run was interrupted: the page was in the background, another window was in front or the end dialog was opened during a comparison. It is not part of the class results; your values describe this run only.": "המטלה הופסקה באמצע: הדף היה ברקע, חלון אחר היה לפניו או שחלון הסיום נפתח בזמן השוואה. התשובות שלכם לא נכללות בתוצאות הכיתה, והערכים מתארים רק את הפעם הזו.",
        "This run follows an earlier start on this device (prior exposure). It is counted apart and is not part of the class results.": "המטלה כבר הופעלה קודם במכשיר הזה (היכרות קודמת). הפעם היא נספרת בנפרד ולא נכללת בתוצאות הכיתה.",
        // the specification's criterion sentences, verbatim
        "The learning criterion was reached.": "הגעתם לקריטריון הלמידה.",
        "The learning criterion was not reached within the available blocks. The test value therefore describes a ranking that may not yet have been learned securely.": "לא הגעתם לקריטריון הלמידה במספר הבלוקים שעמד לרשותכם. לכן ערך המבחן מתאר דירוג שאולי עוד לא נלמד היטב.",
        "Learning blocks completed:": "בלוקי למידה שהושלמו:",
        "Block ": "בלוק ",
        // the colon after the block number ("Block 1: 15 of 20 correct") is a
        // text of its own, so a language can write it with a space before it
        ": ": ": ",
        " of 20 correct": " מתוך 20 נכונות",
        // the specification's label for more than 9 test timeouts
        "Too many missing decisions:": "יותר מדי החלטות חסרות:",
        " of 48 test comparisons without an answer. The test values are shown to you only, as a description.": " מתוך 48 השוואות המבחן בלי תשובה. ערכי המבחן מוצגים רק לכם, כתיאור בלבד.",
        "Untrained inner pairs": "זוגות פנימיים שלא נלמדו",
        "correct: ": "נכונות: ",
        " of 24": " מתוך 24",
        "Trained neighbouring pairs": "זוגות שכנים שנלמדו",
        " of 10": " מתוך 10",
        "Untrained pairs with an endpoint": "זוגות שלא נלמדו, עם שם מקצה הדירוג",
        " of 14": " מתוך 14",
        "First encounter with each inner pair": "הפעם הראשונה של כל זוג פנימי",
        "correct out of 3 – very few comparisons, very uncertain": "נכונות מתוך 3. מעט מאוד השוואות, ערך מאוד לא ודאי",
        "Rank distance": "המרחק בדירוג",
        "Distance 2: ": "מרחק 2: ",
        "Distance 3: ": "מרחק 3: ",
        "Accuracy at distance 3 minus distance 2:": "הדיוק במרחק 3 פחות הדיוק במרחק 2:",
        " points": " נקודות אחוז",
        "Time of correct answers (median): distance 2 ": "זמן התשובות הנכונות (חציון). מרחק 2: ",
        " ms, distance 3 ": " ms, מרחק 3: ",
        " ms; distance 2 minus distance 3: ": " ms; מרחק 2 פחות מרחק 3: ",
        // the specification's sentence
        "For the time comparison there are not enough correct answers in all three inner pairs.": "אין מספיק תשובות נכונות בכל שלושת הזוגות הפנימיים כדי להשוות את הזמנים.",
        "No answer within 4 s:": "ללא תשובה בתוך 4 שנ׳:",
        " of 48": " מתוך 48",
        "These values describe this one run. They are not a diagnosis or a grade; how the ranking was learned cannot be decided from this task alone.": "הערכים מתארים רק את הפעם הזו. הם לא אבחון ולא ציון. לפי המטלה הזו לבדה אי אפשר לקבוע איך נלמד הדירוג.",
        // the specification's "Rangfolge ansehen": the six names from the highest to the lowest rank
        "Show the ranking": "הצגת הדירוג",
        "highest rank": "המקום הגבוה ביותר",
        "lowest rank": "המקום הנמוך ביותר"
    })
} satisfies TaskRuntimeCopyEntry
