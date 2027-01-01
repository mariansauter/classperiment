import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Attentional Blink": "الومضة الانتباهية",
        "You will see a rapid stream of letters appearing one by one in the center of the screen.": "تظهر في وسط الشاشة حروف متتالية بسرعة كبيرة، حرفًا بعد حرف.",
        "Hidden inside this stream of letters are ": "يظهر بين هذه الحروف ",
        "TWO NUMBERS (digits from 2-9)": "رقمان (من 2 إلى 9)",
        "Your task is to identify and remember these two numbers.": "تعرّف على الرقمين وتذكّرهما.",
        "After the stream finishes, you will be asked to enter the two numbers you saw using your keyboard or the on-screen touch keypad.": "بعد انتهاء الحروف، أدخل الرقمين بلوحة المفاتيح أو بأزرار الأرقام على الشاشة.",
        "After the stream finishes, you will be asked to enter the two numbers you saw by tapping the on-screen keypad.": "بعد انتهاء الحروف، أدخل الرقمين بأزرار الأرقام على الشاشة.",
        "Example": "مثال",
        "You would type the numbers ": "في هذا المثال، أدخل الرقمين ",
        "You would enter the numbers ": "في هذا المثال، أدخل الرقمين ",
        " and ": " ثم ",
        " at the end of the trial.": " في نهاية المحاولة."
    }),
    runner: section({
        "What was the FIRST number?": "ما الرقم الأول؟",
        "What was the SECOND number?": "ما الرقم الثاني؟",
        "Tap a digit or use the number keys 2-9.": "اضغط على رقم على الشاشة أو استخدم مفاتيح الأرقام من 2 إلى 9.",
        "First response: ": "الإجابة الأولى: "
    }),
    summary: section({
        "Blink Magnitude": "مقدار الومضة",
        "Magnitude of Attentional Blink": "مقدار الومضة الانتباهية",
        "T1 Detection": "اكتشاف الهدف T1",
        "Lag 8 ACC - Lag 2 ACC": "الدقة: Lag 8 − Lag 2"
    })
} satisfies TaskRuntimeCopyEntry
