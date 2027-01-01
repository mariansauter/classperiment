import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Mueller-Lyer Illusion": "ミュラー・リヤー錯視",
        "You will see two horizontal lines with different arrowhead patterns.": "両端の矢羽の形が異なる、2 本の水平な線が表示されます。",
        "Your task is to decide which ": "矢羽を除いた中央の線を見てください。答えるのは、 ",
        "central line looks longer": "どちらの線が長く見えるか",
        ", even when they are physically similar.": "です。実際の長さがほぼ同じときも、見えたとおりに答えてください。"
    }),
    runner: section({
        "Left": "左",
        "Right": "右"
    }),
    summary: section({
        "Illusion Strength": "錯視の強さ",
        "Chose the wings-out line as longer when both were equal": "長さが同じときに、矢羽が外に開いた線を長いと答えた割合",
        "Illusion vs. Reality": "錯視と実際の長さ",
        "Chose wings-out even when the wings-in line was truly longer": "矢羽が内向きの線のほうが実際に長いときにも、外に開いた線を選んだ割合"
    })
} satisfies TaskRuntimeCopyEntry
