import { section, type TaskRuntimeCopyEntry } from "../types"

// The German sentences of the specification (instruction, try-out,
// the screen before the main part, the start screen, the omission
// message, the feedback line) in its du-form; no number or colour name
// is shown during the task. The wheel's aria-valuetext is set by the
// runner in the page's language (not a localized attribute).
export default {
    instructions: section({
        "Colours in Memory": "צבעים בזיכרון",
        "Remember the colours and their positions. After a short pause, one position is highlighted. On the colour wheel, choose the colour that was there as precisely as you can, and confirm your choice. Accuracy matters more than speed. You have up to 8 seconds for this.": "זכרו את הצבעים ואת המקומות שלהם. אחרי הפסקה קצרה יודגש אחד המקומות. בחרו בגלגל הצבעים, בדיוק ככל האפשר, את הצבע שהיה שם, ואשרו את הבחירה. הדיוק חשוב יותר מהמהירות. יש לכם עד 8 שניות.",
        "First you try out the colour wheel, then you practise 6 times. In a classroom session, the explanation and results appear after the instructor releases them.": "קודם תתנסו בגלגל הצבעים, ואז תתרגלו 6 צעדים. במפגש בכיתה, ההסבר והתוצאות יופיעו אחרי אישור המרצה.",
        "1 try-out, 6 practice trials, then 48 trials in 2 blocks": "התנסות (1), תרגול (6 צעדים), ואחריהם 48 צעדים ב־2 בלוקים"
    }),
    runner: section({
        "For this task you need to be able to tell colours apart. You can skip the task.": "המטלה דורשת יכולת להבחין בין צבעים. אפשר לדלג עליה.",
        "Start": "התחלה",
        "Skip task": "דילוג על המטלה",
        "Try out the colour wheel. Here the target colour stays visible. Click or tap the matching hue, then choose “Confirm colour”.": "התנסו בגלגל הצבעים. כאן צבע המטרה נשאר על המסך. געו בגוון המתאים או לחצו עליו, ואז בחרו ״אישור הצבע״.",
        "You can also drag along the ring. With the keyboard, the arrow keys move the choice from the top of the wheel in small steps, with Shift in larger steps; Enter or the space bar confirms.": "אפשר גם לגרור לאורך הטבעת. במקלדת, הבחירה מתחילה בראש הגלגל, ומקשי החצים מזיזים אותה בקפיצות קטנות, ויחד עם המקש Shift בקפיצות גדולות יותר. המקש Enter או מקש הרווח מאשרים.",
        "Get ready …": "התכוננו…",
        "Try-out": "התנסות",
        "Practice": "תרגול",
        "Block ": "בלוק ",
        " of 2": " מתוך 2",
        "Colour wheel": "גלגל הצבעים",
        "Arrow keys choose a colour, Enter or the space bar confirms.": "מקשי החצים בוחרים צבע, המקש Enter או מקש הרווח מאשרים.",
        "Confirm colour": "אישור הצבע",
        "Target": "צבע המטרה",
        "Your colour": "הצבע שלכם",
        "Deviation: ": "סטייה: ",
        "° on the colour wheel": "° בגלגל הצבעים",
        "No confirmed colour recorded": "לא נקלט צבע מאושר",
        "Choose a colour on the wheel and confirm it within 8 seconds.": "בחרו צבע בגלגל ואשרו אותו בתוך 8 שניות.",
        "Now 6 practice trials follow, with the timing of the task. After each one you see the target colour, your colour and the deviation.": "עכשיו 6 צעדי תרגול בקצב של המטלה. אחרי כל צעד תראו את צבע המטרה, את הצבע שלכם ואת הסטייה.",
        "Start practice": "התחלת התרגול",
        "Now 48 trials follow. You will get a summary only at the end.": "עכשיו 48 צעדים. סיכום יופיע רק בסוף.",
        "Short break. Continue when you are ready.": "הפסקה קצרה. המשיכו כשתהיו מוכנים.",
        "Continue": "המשך",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "המטלה נעצרה כי גודל החלון, הזום או כיוון המסך השתנו באמצע צעד. הצעד הזה לא נספר. אל תזיזו את המכשיר, והמשיכו כשתהיו מוכנים.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "המטלה נעצרה כי הדף היה ברקע. הצעד הזה לא נספר. המשיכו כשתהיו מוכנים.",
        // the pauses that void no trial (between trials, after an answer, during the frame measurement)
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "המטלה נעצרה כי השתנו גודל החלון, הזום או כיוון המסך. אל תזיזו את המכשיר, והמשיכו כשתהיו מוכנים.",
        "The task paused because the page was in the background. Continue when you are ready.": "המטלה נעצרה כי הדף היה ברקע. המשיכו כשתהיו מוכנים.",
        "Done. Thank you.": "סיימתם. תודה."
    }),
    summary: section({
        "Continuous colour report: two or six colours": "דיווח צבע רציף: שני צבעים או שישה",
        "Continuous colour report: two or four colours": "דיווח צבע רציף: שני צבעים או ארבעה",
        "You skipped the task. Your participation is counted.": "דילגתם על המטלה. ההשתתפות שלכם נספרה.",
        "Your additional deviation with 6 colours is": "הסטייה הנוספת שלכם עם 6 צבעים היא",
        "Your additional deviation with 4 colours is": "הסטייה הנוספת שלכם עם 4 צבעים היא",
        ": the mean deviation on the colour wheel with six colours minus that with two.": ": הסטייה הממוצעת בגלגל הצבעים עם שישה צבעים פחות הסטייה הממוצעת עם שני צבעים.",
        ": the mean deviation on the colour wheel with four colours minus that with two.": ": הסטייה הממוצעת בגלגל הצבעים עם ארבעה צבעים פחות הסטייה הממוצעת עם שני צבעים.",
        "This describes this run; a short run does not show a fixed number of memory slots.": "הערך מתאר את הפעם הזו. מטלה קצרה לא מראה מספר קבוע של מקומות בזיכרון.",
        "For a comparison, at least 16 confirmed, technically valid answers with two colours and 16 with six colours are needed.": "להשוואה נדרשות לפחות 16 תשובות מאושרות ותקינות מבחינה טכנית עם שני צבעים, ו־16 עם שישה צבעים.",
        "For a comparison, at least 16 confirmed, technically valid answers with two colours and 16 with four colours are needed.": "להשוואה נדרשות לפחות 16 תשובות מאושרות ותקינות מבחינה טכנית עם שני צבעים, ו־16 עם ארבעה צבעים.",
        "Additional deviation with 6 colours": "סטייה נוספת עם 6 צבעים",
        "Additional deviation with 4 colours": "סטייה נוספת עם 4 צבעים",
        // the tile's sub-line (a variable in the SummaryView)
        "task skipped": "דילוג על המטלה",
        "fewer than 16 valid answers with 2 or 6 colours": "פחות מ־16 תשובות תקינות עם 2 צבעים או עם 6",
        "fewer than 16 valid answers with 2 or 4 colours": "פחות מ־16 תשובות תקינות עם 2 צבעים או עם 4",
        "6 minus 2 colours": "6 צבעים פחות 2 צבעים",
        "4 minus 2 colours": "4 צבעים פחות 2 צבעים",
        "2 colours": "2 צבעים",
        "6 colours": "6 צבעים",
        "4 colours": "4 צבעים",
        "mean deviation; valid": "סטייה ממוצעת; תשובות תקינות:",
        "of 24": "מתוך 24",
        "Your answers by the size of the deviation (share of your valid answers)": "התשובות שלכם לפי גודל הסטייה (שיעור מהתשובות התקינות שלכם)",
        "Deviation": "סטייה",
        "Omissions:": "השמטות:",
        "(2 colours),": "(2 צבעים),",
        "(6 colours); technically invalid:": "(6 צבעים); נפסלו מסיבות טכניות:",
        "(4 colours); technically invalid:": "(4 צבעים); נפסלו מסיבות טכניות:",
        "(6 colours).": "(6 צבעים).",
        "(4 colours).": "(4 צבעים).",
        "Degrees refer to the colour wheel, not to visual angle.": "המעלות מתייחסות לגלגל הצבעים, לא לזווית הראייה."
    })
} satisfies TaskRuntimeCopyEntry
