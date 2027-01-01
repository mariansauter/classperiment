import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        // the neutral title and the specification's instruction, verbatim (lower-case du)
        "Remembering a word list": "זכירת רשימת מילים",
        "You will see single words in a moment. Try to remember them. After a short task in between, type all the words you still remember. The order is up to you.": "על המסך יופיעו מילים בזו אחר זו. נסו לזכור אותן. אחרי מטלה קצרה הקלידו את כל המילים שאתם עדיין זוכרים, בכל סדר שתרצו.",
        "Please do not take notes.": "אל תרשמו לעצמכם את המילים.",
        "First you practise with two words and 10 seconds of typing.": "קודם תרגול עם שתי מילים ו־10 שניות להקלדה.",
        "Keep this page in front while the words and the digits are shown. In a classroom session, the explanation and results appear after the instructor releases them.": "השאירו את הדף בחזית כל עוד מופיעות המילים והספרות. במפגש בכיתה, ההסבר והתוצאות יופיעו אחרי אישור המרצה.",
        "2 practice words, then 36 words, ten digits and 90 seconds of typing": "2 מילות תרגול, אחריהן 36 מילים, עשר ספרות ו־90 שניות להקלדה"
    }),
    runner: section({
        // the example on the instructions page
        "Remembered word": "מילה שזכרתם",
        "Add": "הוספה",
        // the start screen: the specification's sentence before the start (lower-case du)
        "Some words refer to danger or unpleasant feelings. You can skip this task or end it at any time.": "חלק מהמילים קשורות לסכנה או לרגשות לא נעימים. אפשר לדלג על המטלה או להפסיק אותה בכל רגע.",
        "First a short practice: two words, then 10 seconds to type them.": "קודם תרגול קצר: שתי מילים, ואז 10 שניות להקליד אותן.",
        "Start practice": "התחלת התרגול",
        "Skip task": "דילוג על המטלה",
        // the digits
        "Even or odd?": "זוגי או אי־זוגי?",
        "even": "זוגי",
        "odd": "אי־זוגי",
        // the recall: the specification's hint, verbatim (lower-case du), and the panel's lines
        "Time left: ": "הזמן שנותר: ",
        "Enter one word at a time and confirm it with Enter or “Add”. You can remove or correct entries until the time is up.": "הקלידו מילה אחת בכל פעם ואשרו אותה במקש Enter או בכפתור ״הוספה״. עד סוף הזמן אפשר להסיר מילים או לתקן אותן.",
        "Remove": "הסרה",
        "Your entries": "המילים שהקלדתם",
        "Your entries have been recorded.": "המילים שהקלדתם נשמרו.",
        "Added: ": "נוספה: ",
        "Please enter one word per entry.": "הקלידו מילה אחת בכל פעם.",
        "At most 40 characters per entry.": "עד 40 תווים בכל מילה.",
        "This word is already in your list.": "המילה הזו כבר ברשימה שלכם.",
        "Input limit reached: 40 entries.": "הרשימה מלאה: 40 מילים.",
        "Finish recall": "סיום ההיזכרות",
        "Finish the recall now? You cannot enter more words afterwards.": "לסיים את ההיזכרות עכשיו? אחר כך כבר אי אפשר להוסיף מילים.",
        "Keep typing": "חזרה להקלדה",
        "Finish": "סיום",
        "Your recall took": "משך ההיזכרות שלכם:",
        " seconds": " שניות",
        " second": " שנייה",
        "Time is up.": "הזמן נגמר.",
        // the screens between
        "The practice was paused. The two practice words are shown again. Continue when you are ready.": "התרגול נעצר. שתי מילות התרגול יופיעו שוב. המשיכו כשתהיו מוכנים.",
        "Continue": "המשך",
        "The practice is over. The word list follows now.": "התרגול הסתיים. עכשיו תופיע רשימת המילים.",
        "Then ten digits appear, 3 seconds each. Decide for each digit whether it is even or odd. Then you have 90 seconds to type the words.": "אחריה יופיעו עשר ספרות, כל אחת למשך 3 שניות. ציינו לגבי כל ספרה אם היא מספר זוגי או אי־זוגי. אחר כך יהיו לכם 90 שניות להקליד את המילים.",
        "Even: left button or F. Odd: right button or J.": "זוגי: הכפתור השמאלי או F. אי־זוגי: הכפתור הימני או J.",
        "Even: left button. Odd: right button.": "זוגי: הכפתור השמאלי. אי־זוגי: הכפתור הימני.",
        "Keep this page in front while the words and the digits are shown.": "השאירו את הדף בחזית כל עוד מופיעות המילים והספרות.",
        "Start the word list": "הצגת רשימת המילים",
        // the specification's sentence for a missing study phase, verbatim; the digits drafted alike
        "The word list was interrupted; this recall is not part of the class comparison.": "הצגת רשימת המילים הופסקה באמצע, ולכן ההיזכרות הזו לא נכללת בתוצאות הכיתה.",
        "The digit task was interrupted; this recall is not part of the class comparison.": "מטלת הספרות הופסקה באמצע, ולכן ההיזכרות הזו לא נכללת בתוצאות הכיתה.",
        "The list is not shown again. The digits and the recall follow; you will see your own result.": "הרשימה לא תופיע שוב. עכשיו הספרות ואחריהן ההיזכרות. בסוף תראו את התוצאה שלכם.",
        "The remaining digits and the recall follow; you will see your own result.": "עכשיו הספרות שנשארו ואחריהן ההיזכרות. בסוף תראו את התוצאה שלכם.",
        "The recall follows; you will see your own result.": "עכשיו ההיזכרות. בסוף תראו את התוצאה שלכם.",
        // "End task" (the platform's EndTaskControl)
        "End task": "סיום המטלה",
        "End the task now? Your answers so far are then not evaluated.": "לסיים את המטלה עכשיו? התשובות שעניתם עד עכשיו לא ינותחו.",
        "Continue the task": "חזרה למטלה",
        "End the task": "סיום המטלה",
        "The task ends after the current word or digit.": "המטלה תסתיים אחרי המילה או הספרה הנוכחית."
    }),
    summary: section({
        // the specification's group headings (held until the resolution)
        "Negative / threat": "שלילי / איום",
        "Neutral / tools": "ניטרלי / כלי עבודה",
        "Neutral / mixed": "ניטרלי / מעורב",
        "(recalled)": "(נזכרתם בה)",
        "Emotional word memory and semantic relatedness": "זיכרון למילים רגשיות וקרבה סמנטית",
        "You skipped the task.": "דילגתם על המטלה.",
        "You ended the task early. No result was computed.": "סיימתם את המטלה לפני הזמן. לא חושבה תוצאה.",
        "The word list was interrupted; this recall is not part of the class comparison.": "הצגת רשימת המילים הופסקה באמצע, ולכן ההיזכרות הזו לא נכללת בתוצאות הכיתה.",
        "The digit task was interrupted; this recall is not part of the class comparison.": "מטלת הספרות הופסקה באמצע, ולכן ההיזכרות הזו לא נכללת בתוצאות הכיתה.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "המטלה כבר הופעלה קודם במכשיר הזה. הפעם היא נספרת בנפרד ולא נכללת בתוצאות הכיתה.",
        "Your difference, negative minus tool words: ": "ההפרש שלכם, מילים שליליות פחות שמות של כלי עבודה: ",
        " points.": " נקודות אחוז.",
        "Descriptive comparisons: negative minus mixed words": "השוואות לתיאור בלבד. מילים שליליות פחות מילים מעורבות:",
        " points, tool minus mixed words": " נקודות אחוז, שמות של כלי עבודה פחות מילים מעורבות:",
        "With twelve words per group, each value moves in steps of about 8 points.": "בכל קבוצה יש 12 מילים, ולכן כל ערך משתנה בקפיצות של כ־8 נקודות אחוז.",
        " of 12": " מתוך 12",
        "Your recall took": "משך ההיזכרות שלכם:",
        " seconds": " שניות",
        " second": " שנייה",
        " (finished early)": " (הסתיימה לפני הזמן)",
        "Other entries (counted, not kept):": "מילים אחרות שהקלדתם (נספרו, לא נשמרו):",
        "; repeated entries of a word:": "; הקלדות חוזרות של מילה:",
        "You did not enter any words. Your recall counts as 0 %.": "לא הקלדתם אף מילה, ולכן שיעור ההיזכרות שלכם הוא 0%.",
        "The three word groups": "שלוש קבוצות המילים",
        // the specification's resolution, verbatim
        "A difference can be linked to emotional content, relatedness, familiarity or properties of individual words. The tool group offers a thematically related neutral comparison. The words of this teaching version have not yet been normed for this.": "הבדל יכול להיות קשור לתוכן הרגשי, לקשר בין המילים, למידת ההיכרות איתן או לתכונות של מילים מסוימות. קבוצת כלי העבודה מאפשרת השוואה למילים ניטרליות שקשורות זו לזו בנושא. למילים בגרסת ההוראה הזו עדיין אין נורמות לצורך הזה.",
        "Ticked and bold: the words you recalled.": "המילים שנזכרתם בהן מופיעות עם סימן וי ובאותיות מודגשות.",
        "This task is a short version of its own with immediate recall. Long-term memory, emotional consolidation and individual psychological traits cannot be judged from it.": "המטלה הזו היא גרסה קצרה בפני עצמה, עם היזכרות מיידית. אי אפשר ללמוד ממנה על זיכרון לטווח ארוך, על גיבוש (קונסולידציה) של זיכרון רגשי או על תכונות נפשיות של אדם מסוים.",
        // the projector's panel (rendered with this section)
        "German word list": "רשימת המילים בגרמנית",
        "English word list": "רשימת המילים באנגלית"
    })
} satisfies TaskRuntimeCopyEntry
