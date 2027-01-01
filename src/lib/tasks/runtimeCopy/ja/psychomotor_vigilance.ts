import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Psychomotor Vigilance Task": "精神運動ビジランス課題",
        "Keep watching the center of the screen.": "視線を画面の中央に向けたままにしてください。",
        "After an unpredictable delay, a bright target will appear. Press ": "しばらくすると、明るい刺激が現れます。いつ現れるかは予測できません。現れたら、 ",
        "After an unpredictable delay, a bright target will appear. Tap either side button as quickly as you can.": "しばらくすると、明るい刺激が現れます。いつ現れるかは予測できません。現れたら、左右どちらかのボタンをできるだけ速くタップしてください。",
        " as quickly as you can.": " のキーをできるだけ速く押してください。",
        "Response Key": "回答キー",
        "[J] Respond": "[J] 反応する",
        "Tap either side button": "左右どちらかのボタンをタップ"
    }),
    runner: section({
        "Stay Ready": "準備して待ってください",
        "Respond": "反応する"
    }),
    summary: section({
        "Lapses": "反応の遅れ（ラプス）",
        "RT Variability": "RT のばらつき",
        "Slow Trials": "遅い試行",
        "RT ≥ 500ms": "RT ≥ 500 ms",
        "Short-Wait RT": "短い待ち時間の RT",
        "Wait < 2.5s": "待ち時間 < 2.5 s",
        "Long-Wait RT": "長い待ち時間の RT",
        "Wait ≥ 2.5s": "待ち時間 ≥ 2.5 s",
        "Wait-Time Effect": "待ち時間の効果",
        "Short − long wait": "短い待ち時間 − 長い待ち時間",
        "Vigilance Decrement": "ビジランス低下",
        "RT change per minute": "1 分あたりの RT の変化"
    })
} satisfies TaskRuntimeCopyEntry
