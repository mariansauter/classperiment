import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Mental Rotation (3D Objects)": "التدوير العقلي (أشكال ثلاثية الأبعاد 3D)",
        "You will see a pair of three-dimensional shapes.": "يظهر شكلان ثلاثيا الأبعاد.",
        "The shape on the right will be rotated. It might be the ": "الشكل على اليمين مُدار. قد يكون ",
        " object, just turned in space, or it might be a backward ": " لكن في وضع آخر، وقد يكون ",
        " of the shape on the left.": " للشكل على اليسار.",
        "Identify whether the two shapes are the SAME or MIRROR versions.": "حدد هل الشكلان متطابقان أم أن أحدهما صورة مرآوية للآخر.",
        "Respond as accurately as you can, and quickly.": "أجب بأكبر دقة ممكنة، وبسرعة أيضًا.",
        "Same Object": "متطابق",
        "Mirror Object": "صورة مرآوية"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Same if the right shape is only turned, Mirror if it is a mirror image.": "«متطابق» إذا كان الشكل على اليمين مُدارًا فقط، و«صورة مرآوية» إذا كان معكوسًا كما في المرآة."
    }),
    summary: section({
        "3D Rotation Slope": "ميل التدوير 3D",
        "Increase in RT per degree of rotation (Mental Rotation Engine Speed)": "الزيادة في زمن الرجع لكل درجة تدوير (سرعة التدوير العقلي)",
        "ms/deg": "ms/درجة",
        "RT by Disparity (ms)": "زمن الرجع حسب فرق الزاوية (ms)",
        "Errors by Disparity (%)": "الأخطاء حسب فرق الزاوية (%)"
    })
} satisfies TaskRuntimeCopyEntry
