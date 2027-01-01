import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, the sentence for
// too little room) verbatim in its du-form; the other screens, the
// resolution, the result view and the panel are drafted (for review)
export default {
    instructions: section({
        "Cross Out the Circles": "מחיקת עיגולים",
        // the specification's instruction, verbatim
        "Find all circles that are open at the top and tap or click them. Circles you have marked stay crossed out. Search as completely as you can. When you are done, choose “Done”. The field ends after one minute at the latest.": "מצאו את כל העיגולים הפתוחים למעלה ולחצו עליהם. עיגול שסימנתם נשאר מחוק בקו. נסו למצוא את כולם. כשתסיימו, לחצו על ״סיום״. השדה נסגר אחרי דקה לכל היותר.",
        "Every new tap or click marks one circle; tapping it again does not remove the mark. In the two search fields there is no feedback. In a classroom session, the explanation and results appear after the instructor releases them.": "כל לחיצה חדשה מסמנת עיגול אחד. לחיצה נוספת על אותו עיגול לא מבטלת את הסימון. בשני שדות החיפוש אין משוב. במפגש בכיתה, ההסבר והתוצאות יופיעו אחרי אישור המרצה.",
        "1 practice field (up to 30 s), then 2 search fields (up to 60 s each)": "תרגול: שדה אחד (עד 30 שנ׳). אחר כך חיפוש: 2 שדות (עד 60 שנ׳ כל אחד)",
        // v0.20.9: the closed set (the specification's instruction with its own target) and the wide field
        "Find all closed circles (circles without a gap) and tap or click them. Circles you have marked stay crossed out. Search as completely as you can. When you are done, choose “Done”. The field ends after one minute at the latest.": "מצאו את כל העיגולים הסגורים (עיגולים בלי פתח) ולחצו עליהם. עיגול שסימנתם נשאר מחוק בקו. נסו למצוא את כולם. כשתסיימו, לחצו על ״סיום״. השדה נסגר אחרי דקה לכל היותר.",
        "The search fields are wide. If you use a phone, turn it to landscape.": "שדות החיפוש רחבים. בטלפון, החזיקו את המכשיר לרוחב."
    }),
    runner: section({
        // the preview on the instructions page
        "Target: open at the top": "מטרה: פתוח למעלה",
        "Target: closed": "מטרה: סגור",
        "Not a target": "לא מטרה",
        // the start screen
        "For this task you need a mouse, a touchpad, a pen or a touchscreen.": "למטלה הזאת צריך עכבר, משטח מגע, עט או מסך מגע.",
        "First a practice field with 12 circles (up to 30 s), then two search fields with 60 circles each (up to 60 s each). Every circle you tap or click stays crossed out.": "קודם שדה תרגול עם 12 עיגולים (עד 30 שנ׳), ואחריו שני שדות חיפוש עם 60 עיגולים בכל אחד (עד 60 שנ׳ לכל שדה). כל עיגול שתלחצו עליו יישאר מחוק בקו.",
        // the specification's sentence for too little room, verbatim
        "The whole search field must be visible. Enlarge the window or turn your device.": "כל שדה החיפוש צריך להיראות על המסך. הגדילו את החלון או סובבו את המכשיר.",
        // v0.20.9: the closed set's target on the start screen; the wide field in a window higher than wide
        "The targets are the closed circles, the circles without a gap.": "המטרות הן העיגולים הסגורים, כלומר העיגולים בלי פתח.",
        "The wide search field needs more width. Widen the window or turn your device to landscape.": "לשדה החיפוש הרחב דרוש יותר רוחב. הרחיבו את החלון או החזיקו את המכשיר לרוחב.",
        "Start practice": "התחלת התרגול",
        "Skip task": "דילוג על המטלה",
        // the field
        "Practice": "תרגול",
        "Field ": "שדה ",
        " of 2": " מתוך 2",
        "Done": "סיום",
        "Search field": "שדה חיפוש",
        "The time for this field is up.": "הזמן לשדה הזה נגמר.",
        // the practice resolution
        "Resolution of the practice field": "הפתרון של שדה התרגול",
        " of 4 targets found": " מתוך 4 המטרות נמצאו",
        "target found": "מטרה שנמצאה",
        "target left out": "מטרה שלא סומנה",
        "circle marked without a target": "עיגול שסומן ולא היה מטרה",
        "Continue": "המשך",
        // the screens
        "Now two search fields follow, without feedback. Choose “Done” when you are finished; after 60 seconds a field ends by itself.": "עכשיו יבואו שני שדות חיפוש, בלי משוב. כשתסיימו, לחצו על ״סיום״. אחרי 60 שניות השדה נסגר מעצמו.",
        "Start": "התחלה",
        "Short break – about 5 seconds are recommended. Continue when you are ready.": "הפסקה קצרה. מומלץ לחכות כ־5 שניות. המשיכו כשתהיו מוכנים.",
        "Recommended pause: ": "הפסקה מומלצת: ",
        "The practice field was interrupted for technical reasons (the page was in the background, or the window, the zoom or the orientation changed). The task goes on without the resolution.": "שדה התרגול נעצר מסיבה טכנית (הדף היה ברקע, או שהשתנו החלון, הזום או כיוון המסך). המטלה ממשיכה בלי הצגת הפתרון.",
        "This field was interrupted for technical reasons (the page was in the background, or the window, the zoom or the orientation changed). It is not replaced.": "השדה הזה נעצר מסיבה טכנית (הדף היה ברקע, או שהשתנו החלון, הזום או כיוון המסך). לא יבוא שדה אחר במקומו.",
        "Done. Thank you.": "סיימתם. תודה."
    }),
    summary: section({
        // the colon that code puts after a number or a name ("Row 3, column 4: marked") is a text of
        // its own, so a language can write it with a space before it (French)
        ": ": ": ",
        "Cancellation task: visualizing search paths": "מטלת מחיקה: מסלולי החיפוש",
        "You skipped the task. Your participation is counted.": "דילגתם על המטלה. ההשתתפות שלכם נספרה.",
        "This run follows an earlier start on this device. It is counted apart and is not part of the class results.": "המטלה כבר הופעלה קודם במכשיר הזה. הפעם היא נספרת בנפרד ולא נכללת בתוצאות הכיתה.",
        "Your hit share over both fields:": "שיעור הפגיעות שלכם בשני השדות:",
        "% of the targets (both fields with equal weight).": "% מהמטרות (משקל שווה לשני השדות).",
        "Only one field ended regularly. Its hit share:": "רק שדה אחד הסתיים באופן תקין. שיעור הפגיעות בו:",
        "% of the 20 targets of that field. A summary over both fields needs two regularly ended fields.": "% מתוך 20 המטרות בשדה הזה. לסיכום של שני השדות צריך ששניהם יסתיימו באופן תקין.",
        "No field ended regularly, so there is no result for this run.": "אף שדה לא הסתיים באופן תקין, ולכן אין הפעם תוצאה.",
        "You left out no target in either field. That is common in this task (a ceiling effect); what stays informative is the order of your selections.": "סימנתם את כל המטרות בשני השדות. זה קורה הרבה במטלה הזאת (אפקט תקרה). מה שעדיין מלמד משהו הוא הסדר שבו לחצתם על העיגולים.",
        // v0.20.9: the closed set's false marks by gap
        "Circles you marked without a target:": "עיגולים שסימנתם ושלא היו מטרה:",
        "open on the left,": "פתוחים משמאל,",
        "open on the right.": "פתוחים מימין.",
        "The selection path shows the order of your selections, not your eye movements. These self-made fields are not a clinical test.": "מסלול הבחירות מראה באיזה סדר לחצתם על העיגולים, לא את תנועות העיניים שלכם. השדות נוצרו במיוחד למטלה הזאת, והם לא מבחן קליני.",
        "Show larger": "הגדלה",
        "Show smaller": "הקטנה",
        // the legend of the path
        "first selection of a target": "לחיצה ראשונה על מטרה",
        "circle marked without a target": "עיגול שסומן ולא היה מטרה",
        "revisit": "לחיצה חוזרת",
        "target left out": "מטרה שלא סומנה",
        // one field
        "Field ": "שדה ",
        "This field was not reached.": "לא הגעתם לשדה הזה.",
        "This field was interrupted for technical reasons and is not evaluated.": "השדה הזה נעצר מסיבה טכנית ולא נכלל בניתוח.",
        "Targets found": "מטרות שנמצאו",
        "of 20": "מתוך 20",
        "Targets left out": "מטרות שלא סומנו",
        "left ": "משמאל ",
        " · right ": " · מימין ",
        "Side measure": "מדד הצד",
        "left out on the left − on the right": "לא סומנו משמאל − לא סומנו מימין",
        "Marked without a target": "סימונים שגויים",
        "of 40": "מתוך 40",
        "Revisits": "לחיצות חוזרות",
        "immediately ": "מייד ",
        " · later ": " · מאוחר יותר ",
        "Presses beside the circles": "לחיצות מחוץ לעיגולים",
        "Time": "זמן",
        "ended with “Done”": "הסתיים בלחיצה על ״סיום״",
        "ended after 60 s (no time to completion)": "נסגר אחרי 60 שנ׳ (אין זמן סיום)",
        "First search side": "הצד שבו התחיל החיפוש",
        "left": "שמאל",
        "right": "ימין",
        "not determinable": "אי אפשר לקבוע",
        // the playback of the path
        "Step back": "שלב אחורה",
        "Step forward": "שלב קדימה",
        "Play": "הפעלה",
        "Pause": "השהיה",
        "Show all": "הצגת הכול",
        "Step ": "שלב ",
        " of ": " מתוך ",
        "Further presses not in the record:": "לחיצות נוספות שלא תועדו:",
        "All steps as a list": "כל השלבים ברשימה",
        "Row ": "שורה ",
        ", column ": ", עמודה ",
        "target, first selection": "מטרה, לחיצה ראשונה",
        "no target, marked": "לא מטרה, סומן",
        "revisit (immediately)": "לחיצה חוזרת (מייד)",
        "revisit (later)": "לחיצה חוזרת (מאוחר יותר)",
        "beside the circles": "מחוץ לעיגולים",
        // the panel "Cell map and search paths" (after the reveal)
        "No complete search fields yet.": "עדיין אין שדות חיפוש שהושלמו.",
        "Cell map": "מפת התאים",
        // the cell map's table for screen readers ("Row " stands above)
        "Column ": "עמודה ",
        "no target": "אין מטרה",
        "For this summary, two regularly ended fields per person are needed.": "לסיכום הזה דרושים לכל אדם שני שדות שהסתיימו באופן תקין.",
        "Share of the targets found at each grid position (%), over both fields of the persons with two regularly ended fields; n = the targets that stood there. Empty positions held no target.": "שיעור המטרות שנמצאו בכל אחד מהמקומות בשדה (%), בשני השדות של המשתתפים שסיימו את שניהם באופן תקין; n = מספר המטרות שהיו באותו מקום. במקומות הריקים לא הייתה מטרה.",
        "Search paths (anonymous)": "מסלולי חיפוש (אנונימיים)",
        "Single search paths are offered from 3 persons with a regularly ended field.": "אפשר לבחור מסלול חיפוש של אדם אחד רק כשיש לפחות 3 משתתפים עם שדה שהסתיים באופן תקין.",
        // the choice of a path: the letters in a list, "Choose" first
        "Search path": "מסלול חיפוש",
        "Choose": "בחירה",
        "Choose a search path to show it. Nothing is shown before.": "בחרו מסלול חיפוש כדי להציג אותו. לפני הבחירה לא מוצג כלום.",
        "This field did not end regularly.": "השדה הזה לא הסתיים באופן תקין.",
        "The selection path shows the order of the selections, not eye movements.": "מסלול הבחירות מראה את סדר הלחיצות, לא את תנועות העיניים.",
        // more than 60 persons (or very long logs): the paths beyond the cap
        "Not offered (the list is capped): ": "לא מוצגים (אורך הרשימה מוגבל): "
    })
} satisfies TaskRuntimeCopyEntry
