import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Symbol Digit Substitution": "Sembol–rakam eşleştirme",
        "Use the visible code table to decide which digit matches the current symbol.": "Şu anki sembole hangi rakamın karşılık geldiğini ekrandaki kod tablosuna bakarak bulun.",
        "The code table stays the same for the entire task. The mapping never changes.": "Kod tablosu görev boyunca aynı kalır. Eşleştirmeler hiç değişmez.",
        "Respond as quickly as you can, using the number keys or the on-screen 1-4 keypad.": "Rakam tuşlarıyla ya da ekrandaki 1–4 düğmeleriyle olabildiğince hızlı yanıt verin.",
        "Respond as quickly as you can by tapping the on-screen 1-4 keypad beneath the symbol.": "Sembolün altındaki 1–4 düğmelerine dokunarak olabildiğince hızlı yanıt verin."
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Find the symbol in the code table and give the digit under it.": "Sembolü kod tablosunda bulun ve altındaki rakamı girin."
    })
} satisfies TaskRuntimeCopyEntry
