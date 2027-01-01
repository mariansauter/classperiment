import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Stimulus Quality": "وضوح المثير",
        "You will see either the digit ": "يظهر في كل محاولة الرقم ",
        " or ": " أو ",
        "Some digits will be clear and some will be visually degraded. Identify the digit as quickly and accurately as you can.": "بعض الأرقام واضح وبعضها غير واضح. حدد الرقم بأقصى سرعة ودقة ممكنة."
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "2 → left, 5 → right, however clear the digit looks.": "الرقم 2: يسار. الرقم 5: يمين. لا تهم درجة وضوح الرقم."
    })
} satisfies TaskRuntimeCopyEntry
