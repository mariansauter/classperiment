import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Mental Rotation (3D Objects)": "چرخش ذهنی (شکل‌های سه‌بعدی)",
        "You will see a pair of three-dimensional shapes.": "دو شکل سه‌بعدی کنار هم ظاهر می‌شوند.",
        "The shape on the right will be rotated. It might be the ": "شکل سمت راست چرخانده شده است. این شکل یا ",
        " object, just turned in space, or it might be a backward ": " شکل است که فقط در فضا چرخیده، یا ",
        " of the shape on the left.": " شکل سمت چپ.",
        "Identify whether the two shapes are the SAME or MIRROR versions.": "مشخص کنید که دو شکل یکسان هستند یا یکی تصویر آینه‌ای دیگری است.",
        "Respond as accurately as you can, and quickly.": "تا جایی که می‌توانید دقیق پاسخ دهید و در عین حال سریع باشید.",
        "Same Object": "همان شکل",
        "Mirror Object": "شکل آینه‌ای"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Same if the right shape is only turned, Mirror if it is a mirror image.": "اگر شکل سمت راست فقط چرخیده است، «همان شکل»؛ اگر تصویر آینه‌ای است، «شکل آینه‌ای»."
    }),
    summary: section({
        "3D Rotation Slope": "شیب چرخش سه‌بعدی",
        "Increase in RT per degree of rotation (Mental Rotation Engine Speed)": "افزایش زمان واکنش به ازای هر درجه چرخش (سرعت چرخش ذهنی)",
        "ms/deg": "ms بر درجه",
        "RT by Disparity (ms)": "زمان واکنش برحسب اختلاف زاویه (ms)",
        "Errors by Disparity (%)": "خطا برحسب اختلاف زاویه (%)"
    })
} satisfies TaskRuntimeCopyEntry
