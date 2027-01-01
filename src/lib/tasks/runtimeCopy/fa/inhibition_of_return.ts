import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Inhibition of Return": "بازداری بازگشت",
        "▲ Up": "▲ بالا",
        "▼ Down": "▼ پایین",
        "You will see three boxes on the screen. Keep your eyes on the center box.": "سه کادر در صفحه ظاهر می‌شوند. در تمام مدت به کادر وسط نگاه کنید.",
        "One of the outer boxes will briefly flash (the cue). ": "یکی از دو کادر کناری یک لحظه روشن می‌شود (نشانه). ",
        "Ignore the flash": "به این درخشش توجه نکنید",
        "Shortly after the flash, a triangle (the target) appears in the left or the right box, pointing up or down.": "کمی بعد از درخشش، در کادر چپ یا کادر راست مثلثی (هدف) ظاهر می‌شود که رو به بالا یا رو به پایین است.",
        "Respond as quickly as possible to the direction of the triangle; the box it appears in does not matter.": "هرچه سریع‌تر به جهت مثلث پاسخ دهید. مهم نیست که مثلث در کدام کادر است."
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Answer the direction of the triangle; ignore the flash and the box.": "به جهت مثلث پاسخ دهید. به درخشش و کادر توجه نکنید."
    }),
    summary: section({
        // established term, kept as-is in German
        "Inhibition of Return (IOR)": "بازداری بازگشت (IOR)",
        "Time relative difference (Cued vs Uncued)": "تفاوت زمان واکنش (هدف در جای نشانه یا در جای دیگر)",
        "Cued RT - Uncued RT": "جای نشانه − جای دیگر",
        "Uncued RT": "زمان واکنش (جای دیگر)",
        "Cued RT": "زمان واکنش (جای نشانه)",
        "(Slower)": "(کندتر)"
    })
} satisfies TaskRuntimeCopyEntry
