import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German texts (lower-case du), keyed by the exact
// English strings of paired_associate_interference.tsx; the words of the
// pairs are stimuli and never keys here (tests/pairedAssociateInterference.test.ts
// checks both pools and every pair string).
export default {
    instructions: section({
        // the neutral title and the specification's intro, verbatim (lower-case du)
        "Remembering word pairs": "単語のペアを覚える",
        "In a moment you will see pairs of words, one pair at a time, for four seconds each. For each first word, remember the second word. There are two lists, one after the other. Afterwards you see the first word of a pair and type the second word: first for the first list, then for the second. If you are unsure, you may guess. Please do not take notes.": "これから、単語のペアが 1 組ずつ、それぞれ 4 秒間表示されます。1 つ目の単語と組になっている 2 つ目の単語を覚えてください。リストは 2 つあり、順番に表示されます。そのあと、ペアの 1 つ目の単語が表示されるので、2 つ目の単語を入力してください。先にリスト 1、次にリスト 2 について答えます。わからないときは、勘で答えてもかまいません。メモは取らないでください。",
        "First you practise with two word pairs.": "はじめに、2 組のペアで練習します。",
        "Keep this page in front while the word pairs are shown.": "単語のペアが表示されている間は、このページを前面に表示したままにしてください。",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "授業のセッションでは、解説と結果は、教員が表示の操作をしたあとに現れます。",
        "2 practice pairs, then two lists of 15 word pairs and 20 questions": "練習のペア 2 組、そのあと 15 組ずつのリスト 2 つと質問 20 問"
    }),
    runner: section({
        // the start screen: the specification's intro and its lines (lower-case du)
        "In a moment you will see pairs of words, one pair at a time, for four seconds each. For each first word, remember the second word. There are two lists, one after the other. Afterwards you see the first word of a pair and type the second word: first for the first list, then for the second. If you are unsure, you may guess. Please do not take notes.": "これから、単語のペアが 1 組ずつ、それぞれ 4 秒間表示されます。1 つ目の単語と組になっている 2 つ目の単語を覚えてください。リストは 2 つあり、順番に表示されます。そのあと、ペアの 1 つ目の単語が表示されるので、2 つ目の単語を入力してください。先にリスト 1、次にリスト 2 について答えます。わからないときは、勘で答えてもかまいません。メモは取らないでください。",
        "First you practise with two word pairs.": "はじめに、2 組のペアで練習します。",
        "Keep this page in front while the word pairs are shown.": "単語のペアが表示されている間は、このページを前面に表示したままにしてください。",
        "Please hold the phone upright: in landscape the on-screen keyboard covers the words.": "スマートフォンは縦向きに持ってください。横向きにすると、画面のキーボードで単語が隠れます。",
        "Start practice": "練習を始める",
        "Skip task": "課題をスキップ",
        // the progress lines
        "Practice · Pair ": "練習 · ペア ",
        " of 2": " / 2",
        "List 1 · Pair ": "リスト 1 · ペア ",
        "List 2 · Pair ": "リスト 2 · ペア ",
        " of 15": " / 15",
        "Practice · Question ": "練習 · 質問 ",
        "First list · Question ": "リスト 1 · 質問 ",
        "Second list · Question ": "リスト 2 · 質問 ",
        " of 10": " / 10",
        // the practice
        "Now two practice questions. You see the first word of a pair. Type the second word and confirm with Enter or “Next”.": "次は練習の質問が 2 問あります。ペアの 1 つ目の単語が表示されます。2 つ目の単語を入力し、Enter キーか「次へ」で確定してください。",
        "Start practice questions": "練習の質問を始める",
        "Second word": "2 つ目の単語",
        "Correct.": "正解",
        "The word was: ": "正しい単語： ",
        "The practice is over. The first list with 15 word pairs starts in a moment.": "練習が終わりました。まもなく、15 組のペアからなるリスト 1 が始まります。",
        "Start the first list": "リスト 1 を始める",
        "The practice was paused. Continue when you are ready.": "練習は一時停止中です。準備ができたら続けてください。",
        "Continue": "続ける",
        // the break and the lists
        "The first list is over. The second list with 15 word pairs starts in a moment. Remember these pairs too; later we will ask about both lists.": "リスト 1 が終わりました。まもなく、15 組のペアからなるリスト 2 が始まります。このリストのペアも覚えてください。あとで両方のリストについて質問します。",
        "Start the second list": "リスト 2 を始める",
        "The list was interrupted because the page was not in front. You can continue; your answers will then appear only in your own result, not in the class comparison.": "ページが表示されていなかったため、リストが中断されました。このまま続けることもできます。その場合、回答は自分の結果にだけ表示され、クラスとの比較には含まれません。",
        // the questions
        "Now we ask about the first list. You see the first word of a pair. Type the second word that went with it in the first list and confirm with Enter or “Next”. If it does not come to mind, choose “Don’t know”. You have twelve seconds for each question.": "ここからは、リスト 1 についての質問です。ペアの 1 つ目の単語が表示されます。リスト 1 で組になっていた 2 つ目の単語を入力し、Enter キーか「次へ」で確定してください。思い出せないときは「わからない」を選んでください。制限時間は 1 問につき 12 秒です。",
        "Questions about the first list": "リスト 1 についての質問",
        "Word from the first list": "リスト 1 の単語",
        "Now we ask about the second list. Each time, type the second word that went with it in the second list.": "ここからは、リスト 2 についての質問です。リスト 2 で組になっていた 2 つ目の単語を入力してください。",
        "Questions about the second list": "リスト 2 についての質問",
        "Word from the second list": "リスト 2 の単語",
        "Next": "次へ",
        "Don’t know": "わからない",
        "Type a word or choose “Don’t know”.": "単語を入力するか、「わからない」を選んでください。",
        "Only one word, please.": "入力できる単語は 1 つだけです。",
        "At most 40 characters.": "40 文字以内で入力してください。",
        "Time is up": "時間切れです",
        "This question was interrupted and is not scored.": "この質問は中断されたため、結果に含まれません。",
        // the final question and the closing line
        "One last question: did the second list contain words that had already been in the first list?": "最後の質問です。リスト 2 には、リスト 1 にもあった単語が含まれていましたか？",
        "Yes": "はい",
        "No": "いいえ",
        "Not sure": "わからない",
        "Save answer": "回答を保存",
        "Continue without answering": "回答せずに続ける",
        "Done. Thank you!": "これで終わりです。ありがとうございました。",
        // "End task" (the platform's EndTaskControl)
        "End task": "課題を終了",
        "End the task now? Your answers will then not be analysed.": "課題を終了しますか？　終了すると、回答は分析されません。",
        "Keep going": "続ける",
        "End": "終了",
        "The task will pause after this word pair.": "課題は、このペアのあとで一時停止します。",
        "The task will pause after this question.": "課題は、この質問のあとで一時停止します。"
    }),
    summary: section({
        // the own result (the specification's labels and explanation, lower-case du)
        "Your result": "自分の結果",
        "You skipped the task.": "課題をスキップしました。",
        "You ended the task early. Your answers were not analysed.": "課題を途中で終了しました。回答は分析されていません。",
        "A study list was interrupted; your answers are not part of the class comparison.": "リストの学習が中断されたため、回答はクラスとの比較に含まれません。",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "この端末では、この課題をすでに一度始めています。今回の回答は別に数えられ、クラスの結果には含まれません。",
        "First list asked": "リスト 1 についての質問",
        "Second list asked": "リスト 2 についての質問",
        "Cue word only in the first list": "手がかり語がリスト 1 だけにある",
        "Cue word also in the second list": "手がかり語がリスト 2 にもある",
        "Cue word only in the second list": "手がかり語がリスト 2 だけにある",
        "Cue word also in the first list": "手がかり語がリスト 1 にもある",
        " of ": " / ",
        "Retroactive interference": "逆向干渉",
        "Proactive interference": "順向干渉",
        "Answers from the other list": "もう一方のリストの単語を答えた数",
        "points": "ポイント",
        "not available": "計算できません",
        "This is how the task was built: ten cue words appeared in both lists, each time with a different second word – for you, for example, first “": "この課題のしくみは次のとおりです。10 語の手がかり語は両方のリストに現れ、組になる 2 つ目の単語はリストごとに違っていました。たとえば、リスト 1 では「",
        "”, then “": "」、リスト 2 では「",
        "”. Ten more cue words stood in only one of the two lists. When the second list disturbs remembering the first, this is called retroactive interference; when the first list disturbs remembering the second, proactive interference. A positive value means that you remembered fewer words for cue words from both lists. With five pairs per condition, every single answer moves your value by 20 points or more, so your value says nothing about your memory. Few correct answers are normal after seeing 30 pairs once.": "」でした。ほかの 10 語の手がかり語は、どちらか一方のリストだけに現れました。リスト 2 がリスト 1 の想起を妨げることを逆向干渉、リスト 1 がリスト 2 の想起を妨げることを順向干渉といいます。値が正のときは、両方のリストに現れた手がかり語のほうが、思い出せた単語が少なかったことを示します。1 つの条件には 5 組のペアしかないため、回答が 1 つ違うだけで値は 20 ポイント以上変わります。そのため、この値から自分の記憶力はわかりません。30 組のペアを 1 回見ただけなら、正答が少ないのは普通のことです。",
        // the projector's panel "Show the design" (rendered with this section)
        "Cue word": "手がかり語",
        "First list": "リスト 1",
        "Second list": "リスト 2",
        "Asked about": "質問の対象",
        "only in the first list": "リスト 1 のみ",
        "in both lists": "両方のリスト",
        "only in the second list": "リスト 2 のみ",
        "cue – word": "手がかり – 単語",
        "cue – word 1": "手がかり – 単語 1",
        "cue – word 2": "手がかり – 単語 2",
        "first list": "リスト 1",
        "second list": "リスト 2",
        "Example of a cue word in both lists: “": "両方のリストに現れる手がかり語の例：リスト 1 では「",
        "” in the first list, “": "」、リスト 2 では「",
        "” in the second.": "」。",
        "Five cue words in each row; every cue word was asked once. Retroactive interference: rows 1 minus 2. Proactive interference: rows 3 minus 4.": "各行に手がかり語が 5 語あり、どの手がかり語も 1 回だけ質問されました。逆向干渉：1 行目 − 2 行目。順向干渉：3 行目 − 4 行目。"
    })
} satisfies TaskRuntimeCopyEntry
