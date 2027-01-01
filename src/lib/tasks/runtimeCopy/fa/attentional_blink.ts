import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Attentional Blink": "چشمک توجهی",
        "You will see a rapid stream of letters appearing one by one in the center of the screen.": "حرف‌ها یکی‌یکی و با سرعت زیاد در وسط صفحه ظاهر می‌شوند.",
        "Hidden inside this stream of letters are ": "در میان این حرف‌ها ",
        "TWO NUMBERS (digits from 2-9)": "دو عدد (رقم‌های 2 تا 9) پنهان است",
        "Your task is to identify and remember these two numbers.": "این دو عدد را تشخیص دهید و به خاطر بسپارید.",
        "After the stream finishes, you will be asked to enter the two numbers you saw using your keyboard or the on-screen touch keypad.": "وقتی نمایش حرف‌ها تمام شد، دو عددی را که دیدید با صفحه‌کلید یا با دکمه‌های روی صفحه وارد کنید.",
        "After the stream finishes, you will be asked to enter the two numbers you saw by tapping the on-screen keypad.": "وقتی نمایش حرف‌ها تمام شد، دو عددی را که دیدید با دکمه‌های روی صفحه وارد کنید.",
        "Example": "مثال",
        "You would type the numbers ": "در این مثال، عددهای ",
        "You would enter the numbers ": "در این مثال، عددهای ",
        " and ": " و ",
        " at the end of the trial.": " را در پایان کوشش وارد می‌کنید."
    }),
    runner: section({
        "What was the FIRST number?": "عدد اول چه بود؟",
        "What was the SECOND number?": "عدد دوم چه بود؟",
        "Tap a digit or use the number keys 2-9.": "یک رقم را لمس کنید یا از کلیدهای عددی 2 تا 9 استفاده کنید.",
        "First response: ": "پاسخ اول: "
    }),
    summary: section({
        "Blink Magnitude": "شدت چشمک توجهی",
        "Magnitude of Attentional Blink": "شدت چشمک توجهی (attentional blink)",
        "T1 Detection": "تشخیص T1",
        "Lag 8 ACC - Lag 2 ACC": "دقت: Lag 8 − Lag 2"
    })
} satisfies TaskRuntimeCopyEntry
