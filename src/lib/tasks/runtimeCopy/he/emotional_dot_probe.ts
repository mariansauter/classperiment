import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, the material
// note, "Richtig" / the dot's side, "Keine Antwort erfasst", both empty
// texts) in its du-form; the words of the pairs are stimuli and never
// keys here (tests/emotionalDotProbe.test.ts checks both pools).
export default {
    instructions: section({
        "Two Words and a Dot": "שתי מילים ונקודה",
        // the specification's instruction, verbatim
        "Look at the mark in the middle. Then two words appear. As soon as the dot appears, indicate as quickly and accurately as possible whether it is on the left or on the right. You do not have to rate the words.": "הסתכלו על הסימן שבמרכז. אחריו יופיעו שתי מילים. ברגע שמופיעה הנקודה, ציינו מהר ובדיוק ככל האפשר אם היא בצד שמאל או בצד ימין. אין צורך לדרג את המילים.",
        "Press F or tap the left area when the dot is on the left, and J or the right area when it is on the right. You have up to 1.5 seconds; the first press counts.": "לחצו על F או על הכפתור השמאלי כשהנקודה בצד שמאל, ועל J או על הכפתור הימני כשהיא בצד ימין. יש לכם עד 1.5 שניות; הלחיצה הראשונה קובעת.",
        "First you practise 8 times with feedback. In a classroom session, the explanation and results appear after the instructor releases them.": "קודם 8 צעדי תרגול עם משוב. במפגש בכיתה, ההסבר והתוצאות יופיעו אחרי אישור המרצה.",
        "8 practice trials, then 96 trials in 2 blocks": "8 צעדי תרגול, ואחריהם 96 צעדים ב־2 בלוקים",
        // the example on the instructions page
        "Two words": "שתי מילים",
        "Then a dot: here on the left": "ואז נקודה: כאן בצד שמאל",
        "left": "שמאל",
        "right": "ימין"
    }),
    runner: section({
        // the example on the instructions page
        "Two words": "שתי מילים",
        "Then a dot: here on the left": "ואז נקודה: כאן בצד שמאל",
        // the answer areas (the specification's sides)
        "left": "שמאל",
        "right": "ימין",
        // the start screen: the specification's instruction and material note
        "Look at the mark in the middle. Then two words appear. As soon as the dot appears, indicate as quickly and accurately as possible whether it is on the left or on the right. You do not have to rate the words.": "הסתכלו על הסימן שבמרכז. אחריו יופיעו שתי מילים. ברגע שמופיעה הנקודה, ציינו מהר ובדיוק ככל האפשר אם היא בצד שמאל או בצד ימין. אין צורך לדרג את המילים.",
        "Press F or tap the left area when the dot is on the left, and J or the right area when it is on the right.": "לחצו על F או על הכפתור השמאלי כשהנקודה בצד שמאל, ועל J או על הכפתור הימני כשהיא בצד ימין.",
        "Some words relate to fear, conflict and pain. You can skip the task.": "חלק מהמילים קשורות לפחד, לעימותים ולכאב. אפשר לדלג על המטלה.",
        "Start practice": "התחלת התרגול",
        "Skip task": "דילוג על המטלה",
        // the status line
        "Get ready …": "התכוננו…",
        "Practice trial ": "צעד תרגול ",
        " of 8": " מתוך 8",
        "Trial ": "צעד ",
        " of 96": " מתוך 96",
        // the practice feedback and the timeout note (the specification's words)
        "Correct": "נכון",
        "The dot was on the left.": "הנקודה הייתה בצד שמאל.",
        "The dot was on the right.": "הנקודה הייתה בצד ימין.",
        "No answer recorded": "לא נקלטה תשובה",
        // the screens
        "The practice is over. 96 trials follow in two blocks with a short break after 48, now without feedback.": "התרגול הסתיים. עכשיו 96 צעדים בשני בלוקים, עם הפסקה קצרה אחרי 48 צעדים, ובלי משוב.",
        "Start 96 trials": "התחלת 96 הצעדים",
        "Short break. Continue when you are ready.": "הפסקה קצרה. המשיכו כשתהיו מוכנים.",
        "Continue": "המשך",
        // the end control at the break and on the pause screens (drafted)
        "End the task here": "סיום המטלה כאן",
        "End the task here? Your answers so far are saved, but this round then gives no difference value.": "לסיים את המטלה כאן? התשובות שעניתם עד עכשיו יישמרו, אבל בסבב הזה לא יהיה ערך הפרש.",
        "Continue the task": "חזרה למטלה",
        "End the task": "סיום המטלה",
        // the stage could not be shown whole before a part (drafted)
        "Make sure the grey field with both answer areas is fully visible, then continue.": "ודאו שהשדה האפור ושני כפתורי התגובה נראים במלואם, ואז המשיכו.",
        // the platform's pause texts
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "המטלה נעצרה כי השתנו גודל החלון, הזום או כיוון המסך באמצע צעד. הצעד הזה לא נספר. אל תזיזו את המכשיר, והמשיכו כשתהיו מוכנים.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "המטלה נעצרה כי הדף היה ברקע. הצעד הזה לא נספר. המשיכו כשתהיו מוכנים.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "המטלה נעצרה כי השתנו גודל החלון, הזום או כיוון המסך. אל תזיזו את המכשיר, והמשיכו כשתהיו מוכנים.",
        "The task paused because the page was in the background. Continue when you are ready.": "המטלה נעצרה כי הדף היה ברקע. המשיכו כשתהיו מוכנים.",
        "Done. Thank you.": "סיימתם. תודה."
    }),
    summary: section({
        "Emotional dot probe: a methods demonstration": "מטלת dot-probe רגשית: הדגמת השיטה",
        "You skipped the task.": "דילגתם על המטלה.",
        "Your participation is counted.": "ההשתתפות שלכם נספרה.",
        "You ended the task early. This round gives no difference value.": "סיימתם את המטלה לפני הזמן. בסבב הזה אין ערך הפרש.",
        "Your difference in this round:": "ההפרש שלכם בסבב הזה:",
        "(dot at the neutral word minus dot at the emotional word). It describes this single round only and says nothing about personal anxiety.": "(נקודה במקום המילה הניטרלית פחות נקודה במקום המילה הרגשית). הוא מתאר רק את הסבב הזה ולא אומר דבר על נטייה אישית לחרדה.",
        // the specification's empty texts, verbatim
        "For the comparison, at least 16 valid correct answers are missing in one of the four combinations.": "אי אפשר לחשב את ההשוואה: באחד מארבעת הצירופים יש פחות מ־16 תשובות נכונות ותקינות.",
        "For both block values, at least 8 valid correct answers per combination and block are needed.": "כדי לחשב את הערכים של שני הבלוקים דרושות לפחות 8 תשובות נכונות ותקינות לכל צירוף בכל בלוק.",
        // congruent and incongruent, explained only after the run
        "One word of each pair was emotional (negative), the other neutral. Congruent: the dot appeared where the emotional word had been. Incongruent: it appeared where the neutral word had been. Both kinds were equally frequent. A positive difference means that dots at the emotional word were answered faster in this round; zero and negative values are just as valid.": "בכל זוג מילים הייתה מילה אחת רגשית (שלילית) ומילה אחת ניטרלית. תואם: הנקודה הופיעה במקום שבו הייתה המילה הרגשית. לא תואם: היא הופיעה במקום שבו הייתה המילה הניטרלית. שני הסוגים הופיעו באותה שכיחות. הפרש חיובי פירושו שבסבב הזה התגובה לנקודות במקום המילה הרגשית הייתה מהירה יותר. גם אפס וערכים שליליים הם תוצאות תקינות.",
        "Difference": "הפרש",
        "incongruent minus congruent": "לא תואם − תואם",
        "Block 1": "בלוק 1",
        "Block 2": "בלוק 2",
        "Block 1 (ms)": "בלוק 1 (ms)",
        "Block 2 (ms)": "בלוק 2 (ms)",
        "difference in block 1": "ההפרש בבלוק 1",
        "difference in block 2": "ההפרש בבלוק 2",
        "Correct answers": "תשובות נכונות",
        "of": "מתוך",
        "Your median response time per combination (correct answers of 150 to 1500 ms), with the valid answers out of the trials shown and the medians of both blocks. Congruent is the mean of the first two rows, incongruent the mean of the last two.": "חציון זמן התגובה שלכם בכל צירוף (תשובות נכונות עם זמן תגובה של 150 עד 1500 ms), מספר התשובות התקינות מתוך הצעדים שהוצגו והחציונים של שני הבלוקים. ״תואם״ הוא הממוצע של שתי השורות הראשונות, ״לא תואם״ הוא הממוצע של שתי האחרונות.",
        "Combination": "צירוף",
        "Median": "חציון",
        "Valid": "תקין",
        "Emotional left, dot left": "רגשית משמאל, נקודה משמאל",
        "Emotional right, dot right": "רגשית מימין, נקודה מימין",
        "Emotional left, dot right": "רגשית משמאל, נקודה מימין",
        "Emotional right, dot left": "רגשית מימין, נקודה משמאל",
        "congruent": "תואם",
        "incongruent": "לא תואם",
        "Correct answers when the dot was at the emotional word:": "תשובות נכונות כשהנקודה הייתה במקום המילה הרגשית:",
        ", at the neutral word:": ", במקום המילה הניטרלית:",
        ". Errors:": ". טעויות:",
        ", no answer within 1.5 seconds:": ", ללא תשובה בתוך 1.5 שניות:",
        ", too early (under 150 ms):": ", מוקדם מדי (פחות מ־150 ms):",
        ", technically disturbed:": ", נפסלו מסיבות טכניות:"
    })
} satisfies TaskRuntimeCopyEntry
