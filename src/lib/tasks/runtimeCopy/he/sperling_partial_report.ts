import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, instruction, the sentence
// before the main part, the closing line, the instability sentence,
// "Weiß ich nicht", "Zeile bestätigen", "Aufgabe überspringen") in its
// du-form; the room sentence comes from the page's shared notice
// (pages.task.space). The letters of the field and of the pad are never
// translated (they are no keys here).
export default {
    instructions: section({
        "Letters at a Glance": "אותיות בהרף עין",
        // v0.20.9: the letters per row and the time to answer follow the settings
        "Look at the middle. In a moment a field with three rows will appear very briefly. Remember as much as you can from the whole field. Only afterwards does an arrow show which row you should report. Enter its": "הסתכלו על מרכז המסך. עוד רגע יופיע שם, לזמן קצר מאוד, שדה של שלוש שורות. נסו לזכור כמה שיותר מכל השדה. רק אחר כך יופיע חץ שמראה על איזו שורה לדווח. הקלידו את",
        "four letters": "ארבע האותיות שלה",
        "three letters": "שלוש האותיות שלה",
        "from left to right. If you do not know one, choose “Don’t know”. Confirm your row; you have up to": "משמאל לימין. אם אתם לא יודעים אחת מהן, בחרו ״לא ידוע לי״. אשרו את השורה. יש לכם עד",
        "seconds for this.": "שניות.",
        "Tap or click the letters on the letter pad, or type them on the keyboard: ? stands for “Don’t know”, Backspace deletes, Enter confirms. Tap a position to correct it.": "לחצו על האותיות בלוח האותיות, או הקלידו אותן במקלדת: ? פירושו ״לא ידוע לי״, Backspace מוחק, Enter מאשר. כדי לתקן, לחצו על המקום הרצוי.",
        "First, three examples in which the field stays visible, then 6 practice trials. In a classroom session, the explanation and results appear after the instructor releases them.": "קודם שלוש דוגמאות שבהן השדה נשאר על המסך, ואז 6 צעדי תרגול. במפגש בכיתה, ההסבר והתוצאות יופיעו אחרי אישור המרצה.",
        "3 examples, 6 practice trials, then 36 trials in 3 blocks": "3 דוגמאות, 6 צעדי תרגול, ואחריהם 36 צעדים ב־3 בלוקים"
    }),
    runner: section({
        // the start screen
        "Lay your device down so that it stays still, and keep the brightness and the display settings unchanged during the task.": "הניחו את המכשיר כך שלא יזוז. אל תשנו את הבהירות ואת הגדרות התצוגה במהלך המטלה.",
        "First, three examples in which the field stays visible, then 6 practice trials and 36 trials in 3 blocks.": "קודם שלוש דוגמאות שבהן השדה נשאר על המסך, ואז 6 צעדי תרגול ו־36 צעדים ב־3 בלוקים.",
        "Start the examples": "התחלת הדוגמאות",
        "Skip task": "דילוג על המטלה",
        // the status line
        "Get ready …": "התכוננו…",
        "Example ": "דוגמה ",
        " of 3": " מתוך 3",
        "Practice ": "תרגול ",
        " of 6": " מתוך 6",
        "Block ": "בלוק ",
        "Trial ": "צעד ",
        " of 36": " מתוך 36",
        // the examples
        "The arrow points to the top row. Enter its four letters from left to right, then confirm.": "החץ מצביע על השורה העליונה. הקלידו את ארבע האותיות שלה משמאל לימין, ואז אשרו.",
        "The arrow points to the middle row. Enter its four letters from left to right, then confirm.": "החץ מצביע על השורה האמצעית. הקלידו את ארבע האותיות שלה משמאל לימין, ואז אשרו.",
        "The arrow points to the bottom row. Enter its four letters from left to right, then confirm.": "החץ מצביע על השורה התחתונה. הקלידו את ארבע האותיות שלה משמאל לימין, ואז אשרו.",
        // v0.20.9: rows of three letters
        "The arrow points to the top row. Enter its three letters from left to right, then confirm.": "החץ מצביע על השורה העליונה. הקלידו את שלוש האותיות שלה משמאל לימין, ואז אשרו.",
        "The arrow points to the middle row. Enter its three letters from left to right, then confirm.": "החץ מצביע על השורה האמצעית. הקלידו את שלוש האותיות שלה משמאל לימין, ואז אשרו.",
        "The arrow points to the bottom row. Enter its three letters from left to right, then confirm.": "החץ מצביע על השורה התחתונה. הקלידו את שלוש האותיות שלה משמאל לימין, ואז אשרו.",
        " of 3 letters in the right position.": " מתוך 3 אותיות במקום הנכון.",
        "In the examples the field stays visible and there is no time limit. Later the field appears only very briefly, and the arrow follows afterwards.": "בדוגמאות השדה נשאר על המסך ואין הגבלת זמן. בהמשך השדה מופיע רק לזמן קצר מאוד, והחץ מופיע אחריו.",
        " of 4 letters in the right position.": " מתוך 4 אותיות במקום הנכון.",
        "Next": "הבא",
        // the queried row (the heading of the answer) and the answer positions
        "Top row": "השורה העליונה",
        "Middle row": "השורה האמצעית",
        "Bottom row": "השורה התחתונה",
        "Answer positions": "המקומות לתשובה",
        "Position ": "מקום ",
        "empty": "ריק",
        "right position": "במקום הנכון",
        "not right": "לא נכון",
        // the letter pad
        "Letter pad": "לוח האותיות",
        "Don’t know": "לא ידוע לי",
        "Confirm row": "אישור השורה",
        // the practice feedback
        "Correct row": "השורה הנכונה",
        "Your answer": "התשובה שלכם",
        // the screens
        "Now 6 practice trials follow with the real timing: the field appears only very briefly, then the arrow. After each trial you see the correct row and your answer for a moment.": "עכשיו 6 צעדי תרגול בקצב האמיתי: השדה מופיע רק לזמן קצר מאוד, ואחריו החץ. אחרי כל צעד יוצגו לרגע השורה הנכונה והתשובה שלכם.",
        "Start practice": "התחלת התרגול",
        "Now 36 trials follow. After each trial you enter only the marked row. During this round we do not show the correct answers.": "עכשיו 36 צעדים. בכל צעד הקלידו רק את השורה המסומנת. בחלק הזה התשובות הנכונות לא מוצגות.",
        "Start": "התחלה",
        "Short break. Continue when you are ready.": "הפסקה קצרה. המשיכו כשתהיו מוכנים.",
        "Continue": "המשך",
        // the display check below 50 frames per second, and the instability sentence
        "The brief display could not be shown reliably just now. Close other active windows or try the task on another device.": "ההצגה הקצרה של האותיות לא פעלה כרגע באופן אמין. סגרו חלונות פעילים אחרים, או נסו את המטלה במכשיר אחר.",
        "Turn off power-saving mode.": "כבו את מצב החיסכון בסוללה.",
        "Try again": "ניסיון חוזר",
        "Skip today": "דילוג הפעם",
        // the platform's pause texts
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "המטלה נעצרה כי השתנו גודל החלון, הזום או כיוון המסך. אל תזיזו את המכשיר, והמשיכו כשתהיו מוכנים.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "המטלה נעצרה כי הדף היה ברקע. הצעד הזה לא נספר. המשיכו כשתהיו מוכנים.",
        "The task paused because the page was in the background. Continue when you are ready.": "המטלה נעצרה כי הדף היה ברקע. המשיכו כשתהיו מוכנים.",
        "To continue, set the zoom back to how it was when this block began.": "כדי להמשיך, החזירו את הזום למצב שבו היה בתחילת הבלוק.",
        // the specification's closing line
        "Done. The results can now be looked at together.": "סיימתם. עכשיו אפשר להסתכל על התוצאות יחד."
    }),
    summary: section({
        "Sperling partial report: cue delay": "דיווח חלקי של ספרלינג: השהיית הרמז",
        "You skipped the task.": "דילגתם על המטלה.",
        "Your participation is counted.": "ההשתתפות שלכם נספרה.",
        "Letters in the right position: with the immediate cue": "אותיות במקום הנכון: עם רמז מיידי",
        ", with the cue after 1 second": ", עם רמז אחרי שנייה אחת",
        ". Your difference:": ". ההפרש שלכם:",
        "points. The values describe this run only.": "נקודות אחוז. הערכים מתארים רק את הפעם הזו.",
        "The display showed fewer than 50 frames per second, so the brief field could not be shown reliably and the task ended early.": "המסך התרענן פחות מ־50 פעמים בשנייה. לכן לא היה אפשר להציג את השדה לזמן קצר באופן אמין, והמטלה הסתיימה לפני הזמן.",
        "For a comparison, at least 12 technically valid trials with each cue time are needed, at least 3 of them for each row.": "להשוואה נדרשים לפחות 12 צעדים תקינים מבחינה טכנית בכל אחד מזמני הרמז, ומהם לפחות 3 לכל שורה.",
        "The task was ended early.": "המטלה הסתיימה לפני הזמן.",
        "Advantage of the immediate cue": "היתרון של הרמז המיידי",
        "points": "נקודות אחוז",
        "immediately minus after 1 second": "רמז מיידי פחות רמז אחרי שנייה אחת",
        "Cue immediately": "רמז מיידי",
        "Cue after 1 second": "רמז אחרי שנייה אחת",
        "letters in the right position; valid trials": "אותיות במקום הנכון; צעדים תקינים:",
        // the denominators: the main trials the run showed (fewer after an early end)
        " of ": " מתוך ",
        "of": "מתוך",
        "Technical failures": "תקלות טכניות",
        "Letters in the right position per row (valid trials in brackets)": "אותיות במקום הנכון לפי שורה (בסוגריים: צעדים תקינים)",
        "Row": "שורה",
        "Top row": "השורה העליונה",
        "Middle row": "השורה האמצעית",
        "Bottom row": "השורה התחתונה",
        "Of your valid trials – deadline passed:": "מתוך הצעדים התקינים שלכם – הזמן נגמר:",
        "; all positions empty:": "; כל המקומות ריקים:",
        // v0.20.9: the settings of the run, when they differ from the standard
        "Settings of this run: letters shown for": "ההגדרות הפעם: האותיות הוצגו במשך",
        "ms;": "ms;",
        "letters per row;": "אותיות בכל שורה;",
        "seconds to answer.": "שניות לתשובה.",
        "; empty positions:": "; מקומות ריקים:",
        "%; “Don’t know”:": "%; ״לא ידוע לי״:",
        "A letter counts only at its original position.": "אות נחשבת רק אם היא במקום המקורי שלה."
    })
} satisfies TaskRuntimeCopyEntry
