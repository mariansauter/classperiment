import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// screens, the assignment lines, the feedback, the pause page, the end
// dialog, the result tiles and sentences); the stimuli are the digits
// 1-9 without 5, which equal no key here (tests/snarc.test.ts)
export default {
    instructions: section({
        "Even or Odd?": "זוגי או אי־זוגי?",
        // the specification's introduction, verbatim
        "In each trial a digit appears in the middle. Decide as quickly and as accurately as possible whether it is even or odd.": "בכל צעד מופיעה ספרה במרכז המסך. החליטו מהר ובדיוק ככל האפשר אם המספר זוגי או אי־זוגי.",
        "One of the two answers belongs to the left side, the other to the right. The task has two parts; after the first part the assignment switches. Before each part you see the assignment and practise 8 trials with feedback.": "אחת משתי התשובות שייכת לצד שמאל והאחרת לצד ימין. במטלה יש שני חלקים, ואחרי החלק הראשון התשובות מתחלפות בין הצדדים. לפני כל חלק תראו איזו תשובה שייכת לכל צד, ויהיו 8 צעדי תרגול עם משוב.",
        "On a laptop: left index finger on F, right index finger on J – please do not use the mouse. On a phone: hold it upright with both hands and tap the left field with your left thumb and the right field with your right thumb.": "במחשב נייד: אצבע מורה שמאלית על F, אצבע מורה ימנית על J. אל תשתמשו בעכבר. בטלפון: החזיקו אותו לאורך בשתי הידיים, ולחצו על הכפתור השמאלי באגודל שמאל ועל הכפתור הימני באגודל ימין.",
        "There are 160 trials in all. The whole task takes about 5 minutes.": "במטלה יש 160 צעדים. היא נמשכת בערך 5 דקות."
    }),
    runner: section({
        // the preview on the instructions page (it speaks like the runner)
        "left (F)": "שמאל (F)",
        "right (J)": "ימין (J)",
        "Which side is even and which is odd is shown before each part.": "לפני כל חלק תראו איזה צד הוא זוגי ואיזה אי־זוגי.",
        // the progress line
        "Get ready …": "התכוננו…",
        "Practice · trial ": "תרגול · צעד ",
        " of 8": " מתוך 8",
        "Part ": "חלק ",
        " of 2 · trial ": " מתוך 2 · צעד ",
        " of 80": " מתוך 80",
        // the answer fields (lower case on purpose: not the noun „Gerade“)
        "even": "זוגי",
        "odd": "אי־זוגי",
        // the assignment, always left first, in the device's wording
        "Left side – key F: even · Right side – key J: odd": "צד שמאל, מקש F: זוגי · צד ימין, מקש J: אי־זוגי",
        "Left side – key F: odd · Right side – key J: even": "צד שמאל, מקש F: אי־זוגי · צד ימין, מקש J: זוגי",
        "Left field – left thumb: even · Right field – right thumb: odd": "כפתור שמאלי, אגודל שמאל: זוגי · כפתור ימני, אגודל ימין: אי־זוגי",
        "Left field – left thumb: odd · Right field – right thumb: even": "כפתור שמאלי, אגודל שמאל: אי־זוגי · כפתור ימני, אגודל ימין: זוגי",
        // the screens, verbatim
        "Part 1 of 2": "חלק 1 מתוך 2",
        "Answer as quickly and as accurately as possible. You first practise 8 trials with feedback.": "הגיבו מהר ובדיוק ככל האפשר. בתחילה יש 8 צעדי תרגול עם משוב.",
        "Start practice": "התחלת התרגול",
        "Skip task": "דילוג על המטלה",
        "Practice is over: ": "התרגול הסתיים. תשובות נכונות: ",
        " of 8 correct. Part ": " מתוך 8. עכשיו מתחיל חלק ",
        " of 2 starts now: 80 trials with this assignment. From now on, feedback only follows errors.": " מתוך 2: 80 צעדים עם החלוקה הזאת בין הצדדים. מכאן והלאה יופיע משוב רק אחרי טעות.",
        "Please answer with the keys F and J, not with the mouse.": "ענו במקשים F ו־J, לא בעכבר.",
        "Start part 1": "התחלת חלק 1",
        "Start part 2": "התחלת חלק 2",
        "Repeat practice": "תרגול חוזר",
        "Part 1 is done – take a short break. Now the assignment switches:": "חלק 1 הסתיים. הפסקה קצרה. עכשיו התשובות מתחלפות בין הצדדים:",
        "You first practise 8 trials with feedback again.": "גם הפעם יש בתחילה 8 צעדי תרגול עם משוב.",
        "Done – thank you!": "סיימתם. תודה!",
        // the feedback: the practice words (PracticeFeedback) and the main part's lines
        "Correct": "נכון",
        "Wrong": "לא נכון",
        "Too slow": "לאט מדי",
        "Too early": "מוקדם מדי",
        "Left: even · Right: odd": "שמאל: זוגי · ימין: אי־זוגי",
        "Left: odd · Right: even": "שמאל: אי־זוגי · ימין: זוגי",
        "Too early – wait until the digit appears.": "מוקדם מדי. חכו עד שהספרה תופיע.",
        // the pause page, verbatim
        "The task is paused.": "המטלה נעצרה.",
        "The last trial does not count.": "הצעד האחרון לא נספר.",
        "Make sure the light grey digit field and both answer fields are fully visible, then choose “Resume”.": "ודאו שהשדה האפור הבהיר של הספרה ושני כפתורי התגובה נראים במלואם, ואז לחצו על ״המשך״.",
        "Resume": "המשך",
        // "End task" and its dialog, verbatim
        "End task": "סיום המטלה",
        "End the task? Your answers so far will then not count towards the class result.": "לסיים את המטלה? התשובות שעניתם עד עכשיו לא ייכללו בתוצאת הכיתה.",
        "Keep going": "חזרה למטלה",
        "End": "סיום",
        "The question about ending appears after this trial.": "השאלה אם לסיים תופיע אחרי הצעד הזה."
    }),
    summary: section(
        {
            "SNARC effect: numbers and space in parity judgments": "אפקט SNARC: מספרים ומרחב בשיפוט זוגיות",
            "You skipped the task.": "דילגתם על המטלה.",
            "Your participation is counted.": "ההשתתפות שלכם נספרה.",
            "You ended the task early. This round gives no slope.": "סיימתם את המטלה לפני הזמן. אי אפשר לחשב את השיפוע.",
            "It does not count towards the class result.": "הסבב הזה לא נכלל בתוצאת הכיתה.",
            // the tiles, verbatim; a missing value is a dash read as "missing"
            "Your slope": "השיפוע שלכם",
            "per number step": "לכל עלייה ב־1",
            "Large minus small digits": "ספרות גדולות − ספרות קטנות",
            "Correct": "נכון",
            "Response time (median)": "זמן תגובה (חציון)",
            "missing": "אין נתון",
            // the personal figure
            "right minus left (ms)": "ימין − שמאל (ms)",
            "Digit": "ספרה",
            "Above 0: faster on the left · below 0: faster on the right": "מעל 0: מהר יותר בצד שמאל · מתחת ל־0: מהר יותר בצד ימין",
            // the result sentences, verbatim (the number in its own text node)
            "With every number one step larger, the right side gained ": "בכל פעם שהמספר גדל ב־1, צד ימין נעשה מהיר יותר ביחס לצד שמאל, בהפרש ממוצע של ",
            " ms on the left, on average: small numbers were relatively faster on the left, large ones relatively faster on the right.": " ms: למספרים קטנים הגבתם מהר יותר, באופן יחסי, בצד שמאל, ולמספרים גדולים הגבתם מהר יותר, באופן יחסי, בצד ימין.",
            "With every number one step larger, the left side gained ": "בכל פעם שהמספר גדל ב־1, צד שמאל נעשה מהיר יותר ביחס לצד ימין, בהפרש ממוצע של ",
            " ms on the right, on average – the reverse of the pattern that is typical for people who read from left to right.": " ms. זה הכיוון ההפוך לדפוס שאופייני לאנשים שקוראים משמאל לימין.",
            "For you, the difference between right and left did not depend on the size of the number (slope 0.0).": "אצלכם ההפרש בין ימין לשמאל לא היה תלוי בגודל המספר (שיפוע 0.0).",
            "A single value from 160 trials is very uncertain: a second round would probably give a clearly different value, and even with a real effect many individuals show the reverse direction by chance.": "ערך יחיד מתוך 160 צעדים הוא מאוד לא ודאי: בסבב שני היה מתקבל כנראה ערך שונה בבירור, וגם כשיש אפקט אמיתי, אצל רבים מתקבל במקרה הכיוון ההפוך.",
            "Your slope needs more valid answers: for every digit, at least 5 correct answers between 200 and 1,500 ms on each side.": "כדי לחשב את השיפוע שלכם חסרות תשובות תקינות: לכל ספרה דרושות בכל צד לפחות 5 תשובות נכונות בין 200 ל־1,500 ms.",
            "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "המטלה כבר הופעלה קודם במכשיר הזה. הערכים שלכם מופיעים כאן, אבל רק הפעם הראשונה נכללת בתוצאת הכיתה.",
            "You answered mostly with the mouse or a pen. A pointer that travels between the fields changes the response times for each side.": "רוב התשובות שלכם ניתנו בעכבר או בעט. סמן שעובר בין הכפתורים משנה את זמני התגובה בכל צד.",
            "That is why this round does not count towards the class result.": "לכן הסבב הזה לא נכלל בתוצאת הכיתה."
        },
        {
            // the personal figure's accessible name around the slope (aria-label)
            "Right-minus-left difference by digit with the fitted line, slope ": "ההפרש ימין − שמאל לכל ספרה עם הקו המותאם, שיפוע ",
            " ms per number step": " ms לכל עלייה ב־1"
        }
    )
} satisfies TaskRuntimeCopyEntry
