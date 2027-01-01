import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Remembering Words": "به خاطر سپردن کلمه‌ها",
        "You will see words one at a time. Remember as many as you can. You then have ": "کلمه‌ها یکی‌یکی ظاهر می‌شوند. هر تعداد که می‌توانید به خاطر بسپارید. بعد از آن ",
        " seconds to enter the words you remember, in any order. Type one word and press Enter or tap Add. Your entries remain visible and can be removed and entered again until time runs out. Recall only words from the most recent list. Please do not take notes. First, practise the input with three words.": " ثانیه وقت دارید تا کلمه‌هایی را که به یاد دارید، به هر ترتیبی وارد کنید. هر بار یک کلمه بنویسید و کلید Enter را فشار دهید یا «افزودن» را لمس کنید. کلمه‌های واردشده روی صفحه می‌ماند و تا پایان وقت می‌توانید آنها را حذف کنید و دوباره وارد کنید. فقط کلمه‌های آخرین فهرست را وارد کنید. یادداشت برندارید. اول وارد کردن کلمه‌ها را با سه کلمه تمرین می‌کنید.",
        "One list of 15 words": "یک فهرست با 15 کلمه",
        "Two lists of 15 words": "دو فهرست، هر کدام با 15 کلمه",
        // v0.20.9: the filler task for every student
        "After the last word of each list, you first count backwards in threes for 30 seconds. Then you enter the words.": "بعد از آخرین کلمه هر فهرست، اول 30 ثانیه سه‌تا سه‌تا به عقب می‌شمارید. بعد کلمه‌ها را وارد می‌کنید.",
        "Violin": "Violin",
        "Enter one word": "یک کلمه وارد کنید",
        "Add": "افزودن"
    }),
    runner: section({
        "First, practise the input with three words.": "اول وارد کردن کلمه‌ها را با سه کلمه تمرین می‌کنید.",
        "Practise input": "تمرین وارد کردن کلمه‌ها",
        // v0.20.9: the filler task
        "After the words you count backwards in threes for a moment, one number per entry. Then you enter the words.": "بعد از کلمه‌ها مدت کوتاهی سه‌تا سه‌تا به عقب می‌شمارید و هر بار یک عدد وارد می‌کنید. بعد کلمه‌ها را وارد می‌کنید.",
        "Count backwards in threes from this number.": "از این عدد سه‌تا سه‌تا به عقب بشمارید.",
        "Type one number and press Enter or tap Add.": "هر بار یک عدد بنویسید و کلید Enter را فشار دهید یا «افزودن» را لمس کنید.",
        "Your next number": "عدد بعدی شما",
        "Number": "عدد",
        "After each list you count backwards in threes for 30 seconds, then you enter the words.": "بعد از هر فهرست 30 ثانیه سه‌تا سه‌تا به عقب می‌شمارید و بعد کلمه‌ها را وارد می‌کنید.",
        // the example word of the preview (in neither pool)
        "Violin": "Violin",
        "Practice": "تمرین",
        "List ": "فهرست ",
        " of ": " از ",
        "Which words do you remember?": "کدام کلمه‌ها را به یاد دارید؟",
        "Which words do you remember from this list?": "کدام کلمه‌های این فهرست را به یاد دارید؟",
        "Enter one word": "یک کلمه وارد کنید",
        "Add": "افزودن",
        "Your entries": "کلمه‌های واردشده",
        "Remove entry": "حذف کلمه",
        "Added: ": "اضافه شد: ",
        "Time is up. Your entries have been recorded.": "وقت تمام شد. کلمه‌های واردشده ثبت شد.",
        "Please enter one word per entry.": "هر بار فقط یک کلمه وارد کنید.",
        "At most 40 characters per entry.": "هر بار حداکثر 40 نویسه.",
        "You have already added this entry.": "این کلمه را پیش‌تر وارد کرده‌اید.",
        "Input limit reached: 40 entries.": "بیش از 40 کلمه نمی‌توان وارد کرد.",
        "The practice is over. Now the words to remember follow.": "تمرین تمام شد. حالا کلمه‌هایی می‌آید که باید به خاطر بسپارید.",
        "Start the list": "شروع فهرست",
        "Start the two lists": "شروع دو فهرست",
        "The next list will begin shortly. Remember the new words.": "فهرست بعدی تا چند لحظه دیگر شروع می‌شود. کلمه‌های تازه را به خاطر بسپارید."
    }),
    summary: section({
        "Words recalled": "کلمه‌های یادآوری‌شده",
        "of 15": "از 15",
        "of 30": "از 30",
        "run incomplete": "تکلیف ناتمام ماند",
        "List 1": "فهرست 1",
        "List 2": "فهرست 2",
        "Position effects": "اثرهای جایگاه",
        "Other entries": "کلمه‌های دیگر",
        "From the other list: ": "از فهرست دیگر: ",
        "On neither list: ": "در هیچ فهرستی نبود: ",
        "recalled": "به یاد آمده",
        "Primacy:": "اثر تقدم:",
        "Recency:": "اثر تأخر:",
        "pts": "واحد درصد",
        "Show the lists": "نمایش فهرست‌ها",
        "Recalled words are marked; other entries are counted but not kept.": "کلمه‌هایی که به یاد آوردید علامت خورده است. کلمه‌های دیگر شمرده می‌شود، ولی ذخیره نمی‌شود.",
        // v0.20.9: the filler task, in sessions with the setting
        "Before each recall you counted backwards in threes for 30 seconds.": "پیش از هر یادآوری، 30 ثانیه سه‌تا سه‌تا به عقب شمردید.",
        "In this run you entered the words right after each list, without counting backwards.": "این بار کلمه‌ها را بلافاصله بعد از هر فهرست وارد کردید، بدون شمردن به عقب."
    })
} satisfies TaskRuntimeCopyEntry
