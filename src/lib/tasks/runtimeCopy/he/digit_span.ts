import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Digit Memory Span": "טווח זיכרון לספרות",
        // two sequences per length (2.0)
        "You will see short digit sequences, one digit at a time. Remember the digits and their order.": "על המסך יופיעו רצפים קצרים של ספרות, ספרה אחת בכל פעם. זכרו את הספרות ואת הסדר שלהן.",
        "When the response field appears, enter the entire sequence using the on-screen buttons. Tap Delete last digit to correct a mistake. Tap Submit when you are ready.": "כשיופיע שדה התשובה, הקלידו את כל הרצף בכפתורים שעל המסך. כדי לתקן טעות, לחצו על ״מחיקת הספרה האחרונה״. כשסיימתם, לחצו על ״שליחה״.",
        "When the response field appears, enter the entire sequence using your keyboard or the on-screen buttons. Use Delete last digit or Backspace to correct a mistake. Press Submit or Enter when you are ready.": "כשיופיע שדה התשובה, הקלידו את כל הרצף במקלדת או בכפתורים שעל המסך. כדי לתקן טעות, לחצו על ״מחיקת הספרה האחרונה״ או על המקש Backspace. כשסיימתם, לחצו על ״שליחה״ או על המקש Enter.",
        "When time runs out, the sequence entered so far will be scored automatically. Please do not take notes. You will receive two different sequences at each length.": "כשהזמן נגמר, הרצף שהוקלד עד אז נבדק אוטומטית. אל תרשמו לעצמכם את הספרות. בכל אורך תקבלו שני רצפים שונים.",
        "In one direction you enter the digits in the same order, in the other in reverse order. Each direction starts with a short practice sequence.": "בכיוון אחד מקלידים את הספרות באותו הסדר, ובכיוון השני בסדר הפוך. כל כיוון מתחיל ברצף תרגול קצר.",
        "You enter the digits in the same order. A short practice sequence comes first.": "הקלידו את הספרות באותו הסדר. קודם יהיה רצף תרגול קצר.",
        "You enter the digits in reverse order. A short practice sequence comes first.": "הקלידו את הספרות בסדר הפוך. קודם יהיה רצף תרגול קצר.",
        // one sequence per length (1.0), as before v0.13.1
        "You will see short digit sequences one digit at a time.": "על המסך יופיעו רצפים קצרים של ספרות, ספרה אחת בכל פעם.",
        "Some trials ask you to repeat them ": "בחלק מהצעדים חוזרים על הרצף ",
        "forward": "באותו הסדר",
        "; others ask you to repeat them ": "; באחרים חוזרים עליו ",
        "backward": "בסדר הפוך",
        "After each sequence, enter the digits using the on-screen keypad or your number keys, then tap ": "אחרי כל רצף הקלידו את הספרות בלוח הספרות שעל המסך או במקשי הספרות, ואז לחצו על ",
        "After each sequence, enter the digits by tapping the on-screen keypad, then tap ": "אחרי כל רצף הקלידו את הספרות בלוח הספרות שעל המסך, ואז לחצו על ",
        " or press ": " או על המקש ",
        "Enter": "Enter",
        // matches the runner's Submit button label so the instructions
        // name the button the student will actually see
        "Submit": "שליחה"
    }, {
        "Total sequences: up to ": "סך כל הרצפים: עד "
    }),
    runner: section({
        "Enter the digits in the same order. Example: 4–1–8 becomes 4–1–8.": "הקלידו את הספרות באותו הסדר. דוגמה: אם הופיע 4–1–8, הקלידו 4–1–8.",
        "Enter the digits in reverse order. Example: 6–2 becomes 2–6.": "הקלידו את הספרות בסדר הפוך. דוגמה: אם הופיע 6–2, הקלידו 2–6.",
        "First a practice sequence. It is not scored.": "קודם רצף תרגול. הוא לא נכלל בתוצאה.",
        "Start practice": "התחלת התרגול",
        "Practice complete.": "התרגול הסתיים.",
        "Start this direction": "התחלת הכיוון הזה",
        "Recall forward": "שחזור קדימה",
        "Recall backward": "שחזור אחורה",
        "Same order as shown.": "באותו הסדר שבו הוצגו הספרות.",
        "Reverse order: the last digit first.": "בסדר הפוך: הספרה האחרונה ראשונה.",
        "Enter the entire sequence": "הקלידו את כל הרצף",
        "Delete last digit": "מחיקת הספרה האחרונה",
        "I do not remember": "לא זכור לי",
        "Enter a sequence or choose I do not remember.": "הקלידו רצף או בחרו ״לא זכור לי״.",
        "Sequence complete – submit now or correct it.": "הרצף מלא. שלחו אותו עכשיו או תקנו אותו.",
        "Time is up; response recorded.": "הזמן נגמר; התשובה נשמרה.",
        "Paused.": "המטלה נעצרה.",
        "The sequence was interrupted. A new sequence of the same length follows.": "הרצף הופסק באמצע. עכשיו יופיע רצף חדש באותו אורך.",
        "The sequence was interrupted again. This direction ends here.": "הרצף הופסק שוב באמצע. הכיוון הזה מסתיים כאן."
    }),
    summary: section({
        "Correct Sequences": "רצפים נכונים",
        "Timeouts and Replacements": "חריגות מהזמן והחלפות",
        "Correct by Length": "נכונים לפי אורך",
        "no sequence correct": "אף רצף לא היה נכון",
        "longest length mastered": "גם הרצף הארוך ביותר היה נכון",
        "not administered": "לא הוצג",
        "incomplete: provisional": "לא הושלם: תוצאה זמנית",
        "below ": "מתחת לאורך ",
        "at least ": "לפחות ",
        "Forward: ": "קדימה: ",
        "Backward: ": "אחורה: ",
        "Time ran out: ": "הזמן נגמר: ",
        "Replaced sequences: ": "רצפים שהוחלפו: "
    }, {
        " of ": " מתוך "
    })
} satisfies TaskRuntimeCopyEntry
