import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, "Markierung
// erfasst", "Keine Markierung erfasst", the practice hint "Klicke oder
// tippe direkt auf die Linie", the main part's introduction) in its
// du-form; the field and the lines carry no words.
export default {
    instructions: section({
        "Mark the Middle": "סימון האמצע",
        // the specification's instruction, verbatim
        "Mark the middle of the line as precisely as you can. Click or tap there once. Use the same hand and the same input method for all lines. What counts is your estimate; you do not need to be particularly fast.": "סמנו את אמצע הקו בדיוק רב ככל האפשר. לחצו או געו שם פעם אחת. בכל הקווים השתמשו באותה יד ובאותו אופן סימון. מה שחשוב הוא האומדן שלכם. לא צריך להיות מהירים במיוחד.",
        "Before each line, press “Ready” and let go; the line appears a moment later and stays for up to 10 seconds. Only your first click or tap on the line counts, and it cannot be corrected. In a classroom session, the explanation and results appear after the instructor releases them.": "לפני כל קו לחצו על ״מוכנים״ ושחררו. הקו יופיע רגע אחר כך ויישאר עד 10 שניות. רק הלחיצה או הנגיעה הראשונה על הקו נספרת, ואי אפשר לתקן אותה. במפגש בכיתה, ההסבר והתוצאות יופיעו אחרי אישור המרצה.",
        // 1.1: the adjustable marker (the default marking)
        "Mark the middle of the line as precisely as you can. Tap or click there; a marker appears. You can drag the marker or tap again to move it. Then choose “Confirm”. Use the same hand and the same input method for all lines. What counts is your estimate; you do not need to be particularly fast.": "סמנו את אמצע הקו בדיוק רב ככל האפשר. געו או לחצו שם, ויופיע סמן. אפשר לגרור אותו או לגעת שוב כדי להזיז אותו. אחר כך בחרו ״אישור״. בכל הקווים השתמשו באותה יד ובאותו אופן סימון. מה שחשוב הוא האומדן שלכם. לא צריך להיות מהירים במיוחד.",
        "Before each line, press “Ready” and let go; the line appears a moment later and stays for up to 10 seconds until your first tap or click. After that you have up to 20 seconds to confirm. In a classroom session, the explanation and results appear after the instructor releases them.": "לפני כל קו לחצו על ״מוכנים״ ושחררו. הקו יופיע רגע אחר כך ויישאר עד הנגיעה או הלחיצה הראשונה שלכם, לכל היותר 10 שניות. אחר כך יש לכם עד 20 שניות לאשר. במפגש בכיתה, ההסבר והתוצאות יופיעו אחרי אישור המרצה.",
        "4 practice lines, then 24 lines": "4 קווי תרגול, ואז 24 קווים"
    }),
    runner: section({
        // the start screen
        "For this task you need a mouse, a touchpad, a pen or a touchscreen.": "למטלה הזאת דרושים עכבר, משטח מגע, עט או מסך מגע.",
        "Before each line, press “Ready” and let go; the line appears a moment later. Mark its middle with one click or tap. First 4 practice lines, then 24 lines.": "לפני כל קו לחצו על ״מוכנים״ ושחררו. הקו יופיע רגע אחר כך. סמנו את האמצע שלו בלחיצה אחת או בנגיעה אחת. בתחילה 4 קווי תרגול, ואז 24 קווים.",
        "Before each line, press “Ready” and let go; the line appears a moment later. Tap or click its middle. A marker appears; you can move it, then choose “Confirm”. First 4 practice lines, then 24 lines.": "לפני כל קו לחצו על ״מוכנים״ ושחררו. הקו יופיע רגע אחר כך. געו באמצע שלו או לחצו עליו. יופיע סמן. אפשר להזיז אותו, ואז בחרו ״אישור״. בתחילה 4 קווי תרגול, ואז 24 קווים.",
        "Start practice": "התחלת התרגול",
        "Skip task": "דילוג על המטלה",
        // the status line
        "Practice ": "תרגול ",
        " of 4": " מתוך 4",
        "Line ": "קו ",
        " of 24": " מתוך 24",
        "Marking recorded": "הסימון נקלט",
        "No marking recorded": "לא נקלט סימון",
        "Click or tap directly on the line": "לחצו או געו ישירות על הקו",
        "Scroll or zoom out until the whole grey field is visible, then press Ready again.": "גללו או הקטינו את התצוגה עד שכל השדה האפור נראה, ואז לחצו שוב על ״מוכנים״.",
        // the field and its button (also the preview on the instructions page)
        "Task field": "שדה המטלה",
        "Ready": "מוכנים",
        // 1.1: the row below the field (the first practice line, then "Confirm")
        "Tap the line, move the marker if needed, then confirm.": "געו בקו, הזיזו את הסמן אם צריך, ואז אשרו.",
        "Confirm": "אישור",
        // the screens
        "Now 24 lines follow. There is no feedback on accuracy.": "עכשיו יבואו 24 קווים. אין משוב על הסטייה מהאמצע.",
        "Start": "התחלה",
        "The task paused because the window size, the zoom or the orientation changed while a line was shown. This line is not counted. Keep the device still and continue when you are ready.": "המטלה נעצרה כי גודל החלון, הזום או כיוון המסך השתנו בזמן שהוצג קו. הקו הזה לא נספר. אל תזיזו את המכשיר, והמשיכו כשתהיו מוכנים.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "המטלה נעצרה כי השתנו גודל החלון, הזום או כיוון המסך. אל תזיזו את המכשיר, והמשיכו כשתהיו מוכנים.",
        "The task paused because the page was in the background while a line was shown. This line is not counted. Continue when you are ready.": "המטלה נעצרה כי הדף היה ברקע בזמן שהוצג קו. הקו הזה לא נספר. המשיכו כשתהיו מוכנים.",
        "The task paused because the page was in the background. Continue when you are ready.": "המטלה נעצרה כי הדף היה ברקע. המשיכו כשתהיו מוכנים.",
        "Continue": "המשך",
        "Done. Thank you.": "סיימתם. תודה."
    }),
    summary: section({
        "Line bisection: midpoint and lateral bias": "חציית קו: האמצע וההטיה לצד",
        "You skipped the task. Your participation is counted.": "דילגתם על המטלה. ההשתתפות שלכם נספרה.",
        "Your mean deviation from the true middle:": "הסטייה הממוצעת שלכם מהאמצע האמיתי:",
        "% of the line length": "% מאורך הקו",
        "(a leftward deviation in this round).": "(סטייה שמאלה בסבב הזה).",
        "(a rightward deviation in this round).": "(סטייה ימינה בסבב הזה).",
        "(no lateral deviation in this round).": "(אין סטייה לצד בסבב הזה).",
        "This describes this run only. It shows neither neglect of one side of space nor any other neuropsychological characteristic.": "זה מתאר רק את הפעם הזאת. זה לא מעיד על הזנחה של צד אחד במרחב ולא על שום מאפיין נוירופסיכולוגי אחר.",
        "No complete result for this run: for each combination of line length and position, at least 3 of 4 valid markings are needed, at least one of them after Ready on the left and one after Ready on the right.": "אין הפעם תוצאה מלאה: לכל צירוף של אורך קו ומיקום דרושים לפחות 3 סימונים תקינים מתוך 4, ומהם לפחות אחד אחרי ״מוכנים״ בצד שמאל ולפחות אחד אחרי ״מוכנים״ בצד ימין.",
        "Signed deviation": "סטייה עם סימן",
        "of the line length; minus = left": "מאורך הקו; מינוס = שמאל",
        "Absolute inaccuracy": "סטייה מוחלטת",
        "of the line length, without direction": "מאורך הקו, בלי כיוון",
        "120 px lines": "קווים של 120 px",
        "180 px lines": "קווים של 180 px",
        "240 px lines": "קווים של 240 px",
        "signed deviation": "סטייה עם סימן",
        "Valid markings:": "סימונים תקינים:",
        "of 24; no marking within 10 s:": "מתוך 24; ללא סימון בתוך 10 שנ׳:",
        "; technically interrupted:": "; הופסקו מסיבה טכנית:",
        "The percentages refer to the length of each line on your screen; screen pixels are not centimetres.": "האחוזים מתייחסים לאורך של כל קו במסך שלכם. פיקסלים במסך הם לא סנטימטרים."
    })
} satisfies TaskRuntimeCopyEntry
