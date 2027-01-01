import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section(
        {
            "Visual Search Task": "视觉搜索任务",
            "You will see two boxes side-by-side filled with colored shapes.": "屏幕上会并排出现两个方框，里面有许多彩色图形。",
            // segment-wise rewrite cannot move the German verb to the end
            // ("... den blauen Kreis zu finden"), so use the imperative
            "Your task is to find the ": "请找出 ",
            "Exactly ONE of the boxes will contain a Blue Circle. Find it as quickly as possible without making mistakes.": "蓝色圆形只出现在其中一个方框里。在不出错的前提下，尽快找到它。",
            "Blue Circle": "蓝色圆形",
            "The task starts with a short practice block of 6 trials.": "开始时有一个简短的练习区组，共 6 个试次。"
        },
        {
            "Target is on Left": "目标在左",
            "Target is on Right": "目标在右",
            "(+6 practice)": "（+6 个练习试次）"
        }
    ),
    runner: section({
        "Target is on Left": "目标在左",
        "Target is on Right": "目标在右"
    }),
    summary: section({
        "Feature Slope": "特征搜索斜率",
        "Conj. Slope": "联合搜索斜率",
        "Gap Effect": "斜率差",
        "ms/item": "ms/项目"
    })
} satisfies TaskRuntimeCopyEntry
