import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Judging symbols": "שיפוט סמלים",
        // the specification's intro (lower-case du)
        "You will briefly see a photograph or a grey square, followed by an unfamiliar symbol. Judge only the symbol: does it look more pleasant or more unpleasant to you? There is no correct answer. Respond with your first impression when the black-and-white pattern appears. The preceding image may influence your impression; try to base your answer only on the symbol. There are six practice trials and two sections of 30 trials. In a classroom session, the explanation and results appear after the instructor releases them.": "לרגע קצר יופיע תצלום או ריבוע אפור, ואחריו סמל לא מוכר. שפטו רק את הסמל: האם הוא נראה לכם נעים או לא נעים? אין תשובה נכונה. ענו לפי הרושם הראשון, כשמופיעה התבנית בשחור־לבן. התמונה שלפני הסמל עשויה להשפיע על הרושם שלכם. נסו לענות רק לפי הסמל. יש שישה צעדי תרגול ואחריהם שני שלבים של 30 צעדים. במפגש בכיתה, ההסבר והתוצאות יופיעו אחרי אישור המרצה.",
        "Answer with F and J or with the two answer fields under the picture frame. Which side stands for rather pleasant is shown before the practice.": "ענו במקשים F ו־J או בשני כפתורי התשובה שמתחת למסגרת התמונה. לפני התרגול תראו איזה צד הוא ״נעים״.",
        "Two symbols of the kind you will judge:": "שני סמלים מהסוג שתשפטו:",
        "6 practice trials, then 60 trials in 2 sections": "6 צעדי תרגול, ואחריהם 60 צעדים ב־2 שלבים"
    }),
    runner: section({
        // the specification's mapping line, mirrored for the right side
        "F / left: rather pleasant. J / right: rather unpleasant.": "F / שמאל: נעים. J / ימין: לא נעים.",
        "F / left: rather unpleasant. J / right: rather pleasant.": "F / שמאל: לא נעים. J / ימין: נעים.",
        "rather pleasant": "נעים",
        "rather unpleasant": "לא נעים",
        // the specification's content note
        "The task contains pleasant and unpleasant pictures of everyday scenes, animals and nature.": "במטלה יש תמונות נעימות ולא נעימות של מצבים מחיי היום־יום, של בעלי חיים ושל טבע.",
        "Loading the pictures …": "התמונות בטעינה…",
        // the specification's load-error text
        "The pictures have not fully loaded yet. Please try again.": "טעינת התמונות עוד לא הסתיימה. נסו שוב.",
        "Try again": "ניסיון חוזר",
        "First six practice trials, then two sections of 30 symbols.": "קודם שישה צעדי תרגול, ואחריהם שני שלבים של 30 סמלים.",
        "Start practice": "התחלת התרגול",
        "Skip today": "דילוג הפעם",
        "Get ready …": "התכוננו…",
        "Practice": "תרגול",
        "Trial ": "צעד ",
        " of 6": " מתוך 6",
        "Section ": "שלב ",
        " of 2": " מתוך 2",
        " of 60 done": " מתוך 60 הושלמו",
        // the practice interval (the specification's texts)
        "Answer recorded": "התשובה נקלטה",
        "Please answer once the pattern appears": "ענו רק כשמופיעה התבנית",
        "Fewer than four answers came in time. Please answer as soon as the black-and-white pattern appears. The practice is repeated once in a new order.": "פחות מארבע תשובות נקלטו בזמן. ענו מייד כשמופיעה התבנית בשחור־לבן. התרגול יחזור עוד פעם אחת, בסדר חדש.",
        "Repeat practice": "תרגול חוזר",
        "In the practice, fewer than four answers came in time again, so the task ends here without the main part.": "גם הפעם נקלטו בתרגול פחות מארבע תשובות בזמן. לכן המטלה מסתיימת כאן, בלי החלק העיקרי.",
        "Your participation is counted.": "ההשתתפות שלכם נספרה.",
        "Continue": "המשך",
        "The practice is over. Two sections of 30 symbols follow; from now on, no message appears after your answers.": "התרגול הסתיים. עכשיו שני שלבים של 30 סמלים. מכאן והלאה לא תופיע הודעה אחרי התשובות.",
        "Section 1 of 2 – Start": "שלב 1 מתוך 2: התחלה",
        "Short break. Continue when you are ready.": "הפסקה קצרה. המשיכו כשתהיו מוכנים.",
        // the specification's button before the second section
        "Section 2 of 2 – Continue": "שלב 2 מתוך 2: המשך",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This practice trial is shown again. Continue when you are ready.": "המטלה נעצרה כי גודל החלון, הזום או כיוון המסך השתנו באמצע צעד. צעד התרגול הזה יוצג שוב. המשיכו כשתהיו מוכנים.",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Continue when you are ready.": "המטלה נעצרה כי גודל החלון, הזום או כיוון המסך השתנו באמצע צעד. הצעד הזה לא נספר. המשיכו כשתהיו מוכנים.",
        "The task paused because the window size, the zoom or the orientation changed. Continue when you are ready.": "המטלה נעצרה כי השתנו גודל החלון, הזום או כיוון המסך. המשיכו כשתהיו מוכנים.",
        "The task paused because the page was in the background or not in focus. This practice trial is shown again. Continue when you are ready.": "המטלה נעצרה כי הדף היה ברקע או שהחלון שלו לא היה פעיל. צעד התרגול הזה יוצג שוב. המשיכו כשתהיו מוכנים.",
        "The task paused because the page was in the background or not in focus. This trial is not counted. Continue when you are ready.": "המטלה נעצרה כי הדף היה ברקע או שהחלון שלו לא היה פעיל. הצעד הזה לא נספר. המשיכו כשתהיו מוכנים.",
        "The task paused because the page was in the background or not in focus. Continue when you are ready.": "המטלה נעצרה כי הדף היה ברקע או שהחלון שלו לא היה פעיל. המשיכו כשתהיו מוכנים.",
        // the specification's closing question and its five options
        "Did you base your answers mainly on the symbols or on the preceding pictures?": "לפי מה עניתם בעיקר: לפי הסמלים או לפי התמונות שהופיעו לפניהם?",
        "The symbols": "הסמלים",
        "The preceding pictures": "התמונות שלפניהם",
        "Both": "גם וגם",
        "Unsure": "קשה לי לומר",
        "Prefer not to say": "לא רוצה לענות",
        // the specification's closing line in a session
        "You are done. Please wait for the joint evaluation.": "סיימתם. חכו להסבר בכיתה.",
        "Done. Thank you.": "סיימתם. תודה."
    }),
    summary: section({
        "Affect Misattribution Procedure (AMP)": "נוהל הייחוס השגוי של רגש (AMP)",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "המטלה כבר הופעלה קודם במכשיר הזה. הפעם היא נספרת בנפרד ולא נכללת בתוצאות הכיתה.",
        "You skipped the task today.": "דילגתם הפעם על המטלה.",
        "Your participation is counted.": "ההשתתפות שלכם נספרה.",
        "In both practice rounds, fewer than four answers came in time, so the main part did not take place.": "בשני סבבי התרגול נקלטו פחות מארבע תשובות בזמן, ולכן החלק העיקרי לא התקיים.",
        "Your observed difference (positive minus negative photo): ": "ההפרש שהתקבל אצלכם (תצלום חיובי פחות תצלום שלילי): ",
        " points.": " נקודות אחוז.",
        "The value describes this run only.": "הערך מתאר רק את הפעם הזו.",
        "Not all 60 trials were completed, so no comparison value is calculated for your run.": "לא כל 60 הצעדים הושלמו, ולכן לא מחושב לכם ערך השוואה.",
        // the specification's personal failure text
        "In at least one picture condition there are fewer than twelve valid judgements. Therefore no comparison value is calculated for your run.": "לפחות באחד מתנאי התמונות יש פחות מ־12 שיפוטים תקינים, ולכן לא מחושב לכם ערך השוואה.",
        "Judged rather pleasant, of your valid judgements": "״נעים״ מתוך השיפוטים התקינים שלכם",
        "Before the symbol": "לפני הסמל",
        "Rather pleasant": "נעים",
        "Share": "שיעור",
        "Positive photo": "תצלום חיובי",
        "Grey square": "ריבוע אפור",
        "Negative photo": "תצלום שלילי",
        " of ": " מתוך ",
        "Difference": "הפרש",
        "points": "נקודות אחוז",
        "positive minus negative photo": "תצלום חיובי פחות תצלום שלילי",
        "Valid judgements": "שיפוטים תקינים",
        "of 60": "מתוך 60",
        "No answer in time": "ללא תשובה בזמן",
        "Answers under 100 ms": "תשובות בפחות מ־100 ms",
        "Technically invalid trials (interruptions, display timing):": "צעדים שנפסלו מסיבות טכניות (הפסקות באמצע, זמני ההצגה):",
        // F / J presses and touches of an answer field
        "Presses before the pattern:": "לחיצות לפני התבנית:",
        // the specification's material note
        "The neutral condition showed a grey square. It therefore also differed from the photographs in its picture content and its visual complexity. For the main conclusion we compare the positive and the negative photographs.": "בתנאי הניטרלי הופיע ריבוע אפור. לכן הוא היה שונה מהתצלומים גם בתוכן התמונה וגם במורכבות החזותית. למסקנה העיקרית משווים בין התצלומים החיוביים לשליליים."
    })
} satisfies TaskRuntimeCopyEntry
