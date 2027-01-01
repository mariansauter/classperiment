import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Mueller-Lyer Illusion": "Müller-Lyer 错觉",
        "You will see two horizontal lines with different arrowhead patterns.": "屏幕上会出现两条横线，两端的箭头形状不同。",
        "Your task is to decide which ": "请判断 ",
        "central line looks longer": "哪条横线看起来更长",
        ", even when they are physically similar.": "。两条线的实际长度可能差不多。"
    }),
    runner: section({
        "Left": "左",
        "Right": "右"
    }),
    summary: section({
        "Illusion Strength": "错觉强度",
        "Chose the wings-out line as longer when both were equal": "两线等长时，认为箭羽向外的线更长",
        "Illusion vs. Reality": "错觉与实际",
        "Chose wings-out even when the wings-in line was truly longer": "箭羽向内的线实际更长，仍选了箭羽向外的线"
    })
} satisfies TaskRuntimeCopyEntry
