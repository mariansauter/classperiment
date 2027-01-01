import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Flanker Task": "مهمة فلانكر",
        "You will see a row of 5 arrows on the screen.": "يظهر على الشاشة صف من 5 أسهم.",
        "Your task is to identify the direction of the ": "حدد اتجاه ",
        " as quickly and accurately as possible, ignoring the flanking arrows on the outside.": " بأقصى سرعة ودقة ممكنة، وتجاهل الأسهم الجانبية.",
        "CENTER arrow": "السهم الأوسط",
        "← Left": "← يسار",
        "Right →": "يمين →"
    }),
    runner: section({
        "← Left": "← يسار",
        "Right →": "يمين →"
    })
} satisfies TaskRuntimeCopyEntry
