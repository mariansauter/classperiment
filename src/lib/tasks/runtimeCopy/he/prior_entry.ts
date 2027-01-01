import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// screens, the question line, the fields, the progress lines, the
// feedback, the pause texts, the end dialog, the result tiles, the
// figure and the sentences); the stimuli are boxes, a cross, a circle and
// a square drawn in code, without any text
export default {
    instructions: section({
        "First or at the Same Time?": "קודם או בו־זמנית?",
        // the specification's introduction, verbatim
        "In each trial you see two boxes to the left and right of a cross. A circle appears in one box and a square in the other – one shortly after the other or exactly at the same time.": "בכל צעד יש שתי מסגרות, משמאל לצלב ומימין לו. במסגרת אחת מופיע עיגול ובאחרת ריבוע, בזה אחר זה בהפרש קצר או בדיוק בו־זמנית.",
        "Just before, one of the boxes is marked: its outline turns thick for a moment. The marking says nothing about which shape comes first: the shape in the marked box comes first just as often as the other one.": "רגע לפני כן אחת המסגרות מסומנת: הקו שלה נעשה עבה לרגע. הסימון לא אומר דבר על הסדר: הצורה שבמסגרת המסומנת מופיעה קודם באותה תדירות כמו הצורה האחרת.",
        "Keep your eyes on the cross in the middle during a trial.": "במהלך כל צעד הסתכלו על הצלב שבמרכז.",
        "The task has two parts. In one part you say which shape came first: F for the circle, J for the square. In the other you say whether both came at the same time: F for ‘same time’, J for ‘in sequence’. On a phone, tap the two fields below the boxes.": "במטלה יש שני חלקים. בחלק אחד ציינו איזו צורה הופיעה קודם: F לעיגול, J לריבוע. בחלק האחר ציינו אם שתיהן הופיעו בו־זמנית: F ל״בו־זמנית״, J ל״בזה אחר זה״. בטלפון לחצו על שני הכפתורים שמתחת למסגרות.",
        "Speed does not matter; you have 2.5 seconds for each answer. If you are unsure, go with your impression.": "המהירות לא חשובה. לכל תשובה יש לכם 2.5 שניות. אם אתם לא בטוחים, ענו לפי ההתרשמות שלכם.",
        "Before each part you practise 4 trials with feedback; then 54 trials follow in each part without feedback. The whole task takes about 5 minutes.": "לפני כל חלק יש 4 צעדי תרגול עם משוב, ואחריהם 54 צעדים בלי משוב. המטלה כולה נמשכת בערך 5 דקות.",
        // the preview's caption
        "A circle and a square appear – one after the other or at the same time.": "מופיעים עיגול וריבוע, בזה אחר זה או בו־זמנית."
    }),
    runner: section({
        // the answer fields (the preview on the instructions page speaks like the runner)
        "Circle": "עיגול",
        "Square": "ריבוע",
        "Same time": "בו־זמנית",
        "In sequence": "בזה אחר זה",
        "A circle and a square appear – one after the other or at the same time.": "מופיעים עיגול וריבוע, בזה אחר זה או בו־זמנית.",
        // the question line of a part
        "Which shape came first?": "איזו צורה הופיעה קודם?",
        "Did both come at the same time?": "שתיהן הופיעו בו־זמנית?",
        // the instruction of a part (start screen and switch screen; the part's number in its own text node)
        "Part ": "חלק ",
        " of 2: Which shape came first? Press F if the circle came first and J if the square came first – or tap the matching field. If they seemed simultaneous to you, go with your impression.": " מתוך 2: איזו צורה הופיעה קודם? לחצו על F אם העיגול הופיע קודם, ועל J אם הריבוע הופיע קודם, או לחצו על הכפתור המתאים. אם נראה לכם שהן הופיעו בו־זמנית, ענו לפי ההתרשמות שלכם.",
        " of 2: Did both shapes come at the same time? Press F for ‘same time’ and J for ‘in sequence’ – or tap the matching field.": " מתוך 2: האם שתי הצורות הופיעו בו־זמנית? לחצו על F ל״בו־זמנית״ ועל J ל״בזה אחר זה״, או לחצו על הכפתור המתאים.",
        // the start screen
        "Keep your eyes on the cross during a trial. The brief marking of a box says nothing about the order.": "במהלך כל צעד הסתכלו על הצלב. הסימון הקצר של המסגרת לא אומר דבר על הסדר.",
        "Start practice": "התחלת התרגול",
        "Skip task": "דילוג על המטלה",
        // the practice end (the score in its own text node)
        "Practice is over: ": "התרגול הסתיים. תשובות נכונות: ",
        " of 4 correct. Now 54 trials follow without feedback.": " מתוך 4. עכשיו יבואו 54 צעדים בלי משוב.",
        "Start part 1": "התחלת חלק 1",
        "Start part 2": "התחלת חלק 2",
        "Repeat practice": "תרגול חוזר",
        // the switch between the parts
        "Part 1 is done. Now the question changes.": "חלק 1 הסתיים. עכשיו השאלה משתנה.",
        "Done – thank you!": "סיימתם. תודה!",
        // the progress line (the numbers in their own text nodes)
        "Get ready …": "התכוננו…",
        " of 2 · practice · trial ": " מתוך 2 · תרגול · צעד ",
        " of 4": " מתוך 4",
        " of 2 · trial ": " מתוך 2 · צעד ",
        " of 54": " מתוך 54",
        // the feedback line
        "Correct": "נכון",
        "The circle came first.": "העיגול הופיע קודם.",
        "The square came first.": "הריבוע הופיע קודם.",
        "Both came at the same time.": "שתי הצורות הופיעו בו־זמנית.",
        "They came one after the other.": "הצורות הופיעו בזו אחר זו.",
        "No answer recorded": "לא נקלטה תשובה",
        "Too early – wait for both shapes": "מוקדם מדי. חכו לשתי הצורות",
        // the pause texts (the wording of emotional_dot_probe, as the task's own entries) and the visibility notice
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "המטלה נעצרה כי הדף היה ברקע. הצעד הזה לא נספר. המשיכו כשתהיו מוכנים.",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "המטלה נעצרה כי גודל החלון, הזום או כיוון המסך השתנו באמצע צעד. הצעד הזה לא נספר. אל תזיזו את המכשיר, והמשיכו כשתהיו מוכנים.",
        "The task paused because the page was in the background. Continue when you are ready.": "המטלה נעצרה כי הדף היה ברקע. המשיכו כשתהיו מוכנים.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "המטלה נעצרה כי השתנו גודל החלון, הזום או כיוון המסך. אל תזיזו את המכשיר, והמשיכו כשתהיו מוכנים.",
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
        "Prior entry: temporal order vs simultaneity judgments": "קדימות קשבית (prior entry): שיפוטי סדר ובו־זמניות",
        "You skipped the task.": "דילגתם על המטלה.",
        "Your participation is counted.": "ההשתתפות שלכם נספרה.",
        "You ended the task early.": "סיימתם את המטלה לפני הזמן.",
        "This round does not count towards the class result.": "הסבב הזה לא נכלל בתוצאת הכיתה.",
        // the tiles, verbatim; a missing value is a dash read as "missing"
        "Order: shift towards the marked shape": "סדר: היסט לטובת הצורה המסומנת",
        "Simultaneity: shift towards the marked shape": "בו־זמניות: היסט לטובת הצורה המסומנת",
        "At 0 ms: marked shape chosen first": "ב־0 ms: הצורה המסומנת נבחרה כראשונה",
        "Order correct at 100 and 133 ms": "סדר נכון ב־100 וב־133 ms",
        "missing": "אין נתון",
        // the personal figure (the axis title in two text nodes after the colon)
        "Your answers by onset difference": "התשובות שלכם לפי הפרש הזמן",
        "Onset difference:": "הפרש הזמן:",
        "marked shape first (+) or later (−) (ms)": "הצורה המסומנת קודם (+) או אחר כך (−) (ms)",
        "Marked shape first": "הצורה המסומנת קודם",
        "Answer ‘same time’": "תשובה ״בו־זמנית״",
        // the result sentences, verbatim (the number in its own text node)
        "When both appeared at the same time, you chose the shape in the marked box first in ": "כששתי הצורות הופיעו בו־זמנית, בחרתם בצורה שבמסגרת המסומנת כראשונה בשיעור של ",
        " % of the trials.": "% מהצעדים.",
        "Across all onset differences, you chose the marked shape as if it had come ": "בחישוב של כל הפרשי הזמן יחד, בחרתם בצורה המסומנת כאילו הופיעה ",
        " ms earlier.": " ms מוקדם יותר.",
        " ms later.": " ms מאוחר יותר.",
        "Across all onset differences, your order judgments were shifted neither towards the marked nor towards the other shape.": "בחישוב של כל הפרשי הזמן יחד, שיפוטי הסדר שלכם לא נטו לטובת הצורה המסומנת וגם לא לטובת הצורה האחרת.",
        // the simultaneity sentence: its closing period apart, so its words differ from the order sentence's
        "On average, your ‘same time’ answers centred on about the point where the marked shape came ": "בממוצע, מרכז התשובות ״בו־זמנית״ שלכם היה בערך בנקודה שבה הצורה המסומנת הופיעה ",
        " ms later": " ms מאוחר יותר",
        " ms earlier": " ms מוקדם יותר",
        "On average, your ‘same time’ answers centred on about the point where both shapes came exactly at the same time.": "בממוצע, מרכז התשובות ״בו־זמנית״ שלכם היה בערך בנקודה שבה שתי הצורות הופיעו בדיוק בו־זמנית.",
        // why a value is missing
        "Your order value needs more valid answers: at least 3 at every onset difference and at least 40 of 54 in total.": "אי אפשר לחשב ערך לשיפוטי הסדר שלכם, כי חסרות תשובות תקינות: דרושות לפחות 3 בכל הפרש זמן ולפחות 40 מתוך 54 בסך הכול.",
        "For your order value, you chose the shape that really came first too rarely at the large onset differences (100 and 133 ms; below 75 %). Perhaps the keys were swapped.": "אי אפשר לחשב ערך לשיפוטי הסדר שלכם: בהפרשי הזמן הגדולים (100 ו־133 ms) בחרתם לעיתים רחוקות מדי בצורה שבאמת הופיעה קודם (פחות מ־75%). אולי המקשים הוחלפו.",
        "For your order value, your device’s frame rate changed during the part, so the onset differences are no longer comparable.": "אי אפשר לחשב ערך לשיפוטי הסדר שלכם: קצב הרענון של המסך השתנה במהלך החלק, ולכן אי אפשר עוד להשוות בין הפרשי הזמן.",
        "Your simultaneity value needs more valid answers: at least 3 at every onset difference and at least 40 of 54 in total.": "אי אפשר לחשב ערך לשיפוטי הבו־זמניות שלכם, כי חסרות תשובות תקינות: דרושות לפחות 3 בכל הפרש זמן ולפחות 40 מתוך 54 בסך הכול.",
        "For your simultaneity value, you chose ‘same time’ about as often at small as at large onset differences; no centre can be determined from that.": "אי אפשר לחשב ערך לשיפוטי הבו־זמניות שלכם: בחרתם ״בו־זמנית״ בתדירות דומה בהפרשי זמן קטנים וגדולים, ומזה אי אפשר לקבוע מרכז.",
        "For your simultaneity value, your device’s frame rate changed during the part, so the onset differences are no longer comparable.": "אי אפשר לחשב ערך לשיפוטי הבו־זמניות שלכם: קצב הרענון של המסך השתנה במהלך החלק, ולכן אי אפשר עוד להשוות בין הפרשי הזמן.",
        "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "המטלה כבר הופעלה קודם במכשיר הזה. הערכים שלכם מופיעים כאן, אבל רק הפעם הראשונה נכללת בתוצאת הכיתה."
    })
} satisfies TaskRuntimeCopyEntry
