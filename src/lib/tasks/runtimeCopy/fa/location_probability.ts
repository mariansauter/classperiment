import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Letter Search": "جست‌وجوی حرف",
        "Each screen shows one T among several Ls. The T lies on its side.": "هر بار یک T در میان چند L ظاهر می‌شود. حرف T به پهلو خوابیده است.",
        "Find the T and decide which way its stem points.": "حرف T را پیدا کنید و مشخص کنید که پایه آن رو به کدام طرف است.",
        "Stem points left": "پایه رو به چپ است",
        "Press F": "کلید F را فشار دهید",
        "Tap the left button": "دکمه چپ را لمس کنید",
        "Stem points right": "پایه رو به راست است",
        "Press J": "کلید J را فشار دهید",
        "Tap the right button": "دکمه راست را لمس کنید",
        "Answer as quickly as you can without making mistakes.": "هرچه سریع‌تر، ولی بدون خطا پاسخ دهید.",
        "A short message appears after a wrong or late answer.": "بعد از پاسخ نادرست یا دیر، پیام کوتاهی ظاهر می‌شود.",
        "Look at the cross in the middle before each screen.": "پیش از هر کوشش به علامت + در وسط صفحه نگاه کنید.",
        "Rest your thumbs on the outer half of the two buttons and hold your phone the same way until the end.": "شست‌ها را روی نیمه بیرونی دو دکمه بگذارید و گوشی را تا پایان به همین شکل نگه دارید.",
        "Keep your fingers on F and J.": "انگشت‌هایتان را روی کلیدهای F و J نگه دارید.",
        "There are no breaks.": "در این تکلیف استراحت نیست."
    }),
    // the Preview is rewritten with the runner table, so its chip labels
    // ("Stem left/right") live here too
    runner: section({
        "Too slow": "خیلی دیر",
        "One last question": "یک پرسش آخر",
        "In which quarter did the T appear most often?": "حرف T در کدام ربع صفحه بیشتر ظاهر شد؟",
        "Choose that quarter. If you are not sure, guess.": "آن ربع را انتخاب کنید. اگر مطمئن نیستید، حدس بزنید.",
        "How sure are you?": "چقدر مطمئن هستید؟",
        "I guessed": "حدس زدم",
        "I had a feeling": "یک حس کلی داشتم",
        "I am fairly sure": "نسبتاً مطمئن هستم",
        "Top left quarter": "ربع بالا سمت چپ",
        "Top right quarter": "ربع بالا سمت راست",
        "Bottom left quarter": "ربع پایین سمت چپ",
        "Bottom right quarter": "ربع پایین سمت راست",
        "Stem left": "پایه رو به چپ",
        "Stem right": "پایه رو به راست"
    }),
    summary: section({
        "Your Advantage, Part 1": "مزیت شما، بخش 1",
        "Other quarters minus your frequent quarter": "ربع‌های دیگر − ربع پرتکرار شما",
        "Frequent Quarter": "ربع پرتکرار",
        "Other Quarters": "ربع‌های دیگر",
        "Part 1": "بخش 1",
        "Advantage, Part 2": "مزیت، بخش 2",
        "All quarters equally often": "هدف در همه ربع‌ها به یک تعداد",
        "Your Frequent Quarter": "ربع پرتکرار شما",
        // exact text node including its trailing space; the quarter name
        // follows in its own span
        "Your answer: ": "پاسخ شما: ",
        "No answer": "بدون پاسخ",
        "Top left": "بالا سمت چپ",
        "Top right": "بالا سمت راست",
        "Bottom left": "پایین سمت چپ",
        "Bottom right": "پایین سمت راست",
        "Too many errors for a reliable effect": "خطاها آن‌قدر زیاد است که اثر قابل اعتماد نیست"
    })
} satisfies TaskRuntimeCopyEntry
