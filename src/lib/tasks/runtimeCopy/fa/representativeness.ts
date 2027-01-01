import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Four short judgement questions": "چهار پرسش کوتاه قضاوتی",
        "You read four invented short cases. In two cases you compare statements; in two cases you give a probability in percent. Please use only the information of the respective text and answer on your own.": "چهار مورد کوتاه و ساختگی را می‌خوانید. در دو مورد گزاره‌ها را مقایسه می‌کنید و در دو مورد احتمالی را به درصد وارد می‌کنید. فقط از اطلاعات همان متن استفاده کنید و به‌تنهایی پاسخ دهید.",
        "Statements are meant literally: additional attributes remain open when a statement does not mention them. There is no time limit. You may skip any case. The explanation follows after the shared reveal.": "هر گزاره فقط همان چیزی را می‌گوید که در آن آمده است: اگر ویژگی دیگری را ذکر نکند، آن ویژگی نامعلوم می‌ماند. محدودیت زمانی وجود ندارد. می‌توانید از هر موردی صرف‌نظر کنید. توضیح آن در کلاس داده می‌شود.",
        "How to respond": "چگونه پاسخ دهید",
        "Choose a statement or type a percentage": "یک گزاره را انتخاب کنید یا درصدی را وارد کنید",
        "Total cases: 4": "تعداد کل موردها: 4"
    }),
    runner: section({
        "Case 1 of 2": "مورد 1 از 2",
        "Which statement is more probable?": "کدام گزاره محتمل‌تر است؟",
        "Statement 1": "گزاره 1",
        "Statement 2": "گزاره 2",
        "Both equally probable": "احتمال هر دو برابر است",
        "Then two probability questions": "بعد دو پرسش درباره احتمال",
        "Continue": "ادامه",
        "Confirm answer": "تأیید پاسخ",
        "Confirm probability": "تأیید احتمال",
        "Skip this case": "صرف‌نظر کردن از این مورد",
        "Your answers are saved.": "پاسخ‌های شما ذخیره شد.",
        // material interface texts (v0.23): the German variant derives them from these keys
        "Two probability questions follow now.": "حالا دو پرسش درباره احتمال می‌آید.",
        "Please enter a whole number from 0 to 100, or skip the case.": "عددی صحیح از 0 تا 100 وارد کنید، یا از این مورد صرف‌نظر کنید."
    }, {
        "Part 1 · Compare statements · Case ": "بخش 1 · مقایسه گزاره‌ها · مورد ",
        "Part 2 · Estimate probabilities · Case ": "بخش 2 · تخمین احتمال · مورد ",
        " of 2": " از 2"
    }),
    summary: section({
        "Representativeness: conjunction and base rates": "نمایندگی: ترکیب عطفی و نرخ پایه",
        "Part 1: comparing statements": "بخش 1: مقایسه گزاره‌ها",
        "Part 2: estimating probabilities": "بخش 2: تخمین احتمال",
        "Your answer: ": "پاسخ شما: ",
        "skipped / not answered": "بی‌پاسخ",
        "Your probability": "تخمین شما از احتمال",
        "Share given": "درصد ذکرشده در متن",
        "Deviation": "انحراف",
        "matches the share given": "برابر با درصد ذکرشده",
        "pts": "واحد درصد"
    })
} satisfies TaskRuntimeCopyEntry
