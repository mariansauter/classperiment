import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    // the runner, the result and the panel take their texts from the
    // material in the device's language (mouselabSearchMaterials.ts);
    // these are the instructions and the preview, verbatim from the
    // specification (lower-case du).
    // tests/mouselabSearch.test.ts checks that no German table changes a
    // text of the German material
    instructions: section({
        "Choosing a room": "בחירת חדר",
        "Imagine you are looking for a room in a shared flat. You are about to make four decisions between rooms. Each room has four details: rent per month in € (bills included), travel time to the university in minutes, room size in m² and light from 1 (dark) to 5 (very bright). The details are covered. Tap or click a field to uncover it; it stays open until you open another field. Look at as many or as few details as you like, then choose the room you would take. There is no right or wrong choice and no time limit. The rooms and amounts are made up.": "דמיינו שאתם מחפשים חדר בדירת שותפים. במטלה יש ארבע החלטות, ובכל אחת בוחרים בין כמה חדרים. על כל חדר יש ארבעה פרטים: שכר דירה לחודש באירו (כולל חשבונות), זמן הנסיעה לאוניברסיטה בדקות, גודל החדר במ״ר ואור מ־1 (חשוך) עד 5 (מואר מאוד). הפרטים מכוסים. לחצו על משבצת כדי לגלות את הפרט. היא נשארת פתוחה עד שתפתחו משבצת אחרת. גלו כמה פרטים שתרצו, הרבה או מעט, ואחר כך בחרו את החדר שהייתם לוקחים. אין בחירה נכונה או לא נכונה, ואין מגבלת זמן. החדרים והסכומים בדויים.",
        "Tap or click a grey field to see the detail; tapping it again closes it. Then choose the room's letter below and tap Save choice. With a keyboard: Tab takes you into the grid, the arrow keys move between fields, Enter or Space opens one.": "לחצו על משבצת אפורה כדי לראות את הפרט. לחיצה נוספת סוגרת אותה. אחר כך בחרו למטה את האות של החדר ולחצו על ״שמירת הבחירה״. במקלדת: המקש Tab מעביר לטבלה, במקשי החצים עוברים בין המשבצות, והמקש Enter או מקש הרווח פותח משבצת.",
        "How to respond": "איך עונים",
        "One practice round, then four decisions": "סבב תרגול אחד, ואחר כך ארבע החלטות"
    }),
    // the preview on the instructions page (the café board, Café A · Price open)
    runner: section({
        // the interface texts the material module holds (mouselabSearchMaterials.ts): German from here since v0.23; the details, values, places and questions stay material
        "First you practise with two cafés.": "קודם תתרגלו עם שני בתי קפה.",
        "Start practice": "התחלת התרגול",
        "Skip task": "דילוג על המטלה",
        "Practice": "תרגול",
        "Tap or click a grey field to see the detail.": "לחצו על משבצת אפורה כדי לראות את הפרט.",
        "In practice: first open a field, then choose and save.": "בתרגול: קודם פתחו משבצת, אחר כך בחרו ושמרו.",
        "Save choice": "שמירת הבחירה",
        "The practice is over. Next come four decisions between rooms in a shared flat. The fields work as in the practice.": "התרגול הסתיים. עכשיו ארבע החלטות בין חדרים בדירת שותפים. המשבצות פועלות כמו בתרגול.",
        "Start the decisions": "מעבר להחלטות",
        "Decision 1 of 4": "החלטה 1 מתוך 4",
        "Decision 2 of 4": "החלטה 2 מתוך 4",
        "Decision 3 of 4": "החלטה 3 מתוך 4",
        "Decision 4 of 4": "החלטה 4 מתוך 4",
        "Grid with 2 rooms and four details. Arrow keys move between the fields, Enter or Space opens one.": "טבלה עם 2 חדרים וארבעה פרטים. במקשי החצים עוברים בין המשבצות, והמקש Enter או מקש הרווח פותח משבצת.",
        "Grid with 5 rooms and four details. Arrow keys move between the fields, Enter or Space opens one.": "טבלה עם 5 חדרים וארבעה פרטים. במקשי החצים עוברים בין המשבצות, והמקש Enter או מקש הרווח פותח משבצת.",
        "Grid with two cafés and two details. Arrow keys move between the fields, Enter or Space opens one.": "טבלה עם שני בתי קפה ושני פרטים. במקשי החצים עוברים בין המשבצות, והמקש Enter או מקש הרווח פותח משבצת.",
        "Done – thank you! Your choices have been saved.": "סיימתם. תודה! הבחירות שלכם נשמרו.",
        "End task": "סיום המטלה",
        "End the task? Your choices so far will then not count towards the class result.": "לסיים את המטלה? הבחירות שלכם עד עכשיו לא ייכללו בתוצאת הכיתה.",
        "Keep going": "חזרה למטלה",
        "End": "סיום"
    }),
    // the interface texts the material module holds (mouselabSearchMaterials.ts): German from here since v0.23; the details, values, places and questions stay material
    summary: section({
        "Information search (Mouselab)": "חיפוש מידע (Mouselab)",
        "You skipped the task; there are no values.": "דילגתם על המטלה, ולכן אין ערכים.",
        "Fields opened with 2 rooms": "משבצות שנפתחו: 2 חדרים",
        "Fields opened with 5 rooms": "משבצות שנפתחו: 5 חדרים",
        "Difference 5 − 2 rooms": "הפרש: 5 חדרים פחות 2",
        "Search index with 2 rooms": "מדד החיפוש: 2 חדרים",
        "Search index with 5 rooms": "מדד החיפוש: 5 חדרים",
        "Openings in total": "סך כל הפתיחות",
        "points": "נקודות אחוז",
        "Your search in your first decision with five rooms": "החיפוש שלכם בהחלטה הראשונה עם חמישה חדרים",
        "Chosen: room A": "החדר שנבחר: A",
        "Chosen: room B": "החדר שנבחר: B",
        "Chosen: room C": "החדר שנבחר: C",
        "Chosen: room D": "החדר שנבחר: D",
        "Chosen: room E": "החדר שנבחר: E",
        "The numbers show the order in which you first opened the fields. You did not open the grey fields.": "המספרים מראים באיזה סדר פתחתם את המשבצות בפעם הראשונה. את המשבצות האפורות לא פתחתם.",
        "In at least one decision you chose without opening a field. Your values therefore do not count towards the class's main value; your decisions appear only in the table of search extent.": "לפחות בהחלטה אחת בחרתם בלי לפתוח משבצת. לכן הערכים שלכם לא נכללים בתוצאה המרכזית של הכיתה, וההחלטות שלכם מופיעות רק בטבלה של היקף החיפוש.",
        "You ended the task early. Your values do not count towards the class result.": "סיימתם את המטלה לפני הזמן. הערכים שלכם לא נכללים בתוצאת הכיתה.",
        "This was a repeat on the same device; it does not count towards the class result.": "המטלה כבר הופעלה קודם במכשיר הזה. הפעם היא לא נכללת בתוצאת הכיתה.",
        "For every decision, what was saved is which fields you opened, in which order, for how long and with what (mouse, finger, pen or keyboard), how long the decision took, whether the page was hidden meanwhile and which room you chose; from the practice only the number of openings. The rooms were made up; there was no right choice.": "על כל החלטה נשמר אילו משבצות פתחתם, באיזה סדר, לכמה זמן ובאיזה אמצעי (עכבר, אצבע, עט או מקלדת), כמה זמן ארכה ההחלטה, אם הדף היה מוסתר בינתיים ובאיזה חדר בחרתם. מהתרגול נשמר רק מספר הפתיחות. החדרים היו בדויים, ולא הייתה בחירה נכונה.",
        "Board S1 (5 rooms)": "לוח S1 (5 חדרים)",
        "Board S2 (5 rooms)": "לוח S2 (5 חדרים)",
        "Board L1 (5 rooms)": "לוח L1 (5 חדרים)",
        "Board L2 (5 rooms)": "לוח L2 (5 חדרים)",
        "Room 1": "חדר 1",
        "Room 2": "חדר 2",
        "Room 3": "חדר 3",
        "Room 4": "חדר 4",
        "Room 5": "חדר 5",
        "chosen": "נבחר",
        "Share of persons who opened the field at least once; the positions were mixed for each person.": "שיעור המשתתפים שפתחו את המשבצת לפחות פעם אחת. המקומות בלוח עורבבו לכל אדם בנפרד.",
        "No data yet.": "אין עדיין נתונים."
    }, {
        // a label glued to the index ("random order: +0.12")
        "random order: ": "סדר אקראי: "
    })
} satisfies TaskRuntimeCopyEntry
