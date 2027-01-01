import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Digit Memory Span": "فراخنای ارقام",
        // two sequences per length (2.0)
        "You will see short digit sequences, one digit at a time. Remember the digits and their order.": "توالی‌های کوتاهی از رقم‌ها ظاهر می‌شوند، هر بار یک رقم. رقم‌ها و ترتیب آنها را به خاطر بسپارید.",
        "When the response field appears, enter the entire sequence using the on-screen buttons. Tap Delete last digit to correct a mistake. Tap Submit when you are ready.": "وقتی کادر پاسخ ظاهر شد، کل توالی را با دکمه‌های روی صفحه وارد کنید. برای تصحیح، «پاک کردن رقم آخر» را لمس کنید. وقتی کارتان تمام شد، «ثبت» را لمس کنید.",
        "When the response field appears, enter the entire sequence using your keyboard or the on-screen buttons. Use Delete last digit or Backspace to correct a mistake. Press Submit or Enter when you are ready.": "وقتی کادر پاسخ ظاهر شد، کل توالی را با صفحه‌کلید یا با دکمه‌های روی صفحه وارد کنید. برای تصحیح، از «پاک کردن رقم آخر» یا کلید Backspace استفاده کنید. وقتی کارتان تمام شد، «ثبت» یا کلید Enter را بزنید.",
        "When time runs out, the sequence entered so far will be scored automatically. Please do not take notes. You will receive two different sequences at each length.": "وقتی مهلت تمام شود، آنچه تا آن لحظه وارد کرده‌اید خودکار ثبت می‌شود و به حساب می‌آید. یادداشت برندارید. در هر طول دو توالی متفاوت می‌بینید.",
        "In one direction you enter the digits in the same order, in the other in reverse order. Each direction starts with a short practice sequence.": "در یک بخش رقم‌ها را با همان ترتیب وارد می‌کنید و در بخش دیگر با ترتیب معکوس. هر بخش با یک توالی تمرینی کوتاه شروع می‌شود.",
        "You enter the digits in the same order. A short practice sequence comes first.": "رقم‌ها را با همان ترتیب وارد کنید. اول یک توالی تمرینی کوتاه می‌آید.",
        "You enter the digits in reverse order. A short practice sequence comes first.": "رقم‌ها را با ترتیب معکوس وارد کنید. اول یک توالی تمرینی کوتاه می‌آید.",
        // one sequence per length (1.0), as before v0.13.1
        "You will see short digit sequences one digit at a time.": "توالی‌های کوتاهی از رقم‌ها ظاهر می‌شوند، هر بار یک رقم.",
        "Some trials ask you to repeat them ": "در بعضی کوشش‌ها آنها را ",
        "forward": "با همان ترتیب تکرار کنید",
        "; others ask you to repeat them ": "؛ در بعضی دیگر آنها را ",
        "backward": "با ترتیب معکوس تکرار کنید",
        "After each sequence, enter the digits using the on-screen keypad or your number keys, then tap ": "بعد از هر توالی، رقم‌ها را با دکمه‌های روی صفحه یا با کلیدهای عددی وارد کنید و بعد این دکمه را بزنید: ",
        "After each sequence, enter the digits by tapping the on-screen keypad, then tap ": "بعد از هر توالی، رقم‌ها را با دکمه‌های روی صفحه وارد کنید و بعد این دکمه را لمس کنید: ",
        " or press ": " یا کلید ",
        "Enter": "Enter",
        // matches the runner's Submit button label so the instructions
        // name the button the student will actually see
        "Submit": "ثبت"
    }, {
        "Total sequences: up to ": "تعداد کل توالی‌ها: حداکثر "
    }),
    runner: section({
        "Enter the digits in the same order. Example: 4–1–8 becomes 4–1–8.": "رقم‌ها را با همان ترتیب وارد کنید. مثال: 4–1–8 می‌شود 4–1–8.",
        "Enter the digits in reverse order. Example: 6–2 becomes 2–6.": "رقم‌ها را با ترتیب معکوس وارد کنید. مثال: 6–2 می‌شود 2–6.",
        "First a practice sequence. It is not scored.": "با یک توالی تمرینی شروع می‌شود که به حساب نمی‌آید.",
        "Start practice": "شروع تمرین",
        "Practice complete.": "تمرین تمام شد.",
        "Start this direction": "شروع این بخش",
        "Recall forward": "با همان ترتیب وارد کنید",
        "Recall backward": "با ترتیب معکوس وارد کنید",
        "Same order as shown.": "همان ترتیبی که دیدید.",
        "Reverse order: the last digit first.": "ترتیب معکوس: اول رقم آخر.",
        "Enter the entire sequence": "کل توالی را وارد کنید",
        "Delete last digit": "پاک کردن رقم آخر",
        "I do not remember": "یادم نیست",
        "Enter a sequence or choose I do not remember.": "یک توالی وارد کنید یا «یادم نیست» را بزنید.",
        "Sequence complete – submit now or correct it.": "توالی کامل است. حالا آن را ثبت یا تصحیح کنید.",
        "Time is up; response recorded.": "مهلت تمام شد. پاسخ شما ذخیره شد.",
        "Paused.": "تکلیف متوقف شد.",
        "The sequence was interrupted. A new sequence of the same length follows.": "توالی قطع شد. توالی تازه‌ای با همان طول می‌آید.",
        "The sequence was interrupted again. This direction ends here.": "توالی دوباره قطع شد. این بخش همین‌جا تمام می‌شود."
    }),
    summary: section({
        "Correct Sequences": "توالی‌های درست",
        "Timeouts and Replacements": "خارج از مهلت و جایگزین‌ها",
        "Correct by Length": "پاسخ درست در هر طول",
        "no sequence correct": "هیچ توالی‌ای درست نبود",
        "longest length mastered": "بلندترین طول هم درست بود",
        "not administered": "اجرا نشد",
        "incomplete: provisional": "ناتمام: مقدار موقت",
        "below ": "کمتر از ",
        "at least ": "دست‌کم ",
        "Forward: ": "ترتیب مستقیم: ",
        "Backward: ": "ترتیب معکوس: ",
        "Time ran out: ": "خارج از مهلت: ",
        "Replaced sequences: ": "توالی‌های جایگزین‌شده: "
    }, {
        " of ": " از "
    })
} satisfies TaskRuntimeCopyEntry
