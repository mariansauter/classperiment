import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Attentional Blink": "注意瞬脱",
        "You will see a rapid stream of letters appearing one by one in the center of the screen.": "屏幕中央会快速地逐个出现一串字母。",
        "Hidden inside this stream of letters are ": "这串字母中藏着 ",
        "TWO NUMBERS (digits from 2-9)": "两个数字（2–9）",
        "Your task is to identify and remember these two numbers.": "请找出并记住这两个数字。",
        "After the stream finishes, you will be asked to enter the two numbers you saw using your keyboard or the on-screen touch keypad.": "字母放完后，用键盘或屏幕上的数字键盘输入看到的两个数字。",
        "After the stream finishes, you will be asked to enter the two numbers you saw by tapping the on-screen keypad.": "字母放完后，点击屏幕上的数字键盘，输入看到的两个数字。",
        "Example": "示例",
        "You would type the numbers ": "本例中，试次结束时应输入 ",
        "You would enter the numbers ": "本例中，试次结束时应输入 ",
        " and ": " 和 ",
        " at the end of the trial.": " 这两个数字。"
    }),
    runner: section({
        "What was the FIRST number?": "第一个数字是什么？",
        "What was the SECOND number?": "第二个数字是什么？",
        "Tap a digit or use the number keys 2-9.": "点击数字，或按数字键 2–9。",
        "First response: ": "第一个回答： "
    }),
    summary: section({
        "Blink Magnitude": "瞬脱量",
        "Magnitude of Attentional Blink": "注意瞬脱的大小",
        "T1 Detection": "T1 识别率",
        "Lag 8 ACC - Lag 2 ACC": "Lag 8 正确率 − Lag 2 正确率"
    })
} satisfies TaskRuntimeCopyEntry
