import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Digit Memory Span": "数字广度",
        // two sequences per length (2.0)
        "You will see short digit sequences, one digit at a time. Remember the digits and their order.": "屏幕上会逐个出现数字，组成简短的序列。请记住这些数字和它们的顺序。",
        "When the response field appears, enter the entire sequence using the on-screen buttons. Tap Delete last digit to correct a mistake. Tap Submit when you are ready.": "输入框出现后，用屏幕按钮输入整个序列。输错时点击“删除最后一位”。完成后点击“提交”。",
        "When the response field appears, enter the entire sequence using your keyboard or the on-screen buttons. Use Delete last digit or Backspace to correct a mistake. Press Submit or Enter when you are ready.": "输入框出现后，用键盘或屏幕按钮输入整个序列。输错时点击“删除最后一位”或按 Backspace 键。完成后点击“提交”或按 Enter 键。",
        "When time runs out, the sequence entered so far will be scored automatically. Please do not take notes. You will receive two different sequences at each length.": "时间用完后，已输入的序列会自动计入结果。请不要做笔记。每种长度有两个不同的序列。",
        "In one direction you enter the digits in the same order, in the other in reverse order. Each direction starts with a short practice sequence.": "一个方向按原顺序输入数字，另一个方向按相反顺序输入。每个方向开始时都有一个简短的练习序列。",
        "You enter the digits in the same order. A short practice sequence comes first.": "按原顺序输入数字。开始时有一个简短的练习序列。",
        "You enter the digits in reverse order. A short practice sequence comes first.": "按相反顺序输入数字。开始时有一个简短的练习序列。",
        // one sequence per length (1.0), as before v0.13.1
        "You will see short digit sequences one digit at a time.": "屏幕上会逐个出现数字，组成简短的序列。",
        "Some trials ask you to repeat them ": "看完后复述数字：有些试次按 ",
        "forward": "原顺序",
        "; others ask you to repeat them ": "，有些试次按 ",
        "backward": "相反顺序",
        "After each sequence, enter the digits using the on-screen keypad or your number keys, then tap ": "每个序列结束后，用屏幕上的数字键盘或键盘上的数字键输入数字，然后点击 ",
        "After each sequence, enter the digits by tapping the on-screen keypad, then tap ": "每个序列结束后，用屏幕上的数字键盘输入数字，然后点击 ",
        " or press ": " 或按 ",
        "Enter": "Enter 键",
        // matches the runner's Submit button label so the instructions
        // name the button the student will actually see
        "Submit": "提交"
    }, {
        "Total sequences: up to ": "序列总数：最多 "
    }),
    runner: section({
        "Enter the digits in the same order. Example: 4–1–8 becomes 4–1–8.": "按原顺序输入数字。例如：看到 4–1–8，输入 4–1–8。",
        "Enter the digits in reverse order. Example: 6–2 becomes 2–6.": "按相反顺序输入数字。例如：看到 6–2，输入 2–6。",
        "First a practice sequence. It is not scored.": "先做一个练习序列，不计入结果。",
        "Start practice": "开始练习",
        "Practice complete.": "练习完成。",
        "Start this direction": "开始这一方向",
        "Recall forward": "按原顺序复述",
        "Recall backward": "按相反顺序复述",
        "Same order as shown.": "与出现的顺序相同。",
        "Reverse order: the last digit first.": "顺序相反：先输入最后一个数字。",
        "Enter the entire sequence": "输入整个序列",
        "Delete last digit": "删除最后一位",
        "I do not remember": "不记得了",
        "Enter a sequence or choose I do not remember.": "请输入序列，或选择“不记得了”。",
        "Sequence complete – submit now or correct it.": "序列已输完，可以提交或修改。",
        "Time is up; response recorded.": "时间到，回答已记录。",
        "Paused.": "已暂停。",
        "The sequence was interrupted. A new sequence of the same length follows.": "序列中断了。接下来是一个相同长度的新序列。",
        "The sequence was interrupted again. This direction ends here.": "序列再次中断。这一方向到此结束。"
    }),
    summary: section({
        "Correct Sequences": "正确序列数",
        "Timeouts and Replacements": "超时与替换",
        "Correct by Length": "各长度的正确数",
        "no sequence correct": "没有一个序列正确",
        "longest length mastered": "已通过最长的序列",
        "not administered": "未进行",
        "incomplete: provisional": "未完成：暂定结果",
        "below ": "低于 ",
        "at least ": "至少 ",
        "Forward: ": "顺背： ",
        "Backward: ": "倒背： ",
        "Time ran out: ": "超时： ",
        "Replaced sequences: ": "替换的序列： "
    }, {
        " of ": " / "
    })
} satisfies TaskRuntimeCopyEntry
