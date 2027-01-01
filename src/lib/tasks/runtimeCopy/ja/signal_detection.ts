import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Signal Detection Task": "信号検出課題",
        "You will see a square patch of visual static or noise, like an untuned television.": "正方形の中に、テレビの砂嵐のようなノイズが表示されます。",
        "On some trials, a very faint ": "一部の試行では、ノイズの中央に、ごく薄い ",
        " will be hidden in the center of the noise. On other trials, it is just pure noise.": " が隠れています。それ以外の試行では、ノイズだけが表示されます。",
        "Your task is to detect whether the target signal was PRESENT or ABSENT.": "ターゲットの信号があったか、なかったかを答えてください。",
        "Example: the target at high visibility.": "例：ターゲットをはっきり見えるようにしたもの。",
        "← Noise Only": "← ノイズのみ",
        "Signal Present →": "信号あり →"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "A faint circle in the center → Signal, only noise → Noise.": "中央に薄い丸があれば「信号あり」、ノイズだけなら「ノイズのみ」です。"
    }),
    summary: section(
        {
            "Sensitivity (d-prime)": "感度（d′）",
            "Criterion (c)": "判断基準（c）"
        },
        {
            "Hit Rate: ": "ヒット率： ",
            "FA Rate: ": "誤警報率： "
        }
    )
} satisfies TaskRuntimeCopyEntry
