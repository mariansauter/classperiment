import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Posner Cueing Task": "מטלת הרמז של פוזנר",
        "Keep your eyes on the center cross ": "הסתכלו כל הזמן על הצלב שבמרכז ",
        "Two boxes will appear on the screen. Before the target appears, you will see a brief flash (a cue).": "על המסך יופיעו שתי מסגרות. לפני שהמטרה מופיעה תראו הבזק קצר (רמז).",
        "Sometimes the left or right box will flash.": "לפעמים מהבהבת לרגע המסגרת השמאלית או הימנית.",
        "Sometimes both boxes will flash at the same time.": "לפעמים שתי המסגרות מהבהבות לרגע יחד.",
        "Shortly after, a triangle (the target) appears in one of the boxes, pointing up or down. Press the key for its direction; the box it appears in does not matter.": "זמן קצר אחר כך מופיע באחת המסגרות משולש (המטרה) שפונה למעלה או למטה. לחצו על המקש של הכיוון שלו; לא משנה באיזו מסגרת הוא מופיע.",
        "Shortly after, a triangle (the target) appears in one of the boxes, pointing up or down. Tap the button for its direction; the box it appears in does not matter.": "זמן קצר אחר כך מופיע באחת המסגרות משולש (המטרה) שפונה למעלה או למטה. לחצו על הכפתור של הכיוון שלו; לא משנה באיזו מסגרת הוא מופיע.",
        "▲ Up": "▲ למעלה",
        "▼ Down": "▼ למטה",
        // 1.2 (v0.29.0): the central arrow's instructions; the rule names 3 out of 4 at 75 %,
        // "half" at 50 %, else the percentage
        "Keep your eyes on the center of the screen the whole time, also while the arrow is shown.": "הסתכלו כל הזמן על מרכז המסך, גם כשהחץ מוצג.",
        "Two boxes will appear on the screen. Before the target appears, the cross in the center turns into an arrow that points to the left or the right box.": "על המסך יופיעו שתי מסגרות. לפני שהמטרה מופיעה, הצלב שבמרכז הופך לחץ שמצביע על המסגרת השמאלית או הימנית.",
        "In 3 out of 4 trials, the arrow points to the box in which the triangle appears.": "ב־3 מתוך 4 צעדים החץ מצביע על המסגרת שבה יופיע המשולש.",
        "The arrow points to the box with the triangle in only half of the trials, so it does not help you predict the box.": "רק במחצית הצעדים החץ מצביע על המסגרת עם המשולש, ולכן הוא לא עוזר לנחש איפה יופיע המשולש.",
        // fragments around the percentage ("In about " 85 " % of the trials, ..."), read as one sentence
        "In about ": "בערך ",
        " % of the trials, the arrow points to the box in which the triangle appears.": "% מהחצים מצביעים על המסגרת שבה יופיע המשולש."
    }),
    summary: section({
        "Invalid - Valid": "לא תקף − תקף",
        "Valid RT": "זמן תגובה: תקף",
        "Invalid RT": "זמן תגובה: לא תקף",
        "Neutral RT": "זמן תגובה: ניטרלי"
    })
} satisfies TaskRuntimeCopyEntry
