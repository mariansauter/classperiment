import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Mental Rotation (Letters)": "چرخش ذهنی (حروف)",
        "You will see a letter (e.g., R, F, G) that may be tilted at various angles.": "یک حرف (مثلاً R، F یا G) ظاهر می‌شود که ممکن است با زاویه‌های مختلف چرخانده شده باشد.",
        "Your task is to mentally rotate the letter back to upright and decide if it is a ": "حرف را در ذهن خود بچرخانید تا صاف بایستد. بعد مشخص کنید که این حرف ",
        " letter or a backward ": " است یا تصویر ",
        " letter.": " آن.",
        "Respond as accurately as you can, and quickly.": "تا جایی که می‌توانید دقیق پاسخ دهید و در عین حال سریع باشید.",
        "Mirror": "آینه‌ای"
    }),
    runner: section({
        "Normal": "عادی",
        "Mirror": "آینه‌ای"
    }),
    summary: section({
        "Rotation Slope": "شیب چرخش",
        "Increase in RT per degree of rotation": "افزایش زمان واکنش به ازای هر درجه چرخش",
        "ms/deg": "ms بر درجه",
        "RT by Angle (ms)": "زمان واکنش برحسب زاویه (ms)",
        "Errors by Angle (%)": "خطا برحسب زاویه (%)"
    })
} satisfies TaskRuntimeCopyEntry
