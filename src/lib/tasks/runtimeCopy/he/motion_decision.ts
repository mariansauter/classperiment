import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Perceptual Decision Task": "מטלת החלטה תפיסתית",
        "You will see a cloud of moving dots.": "על המסך יופיע ענן של נקודות נעות.",
        "Some of the dots randomly jump around, but a portion of them are moving ": "חלק מהנקודות קופצות באקראי לכל עבר, וחלקן נעות ",
        "together": "יחד",
        " either to the LEFT or to the RIGHT.": " שמאלה או ימינה.",
        "Your task is to determine the main direction of the moving wind or flow as quickly and accurately as possible.": "ציינו מהר ובדיוק ככל האפשר מה הכיוון העיקרי של התנועה.",
        "Sometimes it will be very obvious.": "לפעמים הכיוון ברור מאוד.",
        "Other times it will be very difficult to tell. Trust your gut.": "לפעמים קשה מאוד להבחין בו. סמכו על התחושה שלכם.",
        "← Left": "שמאל ←",
        "Right →": "→ ימין"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Answer the direction the dots move together in, left or right.": "ציינו לאיזה כיוון הנקודות נעות יחד: שמאלה או ימינה."
    }),
    summary: section({
        "Accuracy / Coherence Unit": "דיוק ליחידת קוהרנטיות",
        "Psychometric Slope (% Accuracy / % Coherence)": "שיפוע פסיכומטרי (% דיוק / % קוהרנטיות)",
        "5% Coherence": "קוהרנטיות 5%",
        "15% Coherence": "קוהרנטיות 15%",
        "30% Coherence": "קוהרנטיות 30%"
    })
} satisfies TaskRuntimeCopyEntry
