import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "A decision about two programmes": "تصمیم درباره دو برنامه",
        "Read the hypothetical situation and choose the programme you prefer, using only the stated outcomes. Decide independently and discuss it after the shared explanation.": "موقعیت فرضی را بخوانید و برنامه‌ای را که ترجیح می‌دهید انتخاب کنید. فقط پیامدهای ذکرشده را در نظر بگیرید. به‌تنهایی تصمیم بگیرید و تا پیش از توضیح آن در کلاس، با دیگران درباره‌اش صحبت نکنید.",
        "There is no time limit, and you may skip the decision. The explanation will be released to the class together.": "محدودیت زمانی وجود ندارد و می‌توانید از این تصمیم صرف‌نظر کنید. توضیح آن در کلاس داده می‌شود.",
        "How to respond": "چگونه پاسخ دهید",
        "Choose a programme, then confirm": "یک برنامه را انتخاب کنید، سپس تأیید کنید",
        "Total decisions: 1": "تعداد کل تصمیم‌ها: 1"
    }),
    runner: section({
        "Programme A": "برنامه A",
        "Programme B": "برنامه B",
        "One decision between two programmes": "یک تصمیم بین دو برنامه",
        "Decision 1 of 1": "تصمیم 1 از 1",
        "The situation": "موقعیت",
        "Choose Programme A": "انتخاب برنامه A",
        "Choose Programme B": "انتخاب برنامه B",
        "Confirm choice": "تأیید انتخاب",
        "Skip the decision": "صرف‌نظر کردن از این تصمیم",
        "Your decision is saved.": "تصمیم شما ذخیره شد."
    }),
    summary: section({
        "Risky-choice framing": "چارچوب‌بندی در انتخاب پرخطر",
        "Your wording": "عبارت‌بندی متنی که دیدید",
        "Gains: the people saved": "سود: افرادی که نجات می‌یابند",
        "Losses: the people who die": "زیان: افرادی که می‌میرند",
        "Your choice": "انتخاب شما",
        "The safe programme": "برنامه مطمئن",
        "The risky programme": "برنامه پرخطر",
        "Skipped": "بی‌پاسخ",
        "shown as Programme A": "با نام برنامه A نمایش داده شد",
        "shown as Programme B": "با نام برنامه B نمایش داده شد",
        "Decision time": "زمان تصمیم‌گیری",
        "s": "ثانیه",
        "Both wordings describe the same outcomes": "هر دو عبارت‌بندی پیامدهای یکسانی را توصیف می‌کند",
        "Wording": "عبارت‌بندی",
        "Safe programme": "برنامه مطمئن",
        "Risky programme": "برنامه پرخطر",
        "Gains": "سود",
        "Losses": "زیان"
    })
} satisfies TaskRuntimeCopyEntry
