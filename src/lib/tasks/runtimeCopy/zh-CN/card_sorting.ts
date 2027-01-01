import { section, type TaskRuntimeCopyEntry } from "../types"

// The card descriptions for screen readers (aria-labels of the key cards,
// the card to sort and the preview) are English sentences assembled in
// cardSortingLogic.ts; since v0.23 their German comes from the substring
// pairs of the runner below (cardSortingLogic.ts applies them for German, the
// DOM rewrite for a further language): one pair per description, because
// gender and plural depend on the whole phrase, and one per frame
export default {
    instructions: section({
        "Card Sorting": "卡片分类",
        "Four key cards lie in a row. Below them, one new card appears at a time.": "四张模板卡排成一行，下方每次出现一张新卡片。",
        "Put each new card on the key card where you think it belongs.": "把每张新卡片放到你认为它所属的模板卡上。",
        "We cannot tell you how to match the cards. After each card you only see whether you were right or wrong. Use that to get as many cards right as possible.": "卡片该怎样分类，这里不能告诉你。每放一张卡片，只会显示正确或错误。请利用这些反馈，尽可能多地放对卡片。",
        "Tap the key card.": "点击模板卡。",
        "Click the key card or press 1–4.": "点击模板卡，或按 1–4 键。",
        "Take your time: only correct sorting counts, not speed.": "不用着急：只看分类是否正确，不看速度。",
        "If you do not answer for ": "如果超过 ",
        " seconds, the next card appears.": " 秒没有回答，就会出现下一张卡片。",
        "In the practice round every card is identical to one key card. Put it on its twin.": "练习时，每张卡片都与某一张模板卡完全相同，把它放到那张模板卡上。",
        "At most ": "最多 ",
        " cards. The task ends on its own.": " 张卡片。任务会自动结束。"
    }),
    runner: section(
        {
            "Key cards": "模板卡",
            // the instructions say "richtig oder falsch"; the shared entry
            // (practice feedback of other tasks) says "Korrekt"
            "Correct": "正确",
            "Wrong": "错误",
            "No response": "未回答"
        },
        {
            // the frames: "Key card 2: two green stars", "Card to sort: one
            // red triangle", "Example: key cards one red triangle, two green
            // stars, three yellow crosses, four blue circles; card to sort:
            // two red circles" (the list joined with ", ")
            "Key card ": "模板卡 ",
            "Card to sort: ": "待分类的卡片： ",
            "Example: key cards ": "示例：模板卡 ",
            "; card to sort: ": "；待分类的卡片： ",
            // every card: number, colour and shape
            "one red triangle": "一个红色三角形",
            "two red triangles": "两个红色三角形",
            "three red triangles": "三个红色三角形",
            "four red triangles": "四个红色三角形",
            "one green triangle": "一个绿色三角形",
            "two green triangles": "两个绿色三角形",
            "three green triangles": "三个绿色三角形",
            "four green triangles": "四个绿色三角形",
            "one yellow triangle": "一个黄色三角形",
            "two yellow triangles": "两个黄色三角形",
            "three yellow triangles": "三个黄色三角形",
            "four yellow triangles": "四个黄色三角形",
            "one blue triangle": "一个蓝色三角形",
            "two blue triangles": "两个蓝色三角形",
            "three blue triangles": "三个蓝色三角形",
            "four blue triangles": "四个蓝色三角形",
            "one red star": "一个红色五角星",
            "two red stars": "两个红色五角星",
            "three red stars": "三个红色五角星",
            "four red stars": "四个红色五角星",
            "one green star": "一个绿色五角星",
            "two green stars": "两个绿色五角星",
            "three green stars": "三个绿色五角星",
            "four green stars": "四个绿色五角星",
            "one yellow star": "一个黄色五角星",
            "two yellow stars": "两个黄色五角星",
            "three yellow stars": "三个黄色五角星",
            "four yellow stars": "四个黄色五角星",
            "one blue star": "一个蓝色五角星",
            "two blue stars": "两个蓝色五角星",
            "three blue stars": "三个蓝色五角星",
            "four blue stars": "四个蓝色五角星",
            "one red cross": "一个红色十字",
            "two red crosses": "两个红色十字",
            "three red crosses": "三个红色十字",
            "four red crosses": "四个红色十字",
            "one green cross": "一个绿色十字",
            "two green crosses": "两个绿色十字",
            "three green crosses": "三个绿色十字",
            "four green crosses": "四个绿色十字",
            "one yellow cross": "一个黄色十字",
            "two yellow crosses": "两个黄色十字",
            "three yellow crosses": "三个黄色十字",
            "four yellow crosses": "四个黄色十字",
            "one blue cross": "一个蓝色十字",
            "two blue crosses": "两个蓝色十字",
            "three blue crosses": "三个蓝色十字",
            "four blue crosses": "四个蓝色十字",
            "one red circle": "一个红色圆形",
            "two red circles": "两个红色圆形",
            "three red circles": "三个红色圆形",
            "four red circles": "四个红色圆形",
            "one green circle": "一个绿色圆形",
            "two green circles": "两个绿色圆形",
            "three green circles": "三个绿色圆形",
            "four green circles": "四个绿色圆形",
            "one yellow circle": "一个黄色圆形",
            "two yellow circles": "两个黄色圆形",
            "three yellow circles": "三个黄色圆形",
            "four yellow circles": "四个黄色圆形",
            "one blue circle": "一个蓝色圆形",
            "two blue circles": "两个蓝色圆形",
            "three blue circles": "三个蓝色圆形",
            "four blue circles": "四个蓝色圆形"
        }
    ),
    summary: section({
        "Total Errors": "错误总数",
        // the label before the count ("No response: 3"; the colon is part of the text)
        "No response: ": "未回答： ",
        "Perseverative Errors": "持续性错误",
        "kept to a wrong rule": "仍沿用错误的规则",
        "Categories Completed": "完成分类数",
        "Cards to 1st Category": "完成第 1 个分类所用卡片数",
        "Lost the Rule": "未能维持规则",
        "error after a correct run": "连续正确后出错",
        "Cards Shown": "呈现的卡片数",
        "Errors per Category": "每个分类的错误数",
        "Color": "颜色",
        "Shape": "形状",
        "Number": "数量",
        "Completed categories only.": "只包括已完成的分类。",
        // results of version 1.0
        "Perseverative": "持续性"
    })
} satisfies TaskRuntimeCopyEntry
