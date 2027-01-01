import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    // the problems, the cards, the closing question, the result and the
    // panel come from the material in the device's language
    // (wasonSelectionMaterials.ts); these are the instructions and the
    // preview, verbatim from the specification (lower-case du)
    instructions: section({
        "Four cards, one rule": "四张卡片，一条规则",
        "You will see four cards and a rule, twice. Each time, think about which cards you would have to turn over to check the rule, and select exactly those. There is no time limit. Please work on your own, without searching the internet, and talk to others about it only after the shared explanation. Please stay on this page until you have finished. A short question follows at the end.": "接下来有两道题，每道题有四张卡片和一条规则。每次都想一想：要检验这条规则，必须翻开哪些卡片？只选择这些卡片。没有时间限制。请独立完成，不要上网搜索，统一讲解之后再和别人讨论。完成之前不要离开本页面。最后还有一个简短的问题。",
        "How to answer": "如何回答",
        "Tap or click the cards you want to select, then save your selection. You can deselect a card before saving.": "点击要选择的卡片，然后保存选择。保存之前可以取消已选的卡片。",
        "Problems: 2 and one short question": "题目：2 道，另有一个简短的问题"
    }),
    // the preview on the instructions page
    runner: section({
        "Two rules, four cards each": "两条规则，每条四张卡片",
        // the interface texts the material module holds (wasonSelectionMaterials.ts): German from here since v0.23; the problems' texts, the faces and the last question stay material
        "Problem 1 of 2": "题目 1 / 2",
        "Problem 2 of 2": "题目 2 / 2",
        "Tap or click a card to select it. Tap or click it again to deselect it.": "点击卡片即可选中，再次点击则取消选择。",
        "No card selected yet.": "还没有选择卡片。",
        "selected": "已选",
        "Save selection": "保存选择",
        "Skip this question": "跳过此题",
        "One last question": "最后一个问题",
        "Save answer": "保存回答",
        "Your answers have been saved.": "你的回答已保存。"
    }, {
        "Selected: ": "已选择： ",
        "Card: ": "卡片： ",
        "Card ": "卡片 "
    }),
    // the interface texts the material module holds (wasonSelectionMaterials.ts): German from here since v0.23; the problems' texts, the faces and the last question stay material
    summary: section({
        "Letter rule": "字母规则",
        "Drinks rule": "饮料规则",
        "Problem 1: letter rule": "题目 1：字母规则",
        "Problem 2: drinks rule": "题目 2：饮料规则",
        "Must be turned over": "必须翻开",
        "if there is an odd number on the back, the rule is broken.": "如果背面是奇数，就违反了规则。",
        "Not needed": "不必翻开",
        "the rule says nothing about cards with a consonant.": "规则没有提到写有辅音字母的卡片。",
        "even a consonant behind the 4 does not break the rule.": "即使 4 的背面是辅音字母，也不违反规则。",
        "if there is a vowel on the back, the rule is broken.": "如果背面是元音字母，就违反了规则。",
        "if the person is under 18, the rule is broken.": "如果这个人不满 18 岁，就违反了规则。",
        "someone who is not drinking beer cannot break this rule.": "不喝啤酒的人不可能违反这条规则。",
        "at 25 the person never breaks the rule, whatever they drink.": "这个人 25 岁，无论喝什么都不违反规则。",
        "if the person is drinking beer, the rule is broken.": "如果这个人喝的是啤酒，就违反了规则。",
        "Wason selection task": "Wason 选择任务",
        "You chose it.": "你选了这张卡片。",
        "You did not choose it.": "你没有选这张卡片。",
        "Matches the solution: yes": "与正确答案一致：是",
        "Matches the solution: no": "与正确答案一致：否",
        "You skipped this question.": "你跳过了此题。",
        "This answer does not count in the class results because the page was left, or the screen was locked, for a longer time during the problem.": "这道题的回答不计入全班结果，因为做题期间离开页面或锁屏的时间较长。",
        "This answer does not count in the class results because the page was left, or the screen was locked, for a longer time during problem 1.": "这道题的回答不计入全班结果，因为做题目 1 期间离开页面或锁屏的时间较长。",
        "Your answer on prior knowledge: ": "以前是否见过这类题： ",
        "Yes": "是",
        "No": "否",
        "Not sure": "不确定",
        "skipped": "已跳过",
        "Which cards can break the rule?": "哪些卡片可能违反规则？",
        "Show solution": "显示答案",
        "Hide solution": "隐藏答案",
        "Both rules have the same if-then form: if p, then q. Such a rule is broken only by a card with p on one side and not-q on the other. The drinks rule is also an obligation: the search is for rule breakers.": "两条规则的形式相同，都是“如果 p，那么 q”。只有一面是 p、另一面是非 q 的卡片，才会违反这样的规则。饮料规则同时还规定了人们应该怎么做：要找的是违反规则的人。"
    }, {
        "Card: ": "卡片： ",
        "Card ": "卡片 ",
        "Your selection: ": "你的选择： ",
        " · Needed: ": " · 必须翻开： "
    })
} satisfies TaskRuntimeCopyEntry
