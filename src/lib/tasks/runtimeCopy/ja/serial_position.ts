import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Remembering Words": "単語を覚える",
        "You will see words one at a time. Remember as many as you can. You then have ": "単語が 1 つずつ表示されます。できるだけ多く覚えてください。そのあとの ",
        " seconds to enter the words you remember, in any order. Type one word and press Enter or tap Add. Your entries remain visible and can be removed and entered again until time runs out. Recall only words from the most recent list. Please do not take notes. First, practise the input with three words.": " 秒間で、覚えている単語を好きな順番で入力します。単語を 1 つ入力するたびに、Enter キーを押すか、「追加」をタップしてください。入力した単語は表示されたままで、時間内なら削除して入力し直すことができます。入力するのは、直前のリストの単語だけです。メモは取らないでください。はじめに、3 つの単語で入力の練習をします。",
        "One list of 15 words": "15 語のリスト 1 つ",
        "Two lists of 15 words": "15 語のリスト 2 つ",
        // v0.20.9: the filler task for every student
        "After the last word of each list, you first count backwards in threes for 30 seconds. Then you enter the words.": "各リストの最後の単語のあと、まず 30 秒間、ある数から 3 ずつ引いていきます。そのあとで単語を入力します。",
        "Violin": "Violin",
        "Enter one word": "単語を 1 つ入力",
        "Add": "追加"
    }),
    runner: section({
        "First, practise the input with three words.": "はじめに、3 つの単語で入力の練習をします。",
        "Practise input": "入力を練習する",
        // v0.20.9: the filler task
        "After the words you count backwards in threes for a moment, one number per entry. Then you enter the words.": "単語のあと、少しの間、ある数から 3 ずつ引いていきます。1 回に 1 つの数を入力してください。そのあとで単語を入力します。",
        "Count backwards in threes from this number.": "この数から 3 ずつ引いていってください。",
        "Type one number and press Enter or tap Add.": "数を 1 つ入力するたびに、Enter キーを押すか、「追加」をタップしてください。",
        "Your next number": "次の数",
        "Number": "数",
        "After each list you count backwards in threes for 30 seconds, then you enter the words.": "各リストのあと、30 秒間、ある数から 3 ずつ引いていきます。そのあとで単語を入力します。",
        // the example word of the preview (in neither pool)
        "Violin": "Violin",
        "Practice": "練習",
        "List ": "リスト ",
        " of ": " / ",
        "Which words do you remember?": "どの単語を覚えていますか？",
        "Which words do you remember from this list?": "このリストの単語のうち、どれを覚えていますか？",
        "Enter one word": "単語を 1 つ入力",
        "Add": "追加",
        "Your entries": "入力した単語",
        "Remove entry": "入力した単語を削除",
        "Added: ": "追加しました： ",
        "Time is up. Your entries have been recorded.": "時間切れです。入力した内容は記録されました。",
        "Please enter one word per entry.": "1 回に入力できる単語は 1 つです。",
        "At most 40 characters per entry.": "1 回に入力できるのは 40 文字までです。",
        "You have already added this entry.": "この単語はすでに追加されています。",
        "Input limit reached: 40 entries.": "入力の上限（40 件）に達しました。",
        "The practice is over. Now the words to remember follow.": "練習が終わりました。次は、覚える単語が表示されます。",
        "Start the list": "リストを始める",
        "Start the two lists": "2 つのリストを始める",
        "The next list will begin shortly. Remember the new words.": "まもなく次のリストが始まります。新しい単語を覚えてください。"
    }),
    summary: section({
        "Words recalled": "思い出した単語",
        "of 15": "/ 15",
        "of 30": "/ 30",
        "run incomplete": "課題は未完了",
        "List 1": "リスト 1",
        "List 2": "リスト 2",
        "Position effects": "系列位置効果",
        "Other entries": "そのほかの入力",
        "From the other list: ": "もう一方のリストの単語： ",
        "On neither list: ": "どちらのリストにもない単語： ",
        "recalled": "思い出した単語",
        "Primacy:": "初頭効果：",
        "Recency:": "新近性効果：",
        "pts": "ポイント",
        "Show the lists": "リストを表示",
        "Recalled words are marked; other entries are counted but not kept.": "思い出した単語に印がついています。そのほかの入力は、数だけを数え、内容は保存していません。",
        // v0.20.9: the filler task, in sessions with the setting
        "Before each recall you counted backwards in threes for 30 seconds.": "この回では、単語を入力する前に毎回、30 秒間、ある数から 3 ずつ引いていきました。",
        "In this run you entered the words right after each list, without counting backwards.": "この回では、引き算はせずに、各リストのすぐあとに単語を入力しました。"
    })
} satisfies TaskRuntimeCopyEntry
