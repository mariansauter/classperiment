import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Perceptual Decision Task": "تکلیف تصمیم‌گیری ادراکی",
        "You will see a cloud of moving dots.": "توده‌ای از نقطه‌های متحرک ظاهر می‌شود.",
        "Some of the dots randomly jump around, but a portion of them are moving ": "بعضی از نقطه‌ها تصادفی به این سو و آن سو می‌پرند، ولی بخشی از آنها ",
        "together": "با هم",
        " either to the LEFT or to the RIGHT.": " به چپ یا به راست حرکت می‌کنند.",
        "Your task is to determine the main direction of the moving wind or flow as quickly and accurately as possible.": "به جهت اصلی حرکت پاسخ دهید، هرچه سریع‌تر و دقیق‌تر.",
        "Sometimes it will be very obvious.": "گاهی جهت کاملاً روشن است.",
        "Other times it will be very difficult to tell. Trust your gut.": "گاهی هم تشخیص آن خیلی سخت است. در این صورت به حس خود اعتماد کنید.",
        "← Left": "← چپ",
        "Right →": "راست →"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Answer the direction the dots move together in, left or right.": "به جهت حرکت مشترک نقطه‌ها پاسخ دهید: چپ یا راست."
    }),
    summary: section({
        "Accuracy / Coherence Unit": "دقت بر واحد انسجام",
        "Psychometric Slope (% Accuracy / % Coherence)": "شیب روان‌سنجی (درصد دقت بر درصد انسجام)",
        "5% Coherence": "انسجام 5%",
        "15% Coherence": "انسجام 15%",
        "30% Coherence": "انسجام 30%"
    })
} satisfies TaskRuntimeCopyEntry
