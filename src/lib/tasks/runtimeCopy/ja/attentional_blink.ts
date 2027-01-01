import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Attentional Blink": "注意の瞬き",
        "You will see a rapid stream of letters appearing one by one in the center of the screen.": "画面の中央に、文字が 1 つずつ次々と表示されます。",
        "Hidden inside this stream of letters are ": "この文字の並びの中に隠れているのは ",
        "TWO NUMBERS (digits from 2-9)": "2 つの数字（2〜9）",
        "Your task is to identify and remember these two numbers.": "この 2 つの数字を見つけて、覚えてください。",
        "After the stream finishes, you will be asked to enter the two numbers you saw using your keyboard or the on-screen touch keypad.": "文字の表示が終わったら、見えた 2 つの数字を、キーボードか画面の数字ボタンで入力してください。",
        "After the stream finishes, you will be asked to enter the two numbers you saw by tapping the on-screen keypad.": "文字の表示が終わったら、見えた 2 つの数字を、画面の数字ボタンをタップして入力してください。",
        "Example": "例",
        "You would type the numbers ": "この例で最後に入力する数字は ",
        "You would enter the numbers ": "この例で最後に入力する数字は ",
        " and ": " と ",
        " at the end of the trial.": " です。"
    }),
    runner: section({
        "What was the FIRST number?": "1 つ目の数字は何でしたか？",
        "What was the SECOND number?": "2 つ目の数字は何でしたか？",
        "Tap a digit or use the number keys 2-9.": "数字をタップするか、数字キー 2〜9 を使ってください。",
        "First response: ": "1 つ目の回答： "
    }),
    summary: section({
        "Blink Magnitude": "瞬きの大きさ",
        "Magnitude of Attentional Blink": "注意の瞬きの大きさ",
        "T1 Detection": "T1 検出率",
        "Lag 8 ACC - Lag 2 ACC": "正答率：ラグ 8 − ラグ 2"
    })
} satisfies TaskRuntimeCopyEntry
