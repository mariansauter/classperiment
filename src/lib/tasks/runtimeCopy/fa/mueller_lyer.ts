import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Mueller-Lyer Illusion": "خطای دید مولر-لایر",
        "You will see two horizontal lines with different arrowhead patterns.": "دو خط افقی ظاهر می‌شوند که پیکان‌های دو سر آنها متفاوت است.",
        "Your task is to decide which ": "مشخص کنید که کدام ",
        "central line looks longer": "خط افقی بلندتر به نظر می‌رسد",
        ", even when they are physically similar.": "، حتی اگر طول واقعی دو خط نزدیک به هم باشد."
    }),
    runner: section({
        "Left": "چپ",
        "Right": "راست"
    }),
    summary: section({
        "Illusion Strength": "شدت خطای دید",
        "Chose the wings-out line as longer when both were equal": "انتخاب خط با باله‌های رو به بیرون به عنوان خط بلندتر، وقتی دو خط برابر بودند",
        "Illusion vs. Reality": "خطای دید در برابر واقعیت",
        "Chose wings-out even when the wings-in line was truly longer": "انتخاب خط با باله‌های رو به بیرون، با اینکه خط با باله‌های رو به درون واقعاً بلندتر بود"
    })
} satisfies TaskRuntimeCopyEntry
