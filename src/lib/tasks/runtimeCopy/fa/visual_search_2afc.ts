import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section(
        {
            "Visual Search Task": "تکلیف جست‌وجوی دیداری",
            "You will see two boxes side-by-side filled with colored shapes.": "دو کادر پر از شکل‌های رنگی کنار هم ظاهر می‌شوند.",
            // segment-wise rewrite cannot move the German verb to the end
            // ("... den blauen Kreis zu finden"), so use the imperative
            "Your task is to find the ": "این شکل را پیدا کنید: ",
            "Exactly ONE of the boxes will contain a Blue Circle. Find it as quickly as possible without making mistakes.": "دایره آبی فقط در یکی از دو کادر است. آن را هرچه سریع‌تر، ولی بدون خطا پیدا کنید.",
            "Blue Circle": "دایره آبی",
            "The task starts with a short practice block of 6 trials.": "تکلیف با یک بلوک تمرین کوتاه شامل 6 کوشش شروع می‌شود."
        },
        {
            "Target is on Left": "هدف در چپ",
            "Target is on Right": "هدف در راست",
            "(+6 practice)": "(و 6 کوشش تمرینی)"
        }
    ),
    runner: section({
        "Target is on Left": "هدف در چپ",
        "Target is on Right": "هدف در راست"
    }),
    summary: section({
        "Feature Slope": "شیب ویژگی",
        "Conj. Slope": "شیب ترکیب",
        "Gap Effect": "تفاوت شیب‌ها",
        "ms/item": "ms بر عنصر"
    })
} satisfies TaskRuntimeCopyEntry
