import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the introduction, the feedback
// lines, the screens, the pause and end texts, the result sentences) in
// its du-form; every German meaning has its own English key ("Continue" =
// „Weiter", "Resume" = „Fortsetzen", "Keep going" = „Weitermachen", "End
// task" = „Aufgabe beenden", "End" = „Beenden", "Skip task" = „Aufgabe
// überspringen"). The stimuli are shapes without text.
export default {
    instructions: section({
        "Shape and Arrow": "צורה וחץ",
        // the specification's introduction, verbatim
        "Each trial shows two signs in quick succession: first a shape on the left, then an arrow on the right. Answer both – always the shape first, then the arrow.": "בכל צעד יופיעו שני סימנים מייד זה אחר זה: קודם צורה בצד שמאל, ואחריה חץ בצד ימין. הגיבו לשניהם: תמיד קודם לצורה, ואחר כך לכיוון החץ.",
        "Shape with your left hand: D for a circle, F for a square.": "הצורה, ביד שמאל: D לעיגול, F לריבוע.",
        "Arrow with your right hand: J for an arrow pointing left, K for an arrow pointing right.": "החץ, ביד ימין: J כשהוא מצביע שמאלה, K כשהוא מצביע ימינה.",
        "On a phone, hold it upright and tap the shape with your left thumb and the arrow with your right thumb. On a laptop, please use the keys, not the mouse.": "בטלפון: החזיקו אותו לאורך, והגיבו לצורה באגודל שמאל ולכיוון החץ באגודל ימין. במחשב נייד: השתמשו במקשים ולא בעכבר.",
        "Answer the shape as soon as it appears, without waiting for the arrow. Then answer the arrow as quickly and accurately as possible.": "הגיבו לצורה מייד כשהיא מופיעה, בלי לחכות להופעת החץ. אחר כך הגיבו לכיוון החץ מהר ובדיוק ככל האפשר.",
        "You start with 8 practice trials with feedback. Then come 80 trials in two blocks with a short break. The whole task takes about 4 minutes.": "בתחילה יש 8 צעדי תרגול עם משוב. אחר כך 80 צעדים בשני בלוקים, עם הפסקה קצרה ביניהם. כל המטלה אורכת בערך 4 דקות."
    }),
    runner: section({
        // the progress line
        "Practice · trial ": "תרגול · צעד ",
        " of 8": " מתוך 8",
        "Block ": "בלוק ",
        " of 2 · trial ": " מתוך 2 · צעד ",
        " of 40": " מתוך 40",
        // the four answer fields' accessible names (the specification's)
        "Circle (D)": "עיגול (D)",
        "Square (F)": "ריבוע (F)",
        "Arrow pointing left (J)": "חץ שמצביע שמאלה (J)",
        "Arrow pointing right (K)": "חץ שמצביע ימינה (K)",
        // the feedback lines, verbatim
        "Correct": "נכון",
        "Shape: wrong key": "צורה: מקש לא נכון",
        "Arrow: wrong key": "חץ: מקש לא נכון",
        "Shape first, then the arrow": "קודם הצורה, אחר כך החץ",
        "Too slow": "לאט מדי",
        "Too early": "מוקדם מדי",
        "Almost at the same time – answer the shape right away, without waiting for the arrow": "כמעט בו־זמנית. הגיבו לצורה מייד, בלי לחכות להופעת החץ",
        "One pointer for both answers does not count – use the keys D, F, J, K or two fingers": "שתי תשובות עם העכבר או עם עט לא נספרות. השתמשו במקשים D, F, J, K או בשתי אצבעות",
        // the screens, verbatim
        "Start practice": "התחלת התרגול",
        "Skip task": "דילוג על המטלה",
        "Practice is over: ": "התרגול הסתיים. מספר הצעדים שבהם הכול היה נכון: ",
        " of 8 trials were fully correct.": " מתוך 8.",
        "The main part starts now: 80 trials in two blocks. From now on, feedback only follows errors and answers given almost at the same time.": "עכשיו מתחיל החלק העיקרי: 80 צעדים בשני בלוקים. מכאן והלאה יופיע משוב רק אחרי טעויות ואחרי תשובות שניתנו כמעט בו־זמנית.",
        "Start the main part": "התחלת החלק העיקרי",
        "Repeat practice": "תרגול חוזר",
        "Break. Block 1 of 2 is done. Remember: answer the shape as soon as it appears, then the arrow.": "הפסקה. בלוק 1 מתוך 2 הסתיים. זכרו: הגיבו לצורה מייד כשהיא מופיעה, ואחר כך לכיוון החץ.",
        "Continue": "המשך",
        "The task is paused. The last trial does not count.": "המטלה נעצרה. הצעד האחרון לא נספר.",
        // a pause that voided nothing, and an area that could not be shown whole (drafted)
        "The task is paused.": "המטלה נעצרה.",
        "The task is paused. Make sure the grey field and the four answer fields are fully visible.": "המטלה נעצרה. ודאו שהשדה האפור וארבעת כפתורי התגובה נראים במלואם.",
        "Resume": "המשך",
        "Done – thank you!": "סיימתם. תודה!",
        // "End task" and its dialog, verbatim
        "End task": "סיום המטלה",
        "End the task? Your answers so far will then not count towards the class result.": "לסיים את המטלה? התשובות שעניתם עד עכשיו לא ייכללו בתוצאת הכיתה.",
        "Keep going": "חזרה למטלה",
        "End": "סיום",
        "The question about ending appears after this trial.": "השאלה אם לסיים תופיע אחרי הצעד הזה."
    }),
    summary: section({
        "Psychological refractory period (PRP): two tasks in quick succession": "התקופה הרפרקטורית הפסיכולוגית (PRP): שתי מטלות בזו אחר זו",
        "You skipped the task.": "דילגתם על המטלה.",
        "Your participation is counted.": "ההשתתפות שלכם נספרה.",
        "You ended the task early. This round gives no PRP effect.": "סיימתם את המטלה לפני הזמן. אי אפשר לחשב אפקט PRP.",
        "It does not count towards the class result.": "התשובות לא נכללות בתוצאת הכיתה.",
        // the tiles, verbatim; a missing value is a dash read as "missing"
        "Arrow at a 50 ms interval": "החץ במרווח של 50 ms",
        "Arrow at a 950 ms interval": "החץ במרווח של 950 ms",
        "Your PRP effect": "אפקט ה־PRP שלכם",
        "Shape at 50 / 950 ms": "הצורה במרווח של 50 / 950 ms",
        "Correct: shape / arrow": "תשובות נכונות: צורה / חץ",
        "Answered almost at the same time": "תשובות כמעט בו־זמניות",
        "missing": "אין נתון",
        // the personal figure (the title drafted, the legend verbatim)
        "Your median response times at the four intervals, each counted from its own sign": "חציוני זמן התגובה שלכם בארבעת המרווחים, כל אחד נמדד מהופעת הסימן שלו",
        "Shape (first)": "הצורה (ראשונה)",
        "Arrow (second)": "החץ (שני)",
        // the result sentences, verbatim
        "Your PRP effect needs more valid trials: at every interval at least 8 trials with both answers correct, the shape first, not at the same time and not both with the mouse or a pen.": "כדי לחשב את אפקט ה־PRP שלכם נדרשים יותר צעדים תקינים: בכל מרווח לפחות 8 צעדים עם שתי תשובות נכונות, קודם הצורה, לא בו־זמנית ולא שתיהן עם העכבר או עם עט.",
        "At a 50 ms interval you needed just as long (median, counted from the arrow's appearance) as at 950 ms.": "במרווח של 50 ms נדרש לכם אותו זמן (חציון, מרגע הופעת החץ) כמו במרווח של 950 ms.",
        "At a 50 ms interval you needed ": "במרווח של 50 ms נדרשו לכם ",
        " ms longer (median, counted from the arrow's appearance) than at 950 ms.": " ms יותר (חציון, מרגע הופעת החץ) מאשר במרווח של 950 ms.",
        " ms less (median, counted from the arrow's appearance) than at 950 ms.": " ms פחות (חציון, מרגע הופעת החץ) מאשר במרווח של 950 ms.",
        "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "המטלה כבר הופעלה קודם במכשיר הזה. הערכים שלכם מופיעים כאן, אבל רק הפעם הראשונה נכללת בתוצאת הכיתה.",
        "You answered mostly with the mouse or a pen. One pointer for both tasks slows the second answer further.": "עניתם בעיקר עם העכבר או עם עט. כשמשתמשים באותו אמצעי לשתי המטלות, התשובה השנייה מתעכבת עוד יותר.",
        "That is why this round does not count towards the class result.": "לכן התשובות האלה לא נכללות בתוצאת הכיתה."
    })
} satisfies TaskRuntimeCopyEntry
