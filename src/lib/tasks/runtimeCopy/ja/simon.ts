import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Simon Task": "サイモン課題",
        "You will see a colored circle appear on either the left or right side of the screen.": "画面の左側か右側に、色のついた丸が現れます。",
        "Your task is to respond to the ": "答えるのは丸の ",
        "COLOR": "色",
        " of the circle as quickly and accurately as possible, while ignoring where it appears.": " です。できるだけ速く正確に答えてください。丸が現れる位置は無視してください。",
        " Blue": " 青",
        " Green": " 緑"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Blue → left, green → right, wherever the circle appears.": "丸がどこに現れても、青は左、緑は右です。"
    })
} satisfies TaskRuntimeCopyEntry
