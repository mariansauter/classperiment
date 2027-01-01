import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Perceptual Decision Task": "مهمة القرار الإدراكي",
        "You will see a cloud of moving dots.": "تظهر سحابة من النقاط المتحركة.",
        "Some of the dots randomly jump around, but a portion of them are moving ": "تقفز بعض النقاط عشوائيًا، بينما تتحرك نقاط أخرى ",
        "together": "معًا",
        " either to the LEFT or to the RIGHT.": " إما إلى اليسار وإما إلى اليمين.",
        "Your task is to determine the main direction of the moving wind or flow as quickly and accurately as possible.": "حدد الاتجاه العام للحركة بأقصى سرعة ودقة ممكنة.",
        "Sometimes it will be very obvious.": "أحيانًا يكون الاتجاه واضحًا جدًا.",
        "Other times it will be very difficult to tell. Trust your gut.": "وأحيانًا يكون تحديده صعبًا جدًا. عندئذ اعتمد على إحساسك.",
        "← Left": "← يسار",
        "Right →": "يمين →"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Answer the direction the dots move together in, left or right.": "حدد الاتجاه الذي تتحرك فيه النقاط معًا: يسار أم يمين."
    }),
    summary: section({
        "Accuracy / Coherence Unit": "الدقة / وحدة التماسك",
        "Psychometric Slope (% Accuracy / % Coherence)": "الميل السيكومتري (% الدقة / % التماسك)",
        "5% Coherence": "تماسك 5%",
        "15% Coherence": "تماسك 15%",
        "30% Coherence": "تماسك 30%"
    })
} satisfies TaskRuntimeCopyEntry
