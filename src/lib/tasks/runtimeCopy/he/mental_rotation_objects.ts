import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Mental Rotation (3D Objects)": "סיבוב מנטלי (גופים תלת־ממדיים)",
        "You will see a pair of three-dimensional shapes.": "על המסך יופיעו שתי צורות תלת־ממדיות.",
        "The shape on the right will be rotated. It might be the ": "הצורה שמימין מסובבת. ייתכן שזה ",
        " object, just turned in space, or it might be a backward ": " אחרי סיבוב במרחב, וייתכן שזו ",
        " of the shape on the left.": " של הצורה שמשמאל.",
        "Identify whether the two shapes are the SAME or MIRROR versions.": "החליטו אם שתי הצורות הן אותו גוף, או שאחת היא תמונת ראי של השנייה.",
        "Respond as accurately as you can, and quickly.": "הקפידו קודם כול על דיוק, והגיבו מהר.",
        "Same Object": "גוף זהה",
        "Mirror Object": "תמונת ראי"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Same if the right shape is only turned, Mirror if it is a mirror image.": "״זהה״ אם הצורה שמימין רק מסובבת, ״תמונת ראי״ אם היא הפוכה כמו במראה."
    }),
    summary: section({
        "3D Rotation Slope": "שיפוע סיבוב תלת־ממדי",
        "Increase in RT per degree of rotation (Mental Rotation Engine Speed)": "העלייה בזמן התגובה עם כל מעלה של סיבוב (מהירות הסיבוב המנטלי)",
        "ms/deg": "ms לכל מעלה",
        "RT by Disparity (ms)": "זמן תגובה לפי הפרש הזווית (ms)",
        "Errors by Disparity (%)": "טעויות לפי הפרש הזווית (%)"
    })
} satisfies TaskRuntimeCopyEntry
