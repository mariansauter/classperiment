import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// screens, the progress lines, the feedback and question line, the
// fields, the pause texts, the end dialogs, the result tiles, the table
// and the sentences); the stimuli are arrows and line patterns drawn in
// code, without any text. Every German meaning has its own English
// text: Continue / Resume / Keep going / End task / End / Skip task /
// Skip today
export default {
    instructions: section({
        "Arrows and Patterns": "חצים ותבניות",
        // the specification's introduction, verbatim
        "In each trial a large arrow appears above or below the middle. Indicate as quickly and accurately as possible which way it points: F for left, J for right. On a phone, tap the left or the right field below the picture.": "בכל צעד מופיע חץ גדול מעל מרכז המסך או מתחתיו. ציינו מהר ובדיוק ככל האפשר לאן הוא מצביע: F לשמאל, J לימין. בטלפון לחצו על הכפתור השמאלי או הימני שמתחת לתמונה.",
        "Keep looking at the middle. Shortly before the large arrow, a small arrow flashes there each time, often followed by a pattern of lines. The small arrow does not tell you which way the large one points: respond only to the large arrow.": "הסתכלו כל הזמן על מרכז המסך. זמן קצר לפני החץ הגדול מהבהב שם בכל פעם חץ קטן, ולעיתים קרובות מופיעה אחריו תבנית של קווים. החץ הקטן לא מגלה לאן יצביע החץ הגדול: הגיבו רק לכיוון החץ הגדול.",
        "You start with 12 practice trials with feedback. Then come 168 trials in two blocks with a short break, and finally a short part with 24 trials about the small arrow. The whole task takes about 6 minutes.": "בתחילה יש 12 צעדי תרגול עם משוב. אחריהם 168 צעדים בשני בלוקים עם הפסקה קצרה, ולסיום חלק קצר של 24 צעדים על החץ הקטן. המטלה כולה נמשכת בערך 6 דקות.",
        "12 practice trials, then 168 trials in 2 blocks and 24 trials about the small arrow": "12 צעדי תרגול, אחריהם 168 צעדים ב־2 בלוקים ו־24 צעדים על החץ הקטן",
        // the preview's captions and the fields' words
        "small arrow": "חץ קטן",
        "pattern": "תבנית",
        "large arrow (above or below)": "חץ גדול (למעלה או למטה)",
        "left": "שמאל",
        "right": "ימין"
    }),
    runner: section({
        // the answer fields (the preview on the instructions page speaks like the runner)
        "small arrow": "חץ קטן",
        "pattern": "תבנית",
        "large arrow (above or below)": "חץ גדול (למעלה או למטה)",
        "left": "שמאל",
        "right": "ימין",
        // the fields' accessible names
        "Left (F)": "שמאל (F)",
        "Right (J)": "ימין (J)",
        // the question line of the identification part
        "Which way did the small arrow point?": "לאן הצביע החץ הקטן?",
        // the start screen
        "Place your device on a steady surface or hold it still. Do not set the brightness too low, and keep it unchanged during the task.": "הניחו את המכשיר על משטח יציב או החזיקו אותו בלי להזיז. אל תחלישו מדי את הבהירות, ואל תשנו אותה במהלך המטלה.",
        "Start practice": "התחלת התרגול",
        "Skip task": "דילוג על המטלה",
        // the display check (the wording of visual_masking, as the task's own entries)
        "The brief display could not be shown reliably just now. Close other active windows or try the task on another device.": "ההצגה הקצרה לא פעלה כרגע באופן אמין. סגרו חלונות פעילים אחרים, או נסו את המטלה במכשיר אחר.",
        "Turn off power-saving mode.": "כבו את מצב החיסכון בסוללה.",
        "Try again": "ניסיון חוזר",
        "Skip today": "דילוג הפעם",
        "The brief display ran irregularly just now. Close other windows, turn off power-saving mode and keep this page in front.": "ההצגה הקצרה לא הייתה סדירה. סגרו חלונות אחרים, כבו את מצב החיסכון בסוללה והשאירו את הדף הזה בחזית.",
        "Continue when you are ready.": "המשיכו כשתהיו מוכנים.",
        "Continue": "המשך",
        // the practice end (the score in its own text node)
        "Practice is over: ": "התרגול הסתיים. תשובות נכונות: ",
        " of 12 trials were correct. Now come 168 trials in two blocks with a short break. From now on, feedback only follows errors.": " מתוך 12. עכשיו יבואו 168 צעדים בשני בלוקים עם הפסקה קצרה. מכאן והלאה יופיע משוב רק אחרי טעות.",
        "Start the main part": "התחלת החלק העיקרי",
        "Repeat practice": "תרגול חוזר",
        // the break and the screen before the identification part
        "Break. Block 1 of 2 is done. Keep responding only to the large arrow, as quickly and accurately as possible.": "הפסקה. בלוק 1 מתוך 2 הסתיים. המשיכו להגיב רק לכיוון החץ הגדול, מהר ובדיוק ככל האפשר.",
        "Almost done. Finally, 24 trials with a different task. The small arrow was there in every trial, even when the pattern came. Now watch the small arrow in the middle: after each trial we ask which way it pointed. If you did not see it, guess. You have up to 4 seconds for each answer; you do not need to be fast here. You do not need to respond to the large arrow.": "כמעט סיימתם. לסיום יש 24 צעדים עם מטלה אחרת. החץ הקטן הופיע בכל צעד, גם כשהופיעה התבנית. עכשיו הסתכלו על החץ הקטן שבמרכז: אחרי כל צעד תופיע שאלה לאן הוא הצביע. אם לא ראיתם אותו, נחשו. לכל תשובה יש לכם עד 4 שניות, ולא צריך למהר. אין צורך להגיב לכיוון החץ הגדול.",
        "Start the identification part": "התחלת חלק הזיהוי",
        "Done – thank you!": "סיימתם. תודה!",
        // the progress line (the numbers in their own text nodes)
        "Get ready …": "התכוננו…",
        "Practice · trial ": "תרגול · צעד ",
        " of 12": " מתוך 12",
        "Identification · trial ": "זיהוי · צעד ",
        " of 24": " מתוך 24",
        "Block ": "בלוק ",
        " of 2 · trial ": " מתוך 2 · צעד ",
        " of 84": " מתוך 84",
        // the feedback line
        "Correct": "נכון",
        "Wrong direction": "כיוון לא נכון",
        "Too early": "מוקדם מדי",
        "Too slow": "לאט מדי",
        "No answer recorded": "לא נקלטה תשובה",
        // the pause page and the zoom sentence (visual_masking's wording, as the task's own entries)
        "The task is paused.": "המטלה נעצרה.",
        "The last trial does not count.": "הצעד האחרון לא נספר.",
        "To continue, set the zoom back to how it was when this block began.": "כדי להמשיך, החזירו את הזום למצב שבו היה בתחילת הבלוק.",
        "Resume": "המשך",
        // "End task" and its two dialogs, verbatim
        "End task": "סיום המטלה",
        "End the task? Your answers so far will then not count towards the class result.": "לסיים את המטלה? התשובות שעניתם עד עכשיו לא ייכללו בתוצאת הכיתה.",
        "End the identification part? Your answers from the main part stay saved.": "לסיים את חלק הזיהוי? התשובות שלכם מהחלק העיקרי נשארות שמורות.",
        "Keep going": "חזרה למטלה",
        "End": "סיום",
        "The question about ending appears after this trial.": "השאלה אם לסיים תופיע אחרי הצעד הזה."
    }),
    summary: section({
        "Response priming with arrows: visible and masked primes": "הטרמת תגובה בחצים: גירויי הטרמה גלויים וממוסכים",
        "The display showed fewer than 50 frames per second, so the brief arrows could not be shown reliably.": "המסך התרענן פחות מ־50 פעמים בשנייה, ולכן אי אפשר היה להציג באופן אמין את ההבזק הקצר של החצים.",
        "You skipped the task.": "דילגתם על המטלה.",
        "Your participation is counted.": "ההשתתפות שלכם נספרה.",
        "You ended the task early. This round gives no priming effect.": "סיימתם את המטלה לפני הזמן. אי אפשר לחשב את אפקט ההטרמה.",
        "It does not count towards the class result.": "הסבב הזה לא נכלל בתוצאת הכיתה.",
        // the tiles, verbatim; a missing value is the platform's dash
        "No pattern": "בלי תבנית",
        "Pattern with the large arrow": "תבנית יחד עם החץ הגדול",
        "Pattern before the large arrow": "תבנית לפני החץ הגדול",
        "opposite minus same direction": "כיוון הפוך − אותו כיוון",
        "Small arrow identified – with pattern": "זיהוי החץ הקטן: עם תבנית",
        "Small arrow identified – without pattern": "זיהוי החץ הקטן: בלי תבנית",
        "Large arrow correct": "החץ הגדול: תשובות נכונות",
        " of ": " מתוך ",
        // the table
        "Your response times (median, ms)": "זמני התגובה שלכם (חציון, ms)",
        "Condition": "תנאי",
        "same direction": "אותו כיוון",
        "opposite direction": "כיוון הפוך",
        "difference": "הפרש",
        "no pattern": "בלי תבנית",
        "pattern with the large arrow": "תבנית יחד עם החץ הגדול",
        "pattern before the large arrow": "תבנית לפני החץ הגדול",
        // the result sentences, verbatim (the numbers in their own text nodes)
        "Your values need more valid trials: with the pattern, each of the two pattern conditions needs at least 22 of 36 correct answers within 1.5 s, for the same direction and for the opposite direction each.": "כדי לחשב את הערכים שלכם חסרים צעדים תקינים: בכל אחד משני התנאים עם תבנית דרושות לפחות 22 תשובות נכונות מתוך 36 בתוך 1.5 שניות, בנפרד כשהחצים מצביעים לאותו כיוון ובנפרד כשהם מצביעים לכיוונים הפוכים.",
        "When the pattern came together with the large arrow, your median answer was ": "כשהתבנית הופיעה יחד עם החץ הגדול, ההפרש בחציון זמן התגובה שלכם היה ",
        " ms slower when the small arrow pointed the other way than when it pointed the same way.": " ms: הגבתם לאט יותר כשהחץ הקטן הצביע לכיוון ההפוך מאשר כשהצביע לאותו כיוון.",
        " ms faster when the small arrow pointed the other way than when it pointed the same way.": " ms: הגבתם מהר יותר כשהחץ הקטן הצביע לכיוון ההפוך מאשר כשהצביע לאותו כיוון.",
        "When the pattern came together with the large arrow, your median answer was just as fast whether the small arrow pointed the same way or the other way.": "כשהתבנית הופיעה יחד עם החץ הגדול, חציון זמן התגובה שלכם היה זהה, בין שהחץ הקטן הצביע לאותו כיוון ובין שהצביע לכיוון ההפוך.",
        "Your value without the pattern needs more valid trials (at least 6 of 12 for each direction).": "כדי לחשב את הערך שלכם בלי תבנית חסרים צעדים תקינים (לפחות 6 מתוך 12 לכל כיוון).",
        "You identified the small arrow with the pattern correctly in ": "כשהייתה תבנית, מספר הפעמים שזיהיתם נכון את כיוון החץ הקטן היה ",
        " trials (": " צעדים (",
        " %). Pure guessing gives half on average. Fewer hits do not show that you did not see the small arrow – ": "%). בניחוש בלבד צודקים בממוצע במחצית מהצעדים. גם תוצאה נמוכה מזו לא מראה שלא ראיתם את החץ הקטן: ",
        " trials are too few for that.": " צעדים הם מעט מדי כדי לקבוע זאת.",
        "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "המטלה כבר הופעלה קודם במכשיר הזה. הערכים שלכם מופיעים כאן, אבל רק הפעם הראשונה נכללת בתוצאת הכיתה.",
        "You ended the part about the small arrow; there are no values for it.": "סיימתם את החלק על החץ הקטן לפני הזמן, ולכן אי אפשר לחשב ערכים לחלק הזה."
    })
} satisfies TaskRuntimeCopyEntry
