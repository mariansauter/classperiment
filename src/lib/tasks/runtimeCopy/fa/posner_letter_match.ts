import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Posner Letter Match": "تطبیق حروف پوزنر",
        "Two letters appear side by side.": "دو حرف کنار هم ظاهر می‌شوند.",
        "Do they have the same name? Upper and lower case do not matter: A and a have the same name.": "آیا نام دو حرف یکی است؟ بزرگ یا کوچک بودن حرف مهم نیست: A و a یک نام دارند.",
        "Examples": "نمونه‌ها",
        "Answer as quickly as you can while making as few errors as possible.": "هرچه سریع‌تر و با کمترین خطا پاسخ دهید."
    }),
    // the Preview renders through this section too
    runner: section({
        "Same": "یکسان",
        "Different": "متفاوت",
        "Same name": "نام یکسان",
        "Same name → Same, whether upper or lower case.": "اگر نام دو حرف یکی است: یکسان. بزرگ یا کوچک بودن حرف مهم نیست."
    }),
    summary: section({
        "Name Cost": "هزینه تطبیق نام",
        // identical on purpose: letter examples, not words
        "Aa minus AA": "Aa منهای AA",
        "Physical Identity (AA)": "همانندی فیزیکی (AA)",
        "Name Identity (Aa)": "همانندی نام (Aa)",
        "Different Names (AB)": "نام‌های متفاوت (AB)",
        "Accuracy:": "دقت:",
        "Most Aa pairs were answered Different. The task asks about names: A and a have the same name.": "به بیشتر جفت‌های Aa پاسخ «متفاوت» داده شد. پرسش درباره نام حرف است: A و a یک نام دارند."
    })
} satisfies TaskRuntimeCopyEntry
