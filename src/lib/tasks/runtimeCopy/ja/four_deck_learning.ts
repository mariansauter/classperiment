import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction and its
// addition, the pause line, the end sentence, the empty text, the type
// names, the table headers) in lower-case du; the rest drafted for
// review. The decks carry no words; numbers are formatted by the page.
export default {
    instructions: section({
        // the specification's neutral title
        "Four Decks": "4 つの山札",
        // the specification's instruction, verbatim
        "You start with 2,000 points. Choose one of the four decks 100 times. Each draw brings points and can also cost points. Try to have as many points as possible at the end. On every draw you can freely decide which deck you choose.": "最初の持ち点は 2,000 ポイントです。4 つの山札から 1 つを選んで、カードを引いてください。これを 100 回繰り返します。引くたびにポイントがもらえますが、同時にポイントを失うこともあります。最後の持ち点ができるだけ多くなるようにしてください。どの山札を選ぶかは、毎回自由に決められます。",
        // the specification's addition, verbatim
        "The points are hypothetical. A low score has no consequences. The four decks stay available; their rules do not change during your participation.": "ポイントは仮のものです。持ち点が少なくても、何も影響はありません。4 つの山札は最後まで選べます。山札のルールは、課題の途中で変わりません。",
        "F, G, H and J choose decks 1 to 4 from left to right; you can also tap or click a deck. After each choice you first see the gain, then the whole result with your new score.": "F、G、H、J の各キーが、左から順に山札 1〜4 に対応します。山札をタップまたはクリックして選ぶこともできます。選ぶたびに、まずもらえたポイントが表示され、次に全体の結果と新しい持ち点が表示されます。",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "授業のセッションでは、解説と結果は、教員が表示の操作をしたあとに現れます。",
        "2 practice draws, then 100 decisions; about 8–12 minutes, longer at your own pace": "練習 2 回、本番 100 回の選択。約 8〜12 分（自分のペースで進めるため、長くなることもあります）"
    }),
    runner: section({
        // the progress ("Entscheidung 17 von 100") and the score; also the example screen
        "Decision ": "選択 ",
        " of 100": " / 100",
        "Score ": "持ち点 ",
        // the start screen
        "First, two practice draws from a separate practice deck. They are not scored.": "はじめに、練習用の山札から 2 回カードを引きます。練習は結果に含まれません。",
        "In the practice, F, G, H or J or a click on the practice deck draws a card.": "練習では、F、G、H、J のどのキーを押しても、練習用の山札をクリックしても、カードを引けます。",
        "In the practice, tap the practice deck.": "練習では、練習用の山札をタップしてください。",
        "Start two practice draws": "練習を始める（2 回）",
        // after a reload
        "Your decisions so far are saved. The task continues where you left off.": "これまでの選択は保存されています。中断したところから続きます。",
        // the practice
        "Practice draw ": "練習 ",
        " of 2": " / 2",
        "Practice score ": "練習の持ち点 ",
        "Practice": "練習",
        "Practice deck": "練習用の山札",
        // a deck's name for screen readers ("Stapel 2")
        "Deck ": "山札 ",
        // the keys under the practice deck
        "F G H J": "F G H J",
        // the feedback (the specification's steps)
        "Shown again after an interruption": "中断のあとの再表示",
        "Gain ": "獲得 ",
        "Gain": "獲得",
        "Extra loss": "追加の損失",
        "Change": "増減",
        "New practice score": "練習の新しい持ち点",
        "New score": "新しい持ち点",
        // the specification's line after 30 s without a choice
        "Do you need a break? You can continue here.": "必要なら休憩してください。ここから続けられます。",
        // the whole result for screen readers
        ", extra loss ": "、追加の損失 ",
        ", change ": "、増減 ",
        ", new practice score ": "、練習の新しい持ち点 ",
        ", new score ": "、新しい持ち点 ",
        // the screen after the practice
        "Now the task begins with 2,000 points and four new decks.": "ここから本番です。持ち点 2,000 ポイントと、4 つの新しい山札で始まります。",
        "The practice deck tells you nothing about the four new decks.": "練習用の山札は、4 つの新しい山札の手がかりにはなりません。",
        "F, G, H and J choose decks 1 to 4 from left to right; you can also click a deck.": "F、G、H、J の各キーが、左から順に山札 1〜4 に対応します。山札をクリックして選ぶこともできます。",
        "Tap a deck to choose it.": "山札をタップして選んでください。",
        "Start 100 decisions": "100 回の選択を始める",
        // the specification's sentence after an end
        "Your decisions so far have been recorded. The full learning comparison needs 100 decisions.": "これまでの選択は記録されました。学習による変化を比べるには、100 回の選択がすべて必要です。",
        "Done. Thank you.": "これで終わりです。ありがとうございました。",
        // the specification's button and the drafted dialog
        "End task": "課題を終了",
        "End the task now? Your decisions so far are kept, but the full learning comparison needs 100 decisions.": "課題を終了しますか？　これまでの選択は残りますが、学習による変化を比べるには、100 回の選択がすべて必要です。",
        "Continue": "続ける",
        "The question to end the task follows after this feedback.": "終了の確認は、この結果の表示のあとに現れます。"
    }),
    summary: section({
        // the colon that code puts after a number or a name ("Block 1: 8 of 20", "Deck 2: C") is a text of
        // its own, so a language can write it with a space before it (French)
        ": ": "： ",
        // the task's name after the reveal (no IGT on the students' side)
        "Four decks: learning from gains and losses": "4 つの山札：利得と損失からの学習",
        // the specification's sentence
        "Your decisions so far have been recorded. The full learning comparison needs 100 decisions.": "これまでの選択は記録されました。学習による変化を比べるには、100 回の選択がすべて必要です。",
        "This run follows an earlier start on this device in this session. It is counted apart and is not part of the class results.": "この端末では、このセッションでこの課題をすでに一度始めています。今回の回答は別に数えられ、クラスの結果には含まれません。",
        // the own decks with their types (the specification's type names)
        "Your four decks": "自分の 4 つの山札",
        "Each deck had one of four point schedules. Positions and schedules stayed the same for all 100 decisions.": "4 つの山札には、それぞれ異なるポイントの設定がありました。山札の位置と設定は、100 回の選択を通して同じでした。",
        "Deck ": "山札 ",
        "A: frequent losses, unfavourable": "A：損失が多い、不利",
        "B: rare large loss, unfavourable": "B：まれに大きな損失、不利",
        "C: frequent small losses, favourable": "C：小さな損失が多い、有利",
        "D: rare medium loss, favourable": "D：まれに中くらいの損失、有利",
        "Gain per draw ": "1 回ごとの獲得 ",
        " · extra losses in ten draws ": " · 10 回での追加の損失 ",
        " · net per ten draws ": " · 10 回での差し引き ",
        "Your choices: ": "自分の選択回数： ",
        " of ": " / ",
        // the own curve
        "Your choices from C and D per block": "ブロックごとの C と D の選択",
        "Your share of choices from C and D per block": "ブロックごとの C と D の選択率",
        "Block ": "ブロック ",
        " from C or D": " 回が C または D",
        " (incomplete block)": " （途中までのブロック）",
        "Show your incomplete curve": "途中までの曲線を表示",
        "Incomplete: only blocks with all 20 decisions have a share. This curve is in no class figure.": "途中までの結果です。割合を示すのは、20 回の選択がすべて終わったブロックだけです。この曲線はクラスの図には含まれません。",
        // the tiles
        "Block 5 minus block 1": "ブロック 5 − ブロック 1",
        "percentage points": "パーセントポイント",
        "share of choices from C and D": "C と D の選択率",
        "Net choice score": "ネットスコア",
        "choices from C and D minus A and B, from −100 to +100": "C と D の選択 − A と B の選択、−100 から +100 まで",
        "Final score": "最終の持ち点",
        "game points": "ゲーム内のポイント",
        "after ": "選択数： ",
        " decisions": " 回",
        " decision": " 回",
        "Extra losses": "追加の損失",
        "in ": "発生： ",
        " draws": " 回",
        " draw": " 回",
        "Switches": "切り替え",
        "between consecutive decisions": "直前と違う山札を選んだ回数",
        "These values describe this one run. Single gains and the final total can turn out favourable or unfavourable by chance; they are not a diagnosis or a grade.": "これらは今回 1 回だけの値です。個々の獲得ポイントや最終の合計は、偶然によって良くも悪くもなります。診断でも成績でもありません。",
        // the projector's panel after the reveal (the specification's table headers)
        "Every student had the four deck types at their own positions 1 to 4 (24 balanced orders); their personal result shows their own. Within every ten draws from a deck the extra losses came in a random order.": "4 種類の山札が 1〜4 のどの位置にあるかは、参加者ごとに違いました（バランスをとった 24 通りの並び）。自分の結果には、自分の並びが表示されます。どの山札でも、10 回引くごとに、追加の損失がランダムな順序で現れました。",
        "Type": "種類",
        "Gain on every draw": "毎回の獲得",
        "Extra losses in ten own draws": "その山札を 10 回引いたときの追加の損失",
        "Net / ten draws": "差し引き / 10 回",
        "Mean net / draw over a full cycle": "1 周期を通した平均の差し引き / 1 回",
        "Always A or always B: ": "A だけ、または B だけを選び続けた場合： ",
        " points after 100 draws; always C or always D: ": " ポイント（100 回後）。C だけ、または D だけを選び続けた場合： ",
        " points (start: ": " ポイント (開始時： "
    })
} satisfies TaskRuntimeCopyEntry
