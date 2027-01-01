import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Flanker Task": "تکلیف فلنکر",
        "You will see a row of 5 arrows on the screen.": "ردیفی از 5 پیکان در صفحه ظاهر می‌شود.",
        "Your task is to identify the direction of the ": "فقط به جهت ",
        " as quickly and accurately as possible, ignoring the flanking arrows on the outside.": " پاسخ دهید، هرچه سریع‌تر و دقیق‌تر. به پیکان‌های کناری توجه نکنید.",
        "CENTER arrow": "پیکان وسط",
        "← Left": "← چپ",
        "Right →": "راست →"
    }),
    runner: section({
        "← Left": "← چپ",
        "Right →": "راست →"
    })
} satisfies TaskRuntimeCopyEntry
