import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Simon Task": "تکلیف سایمون",
        "You will see a colored circle appear on either the left or right side of the screen.": "یک دایره رنگی در طرف چپ یا راست صفحه ظاهر می‌شود.",
        "Your task is to respond to the ": "به ",
        "COLOR": "رنگ",
        " of the circle as quickly and accurately as possible, while ignoring where it appears.": " دایره پاسخ دهید، هرچه سریع‌تر و دقیق‌تر. جای دایره مهم نیست.",
        " Blue": " آبی",
        " Green": " سبز"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Blue → left, green → right, wherever the circle appears.": "آبی: چپ، سبز: راست. جای دایره مهم نیست."
    })
} satisfies TaskRuntimeCopyEntry
