import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, the labels
// oben / rechts / unten / links, the feedback "Passend" / "Dieses T war
// zu sehen", "Keine Antwort erfasst") in its du-form; the screens follow
// the Gabor patches and the Sperling partial report.
export default {
    instructions: section({
        "Recognising Brief Shapes": "זיהוי צורות בהצגה קצרה",
        // the specification's instruction, verbatim
        "Look at the dot in the middle. A T will appear briefly. Remember which way its crossbar points. Lines may appear afterwards. Then choose the matching T. Decide even if you are unsure.": "הסתכלו על הנקודה שבמרכז. לזמן קצר תופיע האות T. זכרו לאיזה כיוון פונה הקו הרוחבי שלה. ייתכן שאחריה יופיעו קווים. אחר כך בחרו את ה־T המתאימה. בחרו גם אם אתם לא בטוחים.",
        "Four answer fields show the T in its four directions: 1 up, 2 right, 3 down, 4 left. Press the digit or tap the field; you have up to 2 seconds, and the first choice counts.": "בארבעה שדות תופיע ה־T בארבעת הכיוונים: 1 למעלה, 2 ימינה, 3 למטה, 4 שמאלה. לחצו על מקש הספרה או על השדה. יש לכם עד 2 שניות, והבחירה הראשונה קובעת.",
        "First you practise 8 times with feedback. In a classroom session, the explanation and results appear after the instructor releases them.": "בתחילה יש 8 צעדי תרגול עם משוב. במפגש בכיתה, ההסבר והתוצאות יופיעו אחרי אישור המרצה.",
        "8 practice trials, then 64 trials in 2 blocks": "8 צעדי תרגול, ואז 64 צעדים ב־2 בלוקים"
    }),
    runner: section({
        // the example on the instructions page
        "A T (crossbar up)": "האות T (הקו הרוחבי למעלה)",
        "Lines that may follow": "קווים שעשויים להופיע אחריה",
        // the answer fields (the specification's labels)
        "up": "למעלה",
        "right": "ימין",
        "down": "למטה",
        "left": "שמאל",
        "Answer fields": "שדות התשובה",
        // the start screen and the status line
        "Place your device on a steady surface. Keep the brightness and the display settings unchanged during the task.": "הניחו את המכשיר על משטח יציב. אל תשנו את הבהירות ואת הגדרות התצוגה במהלך המטלה.",
        "Start 8 practice trials": "התחלת 8 צעדי תרגול",
        "Skip task": "דילוג על המטלה",
        "Get ready …": "התכוננו…",
        "Practice trial ": "צעד תרגול ",
        " of 8": " מתוך 8",
        "Trial ": "צעד ",
        " of 64": " מתוך 64",
        // the practice feedback and the timeout note (the specification's words)
        "A match": "נכון",
        "This T was shown": "זאת ה־T שהוצגה",
        "This T was shown:": "זאת ה־T שהוצגה:",
        "No answer recorded": "לא נקלטה תשובה",
        // the screens
        "The practice is over. 64 trials follow, with a short break after 32, now without feedback.": "התרגול הסתיים. עכשיו יבואו 64 צעדים בלי משוב, עם הפסקה קצרה אחרי 32.",
        "Start 64 trials": "התחלת 64 הצעדים",
        "Short break. Continue when you are ready.": "הפסקה קצרה. המשיכו כשתהיו מוכנים.",
        "Continue": "המשך",
        // the display check below 50 frames per second
        "The brief display could not be shown reliably just now. Close other active windows or try the task on another device.": "הפעם לא היה אפשר להציג את האות לזמן קצר באופן אמין. סגרו חלונות פעילים אחרים, או נסו את המטלה במכשיר אחר.",
        "Turn off power-saving mode.": "כבו את מצב החיסכון בסוללה.",
        "Try again": "ניסיון חוזר",
        "Skip today": "דילוג הפעם",
        // the irregular-display notice before the next part (drafted, no refusal)
        "The brief display ran irregularly just now. Close other windows, turn off power-saving mode and keep this page in front.": "ההצגה הקצרה לא הייתה סדירה. סגרו חלונות אחרים, כבו את מצב החיסכון בסוללה והשאירו את הדף הזה בחזית.",
        "Continue when you are ready.": "המשיכו כשתהיו מוכנים.",
        // the platform's pause texts
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "המטלה נעצרה כי גודל החלון, הזום או כיוון המסך השתנו באמצע צעד. הצעד הזה לא נספר. אל תזיזו את המכשיר, והמשיכו כשתהיו מוכנים.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "המטלה נעצרה כי הדף היה ברקע. הצעד הזה לא נספר. המשיכו כשתהיו מוכנים.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "המטלה נעצרה כי השתנו גודל החלון, הזום או כיוון המסך. אל תזיזו את המכשיר, והמשיכו כשתהיו מוכנים.",
        "The task paused because the page was in the background. Continue when you are ready.": "המטלה נעצרה כי הדף היה ברקע. המשיכו כשתהיו מוכנים.",
        "To continue, set the zoom back to how it was when this block began.": "כדי להמשיך, החזירו את הזום למצב שבו היה בתחילת הבלוק.",
        "Done. Thank you.": "סיימתם. תודה."
    }),
    summary: section({
        "Visual masking: backward pattern mask": "מיסוך חזותי: מיסוך לאחור בתבנית",
        "You skipped the task.": "דילגתם על המטלה.",
        "Your participation is counted.": "ההשתתפות שלכם נספרה.",
        "Correct identifications without a mask:": "זיהוי נכון בלי מסכה:",
        ", with the mask right after the T (ISI 0):": ", כשהמסכה מופיעה מייד אחרי ה־T (ISI 0):",
        ". Your difference:": ". ההפרש שלכם:",
        "points. The values describe this run only.": "נקודות אחוז. הערכים מתארים רק את הפעם הזאת.",
        "The display showed fewer than 50 frames per second, so the brief T could not be shown reliably and the task ended early.": "המסך התרענן פחות מ־50 פעמים בשנייה. לכן לא היה אפשר להציג את ה־T לזמן קצר באופן אמין, והמטלה הסתיימה לפני הזמן.",
        "For a comparison, at least 12 valid answers are needed in each condition, at least 2 for each direction.": "להשוואה דרושות לפחות 12 תשובות תקינות בכל תנאי, ולפחות 2 לכל כיוון.",
        "The task was ended early.": "המטלה הסתיימה לפני הזמן.",
        "Difference": "הפרש",
        "points": "נקודות אחוז",
        "without a mask minus ISI 0": "בלי מסכה פחות ISI 0",
        "Valid answers": "תשובות תקינות",
        "of": "מתוך",
        "No answer in time": "ללא תשובה בזמן",
        "Technical failures": "תקלות טכניות",
        "Your answers per condition: share correct, valid answers out of the trials shown, no answer within 2 seconds, technically invalid trials (ISI: the interval from the end of the T to the mask).": "התשובות שלכם בכל תנאי: שיעור התשובות הנכונות, תשובות תקינות מתוך הצעדים שהוצגו, צעדים ללא תשובה בתוך 2 שניות, צעדים שנפסלו מסיבות טכניות (ISI: פרק הזמן מהיעלמות ה־T עד הופעת המסכה).",
        "Condition": "תנאי",
        "Correct": "נכונות",
        "Valid": "תקינות",
        "No answer": "ללא תשובה",
        "Technical": "טכני",
        "No mask": "בלי מסכה",
        // the ISI names stay the same in German
        "ISI 0 ms": "ISI 0 ms",
        "ISI 50 ms": "ISI 50 ms",
        "ISI 150 ms": "ISI 150 ms",
        "With four answer options, guessing alone gives about 25 % correct answers. The share of a condition is the mean of its four directions; answers after 2 seconds and technically invalid trials are not counted.": "עם ארבע אפשרויות תשובה, ניחוש בלבד נותן בערך 25% תשובות נכונות. השיעור בכל תנאי הוא הממוצע של ארבעת הכיוונים. תשובות אחרי 2 שניות וצעדים שנפסלו מסיבות טכניות לא נספרים."
    })
} satisfies TaskRuntimeCopyEntry
