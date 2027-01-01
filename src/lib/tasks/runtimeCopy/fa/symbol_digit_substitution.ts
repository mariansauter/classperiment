import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Symbol Digit Substitution": "جایگزینی نماد و رقم",
        "Use the visible code table to decide which digit matches the current symbol.": "از روی جدول نمادها بگویید که کدام رقم به نماد فعلی مربوط است.",
        "The code table stays the same for the entire task. The mapping never changes.": "جدول نمادها در کل تکلیف یکسان می‌ماند. رقم هر نماد هرگز عوض نمی‌شود.",
        "Respond as quickly as you can, using the number keys or the on-screen 1-4 keypad.": "هرچه سریع‌تر با کلیدهای عددی یا دکمه‌های 1 تا 4 روی صفحه پاسخ دهید.",
        "Respond as quickly as you can by tapping the on-screen 1-4 keypad beneath the symbol.": "هرچه سریع‌تر پاسخ دهید: یکی از دکمه‌های 1 تا 4 زیر نماد را لمس کنید."
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Find the symbol in the code table and give the digit under it.": "نماد را در جدول نمادها پیدا کنید و رقم زیر آن را وارد کنید."
    })
} satisfies TaskRuntimeCopyEntry
