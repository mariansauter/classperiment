import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction and its
// addition, the pause line, the end sentence, the empty text, the type
// names, the table headers) in lower-case du; the rest drafted for
// review. The decks carry no words; numbers are formatted by the page.
export default {
    instructions: section({
        // the specification's neutral title
        "Four Decks": "四副牌",
        // the specification's instruction, verbatim
        "You start with 2,000 points. Choose one of the four decks 100 times. Each draw brings points and can also cost points. Try to have as many points as possible at the end. On every draw you can freely decide which deck you choose.": "开始时有 2,000 分。每次从四副牌中选一副，共选 100 次。每次抽牌都会得分，也可能同时扣分。争取最后的得分尽可能高。每次都可以自由决定选哪一副。",
        // the specification's addition, verbatim
        "The points are hypothetical. A low score has no consequences. The four decks stay available; their rules do not change during your participation.": "这些分数是假想的，得分低没有任何后果。四副牌始终可选，任务期间它们的规则不变。",
        "F, G, H and J choose decks 1 to 4 from left to right; you can also tap or click a deck. After each choice you first see the gain, then the whole result with your new score.": "F、G、H、J 键从左到右对应第 1 到第 4 副牌；也可以直接点击牌。每次选择后，先显示收益，再显示完整结果和新的得分。",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "在课堂场次中，老师公布后才会显示讲解和结果。",
        "2 practice draws, then 100 decisions; about 8–12 minutes, longer at your own pace": "2 次练习抽牌，然后 100 次决定；约 8–12 分钟，做得慢一些会更久"
    }),
    runner: section({
        // the progress ("Entscheidung 17 von 100") and the score; also the example screen
        "Decision ": "决定 ",
        " of 100": " / 100",
        "Score ": "得分 ",
        // the start screen
        "First, two practice draws from a separate practice deck. They are not scored.": "先从一副单独的练习牌中抽两次，不计入结果。",
        "In the practice, F, G, H or J or a click on the practice deck draws a card.": "练习时，按 F、G、H、J 中任意一个键，或点击练习牌，即可抽牌。",
        "In the practice, tap the practice deck.": "练习时，点击练习牌。",
        "Start two practice draws": "开始两次练习抽牌",
        // after a reload
        "Your decisions so far are saved. The task continues where you left off.": "之前的决定已保存。任务从中断的地方继续。",
        // the practice
        "Practice draw ": "练习抽牌 ",
        " of 2": " / 2",
        "Practice score ": "练习得分 ",
        "Practice": "练习",
        "Practice deck": "练习牌",
        // a deck's name for screen readers ("Stapel 2")
        "Deck ": "牌堆 ",
        // the keys under the practice deck
        "F G H J": "F G H J",
        // the feedback (the specification's steps)
        "Shown again after an interruption": "中断后重新显示",
        "Gain ": "收益 ",
        "Gain": "收益",
        "Extra loss": "额外损失",
        "Change": "变化",
        "New practice score": "新的练习得分",
        "New score": "新的得分",
        // the specification's line after 30 s without a choice
        "Do you need a break? You can continue here.": "需要休息吗？可以从这里继续。",
        // the whole result for screen readers
        ", extra loss ": "，额外损失 ",
        ", change ": "，变化 ",
        ", new practice score ": "，新的练习得分 ",
        ", new score ": "，新的得分 ",
        // the screen after the practice
        "Now the task begins with 2,000 points and four new decks.": "现在任务正式开始，起始为 2,000 分，有四副新的牌。",
        "The practice deck tells you nothing about the four new decks.": "练习牌的情况与这四副新的牌无关。",
        "F, G, H and J choose decks 1 to 4 from left to right; you can also click a deck.": "F、G、H、J 键从左到右对应第 1 到第 4 副牌；也可以直接点击牌。",
        "Tap a deck to choose it.": "点击一副牌即可选择。",
        "Start 100 decisions": "开始 100 次决定",
        // the specification's sentence after an end
        "Your decisions so far have been recorded. The full learning comparison needs 100 decisions.": "已有的决定已记录。完整的学习比较需要 100 次决定。",
        "Done. Thank you.": "已完成，谢谢。",
        // the specification's button and the drafted dialog
        "End task": "结束任务",
        "End the task now? Your decisions so far are kept, but the full learning comparison needs 100 decisions.": "现在结束任务？已有的决定会保留，但完整的学习比较需要 100 次决定。",
        "Continue": "继续",
        "The question to end the task follows after this feedback.": "本次反馈结束后会询问是否结束任务。"
    }),
    summary: section({
        // the colon that code puts after a number or a name ("Block 1: 8 of 20", "Deck 2: C") is a text of
        // its own, so a language can write it with a space before it (French)
        ": ": "： ",
        // the task's name after the reveal (no IGT on the students' side)
        "Four decks: learning from gains and losses": "四副牌：从收益和损失中学习",
        // the specification's sentence
        "Your decisions so far have been recorded. The full learning comparison needs 100 decisions.": "已有的决定已记录。完整的学习比较需要 100 次决定。",
        "This run follows an earlier start on this device in this session. It is counted apart and is not part of the class results.": "在本场次中，本设备之前已开始过此任务。这一次单独计数，不计入全班结果。",
        // the own decks with their types (the specification's type names)
        "Your four decks": "你的四副牌",
        "Each deck had one of four point schedules. Positions and schedules stayed the same for all 100 decisions.": "四副牌各有一种计分规则。在全部 100 次决定中，牌的位置和计分规则都不变。",
        "Deck ": "牌堆 ",
        "A: frequent losses, unfavourable": "A：损失频繁，不利",
        "B: rare large loss, unfavourable": "B：损失少见但很大，不利",
        "C: frequent small losses, favourable": "C：损失频繁但很小，有利",
        "D: rare medium loss, favourable": "D：损失少见，大小中等，有利",
        "Gain per draw ": "每次抽牌的收益 ",
        " · extra losses in ten draws ": " · 每十次抽牌的额外损失 ",
        " · net per ten draws ": " · 每十次抽牌的净收益 ",
        "Your choices: ": "你的选择次数： ",
        " of ": " / ",
        // the own curve
        "Your choices from C and D per block": "各区组中选择 C 和 D 的次数",
        "Your share of choices from C and D per block": "各区组中选择 C 和 D 的比例",
        "Block ": "区组 ",
        " from C or D": " 次选择 C 或 D",
        " (incomplete block)": " （区组未完成）",
        "Show your incomplete curve": "显示未完成的曲线",
        "Incomplete: only blocks with all 20 decisions have a share. This curve is in no class figure.": "未完成：只有做满 20 次决定的区组才有比例。这条曲线不出现在任何全班的图中。",
        // the tiles
        "Block 5 minus block 1": "区组 5 − 区组 1",
        "percentage points": "百分点",
        "share of choices from C and D": "选择 C 和 D 的比例",
        "Net choice score": "净选择分数",
        "choices from C and D minus A and B, from −100 to +100": "选择 C 和 D 的次数减去选择 A 和 B 的次数，范围 −100 到 +100",
        "Final score": "最终得分",
        "game points": "分",
        "after ": "完成 ",
        " decisions": " 次决定后",
        " decision": " 次决定后",
        "Extra losses": "额外损失",
        "in ": "出现于 ",
        " draws": " 次抽牌",
        " draw": " 次抽牌",
        "Switches": "换选另一副牌的次数",
        "between consecutive decisions": "相邻两次决定之间",
        "These values describe this one run. Single gains and the final total can turn out favourable or unfavourable by chance; they are not a diagnosis or a grade.": "这些数值只反映这一次的情况。单次收益和最终总分可能碰巧偏高或偏低；它们既不是诊断，也不是成绩。",
        // the projector's panel after the reveal (the specification's table headers)
        "Every student had the four deck types at their own positions 1 to 4 (24 balanced orders); their personal result shows their own. Within every ten draws from a deck the extra losses came in a random order.": "四类牌在位置 1 到 4 上的排列因人而异（24 种顺序，相互平衡）；个人结果显示本人的排列。每副牌每抽十次为一组，组内额外损失的顺序是随机的。",
        "Type": "类型",
        "Gain on every draw": "每次抽牌的收益",
        "Extra losses in ten own draws": "同一副牌每十次抽牌的额外损失",
        "Net / ten draws": "每十次抽牌的净收益",
        "Mean net / draw over a full cycle": "完整周期内每次抽牌的平均净收益",
        "Always A or always B: ": "始终选 A 或始终选 B： ",
        " points after 100 draws; always C or always D: ": " 分（100 次抽牌后）；始终选 C 或始终选 D： ",
        " points (start: ": " 分（起始： "
    })
} satisfies TaskRuntimeCopyEntry
