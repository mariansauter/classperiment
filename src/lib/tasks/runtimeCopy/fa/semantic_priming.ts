import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Word or Nonword?": "کلمه است یا نه؟",
        "You will briefly see two strings of letters, one after the other. Decide only for the second string whether it is a real word.": "هر بار دو رشته حروف پشت سر هم برای یک لحظه ظاهر می‌شوند. فقط درباره رشته دوم تصمیم بگیرید که کلمه‌ای واقعی است یا نه.",
        "Look at the plus sign in the middle. First a word appears briefly, then the string you respond to. Choose Word if this second string is a real word. Choose Nonword if it is not a real word. Respond as fast and as accurately as you can. There is nothing to remember.": "به علامت + در وسط صفحه نگاه کنید. اول یک کلمه برای یک لحظه ظاهر می‌شود و بعد رشته‌ای که باید به آن پاسخ دهید. اگر این رشته دوم کلمه‌ای واقعی است، «کلمه» را انتخاب کنید. اگر کلمه‌ای واقعی نیست، «ناکلمه» را انتخاب کنید. هرچه سریع‌تر و دقیق‌تر پاسخ دهید. لازم نیست چیزی را به خاطر بسپارید.",
        "Use the left button for Word and the right button for Nonword.": "برای کلمه از دکمه چپ و برای ناکلمه از دکمه راست استفاده کنید.",
        "Place one finger on F for Word and one on J for Nonword.": "برای کلمه یک انگشت را روی کلید F و برای ناکلمه یک انگشت را روی کلید J بگذارید.",
        "First come 12 practice trials with feedback. Then 96 test trials follow.": "اول 12 کوشش تمرینی با بازخورد می‌آید و بعد 96 کوشش اصلی.",
        "Total trials: 96 in 3 blocks": "تعداد کل کوشش‌ها: 96 در 3 بلوک",
        "Word": "کلمه", "Nonword": "ناکلمه", "Left": "چپ", "Right": "راست",
        // the example of the preview: a word, then a nonword (in neither material)
        "pillow": "pillow", "marpel": "marpel"
    }),
    runner: section({
        "First come 12 practice trials with feedback. Then 96 test trials follow.": "اول 12 کوشش تمرینی با بازخورد می‌آید و بعد 96 کوشش اصلی.",
        "Start practice": "شروع تمرین",
        "Skip today": "امروز انجام نمی‌دهم",
        "Practice": "تمرین",
        "Correct": "درست",
        "Too slow": "خیلی دیر",
        "Wrong – word": "نادرست: کلمه",
        "Wrong – nonword": "نادرست: ناکلمه",
        "The task paused while the page was in the background. Continue when you are ready.": "تکلیف متوقف شد، چون صفحه در پس‌زمینه بود. هر وقت آماده بودید، ادامه دهید.",
        "The practice is over. In the test there is no feedback after single answers. The keys and buttons stay the same.": "تمرین تمام شد. در تکلیف اصلی بعد از هر پاسخ بازخوردی نمی‌آید. کلیدها و دکمه‌ها تغییر نمی‌کند.",
        "Start test": "شروع تکلیف اصلی",
        "Please check the mapping: F / left means Word; J / right means Nonword.": "معنی کلیدها را یک بار دیگر مرور کنید: کلید F یا دکمه چپ یعنی کلمه، کلید J یا دکمه راست یعنی ناکلمه.",
        "Repeat practice once": "یک بار تکرار تمرین",
        "The task does not fit safely today. You can follow the class discussion.": "این تکلیف امروز ادامه پیدا نمی‌کند. می‌توانید بحث کلاس را دنبال کنید.",
        "Short break. Continue when you are ready.": "استراحت کوتاه. هر وقت آماده بودید، ادامه دهید.",
        "Continue": "ادامه",
        "Done. Thank you.": "تمام شد. متشکریم.",
        "Word": "کلمه", "Nonword": "ناکلمه", "Left": "چپ", "Right": "راست",
        // the example of the preview: a word, then a nonword (in neither material)
        "pillow": "pillow", "marpel": "marpel",
        "Block ": "بلوک ",
        " of 3": " از 3",
        " of 96": " از 96",
        " of 12": " از 12",
        "Trial ": "کوشش "
    }),
    summary: section({
        "Semantic priming": "آماده‌سازی معنایی",
        "Priming effect": "اثر آماده‌سازی",
        "unrelated − related": "نامرتبط − مرتبط",
        "run skipped": "تکلیف انجام نشد",
        "practice not passed": "تمرین به حد لازم نرسید",
        "too few usable responses": "پاسخ‌های قابل استفاده خیلی کم است",
        "accuracy below 80 %": "دقت کمتر از 80%",
        "Related": "مرتبط",
        "Unrelated": "نامرتبط",
        "Accuracy": "دقت",
        "Accuracy:": "دقت:",
        "Nonwords": "ناکلمه‌ها",
        "Overall accuracy": "دقت کلی",
        "Timeouts: ": "خارج از مهلت: "
    })
} satisfies TaskRuntimeCopyEntry
