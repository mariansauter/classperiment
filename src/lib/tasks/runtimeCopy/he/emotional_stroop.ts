import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, the content
// note, the practice feedback, the quality sentence) in its du-form; the
// colour check, the practice screens, the pauses, the end question and
// the personal view are drafted for review. The words are stimuli and
// never keys of this table (tests/emotionalStroop.test.ts).
export default {
    instructions: section({
        "Words in Colour": "מילים בצבע",
        // the specification's instruction, verbatim (lower-case du)
        "Press the key or tap the field for the font colour. Respond as quickly and accurately as possible. The meaning of the word does not matter for your answer.": "לחצו על המקש או על הכפתור שמתאים לצבע האותיות. הגיבו מהר ובדיוק ככל האפשר. משמעות המילה לא חשובה לתשובה.",
        "Four fixed fields from left to right: Blue, Green, Orange, Violet (keys F, G, H, J). They keep their places throughout.": "ארבעה כפתורים קבועים, משמאל לימין: כחול (המקש F), ירוק (G), כתום (H), סגול (J). המקום שלהם לא משתנה לאורך כל המטלה.",
        "Blue": "כחול",
        "Green": "ירוק",
        "Orange": "כתום",
        "Violet": "סגול",
        "First 12 practice trials with ####, then four blocks with words, with a short automatic pause after each of the first three.": "קודם 12 צעדי תרגול עם ####, ואחריהם ארבעה בלוקים עם מילים. אחרי כל אחד משלושת הבלוקים הראשונים יש הפסקה קצרה אוטומטית.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "במפגש בכיתה, ההסבר והתוצאות יופיעו אחרי אישור המרצה.",
        "Total trials: 12 practice trials, then 96 in 4 blocks": "סך כל הצעדים: 12 צעדי תרגול, ואחריהם 96 צעדים ב־4 בלוקים"
    }),
    runner: section({
        // the field names (the specification's colour names) and the group's name
        "Blue": "כחול",
        "Green": "ירוק",
        "Orange": "כתום",
        "Violet": "סגול",
        "Font colour": "צבע האותיות",
        // the progress lines
        "Block ": "בלוק ",
        " of 4": " מתוך 4",
        "Practice": "תרגול",
        "Trial ": "צעד ",
        " of 12": " מתוך 12",
        // the colour check (the content note is the specification's)
        "This task also contains unpleasant words, for example about danger and loss. You can end your participation at any time.": "במטלה הזאת יש גם מילים לא נעימות, למשל על סכנה ועל אובדן. אפשר להפסיק את ההשתתפות בכל רגע.",
        "First 12 practice trials with ####, then four blocks with words.": "קודם 12 צעדי תרגול עם ####, ואחריהם ארבעה בלוקים עם מילים.",
        "Can you tell the four font colours apart here?": "אתם מצליחים להבחין כאן בין ארבעת צבעי האותיות?",
        "Yes, start practice": "כן, התחלת התרגול",
        "Skip today": "דילוג הפעם",
        // the specification's practice feedback
        "Correct": "נכון",
        "Other colour": "צבע אחר",
        "Please answer faster": "ענו מהר יותר",
        // the block pause (the specification's neutral cross and block progress)
        " of 4 done": " מתוך 4 הסתיים",
        "The next block starts in": "הבלוק הבא יתחיל בעוד",
        // the screens
        "The task was interrupted because the page was in the background or another window was in front. Continue when you are ready.": "המטלה נעצרה כי הדף היה ברקע או שהיה חלון אחר בחזית. המשיכו כשתהיו מוכנים.",
        "Continue": "חזרה למטלה",
        "The practice is over. Now words will appear. Keep responding only to the font colour. There is no feedback in the main part.": "התרגול הסתיים. עכשיו יופיעו מילים. המשיכו להגיב רק לצבע האותיות. בחלק העיקרי אין משוב.",
        "Start main part": "התחלת החלק העיקרי",
        "Please check the colour keys again. You can repeat the practice once.": "בדקו שוב איזה מקש שייך לכל צבע. אפשר לחזור על התרגול פעם אחת.",
        "Repeat practice": "תרגול חוזר",
        "Please check the colour keys again before you start.": "לפני שמתחילים, בדקו שוב איזה מקש שייך לכל צבע.",
        "Done. Thank you.": "סיימתם. תודה.",
        // "End task" and its question
        "End task": "סיום המטלה",
        "The run will remain incomplete and is not part of the comparison. End the task?": "לסיים את המטלה? היא לא תושלם, והתשובות שלכם לא ייכללו בהשוואה.",
        "The question about ending follows after this trial.": "השאלה אם לסיים תופיע אחרי הצעד הזה."
    }),
    summary: section({
        "Emotional Stroop task: naming colours": "מטלת סטרופ רגשית: זיהוי צבעים",
        "You skipped the task today. You can still take part in the discussion.": "הפעם דילגתם על המטלה. אפשר להשתתף בדיון בכל זאת.",
        "You ended the task early. This run is incomplete and is not part of the comparison.": "סיימתם את המטלה לפני הזמן. היא לא הושלמה, והתשובות שלכם לא נכללות בהשוואה.",
        "Your observed difference is": "ההפרש שנמצא אצלכם:",
        ": negative minus neutral words.": ", זמן התגובה למילים שליליות פחות זמן התגובה למילים ניטרליות.",
        "A single run varies a lot; it is not a test result.": "תוצאה של סבב אחד משתנה מאוד מפעם לפעם. היא לא תוצאה של מבחן.",
        // the specification's sentence for a run without the comparison
        "Too few correct and timely usable answers for this comparison.": "אין מספיק תשובות נכונות עם זמן תגובה שמיש להשוואה הזאת.",
        "This run follows an earlier start on this device. It is counted apart and is not part of the class results.": "המטלה כבר הופעלה קודם במכשיר הזה. הפעם היא נספרת בנפרד ולא נכללת בתוצאות הכיתה.",
        "Difference": "הפרש",
        "negative minus neutral words": "מילים שליליות פחות מילים ניטרליות",
        "Negative words": "מילים שליליות",
        "Neutral words": "מילים ניטרליות",
        "Errors:": "טעויות:",
        "Your four blocks in the order shown": "ארבעת הבלוקים שלכם לפי סדר ההצגה",
        "Block": "בלוק",
        "Words": "מילים",
        "Median": "חציון",
        "Correct of 24": "נכונות מתוך 24",
        "Usable times": "זמנים שמישים",
        "Not shown": "לא הוצג",
        "Usable times are correct answers from 200 to 1,800 ms in trials without an interruption. A block counts with at least 18 of 24 correct answers and at least 12 usable times; your values need all four blocks.": "זמן שמיש הוא זמן של תשובה נכונה, בין 200 ל־1,800 ms, בצעד שלא הופסק. בלוק נספר אם יש בו לפחות 18 תשובות נכונות מתוך 24 ולפחות 12 זמנים שמישים. כדי לחשב את הערכים שלכם דרושים כל ארבעת הבלוקים.",
        "Errors: another colour or no answer in time.": "טעויות: נבחר צבע אחר או לא נקלטה תשובה בזמן."
    })
} satisfies TaskRuntimeCopyEntry
