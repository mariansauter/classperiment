import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// screens, the progress lines, the feedback, the pause page, the
// visibility notice, the end dialog, the result tiles and sentences); the
// stimuli are two shapes drawn in code, without any text
export default {
    instructions: section({
        "Square or Diamond?": "ריבוע או מעוין?",
        // the specification's introduction, verbatim
        "A shape keeps appearing in the middle: a square or a diamond (a square standing on its tip). Indicate as quickly and accurately as you can which shape you see: F for the square, J for the diamond – keep one index finger on F and one on J, and do not answer with the mouse or touchpad. On a phone or tablet, tap the left or the right field below the picture; keep one finger ready over each field (on a phone, both thumbs). The shape stays until you answer, at most 1.5 seconds; the first press counts.": "במרכז המסך מופיעה שוב ושוב צורה: ריבוע או מעוין (ריבוע שעומד על הקודקוד). ציינו מהר ובדיוק ככל האפשר איזו צורה ראיתם: F לריבוע, J למעוין. הניחו אצבע מורה אחת על F ואחת על J, ואל תענו בעכבר או במשטח המגע. בטלפון או בטאבלט לחצו על הכפתור השמאלי או הימני שמתחת לתמונה, והחזיקו אצבע אחת מעל כל כפתור (בטלפון: שני האגודלים). הצורה נשארת על המסך עד שתענו, לכל היותר 1.5 שניות. הלחיצה הראשונה קובעת.",
        "You start with 8 practice trials with feedback. Then come two parts of 84 trials each with a short break in between. The whole task takes about 4 minutes.": "בתחילה יש 8 צעדי תרגול עם משוב. אחריהם שני חלקים של 84 צעדים כל אחד, עם הפסקה קצרה ביניהם. המטלה כולה נמשכת בערך 4 דקות.",
        "8 practice trials, then 2 parts of 84 trials each": "8 צעדי תרגול, ואחריהם 2 חלקים של 84 צעדים כל אחד"
    }),
    runner: section({
        // the preview on the instructions page (it speaks like the runner)
        "Square: key F or left field": "ריבוע: מקש F או הכפתור השמאלי",
        "Diamond: key J or right field": "מעוין: מקש J או הכפתור הימני",
        // the answer fields
        "Square": "ריבוע",
        "Diamond": "מעוין",
        // the progress line
        "Get ready …": "התכוננו…",
        "Practice · trial ": "תרגול · צעד ",
        " of 8": " מתוך 8",
        "Part ": "חלק ",
        " of 2 · trial ": " מתוך 2 · צעד ",
        " of 84": " מתוך 84",
        // the start screen: the specification's introduction, verbatim
        "A shape keeps appearing in the middle: a square or a diamond (a square standing on its tip). Indicate as quickly and accurately as you can which shape you see: F for the square, J for the diamond – keep one index finger on F and one on J, and do not answer with the mouse or touchpad. On a phone or tablet, tap the left or the right field below the picture; keep one finger ready over each field (on a phone, both thumbs). The shape stays until you answer, at most 1.5 seconds; the first press counts.": "במרכז המסך מופיעה שוב ושוב צורה: ריבוע או מעוין (ריבוע שעומד על הקודקוד). ציינו מהר ובדיוק ככל האפשר איזו צורה ראיתם: F לריבוע, J למעוין. הניחו אצבע מורה אחת על F ואחת על J, ואל תענו בעכבר או במשטח המגע. בטלפון או בטאבלט לחצו על הכפתור השמאלי או הימני שמתחת לתמונה, והחזיקו אצבע אחת מעל כל כפתור (בטלפון: שני האגודלים). הצורה נשארת על המסך עד שתענו, לכל היותר 1.5 שניות. הלחיצה הראשונה קובעת.",
        "You start with 8 practice trials with feedback. Then come two parts of 84 trials each with a short break in between. The whole task takes about 4 minutes.": "בתחילה יש 8 צעדי תרגול עם משוב. אחריהם שני חלקים של 84 צעדים כל אחד, עם הפסקה קצרה ביניהם. המטלה כולה נמשכת בערך 4 דקות.",
        "Start practice": "התחלת התרגול",
        "Skip task": "דילוג על המטלה",
        // the practice end (the score in its own text node) and its input hint
        "Practice is over: ": "התרגול הסתיים. תשובות נכונות: ",
        " of 8 trials were correct. Part 1 starts now with 84 trials. From now on, feedback only appears when you press the wrong key or answer too early or too slowly.": " מתוך 8. עכשיו מתחיל חלק 1 עם 84 צעדים. מכאן והלאה יופיע משוב רק אם תלחצו על המקש הלא נכון, או אם תענו מוקדם מדי או לאט מדי.",
        "Please do not answer with a mouse, touchpad or pen in the main part: on a laptop use F and J (one index finger on each), on a phone or tablet keep one finger over each field.": "בחלק העיקרי אל תענו בעכבר, במשטח המגע או בעט. במחשב נייד השתמשו במקשים F ו־J (אצבע מורה אחת על כל מקש), ובטלפון או בטאבלט החזיקו אצבע אחת מעל כל כפתור.",
        "Start part 1": "התחלת חלק 1",
        "Repeat practice": "תרגול חוזר",
        // the break between the parts
        "Break. Part 1 of 2 is done. Continue when you are ready.": "הפסקה. חלק 1 מתוך 2 הסתיים. המשיכו כשתהיו מוכנים.",
        "Start part 2": "התחלת חלק 2",
        "Done – thank you!": "סיימתם. תודה!",
        // the feedback (practice: every outcome; main part: a wrong key, too early, too slow)
        "Correct": "נכון",
        "Wrong key – that was the square (F)": "מקש לא נכון. זה היה ריבוע (F)",
        "Wrong key – that was the diamond (J)": "מקש לא נכון. זה היה מעוין (J)",
        "Wrong key": "מקש לא נכון",
        "Too slow": "לאט מדי",
        "Too early": "מוקדם מדי",
        // the pause page and the visibility notice, verbatim
        "The task is paused.": "המטלה נעצרה.",
        "The last trial does not count.": "הצעד האחרון לא נספר.",
        "Resume": "המשך",
        "Make sure the grey field with both answer fields is fully visible, then continue.": "ודאו שהשדה האפור ושני כפתורי התגובה נראים במלואם, ואז המשיכו.",
        "Continue": "המשך",
        // "End task" and its dialog, verbatim
        "End task": "סיום המטלה",
        "End the task? Your answers so far will then not count towards the class result.": "לסיים את המטלה? התשובות שעניתם עד עכשיו לא ייכללו בתוצאת הכיתה.",
        "Keep going": "חזרה למטלה",
        "End": "סיום",
        "The question about ending appears after this trial.": "השאלה אם לסיים תופיע אחרי הצעד הזה."
    }),
    summary: section({
        "Oddball task: rare and frequent shapes": "מטלת oddball: צורות נדירות ושכיחות",
        "You skipped the task.": "דילגתם על המטלה.",
        "Your participation is counted.": "ההשתתפות שלכם נספרה.",
        "You ended the task early. This round gives no difference value.": "סיימתם את המטלה לפני הזמן. אי אפשר לחשב את ההפרש.",
        "It does not count towards the class result.": "הסבב הזה לא נכלל בתוצאת הכיתה.",
        // the tiles, verbatim; a missing value is a dash read as "missing"
        "Frequent shape": "צורה שכיחה",
        "Rare shape": "צורה נדירה",
        "Your difference": "ההפרש שלכם",
        "Right after a change of shape": "מייד אחרי החלפת צורה",
        "varies a lot: fewer trials": "משתנה מאוד: פחות צעדים",
        "Wrong key: frequent / rare": "טעויות: שכיחה / נדירה",
        "Too slow / too early": "לאט מדי / מוקדם מדי",
        "missing": "אין נתון",
        // the result sentences, verbatim (the number in its own text node)
        "Your difference needs more valid answers: in both parts at least 10 correct answers to the rare and 40 to the frequent shape, each between 150 ms and 1.5 s.": "כדי לחשב את ההפרש שלכם חסרות תשובות תקינות: בכל אחד משני החלקים דרושות לפחות 10 תשובות נכונות לצורה הנדירה ו־40 לצורה השכיחה, כל אחת בין 150 ms ל־1.5 שניות.",
        "Averaged over both parts, you answered the same shape ": "בממוצע של שני החלקים, ההפרש בזמן התגובה שלכם לאותה צורה היה ",
        " ms more slowly when it was rare than when it was frequent.": " ms: הגבתם לאט יותר כשהיא הייתה נדירה מאשר כשהייתה שכיחה.",
        " ms faster when it was rare than when it was frequent.": " ms: הגבתם מהר יותר כשהיא הייתה נדירה מאשר כשהייתה שכיחה.",
        "You answered the same shape just as fast whether it was rare or frequent.": "הגבתם לאותה צורה באותה מהירות, בין שהייתה נדירה ובין שהייתה שכיחה.",
        // the input sentence of a run answered with a mouse, touchpad or pen
        "More than one in ten of your answers came from a mouse, touchpad or pen. Then every change of shape costs a movement to the other field, and the rare shape almost always follows the other shape – so your difference also contains this movement time.": "יותר מעשירית מהתשובות שלכם ניתנו בעכבר, במשטח המגע או בעט. במצב כזה כל החלפת צורה דורשת תנועה אל הכפתור השני, והצורה הנדירה מופיעה כמעט תמיד אחרי הצורה האחרת. לכן ההפרש שלכם כולל גם את זמן התנועה הזה.",
        "That is why it does not count towards the class result.": "לכן הוא לא נכלל בתוצאת הכיתה.",
        // the resolution: which shape was rare in which part
        "In part 1 the square was rare, in part 2 the diamond.": "בחלק 1 הריבוע היה הצורה הנדירה, ובחלק 2 המעוין.",
        "In part 1 the diamond was rare, in part 2 the square.": "בחלק 1 המעוין היה הצורה הנדירה, ובחלק 2 הריבוע.",
        "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "המטלה כבר הופעלה קודם במכשיר הזה. הערכים שלכם מופיעים כאן, אבל רק הפעם הראשונה נכללת בתוצאת הכיתה."
    })
} satisfies TaskRuntimeCopyEntry
