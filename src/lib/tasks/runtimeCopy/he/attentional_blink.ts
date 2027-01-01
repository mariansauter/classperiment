import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Attentional Blink": "מצמוץ קשבי",
        "You will see a rapid stream of letters appearing one by one in the center of the screen.": "במרכז המסך יופיע רצף מהיר של אותיות, בזו אחר זו.",
        "Hidden inside this stream of letters are ": "בתוך רצף האותיות מסתתרות ",
        "TWO NUMBERS (digits from 2-9)": "שתי ספרות (2 עד 9)",
        "Your task is to identify and remember these two numbers.": "מצאו את שתי הספרות האלה וזכרו אותן.",
        "After the stream finishes, you will be asked to enter the two numbers you saw using your keyboard or the on-screen touch keypad.": "בסוף הרצף תתבקשו להקליד את שתי הספרות שראיתם, במקלדת או בלוח הספרות שעל המסך.",
        "After the stream finishes, you will be asked to enter the two numbers you saw by tapping the on-screen keypad.": "בסוף הרצף תתבקשו להקליד את שתי הספרות שראיתם בלוח הספרות שעל המסך.",
        "Example": "דוגמה",
        "You would type the numbers ": "במקרה הזה מקלידים את ",
        "You would enter the numbers ": "במקרה הזה מקלידים את ",
        " and ": " ואת ",
        " at the end of the trial.": " בסוף הצעד."
    }),
    runner: section({
        "What was the FIRST number?": "מה הייתה הספרה הראשונה?",
        "What was the SECOND number?": "מה הייתה הספרה השנייה?",
        "Tap a digit or use the number keys 2-9.": "לחצו על ספרה, או השתמשו במקשי הספרות 2 עד 9.",
        "First response: ": "תשובה ראשונה: "
    }),
    summary: section({
        "Blink Magnitude": "עוצמת המצמוץ",
        "Magnitude of Attentional Blink": "עוצמת המצמוץ הקשבי",
        "T1 Detection": "גילוי T1",
        "Lag 8 ACC - Lag 2 ACC": "דיוק: Lag 8 פחות Lag 2"
    })
} satisfies TaskRuntimeCopyEntry
