import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section(
        {
            "Visual Search Task": "視覚探索課題",
            "You will see two boxes side-by-side filled with colored shapes.": "色のついた図形の入った枠が、左右に 2 つ並んで表示されます。",
            // segment-wise rewrite cannot move the German verb to the end
            // ("... den blauen Kreis zu finden"), so use the imperative
            "Your task is to find the ": "次の図形を見つけてください： ",
            "Exactly ONE of the boxes will contain a Blue Circle. Find it as quickly as possible without making mistakes.": "青い丸があるのは、どちらか 1 つの枠だけです。間違えないように、できるだけ速く見つけてください。",
            "Blue Circle": "青い丸",
            "The task starts with a short practice block of 6 trials.": "はじめに 6 試行の短い練習があります。"
        },
        {
            "Target is on Left": "ターゲットは左",
            "Target is on Right": "ターゲットは右",
            "(+6 practice)": "（ほかに練習 6 試行）"
        }
    ),
    runner: section({
        "Target is on Left": "ターゲットは左",
        "Target is on Right": "ターゲットは右"
    }),
    summary: section({
        "Feature Slope": "特徴探索の傾き",
        "Conj. Slope": "結合探索の傾き",
        "Gap Effect": "傾きの差",
        "ms/item": "ms/項目"
    })
} satisfies TaskRuntimeCopyEntry
