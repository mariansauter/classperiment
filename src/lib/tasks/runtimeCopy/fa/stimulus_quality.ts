import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Stimulus Quality": "کیفیت محرک",
        "You will see either the digit ": "رقمی که ظاهر می‌شود یا ",
        " or ": " است یا ",
        "Some digits will be clear and some will be visually degraded. Identify the digit as quickly and accurately as you can.": "بعضی رقم‌ها واضح‌اند و بعضی مخدوش. هرچه سریع‌تر و دقیق‌تر مشخص کنید کدام رقم است."
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "2 → left, 5 → right, however clear the digit looks.": "رقم 2: چپ، رقم 5: راست. فرقی نمی‌کند رقم چقدر واضح باشد."
    })
} satisfies TaskRuntimeCopyEntry
