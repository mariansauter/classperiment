// Task texts for messages/ja.json (tasks.*), written by scripts/i18n/import.cjs;
// keyed like scripts/i18n/tasks/de.cjs. The messages generator builds the sparse
// tasks.* from it: node scripts/updateTaskMessages.cjs --locale ja
module.exports = {
    "categories": {
        "attention_selection": {
            "label": "注意、選択、ビジランス",
            "description": "定位、選択、時間的注意、持続的な監視の働きを、リアルタイムで見られる課題です。"
        },
        "conflict_control": {
            "label": "干渉、葛藤、認知的制御",
            "description": "自動性、反応葛藤、抑制、規則の切り替えを扱う課題です。"
        },
        "working_memory": {
            "label": "ワーキングメモリと言語材料の学習",
            "description": "容量の限界、更新、即時記憶の範囲を扱う、授業で使いやすい短い課題です。"
        },
        "learning_exec": {
            "label": "学習、実行機能、問題解決",
            "description": "フィードバック、練習、経験の繰り返しによってパフォーマンスが変わる課題です。"
        },
        "perception_spatial": {
            "label": "知覚、空間認知、精神物理学",
            "description": "知覚の偏り、心的な変換、不確実な状況での意思決定に注目する課題です。"
        },
        "judgement_decision": {
            "label": "判断、意思決定、推論",
            "description": "人がどのように見積もり、選び、結果を比べて考えるかを扱う課題です。"
        },
        "social_affective": {
            "label": "評価と社会的認知",
            "description": "評価と社会的判断を扱う課題です。刺激がどのくらい速く評価されるか、ある評価が次の評価にどう影響するかを調べます。"
        },
        "emotion_attention": {
            "label": "感情と注意",
            "description": "単語や顔の感情的な内容が、注意、探索、記憶、反応とどう関係するかを扱う課題です。"
        }
    },
    "meta": {
        "stroop_short": {
            "displayName": "古典的ストループ課題（2 色）",
            "description": "色と単語の干渉課題",
            "mobileTouchHint": "端末を横向きにして左右の回答ボタンを使うか、説明に示されたキーを使ってください。"
        },
        "flanker": {
            "displayName": "エリクセンのフランカー課題",
            "description": "方向の一致性課題",
            "mobileTouchHint": "端末を横向きにして左右の回答ボタンを使うか、説明に示されたキーを使ってください。"
        },
        "visual_search_2afc": {
            "displayName": "視覚探索（特徴探索と結合探索）",
            "description": "項目数の効果を調べる二肢強制選択（2AFC）課題",
            "mobileTouchHint": "端末を横向きにして左右の回答ボタンを使うか、説明に示されたキーを使ってください。"
        },
        "simon": {
            "displayName": "サイモン課題",
            "description": "刺激反応適合性",
            "mobileTouchHint": "端末を横向きにして左右の回答ボタンを使うか、説明に示されたキーを使ってください。"
        },
        "posner_cueing": {
            "displayName": "空間的注意（ポズナーの手がかり課題）",
            "description": "空間手がかり：周辺のフラッシュまたは中央の矢印、三角形の向きを判断、SOA は変更可能",
            "mobileTouchHint": "端末を横向きにして左右の回答ボタンを使うか、説明に示されたキーを使ってください。"
        },
        "popout_search": {
            "displayName": "視覚探索（あり / なし判断）",
            "description": "ターゲットのない試行を含む、特徴探索と結合探索",
            "mobileTouchHint": "端末を横向きにして左右の回答ボタンを使うか、説明に示されたキーを使ってください。"
        },
        "location_probability": {
            "displayName": "文字探し",
            "instructorName": "位置確率学習",
            "description": "たくさんの L の中から、横に倒れた T を見つける",
            "mobileTouchHint": "端末を横向きにして左右の回答ボタンを使うか、説明に示されたキーを使ってください。"
        },
        "change_detection": {
            "displayName": "変化検出課題（ワーキングメモリ）",
            "description": "視覚性ワーキングメモリの容量",
            "mobileTouchHint": "端末を横向きにして左右の回答ボタンを使うか、説明に示されたキーを使ってください。"
        },
        "signal_detection": {
            "displayName": "信号検出課題",
            "description": "知覚の感度（d′）",
            "mobileTouchHint": "端末を横向きにして左右の回答ボタンを使うか、説明に示されたキーを使ってください。"
        },
        "attentional_blink": {
            "displayName": "注意の瞬き",
            "description": "注意の時間的な限界",
            "mobileTouchHint": "端末を横向きにして使います。文字の高速連続提示（RSVP）が終わるたびに、画面の数字ボタン（2〜9）で、見えた 1 つ目と 2 つ目の数字を入力してください。"
        },
        "motion_decision": {
            "displayName": "ランダムドット運動（RDK）",
            "description": "知覚における証拠の蓄積",
            "mobileTouchHint": "端末を横向きにして左右の回答ボタンを使うか、説明に示されたキーを使ってください。"
        },
        "navon_global_local": {
            "displayName": "大域と局所（Navon 課題）",
            "description": "階層的な文字の処理",
            "mobileTouchHint": "端末を横向きにして左右の回答ボタンを使うか、説明に示されたキーを使ってください。"
        },
        "spatial_working_memory": {
            "displayName": "空間性ワーキングメモリ（コルシ課題）",
            "description": "視空間的な系列を覚える容量",
            "mobileTouchHint": "正方形が光る順番を見て、そのあと同じ順番でタップしてください。スマートフォンは縦向きが適しています。"
        },
        "mental_rotation_letters": {
            "displayName": "心的回転（文字）",
            "description": "2D 文字の回転",
            "mobileTouchHint": "端末を横向きにして左右の回答ボタンを使うか、説明に示されたキーを使ってください。"
        },
        "inhibition_of_return": {
            "displayName": "復帰の抑制（IOR）",
            "description": "外発的手がかり：予測に役立たないフラッシュ、三角形の向きを判断、SOA は変更可能",
            "mobileTouchHint": "端末を横向きにして左右の回答ボタンを使うか、説明に示されたキーを使ってください。"
        },
        "task_switching": {
            "displayName": "課題切り替え",
            "description": "規則の切り替えにともなうコスト",
            "mobileTouchHint": "端末を横向きにして左右の回答ボタンを使うか、説明に示されたキーを使ってください。"
        },
        "n_back": {
            "displayName": "N バック課題",
            "description": "ワーキングメモリの更新と監視",
            "mobileTouchHint": "端末を横向きにして左右の回答ボタンを使うか、説明に示されたキーを使ってください。"
        },
        "mueller_lyer": {
            "displayName": "ミュラー・リヤー錯視",
            "description": "矢羽の向きによって生じる長さの見えの偏り",
            "mobileTouchHint": "端末を横向きにして左右の回答ボタンを使うか、説明に示されたキーを使ってください。"
        },
        "stop_signal": {
            "displayName": "ストップシグナル課題",
            "description": "合図に応じた反応の抑制",
            "mobileTouchHint": "端末を横向きにして左右の回答ボタンを使うか、説明に示されたキーを使ってください。"
        },
        "attentional_network": {
            "displayName": "注意ネットワーク課題",
            "description": "1 つの課題で喚起・定位・葛藤を調べる",
            "mobileTouchHint": "端末を横向きにして左右の回答ボタンを使うか、説明に示されたキーを使ってください。"
        },
        "digit_span": {
            "displayName": "数字スパン課題",
            "description": "順唱と逆唱による即時記憶のスパン",
            "mobileTouchHint": "スマートフォンを縦向きに持ち、画面の数字ボタンで数字の列を入力してから、「確定」をタップしてください。"
        },
        "serial_reaction_time": {
            "displayName": "系列反応時間課題",
            "description": "潜在的な系列学習",
            "mobileTouchHint": "端末を横向きにして、刺激の下にある 4 つのレーンボタンのうち、光ったレーンのボタンをタップしてください。"
        },
        "mental_rotation_objects": {
            "displayName": "心的回転（3D 図形）",
            "description": "Shepard & Metzler の立体図形",
            "mobileTouchHint": "端末を横向きにして左右の回答ボタンを使うか、説明に示されたキーを使ってください。"
        },
        "negative_priming": {
            "displayName": "ネガティブプライミング",
            "description": "妨害刺激による干渉の解消",
            "mobileTouchHint": "端末を横向きにして左右の回答ボタンを使うか、説明に示されたキーを使ってください。"
        },
        "left_right": {
            "displayName": "左右課題",
            "description": "単語の意味と画面上の位置",
            "mobileTouchHint": "端末を横向きにして左右の回答ボタンを使うか、説明に示されたキーを使ってください。"
        },
        "donders_response_types": {
            "displayName": "ドンデルスの反応課題",
            "description": "単純反応、Go / No-Go、選択反応の 3 つの条件",
            "mobileTouchHint": "端末を横向きにして左右の回答ボタンを使うか、説明に示されたキーを使ってください。"
        },
        "stimulus_quality": {
            "displayName": "刺激の鮮明さ課題",
            "description": "刺激の知覚的な劣化と処理速度",
            "mobileTouchHint": "端末を横向きにして左右の回答ボタンを使うか、説明に示されたキーを使ってください。"
        },
        "posner_letter_match": {
            "displayName": "ポズナーの文字照合課題",
            "description": "名前による文字の照合：物理的一致と名称一致",
            "mobileTouchHint": "端末を横向きにして左右の回答ボタンを使うか、説明に示されたキーを使ってください。"
        },
        "hearts_and_flowers": {
            "displayName": "ハートと花課題",
            "description": "一致、不一致、混合の規則によるブロック",
            "mobileTouchHint": "端末を横向きにして左右の回答ボタンを使うか、説明に示されたキーを使ってください。"
        },
        "psychomotor_vigilance": {
            "displayName": "精神運動ビジランス課題",
            "description": "先行期間を予測できない状況で、準備状態を保つ課題",
            "mobileTouchHint": "スマートフォンを横向きに持ち、刺激が現れたらすぐに、左右どちらかの回答ボタンをタップしてください。"
        },
        "redundant_target": {
            "displayName": "点への反応課題",
            "description": "1 つまたは 2 つの点への単純反応",
            "mobileTouchHint": "スマートフォンを横向きに持ち、点が現れるたびに、利き手の親指でいつも同じ側の回答ボタンをタップしてください。"
        },
        "delay_discounting": {
            "displayName": "遅延割引",
            "description": "お金をいまもらうか、あとでもらうか：回答に応じて内容が変わる 5 回の選択",
            "mobileTouchHint": "よいと思うほうをタップしてから確定してください。端末は縦向きでもかまいません。"
        },
        "contingency_learning": {
            "displayName": "色をすばやく答える",
            "instructorName": "色と単語の随伴性学習",
            "description": "文字の色に対応するキーまたはボタンを、できるだけ速く押す課題",
            "mobileTouchHint": "文字の色と同じ色のボタンをタップしてください。"
        },
        "serial_position": {
            "displayName": "単語を覚える",
            "instructorName": "系列位置効果：自由再生",
            "description": "1 語ずつ表示される単語リストを、好きな順番で思い出す課題",
            "mobileTouchHint": "覚えている単語を 1 つずつ入力し、「追加」をタップしてください。端末は縦向きでもかまいません。"
        },
        "semantic_priming": {
            "displayName": "単語か、単語でないか？",
            "instructorName": "意味プライミング：語彙判断",
            "description": "続けて表示される 2 つの文字列のうち、2 つ目が課題の言語に実在する単語かどうかを、すばやく判断する課題",
            "mobileTouchHint": "スマートフォンを横向きに持ってください。左のボタンが「単語」、右のボタンが「非単語」です。"
        },
        "framing": {
            "displayName": "2 つの対策からの選択",
            "instructorName": "リスク選択のフレーミング効果",
            "description": "架空の状況について、2 つの対策のどちらかを 1 回だけ選ぶ課題",
            "mobileTouchHint": "よいと思う対策をタップしてから確定してください。端末は縦向きでもかまいません。"
        },
        "anchoring": {
            "displayName": "4 つの推定問題",
            "instructorName": "アンカリング",
            "description": "4 つの知識問題に、それぞれ整数の推定値で答える課題",
            "mobileTouchHint": "回答をタップしてから、推定値をキーボードで入力してください。端末は縦向きでもかまいません。"
        },
        "representativeness": {
            "displayName": "4 つの短い判断問題",
            "instructorName": "代表性ヒューリスティック：連言と基準率",
            "description": "4 つの短い架空の事例：文の比較が 2 つ、確率（%）の判断が 2 つ",
            "mobileTouchHint": "文をタップするか、パーセントの値をキーボードで入力してください。端末は縦向きでもかまいません。"
        },
        "affective_priming": {
            "displayName": "単語の分類",
            "instructorName": "感情プライミング（評価的プライミング）",
            "description": "続けて表示される 2 つの単語のうち、2 つ目がポジティブかネガティブかを、すばやく正確に分類する課題",
            "mobileTouchHint": "スマートフォンを横向きに持ってください。左右のボタンに 2 つのカテゴリーが表示されます。"
        },
        "font_size_jol": {
            "displayName": "単語の学習と予測",
            "instructorName": "メタ記憶の錯覚：文字サイズと学習判断",
            "description": "1 語ずつ表示される 24 語について、思い出せる可能性をその都度予測し、最後に覚えている単語を入力する課題",
            "mobileTouchHint": "単語が表示されるたびに値をタップし、最後に覚えている単語を入力してください。端末は縦向きでもかまいません。課題中は、ブラウザが対応していれば画面が消えないようになっています。それでも画面がロックされた場合は、課題が中断された扱いになります。"
        },
        "color_report": {
            "displayName": "色の記憶",
            "instructorName": "連続的な色再生：2 色または 6 色",
            "description": "2 つまたは 6 つの色つきの四角を覚え、そのあと、示された位置の色をカラーホイールで選びます。",
            "mobileTouchHint": "カラーホイールをタップするかドラッグして色を選び、「色を確定」をタップしてください。縦向きでもかまいません。色が表示されている間は、端末を動かさないでください。"
        },
        "iat_flowers_insects": {
            "displayName": "単語の仕分け",
            "instructorName": "IAT：花と虫",
            "description": "単語をできるだけ速く正確に左右のどちらかに仕分けます。セクションが進むと、カテゴリーが変わります。",
            "mobileTouchHint": "端末を横向きにしてください。左右の回答ボタンに、いまのセクションのカテゴリーが表示されます。"
        },
        "truth_effect": {
            "displayName": "文の判断",
            "instructorName": "真実性錯覚効果：反復と信憑性",
            "description": "天文学についての短い文を読み、あとで判断します。",
            "mobileTouchHint": "文ごとに、回答ボタンを 1 つタップしてください。縦向きでもかまいません。"
        },
        "gabor_contrast": {
            "displayName": "しま模様を見つける",
            "instructorName": "ガボールパッチ：コントラストと検出しやすさ",
            "description": "しま模様がどちらに傾いていたかを答えます。",
            "mobileTouchHint": "模様が消えるたびに、灰色の領域の下にある 2 つのボタンのどちらかをタップしてください。縦向きが最も適しています。端末は動かないように置いてください。"
        },
        "affect_misattribution": {
            "displayName": "記号の印象判断",
            "instructorName": "感情誤帰属手続き（AMP）",
            "description": "見慣れない記号について、感じがよいか、感じが悪いかを判断します。",
            "mobileTouchHint": "白黒の模様が現れたら、画像の枠の下にある 2 つの回答ボタンのどちらかをタップしてください。縦向きでもかまいません。",
            "contentNote": "この課題では、日常の場面、動物、自然の画像が表示されます。感じのよい画像と感じの悪い画像があります。"
        },
        "drm_false_recognition": {
            "displayName": "単語の再認",
            "instructorName": "DRM パラダイム：意味的リストと虚再認",
            "description": "2 つの短い単語リストを覚え、そのあと、それぞれの単語がリストにあったかどうかを判断します。",
            "mobileTouchHint": "単語ごとに「見た」か「見ていない」をタップしてください。縦向きでもかまいません。単語リストの表示中は、このページを前面に表示したままにしてください。ブラウザが対応していれば、リストの表示中は画面が消えません。"
        },
        "sperling_partial_report": {
            "displayName": "一瞬で見る文字",
            "instructorName": "スパーリングの部分報告法：手がかりの遅延",
            "description": "文字の配列がごく短い時間だけ表示され、そのあと、どの行を入力するかが矢印で示されます。",
            "mobileTouchHint": "示された行の文字を文字ボタンでタップし、「行を確定」をタップしてください。縦向きでもかまいません。端末は動かないように置いてください。"
        },
        "transitive_inference": {
            "displayName": "順位を見つける",
            "instructorName": "推移的推論：隠れた順序の学習",
            "description": "6 つの架空の名前に、決まった順位があります。2 つの名前のうち、どちらの順位が高いかを学習します。",
            "mobileTouchHint": "順位が高いほうの名前のカードをタップしてください。縦向きでもかまいません。テストが終わるまで、このページを前面に表示したままにしてください。"
        },
        "false_consensus": {
            "displayName": "選択と推測",
            "instructorName": "フォールスコンセンサス効果：類似性の思い込み",
            "description": "自分の好みについての 4 つの短い質問と、クラスの回答の推測",
            "mobileTouchHint": "A か B をタップし、続けて推測した数字をキーボードで入力してください。縦向きのままでかまいません。"
        },
        "allais_choices": {
            "displayName": "2 つの選択",
            "instructorName": "アレのパラドックス：2 つのくじの選択",
            "description": "確率についての質問 1 問と、仮想のくじのどちらかを選ぶ 2 回の選択",
            "mobileTouchHint": "くじか、ほかの 2 つの回答のどちらかをタップし、「選択を保存」をタップしてください。縦向きのままでかまいません。"
        },
        "repeated_pair_choices": {
            "displayName": "繰り返しの二者択一",
            "instructorName": "選好の非推移性：対の反復選択（Tversky, 1969 に基づく）",
            "description": "当たれば賞金、外れれば 0 ユーロという仮想のくじを 2 つ比べて選ぶ、40 回の選択",
            "mobileTouchHint": "くじか、ほかの 2 つの回答のどちらかをタップし、選択を保存してください。縦向きのままでかまいません。"
        },
        "mere_exposure": {
            "displayName": "図形を見る",
            "instructorName": "単純接触効果：反復と好意度",
            "description": "抽象的な図形を短時間続けて見たあと、そのいくつかを評価します。",
            "mobileTouchHint": "約 1 分間、画面に触れずに図形を見てください。そのあと、図形ごとに 1 から 7 の値をタップし、「評価を保存」をタップしてください。縦向きのままでかまいません。ブラウザが対応していれば、図形の表示中は画面が消えません。"
        },
        "ease_of_retrieval": {
            "displayName": "思い出して答える",
            "instructorName": "利用可能性ヒューリスティック：想起の容易さ",
            "description": "日常の場面をいくつか思い出して短いキーワードで書き、2 つの短い質問に答えます。",
            "mobileTouchHint": "画面のキーボードで、それぞれの欄に短いキーワードを 1 つずつ入力してください。そのあと、2 つの尺度でそれぞれ値をタップし、保存してください。縦向きのままでかまいません。"
        },
        "visual_masking": {
            "displayName": "一瞬の図形を見分ける",
            "instructorName": "視覚マスキング：逆向パターンマスク",
            "description": "T が一瞬だけ表示されます。横棒が上下左右のどちら側にあったかを選びます。",
            "mobileTouchHint": "4 つの回答ボタンが現れたら、見えた T と同じ T のボタンをタップしてください。縦向きのままでかまいません。端末は動かないように置いてください。"
        },
        "line_bisection": {
            "displayName": "真ん中に印をつける",
            "instructorName": "線分二等分課題：中点と左右の偏り",
            "description": "水平な線の真ん中に、できるだけ正確に印をつけます。",
            "mobileTouchHint": "それぞれの線の真ん中を、いつも同じ指でタップしてください。縦向きのままでかまいません。端末は動かさないでください。"
        },
        "weather_prediction": {
            "displayName": "手がかりから天気を予測する",
            "instructorName": "確率的カテゴリー学習：天気予測課題",
            "description": "毎回、画面に何枚かのカードが現れます。晴れか雨かを予測し、結果の表示からカードと天気の関係を学びます。",
            "mobileTouchHint": "「晴れ」か「雨」をタップして答えてください。縦向きのままでかまいません。112 回の予測が終わるまで、ページを前面に表示したままにして、ウィンドウの大きさを変えないでください。"
        },
        "evaluative_conditioning": {
            "displayName": "名前と印象",
            "instructorName": "評価的条件づけ：名前と単語の対提示",
            "description": "架空の名前を評価し、名前と単語のペアを見たあと、もう一度名前を評価します。",
            "mobileTouchHint": "名前や単語ごとに、7 つのボタンのうち 1 つをタップしてください。縦向きのままでかまいません。名前や単語が表示されているあいだは、ページを前面に表示したままにしてください。ブラウザが対応していれば、ペアの表示中は画面が消えません。"
        },
        "schema_scene_memory": {
            "displayName": "部屋と物",
            "instructorName": "スキーマと情景記憶：オフィスに何があったか",
            "description": "部屋をよく見てください。そのあと、短い課題がいくつか続きます。",
            "mobileTouchHint": "画面のボタンをタップしてください。縦向きのままでかまいません。小さいスマートフォンでは、大きさの確認で求められたら横向きにしてください。部屋が表示されているあいだは、ページを前面に表示したままにしてください。ブラウザが対応していれば、画面は消えません。"
        },
        "endowment_hypothetical": {
            "displayName": "品物とその値段",
            "instructorName": "保有効果：仮想の値づけ",
            "description": "想像した場面での品物とその値段です。実際の売買はありません。",
            "mobileTouchHint": "回答をタップし、金額はキーボードで入力してください。縦向きのままで使えます。"
        },
        "cancellation_task": {
            "displayName": "丸に印をつける",
            "instructorName": "抹消課題：探索経路の可視化",
            "description": "上が開いている丸をすべて見つけて、タップまたはクリックする課題です。",
            "mobileTouchHint": "ターゲットの丸を 1 回ずつタップしてください。どの丸がターゲットかは、説明に示されます。フィールド全体が見えている必要があります。横長のフィールドでは、スマートフォンを横向きにしてください。"
        },
        "emotional_stroop": {
            "displayName": "色のついた単語",
            "instructorName": "情動ストループ課題：色の回答",
            "description": "さまざまな単語の文字の色を答え、反応時間を比べます。",
            "mobileTouchHint": "文字の色に合うボタンをタップしてください：青、緑、オレンジ、紫。縦向きのままで使えます。",
            "contentNote": "この課題には、危険や喪失など、不快な単語も含まれます。参加はいつでもやめることができます。"
        },
        "emotional_attentional_blink": {
            "displayName": "目立つ 2 つの単語",
            "instructorName": "情動的な注意の瞬き：2 つ目の単語ターゲット",
            "description": "単語が次々に速く表示されます。そのあと、目立っていた 2 つの単語を選びます。",
            "mobileTouchHint": "2 つの質問のそれぞれで、見えた単語か「わからない」をタップしてください。縦向きのままで使えます。端末は動かないように置いてください。ブラウザが対応していれば、画面は消えません。",
            "contentNote": "この課題には、恐怖、対立、痛みに関する単語が含まれます。課題はスキップできます。"
        },
        "valence_contingency": {
            "displayName": "単語をすばやく分類する",
            "instructorName": "感情価の随伴性学習：予測できる単語カテゴリー",
            "description": "単語が快いものを表すか、不快なものを表すかをすばやく判断します。どの単語の前にも文字列が表示されます。",
            "mobileTouchHint": "画面の下にある「快」または「不快」をタップしてください。縦向きのままで使えます。単語が表示されている間は、このページを前面に表示したままにし、ウィンドウの大きさを変えないでください。"
        },
        "classical_expectancy": {
            "displayName": "図形が予告する出来事",
            "instructorName": "古典的条件づけ：分化条件づけによる期待の学習",
            "description": "2 つの図形が繰り返し表示されます。そのたびに、次に星が現れる確率を予想します。",
            "mobileTouchHint": "3 秒以内に、11 個の値の中から 1 つをタップしてください。縦向きのままで使えます。48 試行の間（約 4 分）は、このページを前面に表示したままにし、ウィンドウの大きさを変えないでください。"
        },
        "operant_fixed_schedules": {
            "displayName": "行動とポイント",
            "instructorName": "オペラント学習：固定比率スケジュールと固定間隔スケジュール",
            "description": "2 つのマシンを試します。キーまたはボタンを押して、ゲームのポイントを集めます。",
            "mobileTouchHint": "「押す」ボタンをタップしてください。縦向きのままで使えます。75 秒のラウンドの間は、このページを前面に表示したままにし、ウィンドウを変えないでください。"
        },
        "approach_avoidance_zoom": {
            "displayName": "単語を動かす",
            "instructorName": "接近・回避課題：単語のズームによる応用版",
            "description": "2 つのキーまたは回答ボタンで、単語を近づけたり遠ざけたりします。どの単語をどちらに動かすかのルールは、セクションの間で変わります。",
            "mobileTouchHint": "単語が表示されたら、すぐに枠の下にある 2 つのボタンのどちらかをタップしてください。縦向きのままでかまいません。課題の最後まで、タップで答えてください。"
        },
        "emotional_word_memory": {
            "displayName": "単語リストを覚える",
            "instructorName": "情動語の記憶と意味的関連性",
            "description": "単語が 1 つずつ表示されます。数字を使った短い課題のあと、思い出した単語を入力します。",
            "mobileTouchHint": "表示される単語を覚え、次に数字ごとに偶数か奇数かをタップし、最後に、思い出した単語を入力してください。縦向きのままでかまいません。単語と数字が表示されている間は、このページを前面に表示したままにしてください。ブラウザが対応していれば、画面は自動で消えません。",
            "contentNote": "危険や不快な感情に関する単語が含まれています。この課題はスキップすることも、途中でいつでもやめることもできます。"
        },
        "emotional_dot_probe": {
            "displayName": "2 つの単語と点",
            "instructorName": "情動ドットプローブ課題：方法の実演",
            "description": "2 つの単語が表示されたあと、点が現れます。点が左右どちらにあるかを、できるだけ速く答えます。",
            "mobileTouchHint": "点が現れたら、すぐに左か右の回答ボタンをタップしてください。縦向きのままでかまいません。端末は動かさないでください。",
            "contentNote": "恐怖、対立、痛みに関する単語が含まれています。この課題はスキップできます。"
        },
        "emotional_face_search": {
            "displayName": "その顔はある？",
            "instructorName": "情動的視覚探索：線画の顔",
            "description": "決められた顔をほかの顔の中から探し、あるかないかを答えます。",
            "mobileTouchHint": "顔が並ぶフィールドの下にある「あり」か「なし」をタップしてください。顔をタップしても反応しません。縦向きのままでかまいません。端末は動かないように置いてください。"
        },
        "four_deck_learning": {
            "displayName": "4 つの山札",
            "instructorName": "4 つの山札の学習課題（アイオワ・ギャンブリング課題の授業用改変版）",
            "description": "4 つの山札から選びながら、利得と損失からどのように学ぶかを調べます。",
            "mobileTouchHint": "4 つの山札のどれかをタップしてください。縦向きのままでかまいません。所要時間は約 8〜12 分です。結果が表示されている間は、このページを前面に表示したままにしてください。"
        },
        "discrimination_generalization": {
            "displayName": "似た図形、似た期待",
            "instructorName": "弁別と般化：似た丸の判断",
            "description": "丸のあとに何が起こるかを見て、星が現れる可能性がどのくらいあるかを、毎回答えます。",
            "mobileTouchHint": "丸が出るたびに、11 個のパーセント値から 1 つをタップしてください。縦向きのままでかまいません。テストが終わるまで、このページを前面に表示したままにし、ウィンドウの大きさとズームを変えないでください。ブラウザが対応していれば、画面は自動で消えません。"
        },
        "retrieval_induced_forgetting": {
            "displayName": "カテゴリーと例",
            "instructorName": "検索誘導性忘却",
            "description": "カテゴリーと例のペアを覚え、あとでカテゴリーと最初の文字を手がかりに、例の単語を入力します。",
            "mobileTouchHint": "画面のキーボードで単語を入力してください。Enter キーか「次へ」で回答が送信されます。縦向きのままでかまいません。ペアが表示されている間は、このページを前面に表示したままにしてください。ブラウザが対応していれば、画面は自動で消えません。"
        },
        "paired_associate_interference": {
            "displayName": "単語のペアを覚える",
            "instructorName": "順向干渉と逆向干渉：A–B、A–C の単語対",
            "description": "単語のペアを順に見たあと、1 つ目の単語を手がかりに 2 つ目の単語を入力します。",
            "mobileTouchHint": "単語のペアを見て覚え、そのあと、1 つ目の単語ごとに 2 つ目の単語を入力してください。スマートフォンは縦向きに持ってください。ペアが表示されている間は、このページを前面に表示したままにしてください。ブラウザが対応していれば、画面は点灯したままになります。"
        },
        "psychological_refractory_period": {
            "displayName": "図形と矢印",
            "instructorName": "心理的不応期（PRP）：続けて行う 2 つの課題",
            "description": "2 つの記号が短い間隔で続けて現れます。正しい順番で両方に答えます。",
            "mobileTouchHint": "スマートフォンを縦向きにして両手で持ってください。丸と正方形には左手の親指、矢印には右手の親指で答えてください。"
        },
        "habituation_sensitisation": {
            "displayName": "矢印はどちら向き？",
            "instructorName": "馴化と鋭敏化：反復される図形による妨害",
            "description": "中央に矢印が短い時間だけ現れます。その向きをできるだけ速く答えます。",
            "mobileTouchHint": "矢印が現れたらすぐに、画面の下にある左または右の回答ボタンをタップしてください。縦向きのままでかまいません。端末は動かさないでください。",
            "contentNote": "最後のパートでは、大きな黒っぽい四角が何回か短く現れます（1 回ずつ現れるだけで、点滅はしません）。この課題はスキップできます。"
        },
        "risky_lotteries": {
            "displayName": "お金についての選択",
            "instructorName": "リスクのあるくじ：リスク回避と反射効果",
            "description": "確率についての質問に 1 つ答えたあと、お金に関する架空の 2 つの選択肢からどちらかを選びます（全 14 回）。",
            "mobileTouchHint": "選択肢をタップし、「選択を保存」をタップしてください。縦向きのままでかまいません。"
        },
        "mouselab_search": {
            "displayName": "部屋を選ぶ",
            "instructorName": "情報探索をともなう多属性意思決定（Mouselab）",
            "description": "情報を 1 つずつ開いて調べながら、部屋を選びます（全 4 回）。",
            "mobileTouchHint": "灰色のマスをタップして開き、部屋を選んで「選択を保存」をタップしてください。スマートフォンは縦向きに持ってください。"
        },
        "counting_bounces": {
            "displayName": "跳ね返りを数える",
            "instructorName": "非注意性盲目：予期しない十字",
            "description": "動く図形を見て、決められた色の図形が端に触れた回数を数えます。",
            "mobileTouchHint": "フィールドを見ながら頭の中で数え、ラウンドが終わるたびに数を入力してください。縦向きのままでかまいません。"
        },
        "change_blindness": {
            "displayName": "変わったのはどこ？",
            "instructorName": "変化の見落とし：ブランク画面ありとなしのフリッカーパラダイム",
            "description": "画像と、その一部を変えた画像が交互に表示されます。どこが変わるかを見つけます。",
            "mobileTouchHint": "変化が見えたらすぐに、画像の下の「見つけた」をタップしてください。次に、変化があったマスをタップして確定してください。縦向きのほうが見やすくなります。",
            "contentNote": "この課題では、画像と灰色の画面が 1 秒に約 2.5 回入れ替わるため、画像がちらつきます。ちらつく画像が不快な場合や、ちらつく光に敏感な場合は、課題をスキップしてください。「課題を終了」はいつでも選べます。ちらつきはすぐに止まります。"
        },
        "oddball": {
            "displayName": "正方形か、ひし形か？",
            "instructorName": "オッドボール課題：まれな図形と頻繁な図形",
            "description": "画面の中央に図形が現れます。正方形か、ひし形かを、できるだけ速く答えます。",
            "mobileTouchHint": "図形が現れたら、正方形のときは左のボタン、ひし形のときは右のボタンをすぐにタップしてください。スマートフォンを縦向きにして両手で持ち、左右の親指をそれぞれのボタンの上に構えておいてください。"
        },
        "response_priming": {
            "displayName": "矢印と模様",
            "instructorName": "矢印による反応プライミング：見えるプライムとマスクされたプライム",
            "description": "小さい矢印が一瞬現れ、続いて大きい矢印が現れます。大きい矢印の向きをできるだけ速く答えます。",
            "mobileTouchHint": "大きい矢印が現れたら、画像の下にある左か右のボタンをすぐにタップしてください。視線は中央に向けたままにしてください。縦向きのままでかまいません。端末は動かさないでください。"
        },
        "prior_entry": {
            "displayName": "どちらが先か、それとも同時か？",
            "instructorName": "先行入力効果（prior entry）：時間順序判断と同時性判断",
            "description": "2 つの図形が、少しの時間差で、または同時に現れます。どちらが先だったか、または同時だったかどうかを答えます。",
            "mobileTouchHint": "スマートフォンを縦向きにして、動かさないように持ってください。枠の下にある 2 つのボタンをタップして答えてください。"
        },
        "wason_selection": {
            "displayName": "4 枚のカードと 1 つの規則",
            "instructorName": "ウェイソン選択課題：文字の規則と飲み物の規則",
            "description": "規則が 2 つあり、それぞれに 4 枚のカードがあります。どのカードを裏返す必要があるかを考えます。",
            "mobileTouchHint": "選びたいカードをタップし、そのあと「選択を保存」をタップしてください。縦向きのままでかまいません。"
        },
        "rapid_visual_processing": {
            "displayName": "高速視覚情報処理課題",
            "description": "高速で表示される数字の列の中から、ターゲットの並びを見つける",
            "mobileTouchHint": "端末を横向きにして左右の回答ボタンを使うか、説明に示されたキーを使ってください。"
        },
        "symbol_digit_substitution": {
            "displayName": "記号と数字の置き換え課題",
            "description": "対応表を見ながら行う処理速度の課題",
            "mobileTouchHint": "スマートフォンを縦向きにして持ち、対応表が見える状態で、記号の下にある 1〜4 の数字ボタンを使ってください。"
        },
        "trail_making": {
            "displayName": "トレイルメイキング課題",
            "description": "順番にたどる視覚探索と、数字とアルファベットの交互の切り替え",
            "mobileTouchHint": "ボードの丸を直接タップし、決められた順番につないでください。スマートフォンでは縦向きが最も使いやすくなります。"
        },
        "card_sorting": {
            "displayName": "カード分類課題",
            "description": "隠れた規則に従って絵のカードを分類します。手がかりは、正解か不正解かのフィードバックだけです（Grant & Berg, 1948 に基づく）。",
            "mobileTouchHint": "4 枚の見本カードのどれかをタップして、カードを分類してください。縦向きでも横向きでも使えます。"
        },
        "snarc": {
            "displayName": "偶数か、奇数か？",
            "instructorName": "SNARC 効果：偶奇判断における数と空間",
            "description": "数字が 1 つずつ現れます。偶数か奇数かを、できるだけ速く答えます。",
            "mobileTouchHint": "スマートフォンを縦向きにして両手で持ってください。左のボタンは左手の親指、右のボタンは右手の親指でタップしてください。"
        },
        "visual_foraging": {
            "displayName": "ターゲットを集める",
            "instructorName": "視覚的採餌課題",
            "description": "色のついた図形が並ぶフィールドで、すべてのターゲットをできるだけ速くタップまたはクリックします。",
            "mobileTouchHint": "すべてのターゲットを、1 本の指で 1 回ずつタップしてください。どの図形がターゲットかは、各パートの前に表示されます。スマートフォンは縦向きに持ち、フィールド全体が見えるようにしてください。"
        }
    },
    "distributions": {
        "Stroop Effect (ms)": "ストループ効果（ms）",
        "Flanker Effect (ms)": "フランカー効果（ms）",
        "Gap Effect (ms/item)": "傾きの差（ms/項目）",
        "Simon Effect (ms)": "サイモン効果（ms）",
        "Cueing Effect (ms)": "手がかり効果（ms）",
        "Frequent-Quarter Advantage, Part 1 (ms)": "高頻度の区画での短縮量、パート 1（ms）",
        "Capacity K": "容量 K",
        "Sensitivity d'": "感度 d′",
        "Blink Magnitude (%)": "瞬きの大きさ（%）",
        "Sensitivity Slope": "感度の傾き",
        "Global Precedence (ms)": "大域優先性（ms）",
        "Mean Span": "平均スパン",
        "Rotation Slope (ms/deg)": "回転の傾き（ms/度）",
        "IOR Effect (ms)": "IOR 効果（ms）",
        "Switch Cost (ms)": "切り替えコスト（ms）",
        "d-prime": "d′（感度）",
        "Illusion Strength (%)": "錯視の強さ（%）",
        "Approx. SSRT (ms)": "SSRT の概算値（ms）",
        "Conflict Cost (ms)": "葛藤コスト（ms）",
        "Forward Span": "順唱スパン",
        "Disruption Cost (ms)": "系列変更コスト（ms）",
        "Negative Priming (ms)": "ネガティブプライミング（ms）",
        "Spatial Effect (ms)": "位置の効果（ms）",
        "Choice Cost (ms)": "選択反応のコスト（ms）",
        "Quality Cost (ms)": "劣化コスト（ms）",
        "Name Cost (ms)": "名称コスト（ms）",
        "Mixed Cost (ms)": "混合コスト（ms）",
        "Lapses (RT ≥ 500 ms)": "ラプス（RT ≥ 500 ms）",
        "Redundancy Gain (ms)": "冗長性利得（ms）",
        "Equivalence delay": "等価遅延",
        "Contingency effect": "随伴性効果",
        "Words recalled (%)": "思い出した単語（%）",
        "Priming effect": "プライミング効果",
        "Risky option chosen (%)": "リスクのある選択肢を選んだ割合（%）",
        "Valid estimates (of 4)": "有効な推定値の数（4 問中）",
        "Valid answers (of 4)": "有効回答数（4 問中）",
        "Evaluative priming effect": "評価的プライミング効果",
        "Rating difference, large minus small (pts)": "予測の差：大 − 小（ポイント）",
        "Additional deviation with 6 colours (°)": "6 色でのずれの増加分（°）",
        "D score": "D 得点",
        "Truth effect, false statements: repeated − new (scale points)": "真実性錯覚効果、誤った文：反復 − 新規（尺度の点数）",
        "Correct answers, mean of the six contrast levels (%)": "正答率、6 段階のコントラストの平均値（%）",
        "Difference in pleasant judgements: positive − negative photo (points)": "「感じがよい」という判断の差：ポジティブな写真 − ネガティブな写真（ポイント）",
        "Theme words judged seen: theme studied − not studied (points)": "テーマ語を「見た」と判断した割合：学習したテーマ − 学習していないテーマ（ポイント）",
        "Advantage of the immediate cue (points)": "直後の手がかりの利点（ポイント）",
        "Untrained inner pairs: accuracy of students who reached the learning criterion (%)": "未学習の内側のペア：学習基準に達した学生の正答率（%）",
        "Valid pairs (of 4)": "有効な回答の組（4 組中）",
        "Classic pattern A and D among persons with two strict choices (%)": "古典的なパターン（A と D）の割合：2 回ともどちらかのくじを選んだ参加者のうち（%）",
        "Persons with at least one directed cycle (among those with a decidable triad, %)": "循環が 1 つ以上ある参加者の割合（判定できる三つ組がある参加者のうち、%）",
        "Liking difference: 8 − 0 previous presentations (scale points)": "好意度の差：事前の提示 8 回 − 0 回（尺度の点数）",
        "Momentary self-rating (1–7)": "その時点での自己評定（1〜7）",
        "Masking effect: unmasked minus ISI 0 (points)": "マスキング効果：マスクなし − ISI 0（ポイント）",
        "Signed deviation from the true middle (% of line length)": "実際の中点からの符号つきのずれ（線の長さに対する %）",
        "Choice of the more frequent category: block 4 − block 1 (points)": "多いほうの天気を選んだ割合：ブロック 4 − ブロック 1（ポイント）",
        "Change in the pleasantly minus the unpleasantly paired names (scale points)": "評価の変化：感じのよい単語とペアの名前 − 感じの悪い単語とペアの名前（尺度の点数）",
        "False recognitions: office-typical − unusual missing objects (points)": "虚再認の差：絵になかった物のうち、オフィスによくある物 − 珍しい物（ポイント）",
        "Price in euros given (%)": "値段をユーロで答えた割合（%）",
        "Hit share (mean of both fields, %)": "見つけたターゲットの割合（2 つのフィールドの平均値、%）",
        "Negative minus neutral words (ms)": "ネガティブ語 − 中性語（ms）",
        "Negative minus neutral at Lag 3 (second word given a correct first word, points)": "ラグ 3 でのネガティブ − 中性（1 つ目の単語が正答のときの 2 つ目の単語、ポイント）",
        "Additional time for rare combinations (ms)": "まれな組み合わせで余分にかかった時間（ms）",
        "Expectancy difference CS+ − CS−, trials 17–32 (points)": "期待の差 CS+ − CS−、試行 17〜32（ポイント）",
        "FR − FI press rate (presses per minute)": "押す頻度の差 FR − FI（回/分）",
        "Mapping difference: non-matching − matching rule (ms)": "ルールによる差：不一致ルール − 一致ルール（ms）",
        "Negative minus tool words, recalled (points)": "再生率の差：ネガティブな単語 − 道具の単語（ポイント）",
        "Difference: dot at the neutral word minus dot at the emotional word (ms)": "差：点が中性語の位置にあるとき − 情動語の位置にあるとき（ms）",
        "Search difference friendly − angry, mean of 4 and 8 faces (ms)": "探索時間の差：友好的な顔 − 怒り顔、顔 4 つと 8 つの平均（ms）",
        "Choices from C and D: block 5 − block 1 (percentage points)": "C と D の選択率：ブロック 5 − ブロック 1（パーセントポイント）",
        "Transfer: near minus far new circle sizes (points)": "期待の広がり：新しい丸の大きさ、近い − 遠い（ポイント）",
        "Comparison words minus unpractised words of practised categories, recalled (points)": "再生率の差：比較用の単語 − 練習したカテゴリーの練習しなかった単語（ポイント）",
        "Retroactive interference: list 1 only minus both lists (points)": "逆向干渉：リスト 1 のみ − 両方のリスト（ポイント）",
        "PRP effect: arrow at 50 ms minus at 950 ms (ms)": "PRP 効果：矢印への反応、間隔 50 ms − 950 ms（ms）",
        "Decrease in slowing, section 1 − 4 (ms)": "反応の遅れの減少：セクション 1 − 4（ms）",
        "Lottery chosen: losses minus gains (points)": "くじを選んだ割合：損失 − 利得（ポイント）",
        "Share of fields opened: 5 rooms minus 2 rooms (percentage points)": "開いたマスの割合：5 部屋 − 2 部屋（パーセントポイント）",
        "Cross noticed (%)": "十字に気づいた割合（%）",
        "Search time with minus without the blank (s)": "探索時間：ブランク画面あり − なし（s）",
        "Rare minus frequent shape (ms)": "まれな図形 − 頻繁な図形（ms）",
        "Priming effect, pattern with the large arrow: opposite minus same direction (ms)": "プライミング効果、模様あり（大きい矢印と同時）：反対向き − 同じ向き（ms）",
        "Shift towards the marked shape in the order judgment (ms)": "順序判断での目印側へのずれ（ms）",
        "Letter rule solved (%)": "文字の規則の正答率（%）",
        "Median RT (ms)": "RT 中央値（ms）",
        "Total Errors": "誤りの総数",
        "SNARC slope (ms per number step)": "SNARC 効果の傾き（数が 1 増えるごと、ms）",
        "Runs per field: feature minus conjunction": "フィールドあたりの連の数：特徴 − 結合"
    },
    "configLabels": {
        "Total Trials": "総試行数",
        "Timeout (ms)": "制限時間（ms）",
        "Practice Trials": "練習試行",
        "Reps / Cell": "セルごとの繰り返し数",
        "Cue-Target SOA (ms)": "手がかりとターゲットの SOA（ms）",
        "Valid Cues (%)": "有効手がかり（%）",
        "Cue Type": "手がかりの種類",
        "Reps / Condition": "条件ごとの繰り返し数",
        "Training Blocks": "学習ブロック",
        "Test Blocks": "テストブロック",
        "Frequent Quarter / 24": "高頻度の区画の回数 / 24",
        "Letters / Quarter": "区画ごとの文字数",
        "L Offset": "L のずれ",
        "Error Feedback": "誤答のフィードバック",
        "Confidence Question": "確信度の質問",
        "Reps / Set Size": "項目数ごとの繰り返し数",
        "Signal Strength": "信号の強さ",
        "Trials / Lag": "ラグごとの試行数",
        "RSVP Rate (ms)": "RSVP の提示間隔（ms）",
        "Trials / Coherence": "コヒーレンスごとの試行数",
        "Response Timeout (ms)": "回答の制限時間（ms）",
        "N Level": "N の値",
        "Trials / Offset": "長さの差ごとの試行数",
        "Stop Trials (%)": "ストップ試行の割合（%）",
        "Initial SSD (ms)": "SSD の初期値（ms）",
        "Go Timeout (ms)": "Go 試行の制限時間（ms）",
        "Trials / Cell": "セルごとの試行数",
        "Sequences / Length": "桁数ごとの系列数",
        "Forward Block": "順唱ブロック",
        "Backward Block": "逆唱ブロック",
        "Forward: Longest Sequence": "順唱：最大の桁数",
        "Backward: Longest Sequence": "逆唱：最大の桁数",
        "Response Time (ms)": "回答時間（ms）",
        "Block Order": "ブロックの順序",
        "Sequence Repetitions": "系列の繰り返し回数",
        "Simple Trials": "単純反応の試行数",
        "Go/No-Go Trials": "Go / No-Go の試行数",
        "Choice Trials": "選択反応の試行数",
        "Heart Trials": "ハートの試行数",
        "Flower Trials": "花の試行数",
        "Mixed Trials": "混合の試行数",
        "Min Delay (ms)": "最短の待ち時間（ms）",
        "Max Delay (ms)": "最長の待ち時間（ms）",
        "Trials / Side": "片側あたりの試行数",
        "Catch Trials": "キャッチ試行",
        "Preview (ms)": "先行提示（ms）",
        "Lists": "リスト数",
        "Recall Time (s)": "自由再生の時間（s）",
        "Filler Task": "挿入課題",
        "Larger memory load (colours)": "大きいほうの記憶負荷（色数）",
        "Response Window (s)": "回答の制限時間（s）",
        "Field Duration (ms)": "文字配列の提示時間（ms）",
        "Answer Time (s)": "回答時間（s）",
        "Letters per Row": "1 行の文字数",
        "Marking": "印のつけ方",
        "Field Format": "フィールドの形",
        "Stimulus Set": "刺激セット",
        "Digit Rate (ms)": "数字の提示間隔（ms）",
        "Part Timeout (ms)": "パートの制限時間（ms）",
        "Practice Circles": "練習の丸の数",
        "Correct in a Row": "連続正答数",
        "Max Cards": "カードの最大枚数",
        "Fields per Part": "パートあたりのフィールド数"
    },
    "configDescriptions": {
        "Unscored warm-up trials shown before the main block.": "本試行ブロックの前に行う慣らしの試行です。結果には含まれません。",
        "From the onset of the cue to the target. Peripheral flash (lasts 100 ms): 100 to 1,000 ms, 150 by default; short values (100-200) show exogenous facilitation, long ones let inhibition of return set in. Central arrow (stays until the answer): 300 to 1,000 ms, 500 by default, because an arrow needs about 300 ms for its full effect.": "手がかりの提示開始からターゲットまでの時間です。周辺手がかり（フラッシュ、提示時間 100 ms）：100〜1,000 ms、初期値は 150 です。短い値（100〜200）では外発的な促進が見られ、長い値では復帰の抑制が生じるようになります。中心手がかり（矢印、回答まで表示）：300〜1,000 ms、初期値は 500 です。矢印の効果が十分に現れるまでに、約 300 ms かかるためです。",
        "Share of the directional cues that point to the target's box; 50 = a non-predictive cue. With the peripheral flash one trial in five has a neutral cue (both boxes flash); the central arrow has no neutral trials.": "方向を示す手がかりのうち、ターゲットの枠を指すものの割合です。50 = 予測に役立たない手がかり。周辺手がかり（フラッシュ）では、5 試行に 1 試行が中立手がかり（両方の枠が光る）です。中心手がかり（矢印）には中立試行がありません。",
        "Peripheral (flash): before the target one box flashes for 100 ms, or both boxes (one trial in five, neutral). Central (arrow): the cross in the center turns into an arrow that points to one box and stays until the answer; there are no neutral trials. Switching the cue type also switches Total Trials (48 or 64) and the SOA (150 or 500 ms) to the other type's default unless you changed them; an SOA below the central minimum of 300 ms is raised to 300. A session with the arrow is a variant of its own and is not published in the rankings.": "周辺手がかり（フラッシュ）：ターゲットの前に、片方の枠が 100 ms だけ光ります。5 試行に 1 試行は両方の枠が光ります（中立）。中心手がかり（矢印）：中央の十字が、片方の枠を指す矢印に変わり、回答まで表示されます。中立試行はありません。手がかりの種類を切り替えると、総試行数（48 または 64）と SOA（150 または 500 ms）も、変更していない場合は、その種類の初期値に切り替わります。中心手がかりの最小値 300 ms を下回る SOA は、300 に引き上げられます。矢印を使ったセッションは別のバージョンとして扱われ、ランキングには公開されません。",
        "Blocks of 24 trials in which the T appears in one quarter more often (4 = 96 trials).": "24 試行ずつのブロックの数です。学習ブロックでは、T が 1 つの区画に多く現れます（4 = 96 試行）。",
        "Blocks of 24 trials after training with every quarter equally likely; 0 = no test part.": "学習のあとに行う、24 試行ずつのブロックの数です。どの区画にも同じ確率で T が現れます。0 = テスト部分なし。",
        "Targets in the frequent quarter per block of 24: 6, 9, 12, 15 or 18 (6 = no bias). Other values are rounded to a multiple of 3.": "24 試行のブロックごとに、高頻度の区画にターゲットが現れる回数です：6、9、12、15、18（6 = 偏りなし）。ほかの値は 3 の倍数に丸められます。",
        "Letters in each quarter of the display (3 = 12 letters).": "画面を 4 つに分けた各区画に表示される文字の数です（3 = 12 文字）。",
        "Distance of each L's joint from the end of its bar, in 24ths of the letter size (0 = plain L; higher = more T-like, harder search).": "L の 2 本の線の接合点が、線の端からどれだけ離れているかを、文字の大きさの 24 分の 1 を単位として指定します（0 = 通常の L。大きいほど T に似て、探索が難しくなります）。",
        "After errors: 'Wrong' or 'Too slow' after errors in the scored trials. Practice only: feedback in the practice trials only.": "「誤答のあと」：本試行でも、誤答や時間切れのあとに「不正解」または「遅すぎます」と表示します。「練習のみ」：フィードバックを練習試行だけで表示します。",
        "Ask: after the final question, ask how sure the student is. Skip: leave this question out.": "「尋ねる」：最後の質問のあとに、どのくらい自信があるかを尋ねます。「尋ねない」：この質問を省きます。",
        "The mean interval from the onset of the flash to the target; every trial varies it by up to 100 ms either way. Inhibition of return needs about 300 ms or more; 1.0 used 500 to 700.": "フラッシュの提示開始からターゲットまでの平均間隔です。試行ごとに、この値の前後最大 100 ms の範囲で変わります。復帰の抑制が生じるには、約 300 ms 以上が必要です。バージョン 1.0 では 500〜700 を使っていました。",
        "Two per length: two different sequences at every length; a length counts with at least one correct sequence, and a direction ends after two misses at one length (new, in testing). One per length (older): the previous protocol, unchanged (one sequence per length from 3 to 7 digits, forward first); of the settings below only the response time applies, and its results are kept apart.": "「各桁数で 2 系列」：どの桁数でも、異なる 2 つの系列を出します。少なくとも 1 つの系列に正解すると、その桁数は達成とみなされます。同じ桁数で 2 回誤答すると、その方向（順唱または逆唱）は終わります（新しい方式、試験運用中）。「各桁数で 1 系列（旧方式）」：以前の手続きのままです（3〜7 桁の各桁数で 1 系列、順唱が先）。以下の設定のうち有効なのは回答時間だけで、結果は別に扱われます。",
        "Included: sequences repeated in the same order. Left out: a shorter session without this direction. One of the two blocks always stays included.": "「含める」：系列を同じ順番で答えます。「含めない」：この方向を省いた、短いセッションになります。2 つのブロックのうち、どちらか 1 つは必ず含まれます。",
        "Included: sequences repeated in reverse order. Left out: a shorter session without this direction. One of the two blocks always stays included.": "「含める」：系列を逆の順番で答えます。「含めない」：この方向を省いた、短いセッションになります。2 つのブロックのうち、どちらか 1 つは必ず含まれます。",
        "Forward sequences grow from 3 digits up to this length (7, 8 or 9).": "順唱の系列は 3 桁から始まり、この桁数（7、8、9 のいずれか）まで長くなります。",
        "Backward sequences grow from 2 digits up to this length (6, 7 or 8).": "逆唱の系列は 2 桁から始まり、この桁数（6、7、8 のいずれか）まで長くなります。",
        "Time to enter a sequence: 15 s by default, 12 to 20 s as a marked adaptation; what is typed when it runs out is scored.": "1 つの系列を入力する時間です。初期設定は 15 秒です。12〜20 秒に変更でき、その場合は変更版であることが示されます。時間切れになると、それまでに入力された内容が回答として扱われます。",
        "Balanced: across the class, forward first for every second student. Forward first or Backward first: the same order for everyone.": "「カウンターバランス」：クラスの中で 2 人に 1 人が順唱から始めます。「順唱が先」「逆唱が先」：全員が同じ順序で行います。",
        "Unscored warm-up trials shown before each of the three blocks (this many per block).": "3 つのブロックそれぞれの前に行う慣らしの試行です（1 ブロックあたりの数）。結果には含まれません。",
        "Trials with a dot on the left and with a dot on the right; trials with dots on both sides are twice that, so one and two dots are shown equally often (16 = 64 trials with a dot).": "点が左に出る試行と、右に出る試行の、それぞれの数です。両側に出る試行はその 2 倍なので、点が 1 つの試行と 2 つの試行は同じ数になります（16 = 点が出る試行は 64 試行）。",
        "Trials without a dot; a response there counts as a false alarm. 0 = none.": "点が出ない試行です。ここでの反応は誤警報として数えます。0 = なし。",
        "The string appears in white this long before its colour; the reaction time counts from the colour. 0 = coloured at once (the classic procedure).": "文字列は、色がつく前に、この時間だけ白で表示されます。反応時間は、色がついた時点から測ります。0 = 最初から色つき（古典的な手続き）。",
        "Two lists of 15 words are the standard; one list saves about 85 seconds and gives a coarser personal curve.": "標準は 15 語のリスト 2 つです。リストを 1 つにすると約 85 秒短くなりますが、参加者ごとの曲線は粗くなります。",
        "Free recall after each list. 60 s is the standard; 45 s changes the recall conditions and should be reported as such.": "各リストのあとの自由再生の時間です。標準は 60 秒です。45 秒にすると再生の条件が変わるため、結果を報告するときはそのことを明記してください。",
        "30 s of counting backwards in threes between the last word and the recall (Glanzer & Cunitz, 1966). None: the standard. Every student: everyone counts. Half of the class: assigned at random, so the dashboard compares both curves. A session with the filler task is a variant of its own and is not published in the rankings.": "最後の単語と再生の間に、ある数から 3 ずつ引いていく課題を 30 秒間行います（Glanzer & Cunitz, 1966）。「なし」：標準の設定です。「全員」：全員がこの課題を行います。「クラスの半数」：無作為に割り当てられ、ダッシュボードで 2 つの曲線を比較できます。挿入課題を使うセッションは別のバージョンとして扱われ、ランキングには公開されません。",
        "Free recall after the 24 words. 60 s is the standard; 45 s is a marked variant with its own task version, kept apart from 60-s sessions (not published in the rankings).": "24 語のあとの自由再生の時間です。標準は 60 秒です。45 秒にすると、別の課題バージョンとして記録され、60 秒のセッションとは分けて扱われます（ランキングには公開されません）。",
        "Every run compares two colours with a larger number of colours. 6 is the standard. With 4 the task is less frustrating and should still show a clear difference to two colours. A session with 4 is evaluated on its own and is not listed in the rankings.": "どの実施でも、2 色の場合と、それより多い色数の場合を比べます。標準は 6 色です。4 色にすると課題の難しさによるストレスが減り、それでも 2 色との差ははっきり見られるはずです。4 色のセッションは別に分析され、ランキングには掲載されません。",
        "Time for each recognition answer. 6 s is the standard; 10 s is an accessible mode with its own task version: its results and its duration are labelled and never pooled with 6-s sessions (not published in the rankings).": "再認の回答 1 回ごとの制限時間です。標準は 6 秒です。10 秒はアクセシビリティに配慮したモードで、課題のバージョンが別になります。結果と所要時間にはその表示がつき、6 秒のセッションとまとめて集計することはありません（ランキングには公開されません）。",
        "How long the letter field stays on screen, in whole frames. 50 ms is the classic procedure; a longer field makes the task easier but measures less of the brief visual store (iconic memory). A longer field makes the session a variant with its own version (not published in the rankings).": "文字配列を画面に提示する時間で、フレーム単位で調整されます。50 ms が古典的な手続きです。長くすると課題はやさしくなりますが、短時間の視覚的な貯蔵（アイコニックメモリ）を反映する度合いは小さくなります。長くしたセッションは、独自のバージョンをもつ変更版になります（ランキングには公開されません）。",
        "Time to enter and confirm the marked row. 8 s is the standard; 12 or 16 s help when students enter the letters on a phone. A longer time makes the session a variant with its own version (not published in the rankings).": "示された行を入力して確定するまでの制限時間です。標準は 8 秒です。学生がスマートフォンで文字を入力する場合は、12 秒または 16 秒にすると答えやすくなります。長くしたセッションは、独自のバージョンをもつ変更版になります（ランキングには公開されません）。",
        "3 × 4 field: 3 rows of 4 letters (the standard). 3 × 3 field: 3 rows of 3 letters, an easier field with fewer letters to hold. The letter pad keeps its 18 letters. Any setting other than the standard makes the session a variant with its own version (not published in the rankings).": "3 × 4 の配列：4 文字の行が 3 行（標準）。3 × 3 の配列：3 文字の行が 3 行で、覚える文字が少なく、やさしくなります。文字ボタンはどちらも 18 文字です。標準以外の設定にしたセッションは、独自のバージョンをもつ変更版になります（ランキングには公開されません）。",
        "Movable marker: the first tap or click on the line places a marker; students can drag it or tap again to move it and then choose “Confirm” (version 1.1, the default). First tap counts: the first tap or click counts and cannot be corrected (the original version 1.0).": "動かせる印：線の上を最初にタップまたはクリックすると、印がつきます。学生は印をドラッグするか、もう一度タップして動かし、「確定」を押します（バージョン 1.1、初期設定）。最初のタップで確定：最初のタップまたはクリックが回答になり、修正はできません（元のバージョン 1.0）。",
        "Tall field: 6 × 10 circles (the default). Wide field: 10 × 6 circles, the same 60 circles, the left half columns 1–5, the right half columns 6–10; on a phone it needs landscape.": "縦長のフィールド：6 × 10 個の丸（初期設定）。横長のフィールド：10 × 6 個で、同じ 60 個の丸を使います。左半分は 1〜5 列目、右半分は 6〜10 列目です。スマートフォンでは横向きにする必要があります。",
        "Targets open at the top: the circles open at the top, among circles open at the bottom and closed ones (the default). Targets closed: the closed circles, among circles open on the left or on the right (an object-based variant after the Broken Hearts test of the Oxford Cognitive Screen).": "ターゲットは上が開いた丸：下が開いた丸と閉じた丸の中から、上が開いた丸を探します（初期設定）。ターゲットは閉じた丸：左または右が開いた丸の中から、閉じた丸を探します（Oxford Cognitive Screen の Broken Hearts テストをもとにした、物体を基準とする変形版）。",
        "Circles on a short unscored practice board before each part: 4, 6 or 8. No practice board: each part starts with its scored board.": "各パートの前に行う、短い練習ボードの丸の数です（4、6、8 のいずれか）。練習は結果に含まれません。「練習ボードなし」を選ぶと、各パートは本番のボードから始まります。",
        "Correct sorts in a row that complete a category; then the rule changes without warning. 6 is a pragmatic lecture choice after Nelson (1976); the standard test uses 10.": "この数だけ正しい分類が続くと、1 つのカテゴリーが達成となります。そのあと、予告なしに規則が変わります。6 は Nelson（1976）を参考にした、授業向けの実用的な値です。標準的な検査では 10 を使います。",
        "The task ends after 6 categories or after this many cards, whichever comes first. A value too small for 6 categories is raised automatically.": "6 つのカテゴリーを達成するか、この枚数に達すると、課題が終わります。6 つのカテゴリーに足りない値は、自動的に引き上げられます。",
        "After this long without an answer the next card appears. That counts as no response, not as an error, and the clock pauses while the page is in the background.": "この時間内に回答がないと、次のカードが表示されます。これは無回答として数えられ、誤りには含まれません。ページがバックグラウンドにある間は、時間の計測が止まります。",
        "Unscored warm-up with cards identical to a key card; it gives away no sorting rule.": "見本カードのどれかとまったく同じカードを使う練習です。結果には含まれず、分類の規則の手がかりにもなりません。",
        "The scored fields in each of the two parts (feature and conjunction). Each part also has a practice field, and a field ended by a wrong press is replaced, at most twice per part. 4 fields per part take about 3 minutes, 10 about 6.": "2 つのパート（特徴と結合）のそれぞれで、結果に含まれるフィールドの数です。各パートには、このほかに練習フィールドが 1 個あります。誤った図形を押して終わったフィールドは、各パートで 2 回まで新しいフィールドに置き換えられます。所要時間は、各パート 4 個で約 3 分、10 個で約 6 分です。"
    },
    "buttonLabels": {
        "Red": "赤",
        "Blue": "青",
        "Left": "左",
        "Right": "右",
        "Target Left": "ターゲットは左",
        "Target Right": "ターゲットは右",
        "Left / Blue": "左 / 青",
        "Right / Green": "右 / 緑",
        "Up": "上",
        "Down": "下",
        "Absent": "なし",
        "Present": "あり",
        "Stem Left": "足が左向き",
        "Stem Right": "足が右向き",
        "Same": "同じ",
        "Different": "違う",
        "Noise": "ノイズのみ",
        "Signal": "信号あり",
        "H": "H",
        "S": "S",
        "Normal": "通常",
        "Mirror": "鏡像",
        "Vowel / Odd": "母音 / 奇数",
        "Consonant / Even": "子音 / 偶数",
        "No Match": "違う",
        "Match": "同じ",
        "Left Longer": "左が長い",
        "Right Longer": "右が長い",
        "Lane 1": "レーン 1",
        "Lane 2": "レーン 2",
        "Lane 3": "レーン 3",
        "Lane 4": "レーン 4",
        "Odd": "奇数",
        "Even": "偶数",
        "Go / Right": "Go / 右",
        "Respond": "反応する",
        "Word": "単語",
        "Nonword": "非単語",
        "Positive": "ポジティブ",
        "Negative": "ネガティブ"
    },
    "configOptions": {
        "Peripheral (flash)": "周辺手がかり（フラッシュ）",
        "Central (arrow)": "中心手がかり（矢印）",
        "Practice only": "練習のみ",
        "After errors": "誤答のあと",
        "Skip": "尋ねない",
        "Ask": "尋ねる",
        "One per length (older)": "各桁数で 1 系列（旧方式）",
        "Two per length": "各桁数で 2 系列",
        "Left out": "含めない",
        "Included": "含める",
        "Balanced": "カウンターバランス",
        "Forward first": "順唱が先",
        "Backward first": "逆唱が先",
        "None": "なし",
        "Every student": "全員",
        "Half of the class": "クラスの半数",
        "3 × 3 field": "3 × 3 の配列",
        "3 × 4 field": "3 × 4 の配列",
        "First tap counts": "最初のタップで確定",
        "Movable marker": "動かせる印",
        "Tall field": "縦長のフィールド",
        "Wide field": "横長のフィールド",
        "Targets open at the top": "ターゲットは上が開いた丸",
        "Targets closed": "ターゲットは閉じた丸",
        "No practice board": "練習ボードなし",
        "Four circles": "丸 4 個",
        "Six circles": "丸 6 個",
        "Eight circles": "丸 8 個"
    },
    "library": {
        "stroop_short": {
            "studentAction": "学生は文字の色を答え、書かれた単語は無視します。",
            "principle": "自動性と、競合する刺激次元の間の葛藤",
            "projectorOutput": "一致条件と不一致条件の RT 中央値と、ストループ効果（ミリ秒）",
            "lectureHallFit": "短時間で終わる、よく知られた課題です。授業で得たばらつきの大きいデータでも、効果が安定して現れます。",
            "resultHint": "ストループ効果は、不一致 RT から一致 RT を引いた差です。単語が文字の色と違う色を表しているとき、文字の色を答えるのに余分にかかる時間を示します。キー押しで答える実験室研究では、通常 50〜100 ms です。授業での短い実施では、これより小さい値になることが多いです。値が大きいほど、単語を自動的に読んでしまうことによる干渉が強いことを意味します。"
        },
        "flanker": {
            "studentAction": "学生は中央の矢印の向きを答え、両側の矢印（フランカー）は無視します。",
            "principle": "反応葛藤のもとでの選択的注意",
            "projectorOutput": "一致条件と不一致条件の RT と、フランカー効果",
            "lectureHallFit": "操作が簡単でテンポが速く、干渉のパターンが安定して現れます。",
            "resultHint": "フランカー効果は、不一致 RT から一致 RT を引いた差です。両側の矢印が中央のターゲットの矢印と逆を向いているとき、反応がどれだけ遅くなるかを示します。通常は正の値になります（実験室研究やオンライン研究では 25〜50 ms が多いです）。値が大きいほど、無関係な両側の矢印を無視するのが難しかったことを意味します。"
        },
        "simon": {
            "studentAction": "学生は課題に関係のある特徴に反応し、刺激の位置は無視します。",
            "principle": "刺激反応適合性と、課題に無関係な空間情報による自動的な活性化",
            "projectorOutput": "刺激と反応の位置が対応するときと対応しないときの RT と、サイモン効果",
            "lectureHallFit": "短い課題で効果がはっきり現れ、ストループ課題やフランカー課題と比べやすいです。",
            "resultHint": "サイモン効果は、不一致 RT から一致 RT を引いた差です。位置は課題に関係がないのに、丸が正しい回答キーと反対の側に現れると反応が遅くなります。通常は小さめの正の値になります。刺激の位置が、同じ側の反応を自動的に活性化するためです。"
        },
        "negative_priming": {
            "studentAction": "学生は対になった 2 つの試行を通して、一方の項目を無視し、もう一方の項目に反応します。",
            "principle": "無視した情報が、そのあとの処理に測定可能なコストを残すことがあります。",
            "projectorOutput": "無視した刺激が次にターゲットになる試行と統制試行の RT の差",
            "lectureHallFit": "選択的注意がもたらす影響を扱う授業に向いています。",
            "resultHint": "ネガティブプライミングは、ネガティブプライム（NP）試行の RT から統制試行の RT を引いた差です。直前の試行で無視した妨害刺激の数字が今回のターゲットになると、反応は通常わずかに遅くなります（小さな正の値）。その数字の表象が、直前に抑制されたばかりだからです。"
        },
        "task_switching": {
            "studentAction": "学生は 2 つの簡単な分類規則を切り替えながら答えます。",
            "principle": "課題セットの慣性と認知的柔軟性",
            "projectorOutput": "反復試行と切り替え試行の RT 中央値と、切り替えコスト",
            "lectureHallFit": "学生が切り替えコストを自分で実感でき、効果について話し合いやすい課題です。",
            "resultHint": "切り替えコストは、切り替え試行の RT から反復試行の RT を引いた差です。規則（文字の課題か数字の課題か）が直前の試行から変わったときに、余分にかかる時間を示します。通常ははっきりした正の値になり（100〜300 ms が多いです）、課題セットを組み替えるための時間を反映しています。"
        },
        "stop_signal": {
            "studentAction": "学生は Go 刺激にすばやく反応しますが、ストップシグナルが出たときは反応を止めようとします。",
            "principle": "反応的な抑制と、直接は観察できない停止の速さ",
            "projectorOutput": "Go 試行の RT、停止の成功率、SSRT の概算値",
            "lectureHallFit": "理論的な内容が豊富で、ねらいをはっきり示せば、講義の中でも十分に行える短さです。",
            "resultHint": "SSRT（概算）は、すでに始まった反応を取り消すのにかかる時間の推定値です（Go 試行の RT から平均 SSD を引いた値）。通常は約 200〜280 ms で、値が小さいほど抑制が速いことを意味します。ストップシグナルの遅延時間（SSD）は停止できたかどうかに応じて調整されるため、停止の成功率は 50% 近くになります。"
        },
        "posner_cueing": {
            "studentAction": "学生は、空間手がかりのあとに現れる三角形が上向きか下向きかを答えます。手がかりは周辺のフラッシュ（有効、無効、中立）です。設定「手がかりの種類」で、中央の矢印（有効、無効）に変えることもできます。",
            "principle": "注意の定位と手がかりの有効性",
            "projectorOutput": "有効条件と無効条件の RT 中央値と、手がかり効果",
            "lectureHallFit": "単純で、注意の理論の中心にあり、その場ですぐに説明できる課題です。手がかりはターゲットの前に出る周辺のフラッシュで（SOA の初期値は 150 ms、100〜1,000 ms の範囲で変更できます）、ターゲットの位置を予測します。初期設定では、方向を示す手がかりの 75% が有効です。50% まで下げることができ、その場合は予測に役立たない手がかりになります。したがって初期設定では、手がかりの位置での促進に、外発的な注意の捕捉と随意的な定位の両方が含まれます。バージョン 1.1 から、学生はターゲットの位置ではなく形（上向きか下向きの三角形）を答えます。位置を答えさせると、手がかり効果に反応プライミングが混ざります（フラッシュが同じ側の反応を準備させます）。形を弁別させれば、これは起こりません。「復帰の抑制」の課題は同じ画面を使いますが、フラッシュは予測に役立たず、遅延も長いため、促進がコストに変わります。バージョン 1.2 からは、設定「手がかりの種類」で、フラッシュの代わりに中央の矢印を選べます（内発的定位）。この場合、中央の十字が一方の枠を指す矢印に変わり、回答するまで表示されます。中立試行はなく（初期設定は 64 試行、有効率 75% では有効 48 試行、無効 16 試行）、SOA の初期値は 500 ms です（300〜1,000 ms。矢印の効果が十分に現れるには約 300 ms が必要です。Chica et al., 2014）。課題の説明では規則を伝えます（有効率 75% では「4 試行のうち 3 試行では、矢印の指す枠に三角形が現れます」）。規則を伝えないと、効果が見られない人がいるためです（Chica et al., 2014）。有効率 75% の中心手がかり、弁別反応、500 ms 以上の SOA という条件で、Chica et al.（2014）は平均約 30 ms の効果を報告しています（この中心手がかりは、矢印、顔、左右対称の記号をまとめたもので、差の標準偏差は 44 ms です）。したがって学生一人ひとりの値は大きくばらつき、頼りになるのはクラスの値です。矢印は、何も予測しないときにも注意をわずかに動かします（Tipples, 2002：16〜19 ms、Ristic, Friesen & Kingstone, 2002：約 22 ms）。そのため、矢印の効果は大部分が随意的ですが、すべてがそうとは言えません。フラッシュと違い、SOA が長くなっても復帰の抑制には変わりません（Chica et al., 2014）。矢印の手がかりには独自のバージョンがあり、その結果をフラッシュの結果と一緒にランキングしたり、比較したりすることはありません。",
            "resultHint": "手がかり効果は、無効 RT の中央値から有効 RT の中央値を引いた差です。値が正のときは、注意がフラッシュに引きつけられたことを示します。手がかりの位置に出たターゲットは速く見分けられ、誤った手がかりが出ると時間が余分にかかります。通常は約 20〜50 ms です。",
            "variantResultHint": "手がかり効果は、無効 RT の中央値から有効 RT の中央値を引いた差です。値が正のときは、注意が矢印に従ったことを示します。矢印の指す枠に出たターゲットは速く見分けられ、誤った矢印が出ると時間が余分にかかります。中心手がかりが 75% の試行で正しい枠を指し、この課題のような弁別課題を使い、手がかりとターゲットの間隔が 500 ms 以上のとき、平均値は約 30 ms です（Chica et al., 2014）。矢印が正しい割合がこれより低いと、効果は小さくなります。一人ひとりの結果は大きくばらつきます。"
        },
        "attentional_network": {
            "studentAction": "学生はターゲットの向きを答えます。手がかりによって喚起と定位が、フランカーによって葛藤が操作されます。",
            "principle": "注意は単一の機能ではなく、複数の成分からなります。",
            "projectorOutput": "喚起による促進、定位による促進、葛藤コスト",
            "lectureHallFit": "内容は密ですが効率がよく、注意の全体像を扱う講義に向いています。",
            "resultHint": "喚起、定位、葛藤は、3 つの注意ネットワークの働きを調べる RT の差です。警告の手がかりは反応を速くし（喚起）、位置を示す手がかりはさらに反応を速くし（定位）、不一致のフランカーは反応を遅くします（葛藤）。通常は 3 つとも正の値になり、葛藤が最も大きくなります。"
        },
        "attentional_blink": {
            "studentAction": "学生は、次々とすばやく切り替わる視覚刺激の中から 2 つのターゲットを見つけます。",
            "principle": "高速逐次視覚提示（RSVP）のもとでの注意の時間的な限界",
            "projectorOutput": "ラグごとの T2 正答率と、注意の瞬きの大きさ",
            "lectureHallFit": "見た目が印象に残り、注意の時間的な限界を扱う授業で、理論的に掘り下げられる課題です。",
            "resultHint": "瞬きの大きさは、ラグ 8 の T2 正答率からラグ 2 の T2 正答率を引いた差です（T1 に正答した試行のみ）。2 つ目のターゲットは、ラグ 2 では見落とされることが多く、ラグ 8 までには再び見えるようになります。はっきりした正の値が、古典的な注意の瞬きです。T1 検出率は、1 つ目のターゲットをどのくらい確実に見つけられたかを示します。"
        },
        "inhibition_of_return": {
            "studentAction": "学生は、予測に役立たないフラッシュから長めの間隔をおいて現れる三角形が、上向きか下向きかを答えます。",
            "principle": "注意の定位は、時間がたつと抑制に転じることがあります。",
            "projectorOutput": "遅延が長いときの手がかりによるコストと、IOR 効果",
            "lectureHallFit": "基本的な手がかり効果をすでに学んだあとの、後半の授業に向いています。画面はポズナーの手がかり課題と同じですが、フラッシュは予測に役立たず（ターゲットが手がかりの側に出るのは試行の半分です）、手がかりとターゲットの間隔が長くなっています（初期設定では平均 600 ms、試行ごとに最大 100 ms 変動します。300〜1,500 ms の範囲で変更できます）。注意は、光った位置をすでに離れており、そこでの反応は遅くなります。バージョン 1.1 から、ポズナーの手がかり課題 1.1 と同じく、学生はターゲットの位置ではなく形（上向きか下向きの三角形）を答えます。位置を答えさせると、手がかり効果に反応プライミングが混ざりますが、形を弁別させれば混ざりません。",
            "resultHint": "IOR の値は、手がかり側の RT 中央値から反対側の RT 中央値を引いた差です。この課題のように手がかりとターゲットの間隔が長いときは、正の値が予想されます。先に光った位置に注意が戻ることが抑制されるため、そこでの反応が遅くなります。手がかりの直後に見られる促進とは逆の結果です。"
        },
        "visual_search_2afc": {
            "studentAction": "学生は、易しい探索条件と難しい探索条件で、ターゲットの位置を答えます。",
            "principle": "探索の効率と、項目数の効果の考え方",
            "projectorOutput": "探索の傾き（画面上の 1 項目あたりの ms）と、特徴探索と結合探索の傾きの差",
            "lectureHallFit": "見た目がわかりやすく、操作が簡単で、クラス全体のパターンがとてもはっきり現れます。",
            "resultHint": "傾きは、画面上の項目が 1 つ増えるごとに探索時間がどれだけ延びるかを示します。両方の枠の項目を合わせて数えます。特徴探索の傾きは、通常はほぼ 0 です。項目がいくつあっても、色の違う 1 つがすぐに目に飛び込んでくるためです。結合探索の傾きははっきりした正の値になり、項目を 1 つずつ調べていることを反映しています。「傾きの差」は、この 2 つの差です。"
        },
        "popout_search": {
            "studentAction": "学生は、特徴探索と結合探索の画面で、ターゲットがあるかないかを判断します。",
            "principle": "特徴探索と結合探索の比較",
            "projectorOutput": "探索の種類による RT 中央値と傾きの違い",
            "lectureHallFit": "基本の 2AFC 版の視覚探索と同じく特徴探索と結合探索を比べますが、古典的な「あり / なし」の判断を使います（Treisman & Gelade, 1980）。試行の半分ではターゲットが現れないため、学生はすべての項目を調べる探索（悉皆探索）も体験します。ポップアウト探索になるのは易しい条件だけです。傾きは、ターゲットがある試行から計算します。2AFC 版のほうが、少ない試行数できれいな傾きが得られます。ターゲットのない試行も授業で扱うときは、この版を選んでください。",
            "resultHint": "傾きは、項目が 1 つ増えるごとに延びる探索時間です（ms/項目）。特徴探索の傾きは、通常はほぼ 0 です（項目がいくつあっても、色の違う丸がすぐに目に飛び込んできます）。結合探索の傾きははっきりした正の値になるため、RT 中央値は結合条件のほうが長くなります。"
        },
        "location_probability": {
            "studentAction": "学生は、たくさんの L の中から横に倒れた T を探し、T の足（T の字の縦棒）がどちらを向いているかを答えます。学生には知らせませんが、前半のパートでは、画面を 4 つに分けた区画のうち 1 つに T がより多く現れます（位置確率学習。英語では probability cueing とも呼ばれます）。後半のパートではどの区画にも同じ確率で現れ、学習された偏りが残るかどうかを調べます。最後に、T が最も多く現れた場所を尋ねます。",
            "principle": "よく似た文字の中からターゲットを見つける",
            "projectorOutput": "パート 1（学習）とパート 2（すべての区画が同じ確率）について、高頻度の区画とほかの区画の探索時間を示します。主な指標はパート 1 での短縮量（ms）で、短期的な反復の効果も含みます。ダッシュボードには、パート 2 での短縮量とその信頼区間および d_z（学習の証拠）、反復の影響についての記述的な確認、自分の高頻度の区画を答えられた学生の割合も表示されます。",
            "lectureHallFit": "休憩なしで進みます。セッションの画面には実験計画の説明が出るため、セッションは授業の前か、プロジェクターの映像を消した状態で作成してください。結果を表示するまでは、何を調べる課題かを話さないでください。学生が取り組んでいる間は、ダッシュボードではなく投影モードの画面を映し、全員が最後の質問に答え終わるまで静かにするよう伝えてください。学生が自分の結果を見られるのは、クラスの結果を表示したあとです。",
            "resultHint": "パート 1 では、T がほかの区画より多く現れる区画が 1 つありました。これが自分の「高頻度の区画」です。「自分の短縮量、パート 1」は、ほかの区画での探索時間から、高頻度の区画での探索時間を引いた差です。値が正のときは、T がよく現れた場所で速く答えたことを意味します。この短縮の一部は、T が直前の画面と同じ区画に続けて現れやすかったことによるものです。パート 2 ではどの区画にも同じ確率で現れたため、そこでも短縮が残っていれば、どこを見ればよいかを学習したことを示す、よりよい手がかりになります。1 人の結果は大きく変動します。効果はクラスの平均値に現れます。"
        },
        "n_back": {
            "studentAction": "学生は、いまの項目が n 個前の項目と同じかどうかを判断します。",
            "principle": "情報の連続的な更新と、ワーキングメモリの負荷",
            "projectorOutput": "ヒット率、誤警報率、d′、RT",
            "lectureHallFit": "短い課題で、すでに知っている学生も多く、負荷が高まることを直感的に理解できます。",
            "resultHint": "d′ は、「同じ」試行と「違う」試行をどのくらいよく区別できたかを示します。通常は 0 をはっきり上回り、値が大きいほど、ワーキングメモリの更新がうまくできたことを意味します。ヒットが多く誤警報が少ないと、d′ は大きくなります。RT 中央値は反応の速さを表します。"
        },
        "digit_span": {
            "studentAction": "学生は、短い数字の列を同じ順番（順唱）と逆の順番（逆唱）で再生します。桁数ごとに異なる 2 つの系列があり、一方が正しければその桁数は達成とみなします。同じ桁数で 2 回誤ると、その方向は終わります。",
            "principle": "即時記憶の容量と、逆唱に加わる負担",
            "projectorOutput": "主な指標は順唱スパンで、順唱スパンと逆唱スパンを並べて示します。ダッシュボードには、方向ごとの正答系列の割合と、最長の桁数を達成した学生の数、最初の桁数を達成できなかった学生の数も表示されます。",
            "lectureHallFit": "短くて直感的にわかりやすく、記憶容量についての古典的な考え方と結びつけやすい課題です。桁数ごとに 2 系列を使うのは、臨床のスパン検査や Treviño et al.（2021）と同じ方式です。桁数ごとに 1 系列だった以前の方式（いまも設定で選べます）に比べて、たまたま易しい、または難しい 1 つの系列にスパンが左右されにくくなります。所要時間の目安は両方向で 4〜8 分、片方の方向だけなら 2〜4 分です。ブラウザで数字を見せる方法は、口頭で行う検査を応用したもので、臨床上の基準値はありません。",
            "resultHint": "順唱スパンは、この課題で何桁の数字を元の順番どおりに再生できたかを示します。逆唱ではさらに順番を逆にする必要があるため、2 つの結果を分けて示しています。桁数ごとに 2 つの系列を使うことで、特に易しい、または難しい 1 つの系列の影響が小さくなります。短い実施の結果は、覚え方の工夫、注意、慣れ、入力のしかたにも影響されます。これは授業用の実演で、診断のための基準値はありません。",
            "teachingNote": "順唱スパンは、学生が何桁の数字を示された順番どおりに再生できたかを示します。逆唱ではさらに順番を逆にする必要があるため、2 つのスパンは平均せずに並べて示します。桁数ごとに 2 つの系列を使うと、易しい、または難しい 1 つの系列にスパンが左右されにくくなります。最長の桁数に達したスパンは「その桁数以上」という下限値です。最初の桁数を達成できなかった場合は、開始の桁数より 1 小さい値として数えます。このブラウザ版は授業用の改変版で、診断のための基準値はありません。",
            "discussionQuestions": [
                "桁数ごとに 2 つの系列を使うと、1 つの場合より推定が安定するのはなぜですか？",
                "最長の桁数で「以上」となることは、クラスの平均値にとって何を意味しますか？",
                "逆唱スパンが順唱スパンより短くなることが多いのはなぜですか？",
                "数字を画面で見せるこのブラウザ版に、臨床上の基準値がないのはなぜですか？"
            ]
        },
        "spatial_working_memory": {
            "studentAction": "学生は、格子の上に順に示された位置を、同じ順番で再生します。",
            "principle": "視空間性ワーキングメモリの容量",
            "projectorOutput": "スパンの推定値と、系列の長さ別の正答率",
            "lectureHallFit": "タッチ操作に向いていて、言語性の記憶と空間性の記憶を比べるときに役立ちます。",
            "resultHint": "記憶スパン（閾値）は、空間性ワーキングメモリの容量の推定値です。確実に再生できた正方形の系列の最大の長さを示し、成人では通常 5〜6 程度です。系列の長さ別の正答率は、短い系列では高いままで、このスパンを超えると急に下がるのが普通です。"
        },
        "change_detection": {
            "studentAction": "学生は、短い間隔のあとに表示された画面が、最初の画面から変化したかどうかを判断します。",
            "principle": "視覚性ワーキングメモリの限界と、容量の推定",
            "projectorOutput": "項目数ごとの正答率と、容量 K の推定値",
            "lectureHallFit": "ワーキングメモリの測定を中心に扱う授業に向いています。",
            "resultHint": "視覚性ワーキングメモリの容量（Cowan の K）は、色のついた四角形をいくつ同時に保持できたかの推定値です。今回のような短い実施では、学生の値は通常 2〜3 個程度です。古典的な実験室研究の推定値は 3〜4 個程度です。正答率は、項目数 2 ではほぼ 100% になることが多く、項目数 4 と 6 では下がります。画面の項目数が容量を超え、K が頭打ちになるためです。"
        },
        "serial_reaction_time": {
            "studentAction": "学生は刺激の現れる位置にすばやく反応します。その間、隠れた規則性が繰り返されています。",
            "principle": "潜在的な系列学習",
            "projectorOutput": "反復系列とランダム系列の RT 中央値と、系列変更コスト",
            "lectureHallFit": "気づかないうちにも学習が生じうることを、授業の中で鮮やかに示せる課題です。",
            "resultHint": "系列変更コストは、繰り返しのパターンがランダムな位置に置き換わったときに、反応がどれだけ遅くなるかを示します（ランダム系列の RT − 反復系列の RT）。値がはっきり正のときは、系列が潜在的に、多くの場合は気づかないまま学習されたことを示します。練習した反応のほうが速くなるためです。"
        },
        "signal_detection": {
            "studentAction": "学生は、視覚ノイズの中にかすかな信号があるかどうかを判断します。",
            "principle": "感度、判断基準、不確実な状況での判断",
            "projectorOutput": "ヒット率、誤警報率、d′、判断基準",
            "lectureHallFit": "注意の講義と心理物理学をつなぐのに適した課題です。",
            "resultHint": "感度（d′）はヒット率と誤警報率から計算し、信号をノイズからどのくらいよく区別できたかを示します。値が大きいほどよく区別できており、0 に近いときは当て推量を意味します。判断基準（c）は反応の偏りを表します。正の値は慎重な答え方（「ノイズのみ」が多い）、負の値は「信号あり」と答えやすい傾向を意味します。"
        },
        "motion_decision": {
            "studentAction": "学生は、ノイズを含む点の動きを見て、運動の方向を判断します。",
            "principle": "不確実な状況での知覚的証拠の蓄積",
            "projectorOutput": "コヒーレンスごとの正答率と、感度の傾き",
            "lectureHallFit": "見た目に興味を引く課題で、心理測定関数から見た難しさについて話し合うのに役立ちます。",
            "resultHint": "コヒーレンスが 5% から 30% に上がると、通常は正答率が上がり、RT は短くなります。同じ方向に動く点が増えるほど、方向を判断しやすくなるためです。感度の傾きは、コヒーレンス 1 単位あたりの正答率の伸びを示します。はっきりした正の傾きが予想されるパターンです。"
        },
        "navon_global_local": {
            "studentAction": "学生は、階層的な刺激について、大域レベルまたは局所レベルの文字を答えます。",
            "principle": "大域処理と局所処理、階層的な知覚",
            "projectorOutput": "大域優先性の効果と、正答率のパターン",
            "lectureHallFit": "知覚や注意の講義に加えると、概念の理解を深められる課題です。",
            "resultHint": "大域優先性（局所 RT − 大域 RT）は、通常は正の値になります。大きな文字のほうが、小さな文字より速く見分けられるためです。干渉効果（不一致 RT − 一致 RT）も通常は正の値になります。もう一方のレベルに食い違う文字があると、反応が遅くなるためです。"
        },
        "mental_rotation_letters": {
            "studentAction": "学生は、回転した文字が通常の形か鏡像かを判断します。",
            "principle": "心的な変換と空間表象",
            "projectorOutput": "角度ごとの RT と誤答率、回転の傾き",
            "lectureHallFit": "直感的にわかりやすい古典的な課題で、結果のパターンを学生がすぐに理解できます。",
            "resultHint": "回転の傾きは、文字を頭の中でまっすぐに起こすとき、傾きが 1° 増えるごとに反応時間がどれだけ延びるかを示します。角度別の RT が 0° から 180° まで一貫して長くなり、傾きが正になるのは、心的回転が少しずつ連続的に（アナログ的に）進むことを示す古典的な特徴です。角度別の誤答率からは、角度が大きく時間が長いときに、誤答も増えていたかどうかがわかります。"
        },
        "mental_rotation_objects": {
            "studentAction": "学生は、回転した 2 つの 3D 図形を比べて、同じ形か鏡像かを判断します。",
            "principle": "複雑な立体図形の心的回転",
            "projectorOutput": "角度差による RT と誤答率の変化、回転の傾き",
            "lectureHallFit": "心的回転の基本的な考え方を学んだあとに、さらに深めるための課題です。",
            "resultHint": "3D 回転の傾きは、2 つの図形の角度差が 1° 増えるごとに、時間が何 ms 延びるかを示します。角度差ごとの RT は、通常 0° から 180° まで一貫して長くなり、はっきりした正の傾きになります。これは、一方の図形をもう一方に重なるまで頭の中で回転させていることを示す特徴です。角度差ごとの誤答率からは、角度差が大きく時間が長いときに、誤答も増えていたかどうかがわかります。"
        },
        "mueller_lyer": {
            "studentAction": "学生は、2 つのミュラー・リヤー図形のうち、どちらが長く見えるかを判断します。",
            "principle": "知覚は構成的な過程で、一定の方向に偏ることがあります。",
            "projectorOutput": "同じ長さの線での錯視の偏りと、実際の長さとは逆の判断の割合（クラス全体）",
            "lectureHallFit": "その場で自分の見え方を体験し、クラス全体の集計でも確かめられるため、講義に向いています。",
            "resultHint": "錯視の強さは、2 本の線が同じ長さの試行で、矢羽が外側に開いた線（外向図形）を長いと判断した割合です。50% を大きく上回る値は、古典的な効果を示します。「錯視と実際の長さ」は、矢羽が内側に閉じた線（内向図形）のほうが実際には長いのに、外向図形を選んだ割合です。この場合は、錯視が実際の長さを上回ったことになります。"
        },
        "redundant_target": {
            "studentAction": "学生は、注視点の左、右、または両側に同時に点が一瞬現れたら、できるだけ速く 1 つのキーを押します（点が 1 つの試行と 2 つの試行は同じ数です）。少数の試行では点が現れず、反応する必要はありません。",
            "principle": "短い視覚信号への単純な反応",
            "projectorOutput": "点が 1 つのときと 2 つのときの反応時間の中央値と、冗長性利得（点 1 つ − 点 2 つ）を示します。ダッシュボードには、左右別の値、速いほうの側と比べた利得、点の見落とし、誤警報、早すぎる反応も表示されます。",
            "lectureHallFit": "学生には「点への反応課題」という名前で表示されます。名前から効果は推測できないため、クラスで実験計画を考えてもらうことができます。回答キーは 1 つだけで、所要時間は約 2 分半です。スマートフォンでも横向きで行えます。点が 2 つのときは、1 つのときよりわずかに速く反応します。これは冗長ターゲット効果（redundant target effect）と呼ばれます（Schmid & Schenk, 2022）。この効果はミリ秒で見ると小さいものの、標準化した効果量では大きい値になります。Schmid, Hesse & Schenk（2023）のメタ分析は、出版バイアスを補正したうえで、健康な成人の効果を g = 0.96 と推定し、群としての効果を検定力 95% で検出するには約 14 人で足りるとしています。一方、一人ひとりを見ると効果が現れないことも多く、群について言えることと個人について言えることの違いを話し合うよい機会になります。実験計画と集計の方法は、この課題を要望した研究者の研究室にならっています。点が 1 つの試行と 2 つの試行は同じ数で、中央の十字は常に表示され、点 1 つの値は左右それぞれの中央値の平均です。",
            "resultHint": "冗長性利得は、点が 1 つのときの自分の反応時間の中央値（左右の平均）から、点が 2 つのときの中央値を引いた差です。値が正のときは、点が 2 つ現れたときのほうが速く反応したことを意味します。これが冗長ターゲット効果です。効果は小さいため、1 人の結果は大きく変動し、負の値になることもあります。効果はクラスの平均値に現れます。"
        },
        "delay_discounting": {
            "studentAction": "学生は、いますぐの €500 と、待ったあとの €1,000 のどちらかを 5 回選びます。待ち時間は回答のたびに調整され、2 つの金額が本人にとって同じ価値になる待ち時間を絞り込みます。",
            "principle": "いますぐの少ない金額と、あとでの多い金額の選択",
            "projectorOutput": "等価遅延（あとでもらう €1,000 が、いますぐの €500 と同じ価値になる待ち時間）のクラスでの分布と、その平均値を示します。あわせて、あとの金額が選ばれた割合、最初の選択であとの金額を選んだ人数、尺度の端に達した人数も示します。",
            "lectureHallFit": "選択にかかる時間は 1 分未満で、練習はなく、スマートフォンの縦向きでも行えます。論文として発表されている 5 試行の遅延調整課題（Koffarnus & Bickel, 2014）で、学生ごとにおおよその等価遅延が得られます。クラスの分布からは、待つことと金額をどう比べるかが人によって大きく異なることがわかります。結果は、仮想のお金を使った、今日の条件のもとでの選好です。衝動性の診断ではなく、実験的な条件の比較もありません。結果のページでは、双曲線モデル V = A / (1 + kD)（k = 1 / ED50）を説明しています。",
            "resultHint": "5 回の選択から、€1,000 がいますぐの €500 と同じくらい魅力的に感じられる、およその待ち時間を絞り込みました。この時間が短いほど、この課題では、待つことで価値が大きく下がったことを意味します。割引率 k は、これを双曲線モデル V = A / (1 + kD) で表します。D 日後に受け取る金額 A の、今日の時点での価値が V です。k = 1 / ED50 は、1 を「同じ価値に感じる待ち時間」（日数）で割った値です。クラスの分布は、選び方が人によって異なることを示すもので、個人について判断するためのものではありません。",
            "teachingNote": "遅延割引とは、あとで得られる利得の価値が、同じ利得をいますぐ得る場合より低く感じられることです。この短い課題では、5 回の選択から、価値が等しくなるおおよその待ち時間を推定します。クラスの分布は、今日の条件のもとでの違いを示します。個人の診断や評価には使えません。",
            "discussionQuestions": [
                "いますぐ少ない金額をもらうほうを選ぶのは、どのような理由からでしょうか？",
                "本物のお金やもっと大きな金額だったら、選択は変わるでしょうか？",
                "この課題で、良い値や悪い値がないのはなぜですか？"
            ]
        },
        "contingency_learning": {
            "studentAction": "学生は、4 文字の文字列の色を 4 つのキーまたはボタンで答えます。#### を使った練習 16 試行のあと、中立語 4 語を使った 144 試行を 3 ブロックで行い、最後に、気づいたことについての短い質問 5 つに答えます。",
            "principle": "短い文字列の色をすばやく答える",
            "projectorOutput": "単語と色の高頻度の組み合わせと低頻度の組み合わせについて、正答試行の平均反応時間、随伴性効果（低頻度 − 高頻度）、誤答率を示します。さらに、3 つのブロックそれぞれの効果と、最も多く組み合わされた色をあとで正しく答えられた単語とそうでない単語での効果も示します。ここまでは、自分の効果を計算できた学生のデータです。全員については、規則性に気づいた人数（はい、いいえ、わからない）、多く組み合わされた色を正しく答えた数、その確信度を示します。",
            "lectureHallFit": "所要時間は約 5 分です。4 つの回答キー（S、D、J、K）か、スマートフォンでは 4 つのボタンで答えます。初期設定では、文字列が白で 250 ms 表示されてから色が変わります（設定「先行提示」。0 にすると最初から色つきで表示され、古典的な手続きになります）。学生には「色をすばやく答える」という名前で表示されます。4 つの中立語は、それぞれ試行の 75% で決まった 1 色で現れ、この高頻度の組み合わせへの正答は速くなる傾向があります（色と単語の随伴性学習、Schmidt, Crump, Cheesman & Besner, 2007, 実験 1）。この授業用の短縮版（48 試行 × 3 ブロック、本試行でのフィードバックなし、独自のドイツ語の単語、画面に合わせた配色）は、元の実験の頻度構造を保っていますが、この版そのものの予備実験が必要で、効果の大きさは保証できません。最後の質問は印象を記述するもので、意識的な学習と無意識的な学習を区別することはできません。話し合いの論点：全体ではどの色も同じ頻度で現れるようにしてあるのはなぜか。単語と色の組み合わせを学生ごとに無作為に決めるのはなぜか。速いけれども誤答の多い条件は何を意味するか。意識について何かを主張するには、何が必要か。",
            "resultHint": "どの単語も、たいてい同じ色で現れていました。その色は単語の試行の 75% で使われ、残りの 3 色は同じ割合で、まれにしか現れませんでした。クラス全体では、高頻度の組み合わせへの正答が、低頻度の組み合わせより速くなることがあります。随伴性効果は、低頻度の反応時間から高頻度の反応時間を引いた差です。課題はあくまで文字の色を答えることでしたが、続けるうちに、単語が正答の追加の手がかりになった可能性があります。正の効果は、こうした規則性が利用されたという考えと合っています。関係に気づいた人もいれば、はっきりしなかった人もいます。最後の短い質問はこうした印象を記述するもので、意識的な学習と無意識的な学習を区別することはできません。自分の効果が表示されないときは、その下に理由が示されます。たとえば、分析に使える回答が少なすぎる場合や、正答率が 75% 未満の場合です。その場合も、クラスの結果は見ることができます。",
            "teachingNote": "どの単語も、試行の 75% で同じ色で現れました。残りの 3 色は、同じ割合で、まれにしか現れませんでした。クラスの平均値では、高頻度の組み合わせへの正答のほうが速くなることがあります。課題はあくまで文字の色を答えることでしたが、続けるうちに、単語が正答の追加の手がかりになった可能性があります。正の随伴性効果は、こうした規則性が利用されたという考えと合っています。関係に気づいた人もいれば、はっきりしなかった人もいます。最後の短い質問はこうした印象を記述するもので、意識的な学習と無意識的な学習を確実に区別することはできません。",
            "discussionQuestions": [
                "全体ではどの色も同じ頻度で現れるようにしてあるのはなぜですか？",
                "単語と色の組み合わせが人によって違うのはなぜですか？",
                "反応が速くなると同時に誤答も増えているとき、反応の速さから何が言えますか？",
                "意識について何かを主張するには、さらにどのような研究が必要ですか？"
            ]
        },
        "serial_position": {
            "studentAction": "学生は 15 語のリストを 2 つ、1.5 秒ごとに 1 語ずつ見ます。リストが終わるたびに、覚えている単語を 60 秒以内に 1 語ずつ入力します。はじめに 3 語の練習リストがあります。",
            "principle": "1 語ずつ示される単語リストを覚える",
            "projectorOutput": "リスト内の 15 の位置について、クラスの再生率とその信頼区間を示す曲線、パーセントポイントで示した初頭効果（1〜3 番目 − 7〜9 番目）と新近性効果（13〜15 番目 − 7〜9 番目）、もう一方のリストの単語の入力、どちらのリストにもない単語の入力",
            "lectureHallFit": "所要時間は約 3 分半です。文字入力で答え、スマートフォンの縦向きでも行えます。学生には「単語を覚える」という名前で表示されます。クラスの曲線には、通常、系列位置効果が見られます。最初のほうの単語はよく再生され（初頭効果）、直後再生では最後のほうの単語もよく再生され（新近性効果）、中ほどの単語が最も再生されません（Murdock, 1962、Glanzer & Cunitz, 1966）。単語は編集上の判断で選んだもので、標準化されたものではありません。また、この版そのものの予備実験が必要です（ドイツ語：元の仕様の名詞。ただし Hose と Insel は Dose と Pinsel に見た目が似すぎていたため、Glocke と Spiegel に置き換えました。英語：同じ種類の独自の単語）。学生には 30 通りの提示順のうち 1 つが割り当てられます。提示順は両方のリストの順番を巡回的にずらしたもので、どちらのリストが先になる場合もあります。サーバーがクラス全体で提示順の数をそろえるため（先に出るリストは 2 人ごと、ずらし方は 15 人ごと）、どの単語もすべての位置に均等に現れます。採点は、表記をそろえたうえでの完全一致です（大文字と小文字、ウムラウト、前後の句読点）。入力ミスを許容した集計は別に示します。話し合いの論点：曲線の両端が高くなるのはなぜか。直後再生は最後のほうの単語にどう役立つか。リハーサルが最初のほうの単語に役立つのはなぜか。1 人の学生の 2 つのリストより、クラスの曲線のほうが多くを語るのはなぜか。設定「挿入課題」：再生の前に毎回、3 ずつ引いていく逆算を 30 秒間行います。学生全員に行うことも、クラスの無作為に選んだ半分だけに行うこともできます。Glanzer & Cunitz（1966, 実験 2）では、このような挿入課題によって曲線の新近性の部分が消え、それより前の位置はほとんど変わりませんでした。クラスの半分だけに行う設定では、2 つの曲線を 1 つの図で見られます。",
            "resultHint": "思い出しやすさは、項目がリストのどこに現れたかによって変わることが多いです。最初のほうの項目は余分に学習される分だけ有利になることがあり、最後のほうの項目は、直後に再生するときにはまだ思い出しやすいことが多いです。覚え方、材料、提示のタイミングも、このパターンに影響します。今回の短い実施は 1 つの例にすぎません。1 人の短い曲線よりも、クラスの曲線のほうが多くのことを教えてくれます。",
            "teachingNote": "学生 1 人の値は、位置ごとに、2 つのリストを行った場合は 0%、50%、100% のいずれか、1 つの場合は 0% か 100% です。クラスの曲線は、この参加者ごとの値の平均です。最初のほうの位置はリハーサルが多いことで有利になることが多く（初頭効果）、最後のほうの位置は直後に再生することで有利になることが多く（新近性効果）、中ほどが最も低くなるのが普通です。覚え方、材料、提示の速さによって曲線の形は変わります。リストが中断された実施や、リストが欠けている実施は含まれません。",
            "discussionQuestions": [
                "曲線の両端が高くなるのはなぜですか？",
                "直後に再生することは、最後のほうの単語にどう役立ちますか？",
                "リハーサルが最初のほうの単語に役立つのはなぜですか？",
                "1 人の学生の 2 つのリストより、クラスの曲線のほうが多くを語るのはなぜですか？"
            ]
        },
        "framing": {
            "studentAction": "学生は、600 人の命を脅かす病気についての架空の状況を読み、確実な対策とリスクのある対策のどちらかを選びます。対策の結果は、助かる人数か死亡する人数のどちらかで表現されます。学生が見るのは、無作為に割り当てられた一方の表現だけです。",
            "principle": "架空の状況で、2 つの対策のうち 1 つを選ぶ",
            "projectorOutput": "利得の表現と損失の表現のそれぞれで、リスクのある対策を選んだ学生の割合、その信頼区間、2 つの割合の差（パーセントポイント）。あわせて、それぞれの割合のもとになった回答数、スキップした人数、確認用に割り当ての 4 つの組み合わせの人数",
            "lectureHallFit": "所要時間は 1〜2 分で、練習はなく、スマートフォンの縦向きでも行えます。学生には「2 つの対策からの選択」という名前で表示されます。サーバーが、利得の表現（助かる人数）か損失の表現（死亡する人数）を 2 人ずつのブロックで無作為に割り当てるため、2 つの群の人数の差は 1 人以内に収まります。それぞれの表現の中で、2 つの対策の順序もカウンターバランスします。600 人という設定の構造は、Tversky & Kahneman（1981）と Many Labs の追試（Klein et al., 2014）に従っています。文章は Classperiment が作成した授業用の改変版で、予備実験はまだ行っていません。損失の表現のほうが、リスクのある対策を選ぶ人の割合が高くなることが多いです。ここでは損失回避は測定していません。1 回のフレーミングの選択から、個人の損失回避の値や合理性の得点は得られません。話し合いの論点：2 つの表現が同じ結果を表しているのはなぜか。無作為に分けた群でなければフレーミング効果を示せないのはなぜか。1 つのクラスの結果が、発表されているパターンと異なることがあるのはなぜか。",
            "resultHint": "2 つの表現は、起こりうる同じ結果を表しています。確実な対策では 200 人が助かります。リスクのある対策では、3 分の 1 の確率で全員が助かり、それ以外の場合は誰も助かりません。群を比べた研究では、死亡する人数で表現されたときのほうが、リスクのある選択が多くなることがよくあります。自分の 1 回の選択は、確実さとリスクについての、もっともな選好の表れと考えられます。このクラスでフレーミング効果があったと言えるのは、無作為に割り当てられた表現の間で、選択の割合に違いがあるときだけです。この例が調べているのはフレーミングです。個人の損失回避の値や、一般的な合理性の得点を示すものではありません。",
            "teachingNote": "参加者間計画では、参加者はそれぞれ 1 つの条件だけに参加します。無作為割り当ては、平均して見たときに群の間に系統的な違いが生じないようにするためのものです。無作為に割り当てても、少人数の群は偶然によって違いが生じることがあります。ここに示した差は、このクラスについてのものです。2 つの表現は同じ結果を表しており、2 つの対策の期待値は等しくなっています。フレーミング効果は、表現の間でリスクのある選択の割合が違うことに現れるもので、1 人の選択からはわかりません。",
            "discussionQuestions": [
                "2 つの表現が同じ結果を表していると言えるのはなぜですか？",
                "無作為に割り当てた群でなければフレーミング効果を示せないのはなぜですか？",
                "1 つのクラスの割合が、発表されているパターンと異なるとしたら、どのような原因が考えられますか？",
                "人の命ではなくお金についての対策だったら、選択は変わるでしょうか？"
            ]
        },
        "anchoring": {
            "studentAction": "学生は 4 つの知識問題（月までの距離、金星の自転 1 回の時間、ゴールデンゲートブリッジの中央径間の長さ、エッフェル塔の階段の段数）に答えます。それぞれの問題で、まず正しい値が示された数より小さいか大きいかを答え、次に自分の推定値を入力します。示される数は 4 問とも低い数か、4 問とも高い数のどちらかで、無作為に割り当てられます。",
            "principle": "4 つの知識問題に、整数の推定値で答える",
            "projectorOutput": "4 つの問題のそれぞれについて、低い数を示された群と高い数を示された群の推定値の中央値、その差（高い数の群 − 低い数の群、問題ごとの単位）、個々の推定値を表す点と参照値を表す線、群ごとの回答数と欠測数、確認用に問題の提示順",
            "lectureHallFit": "所要時間は 3〜4 分です。数字を入力して答え、スマートフォンの縦向きでも行えます。学生には「4 つの推定問題」という名前で表示されます。サーバーが、低いアンカーか高いアンカー（4 問とも同じ条件）を 2 人ずつのブロックで無作為に割り当てるため、群の人数の差は 1 人以内に収まります。それぞれの群の中で、4 通りの問題の順序もカウンターバランスします。はじめにアンカーと比べて（小さいか大きいか）、次に推定値を整数で入力します。どちらもスキップでき、制限時間はありません。この比較は、Tversky & Kahneman（1974）と Many Labs の追試（Klein et al., 2014）に従っています。4 つの問題、アンカー、文章は Classperiment が作成した授業用の改変版で、予備実験はまだ行っていません。クラスの指標は、問題ごとの群の中央値の差です。極端な推定値も除外しないため、主な指標には中央値を使います。話し合いの論点：同じ問題なのに、先に示された数によって推定値が変わるのはなぜか。1 人の推定値からアンカリングがわからないのはなぜか。推定の正確さとアンカリングが別の問題なのはなぜか。",
            "resultHint": "先に示された数は、そのあとの推定値をその数の方向に動かすことがあります。この課題では、参加者はそれぞれ 1 つのアンカー条件だけを見ます。そのため、自分の推定値だけでは、このアンカーがなかった場合や別のアンカーだった場合にどう答えたかはわかりません。手がかりになるのは、同じ問題について、無作為に分けた群を比べることです。予備知識、偶然、問題の選び方も結果に影響することがあります。",
            "teachingNote": "先に示された数は、そのあとの推定値をその数の方向に動かすことがあります。この課題では、参加者はそれぞれ 1 つのアンカー条件だけを見ます。そのため、1 人の推定値だけでは、その人がこのアンカーなしで、または別のアンカーでどう答えたかはわかりません。手がかりになるのは、同じ問題について、無作為に分けた群を比べることです。予備知識、偶然、問題の選び方も結果に影響することがあります。参照値は目安として示したものです。推定の正確さとアンカリング効果は、別の問題です。",
            "discussionQuestions": [
                "答えと関係のない数でも推定値を動かすことがあるのはなぜですか？",
                "1 人の推定値からアンカリング効果がわからないのはなぜですか？",
                "4 つの問題のうち差が最も大きかったのはどれですか？　その理由として何が考えられますか？",
                "問題についての予備知識があると、アンカリング効果はどう変わるでしょうか？"
            ]
        },
        "representativeness": {
            "studentAction": "学生は 4 つの架空の短い事例を読みます。2 つの事例では、ある人物についての 2 つの記述のうち、どちらの確率が高いか（または同じか）を答えます。残りの 2 つでは、100 人分の名簿から無作為に選ばれた 1 人が特定の職業である確率をパーセントで答えます。添えられた人物の説明には、職業についての情報がないことが明記されています。100 人のうちその職業の人は 30 人か 70 人で、どちらになるかは無作為に割り当てられます。",
            "principle": "4 つの架空の短い事例で、記述を比べ、確率を見積もる",
            "projectorOutput": "パート 1：連言の事例ごとに、単一の事象より連言を選んだ学生の割合と、「同じ確率」を選んだ学生の割合、それぞれの信頼区間。パート 2：基準率の事例ごとに、100 人中 30 人の群と 70 人の群の確率の平均値、その差（パーセントポイント。基準率を完全に使った場合の 40 ポイントと並べて表示）、個々の回答を表す点と示された割合を表す線、群ごとの絶対偏差の平均値、欠測数、確認用に事例の提示順",
            "lectureHallFit": "所要時間は 3〜4 分です。文章を読んでパーセントの数値を入力し、スマートフォンの縦向きでも行えます。学生には「4 つの短い判断問題」という名前で表示されます。連言のパートが必ず先に来ます。連言の事例は Tversky & Kahneman（1983）に従っています。違反と数えるのは、単一の事象より連言を選んだ場合だけで、「同じ確率」は認められる回答です。基準率の事例は、代表性についての古典的な研究（Tversky & Kahneman, 1974）に従っていますが、意図的に変えた点が 1 つあります。人物の説明は職業と無関係だと明記してあるため、確率は示された割合だけで決まります。サーバーが、100 人中 30 人か 70 人という割合を 2 人ずつのブロックで無作為に割り当てるため、群の人数の差は 1 人以内に収まります。それぞれの群の中で、事例の順序と 2 つの記述の順序もカウンターバランスします。4 つの文章はすべて、架空の人物と職業を使って Classperiment が作成した授業用の改変版で、予備実験はまだ行っていません。無関係だという注記のために偏りが小さくなることがありますが、それ自体が 1 つの知見です。話し合いの論点：連言の確率が、その一部だけの確率より高くなりえないのはなぜか。ここで確率が示された割合だけで決まるのはなぜか。古典的な実験パラダイムはこの短縮版とどう違うか。",
            "resultHint": "詳しい説明があると、ある集団に特によく当てはまるように思えることがあります。しかし連言では、2 つの記述が同時に成り立たなければなりません。したがって「銀行員で、ボランティア活動もしている」の確率は、高くても「銀行員」の確率と同じです。2 つの確率が等しいことはありえます。基準率の 2 つの事例では、添えられた説明文は職業とは無関係に選ばれたと明記されていました。ここでは、示された割合だけで、求める確率が決まります。ずれは、当てはまるという印象、文章の理解、注意、偶然などから生じることがあります。4 つの短い回答から、合理性を全般的に評価することはできません。よく知られた研究の実験パラダイムは、この短縮版とまったく同じではありません。無関係だという注記があるため、クラスによっては偏りがほとんど現れないこともあります。それも、授業で得られる有益な結果です。",
            "teachingNote": "詳しい説明があると、ある集団に特によく当てはまるように思えることがあります。しかし連言では、2 つの記述が同時に成り立たなければなりません。したがって連言の確率は、高くても単一の事象の確率と同じです。2 つの確率が等しいことはありえます。基準率の事例では、人物の説明は職業とは無関係に選ばれているため、確率は示された割合だけで決まります。割合を完全に使えば、2 つの群の差は 40 パーセントポイントになります。ずれは、当てはまるという印象、文章の理解、注意、偶然などから生じることがあります。4 つの短い回答から個人の合理性を評価することはできません。無関係だという注記があるため、クラスによっては偏りがほとんど見られないこともありますが、それ自体が 1 つの知見です。",
            "discussionQuestions": [
                "連言の確率が、その一部だけの確率より高くなりえないのはなぜですか？",
                "基準率の事例で、確率が示された割合だけで決まるのはなぜですか？",
                "それでも、人物の説明に影響された回答があったのはなぜですか？",
                "古典的な実験パラダイムはこの短縮版とどう違いますか？　無関係だという注記がなければ、何が変わるでしょうか？"
            ]
        },
        "affective_priming": {
            "studentAction": "学生には 2 つの単語が続けて表示されます（1 つ目は 200 ms）。2 つ目の単語がポジティブかネガティブかを、F キーと J キー（または左右の回答ボタン）で分類します。フィードバックつきの練習が 12 試行、そのあとに 32 試行ずつの 3 セクション、計 96 試行があります。",
            "principle": "単語がポジティブかネガティブかをすばやく分類します。",
            "projectorOutput": "主な結果は、参加者ごとの差（不一致ペア − 一致ペア、条件ごとの正答の RT 中央値から計算）のクラス平均値と信頼区間です。ほかに、同じ参加者から求めた一致ペアと不一致ペアの平均 RT、4 つの条件とその正答率、参加者ごとの差の分布、完了したのに主な結果に含まれない実施の数が表示されます。",
            "lectureHallFit": "所要時間の目安は 4〜6 分です。話し合いの時間は別に必要です。できるだけ途中で端末を替えずに、静かに取り組めるようにしてください。一致と不一致という 2 つの条件は、授業での解説のときに初めて伝えてください。誤答があるのは普通のことです。実演にはクラス全体での比較を使ってください。1 人の差は大きく変動することがあります。学生には「単語の分類」という名前で表示されます。回答には 2 つのキーを使い、スマートフォンでは横向きにして左右の回答ボタンを使います。1 つ目の単語はポジティブかネガティブで、その感情価は 2 つ目の単語の感情価と一致することも、一致しないこともあります。クラスの平均では、両方が一致するときのほうが、通常は正答が速くなります（評価的プライミング、Fazio, Sanbonmatsu, Powell & Kardes, 1986）。この授業用の版では単語だけを使い、SOA は 300 ms です（1 つ目の単語が 200 ms、単語のない画面が 100 ms）。使うのは独自に作成した固定の日本語の単語セットです（教材のバージョン ja-1。教材の言語が別のセッションでは、その言語のセットが表示されます。感情価は作成時に割り当てたもので、標準化された評定値ではありません）。1 つ目の単語も 2 つ目の単語も、一致ペアと不一致ペアに同じ回数ずつ現れます。サーバーは、キーの割り当て（ポジティブが左か右か）を 2 人ずつのブロックで無作為にカウンターバランスします。参加者ごとの差が集計に入るのは、96 試行をすべて終え、4 つの条件のそれぞれで分析に使える回答が 12 件以上ある場合です。この単語セットと 96 試行の版については、予備実験をまだ行っていません。また、効果は小さいことが多いです。話し合いの論点：一致する単語のあとにも一致しない単語のあとにも、同じ 2 つ目の単語が現れるのはなぜか。評価のほかに、ペアへの回答を速くするものは何か。1 回の実施よりも、クラスの平均値のほうが多くのことを示すのはなぜか。",
            "resultHint": "先に見た単語は、次の単語の評価に影響することがあります。この課題では、2 つの単語がどちらもポジティブな意味、またはどちらもネガティブな意味をもつときに、クラスの平均で正答が速くなると予想されます。この差を評価的プライミングと呼びます。意味の関連、反応の準備、練習、誤答も結果に影響することがあります。この短い Classperiment 版は、個人の安定した態度を測るものではありません。クラスの差が小さい場合や逆向きの場合も、それは観察された 1 つの結果です。評価には一般に影響がない、ということの証明にはなりません。",
            "teachingNote": "先に見た単語は、次の単語の評価に影響することがあります。この課題では、2 つの単語がどちらもポジティブな意味、またはどちらもネガティブな意味をもつときに、クラスの平均で正答が速くなると予想されます。この差を評価的プライミングと呼びます。意味の関連、反応の準備、練習、誤答も結果に影響することがあります。この短い Classperiment 版は、個人の安定した態度を測るものではありません。クラスの差が小さい場合や逆向きの場合も、それは観察された 1 つの結果です。評価には一般に影響がない、ということの証明にはなりません。",
            "discussionQuestions": [
                "一致する単語のあとにも一致しない単語のあとにも、同じ 2 つ目の単語が現れるのはなぜですか？",
                "評価のほかに、単語のペアへの回答を速くするものとして何が考えられますか？　たとえば、意味の関連や反応の準備はどうですか？",
                "1 人の差よりも、クラスの平均値のほうが多くのことを示すのはなぜですか？　また、クラスの差が逆向きだったとしたら、それは何を意味しますか？"
            ]
        },
        "drm_false_recognition": {
            "studentAction": "学生ははじめに、2 つの単語と 2 回の判断で練習します。次に、12 語のリストを 2 つ学習します（1.5 秒ごとに 1 語、全部で 41 秒）。そのあと、28 問の再認テストで「見た」か「見ていない」を選びます（F / J キーまたは 2 つのボタン、1 問につき最長 6 秒、アクセシビリティ用の設定では 10 秒）。最初の 4 問は、一度も表示されていないテーマ語です（2 語はそのリストを学習したもの、2 語は学習していないもの）。続いて、学習した単語 12 語と新しい統制語 12 語が出ます。",
            "principle": "2 つの単語リストを学習し、そのあとで単語を再認します。",
            "projectorOutput": "主な指標は、参加者ごとの差のクラス平均値です。テーマを学習したときにテーマ語が「見た」と判断された割合から、学習していないときの割合を引いた差で、単位はパーセントポイント、t 分布による 95% 信頼区間つきです（1 人あたり同じ重み、4 つのテーマ語すべてに答えた参加者のみ）。0〜100% に固定した軸の上に、4 本の棒が並びます。学習した単語を再認した割合（ヒット率）、新しい統制語を「見た」と判断した割合（誤警報率）、テーマ語についての 2 つの割合です。はじめの 2 本は、12 問中 9 問以上に答えた参加者から計算します。どの棒の下にも n が示されます。4 つのテーマ語の表には、リストを学習した場合と学習していない場合に「見た」と判断された割合（Wilson の信頼区間、セルごとの n）、テーマ間で重みをそろえた統制値、テーマのセルの n が等しくない場合の注記があります。さらに、開始した実施、完了した実施、有効な実施の数と、結果に含まれない実施の理由がすべて示されます。データがない場合と少人数の場合には、仕様で定めた文が表示されます。ダッシュボードには「方法と件数」の欄があり、比較がそろわなかった件数、中断した実施、再実施、時間切れ、除外された質問が示されます。",
            "lectureHallFit": "所要時間の目安は約 2〜3 分です（毎回、回答の制限時間いっぱいまで使うと約 4.5 分）。話し合いの時間は別に必要です。DRM パラダイムを授業で扱う前に実施してください。すでに知っている学生は違う答え方をすることがあり、これはこの実演の限界です。学生には「単語の再認」という名前で表示されます。テーマ語、ルアー、虚記憶という言葉は、結果の表示後の解説で初めて出てきます。この課題は、Roediger & McDermott（1995）の DRM パラダイムをもとにした改変版で、独自に作成した、標準化されていない日本語の 12 語のリストを 4 つ使います（教材のバージョン drm-ja-own-v1。教材の言語が別のセッションでは、その言語のリストが表示されます）。Stadler, Roediger & McDermott（1999）はリストによる大きな違いを報告しているため、クラスで差が見られないこともあります。サーバーは、4 つのテーマのうちどの 2 つを学習するか（6 通りの組み合わせからなるブロックで無作為化）、組み合わせの中での 2 つのリストの順序（交互）、「見た」の左右をカウンターバランスします。そのため、12 人のブロックがそろうと、順序を区別したすべての組み合わせが 1 回ずつ現れます。単語リストの提示中にページがバックグラウンドになるか、別のウィンドウが前面に来ると、その実施はそこで終了します（件数には含まれますが、分析されません）。質問中に起きた場合は、その質問だけが除外されます。スマートフォンは縦向きのままで使えます。共用の端末（コンピューター教室のパソコンなど）では、同じブラウザプロファイルでの 2 回目以降の実施は再実施として数えられます。回答の制限時間の設定は 6 秒が標準です。10 秒はアクセシビリティ用の設定で、独自のバージョンをもち、6 秒のセッションとまとめて集計することはありません。",
            "resultHint": "互いに関連する単語は、あるテーマの意味を活性化することがあります。そのため、テーマに合う単語は、実際には表示されていなくても、見覚えがあるように感じられることがあります。ここで重要なのは、リストを学習していないテーマ語との比較です。日本語のリストは独自に作成したもので、標準化されていません。1 つのクラスでは差が見られないことがあります。この短い課題からは、日常の個人的な記憶が正しいかどうかについて何も言えません。",
            "teachingNote": "互いに関連する単語は、あるテーマの意味を活性化することがあります。そのため、テーマに合う単語は、実際には表示されていなくても、見覚えがあるように感じられることがあります。ここで重要なのは、リストを学習していないテーマ語との比較です。日本語のリストは独自に作成したもので、標準化されていません。1 つのクラスでは差が見られないことがあります。この短い課題からは、日常の個人的な記憶が正しいかどうかについて何も言えません。",
            "discussionQuestions": [
                "テーマ語が「見た」と判断された回数を単に数えるのではなく、リストを学習していないテーマ語と比べるのはなぜですか？",
                "テストで 4 つのテーマ語が最初に出るのはなぜですか？　ほかの新しい単語のあとに出したら、何が変わる可能性がありますか？",
                "この短い課題から、日常の個人的な記憶が正しいかどうかについて何も言えないのはなぜですか？　また、50 ポイント刻みの 1 人の値が非常に不確かなのはなぜですか？"
            ]
        },
        "sperling_partial_report": {
            "studentAction": "学生は、明るい背景の中央にある点を見ます。3 × 4 の大文字の配列が約 50 ms 表示され、その直後または 1 秒後に、ある行の左に黒い矢印が 200 ms 現れます。学生はその行の 4 文字を、左から右の順に画面上の文字ボタン（またはキーボード）で入力し、8 秒以内に確定します。わからない文字には「わからない」を選びます。時間制限のない例が 3 つ、フィードバックつきの練習が 6 試行、そのあとに 12 試行ずつの 3 ブロック、計 36 試行があり、間に短い休憩が入ります。",
            "principle": "文字の配列をごく短い時間だけ見て、そのうちの 1 行を報告します。",
            "projectorOutput": "0〜100% に固定した軸の上に、「手がかりが直後」と「手がかりが 1 秒後」の 2 つの点が示されます。それぞれ、正しい位置に答えた文字の割合を参加者ごとに求めたときのクラス平均値で、どちらもまったく同じ参加者から計算します（手がかりの時点ごとに技術的に有効な試行が 12 試行以上、行ごとに 3 試行以上）。95% 信頼区間と、参加者 1 人につき 1 本の薄い線がつきます（線はダッシュボードと投影モードだけに表示され、公開されません）。主な指標は、直後の手がかりの利点をパーセントポイントで表した値と、t 分布による信頼区間です。図の下には、手がかりの時点ごとにクラスの合計（有効な試行、技術的な除外、すべて空欄の回答）が示されます。分析対象の参加者が 1 人のときは単独の観測値と表示され、10 人未満のときは少人数の注記が出ます。利点が正、ゼロ、負だった参加者の人数は、中立的な文で示されます。空欄の回答が多いクラスでは注意が表示されます。ダッシュボードには、行と手がかりの時点ごとのカード、対応のあるデータの統計量（ポイント単位）、「方法と件数」の欄（原因別の技術的な除外、空欄の回答、無回答の位置と「わからない」の位置の数とその分母、実際に測定された配列の提示時間）があります。記憶容量の数値は示しません。",
            "lectureHallFit": "所要時間の目安は 4〜5 分です（ゆっくり進めると約 8 分まで）。話し合いの時間は別に必要です。ノートパソコンのほか、スマートフォンでも縦向きで使えます（文字ボタンは、幅 320 px のスマートフォンでは画面の幅いっぱいに並びます。高さの低い横向きのウィンドウでは、配列の横に並びます）。端末を置き、ほかのウィンドウを閉じ、省電力モードを切るように学生に伝えてください。毎秒 50 フレームを下回ると、ブロックは始まりません。学生には「一瞬で見る文字」という名前で表示されます。文字の配列はアプリが生成します（既存の検査の材料は使っていません）。使うのは 18 の子音字（B C D F G H J K L M N P R S T V W Z）で、1 つの配列には異なる 12 文字が 3 × 4 の格子に並びます。書体は IBM Plex Mono SemiBold、大きさは 32 CSS px、中心間の距離は 40 px で、ライトモードでもダークモードでも #EEEEEE の上に黒で表示されます。手がかりの時点ごとに、配列は仕様で定めた巡回的な手順で作られます（18 文字の基本の順序を無作為に決め、配列 s の位置 p には s + p 番目の文字を置き、報告を求める行は s mod 3 とします）。そのため、どの文字もすべての位置に 1 回ずつ現れ、報告を求める行のどの列でも 1 回ずつターゲットになります。1 行の同じ 4 文字の並びは、手がかりの時点ごとに 3 回現れます（そのうち 1 回が報告の対象）。これは 2 つの手がかりの時点で同じですが、後半の試行は少しやさしくなる可能性があります。配列の提示時間は、50 ms に最も近い整数のフレーム数です（60 Hz で 3 フレーム、120 Hz で 6 フレーム）。直後の矢印は配列が消えるフレームで現れ、遅延した矢印はその 1,000 ms 後に現れます。矢印が消える前にページがバックグラウンドになったり、ウィンドウ、ズーム、端末の向きが変わったり、フレームが乱れたりした試行は、技術的な理由で除外され、やり直しはありません。文字は、元の位置に答えた場合だけ正答になります。参加者と手がかりの時点ごとに、3 つの行の正答率を重みづけせずに平均します。参加者ごとの利点を求めるには、有効な試行が手がかりの時点ごとに 12 以上、行ごとに 3 以上必要です。時間切れや低い正答率を理由とした除外はありません。利用できる文字数の古典的な推定では、報告を求めた 4 文字の行での平均正答文字数を 3 倍します（= 12 × 正答の割合）。この計算は、報告を求めた行が配列全体を代表するという仮定に立っています。得られるのは、この表示、手がかり、報告の条件で利用できた情報の量であり、アイコニックメモリの大きさを個人ごとに純粋に表す値ではありません。そのため、この課題では記憶容量の数値を示しません。もとになった研究は Sperling（1960, Psychological Monographs 74(11), https://doi.org/10.1037/h0093759）で、モデルは Sperling（1963, Human Factors 5, https://doi.org/10.1177/001872086300500103）にあります。Sperling は音で行を指定し、部分報告と全体報告の比較も行いました。この版で使うのは視覚的な矢印と 2 種類の手がかりの遅延だけなので、全体報告に対する部分報告の優位は主張しません。ブラウザによる時間制御の限界については、Bridges et al.（2020, PeerJ 8:e9414, https://doi.org/10.7717/peerj.9414）を参照してください。フレームのデータが表すのはブラウザが予定した表示であり、画面から実際に出た光ではありません。課題が難しすぎる場合（スマートフォンで入力する場合など）は、3 つの設定でやさしくできます。配列の提示時間を長くする（100〜200 ms）、回答時間を延ばす（12 秒または 16 秒）、1 行を 3 文字にする、の 3 つです。ただし、提示時間が長くなると、結果に対するアイコニックメモリの寄与は小さくなります。",
            "resultHint": "直後に手がかりがあると、遅延のあとでは利用しにくくなる情報を選び出せることがあります。ここでは、行を示す矢印と 2 つの手がかりの時点を使って、このことを確かめました。結果には、注意、文字の読み取り、提示のしかた、回答の速さも関わっています。古典的な部分報告の実験では、音の手がかりと、全体報告との比較も使われました。この 2 つは、ここでは調べていません。",
            "teachingNote": "直後に手がかりがあると、遅延のあとでは利用しにくくなる情報を選び出せることがあります。ここでは、行を示す矢印と 2 つの手がかりの時点を使って、このことを確かめました。結果には、注意、文字の読み取り、提示のしかた、回答の速さも関わっています。古典的な部分報告の実験では、音の手がかりと、全体報告との比較も使われました。この 2 つは、ここでは調べていません。",
            "discussionQuestions": [
                "どの行を報告するかを、配列が消えたあとに初めて示さなければならないのはなぜですか？",
                "報告された 1 行から配列全体について推測できるのは、どのような仮定が成り立つときですか？",
                "視覚的な手がかりそのものは、どのような影響を与える可能性がありますか？"
            ]
        },
        "transitive_inference": {
            "studentAction": "学生は、6 つの架空の名前（Naro, Veku, Pali, Tumo, Sefi, Loda）の隠れた順位を学習します。順位は端末ごとに無作為に決まります。別の 2 つの名前で 4 回練習したあと、ペアごとに順位が高いほうの名前を選びます（カードまたは F / J キー、1 ペアにつき最長 4 秒）。学習段階では、隣り合う 5 つのペアだけが表示され、回答のたびにフィードバックがあります。20 試行のブロックを 2〜4 回行い、2 ブロック続けて誤答がほとんどなくなると終わります。そのあと、フィードバックなしの比較が 48 回あります。学習した隣り合うペアと、新しいペアの両方が出ます。",
            "principle": "2 つの架空の名前のうち、どちらの順位が高いかを学習します。",
            "projectorOutput": "結果の表示後に、未学習の内側の 3 つのペア（B–D、C–E、B–E）の正答率が、参加者 1 人につき 1 つの点で示されます。重みを等しくした平均値、t 分布による 95% 信頼区間、50% の線がつきます。結果は、学習基準に達したグループと達しなかったグループに分けて記述的に示されます（学習の結果として分かれたグループで、無作為に割り当てた条件ではありません）。その横に、完了した実施のうち基準に達した割合（Wilson の信頼区間）と、途中終了、中断、以前に一度始めたあとの再実施（事前の経験）の件数が示されます。ほかの図では、学習した隣り合うペア、未学習の内側のペア、端を含む未学習のペアの結果が、グループごとに共通のパーセント軸で示されます。基準に達したグループについては、順位の距離による比較（B–D と C–E は距離 2、B–E は距離 3、端を含むペアは入れない）と、正答の時間の比較（距離 2 − 距離 3、内側のどのペアにも正答が 4 件以上ある場合）も表示されます。もう一方のグループの分は、折りたたまれています。1〜4 人のグループには少人数の注記がつきます。「50% より有意に高い」という主張はしません。ダッシュボードには「方法と件数」の欄（基準に達した割合、必要だったブロック数、途中で終了した実施、中断、時間切れ、所要時間）があります。",
            "lectureHallFit": "所要時間の目安は 6〜9 分です（毎回、制限時間いっぱいまで使い、4 つの学習ブロックをすべて行うと約 11.5 分まで）。導入と話し合いの時間は別に必要です。ノートパソコンのほか、スマートフォンでも縦向きで使えます。学生には「順位を見つける」という名前で表示されます。「内側のペア」と「端」という言葉、および期待される正答数は、結果を表示するまで伏せられます。各端末が名前を A〜F の順位に無作為に割り当て（720 通りの順序はすべて同じ確率）、実施中は変えません。クラスの集計は名前ではなく、順位のペアごとに行います。学習：20 試行ずつのブロックです。隣り合う各ペアが 4 回ずつ現れ、順位の高い名前は左右に 2 回ずつ出ます。同じペアが 2 回続くことはなく、順位の高い名前が同じ側に続くのは 3 回までです（ブロックの境目も含む）。注視点が 400 ms、ペアが最長 4,000 ms、順位の高い名前のカードを強調したフィードバックが 800 ms、ブランク画面が 300 ms です。回答は、提示開始の 200 ms 後から、押したままのキーを離したあとに受けつけます。学習は、ブロック 2 以降で、直近の 2 ブロックがそれぞれ 20 試行中 17 試行以上で正答し、どのペアも 4 回中 3 回以上正答したところで終わります（時間切れは正答に含めません）。達しなくても、ブロック 4 のあとに終わります。基準は学習段階のデータだけから計算し、テストは全員同じです。テスト：48 問で、24 問ずつの前半と後半からなり、その境目は画面に示されません。内側の各ペアは 8 回ずつ、学習した隣り合う各ペアと端を含む各ペアは 2 回ずつ現れ、左右は前半と後半のそれぞれでも全体でもそろえてあります。注視点が 300 ms、ペアが最長 4,000 ms、ブランク画面が 300 ms で、フィードバックはありません。参加者ごとの主な転移の値は、内側の 3 つのペアの正答率（8 問中の正答、時間切れは誤答とし、分母に残す）の平均値です。隣り合うペアと端を含むペアは別に報告します。内側の各ペアに初めて出会ったときの正答数（3 問中）は、件数が少ないことを強く注意したうえで示します。テストでの時間切れが 9 回を超えると、テストの値は本人だけに表示されます（「無回答が多すぎます」）。低い正答率、効果の向き、距離効果が見られないことを理由とした除外はありません。学習段階またはテスト段階で、ページがバックグラウンドになる、別のウィンドウが前面に来る、ページを再読み込みする、のいずれかが起きると、その実施はクラスの図に含まれません（学生はそのまま続けて、自分の結果を見られます）。再読み込みのあとの新たな開始と、同じセッションでリセット前に行った 2 回目以降の実施は、事前の経験ありとして数えます。途中でやめる方法は「課題を終了」だけです（仕様で定めた確認画面が出ます）。途中で終了した実施には転移の値がなく、件数だけが数えられます。CSV には、教材のバージョン、順位の割り当て、基準に関する列、中断、すべての問題が符号化された文字列として入ります（読み方は教員用ガイドにあります）。Potts（1972）と Frank et al.（2005）をもとにし、推論による順序判断と順位の距離については Merritt & Terrace（2011）を参考にしています。この版では、決まった直線的な順位があることを学生に伝えます。したがって、示されるのは意識的な学習と転移であり、無意識の推論ではありません。名前、試行数、基準は授業用に独自に決めたもので、標準化されたデータはありません。",
            "resultHint": "はじめに学習したのは、順位が隣り合うペアだけです。テストの内側のペアでは、隣り合うペアの関係が、学習していない比較にどのように応用されるかを調べます。順位が一番上または一番下の名前を含むペアは、ほかよりやさしいことがあるため、別に示しています。順位の距離が大きいほど、判断しやすくなることがあります。どのような学習や推論の方略からこの結果が生じたのかは、この課題だけでは決められません。",
            "teachingNote": "学生がはじめに学習したのは、順位が隣り合うペアだけです。テストの内側のペアでは、隣り合うペアの関係が、学習していない比較にどのように応用されるかを調べます。順位が一番上または一番下の名前を含むペアは、ほかよりやさしいことがあるため、別に示しています。順位の距離が大きいほど、判断しやすくなることがあります。どのような学習や推論の方略からこの結果が生じたのかは、この課題だけでは決められません。学習基準による 2 つのグループは、学習の結果として分かれたものです。転移の値は、基準に達したグループについて解釈してください。2 つのグループの差を効果と解釈しないでください。",
            "discussionQuestions": [
                "テストのペアのうち、B–D、C–E、B–E から最も多くのことがわかるのはなぜですか？　また、順位が一番上または一番下の名前を含むペアを別に示すのはなぜですか？",
                "学習基準に達した学生の転移の値が高くても、クラス全体についてはほとんど何も言えないのはなぜですか？",
                "頭の中で順序のあるリストを作る方法のほかに、どのような方略で新しいペアに正しく答えられますか？"
            ]
        },
        "affect_misattribution": {
            "studentAction": "画面には、注視点に続いて、写真または無地の灰色の四角が 75 ms、空の枠が 125 ms、見慣れない白黒の記号が 100 ms 表示され、最後に白黒の模様が現れます。学生は記号だけについて、感じがよいか、感じが悪いかを、F キーと J キーまたは 2 つの回答ボタンで判断します（「感じがよい」の左右はクラス内でカウンターバランス）。練習が 6 試行、そのあとに 30 個ずつの 2 セクション、計 60 個の記号があり、間に好きな長さの休憩を取れます。最後に任意の質問が 1 つあります。",
            "principle": "見慣れない記号について、感じがよいか、感じが悪いかを判断します。",
            "projectorOutput": "3 本の棒は、「感じがよい」と判断した割合を、ポジティブな写真のあと、灰色の四角のあと、ネガティブな写真のあとに分けて示します。どれも参加者ごとの割合のクラス平均値で、同じ参加者（最後まで終え、どの条件でも有効な判断が 12 件以上ある人）から計算し、95% 信頼区間をつけます。主な指標は、参加者ごとの差（ポジティブな写真 − ネガティブな写真）の平均値で、パーセントポイントと信頼区間で示します。ほかに、対応のあるデータの統計量（ポイント単位）と、開始した実施、完了した実施、有効な実施の数が、結果に含まれない理由のすべてとともに示されます。値が 1〜4 件のときは少人数の注記が、1 件もないときは、データがないことを示すこの課題の文が表示されます。結果の表示後には、灰色の四角についての注記も出ます。カード：参加者ごとの時間切れ、100 ms 未満の回答、技術的な除外の数、すべて同じ判断をした参加者の割合、最後の質問への回答（探索的）。ダッシュボードには「方法と件数」の欄があり、件数と、実際に測定された写真、空の枠、記号の提示時間が示されます。",
            "lectureHallFit": "所要時間の目安は約 3〜5 分です。話し合いの時間は別に必要です。不快な写真も含まれますが、露骨な暴力の画像は使っていません。参加者が判断するのは毎回、記号だけで、正解はありません。写真がどのような効果をもつと予想されるかは、授業での解説のときに初めて説明してください。この教材の改変版は試験運用中です。毎回 5 秒いっぱいまで使うと、本試行だけで 6 分近くかかります（課題全体では約 7 分）。学生には「記号の印象判断」という名前で、ノートパソコンでも縦向きのスマートフォンでも表示されます。開始前に、写真の内容についての注意書きが出ます。学生は今回の課題をスキップできます。Payne, Cheng, Govorun & Stewart（2005）をもとに、独自の教材（教材のバージョン amp-1）を使います。OASIS の写真 24 枚（Kurdi, Lozano & Banaji, 2017）のうち、本試行用はポジティブ 10 枚、ネガティブ 10 枚です。それぞれ動物 4 枚、物 3 枚、風景 3 枚で、人物は写っておらず、覚醒度の平均をそろえてあります。ほかに練習用が 2 + 2 枚あります。写真は「画像の出典」に記載しています。中立のプライムは無地の灰色の四角です。この課題のために描いた抽象的な記号が 68 個あります（それぞれ 6 画。中立であることは仮定で、標準化された評定はありません）。各試行の流れ：注視点 500 ms、プライム 75 ms、空の枠 125 ms、記号 100 ms、回答までマスク（最長 5 秒）。どれかの段階が予定から 35 ms を超えてずれた試行、タブがバックグラウンドになった試行、ウィンドウが前面でなくなった試行、ウィンドウの大きさ、ズーム、端末の向きが変わった試行は、技術的な理由で除外され、補充はありません。60 個の記号は、参加者ごとに新しく写真の位置に割り振られます。本試行用の写真は 2 回ずつ、記号は 1 回ずつ現れます。参加者ごとの差を求めるには、60 試行をすべて終え、どの条件でも有効な判断（100〜5,000 ms）が 12 件以上必要です。欠測値の補完はしません。結果を表示するとデータ収集は終わり、そのあとに完了した実施は別に数えられます。ドイツ語と英語の実施はまとめて集計します。CSV には、言語と「感じがよい」の側が記録されます。原法では漢字と独自の写真が使われました。OASIS の写真と独自の記号を使うこの 60 試行の版については、予備実験をまだ行っていません。",
            "resultHint": "記号の前に一瞬見た写真によって、記号の感じのよさが変わることがあります。3 つの割合は、ポジティブな写真のあと、灰色の四角のあと、ネガティブな写真のあとに、記号を「感じがよい」と判断した頻度を示します。差は、2 種類の写真の条件を比べたものです。60 個の記号による 1 回の結果は大きく変動し、本人の態度や性格については何も示しません。",
            "teachingNote": "この課題では、一瞬見た写真のあとに、見慣れない記号の印象を判断しました。ポジティブな写真のあとのほうが、ネガティブな写真のあとよりも記号の感じがよいと判断されることが多ければ、先に生じた評価が記号に移ったという見方と合います。この差は、感情誤帰属手続き（Affect Misattribution Procedure）で調べられています。差が生じる背景には、評価や解釈の過程がいくつも考えられます。この結果だけでは、影響が無意識だったとは言えません。また、個人の安定した特性を測るものでもありません。ここで使った写真と独自に作成した記号は、Classperiment の新しい改変版です。",
            "discussionQuestions": [
                "ポジティブなプライム、ネガティブなプライム、灰色のプライムのあとに、全員が同じ種類の記号を判断するのはなぜですか？　また、記号を参加者ごとに新しく写真へ割り振るのはなぜですか？",
                "写真の評価が移ること以外に、ポジティブな写真のあとで記号の感じがよくなる理由として何が考えられますか？　たとえば、課題の目的の推測、気分、写真と灰色の四角の違いはどうですか？",
                "1 人の差よりも、クラスの平均値のほうが多くのことを示すのはなぜですか？　また、この課題から個人の態度や性格について何も言えないのはなぜですか？"
            ]
        },
        "iat_flowers_insects": {
            "studentAction": "学生は、20 語（花、昆虫、快い単語、不快な単語）を左右のどちらかに仕分けます。F キーと J キーを使い、スマートフォンでは横向きにして左右の回答ボタンを使います。1 セクション 20〜40 語で 7 セクション、全部で 190 語です。画面の上部に示されるカテゴリーは、セクションによって変わります。間違えると × が表示され、正しい側を選ぶまで消えません。",
            "principle": "単語をすばやく左右に仕分けます。",
            "projectorOutput": "主な結果は、参加者ごとの D 得点のクラス平均値と信頼区間です。ゼロの線がつき、有効な D 得点はすべて、名前なしの点で示されます。ほかに、組み合わせ A（花 + 快い）と組み合わせ B（昆虫 + 快い）で正しい側を選ぶまでの平均時間（誤答を直す時間を含む）が、同じ参加者での差（B − A）とともに示されます。さらに、開始順序別の D 得点とその n、組み合わせごとの最初の回答での誤答、開始した実施、送信された実施、完了した実施、有効な実施の数と、D 得点が得られなかった理由がすべて表示されます。",
            "lectureHallFit": "所要時間の目安は 6〜9 分です。話し合いの時間は別に必要です。左右の割り当ては何度か変わります。各セクションの前に、新しい見出しを読む時間を学生に与えてください。× が出たあとの訂正も測定の一部です。終わったら、2 つの組み合わせでのクラスの回答の速さについて話し合ってください。1 つの値から、個人について確かなことは言えません。学生には「単語の仕分け」という名前で表示されます。回答には F キーと J キーを使い、スマートフォンでは横向きにして左右の回答ボタンを使います。7 セクションからなる完全な IAT です（Greenwald, McGhee & Schwartz, 1998。構成は Greenwald et al., 2022 に基づく）。独自に作成した固定の日本語の単語セットを、190 試行で仕分けます（教材のバージョン ja-1。単語は独自に選んだもので、標準化された単語集ではありません。教材の言語が別のセッションでは、その言語のセットが表示されます）。セクション 1、2、5 は割り当ての練習で、セクション 3、4、6、7（120 試行）が D 得点の計算に使われます。回答の制限時間と追加の練習ブロックはなく、セクション間の休憩の長さも自由です。サーバーは、開始順序（A が先か B が先か）を 2 人ずつのブロックで無作為にカウンターバランスし、「快い」の左右も、開始順序ごとに 2 人ずつのブロックで無作為にカウンターバランスします。D 得点は Greenwald, Nosek & Banaji（2003）に従い、正しい側を選ぶまでの時間から計算します。誤答には訂正にかかった時間が含まれるため、ペナルティの時間は加えません。参加者ごとの D 得点を求めるには、最後まで終えていること、組み合わせのセクションごとに、除外後の試行が 20 試行中 16 試行以上、40 試行中 32 試行以上残っていること（Classperiment 独自の下限）、300 ms 未満の回答が 10% 以下であること、測定できるばらつきがあることが必要です。この版については、予備実験をまだ行っていません。",
            "resultHint": "IAT では、同じ単語を、カテゴリーの組み合わせが異なる 2 つの割り当てで仕分けます。「花 + 快い」と「昆虫 + 不快な」の組み合わせのほうが、逆の組み合わせよりも速く仕分けられることが多いです。D 得点はこの相対的な差を表し、誤答を直すのにかかった時間も含みます。値には、カテゴリー、単語の選び方、練習、順序、そのときの状況が影響します。この授業用の課題から、1 人の態度を確実に診断することはできず、その人の行動についても何も言えません。",
            "teachingNote": "IAT では、同じ単語を、カテゴリーの組み合わせが異なる 2 つの割り当てで仕分けます。「花 + 快い」と「昆虫 + 不快な」の組み合わせのほうが、逆の組み合わせよりも速く仕分けられることが多いです。D 得点はこの相対的な差を表し、誤答を直すのにかかった時間も含みます。値には、カテゴリー、単語の選び方、練習、順序、そのときの状況が影響します。この授業用の課題から、1 人の態度を確実に診断することはできず、その人の行動についても何も言えません。",
            "discussionQuestions": [
                "全員が同じ単語を両方の組み合わせで仕分けるのはなぜですか？　また、開始順序をクラス内でカウンターバランスするのはなぜですか？",
                "花と虫に対する評価のほかに、一方の組み合わせを速くするものとして何が考えられますか？　たとえば、練習、セクションの順序、単語のなじみ深さはどうですか？",
                "1 人の D 得点よりも、クラスの平均値のほうが多くのことを示すのはなぜですか？　また、1 つの値から個人の態度や行動について何も言えないのはなぜですか？"
            ]
        },
        "truth_effect": {
            "studentAction": "学生は、天文学についての 12 の文を 6 秒ずつ読み、どのくらい興味深いかを 4 段階で評定します。次に、10 個の数字が奇数か偶数かを答えます（30 秒）。そのあと、24 の文すべて（すでに見た 12 文と新しい 12 文）を、「確実に誤り」から「確実に正しい」までの 6 段階で評定します。1 文につき最長 12 秒です。最初に、別の話題の文を使った任意の練習があります。",
            "principle": "短い文を読み、あとでその文を判断します。",
            "projectorOutput": "主な指標は、誤った文についての参加者ごとの差（反復 − 新規、尺度の点数）のクラス平均値と信頼区間です。その下に、正しい文についての同じ差が、別の n とともに示されます。1〜6 に固定した軸の図には、新規と反復の誤った文の平均評定値（主な指標とまったく同じ参加者）と、新規と反復の正しい文の平均評定値（こちらは正しい文について条件を満たした参加者）が並びます。クラスの差が 0.10 点未満のときは、そのことを説明する文が出ます。対応のあるデータの統計量は尺度の点数で示されます。結果の表示後には「事実の確認」が加わり、24 の文すべてについて、訂正と出典が評定なしで示されます。ダッシュボードには、参加者ごとの差が名前なしの点で示され、「方法と件数」の欄があります（教材の版ごとの有効な参加者数と差の平均値、両者を等しい重みで平均した値、欠測の評定、中断された提示と評定、完了したテスト、すべて同じ評定をした参加者、再実施、途中終了、教材の版の人数が大きく偏ったときの注意）。結果の表示後には、それぞれの文について、反復された場合と新規の場合のクラス平均値も示されます。",
            "lectureHallFit": "所要時間の目安は 4〜6 分で、話し合いに 2〜3 分が加わります（毎回、制限時間いっぱいまで使うと約 8 分まで）。スマートフォンでも縦向きで問題なく使えます。仕様にある課題一覧用の説明：「文を判断し、反復が信憑性にどのような影響を与えうるかを確かめる。」学生には「文の判断」という名前で表示されます。天文学の事実について話し合う前に実施してください。24 の文は Classperiment がドイツ語で独自に作成し、NASA の解説ページと照合したうえで、日本語に翻訳したものです（教材のバージョン「天文学 JA 1」。教材の言語が別のセッションでは、その言語の文が表示されます。標準化はされておらず、難しさともともとの信憑性については、これから予備調査が必要です）。リスト A と B には、惑星ごとに正しい文と誤った文が 1 つずつ入っています。サーバーは、どちらのリストを先に提示するか（教材の版 A または B）を 2 人ずつのブロックで無作為にカウンターバランスします。そのため、どの文も、一方の教材の版では反復、もう一方では新規になります。教材の版は教材の違いであり、実験群ではありません。提示段階は 12 × 6 秒（回答は 1 秒後から受けつけ、回答しても提示時間は短くなりません）、挿入課題は 30 秒、テストは 1 文につき最長 12 秒です。提示段階で文の表示中にページがバックグラウンドになるか、別のウィンドウが前面に来ると、その文は反復の分析から除かれます（新規の文として扱うことはありません）。テスト中にページがバックグラウンドになると、その評定は欠測になります。やり直しも補完もありません。参加者ごとの差を求めるには、テストを最後まで終え、反復と新規のそれぞれで 6 文中 4 文以上に有効な評定が必要です。知識の少なさ、予想と逆の向き、一様な評定を理由とした除外はありません（一様な評定は、ばらつきの小さい回答として数えます）。これらの文をすでに見たことのある端末（ほかのセッションや /try を含む）での実施は、別に数えられます。そのため、提示段階のあとでセッションをリセットすると、以降の実施は再実施になります。共用の端末（コンピューター教室のパソコンや、複数の学生が同じブラウザプロファイルで使うタブレット）では、2 回目以降の実施はすべて再実施として数えられます。学生自身の端末を使うか、学生ごとに新しいブラウザプロファイルを用意してください。ダッシュボードでは、こうした実施は「同じ端末ですでに文を提示」に表示されます。課題を自分で終了した学生には、それまでに見た文についての事実がすぐに表示されます。内容の重複：アンカリングの課題でも、金星の自転について質問します（地球の日数で 243 日、文 VE3）。2 つの課題を続けて行うときは、そのことを伝えてください。この効果については Fazio et al.（2015）と、Hassan & Barber（2021）が報告しています。この短縮版については、予備実験をまだ行っていません。",
            "resultHint": "文が繰り返されると、処理しやすくなり、そのために信憑性が高く感じられることがあります。差が正のときは、このクラスで、前に見た誤った文のほうが、より正しいと評価されたことを示します。結果には、もともとの知識、注意、使われた文の内容が影響します。この短い課題から、個人を評価することはできません。",
            "teachingNote": "文が繰り返されると、処理しやすくなり、そのために信憑性が高く感じられることがあります。差が正のときは、このクラスで、前に見た誤った文のほうが、より正しいと評価されたことを示します。結果には、もともとの知識、注意、使われた文の内容が影響します。この短い課題から、個人を評価することはできません。注意：アンカリングの課題でも、金星の自転について質問します（文 VE3）。同じ授業で両方を行うときは、そのことを伝えてください。共用の端末：コンピューター教室のパソコンや共用のタブレットでは、同じブラウザプロファイルでの 2 回目以降の実施は、すべて再実施として数えられます。学生自身の端末か、新しいブラウザプロファイルを使ってください。",
            "discussionQuestions": [
                "全員が同じ 24 の文を評価するのはなぜですか？　また、クラスの半分がリスト A を、残りの半分がリスト B を先に見るのはなぜですか？",
                "天文学についてある程度知っていても、繰り返された誤った文の信憑性が高く感じられることがあるのはなぜですか？",
                "1 人の差よりも、クラスの平均値のほうが多くのことを示すのはなぜですか？　また、この課題から、その人がどのくらいだまされやすいかについて何も言えないのはなぜですか？"
            ]
        },
        "gabor_contrast": {
            "studentAction": "学生は、灰色の領域の中央にある点を見ます。しま模様が約 100 ms 表示され、灰色の画面が 200 ms 続いたあと、2 つのボタンが現れます。しまが左（＼）と右（／）のどちらに傾いていたかを、1.8 秒以内に、F キーか J キー、またはタップで答えます。はじめに、最も高いコントラストで、フィードバックつきの練習が 8 試行あります。そのあと、6 段階のコントラストで本試行が 60 試行あります。30 試行ずつの 2 ブロックで、間に短い休憩が入ります。",
            "principle": "短い時間だけ表示されるしま模様が、どちらに傾いていたかを判断する課題",
            "projectorOutput": "名目上の画像コントラスト 1、2、4、8、16、32%（対数目盛）に対応する 6 つの点が表示されます。各点は、その段階での参加者ごとの正答率のクラス平均値で、95% 信頼区間がつきます。対象は、すべての段階で有効回答が 8 件以上ある学生です。50%（選択肢が 2 つのときのチャンスレベル）と 75%（コントラスト閾値の目安）の位置に破線が引かれます。主な指標は 6 段階の平均値です。図の下には、段階ごとのクラスの合計（有効回答、時間切れ、技術的な問題による除外）が示されます。分析対象の参加者が 1 人のときは暫定的な曲線（n = 1）になり、2〜9 人のときは少人数の注記がつきます。10 人以上のときは、75% をまたぐ区間が 1 か所だけの場合に限り、隣り合う 2 つの段階の間として 75% の範囲が文で示されます。それ以外の場合は、範囲を 1 つに決められないことが示されます。カードには、表示されたしまの向き別の正答率（左右の取り違えについて話し合うため）と、参加者ごとの技術的な除外の数が示されます。端末の種類別のグループにも同じ規則が使われます。",
            "lectureHallFit": "所要時間の目安は 3〜4 分（ゆっくり進めると約 5 分）です。話し合いの時間は別に必要です。ノートパソコンと、縦向きのスマートフォンで使えます（高さの足りない横長のウィンドウには、表示する場所が足りないという案内が出ます）。学生には、端末を置いたまま動かさず、明るさ、夜間モード、表示の設定を変えないように伝えてください。学生には「しま模様を見つける」という名前で表示されます。模様はアプリが生成し、画像の教材は使いません。320 × 320 CSS px の灰色の領域の中に、192 CSS px のガボールパッチを、端末のピクセル単位で描画します（ガウス包絡の標準偏差は 32 px、1 周期は 16 px、しまの傾きは垂直から ±45°、位相はランダム）。C は、描画する画像に設定した名目上のコントラストです。画面上で較正したマイケルソンコントラストではありません。また、CSS ピクセルは視角の度数ではありません。1% と 2% では、8 ビット画像と背景の差が 1〜3 階調しかないため、コントラストが最も低い段階の点は画面と教室の環境に強く左右されます。模様の提示時間は、100 ms に最も近い整数個のフレームです（フレームの長さは、練習の前と各ブロックの前に測定します）。ページがバックグラウンドになった場合、ウィンドウ、ズーム、向きが変わった場合、フレームが乱れた場合、その試行は技術的な理由で除外され、やり直しはありません。曲線に含まれるのは、すべての段階で有効回答が 8 件以上ある参加者です。関数の当てはめや補間は行わず、個人の閾値も示しません。この課題がランキングに公開されることはありません。もとにした研究は Sasaki & Yamada（2019, PeerJ 7:e8339, https://doi.org/10.7717/peerj.8339）です。オンラインと実験室の測定を比べ、オンラインの条件によってこの種の結果がどう変わるかを示しています。今後、適応的な階段法を取り入れる場合については Levitt（1971, https://doi.org/10.1121/1.1912375）、ブラウザでの時間制御の限界については Bridges et al.（2020, PeerJ 8:e9414, https://doi.org/10.7717/peerj.9414）を参照してください。1 種類の空間周波数、6 段階のコントラスト、60 試行という構成は、Classperiment 独自の授業用の改変版です。",
            "resultHint": "コントラストが高いほど、しまの向きは見分けやすくなることが多いです。ここに示されているのは、今回の条件での、コントラストの段階ごとの正答率です。見え方は、画面、明るさ、見る距離、表示時間によって変わります。パーセントの値は画像ファイルのコントラストです。この課題は、較正された視力検査ではありません。",
            "teachingNote": "コントラストが高いほど、しまの向きは見分けやすくなることが多いです。曲線は、今回の条件での心理物理学的な関係を示しています。見え方は、画面、明るさ、見る距離、提示時間によって変わります。パーセントの値は画像ファイルのコントラストです。この課題は、較正された視力検査ではありません。",
            "discussionQuestions": [
                "チャンスレベルが 50% なのはなぜですか？",
                "繰り返しを増やしたり、コントラストの段階を追加したりすると、推定される閾値の範囲はどう変わりますか？"
            ]
        },
        "font_size_jol": {
            "studentAction": "学生は、24 語の名詞を 1 語ずつ 1.5 秒間見ます。12 語は小さい文字、12 語は大きい文字です。1 語見るたびに、その単語を思い出せる可能性（0〜100%）を 5 秒以内に予測します。最後に、覚えている単語を 60 秒以内に入力します。はじめに、2 語を使った練習があります。",
            "principle": "単語を覚え、どのくらい思い出せるかを予測する課題",
            "projectorOutput": "同じ学生から得た 2 つの指標が、0〜100% の共通の軸に並びます。1 つは小さい文字と大きい文字での予測の平均値（予想した再生）、もう 1 つは小さい文字と大きい文字で再生できた割合（実際の再生）です。それぞれについて、大きい文字での値から小さい文字での値を引いた差が、パーセントポイントと信頼区間で示されます。ダッシュボードではさらに、各学生の 2 つの差（名前なしの点）、文字サイズごとの過大評価または過小評価、完了したすべての実施の再生を示す別の図（独自の n つき）、予測が少なすぎた実施、中断された実施、再実施の件数を確認できます。",
            "lectureHallFit": "所要時間の目安は 3〜5 分です。話し合いの時間は別に必要です。回答は文字入力で、縦向きのスマートフォンでも問題なく行えます。学生には「単語の学習と予測」という名前で表示されます。24 語は、この課題の日本語の単語セットです（教材のバージョン font-ja-own-v1。教材の言語が異なるセッションでは、その言語のセットが表示されます）。Classperiment が独自に選んだ単語で、標準化されておらず、公刊された刺激でもありません。アプリの書体 Public Sans には日本語の文字がないため、単語は端末の日本語フォントで表示されます（24 CSS px と 64 CSS px）。物理的な大きさは決まっていません。サーバーは 48 通りの組み合わせ（単語の順序の巡回シフト 24 通り × 大小の順序 2 通り）を、48 人ずつのブロックの中で順番を混ぜて割り当てます。大小の順序は「大・小・小・大」か、その逆です。48 人のブロックがそろうたびに、どの単語も、すべての位置と両方の文字サイズに同じ回数ずつ現れます。「実験計画」の欄には、完了したブロックと途中のブロックの数が示されます。ブロックの途中で終わったクラスでは、バランスは近似的です。課題の途中でページがバックグラウンドになったり、ウィンドウの大きさやズームが変わったりすると、その実施は中断として終了します。開始前のズームは可能で、記録されます。予測と較正の指標には、それぞれの文字サイズで有効な予測が 10 件以上必要です。再生は、完了したすべての実施について集計します。Rhodes & Castel（2008）では、大きい文字のほうが予測は高く、再生での優位はほとんど、またはまったく見られませんでした。リスト 1 つだけのこの短縮版は、まだ予備実験を行っていません。話し合いの論点：予測は何に基づいているのか、2 つの差が食い違うことがあるのはなぜか、差がない結果や逆向きの結果も起こりうるのはなぜか。",
            "resultHint": "文字サイズは、「どのくらい覚えていられるか」という予想に影響することがあります。そこで、予想の差と、実際に思い出せた割合の差を比べてみてください。大きい文字によって、記憶が少しよくなることもあります。この短い課題が示すのは、このグループの結果です。差が見られないことも、逆向きの差が出ることもあります。学習判断はいくつもの手がかりに基づいています。目立つ手がかりが 1 つあっても、あとで思い出せるかどうかはほとんどわかりません。",
            "teachingNote": "文字サイズは、「どのくらい覚えていられるか」という予想に影響することがあります。そこで、予想の差と、実際に思い出せた割合の差を比べてみてください。大きい文字によって、記憶が少しよくなることもあります。この短い課題が示すのは、このグループの結果です。差が見られないことも、逆向きの差が出ることもあります。学習判断はいくつもの手がかりに基づいています。目立つ手がかりが 1 つあっても、あとで思い出せるかどうかはほとんどわかりません。",
            "discussionQuestions": [
                "予測は、文字サイズのほかに何に基づいていたと考えられますか？",
                "予測の差と再生の差が食い違うことがあるのはなぜですか？",
                "文字サイズが意図的に変えられていることを全員が事前に知っていたら、何が変わりますか？"
            ]
        },
        "color_report": {
            "studentAction": "学生は、2 つまたは 6 つの色つきの四角を短い時間（200 ms）見ます。短い間をおいて 1 つの位置が示され、そこにあった色をカラーホイールで選び、8 秒以内に確定します。カラーホイールは試行ごとに回転します。操作の確認が 1 回、フィードバックつきの練習が 6 試行あり、そのあと 48 試行（色の数ごとに 24 試行）を 2 ブロックで行います。",
            "principle": "色を覚え、カラーホイールでもう一度選ぶ課題",
            "projectorOutput": "同じ学生について、2 色のときと 6 色のときの、カラーホイール上のずれの平均値が表示されます（それぞれ有効回答が 16 件以上ある学生が対象）。軸は 0〜180 度に固定され、学生 1 人につき 1 本の薄い線（ダッシュボードと投影モードのみで、公開はされません）と、95% 信頼区間つきのクラスの平均値が示されます。主な指標は、6 色のときに増えるずれ（6 色 − 2 色）とその信頼区間です。1 人だけのときは単独の観測値と表示され、10 人未満のときは少人数の注記がつきます。ダッシュボードではさらに、色の数ごとに 30 度きざみの 6 区間に分けたずれの分布とデータの表、同じく色の数ごとの、確定された回答、無回答、技術的な理由で除外された試行の数、対応のあるデータの統計量（度）を確認できます。",
            "lectureHallFit": "所要時間の目安は 4〜5 分です（回答がとても遅い場合は約 9 分まで）。話し合いの時間は別に必要です。マウス、タッチ、キーボードのどれでも操作でき、縦向きのスマートフォンでも問題なく行えます。学生には「色の記憶」という名前で表示されます。色を見分ける必要があるため、最初の画面でスキップできます。色覚について質問したり、診断したりすることはありません。180 色は CIELAB の円（L* 65、彩度 35、D65）の上にあり、クリッピングなしで sRGB に変換されています。名目上の明度は同じですが、較正されていない画面で輝度が等しいとは限りません。度はカラーホイール上の角度で、視角ではありません。200 ms の提示は画面のフレーム数で制御します。フレームの長さは、練習の前と各ブロックの前に測定します。色の提示から回答の終わりまでの間に、ページがバックグラウンドになった場合、ウィンドウの大きさ、ズーム、向きが変わった場合、または色の提示フレームが乱れた場合、その試行は技術的な理由で除外され、やり直しはありません。学生ごとの系列は、乱数シードを使う生成器で個別に作られます（乱数シードと生成器のバージョンは CSV に記録されます）。色の数の条件ごとに、どの位置も 3 回ずつターゲットになり、ターゲットの色は 30 度の各区間に 2 回ずつ入ります。参加者ごとの差を計算するには、色の数の条件ごとに、確定された技術的に有効な回答が 16 件以上必要です。無回答と、技術的な理由で除外された試行は件数だけを数え、0 度や 180 度として扱うことはありません。連続的な色再生は Zhang & Luck（2008）が導入した方法です。この短縮版では、当て推量の割合も記憶容量も推定しません。話し合いの論点：カラーホイールが回転するのはなぜか、358 度と 0 度が隣り合うのはなぜか、記憶のほかに何がずれに影響しているのか。",
            "resultHint": "同時に覚える色が増えると、あとで選んだ色と正解の色のずれは大きくなることが多いです。ここでは、カラーホイール上のずれの平均値を、2 色のときと 6 色のときで比べています。このずれには、知覚、注意、記憶、色を選ぶときの動作が反映されます。画面の色やカラーホイールの操作のしかたも、結果に影響することがあります。この短い課題の結果から、個人の記憶スロットの数を決まった値として読み取ることはできません。",
            "teachingNote": "同時に覚える色が増えると、あとで選んだ色と正解の色のずれは大きくなることが多いです。ここでは、カラーホイール上のずれの平均値を、2 色のときと 6 色のときで比べています。このずれには、知覚、注意、記憶、色を選ぶときの動作が反映されます。画面の色やカラーホイールの操作のしかたも、結果に影響することがあります。この短い課題の結果から、個人の記憶スロットの数を決まった値として読み取ることはできません。",
            "discussionQuestions": [
                "カラーホイールが試行ごとに回転するのはなぜですか？",
                "358° と 0° を隣り合う色として扱わなければならないのはなぜですか？"
            ],
            "variantResultHint": "同時に覚える色が増えると、あとで選んだ色と正解の色のずれは大きくなることが多いです。ここでは、カラーホイール上のずれの平均値を、2 色のときと 4 色のときで比べています。このずれには、知覚、注意、記憶、色を選ぶときの動作が反映されます。画面の色やカラーホイールの操作のしかたも、結果に影響することがあります。この短い課題の結果から、個人の記憶スロットの数を決まった値として読み取ることはできません。",
            "variantTeachingNote": "同時に覚える色が増えると、あとで選んだ色と正解の色のずれは大きくなることが多いです。ここでは、カラーホイール上のずれの平均値を、2 色のときと 4 色のときで比べています。このずれには、知覚、注意、記憶、色を選ぶときの動作が反映されます。画面の色やカラーホイールの操作のしかたも、結果に影響することがあります。この短い課題の結果から、個人の記憶スロットの数を決まった値として読み取ることはできません。"
        },
        "semantic_priming": {
            "studentAction": "学生は、続けて表示される 2 つの文字列を見て（1 つ目の表示は 200 ms）、2 つ目が実在する単語かどうかを F キーか J キー（または左右の回答ボタン）で判断します。フィードバックつきの練習が 12 試行あり、そのあと本試行 96 試行を 3 ブロックで行います。",
            "principle": "文字列が単語かどうかをすばやく判断する課題",
            "projectorOutput": "単語ターゲットへの正答の平均反応時間が、1 つ目の単語と意味的に関連がある条件とない条件で示されます。あわせて、プライミング効果（関連なし − 関連あり）とその信頼区間、2 つの単語条件の正答率が示されます。ここまでの対象は、参加者ごとの効果を計算できた学生です。非単語の正答率、全体の正答率、時間切れは、全員について示されます。",
            "lectureHallFit": "所要時間は約 4 分です。2 つのキー（F = 単語、J = 非単語）、またはスマートフォンを横向きにして左右の回答ボタンを使います。学生には「単語か、単語でないか？」という名前で表示されます。単語ターゲットの半分は意味的に関連のある単語のあとに（例：「パン」のあとの「バター」）、残りの半分は関連のない単語のあとに現れます。通常は、関連のある単語のあとのほうが速く認識されます（意味プライミング。Neely, 1977; Hutchison et al., 2013）。2 つの教材のバージョンでは、関連のあるターゲットとないターゲットが入れ替わります。サーバーが 2 つを交互に割り当てるため、クラス全体では、どのターゲットも両方の条件に現れます。授業版の SOA は 200 ms の 1 種類で、試行数は 96 です。単語の教材（ドイツ語と英語）は、Semantic Priming Across Many Languages プロジェクトの統制された刺激から選びました（Buchanan et al., 2025、MIT ライセンス）。関連のあるペアは同プロジェクトのアーカイブのペアです。非単語は同アーカイブの疑似語で、長さを単語ターゲットにそろえてあります。非単語試行の 1 つ目の単語も、ほかの試行と同じ話題の組み合わせから選びました。この選択は、言語面の予備調査による確認がまだ済んでいません。話し合いの論点：同じターゲットが、ある学生には関連ありで、別の学生には関連なしなのはなぜか、反応は速いが誤答も多いとしたら何を意味するのか、クラスの効果が個人の値よりもはっきり現れることがあるのはなぜか。",
            "resultHint": "1 つ目の単語と意味的に関連がある場合とない場合で、単語への正答の反応時間を比べています。値が正のときは、関連のある単語のあとのほうが、単語を速く認識できたことを意味します。先に見た単語が、関連のある単語の処理を助けることがあります（例：「パン」のあとの「バター」）。ターゲットの単語は 2 つの教材リストの間で比較できるようにそろえてあり、差は同じ参加者の中で計算しています。結果は、単語の選び方、言語への慣れ、実施のしかたにも左右されます。この短縮版が示すのは集団レベルの知見です。意味の活性化、連想、予期といった説明を完全に区別することはできません。自分の効果が表示されないときは、その下に理由が示されます。たとえば、分析に使える回答が少なすぎる場合や、正答率が 80% 未満の場合です。その場合も、正答率は表示されます。",
            "teachingNote": "先に見た単語が、関連のある単語の処理を助けることがあります。ターゲットの単語は 2 つの教材リストの間で比較できるようにそろえてあり、差は同じ参加者の中で計算しています。結果は、単語の選び方、言語への慣れ、実施のしかたにも左右されます。この短縮版が示すのは集団レベルの知見です。意味の活性化、連想、予期といった説明を完全に区別することはできません。",
            "discussionQuestions": [
                "同じターゲットの単語が、ほかの人にはもう一方の条件で現れるのはなぜですか？",
                "反応が速くなると同時に誤答も増えたとしたら、何を意味しますか？",
                "クラスの効果が、1 人の値よりもはっきり現れることがあるのはなぜですか？"
            ]
        },
        "psychomotor_vigilance": {
            "studentAction": "学生は、いつ現れるか予測できない信号を待ち、現れたらできるだけ速く反応します。",
            "principle": "とても単純な課題でも、持続的注意は時間とともに変動します。",
            "projectorOutput": "RT 中央値、ラプスの回数、遅い試行の割合、RT のばらつき",
            "lectureHallFit": "短時間で安定して実施でき、スマートフォンでも行いやすい課題です。注意の基礎的なデモンストレーションに向いています。",
            "resultHint": "ラプスは、反応が極端に遅い試行（RT ≥ 500 ms）です。注意がしっかり持続していれば、ラプスはまれです。RT 中央値が小さく、RT のばらつきも小さいときは、反応の準備が安定していたことを示します。ラプスが多く、ばらつきが大きくなるのは、ビジランスの低下を示す典型的な特徴です。"
        },
        "rapid_visual_processing": {
            "studentAction": "学生は、次々とすばやく表示される数字を監視し、ターゲットの並びが現れたかどうかを報告します。",
            "principle": "注意を持続させるには、時間的な制約のもとで、直前の文脈を活性化した状態に保つ必要があります。",
            "projectorOutput": "ヒット率、誤警報率、d′、検出の RT 中央値",
            "lectureHallFit": "短い監視課題で、速さと正確さのトレードオフがはっきり現れます。",
            "resultHint": "d′ は、2-4-6 の並びを通常の数字の列からどのくらい確実に区別できたかを表します。0 は当て推量と同じ水準で、値が大きいほど持続的注意が鋭かったことを示します。ヒットは、ターゲットの並びを正しく検出できた回答です。FA（誤警報）は、実際には現れなかった並びを「あり」と報告した回答です。"
        },
        "left_right": {
            "studentAction": "学生は、画面上の位置を無視して、「左」または「右」という単語の意味に反応します。",
            "principle": "課題に関係のない空間的符号化から、適合性効果が生じることがあります。",
            "projectorOutput": "対応条件と非対応条件の RT、および空間的適合性効果",
            "lectureHallFit": "説明も実施も短時間で済みます。サイモン効果に似た葛藤が何から生じるかを比べるのに役立ちます。",
            "resultHint": "「位置の効果」は、非対応 RT から対応 RT を引いた差です。「左」または「右」という単語が、意味と反対の側に現れたときに、反応がどのくらい遅くなるかを表します。通常は数十 ms の正の値になります。課題に関係のない位置が、同じ側の反応を自動的に活性化するためです。"
        },
        "donders_response_types": {
            "studentAction": "学生は、単純反応、Go / No-Go、選択反応の 3 つのブロックを行います。",
            "principle": "心的操作が加わると、処理時間の合計が長くなります。",
            "projectorOutput": "各ブロックの RT 中央値と、Go / No-Go および選択反応のコスト",
            "lectureHallFit": "歴史的に重要な課題で、講義では心的時間測定（mental chronometry）の話題につなげやすいです。",
            "resultHint": "単純反応時間は最も速く、比較の基準になります。Go / No-Go では刺激の弁別が加わり、選択反応時間ではさらに反応の選択が加わります。コストは、そのブロックの RT から単純反応時間を引いた差です。そのため、通常はどちらのコストも正の値になり、単純反応時間 < Go / No-Go < 選択反応時間の順になります。"
        },
        "stimulus_quality": {
            "studentAction": "学生は、鮮明な数字と劣化した数字を、同じキーの割り当てで識別します。",
            "principle": "反応選択の前の、知覚的符号化の段階でも、反応の遅れが生じることがあります。",
            "projectorOutput": "鮮明な刺激と劣化した刺激の RT、および劣化コスト",
            "lectureHallFit": "操作が単純で、知覚段階で生じる遅れを直接示せます。",
            "resultHint": "「劣化コスト」は、劣化した刺激の RT から鮮明な刺激の RT を引いた差です。視覚的なノイズが加わったときに、数字の識別にどのくらい余分に時間がかかるかを表します。刺激の質が悪いと初期の知覚的符号化が遅くなるため、通常は正の値になります。"
        },
        "posner_letter_match": {
            "studentAction": "学生は、2 つの文字の名前が同じかどうかを判断します。見た目がまったく同じ場合（AA）も、大文字と小文字の違いがある場合（Aa）もあります。",
            "principle": "まったく同じ文字は、見た目の形だけで照合できます。大文字と小文字が違う文字は、名前を使って照合しなければならないため、時間がかかります（Posner & Mitchell, 1967）。",
            "projectorOutput": "物理的に一致するペア（AA）と名称が一致するペア（Aa）の RT 中央値、および名称コスト（Aa − AA）",
            "lectureHallFit": "課題全体で教示は 1 つだけです。心的時間測定と表象の水準についての古典的な導入になります。",
            "resultHint": "「名称コスト」は、名称一致（Aa）の RT から物理的一致（AA）の RT を引いた差です。どちらも、「同じ」と正しく答えた試行から計算します。AA は形だけで照合できますが、Aa は文字の名前を使わなければ照合できません。そのため、コストは通常、正の値になります（Posner & Mitchell, 1967）。参加者 1 人あたりのペアは種類ごとに少数なので、1 人の値は大きくばらつき、負の値になることもあります。効果が再現されるのは、1 人の値ではなく、クラスの平均値においてです。Aa のペアの正答率が低いときは、名前ではなく見た目で判断していたことが多いです。"
        },
        "hearts_and_flowers": {
            "studentAction": "学生は、「ハート」と「花」のどちらが表示されたかに応じて、同じ側または反対側で反応します。",
            "principle": "実行制御には、抑制だけでなく、規則の保持も含まれます。",
            "projectorOutput": "一致、不一致、混合の各ブロックの RT と正答率",
            "lectureHallFit": "規則が混在するときのコストを、学生がその場で実感できます。",
            "resultHint": "「混合コスト」は、混合ブロックの RT からハートのブロックの RT を引いた差です。ハートの規則（同じ側）と花の規則（反対側）が混在するときに、反応がどのくらい遅くなるかを表します。通常は正の値になります。花のブロックも、ハートのブロックより遅くなることが多いです。同じ側に反応しようとする衝動を抑えなければならないためです。"
        },
        "trail_making": {
            "studentAction": "学生は、項目を順番につないでいきます。はじめは 1 種類の系列だけ、次は 2 種類を交互につなぎます。",
            "principle": "視覚探索、処理速度、切り替えを、1 つの単純な形式の中で区別できます。",
            "projectorOutput": "パート A とパート B の所要時間、および切り替えコスト（B − A）",
            "lectureHallFit": "タッチ操作に向いていて、説明も簡単です。神経心理学と認知的制御をつなぐ話題になります。",
            "resultHint": "「切り替えコスト」は、パート A（数字のみ）と比べて、パート B（1-A-2-B のように交互）にどのくらい余分に時間がかかったかを表します。通常、パート B のほうが明らかに遅くなります。数字と文字の系列を絶えず切り替えることで、視覚探索と運動の速さに加えて、実行機能への負荷がかかるためです。"
        },
        "card_sorting": {
            "studentAction": "学生は、絵のカード（色、形、数）を 4 枚の見本カードのどれかに分類します。隠れた分類規則は、正解か不正解かのフィードバックだけを手がかりに見つけます。規則は予告なしに変わるので、変わったことにも自分で気づかなければなりません。",
            "principle": "正解か不正解かのフィードバックだけから、隠れた分類規則を学習する課題（Grant & Berg, 1948）",
            "projectorOutput": "誤りの総数の平均値、達成した各カテゴリー（色、形、数を 2 回ずつ）での誤り、保続性の誤り、達成カテゴリー数、最初のカテゴリーを達成するまでのカード数、および正解が続いたあとに規則を見失った回数（セット維持の失敗。Heaton の failures to maintain set）",
            "lectureHallFit": "自分のペースで進める課題で、反応時間の課題とは雰囲気が異なります。規則が予告なしに変わることは、事前に誰も話さなければ、セットの切り替えと保続（Milner, 1963）を振り返るときのよい題材になります。",
            "resultHint": "「誤りの総数」は、誤って分類したカードの枚数です。1 つのカテゴリーを達成するたびに、分類規則は予告なしに変わりました。そのため、変更のたびに 1 回ほど誤るのは避けにくいことです。「保続性の誤り」は、誤っているのに使い続けた規則による誤分類です。多くは、直前まで正しかった規則によるものです。柔軟性は、最初の「不正解」のあと、その規則をどのくらい早くやめられるかに現れます。「達成カテゴリー数」は、6 つの規則の段階（色、形、数を 2 回ずつ）のうち、いくつ達成したかを表します。"
        },
        "symbol_digit_substitution": {
            "studentAction": "学生は、表示されている対応表を見ながら、記号をできるだけ速く数字に置き換えます。",
            "principle": "処理速度は、1 つの純粋な過程ではなく、協調して働く複数の操作を反映します。",
            "projectorOutput": "正しく置き換えた数、正答率、RT 中央値、前半と比べた後半の遅れ",
            "lectureHallFit": "短時間で済み、幅広い学生が取り組めます。大人数でも集計が簡単です。",
            "resultHint": "正答数と RT 中央値は、処理速度、つまり記号に対応する数字をどのくらい速く答えられるかを表します。「後半 − 前半の RT」は、後半と前半を比べた差です。組み合わせに慣れてくるため、通常は 0 前後か負の値になります。はっきりした正の値は、反応が遅くなったことを示します。"
        },
        "false_consensus": {
            "studentAction": "学生は、日常の好みについての決まった質問 4 問に、選択肢 A か B で答えます（休暇は海か山か、本を読むか映画を見るか、小さな用事を始めるのは午前か夕方か、空いた 1 時間を一人で過ごすかほかの人と過ごすか）。1 問選ぶたびに、今日このクラスで課題を行う人のうち、選択肢 A を選ぶ人は何パーセントかを推測します。自分も人数に含め、0 から 100 までの整数で答えます。どの質問もスキップできます。",
            "principle": "自分の好みについての 4 つの短い質問と、クラスの回答の推測",
            "projectorOutput": "結果の表示後、質問ごとに 1 枚、計 4 枚のカードが表示されます。各カードには、A を選ぶ人の割合の推測値について、A を選んだ人の平均値と B を選んだ人の平均値が、0〜100% の軸の棒と人数で示されます。A を選んだ人の平均値から B を選んだ人の平均値を引いた差は、パーセントポイントと Welch の信頼区間で示されます。クラスの完全な回答のうち実際に A が選ばれた割合は、破線で示されます。質問をまたいだ平均は計算しません。",
            "lectureHallFit": "所要時間は 2〜4 分です。自分のペースで進められ、縦向きのスマートフォンでも問題なく行えます。学生には「選択と推測」という名前で表示されます。Ross, Greene & House（1977）のフォールスコンセンサス効果を、独自に作った好みの質問 4 問で扱います。質問の検証も予備実験も、まだ行っていません。比較する群は、質問ごとに、学生自身の選択によって決まります。したがって、差はこのクラスの様子を記述するもので、無作為化に基づく効果ではありません。一方の選択肢に大きく偏ると、片方の群が小さくなったり、空になったりすることがあります。サーバーは、4 通りの質問の順序と、質問ごとにどちらの選択肢を先に表示するかをカウンターバランスします。話し合いの論点：推測値を実際の割合と比べるのではなく、2 つの選択群の推測値どうしを比べるのはなぜか、自分の選択のほかに何が推測に影響するのか、1 つの回答からその人の安定した特徴がわからないのはなぜか。",
            "resultHint": "人は、自分と同じ選択をする人の割合を、別の選択をした人が推測するよりも高く見積もることが多いです。選択によるこのような推測の差を、フォールスコンセンサス効果と呼びます。そこでここでは、A を選んだ人と B を選んだ人が、同じ「A の割合」をどう推測したかを比べています。基準線は、クラスの完全な回答のうち A が選ばれた割合です。推測は、ほかの人についての知識、自分の経験、グループの構成にも影響されることがあります。1 つの回答から、その人の安定した特性や、全般的な不合理さを読み取ることはできません。",
            "teachingNote": "所要時間の目安は 2〜4 分です。はじめは話し合いをせずに回答させてください。そのあと、質問ごとに、A を選んだ人と B を選んだ人の推測値を比べてください。人数の少ない選択群では、値が大きく変動することがあります。クラスの実際の分布も参考になります。人は、自分と同じ選択をする人の割合を、別の選択をした人が推測するよりも高く見積もることが多いです。選択によるこのような推測の差を、フォールスコンセンサス効果と呼びます。基準線は、クラスの完全な回答のうち A が選ばれた割合です。推測は、ほかの人についての知識、自分の経験、グループの構成にも影響されることがあります。1 つの回答から、その人の安定した特性や、全般的な不合理さを読み取ることはできません。",
            "discussionQuestions": [
                "A を選んだ人のほうが、B を選んだ人よりも A の割合を高く推測したのは、どの質問ですか？　その差はどのくらいでしたか？",
                "それぞれの推測値を実際の割合と比べるのではなく、2 つの選択群どうしを比べるのはなぜですか？",
                "自分の選択のほかに、何が推測に影響したと考えられますか？　クラスについての知識、自分の経験、それともグループの構成でしょうか？",
                "選択群の人数が少ないときや、大きく偏っているときに、差が変動しやすいのはなぜですか？"
            ]
        },
        "allais_choices": {
            "studentAction": "学生は、はじめに確率についての質問 1 問に答えます（20%、50%、80% から選択）。間違えた場合は、正解の説明のあとに 1 回だけやり直せます。2 回目も間違えるか、スキップすると、選択に進まずに終了します。そのあと、仮想のくじの選択を 2 回行います。1 つは A（確実に 1,000,000 ユーロ）と B（89% で 1,000,000 ユーロ、10% で 5,000,000 ユーロ、1% で 0 ユーロ）、もう 1 つは C（11% で 1,000,000 ユーロ）と D（10% で 5,000,000 ユーロ）です。いずれの選択でも、「どちらも同じくらい魅力的」を選ぶことも、スキップすることもできます。回答は「選択を保存」で保存します。2 つの選択の順序と、最初のカードに示されるくじは、クラス全体でカウンターバランスされます。",
            "principle": "お金が当たる仮想のくじを比べる、2 回の選択",
            "projectorOutput": "結果の表示後の主な指標は、2 回ともどちらかのくじを選んだ参加者のうち、古典的なアレのパターン（A と D）を示した人の割合（Wilson の信頼区間つき）です。逆の組み合わせ（B と C）は別の行と別の棒で示され、この割合に加えられることはありません。AC、AD、BC、BD の 4 つのパターンは棒と n で示されます。その横には、完全な回答の組み合わせをすべてまとめた 3 × 3 の表（A、B、同じくらい魅力的 × C、D、同じくらい魅力的）があり、各セルに件数と、完全な記録全体に占める割合が示されます。別の行には、完全な記録、どちらかのくじをはっきり選んだ記録、「同じくらい魅力的」を 1 つ以上含む記録、スキップした選択がある記録の件数が示されます。確率についての質問に正解しなかった実施は、主な結果に含まれない理由の中に示されます。「解説」のパネルでは、2 つの選択を同じ 100 通りの場合に並べて示し、次の段階で 4 つのくじの金額の期待値を示します。「不合理な」選択の総合的な割合や、個人の診断は示しません。",
            "lectureHallFit": "所要時間の目安は 2〜4 分です。話し合いの時間は別に必要です。ノートパソコンと、縦向きのスマートフォンで使えます。学生には「2 つの選択」という名前で表示されます。「アレ」「独立性公理」「期待値」という言葉は、結果を表示するまで伏せられます。学生には、確率と金額を区別して読むように伝えてください。あとで比べるパターンは、まだ明かさないでください。この課題では、学生は 2 回選択します。終わったら、はじめに実際に見られた組み合わせ、次に 2 つのくじに共通する結果の変更、最後に金額の期待値の順で話し合ってください。どちらでもよいという回答も認められています。Allais（1953）に基づく課題で、確率の構造は古典的なもの、文章は独自のもの、金額は仮想のユーロです。当たりはすべて想像上のもので、支払いはなく、実際にくじを引くこともありません。サーバーは、2 つの選択の順序（A か B が先、C か D が先）を 2 人ずつのブロックで無作為に割り当てます。さらに、それぞれの順序の中で、各ペアのどちらのくじを最初のカードに示すかも、独立した 2 人ずつのブロックで割り当てます。A から D の文字は、常に同じ内容を指します。有効な記録には、両方の選択への回答が必要です（「どちらも同じくらい魅力的」は回答とみなし、スキップは欠測とします）。選択にかかった時間は記述のためだけに記録し、時間を理由とした除外はありません。ドイツ語と英語での実施は、金額と確率が同じなので、まとめて集計します。「方法と件数」の欄には、言語ごとの実施数と教材のバージョンが示されます。結果を表示すると、データ収集は終了します。別バージョンの「繰り返しの二者択一」（選好の非推移性、Tversky, 1969 に基づく）は、課題一覧にある独立した課題です。この課題に続けて行われることはなく、両者の結果をまとめて集計することもありません。",
            "resultHint": "アレのパラドックスでは、ペア A・B からペア C・D に移ると、どちらのくじでも、100 通りのうち同じ 89 通りの結果が同じように変わります。期待効用理論の独立性公理によれば、この共通の変更によって、くじの選好の順序が逆転してはなりません。しかし、A と D を選ぶ人もいます。これが古典的なアレのパターンです。金額の期待値は、これとは別の問題です。確実な当たりを好むだけでは、期待効用理論に反することにはなりません。2 つの回答から、その人がどのくらい合理的かを一般的に評価することはできません。",
            "teachingNote": "アレのパラドックスでは、ペア A・B からペア C・D に移ると、どちらのくじでも、100 通りのうち同じ 89 通りの結果が同じように変わります。期待効用理論の独立性公理によれば、この共通の変更によって、くじの選好の順序が逆転してはなりません。しかし、A と D を選ぶ人もいます。これが古典的なアレのパターンです。金額の期待値は、これとは別の問題です。確実な当たりを好むだけでは、期待効用理論に反することにはなりません。2 つの回答から、その人がどのくらい合理的かを一般的に評価することはできません。",
            "discussionQuestions": [
                "クラスではどの組み合わせが選ばれましたか？　A と D、B と C を選んだ人は、それぞれ何人でしたか？",
                "同じ 100 通りの場合に並べて示すと、2 つの選択にはどのような共通点がありますか？　期待効用理論では、この共通の変更によって選好の順序が逆転してはならないのはなぜですか？",
                "金額の期待値は B のほうが高いのに、確実な 1,000,000 ユーロを好むことが期待効用理論と矛盾しない場合があるのはなぜですか？",
                "2 つの回答から、その人がどのくらい合理的かを判断できないのはなぜですか？"
            ]
        },
        "repeated_pair_choices": {
            "studentAction": "学生は、2 つの仮想のくじの比較を 40 回行います。使われるのは 5 つの決まったくじ（24 通りのうち 7 通りで 5.00 ユーロが当たるものから、24 通りのうち 11 通りで 4.00 ユーロが当たるものまで。それ以外は 0 ユーロ）です。すべてのペアが 4 回ずつ、10 回ずつの 4 つのセクションに分かれて現れます。各カードには、金額、24 通りのうち当たる場合の数、0 ユーロになる場合の数、当たる割合を示す円グラフが表示されます。毎回、どちらかのくじ、「どちらも同じくらい魅力的」、「この選択をスキップ」のうち 1 つを選び、「選択を保存」で確定します。制限時間もフィードバックもなく、お金は支払われません。はじめに、アレのパラドックスの課題「2 つの選択」と同じ、確率についての質問に答えます（やり直しは 1 回）。",
            "principle": "金額と確率が示された 2 つの仮想のくじから、どちらかを繰り返し選ぶ課題",
            "projectorOutput": "結果の表示後、判定できる三つ組がある参加者のうち、循環が 1 つ以上ある人の割合（Wilson の信頼区間つき）が示されます。あわせて、最後まで回答した参加者、判定できる三つ組がある参加者、循環がある参加者の人数と、判定した三つ組および見られた循環の数が示されます。ペアごとに、金額の高いほうを選んだ回答の割合が棒で示され（2 つのくじの離れ具合の順、t 分布による信頼区間つき）、その横に、ペアごとの全回答の表（金額が高いほう、確率が高いほう、同じくらい魅力的、スキップ）が並びます。クラスの多数派に見られる循環は個人の循環ではない、という注記もつきます。",
            "lectureHallFit": "所要時間の目安は 5〜8 分です。導入の時間は別に必要です。ノートパソコンと、縦向きのスマートフォンで使えます。これは項目 22 の別バージョンです。標準は、アレのパラドックスの課題「2 つの選択」（2 つのくじの選択、2〜4 分）です。この別バージョンは、独立したセッションとして始めてください。アレのパラドックスの課題に続けて行われることはありません。結果、バージョン、所要時間は別々に扱われ、その課題の結果とまとめて集計することもありません。学生には「繰り返しの二者択一」という名前で表示されます。非推移性と循環という言葉、および 5 つのくじの構造（Tversky, 1969, Table 1 をユーロに置き換えたもの）は、結果を表示するまで伏せられます。提示の順序は、保存された乱数シードから端末ごとに決まります。10 回ずつの 4 つのセクションがあり、各ペアは 1 つのセクションに 1 回ずつ、全体では左右に 2 回ずつ現れます。セクションの境目で同じペアが続くことはありません。ペアの方向が決まるのは、どちらかのくじをはっきり選んだ回答が、4 回のうち 3 回以上、同じくじに集まったときです。循環は、3 つの方向がすべて決まった三つ組だけで判定します。そのため、未決定のペアは、推移的とも非推移的とも数えません。この短い画面版は、繰り返しの回数を減らし、確率を数値で示しています。新しい改変版なので、原典とは明らかに異なる結果になることがあります。学生には、確率と金額を区別して読むように伝えてください。あとで比べるパターンは、まだ明かさないでください。どちらでもよいという回答も認められています。金額、確率、集計方法は固定されています。変更する場合は、新しい教材のバージョンになります。",
            "resultHint": "数え方：1 つのペアへの 4 回の回答のうち、3 回以上同じくじを選んだとき、そのペアには方向があるとします。それ以外は未決定です。3 つのくじからなる三つ組は、3 つの方向がすべて決まっているときだけ判定します。循環とは、B より A、C より B、A より C が選ばれることです。未決定のペアは、一貫しているとも、循環とも数えません。",
            "teachingNote": "選択を繰り返すと、循環が見られることがあります。偶然の変動、どちらでもよいという気持ち、重視する点の変化からも、このようなパターンが生じることがあります。この短い課題は選択のパターンを記述するもので、個人に安定した非推移性があることを証明するものではありません。ペアの方向が決まるには、4 回のうち 3 回以上、同じくじをはっきり選ぶ必要があります。判定するのは、3 つの方向がすべて決まった三つ組だけです。判定した三つ組の数と見られた循環の数は、必ずあわせて示されます。ペアごとのクラスの多数派に見られる循環は、特定の個人の循環ではありません。Tversky（1969）は、隣り合うくじでは金額で選び、離れたくじでは当たる確率で選んだ一部の参加者に、循環が見られたことを報告しています。",
            "discussionQuestions": [
                "ペアの方向が決まるために、4 回のうち 3 回以上同じ選択が必要なのはなぜですか？　2 回ずつに分かれたときは、何が未決定のまま残りますか？",
                "非推移的な選好のほかに、1 人の回答に循環を生じさせる理由として何が考えられますか？",
                "クラスの多数派に見られる循環を、特定の個人の循環と解釈してはいけないのはなぜですか？",
                "隣り合うくじと離れたくじでは、選択はどう違いますか？　その背景には、金額と確率のどのようなトレードオフが考えられますか？"
            ]
        },
        "mere_exposure": {
            "studentAction": "学生は、抽象的な灰色の図形が短く提示されるのを、約 1 分間、何も操作せずに 40 回見ます（図形は 1 回につき 1 秒、そのあと 0.5 秒は何も表示されません）。続いて、12 個の図形すべてを、新しい順序で 1 回ずつ評定します。尺度は「まったく好きではない」（1）から「中くらい」（4）、「とても好き」（7）までの 7 段階で、「評価を保存」または「この図形をスキップ」を選びます。評定の前に、4 個の図形は 8 回、4 個は 2 回提示され、残りの 4 個は一度も提示されていません。",
            "principle": "抽象的な図形を見て、自分の印象で評価する課題",
            "projectorOutput": "主な指標は、事前の提示が 8 回の図形と 0 回の図形の好意度の差（参加者ごとの差、尺度の点数）のクラス平均値と、その信頼区間です。図は 1 つで、軸は 1〜7 に固定され、同じ分析対象の参加者について、事前の提示が 0 回、2 回、8 回のときの評定の平均値が示されます（各点の下に n）。1〜4 人のときは少人数の注記がつきます。ほかに、対応のあるデータの統計量（尺度の点数）と、開始、完了、有効の実施数が、除外の理由（図形を見る段階の乱れ、評定の欠測、再実施）とともに示されます。結果の表示後は「図形を表示」で、12 個の図形をグループ別に、ローテーションの表とともに示せます（評定は含みません）。ダッシュボードには「方法と件数」の欄があり、図形のローテーションごとの分析対象の参加者数と差の平均値、全図形を評定した実施、理由別の乱れ、1000 ± 100 ms から外れた図形、図形の提示時間の実測値、スキップされた評定、すべて同じ評定をした参加者、図形を見る段階のあとの中断、再実施、言語ごとの実施数が示されます。結果の表示後は、図形ごとに、提示が 0 回、2 回、8 回のときのクラスの平均値も示されます。",
            "lectureHallFit": "所要時間の目安は 3〜5 分です。図形を見る段階は約 1 分です。図形は事前に見せないでください。提示回数の条件は、結果を表示するときにはじめて説明してください。効果は小さいことも、一貫しないこともあり、繰り返しが多いと逆転することもあります。学生には「図形を見る」という名前で表示されます。図形を見る段階では、学生は見ているだけです。ページを前面に表示したままにし、画面を消さないように伝えてください（ブラウザが対応していれば、画面が消えないようになっています）。ページがバックグラウンドになった場合、別のウィンドウが前面に出た場合、ウィンドウの大きさやズームが変わった場合、図形の提示時間が 1,000 ms から 100 ms を超えてずれた場合、その実施は「図形を見る段階の乱れ」として記録されます。最後まで続けられますが、比較の値は得られません。12 個の図形は、仕様で定義された Classperiment 独自の多角形です（教材のバージョン shapes-12 v1、ライトとダークのどちらの表示でも白地に濃い灰色。外部の画像は使っておらず、標準化された評定値もありません）。サーバーは、4 個ずつの決まった図形グループのうち、どれを 0 回、2 回、8 回提示するかをカウンターバランスします（図形のローテーションは 3 通りで、3 人ずつのブロックで無作為に割り当て）。特定の図形の性質が比較に与える影響をできるだけ小さくするためです。ローテーションはカウンターバランスの手段で、3 つの群ではありません。参加者ごとの値を計算するには、図形を見る段階が乱れなく完了し、12 個すべての評定がそろっている必要があります。スキップした評定は欠測のままで、補完はしません。図形は言語によらないため、ドイツ語と英語での実施はまとめて集計します。同じセッションの同じ回に、同じ端末でもう一度行った実施は、別に数えます。古典的な文献は Zajonc（1968）, Attitudinal effects of mere exposure, Journal of Personality and Social Psychology 9 (2, Pt. 2), https://doi.org/10.1037/h0025848 です。その前身は、Zajonc の 1965 年の技術報告書（University of Michigan, https://cdn.isr.umich.edu/pubFiles/historicPublications/Theattitudinaleffects_2360_.PDF）です。この課題独自の多角形と短い提示の設定は、どちらの文献によっても妥当性が確認されていません。このバージョンは、まだ予備実験を行っていません。",
            "resultHint": "はじめは見慣れない刺激でも、繰り返し見ることで、好ましさが変わることがあります。この課題では、同じ図形を見る回数が参加者によって異なります。特定の図形の性質が、回数の比較に与える影響をできるだけ小さくするためです。事前に 8 回見た図形と一度も見なかった図形の差が正の値であれば、単純接触効果と合う結果です。もともとの好み、注意、親しみ、飽きによって、パターンが変わることもあります。この短い課題から、一人ひとりがどのくらい影響を受けやすいかについて、確かなことは言えません。",
            "teachingNote": "はじめは見慣れない刺激でも、繰り返し見ることで、好ましさが変わることがあります。この課題では、同じ図形を見る回数が参加者によって異なります。特定の図形の性質が、回数の比較に与える影響をできるだけ小さくするためです。事前に 8 回見た図形と一度も見なかった図形の差が正の値であれば、単純接触効果と合う結果です。もともとの好み、注意、親しみ、飽きによって、パターンが変わることもあります。この短い課題から、一人ひとりがどのくらい影響を受けやすいかについて、確かなことは言えません。",
            "discussionQuestions": [
                "それぞれの図形の提示回数を、参加者によって 0 回、2 回、8 回と変えたのはなぜですか？　それでも、全員が 3 種類の回数をすべて経験するのはなぜですか？",
                "繰り返しのほかに、図形の好ましさを左右するものとして何が考えられますか？　たとえば、形、注意、親しみ、飽きはどうですか？",
                "1 人の差よりもクラスの平均値のほうが多くのことを示すのはなぜですか？　この短い課題から、個人がどのくらい影響を受けやすいかについて結論を出せないのはなぜですか？"
            ]
        },
        "ease_of_retrieval": {
            "studentAction": "学生は、自分の望みをはっきり主張した日常の場面を、3 つまたは 8 つ思い出すように求められます（どちらの数になるかは参加者ごとに無作為に割り当て）。開始ボタンを押したあと、3 つまたは 8 つの番号つきの欄に、1 つの場面につき短いキーワードを 1 つずつ、最長 2 分で入力します。続いて自己評定（「自分の望みをはっきり主張するほうだ」、1〜7）に答え、次のページで、思い出すのがどのくらい簡単だったか、または難しかったかを評定します（1〜7）。キーワードは端末の中だけにとどまり、表示も保存もされません。",
            "principle": "日常の場面をいくつか思い出し、2 つの短い質問に答えます。",
            "projectorOutput": "結果の表示後、1〜7 の固定軸に棒で示した 2 つの図が別々に現れます。割り当てられた条件（例が 3 つまたは 8 つ）ごとの、その時点での自己評定と、条件ごとの想起の容易さです。どちらの図にも、各群の平均値、t 分布による信頼区間、棒の下に回答数を示します。図の上には、「例が 3 つ」の条件の値から「例が 8 つ」の条件の値を引いた差を、尺度の点数と Welch の信頼区間で示します。一方の条件に回答がないときは、もう一方の値だけを示し、まだ比較できないことを注記します。一方の条件の回答が 1〜4 件のときは、少人数の注記が出ます。ダッシュボードには、条件ごとの表（割り当て、開始、終了、回答数、入力されたキーワード数、求められた数への到達、想起にかかった時間、すべての欄を入力して先へ進んだ人数、途中で先へ進んだ人数、時間切れ、中断、補足の行として中断のない実施の自己評定、言語ごとの実施数）と、「方法と件数」の欄があります。これらの値を 1 つの得点にまとめることはありません。",
            "lectureHallFit": "所要時間の目安は 3〜5 分です。クラス全体で例を出し合うことは避け、思い出せた場面の数についてもコメントしないでください。調べたいのは、異なる数の場面を思い出すように求められたあとで、群によって自己評定が変わるかどうかです。多く求められたほうが、実際に難しいと感じられたかどうかも確かめてください。学生には「思い出して答える」という名前で表示されます。サーバーが、最初の開始時に 3 つまたは 8 つの場面を、2 人ずつのブロックで無作為に割り当てます（群の人数の差は最大 1 人）。条件の名前は学生には表示されず、2 つの説明文の違いは数だけです。3 / 8 という数、2 分の制限時間、2 つの質問は変更できません。元の研究の 6 / 12 に近い形にすると所要時間が延びるため、別の課題バージョンが必要になります。時間の計測は「思い出し始める」を押すと始まり、ページがバックグラウンドになったりウィンドウからフォーカスが外れたりしても続きます（記録は残りますが、除外はされません）。残り時間が 0 になると、欄には入力できなくなります。先へ進めるのは、すべての欄を入力したときです。「いまはこれ以上思いつかないので続ける」を押せばいつでも、時間切れのあとは空欄があっても進めます。前後の空白を除いて 3〜120 文字あれば、欄は入力済みとみなされます。内容が判定されることはありません。キーワードは、思い出す段階のあいだだけブラウザのタブに残り、その段階を離れると破棄されます。結果にも、書き出したファイルにも、サーバーへの送信内容にも含まれません。集計は割り当てどおりに行います（8 つの欄のうち 3 つだけ入力した人も、「8 つ」の群のままです）。スキップした回答は欠測とし、低い値としては扱いません。回答数は質問ごとに数えます。結果を表示するのは、終了した人数が開始した人数と同じになってからにしてください。表示するとデータ収集が締め切られるため、まだ 2 つ目の質問に答えている学生は集計に入りません。Tversky & Kahneman（1973）と Schwarz et al.（1991、例は 6 つまたは 12）をもとにしています。例を 3 つまたは 8 つ、時間を 120 秒にしたこの短縮版は、妥当性が検証されていません。そのため、想起の容易さに差が出なかったり、クラスでの効果が弱かったりすることは十分に考えられます。",
            "resultHint": "何かを思い出すとき、見つかった例の内容も、どのくらい簡単に思い浮かんだかという感覚も、判断に影響することがあります。古典的な研究では、6 つの例と 12 の例などが比較されました。今回の短縮版では、3 つまたは 8 つの例を求めました。3 つのほうが思い出しやすく、そのあとの自己評価も高かった場合、それは想起の容易さを手がかりにしたという説明と合います。時間の制約、実際に見つかった例の数、求められた数に届いたという感覚も関わることがあります。1 回の結果が、その人の変わらない特性を表すわけではありません。",
            "teachingNote": "何かを思い出すとき、見つかった例の内容も、どのくらい簡単に思い浮かんだかという感覚も、判断に影響することがあります。古典的な研究では、6 つの例と 12 の例などが比較されました。この短縮版では、3 つまたは 8 つの例を求めました。3 つのほうが思い出しやすく、そのあとの自己評定も高かった場合、それは想起の容易さを手がかりにしたという説明と合います。時間の制約、実際に見つかった例の数、求められた数に届いたという感覚も関わることがあります。自己評定の差は、想起の容易さの差と合わせて読んでください。想起の容易さに差がない場合、意図した難しさの違いがこのクラスでは生じていなかった可能性があります。1 回の結果が、その人の変わらない特性を表すわけではありません。",
            "discussionQuestions": [
                "思い出しやすさの質問を、自己評定のあとに、しかも別のページで尋ねるのはなぜでしょうか？",
                "想起の容易さが群のあいだでほとんど違わない場合、自己評定の比較について何が言えるでしょうか？",
                "想起の容易さのほかに、2 つの群の自己評定に差を生じさせるものとして何が考えられるでしょうか？　たとえば、時間の制約、見つかった例の数、求められた数に届いたかどうかなどです。"
            ]
        },
        "visual_masking": {
            "studentAction": "学生は、明るい背景の中央にある点を見ます。黒い T が約 33 ms 表示されます。横棒は上、右、下、左のいずれかの側にあります。T が消えてから 0 ms、50 ms、または 150 ms 後に、同じ場所に黒い線が 100 ms 表示されるか、何も表示されません。どの条件でも、T が消えてから 300 ms 後に 4 つの回答ボタン（向きの異なる T を 2 × 2 に配置：上、右、下、左、数字キー 1〜4）が現れます。学生は、見えた T を 2 秒以内に選びます。最初に選んだものが回答になります。正解の表示がある練習 8 試行のあと、短い休憩をはさんで 32 試行ずつ 2 ブロック、合計 64 試行を行います。",
            "principle": "一瞬だけ表示される図形の向きを見分けます。",
            "projectorOutput": "0〜100% の固定軸に 4 つの点を示します。「マスクなし」は比較のための独立した点で、その横に「0 ms」「50 ms」「150 ms」の点が線で結ばれて並びます（T が消えてからマスクが現れるまでの間隔、ISI。等間隔のカテゴリーとして ms の値を付記）。どの点も、参加者ごとの正答率（4 つの向きの重みづけのない平均値）をクラスで平均した値で、4 点とも同じ参加者から計算します（各条件で有効回答 12 件以上、かつ各向きで 2 件以上）。95% 信頼区間、25%（選択肢が 4 つのときのチャンスレベル）の破線、参加者ごとの薄い線も示します（薄い線はダッシュボードと投影モードだけで、公開はされません）。平らなパターンや単調でないパターンもそのまま示し、曲線の当てはめは行いません。主な指標はマスキング効果、つまりマスクなし − ISI 0 のパーセントポイント差で、t 分布による信頼区間をつけます。対応のある比較の欄も同じ差を示します。図の下（投影モードでは横）には、条件ごとのクラスの合計（有効回答、時間切れ、技術的に問題のなかった試行に占める時間切れの割合）があります。分析対象の参加者が 1 人のときは単独の観測値と明記し、10 人未満では少人数の注記を出します。2 人以上で、マスキング効果の信頼区間の下限が 0 以下のときは、「今回は、正答率のはっきりした低下は見られません」と表示されます。ダッシュボードには、クラスの 4 つの正答率、条件ごとの時間切れの割合、技術的な除外を示すカードと、「方法と件数」の欄（原因別と条件別の技術的な除外、T の実測の提示時間、SOA と回答ボタンの提示開始、フレームレート）があります。",
            "lectureHallFit": "所要時間の目安は 3〜5 分です。話し合いの時間は別に必要です。ノートパソコンと、縦向きのスマートフォンで使えます（ウィンドウの幅は 336 px で十分です。高さの低い横向きのウィンドウでは、回答ボタンが表示領域の横に並びます）。学生には、端末を机などに置き、ほかのウィンドウを閉じ、省電力モードをオフにするように伝えてください。1 秒あたり 50 フレーム未満では、ブロックは始まりません。学生には「一瞬の図形を見分ける」という名前で表示されます。刺激はアプリが描画します（画像データベースは使いません）。T は、端が直角の幅 4 px の線 2 本でできています（中心を基準に、横棒は (−12, −12) から (12, −12)、縦棒は (0, −12) から (0, 12)、単位は CSS px）。画面のテーマが明るくても暗くても、320 × 320 CSS px の固定領域の #EEEEEE の背景に黒で描かれます。マスクは 24 × 4 px の黒い線 32 本で、0°、45°、90°、135° が 8 本ずつです。線の中心は縦横とも [−22, 22] の範囲の整数ピクセルにあり（そのため、どの線も中央の 72 × 72 の正方形に収まります）、中央の 28 × 28 のターゲット領域を 12 本以上の中心線が通ります。参加者ごとに、乱数シードを使う生成器で 16 個のマスクを作ります（生成器 msk-gen-1、教材 msk-mat-1）。どのマスクも、マスクのある各条件で 1 回ずつ現れ、マスクなしの 1 試行にも計画上の番号として対応づけられます。向きは 4 つの条件のあいだで入れ替わるため、特定のマスクが特定の間隔と結びつくことはありません。T の提示時間は、33.3 ms に最も近い整数フレームです（60 Hz で 2、120 Hz で 4、144 Hz で 5 = 34.7 ms）。ISI、マスク（100 ms）、回答までの 300 ms も、それぞれ整数フレームで提示します。SOA（T の提示開始からマスクの提示開始まで）は T の提示時間に ISI を加えた値で、60 Hz、ISI 50 のときは 83.3 ms です。注視点の表示から回答の終了までにページがバックグラウンドになった場合、T の提示開始から回答ボタンの提示開始までにウィンドウ、ズーム、向きが変わった場合、またはその間に不規則なフレームがあった場合、その試行は技術的な理由で除外されます。除外された試行はやり直されず、正答にも誤答にも数えません。有効回答は 2 秒以内の選択です。時間切れは別に示し、当て推量の回答として計算することはありません。比較の対象になるのは、各条件で有効回答が 12 件以上、各向きで 2 件以上ある参加者です。各条件の正答率は、4 つの向きの正答率の重みづけのない平均値です。パターンマスキングの標準的な実験文献である Turvey（1973, Psychological Review 80, 1–52, https://doi.org/10.1037/h0033872）をもとにしています。マスキング関数のさまざまな形については Breitmeyer（2008, Advances in Cognitive Psychology）、ブラウザでの時間制御の限界については Bridges et al.（2020, PeerJ 8:e9414, https://doi.org/10.7717/peerj.9414）を参照してください。フレームのデータが表すのはブラウザの描画計画で、画面の実際の光ではありません。T、マスク、試行数は、Classperiment が授業用に独自に作成したものです。この自作マスクの強さは、これからの使用のなかで確かめる必要があります。順向マスキングとメタコントラストは、このバージョンには含まれません。",
            "resultHint": "図形のあとに現れる刺激も、その図形を見分けにくくすることがあります。ここでは、図形と同じ場所に重なる線のマスクを 3 つの間隔で提示し、マスクのない条件と比べます。パターンの強さと形は、ターゲット、マスク、間隔、画面表示によって変わります。この課題は、無意識の処理を調べるものではありません。",
            "teachingNote": "図形のあとに現れる刺激も、その図形を見分けにくくすることがあります。ここでは、図形と同じ場所に重なる線のマスクを 3 つの間隔で提示し、マスクのない条件と比べます。パターンの強さと形は、ターゲット、マスク、間隔、画面表示によって変わります。この課題は、無意識の処理を調べるものではありません。",
            "discussionQuestions": [
                "ターゲットの提示終了から数える ISI と、提示開始から数える SOA は、なぜ区別しなければならないのでしょうか？",
                "マスクのない条件から何がわかるでしょうか？",
                "マスクの線をもっと密にしたり、T の提示時間を長くしたりすると、パターンはどう変わるでしょうか？"
            ]
        },
        "line_bisection": {
            "studentAction": "学生は、320 × 320 CSS px の灰色の領域の左下または右下にある「準備完了」を押します。離してから 250 ms 後に、黒い水平な線（長さは 120 px、180 px、240 px のいずれか、中点は 2 つの位置のどちらか）が現れるので、10 秒以内に真ん中に印をつけます。初期設定（バージョン 1.1）では、最初のタップまたはクリックで印がつきます。印は「確定」を押すまで、ドラッグするか、もう一度タップして動かせます（最長 20 秒）。「印のつけ方」を 0 に設定すると、最初のタップまたはクリックがそのまま回答になります（バージョン 1.0）。はじめに練習の線が 4 本あり、「印が記録されました」とだけ表示されます。続く 24 本では、正確さは表示されません。",
            "principle": "水平な線の真ん中に、できるだけ正確に印をつけます。",
            "projectorOutput": "分析対象の参加者ごとに、符号つきのずれの平均値を 1 つの点で示します。点は、太いゼロの線（「中点 = 0%」）を中心とした横長の帯の上に並び、「左 ← 線の長さ全体に対するずれ（%） → 右」と表示されます。主な指標は、クラスの平均値とその 95% 信頼区間です。線の長さ（120 px、180 px、240 px）ごとの符号つきのずれをゼロの線とともに示す図があり、その横に、長さごとのずれの大きさ（方向は区別しない）を示します。すべて同じ参加者から計算します（長さと位置のどの組み合わせでも 4 つのうち 3 つ以上の有効な印があり、「準備完了」が左だった線と右だった線の両方を含むこと）。図の下には、長さごとのクラスの合計（有効な印、印なし、技術的な除外）があります。分析対象が 1 人のときは暫定的な観測値とし、2〜9 人では少人数の注記を出します。2 人以上のときは、クラスの平均値の方向を文で示します。すべての値が ±5% 以内に入り、クラスの平均値の信頼区間も帯を ±10% より広げないときは、軸が大きく拡大されていることを注記します。ダッシュボードの「方法と件数」の欄には、分析に使った印の数と参加者数、印なし、原因別の技術的な除外、線のまわりの範囲の外を押した回数、半ピクセルの補正があり、参考情報として入力方法と「準備完了」の左右も示します。さらに、各実施の印のつけ方と、動かせる印の場合は、動かされた印の割合、動かした距離の平均値、20 秒の制限時間で確定した印の数を示します。",
            "lectureHallFit": "所要時間の目安は、説明を含めて 2〜3 分です。ゆっくり答えたり、「準備完了」を押すまでに長く休んだりすると延びます。すべての印で 20 秒を使い切ると最長で約 11 分、「印のつけ方」が 0 のときは、すべての線で 10 秒を使い切ると約 6 分です。話し合いの時間は別に必要です。マウス、タッチパッド、ペン、タッチスクリーンのいずれかが必要です。ノートパソコンと縦向きのスマートフォンで使えます（高さの低い横向きのウィンドウでは、表示の広さが足りないという案内が出ます）。灰色の領域全体が見えている必要があります。学生には、最後まで同じ手と同じ入力方法を使うように伝えてください。初期設定（バージョン 1.1）では、タップまたはクリックで線の上に印がつき、「確定」を押すまで、ドラッグするか、もう一度タップして動かせます（最長 20 秒。時間が過ぎると、そのときの位置が回答になります）。「印のつけ方」を 0 に設定すると、最初のタップまたはクリックが回答になるバージョン 1.0 に戻ります。学生には「真ん中に印をつける」という名前で表示されます。図形はすべてアプリが描画し、画像ファイルは使いません。320 × 320 CSS px の領域（#EEEEEE）に、太さ 2 px の黒い線を y = 130 の位置に描きます。長さは 120 px、180 px、240 px、中点は x = 144 と 176（領域の中心から左右に 16 px）、「準備完了」のボタンは (40, 270) または (280, 270) です。3 つの長さ × 2 つの中点 × 「準備完了」の左右 2 通り × 2 = 24 本の線を、参加者ごとに異なる順序で提示します（同じ長さ、または「準備完了」の同じ側が続くのは最大 3 回）。CSS ピクセルは名目上の画面の単位で、センチメートルでも視角の度数でもありません。符号つきのずれ = 100 × (印の位置 − 実際の中点) / 線の長さ（左が負、両端が −50% と +50%）。参加者ごとに、まず各組み合わせのなかで「準備完了」の左右を同じ重みで平均し、次に 6 つの組み合わせを同じ重みで平均します。マウスとペンの座標がデバイスピクセルの境界にあるときは、そのピクセルの中心に移します（半デバイスピクセル）。境界の扱い方が左への偏りに見えないようにするためです。CSV には両方の値が入っています。線の表示中にページがバックグラウンドになったり、ウィンドウ、ズーム、向きが変わったりすると、その線は技術的な理由で除外されます（やり直しはありません）。印のない線と中断された線を 0 として数えることはありません。Mitchell, Kandt & McIntosh（2022、オンラインでのシュードネグレクトの測定）と Jewell & McCourt（2000、メタ分析）をもとにしています。診断用の基準値は採用していません。この課題の結果がランキングに公開されることはありません。",
            "resultHint": "線の真ん中に印をつけるとき、多くの人は少し左にずれます。この小さな偏りはシュードネグレクト（pseudoneglect）と呼ばれます。自分の値は、線の長さに対する符号つきのずれ（%）の平均値です（マイナス = 実際の中点より左）。短い課題なので、値が 0 になることも右にずれることもあります。左右どちらかの空間への注意や、臨床的な特徴を示すものではありません。",
            "teachingNote": "線分二等分課題では、左への小さなずれが多くの研究で報告されていて、シュードネグレクトと呼ばれます。ずれの大きさは、課題、画面表示、入力方法によって変わります。今回のような短い課題では、平均値が 0 になることも右にずれることもあります。クラスの平均値と、参加者ごとの推定値のばらつきは、それぞれ別の問いに答えるものです。",
            "discussionQuestions": [
                "ずれを線の長さで割るのはなぜでしょうか？　同じピクセル数のずれでも、短い線のほうが影響が大きいのではないでしょうか？",
                "「準備完了」のボタンが左右で入れ替わるのはなぜでしょうか？　線の中点がいつも領域の中央にあるわけではないのは、なぜでしょうか？",
                "クラスの平均値から何がわかり、一人ひとりの点のばらつきから何がわかるでしょうか？　どちらからも特定の個人について何も言えないのは、なぜでしょうか？"
            ]
        },
        "weather_prediction": {
            "studentAction": "学生には、4 枚の黒い記号のカード（丸、三角形、正方形、プラス）のうち 1〜3 枚が、決まった 4 つの場所に表示されます。左または右の回答で、晴れか雨かを予測します（F / J キーまたはタップ、制限時間 2.5 秒）。予測するたびに、その日の天気が表示されます。星のカードを使った練習 4 試行のあと、28 回ずつ 4 ブロック、合計 112 回の予測を行います。最初の 3 ブロックのあとには、それぞれ休憩があります。同じカードでも、天気が違うことがあります。14 通りの組み合わせには、それぞれ決まった晴れの確率があります。",
            "principle": "経験を通して確率を学びます。",
            "projectorOutput": "結果の表示後、多いほうの天気を選んだ割合をブロックごとに示します。0〜100% の軸に 4 つの点があり、それぞれ参加者ごとのブロックの割合を 1 人あたり同じ重みで平均した値です。t 分布による 95% 信頼区間、50% の線、参加者ごとの薄い折れ線も示します。対象は、最後まで終えていて、晴れと雨が同数の組み合わせを除いた回答がどのブロックでも 18 回以上ある参加者です。主な指標は、参加者ごとの差（ブロック 4 − ブロック 1）の平均値で、ポイント単位で t 分布による信頼区間とともに示します。その下に、実際の天気が当たった割合をブロックごとに別に示します。対象は 84 回以上の予測に回答した参加者で、n は別に数えます。ここには 50% の線と、「いつも多いほうの天気」という規則が 112 回全体で当たる割合（67.9%）も示します。ブロック 4 の値がブロック 1 より高い、同じ、低い参加者の人数も、評価を加えずに示します。1 人のときは単独の観測値とし、2〜9 人では少人数の注記を出します。投影モードのボタンを押すと、14 通りの組み合わせの確率の表が表示されます。ダッシュボードには、ブロックごとのクラスの合計、カード、理由を添えた件数の行、「方法と件数」の欄があります。",
            "lectureHallFit": "所要時間の目安は 5〜8 分です。休憩、導入、話し合いの時間は別に必要です。ノートパソコンと、縦向きのスマートフォンで使えます。学生には「手がかりから天気を予測する」という名前で表示されます。確率の表、2 つの指標、多いほうを選ぶ規則は、結果を表示するまで伏せられます。サーバーは各端末に、4 つの記号と内部の手がかり 1〜4 との対応を、24 通りのなかから 24 人ずつのブロックで無作為に割り当てます（表の作成に使った重みは −2、−1、+1、+2。P(晴れ) = (4 + 重みの合計) / 8）。「晴れ」の左右も、2 人ずつのブロックで無作為に割り当てます。画面上の場所は記号ごとに決まっているので、クラス全体では、どの重みもどの場所にも同じ回数だけ現れます。14 通りの組み合わせ（カードが 0 枚や 4 枚になることはありません）は 8 回ずつ現れ、晴れの日数は表のとおりです（晴れ 56 回、雨 56 回。2 つの 50/50 の組み合わせは合わせて 16 試行）。どのブロックにも、各組み合わせが 2 回ずつ、晴れと雨が 14 日ずつ含まれます。同じ組み合わせが 2 回続くことはなく、同じ天気が続くのは最大 4 日です。これは休憩をはさんだ前後にも当てはまります。順序は開始前に 1 つの乱数シードから作られ、回答によって天気が変わったり繰り返されたりすることはありません。1 試行の流れは次のとおりです。注視点が 300 ms、カードと 2 つの回答ボタンが回答まで、または最長 2,500 ms、その日の天気が 700 ms（「今日の天気：晴れ」と「予測が当たりました」または「今日は予測と違いました」、時間切れのときは「予測がありませんでした」）、何もない画面が 200 ms です。1 試行は最長 3.7 秒で、時間切れでも長くなりません。回答として数えるのは、カードの提示開始から 150 ms 以降に押されたキーだけです。進行状況として表示されるのは「予測 n / 112」だけです。第一の指標では、その日の天気にかかわらず、その組み合わせで多いほうの天気を選んだ予測を合っているとみなします。実際の天気が当たった割合には、50/50 の組み合わせも含まれます。試行中にページがバックグラウンドになったり、別のウィンドウが前面に出たり、ウィンドウの大きさやズームが変わったりすると、その実施は中断として終わります（別に数え、どの図にも含めません）。再読み込みのあとに始め直した場合や、同じセッションで同じ端末からもう一度行った場合は、繰り返しの学習として扱います。正答率の低さや下がっていく曲線を理由とした除外はありません。CSV には、割り当て、乱数シード、教材のバージョン、ブロックごとの値、すべての試行が符号化された文字列で入っています（読み取り方は教員用ガイドで説明しています）。Knowlton, Squire & Gluck（1994）をもとにしています。記号、表、112 試行という構成は、独自に作った授業用の改変版で、標準値はありません。上がっていく曲線は、意識的な規則からも、ほかの学習方略からも生じます。この課題は、潜在記憶だけを取り出して測るものでも、神経疾患の有無を調べるものでもありません。",
            "resultHint": "確率の学習とは、1 回ごとの結果が変わっても、長い目で見た関係を手がかりにすることです。よい予測でも、今日は外れるかもしれません。そこで、多いほうの天気を選んだ割合と、実際に表示された天気が当たった割合を比べてみてください。この課題では、意識的な規則も役に立つことがあります。",
            "teachingNote": "確率の学習とは、1 回ごとの結果が変わっても、長い目で見た関係を手がかりにすることです。よい予測でも、今日は外れるかもしれません。多いほうの天気を選んだ割合と、実際に表示された天気が当たった割合を比べてください。「いつも多いほうの天気」という規則は、用意されたどの順序でも 112 日のうちちょうど 76 日（67.9%）で当たります。一方、第一の指標では 100% になります。この課題では、意識的な規則も役に立つことがあります。上がっていく曲線は経験から学んだことを示しますが、それだけで独立した潜在記憶システムがあるとは言えません。平らな曲線や下がっていく曲線も 1 つの結果で、そのまま示します。",
            "discussionQuestions": [
                "よい予測が、1 日だけを見ると外れることがあるのはなぜでしょうか？",
                "多いほうの天気を選んだ割合と、実際の天気が当たった割合が違う値になるのはなぜでしょうか？",
                "曲線が上がっていくのは、どのような方略によるものと考えられるでしょうか？　意識的な規則、個々の組み合わせの記憶、カードについてのなんとなくの感覚などが考えられます。"
            ]
        },
        "evaluative_conditioning": {
            "studentAction": "学生は、はじめに Dimo という架空の名前で評定尺度を 1 回試します。次に、6 つの架空の名前（Ranu、Tovi、Lefa、Mupe、Semu、Vepi）を、−3（とても感じが悪い）から +3（とても感じがよい）までの 7 つのボタンで評定します（制限時間は 1 つにつき 6 秒）。続いて、名前と単語の対提示を 48 回見ます。約 1 分ずつの前半と後半に分かれ、あいだに短い休憩があります（1 回 2.4 秒：注視点、名前、名前とその下に単語、何もない画面）。そのあと、同じ 6 つの名前をもう一度評定し、単語 12 語を同じ尺度で評定します（制限時間は 1 語につき 4 秒）。最後に、それぞれの名前と一緒に最も多く現れたのがどの種類の単語だったかを答えます（制限時間は 1 問につき 6 秒）。",
            "principle": "架空の名前を評価し、名前と単語が一緒に現れるのを見て、もう一度名前を評価します。",
            "projectorOutput": "主な指標は、参加者ごとの差のクラス平均値です。感じのよい単語と対提示された 2 つの名前の変化の平均値から、感じの悪い単語と対提示された 2 つの名前の変化の平均値を引きます（後 − 前、尺度の点数で −12 から +12 まで）。t 分布による 95% 信頼区間をつけ、1 人あたり同じ重みで計算します。対象は、この 4 つの名前をすべて前と後の両方で評定した参加者です。参加者ごとの差も、0 の線とともに 1 つずつ点で示します。主な図は、−3 から +3 までの固定軸に、前と後を結ぶ 3 本の線（感じのよい単語、感じの悪い単語、中立の単語と対提示された名前）を示します。すべて、6 つの名前の評定がそろった参加者から計算します（それぞれの線の下に n。2 つの対象範囲は 1 行で説明）。ダッシュボードの別の図は、4 つの名前がそろった、より人数の多い対象について 感じのよい単語と対提示された名前と、感じの悪い単語と対提示された名前を示し、n は別に数えます。カードには、それぞれの n とともに、名前の種類ごとの変化の平均値、単語の確認（感じのよい単語、感じの悪い単語、中立の単語のクラス平均値）、名前と単語の種類についての回答のうち実際の組み合わせと合っていたものを示します。1 人のときは単独の観測値と明記し、2〜9 人では少人数の注記を出します。平均値が 0 のときは専用の文が出ます。開始した実施、終了した実施、有効な実施の数と、結果に含まれない理由もすべて示します。ダッシュボードの「方法と件数」の欄には、2 つの分母、原因別の対提示の中断、段階ごとの時間切れ、名前と単語の種類についての回答（実際に対提示された単語の種類別）、時間の記録があります。結果の表示後は、単語ごとのクラスの平均値も示します。",
            "lectureHallFit": "所要時間の目安は 3〜5 分です（評定の制限時間をすべて使い切ると約 6 分）。話し合いの時間は別に必要です。学生には「名前と印象」という名前で表示されます。条件づけのこと、単語のグループ、参加者ごとの名前と単語の対応は、結果の表示後に初めて示されます。写真や絵を対提示した Levey & Martin（1975）をもとにした授業用の改変版で、独自の架空の名前と、標準化されていない日本語の単語を使います（教材のバージョン ec-word-ja-v1。感じのよい単語：喜び、友情、安心、幸せ。感じの悪い単語：争い、怒り、嫌悪、失望。中立の単語：本棚、封筒、電球、容器）。教材の言語が別のセッションでは、その言語の単語が表示されます。対提示は見える形で行われるので、組み合わせの規則に気づいたり、課題の目的を推測したりすることも、結果に影響することがあります。この課題は、閾下の影響を示すものでも、無意識の態度を測るものでもありません。どの 2 つの名前を感じのよい単語、感じの悪い単語、中立の単語と組み合わせるかは、サーバーがカウンターバランスします。仕様で定めた 90 通りの割り当てを、入れ子になった 2 つの要因として扱います。1 つは 3 組の名前と感情価の対応の順序で、6 人ずつのブロックで無作為化します。もう 1 つは 6 つの名前を 3 組に分ける分け方で、それぞれの順序のなかで 15 人ずつのブロックで無作為化します。そのため、開始した人が 90 人そろうごとに、どの割り当ても 1 回ずつ使われます。対提示のあいだは、ページを前面に表示したままにする必要があります。ページがバックグラウンドになったり、別のウィンドウが前面に出たり、ウィンドウ、ズーム、向きが変わったりすると、その実施は終わります（それまでの評定は残り、実施数には数えますが、分析には含めません）。対提示のあいだは、ブラウザが対応していれば画面は消えません。評定中に同じことが起きた場合は、その項目がもう一度表示されます。スマートフォンは縦向きで使えます。共用の端末（コンピューター教室のパソコンなど）では、同じブラウザプロファイルで 2 回目以降に行った実施は、再実施として数えます。単語のリストは独自のもので、標準化されていません。変化が小さいことも、まったくないこともあります。",
            "resultHint": "繰り返し一緒に提示されると、それまでほとんど知らなかった名前の評価が影響を受けることがあります。この課題では、名前と単語のペアをはっきり見える形で提示し、そのあとの一人ひとりの評価の変化を測ります。単語の意味、ペアについて意識的に知っていること、課題の目的についての推測も、結果に影響することがあります。変化が小さいことも、まったくないこともあります。",
            "teachingNote": "繰り返し一緒に提示されると、それまでほとんど知らなかった名前の評価が影響を受けることがあります。この課題では、名前と単語のペアをはっきり見える形で提示し、そのあとの一人ひとりの評価の変化を測ります。単語の意味、ペアについて意識的に知っていること、課題の目的についての推測も、結果に影響することがあります。変化が小さいことも、まったくないこともあります。",
            "discussionQuestions": [
                "全員が同じ 6 つの名前を前と後で評定するのはなぜでしょうか？　感じのよい単語と組み合わされる名前が、参加者によって違うのはなぜでしょうか？",
                "単語の評価が名前に移ること以外に、感じのよい単語と組み合わされた名前の評定が上がる理由として何が考えられるでしょうか？　たとえば、組み合わせに気づくことや、課題の目的を推測することなどです。",
                "単語の確認と、名前と単語の種類についての質問から、さらに何がわかるでしょうか？　この質問への回答が誤っていたり、なかったりしても、対提示が無意識に働いたとは言えないのはなぜでしょうか？"
            ]
        },
        "schema_scene_memory": {
            "studentAction": "教員向けの説明は「部屋を見て、そこにあった物の記憶をあとで確かめます」です。学生に表示されるのは「部屋をよく見てください。そのあと、短い課題がいくつか続きます。」という中立的な導入文だけです。はじめに大きさの確認があります。2 つの中立的な物（りんごと鍵）が絵と同じ縮尺で表示され、はっきり見えることを確認します。次に、2 枚のオフィスの絵のどちらかが 30 秒間表示されます。続いて、10 個の数字が偶数か奇数かを答えます（1 つにつき 3 秒）。最後に、16 個の物の名前に、それぞれ「見た」か「見ていない」で答えます（F / J キーまたは 2 つのボタン、制限時間は 1 つにつき 6 秒）。",
            "principle": "部屋を見て、そのあと短い課題をいくつか行います。",
            "projectorOutput": "主な指標は、参加者ごとの差のクラス平均値です。絵になかった物の虚再認率について、オフィスによくある物の値から珍しい物の値を引いた差を、パーセントポイントで、t 分布による 95% 信頼区間とともに示します（1 人あたり同じ重み。絵になかった物の 2 つのセルの両方に 3 件以上の回答がある参加者のみ）。0〜100% の固定軸の 2 本の棒は、この参加者たちの 2 つの虚再認率を示します（棒の下に n）。2 つ目の図は、投影モードでは主な図の下に現れ、4 つのセルすべて（物の種類ごとのヒットと虚再認）を示します。対象はどのセルにも 3 件以上の回答がある参加者で、n は別に数えます。主な図の横には、セルごとのクラスの合計（見た、見ていない、時間切れ、除外）があります。ダッシュボードでは、教材の版ごとの 4 つのセルを、折りたたみを開いて見ることができます。結果の表示後は、物ごとに、絵にあったときとなかったときの「見た」の割合も示します。開始した実施、終了した実施、有効な実施の数と、結果に含まれない理由のすべて、「方法と件数」の欄もあります。結果の表示後、投影モードのパネルで、2 枚の絵と版ごとの答えを見せることができます。",
            "lectureHallFit": "所要時間の目安は 3〜5 分です。話し合いの時間は別に必要です。スキーマと情景記憶を扱う前に行ってください。この実験パラダイムを知っている学生は、部屋の見方が違ってくるかもしれません。これは、この実演の限界の 1 つです。学生には「部屋と物」という名前で表示されます。オフィス、スキーマ、虚再認という言葉は、結果の表示後の解説で初めて出てきます。Brewer & Treyens（1981）を画面用に改変したもので、独自に作った 2 枚のオフィスの絵（平面的な絵、教材のバージョン scm-ja-own-v1、背景は同じ、物の位置は 8 か所に固定）と、仕様で定めた 16 個の物を使います。物の名前は、セッションの教材の言語で表示されます。教材の版（A または B）と「見た」の左右は、サーバーが別々に、2 人ずつのブロックで無作為に割り当てます。2 つの版を合わせると、どの物も一方の絵にはあり、もう一方の絵にはありません。絵の大きさは決まった段階（800 × 500 から 320 × 200 CSS px まで）のなかから、大きさの確認のあと、開始前に一度だけ選ばれます。とても小さいスマートフォンでは、横向きにする必要があるかもしれません。30 秒の表示中に、ページがバックグラウンドになったり、別のウィンドウが前面に出たり、ウィンドウ、ズーム、向きが変わったり、絵が画面からはみ出したりすると、その実施は終わります（実施数には数えますが、分析には含めません）。テストの項目の途中で起きた場合は、その項目だけが除外されます。共用の端末（コンピューター教室のパソコンなど）では、同じブラウザプロファイルで 2 回目以降に行った実施は、再実施として数えます。オフィスによくある物と珍しい物は、意味や目立ちやすさも異なります。1 つのオフィスの場面だけでは、スキーマだけの影響を取り出すことは十分にはできません。",
            "resultHint": "まず、絵になかった物を「見た」と答えた割合（虚再認）を比べてみてください。オフィスで見慣れた物は、表示された絵にはなかったのに、あったように思えることがあります。どの物が選ばれたか、どのくらい目立つ物だったかも、結果に影響することがあります。",
            "teachingNote": "まず、絵になかった物を「見た」と答えた割合（虚再認）を比べてみてください。オフィスで見慣れた物は、表示された絵にはなかったのに、あったように思えることがあります。どの物が選ばれたか、どのくらい目立つ物だったかも、結果に影響することがあります。",
            "discussionQuestions": [
                "絵になかった物が「見た」と判断された回数を単に数えるのではなく、絵になかった物のうち、オフィスによくある物と珍しい物を比べるのはなぜでしょうか？",
                "オフィスによくある物と珍しい物は、意味や目立ちやすさも異なります。このことは、オフィスのスキーマのほかに、虚再認にどう影響するでしょうか？",
                "どの物も一方の絵にはあり、もう一方の絵にはないのはなぜでしょうか？　全員が同じ絵を見ていたら、何が変わるでしょうか？"
            ]
        },
        "endowment_hypothetical": {
            "studentAction": "学生は、1 つの品物についての決まった説明を読みます。品物は新しい A5 判のノートで、絵はアプリが描いたものです。続いて、無作為に割り当てられた 2 つの役割のどちらかを想像します。売り手の役割では、ノートは贈り物としてもらったもので、それを買いたい人がいます（手放してもよいと思う最低の値段、WTA）。買い手の役割では、ノートは別の人のものです（自分のお金で支払ってもよいと思う最高の値段、WTP）。役割についての質問に 1 つ答えたあと（回答は 2 回まで）、0〜1,000 ユーロの値段を 1 つだけ答えるか、別の選択肢を選びます（1,000 ユーロより高い、金額を答えたくない。売り手の役割では「いくらもらっても手放さない」、買い手の役割では「買わない」もあり、「買わない」は 0 ユーロとして数えます）。最後に、想像上の場面であることがはっきりわかっていたかどうかを答えます。実際に買ったり、売ったり、受け取ったりすることはありません。",
            "principle": "想像した場面で、品物の値段を判断します。",
            "projectorOutput": "結果の表示後、差（WTA の中央値 − WTP の中央値）をユーロで示します。仮想の値であることを明記し、値の横に「1,000 ユーロまでの値段を答えた人どうしの比較」と添えます。信頼区間はつけません。回答された値段は、役割（売り手の役割は WTA、買い手の役割は WTP）ごとに 1 つずつ点で示し、中央値の棒と n をつけます。その横に、同じ扱いで、役割ごとの回答の種類を示します（割り当て、開始したが未終了、役割の質問に不正解、「買わない」の 0 ユーロを含む値段の回答、1,000 ユーロより高い、いくらもらっても手放さない、金額の回答なし、分析対象外。ダッシュボードではさらに、役割の質問に正解した人数、想像上の場面だとわかっていたかどうかの回答、教材の言語）。図の説明には、品物の名前と「仮想」の語を入れます。一方の役割に値段の回答がないときは、差の代わりに案内文が表示され、もう一方の役割の値段はそのまま見えます。一方の役割の値段が 1〜4 件のときは、少人数の注記が出ます。投影モードの「品物を表示」のボタンを押すと、ノートの絵と説明、2 つの役割の文が表示されます。ダッシュボードの「方法と件数」の欄では、言語ごとの実施数を示し、1 つのセッションに複数の言語が混ざっているときは注意を表示します。",
            "lectureHallFit": "所要時間の目安は 3〜5 分です。実際の売買はないことを、はっきり伝えてください。そのあと、買い手と売り手の判断を、回答を控えた人や金額を答えなかった人も含めて比べます。結果について話すときは、「仮想の役割の効果」と呼んでください。品物を実際に贈る実験は、別のモードです。学生には「品物とその値段」という名前で表示されます。ノートパソコンと縦向きのスマートフォンで使えます（1 回の実施は約 1〜2 分）。サーバーが、最初の開始時に売り手または買い手の役割を、2 人ずつのブロックで無作為に割り当てます（役割の人数の差は最大 1 人）。その端末での実施のあいだ、役割は変わりません。説明のページには、課題に複数のバージョンがありうることだけが書かれています。どちらの役割も、同じノートを判断します。説明は同じで、絵はアプリが描いたものです（写真、ブランド名、値段はありません）。役割についての質問（選択肢は固定で、売り手が先）は、一度だけやり直すことができ、そのときは自分の役割の文がもう一度表示されます。2 回目の回答も役割と合わないと、値段を答えずに実施が終わり、役割ごとに数えます。値段の欄には、0〜1,000 ユーロを小数点以下 2 桁まで入力できます（コンマでもピリオドでも可。スライダー、初期値、金額の例はありません）。別の選択肢は、1,000 ユーロより高い、金額を答えたくない、そして役割によって「いくらもらっても手放さない」（売り手）または「買わない」（買い手、0 ユーロとして数えます）です。クラスの値は、回答された WTA の中央値から、回答された WTP の中央値を引いた差（ユーロ）で、両方の役割に値段の回答があるときだけ示します。0 ユーロは有効な値です。中央値が等しければ差は 0 ユーロになりますが、一方の役割に回答がないときに 0 とすることはありません。1,000 ユーロより高い、「いくらもらっても手放さない」、金額を答えたくないという回答は、役割ごとに数え、数値に置き換えることはありません。1 人が答えるのは一方の役割だけなので、WTA/WTP の比も、参加者ごとの差もありません。想像上の場面だとわかっていたかどうかの回答は記述的なもので、これを理由とした除外はありません。結果を表示するとデータ収集は締め切られます。セッションの同じ回に同じ端末で行われた 2 回目以降の実施は、別に扱います（数えるのは最初の参加です）。教材は、セッションの教材の言語に従います（ドイツ語または英語。行ごとに記録し、表で件数を示します。各端末が自分の言語を使う設定では、言語の混ざったセッションもまとめて集計し、ダッシュボードに注意を表示します）。実際に品物を所有させ、拘束力をもちうる取引を用いた Kahneman, Knetsch & Thaler（1990）をもとにしています。このブラウザ版では役割を想像するだけなので、役割、取引での視点、駆け引きとしての値づけ、仮想の所有の説明が一緒に働きます。また、品物への好み（単純所有効果、mere ownership）を別に測ることはしません。実物を使うモード（「実物：手元に残すか、交換するか」、ノートとペンを実際に贈る）は、今後予定している別の課題で、この課題には含まれません。文章、絵、規則は、Classperiment が独自に作った授業用の改変版で、予備実験はまだ行っていません。",
            "resultHint": "この課題では、一人ひとりが同じノートについて 2 つの役割のどちらかを想像しました。持っているノートを売る役割と、ノートを買う役割です。研究では、同じ品物でも、買うときと、持ち主として手放すときとで、違う値段がつけられることがよくあります。今回はどちらの役割も想像しただけです。そのため、売り手の答えた値段のほうが高くても、それはまず、仮想の値づけの違いと考えられます。1 人の回答だけでは、効果はわかりません。無作為に分けられた群どうしを、値段を答えなかった回答も含めて比べて、初めて見えてきます。",
            "teachingNote": "研究では、同じ品物でも、買うときと、持ち主として手放すときとで、違う値段がつけられることがよくあります。今回は、これらの役割を想像しただけです。そのため、売り手の答えた値段のほうが高くても、それはまず、仮想の値づけの違いと考えられます。実際に所有していること、視点、駆け引きとしての値づけ、そもそも値段を答えようとする意思は、この方法では完全には切り分けられません。古典的な研究には、実際に品物を所有させ、現実の選択を求めたものもあります。",
            "discussionQuestions": [
                "このブラウザ版で売り手の答えた値段のほうが高くても、実際の所有の効果を示したことにならないのはなぜでしょうか？",
                "1,000 ユーロより高いという回答、「いくらもらっても手放さない」という回答、金額を答えたくないという回答によって、中央値の比較はどう変わりうるでしょうか？",
                "所有のほかに、売り手が買い手より高い値段を答える理由として何が考えられるでしょうか？",
                "ノートを実際に贈る実験を行うと、さらに何がわかるでしょうか？"
            ]
        },
        "cancellation_task": {
            "studentAction": "学生は、この課題のために作成した丸が 6 × 10 個並ぶフィールドを 2 つ探索します（288 × 480 CSS px、背景 #EEEEEE。1 フィールドにつき、上が開いた丸、下が開いた丸、閉じた丸が 20 個ずつ）。上が開いた丸をすべて見つけ、1 つずつタップまたはクリックします。押した丸には細い斜線の印がつき、そのまま残ります。同じ丸をもう一度押すと再選択として数え、印は消えません。はじめに 3 × 4 個の練習フィールド（最長 30 秒）があり、終わるとすべてのターゲットと自分がつけた印が表示されます。続いて、正解かどうかを表示しないフィールドが 2 つあります。どちらも「完了」を押すか 60 秒たつと終わり、間に 5 秒の休憩をすすめます。2 つの設定で刺激を変えられます。「フィールドの形」を 1 にすると、同じ 60 個の丸が 10 × 6 個の横長のフィールドで表示されます（480 × 288 CSS px、スマートフォンでは横向き）。「刺激セット」を 1 にすると、左または右が開いた丸に混じっている閉じた丸がターゲットになります（Oxford Cognitive Screen の Broken Hearts テストをもとにした、物体を基準とする変形版）。",
            "principle": "似た丸の中から、ターゲットの丸をすべて見つけて印をつけます。",
            "projectorOutput": "結果の表示後は、見つけたターゲットの割合について、参加者ごとの値のクラス平均値と 95% 信頼区間が表示されます（各フィールド 20 個のターゲットに対する %、2 つのフィールドに同じ重み）。対象は、2 つのフィールドが正常に終了した参加者です（「完了」または 60 秒の制限時間で終了し、技術的な中断がないもの。1 つも見つからなかった場合も有効）。左半分と右半分で見落としたターゲットの数（2 つのフィールドの平均値）は、参加者ごとの値の組とともに示します。カードには、左右差（左の見落とし − 右の見落とし）、誤ったマークの数、再選択の数をフィールドごとに示します。その横に、最初に探した側（左、右、判定できない）のクラス全体の合計がフィールドごとに並びます。ダッシュボードには、さらに次のものがあります。見つけたターゲットの割合の参加者ごとの点と「すべてのターゲットを発見」の線、対応のある差（左 − 右）、同じ参加者のフィールド 1 とフィールド 2 の割合、正常に終了したフィールドが 1 つだけの参加者（別の n）、「方法と件数」の欄です。この欄には、フィールドの終わり方、「完了」で終了したフィールドの所要時間の中央値、丸の外を押した回数、再選択、最初に探した側が 2 つのフィールドで同じだった人数、練習、入力方法、画面の配置、表示言語、フィールドの形と刺激セットごとの実施数を示します。閉じた丸がターゲットのときは、左が開いた丸と右が開いた丸への誤ったマークの数も示します。結果の表示後は、投影モードの「位置別マップと探索経路」ボタンと、ダッシュボードの同じ名前の折りたたみ欄（全体の表示のみ）から、全員分をまとめて集計した位置別マップを開けます。マップはセッションのフィールドの形で描かれます（6 × 10、「フィールドの形」が 1 のときは 10 × 6）。各位置には、そこに実際にあったターゲットのうち見つかったものの割合と n を示し、ターゲットがなかった位置は空欄です。正常に終了したフィールドのある参加者が 3 人以上になると、探索経路を A、B、… という匿名の記号で選べます（最大 60 件。ニックネーム、端末、時刻は示しません）。記号を選ぶまで、経路は表示されません。選ぶと、その参加者の 2 つのフィールドに番号つきの選択の経路が表示され、1 ステップずつ再生できます。1 人だけのときは信頼区間のない 1 つの観測値として示し、2〜9 人のときは少人数の注記がつきます。ターゲットを見落とした人がいないときは、この課題の天井効果について説明する文が表示されます。速さの順位は表示しません。",
            "lectureHallFit": "所要時間の目安は、説明を含めて 2〜4 分です（30〜45 秒で「完了」を押す学生が多く、フィールドは遅くとも 60 秒で終わります）。話し合いの時間は別に必要です。マウス、タッチパッド、ペン、またはタッチスクリーンが必要です。ノートパソコンと、縦向きのほとんどのスマートフォンで行えます。フィールド全体と「完了」が同時に見えている必要があります（ページのヘッダーの下に 288 × 530 CSS px）。縦向きのスマートフォンでは、ブラウザのウィンドウに約 660 CSS px の高さが必要ですが、最近の機種の多くは、ブラウザのバーを表示したままでもこの高さがあります。横に広く高さの低いウィンドウでは、「完了」はフィールドの横に表示されます。ウィンドウが小さすぎるときは「探索フィールド全体が見えている必要があります。ウィンドウを大きくするか、端末を回転してください。」と表示され、その横に「課題をスキップ」が出ます。画面の小さいスマートフォンや、拡大表示にしたノートパソコンの学生には、始める前にページを縮小するか、別の端末を使うように伝えてください。「フィールドの形」を 1 にすると、フィールドは横長になります（10 × 6、下の「完了」を含めて 480 × 338 CSS px）。ノートパソコンにはそのまま収まりますが、スマートフォンは横向きにする必要があります（縦向きのときは、端末を横向きにするように表示されます）。「刺激セット」を 1 にすると、ターゲットは閉じた丸になり、左が開いた丸と右が開いた丸の中から探します（1 フィールドにつき 20 個ずつ、左右の半分に 10 個ずつ）。結果のまとめでは、左が開いた丸と右が開いた丸への誤ったマークを別々に数えます。学生には「丸に印をつける」という名前で表示されます。刺激はランドルト環に似た独自の丸で、臨床用の検査用紙ではありません。半径 10 px、線の太さ 2 px、#EEEEEE の背景に黒で、ターゲットは上の中央に 60° の切れ目があります。ほかの丸は、同じ切れ目が下にあるか、閉じています。1 フィールドにつき各種類ちょうど 20 個で、ターゲットは各行の左右の半分に 1 個ずつ、半分の中の各列に 3 個または 4 個あります（4 個の列は 1 つ）。2 つのフィールドは学生ごとに独立に生成され（生成器 ct-gen-1）、同じになることはありません。各マスの中央にある 44 × 44 の反応領域を新しく押すと、そのマスに印がつき、そのまま残ります。印のあるマスを押すと再選択になります（同じマスの直後なら「直後」、別のマスのあとなら「あとから」）。すき間を押した場合は、丸の外を押した回数に数えます。ドラッグしても、2 つ目のマスに印はつきません。ターゲットの総数や見つけた数は表示されず、すべて見つけても自動では終わりません。ページが表示されなくなるか、ウィンドウ、ズーム、または端末の向きが変わると、そのフィールドは技術的な中断として終わり、代わりのフィールドはありません。別のウィンドウが前面に出た場合は、回数を記録するだけです。丸には単語が含まれないため、ドイツ語と英語の実施はまとめて集計します。選択の経路は「選択の経路」と呼び、眼球運動の経路とは呼びません。方法は Dalmaijer et al.（2015, CancellationTools）を参考にしています。臨床用の検査用紙、標準値、カットオフ値、CancellationTools の経路の指標は使っていません。この課題がランキングに公開されることはありません。",
            "resultHint": "抹消課題では、たくさんのターゲットをどのように探すかが目に見える形になります。自分の結果には、各フィールドで見つけたターゲットの数、見落としたターゲット、丸を選んだ順番（選択の経路）が示されます。多くのクラスでは、ほとんどすべてのターゲットが見つかります。経路はタップまたはクリックの記録で、眼球運動の記録ではありません。臨床的な意味もありません。",
            "teachingNote": "抹消課題では、たくさんのターゲットをどのように探すかが目に見える形になります。大切なのは、見落としがないことと、選んだ順番です。健康な参加者のクラスでは、ほとんどすべてのターゲットが見つかります。その場合、見落としの数にはほとんど差が出ませんが、探索経路は説明の材料になります。フィールドは独自に生成したもので、臨床検査ではありません。",
            "discussionQuestions": [
                "選択の経路から、どのような探索の方略が読み取れますか？",
                "この経路が眼球運動の記録ではないのは、なぜですか？",
                "健康な参加者のクラスでほとんどすべてのターゲットが見つかるのは、なぜですか？　そのとき、参加者の間の違いは何に現れますか？"
            ]
        },
        "emotional_stroop": {
            "studentAction": "明るいパネルに、4 つの文字の色（青、緑、オレンジ、紫）のどれかで単語が表示されます。学生は、F、G、H、J キーのどれかを押すか、対応するボタンをタップして、できるだけ速く正確に色を答えます。単語の意味は回答に関係ありません。色の一覧と見分けの確認のあと、「####」を使った練習が 12 試行あり、正解かどうかが表示されます（正答が 9 試行未満のときは 1 回だけ繰り返し）。続いて、正解かどうかを表示しない 24 語のブロックが 4 つあります。1 つのブロックでは 6 語のセットを 1 つ使い、どの単語も 4 つの色で 1 回ずつ現れます。最初の 3 つのブロックのあとには、それぞれ 10 秒の休憩が入ります。2 つのセットはネガティブな単語や脅威に関する単語、残りの 2 つのセットは家庭やオフィスにある物を表す中性語です。",
            "principle": "単語の文字の色をすばやく答えます。",
            "projectorOutput": "結果の表示後は、色の回答が単語の種類ごとに示されます。ネガティブ語と中性語について、参加者ごとの値（200〜1,800 ms の正答の反応時間の中央値をブロックごとに求め、2 つのブロックで平均した値）のクラス平均値と、t 分布による 95% 信頼区間、参加者ごとの薄い線が表示されます。対象は、4 つのブロックすべてが分析に使える参加者です。主な指標は、参加者ごとの差（ネガティブ語 − 中性語、ms）のクラス平均値と、t 分布による信頼区間です。その下に、最後まで完了したすべての実施について、2 種類の単語の誤答率が示されます（別の n）。信頼区間が 0 を含むときは、今回ははっきりした時間差が見られないという文が表示されます。ダッシュボードには、さらに、表示された順のブロックの中央値（参加者ごとの線つき）、割り当てられたブロック順序別の差（折りたたみ欄、それぞれの n つき）、カード、除外の理由を示した件数の行、「方法と件数」の欄があります。",
            "lectureHallFit": "所要時間の目安は 4〜6 分です（回答が遅く、練習を繰り返した場合は約 7 分）。導入の時間は別に必要です。ノートパソコンと、縦向きのスマートフォンで行えます。学生には「色のついた単語」という名前で表示されます。単語の種類と比較の内容は、結果を表示するまで伏せられます。使われる単語は、セッションの教材の言語で決まります。ドイツ語では課題の仕様で定めたドイツ語の 24 語（estroop-de-1）、英語では同じ構成の単語（estroop-en-1、母語話者による確認はまだ）を使います。「端末ごとの言語」を選ぶと、ドイツ語のページにはドイツ語の単語、ほかのすべてのページには英語の単語が表示されます。この場合は両方をまとめて集計し、「方法と件数」の欄に言語ごとの実施数を示します。1 つのセッションに両方が含まれるときは、注意が表示されます。サーバーが、4 種類のブロック順序（E1–N1–N2–E2、N1–E1–E2–N2、E2–N2–N1–E1、N2–E2–E1–N1）の 1 つを、4 人ずつのブロックで、順番を伏せて割り当てます。4 種類を合わせると、どの単語セットもすべての位置に 1 回ずつ現れます。1 試行は、注視点 400 ms、単語（最初の回答まで、または 1,800 ms）、ブランク画面 500 ms です（練習では、この間に「正解」「別の色です」「もう少し速く答えてください」のどれかが表示されます）。ブロックを分析に使うには、24 試行中 18 試行以上の正答と、技術的な問題のない 200〜1,800 ms の正答の反応時間が 12 以上必要です。参加者ごとの値を計算するには、4 つのブロックすべてが必要です。注視点から回答までの間に、ページが表示されなくなるか、別のウィンドウが前面に出ると、その試行は技術的な理由で除外されます。課題は一時停止し、次に予定された試行から続きます（中断された練習試行はもう一度表示されます）。「課題を終了」は、色の確認のあと、すべての画面に表示されます。途中で終了した実施と、色の確認でスキップした実施は、別に数えます。同じセッションで、本試行の最初の単語が表示されたあとに始め直した場合は、2 回目以降の実施として数え、図には含めません。始める前の注意書きには、危険と喪失が例として挙げられています。ドイツ語の 24 語のうち 10 語は、情動語の記憶（「単語リストを覚える」）にも使われています。接近・回避課題、感情プライミング、評価的条件づけ、DRM パラダイム、意味プライミング、情景記憶、文字サイズのメタ記憶課題にも、同じ単語がいくつかあります（授業のためのメモに一覧があります）。これらの課題を、この課題の直前に行わないでください。McKenna & Sharma（1995）をもとにした授業用の改変版です。単語は標準化されていません（BAWL-R の値は使っていません）。したがって、この課題で比べているのはここで使った単語の間の差であり、臨床検査ではありません。",
            "resultHint": "この課題では、文字の色を答えました。ここでは、回答には関係のなかった単語の意味に注目し、2 種類の単語を比べます。一方の種類で回答が遅いときは、追加の処理が行われた可能性があります。単語そのものの性質も影響します。",
            "teachingNote": "値が正のときは、今回、ネガティブ語への色の回答のほうが遅かったことを示します。この比較には、ブロックの順序、慣れ、どの単語を選んだかが影響します。単語は独自に選んだ授業用の教材で、標準化されていません。出現頻度、覚醒度、個人にとっての関わりの深さは統制されていません。したがって、比べているのはここで使った単語であり、脅威一般ではありません。臨床検査でも、個人の診断でもありません。始める前の注意書きには、1 つ目のネガティブ語セットから 2 語（危険、喪失）が挙げられています。ほかの課題にも、同じドイツ語の単語が使われています。情動語の記憶（「単語リストを覚える」）には、12 語のネガティブ語のうち 6 語（Gefahr、Angriff、Panik、Drohung、Verlust、Unfall）と、中性語 4 語（Fenster、Teppich、Schublade、Kalender）があります。接近・回避課題（「単語を動かす」）と感情プライミングには Unfall と Verlust、評価的条件づけには Ordner、DRM パラダイムには Fenster と Gardine、意味プライミングには Fenster、Teppich、Becher、Kalender、スキーマと情景記憶には Ordner、Kalender、Schlüssel、文字サイズのメタ記憶課題には Becher があります。直前にこれらの単語を見た学生は、ここで同じ単語にもう一度出会うことになり、差が変わることがあります。そのため、これらの課題をこの課題の直前に行わないでください。英語の教材では、この課題と同じ単語が含まれる可能性があるのは、情動語の記憶と接近・回避課題の英語の単語リストだけです。",
            "discussionQuestions": [
                "単語の意味は回答に関係がないのに、文字の色を答えるのが遅くなることがあるのは、なぜですか？",
                "情動的な内容のほかに、単語のどのような性質が、一方の種類の回答を遅くする可能性がありますか？　たとえば、長さ、出現頻度、授業で見たときの意外さはどうですか？",
                "単語の種類をブロックで分けて提示するのは、なぜですか？　ブロックの順序や練習の積み重ねによって、差はどのように変わる可能性がありますか？"
            ]
        },
        "emotional_attentional_blink": {
            "studentAction": "学生は灰色の枠の中央を見ます。そこに大文字の単語が 18 語、1 語あたり約 80 ms、名目上 100 ms に 1 語の速さで次々に現れます。16 語は黒で、2 語だけが明るい色（白）です。1 つ目の白い単語（家庭にある物の名前）は 5、6、7 番目のどれか、2 つ目の白い単語はその 3 つ後または 8 つ後に現れます。そのあと、1 つ目、2 つ目の順に、白かった単語をそれぞれ 4 つの選択肢から選びます（数字キー 1〜4 またはタップ。「わからない」は 5 キーまたは 5 つ目のボタン）。回答時間は質問ごとに最長 3 秒で、最初に選んだものが回答になります。はじめに中性語だけの練習が 8 試行あり、回答のあとに 2 つの単語と自分の選んだ単語が短く表示されます。続いて 48 試行を、短い休憩をはさんで 24 試行ずつ 2 ブロックで行います。",
            "principle": "次々に速く表示される単語の中から、目立つ 2 つの単語を見分けます。",
            "projectorOutput": "結果の表示後は、1 つ目の単語が正答のときの 2 つ目の単語の正答率（T2|T1）が示されます。2 つ目の単語がネガティブ語の場合と中性語の場合を、ラグ 3（名目 300 ms）とラグ 8（800 ms）について、2 本の線で重ねて表示します（ネガティブ語は実線と塗りつぶした丸、中性語は破線と白抜きの四角、凡例つき）。軸は 0〜100% に固定されています。どの点も、同じ分析対象の学生（4 つの条件のそれぞれで、1 つ目の単語が正答だった有効な試行が 8 試行以上）について求めた、参加者ごとの割合のクラス平均値です。95% 信頼区間（人数は見出しに表示）、25% の位置にラベルつきの灰色の破線（選択肢が 4 つのときのチャンスレベル）、学生ごとの薄い線（ダッシュボードと投影モードのみ、公開されません）も示します。主な指標は、事前に計画した短いラグでの比較、つまりラグ 3 でのネガティブ − 中性の差（ポイント）と、t 分布による信頼区間です。その横に、ラグ 8 での同じ比較を示します。主な図の下には、投影モードでは、方法の確認として同じ学生の 1 つ目の単語の正答率を示します。ダッシュボードでは、1 つ目の単語の正誤を条件としない 2 つ目の単語の正答率も示します（どちらも同じ描き方）。図の横には、集計に数えたすべての実施（分析に使えないものを含む）について、条件ごとのクラス全体の数を示します。1 つ目の単語が正答だった試行、2 つ目の単語への「わからない」、2 つ目の単語の無回答の数です。分析対象の学生が 1 人のときは 1 つの観測値として示し、10 人未満のときは少人数の注記がつきます。2 人以上のときは、情動語が全体として有利なだけでは注意の瞬きが変化したことにはならない、という注記がつきます。分析対象の学生がいないときは、その旨の文だけが表示されます。ダッシュボードには、さらに、クラスの 4 つの値、ラグ 8 の差、2 つの差の違い、「わからない」と無回答の割合、技術的な除外を示すカードと、「方法と件数」の欄があります（原因別と条件別の技術的な除外、計画したラグと測定されたラグ、フレームレート、単語リストごとの実施数）。",
            "lectureHallFit": "所要時間の目安は 4〜6 分です。話し合いの時間は別に必要です。ゆっくり選ぶと約 9 分までかかります（毎回 3 秒の回答時間をすべて使った場合）。ノートパソコンと、縦向きのスマートフォンで行えます（ウィンドウの幅は 336 px で足ります）。学生には、端末を置き、ほかのウィンドウを閉じ、省電力モードをオフにするように伝えてください。1 秒あたり 50 フレームに届かないと、ブロックは始まりません。結果は、「完了」の数が「開始」の数と同じになってから表示してください。結果を表示すると、データ収集は終わります。学生には「目立つ 2 つの単語」という名前で表示されます。始める前の注意書きには恐怖、対立、痛みが挙げられ、課題をスキップできます（開始画面、本試行の前、休憩のとき）。単語リストは、セッションの教材の言語で決まります。ドイツ語では課題の仕様で定めた教材「Emotion-T2 DE 1」（eab-de-1）、英語では同じ種類のリスト（eab-en-1、独自に作成した標準化されていない草案）を使います。「端末ごとの言語」を選ぶと、ドイツ語のページにはドイツ語のリスト、ほかのすべてのページには英語のリストが使われます。この場合は両方をまとめて集計し、「方法と件数」の欄にリストごとの実施数を示します。1 つのセッションに両方が含まれるときは、注意が表示されます。教材は独自に作成したもので、標準化されていません。2 つ目の単語はネガティブ語 12 語と中性語 12 語で、文字数の等しいペアになっています。1 つ目の単語は家庭にある物の名詞 12 語、妨害刺激は 24 語です。情動の強さ、出現頻度、具象性、親密度はそろえていません。ネガティブ語はほとんどが抽象語です。中性語は家庭にある具体的な物を表し、1 つ目の単語や妨害刺激と同じ種類です。したがって、ネガティブ語が有利な場合、それはほかと区別しやすいカテゴリーであることの有利さでもあります。学生 1 人につき、2 つ目の単語の種類 2 × ラグ 2 × 12 = 48 試行を、乱数シードを使う生成器（eab-gen-1）で作成します。2 つ目の単語は、それぞれ各ブロックに 1 回ずつ現れ、ブロック 2 ではもう一方のラグになります。1 つ目の単語は、それぞれ各条件に 1 回ずつ現れます。その位置（5、6、7 番目）は条件ごとに 4 回ずつ、正しい選択肢の位置（4 か所）は条件ごとに 3 回ずつです。2 つ目の単語の誤った選択肢 3 つは、同じ種類の別の単語で、意味の近い語は使いません（ANGST と FURCHT、FEAR と DREAD など）。SOA と単語の表示時間は、1 フレームの長さの整数倍です（60 Hz では 6 フレームと 5 フレームで、ラグ 3 = 300 ms、ラグ 8 = 800 ms。75 Hz では SOA が 106.7 ms で、ラグ 3 = 320 ms）。学生ごとの計画値は「方法と件数」の欄と CSV にあります。ページが表示されなくなった場合、単語の表示中にウィンドウ、ズーム、または端末の向きが変わった場合、フレームが不規則だった場合、その試行は技術的な理由で除外され、代わりの試行はありません。「目立つ 2 つの単語」と「2 つの単語と点」では、同じ 24 語の情動語と中性語を使います（どちらの言語でも）。同じ科目の授業で両方を行うと、2 つ目の課題では、学生がすでに知っている単語が表示されます。注意が制限された状況で嫌悪的な単語ターゲットが有利になる点は Anderson & Phelps（2001, Nature）、ドイツ語の単語系列と、T1 が正答のときの T2 を分析する方法は Bach et al.（2011, Neuropsychologia）に基づきます。ブラウザでの時間制御の限界については Bridges et al.（2020, PeerJ 8:e9414）を参照しています。フレームのデータが示すのは、ブラウザが予定した表示の時点であり、画面に実際に光が出た時点ではありません。画像を使う版と、中性のターゲットの前に情動的な妨害刺激を提示する実験（emotion-induced blindness）は別の実験で、この版には含まれません。",
            "resultHint": "2 つのターゲットが短い間隔で続けて現れると、2 つ目は正しく報告されにくくなることがよくあります。情動的に重要な単語は、このとき見分けやすいことがあります。ここでは、まず 1 つ目のターゲット（T1）が正答だった試行だけで、2 つ目のターゲット（T2）の結果を見ます。そのため、T1 の正答率も示しています。独自の単語リストと、選択肢から選ぶ回答方法も結果に影響します。画像を使う版や、情動的な妨害刺激を使う版は、別の実験になります。",
            "teachingNote": "2 つのターゲットが短い間隔で続けて現れると、2 つ目は正しく報告されにくくなることがよくあります。情動的に重要な単語は、このとき見分けやすいことがあります。ここでは、まず 1 つ目のターゲット（T1）が正答だった試行だけで、2 つ目のターゲット（T2）の結果を見ます。そのため、T1 の正答率も示しています。独自の単語リストと、選択肢から選ぶ回答方法も結果に影響します。画像を使う版や、情動的な妨害刺激を使う版は、別の実験になります。",
            "discussionQuestions": [
                "T1 が正答だった試行だけで T2 を分析すると、分母が変わるのはなぜですか？",
                "情動語の有利さがどちらのラグでも同じ大きさだった場合、それだけで注意の瞬きが変化したと言えますか？",
                "情動的な内容のほかに、独自の単語リストのどのような性質（長さ、出現頻度、具象性、親密度）が、2 つ目の単語の見分けやすさに影響する可能性がありますか？"
            ]
        },
        "valence_contingency": {
            "studentAction": "意味のない文字列（TAFEKU、BONIVA、LUMASE、RIPODA。英語の教材では BONIVA の代わりに BOGINU）が表示され、続いてその下に、快い単語または不快な単語が表示されます（ドイツ語の教材：Freude、Glück、Liebe / Ärger、Ekel、Hass。英語の教材：Joy、Love、Happiness / Anger、Disgust、Hate）。学生は、下の単語が快いものを表すか、不快なものを表すかを、できるだけ速く答えます（F / J キー、または画面の下にある 2 つのボタン、最長 1.8 秒）。どの文字列も、各ブロックの 12 試行のうち 9 試行で、同じ一方のカテゴリーの単語の前に現れます。XXXX を使った練習が 12 試行、48 試行のブロックが 3 つ（最初の 2 つのあとに休憩）、最後に、それぞれの文字列のあとに多く表示されたのはどちらの種類の単語だったかを尋ねる短い質問が 4 つあります。",
            "principle": "単語を 2 つのカテゴリーにすばやく分類します。",
            "projectorOutput": "結果の表示後は、主な指標として「まれな組み合わせで余分にかかった時間」（ms）が示されます。参加者ごとの値を同じ重みで平均したクラス平均値と、t 分布による 95% 信頼区間です。参加者ごとの値は、文字列ごとに、正答の反応時間の中央値について、まれな組み合わせから頻繁な組み合わせを引き（ブロック 2 と 3）、4 つの差を平均したものです。対象は、どの文字列でも、有効な反応時間が頻繁な組み合わせで 12 件以上、まれな組み合わせで 4 件以上ある参加者です。その横に、参加者ごとの値を点で、0 の位置を線で示します。図には、同じ参加者について「頻繁な組み合わせ」と「まれな組み合わせ」の値（参加者ごとの 4 つの中央値の平均値）を、参加者ごとの薄い線とともに示します。投影モードでは、その下に、別の軸で、頻繁な組み合わせとまれな組み合わせの誤答率を別の n とともに示し（どの文字列でも、時間内の回答が頻繁な組み合わせで 15 件以上、まれな組み合わせで 5 件以上）、その差をポイントで示します。1 人だけのときは 1 つの観測値として示し、2〜9 人のときは「人数が少ないため、反応時間の差は大きく変動することがあります」という注記がつきます。ダッシュボードには、折りたたみ欄の中にほかの図もあります（両方の指標が有効な参加者での 2 つの指標、無回答と 200 ms 未満の回答、ブロック 1 を学習の始まりとする 3 ブロックの推移）。さらに、カード、除外の理由を示した件数の行、「方法と件数」の欄があります。",
            "lectureHallFit": "所要時間の目安は 4〜6 分です。導入、休憩、話し合いの時間は別に必要です。制限時間をすべて使うと、これらを除いて約 8 分かかります（最長 2.85 秒の試行が 156 と、最長 6.2 秒の質問が 4 つ）。結果は、「完了」の数が「開始」の数と同じになってから表示してください。ノートパソコンと、縦向きのスマートフォンで行えます。学生には「単語をすばやく分類する」という名前で表示されます。文字列のカテゴリーと指標は、結果を表示するまで伏せられます。Schmidt & De Houwer（2012）と Gast, Richter & Ruszpel（2020）に基づきます。前者の 2019 年の訂正では、気づきの質問が、文字列が実際に予告していた感情価に合わせてコード化し直されました（この課題では、すべての回答をこの方法でコード化しています）。後者では、反応時間と誤答に現れる学習は再現されましたが、あとの評定の変化は再現されませんでした。この課題が扱うのは反応の学習であり、態度ではありません。この短縮版（本試行 144、独自の文字列 4 つ、標準化されていない独自の単語 6 語）は、授業用の改変版です。サーバーは、どの 2 つの文字列が快い単語を予告するか（6 通り、6 人ずつのブロックで無作為化）と、それぞれの中で「快」が左右のどちらにあるか（2 人ずつのブロックで無作為化）をバランスよく割り当てます。教材は、セッションの教材の言語で決まります。ドイツ語ではドイツ語の単語（valence-own-de-v1）、英語では英語の単語（valence-own-en-v1、母語話者による確認はまだ）を使います。「端末ごとの言語」を選ぶと、ドイツ語のページにはドイツ語の単語、ほかのすべてのページには英語の単語が表示されます。この場合、クラスの結果は両方をまとめて集計し、「方法と件数」の欄に言語ごとの実施数を示します。ブロック 1 は学習の始まりの部分として固定されています。主な指標はブロック 2 と 3 だけから計算し、クラスに合わせてずらすことはできません。試行の途中で、ページが表示されなくなるか、別のウィンドウが前面に出るか、ウィンドウの大きさまたはズームが変わると、その試行は技術的な理由で除外されます（代わりの試行はありません。課題は一時停止し、「再開」で続きます）。文字列の表示時間の測定値が 250 ms から 50 ms を超えてずれた試行も、一時停止なしで同じように除外されます。技術的な理由で除外された本試行が、合わせて 7 試行を超えると、その実施はクラスの比較に含まれません。「課題をスキップ」はいつでも選べます。同じセッションで同じ端末からあとで行った実施は、2 回目以降の実施として数えます。Freude、Ärger、Ekel は評価的条件づけ（「名前と印象」）にも、Freude、Glück、Liebe、Hass は接近・回避課題にも使われています。同じ授業で両方を行うと、学生は単語を事前に見ていることになります。この課題の比較は、「色をすばやく答える」（色を表す単語）とも、評価的条件づけ（対提示のあとの評定）とも異なります。頻繁な組み合わせへの回答が速くても、文字列がより快く感じられるようになったことや、気づかないうちに学習したことを示すものではありません。",
            "resultHint": "ある文字列のあとに特定の種類の単語が多く現れると、頻繁な組み合わせへの回答が速くなることがあります。この課題では、すばやく反応するときに、統計的な規則性がどのくらい使われるかを測っています。意識的な期待が関わっていることもあります。反応時間の差からは、文字列の印象がよくなったかどうかも、気づかないうちに学習したかどうかもわかりません。",
            "teachingNote": "ある文字列のあとに特定の種類の単語が多く現れると、頻繁な組み合わせへの回答が速くなることがあります。この課題では、すばやく反応するときに、統計的な規則性がどのくらい使われるかを測っています。意識的な期待が関わっていることもあります。反応時間の差からは、文字列の印象がよくなったかどうかも、気づかないうちに学習したかどうかもわかりません。",
            "discussionQuestions": [
                "同じ文字列のあとに現れるまれな単語と頻繁な単語を、文字列ごとに比べる（まれ − 頻繁）のは、なぜですか？　4 つの差を平均すると、快い単語と不快な単語の間の差が打ち消されるのは、なぜですか？",
                "ブロック 1 を主な指標に含めないのは、なぜですか？　この学習の始まりの範囲を、あとから 1 つのクラスだけのために変えてはいけないのは、なぜですか？",
                "誤答率からは、ほかに何がわかりますか？　まれな組み合わせに、遅いけれども正確に答えることや、速いけれども誤答が多くなることは考えられますか？",
                "頻繁な組み合わせへの回答が速くても、文字列がより快く感じられるようになったとは言えないのは、なぜですか？　4 つの質問に回答がないことや誤答があることが、意識をともなわない学習を示すとは言えないのは、なぜですか？"
            ]
        },
        "classical_expectancy": {
            "studentAction": "黒い丸と、頂点が上を向いた黒い三角形が、枠の中に 1 つずつ表示されます。学生は、次に星が現れる確率を予想し、0% から 100% までの 11 個のボタンから選びます（1 回の予想につき 3 秒。はじめから選ばれている値はなく、最初に選んだ値が回答になります）。続いて、その試行にあらかじめ決められた結果が、図形の横に 0.7 秒表示されます。金色の星と「星が現れました」、または「星は現れませんでした」です。はじめに、灰色の正方形を使った練習が 2 試行と、図形ごとに 1 回ずつの最初の予想（結果の表示なし）があります。そのあと、48 試行が休憩なしで約 4 分続きます。結果は、開始前に決められた順序に従い、予想には左右されません。",
            "principle": "経験から生まれる期待",
            "projectorOutput": "結果の表示後は、「星が現れる確率の予想」の図が示されます。8 試行ずつの 6 つの区間について、0〜100% の軸に 2 本の線を描きます。CS+（星が多く現れる図形）は実線と塗りつぶした丸、CS− は破線と白抜きの四角です。どの点も、同じ参加者（最後まで完了し、すべての区間で図形ごとに 3 回以上の有効な予想がある実施）の値を同じ重みで平均したもので、t 分布による 95% 信頼区間がつきます。参加者ごとの薄い線、背景の帯「獲得」（区間 1〜4）と「星の提示なし」（区間 5〜6）、n を示した凡例も表示されます。主な指標は、試行 17〜32 での参加者ごとの差 CS+ − CS− のクラス平均値（ポイント）と、t 分布による信頼区間です（最後まで完了し、この範囲で図形ごとに 6 回以上の有効な予想がある実施）。投影モードでは、曲線の下に「獲得段階の後半、試行 17〜32」が別の n とともに示されます。1 人だけのときは 1 つの観測値として示し、10 人未満のときは「人数が少ないため、推移は大きく変動することがあります」という注記がつきます。曲線の n は凡例にあります。横の欄には、有効な予想と回答のなかった予想の数が区間ごとに示されます。ボタンを押すと、図形の割り当てと星の頻度が表示されます。ダッシュボードには、さらに、結果をまだ見ていないときの最初の予想（別の n）、カード（試行 17〜32 から試行 41〜48 への低下、回答のなかった予想、最初に選ぶまでの時間）、CS+ が CS− より高い、等しい、低い参加者の人数（評価を加えない集計）、除外の理由を示した件数の行、「方法と件数」の欄があります。",
            "lectureHallFit": "所要時間の目安は 4〜6 分です。導入と話し合いの時間は別に必要です。ノートパソコンと、縦向きのスマートフォンで行えます。学生には「図形が予告する出来事」という名前で表示されます。星の頻度、CS+ と CS− という用語、クラスの図は、結果を表示するまで伏せられます。サーバーは、星が多く現れる図形（丸または三角形）を、2 人ずつのブロックで無作為に、端末ごとに割り当てます。割り当ては途中で変わりません。8 試行の区間ごとに、区間 1〜4 では CS+ が 4 回（うち 3 回は星あり）、CS− が 4 回（うち 1 回は星あり）現れます（16 試行中 12 試行 = 75% と、16 試行中 4 試行 = 25%）。区間 5〜6 では、どちらの図形も 4 回ずつ、星なしで現れます。区間内の順序はランダムで、同じ図形が続くのは、区間の境目も含めて 3 試行までです。順序全体は、開始前に 1 つの乱数シードから作成されます。予想によって、結果やそのタイミングが変わることはありません。1 試行は、注視点 300 ms、図形だけ 500 ms、図形と質問と 11 個のボタン 3 秒（最初に選んだ値が回答になり、印が残ります。予想の回答がなかったときは、無回答として記録し、0 とは扱いません）、図形の横に結果 700 ms、ブランク画面 300 ms で、ちょうど 4.8 秒です。試行 32 から試行 33 へは、休憩も予告も見た目の変化もなく続きます。進み具合として表示されるのは「試行 n / 48」だけです。48 試行の間に、ページが表示されなくなるか、別のウィンドウが前面に出るか、ウィンドウの大きさまたはズームが変わると、課題は中断として終わります（別に数え、どの図にも含めません）。学生には、約 4 分間、このページを前面に表示したままにするように伝えてください。ページを読み込み直して始め直した場合や、同じセッションで同じ端末からあとで行った場合は、2 回目以降の学習として数えます。予想が一定、低い、または逆向きであることを理由とした除外はありません。CSV には、割り当て、乱数シード、教材のバージョン、区間ごとの値、符号化されたテキストとしての全試行が含まれます（読み取り方は教員用ガイドで説明しています）。随伴性と適切な統制手続きについては Rescorla（1967）に基づきます。図形、星、48 試行という構成は授業用の改変で、標準値はありません。測定しているのは、目に見える星への期待として報告された値だけです。生理的な条件づけ（たとえば Sayão et al., 2021 のような心拍数の測定）、星の評価、制止の検証、星と図形が本当に随伴しない群は、別の発展課題です。",
            "resultHint": "2 つの図形では、星が現れる頻度が違っていました。予想の値から、この経験を通して期待がどのように変わっていくかがわかります。後半では、どちらの図形のあとにも星が現れなくなりました。期待がこの変化に反応しているかどうかを見てください。この課題で測ったのは意識的な予想です。身体の反応や反射は測っていません。",
            "teachingNote": "2 つの図形では、星が現れる頻度が違っていました。獲得段階では、CS+ のあとに 16 試行中 12 試行（75%）、CS− のあとに 16 試行中 4 試行（25%）で星が現れました。試行 33〜48 では、どちらの図形のあとにも星は現れませんでした。予想の値から、この経験を通して期待がどのように変わっていくか、星が現れなくなったときに期待が反応するかがわかります。測ったのは意識的な予想だけです。身体の反応や反射は測っていません。期待が下がっても、それだけで消去が起きたことの独立した証拠にはなりません。CS− は低い値から始まることが多いため、低下は小さいことがあり、逆に上がることもあります。図形と無関係に星が現れる群がないので、2 本の曲線だけからは、随伴性そのものが差を生んだかどうかはわかりません（Rescorla, 1967）。",
            "discussionQuestions": [
                "予告された出来事が回答とは無関係に起こる必要があるのは、なぜですか？",
                "図形から星を予測できない群を加えると、何を明らかにできますか？",
                "星が現れなくなったとき、CS− への期待の変化が CS+ への期待の変化より小さくなる可能性があるのは、なぜですか？"
            ]
        },
        "operant_fixed_schedules": {
            "studentAction": "学生は、丸と四角の記号がついた 2 つの「マシン」を試し、スペースキーか画面のボタンを押してゲームのポイントを集めます（どちらを使うかは、始める前に自分で選びます）。はじめに、ひし形の練習用マシンで 20 秒練習します。ここでは、押すたびに 1 ポイント入ります。続いて、ちょうど 75 秒のラウンドを 4 回行います。どのラウンドも 3 秒のカウントダウンのあとに始まり、最初の 3 回のあとには時間制限のない休憩があります。一方のマシンでは、8 回押すごとに 1 ポイント入ります。もう一方のマシンでは、ラウンドの開始または直前のポイントから 6 秒以上たったあと、最初に押したときに 1 ポイント入ります。ラウンドの間、画面にはマシン、「ラウンド n / 4」、そのラウンドのポイントが表示されます。規則と残り時間は表示されません。",
            "principle": "自分の行動がもたらす結果",
            "projectorOutput": "結果の表示後は、「規則ごとの押す頻度」が示されます。固定比率と固定間隔について、参加者ごとの押す頻度（その規則の 75 秒のラウンド 2 回での、1 分あたりの押した回数）のクラス平均値と、t 分布による 95% 信頼区間、参加者ごとの薄い線を表示します。対象は、4 回のラウンドを最後まで終えた参加者です。主な指標は、参加者ごとの差 FR − FI のクラス平均値と、t 分布による信頼区間です。その下に、ラウンドの 15 秒の区間ごとの押した回数を、規則別に示します（参加者ごとに、その規則のラウンド 2 回を平均した値）。横の欄には、4 つの割り当て（規則の順序 × 丸の規則）の人数が示されます。1 人だけのときは 1 つの観測値として示し、2〜9 人のときは少人数の注記がつきます。投影モードのボタンを押すと、2 つの規則と授業のためのメモが表示されます。ダッシュボードには、さらに、参加者ごとの差の点、各規則の 1 回目と 2 回目、カード（1 分あたりのポイント、押下 1 回あたりのポイント、ポイントが入ってから次に押すまでの時間）、除外の理由を示した件数の行、「方法と件数」の欄があります。",
            "lectureHallFit": "所要時間の目安は 6〜7 分です。休憩、導入、話し合いの時間は別に必要です。ノートパソコンと、縦向きのスマートフォンで行えます。学生には「行動とポイント」という名前で表示されます。規則、押す頻度、クラスの図は、結果を表示するまで伏せられます。サーバーは、端末ごとに、規則の順序（FR–FI–FI–FR または FI–FR–FR–FI）と、それとは独立に丸の規則（固定比率または固定間隔。四角はもう一方の規則）を割り当てます。どちらも 2 人ずつのブロックで無作為に割り当てるため、4 つの割り当ての人数はつり合います。記号と規則の組み合わせは途中で変わりません。FR 8 では、ラウンドごとに有効な押下を 0 から数え、8 回ごとに 1 ポイント入ります。FI 6 s では、ラウンドの開始または実際に直前のポイントが入った時点から 6,000 ms 以上たって最初に押したときに、1 ポイント入ります。それより早く押してもポイントは入らず、時間の計測もやり直しになりません。押さなければポイントは入らず、長く待っても、その分のポイントがまとめて入ることはありません。どのラウンドも、計測時間はちょうど 75 秒です（0 ≤ t < 75,000 ms、入力イベント自体のタイムスタンプによる）。3 秒のカウントダウンは計測時間に含まれず、休憩によって時間が延びることもありません。数えるのは、新しく押した場合だけです。スペースキーを押し続けた場合やその自動リピート、2 本目の指、タップのあとに発生するクリックは無視し、その回数を記録します。ページが表示されなくなるか、別のウィンドウが前面に出るか、端末が一時的に止まるか（タイマーが 1.5 秒動かない）、ウィンドウの大きさ、ズーム、または端末の向きが変わると、そのラウンドは技術的な中断として終わり、課題は次に進みます。中断されたラウンドを含む実施、途中で終了した実施、同じ端末からあとで行った実施は、別に数え、どの図にも含めません。パソコンのウィンドウは、通知や別のモニターのクリックなどで、前面から外れやすくなっています。学生には、このページを前面に表示したままにするように伝えてください。押す頻度は入力方法（スペースキーかタップか）によって変わるため、この課題はランキングの対象になりません。2 つの入力方法が混ざっているときは、ダッシュボードに注意が表示されます。Stoddard, Sidman & Brady（1988）は、人間の参加者で固定比率スケジュールと固定間隔スケジュールを調べ、参加者自身が考えた規則と教示の影響を報告しました。ゲームのポイントを使うこの短縮版は、授業用の改変版で、標準値はありません。ポイントはプログラムされた結果であり、強化子であると確かめられたものではありません。固定間隔に典型的なスキャロップが、規則ごとに 150 秒の間に現れるとは限りません。",
            "resultHint": "固定比率では、8 回押すごとにポイントが入りました。固定間隔では、6 秒以上たったあと、最初に押したときにポイントが入りました。待ち時間の間に何度押しても、その時点は早まりませんでした。自分の行動と、実際に得たポイントを比べてください。自分で考えた規則や、ポイントにどのくらい価値を感じるかも、反応のパターンに影響することがあります。",
            "teachingNote": "固定比率では、8 回押すごとにポイントが入りました。固定間隔では、6 秒以上たったあと、最初に押したときにポイントが入り、待ち時間の間に何度押しても、その時点は早まりませんでした。行動と、実際に得たポイントを比べてください。固定比率では、押すたびに次のポイントが近づきます。固定間隔では、ほとんどの押下はポイントになりません。ゲームのポイントはプログラムされた結果です。それが行動を強化するかどうかは、実験で確かめるべき問いです。人間は自分で規則を考えること、ポイントの価値が低いこと、キーボードとタッチの違いが、反応のパターンを大きく左右することもあります（Stoddard, Sidman & Brady, 1988）。固定間隔のスキャロップが現れないことや、差が小さいことは、失敗ではなく、話し合いの対象になる結果です。",
            "discussionQuestions": [
                "一方の規則では多く押すほど早くポイントが入り、もう一方の規則ではそうならなかったのは、なぜですか？",
                "ラウンドの間に、自分ではどのような規則を考えましたか？　それは実際の規則と合っていましたか？",
                "同じ規則でも、1 回目と 2 回目で押す頻度が違う可能性があるのは、なぜですか？",
                "ポイントが本当の強化子として働くためには、何を変える必要がありますか？"
            ]
        },
        "approach_avoidance_zoom": {
            "studentAction": "学生には、白い領域にある見えない正方形の枠（スマートフォンでは 260 × 260 px、ウィンドウに余裕があれば最大 480 × 480 px）の中に、ポジティブな単語とネガティブな単語が 1 つずつ表示されます。枠の下には、2 つのボタンが上下に並んでいます。上のボタン、または O キーか E キーを押すと、単語は遠ざかります（400 ms かけて、一定の速さで元の 4 分の 1 の大きさに縮む）。下のボタン、または M キーか C キーを押すと、単語は近づきます（枠の幅いっぱいになるまで、一定の速さで大きくなる）。どちらに動かすかは、そのときのルールで決まります。一方のセクションではポジティブな単語を近づけてネガティブな単語を遠ざけ、もう一方のセクションではその逆にします。単語は回答するまで表示されたままなので、どの回答のあとにも、それに応じた動きが見えます。ボタンの意味は変わらず、変わるのはルールだけです。各セクションは 64 語で、その前に 8 語の練習があり、練習では正解か不正解かが表示されます。セクションの間には任意の休憩があり、続いて新しいルールが示されます。ルールを確認してから、その練習に進みます。",
            "principle": "ルールに従って、画面の単語を動かします。",
            "projectorOutput": "主な指標は、ルールによる差（不一致ルール − 一致ルール、I − C、ms）を参加者ごとに求め、そのクラス平均値を t 分布による信頼区間とともに示したものです。C はポジティブを近づけてネガティブを遠ざけるルール、I はポジティブを遠ざけてネガティブを近づけるルールです。対象は、比較が成り立つ学生（本試行 128 回をすべて終え、2 回の練習に合格し、4 つの条件のそれぞれに分析に使える回答が 16 件以上ある学生）で、1 人あたりの重みは同じです。図には、まったく同じ学生について、4 つの条件（ポジティブな単語：近づける、遠ざける。ネガティブな単語：近づける、遠ざける）ごとに、参加者ごとの中央値の平均値を示し、それぞれの点の下に n を記します。ほかの図では、C と I を参加者ごとの薄い線で結んで示し（ダッシュボードと投影モードのみ。公開されることはありません）、条件ごとに最初の回答の正答率も示します。投影モードではこの正答率が主な図の下にあるので、速さと引き換えに誤答が増えていないかがわかります。折りたたみ欄を開くと、確認用に、開始順ごとの差と n が表示されます。図の横には、条件ごとのクラスの合計（分析に使える反応時間、逆の動き、2,000 ms 超、200 ms 未満、技術的な除外）が並びます。分析対象の学生が 1〜4 人のときは少人数の注記がつきます。1 人もいないときは、データがないことを示す文だけが表示され、効果がゼロという表示にはなりません。ダッシュボードには、参加者ごとの差を示す点とゼロの線、件数とその理由、「方法と件数」の欄（ルールごとの練習での中止数、原因別の技術的な問題による除外、開始順ごとの分析対象の人数、開始順についての確認用の値、入力方法、教材の言語ごとの実施数、実測された時間）があります。",
            "lectureHallFit": "所要時間の目安は 4〜6 分です。練習をやり直したり休憩をとったりすると、長くなります。各セクションの前に、新しいルールを学生に読んでもらってください。ボタンの意味は変わりませんが、単語のルールは変わります。結果について話すときは、キーを押すと単語が拡大・縮小するこの課題が、引く・押すという身体の動きを画面上で独自に置き換えたものにすぎないことを、はっきり伝えてください。結果を表示するとデータ収集が終了します。最後まで終わっていない実施からは 4 つの条件を比較できないため、「完了」の数が「開始」の数と同じになってから結果を表示してください。1 回の実施の中では、キーボードかタッチのどちらか一方を使い続けるようにします（直前と違う入力方法による回答は数えません）。キーボードのあるノートパソコンと、縦向きのスマートフォンで実施できます。横向きで高さの低いウィンドウでは実施できません。学生には「単語を動かす」という名前で表示されます。この課題は、Chen & Bargh（1999）のレバー課題をもとにした改変版です。ここでは、キーを押すかタップすると、決まった拡大・縮小が起こります。腕の動きは測定していません。開始順（ルール A と B のどちらが先か）は、サーバーがバランスをとって割り当てます。2 つのボタンの意味は全員に共通です。上のボタン、O キー、E キーは単語を遠ざけ、下のボタン、M キー、C キーは単語を近づけます。分析に使うのは 200〜2,000 ms の反応時間です。それより遅い回答でも単語は動きますが、別に数えます。単語は Classperiment が独自に作ったリストで、標準化されていません。この課題の仕様で定めたドイツ語のリスト（aaz-de-own-v1）と、同じ種類の英語のリスト（aaz-en-own-v1、母語話者による確認を受ける前の案）があります。すべての端末でどちらのリストを使うかは、セッションの教材の言語で決まります。「端末ごとの言語」を選ぶと、ドイツ語で表示している端末にはドイツ語のリスト、それ以外の端末には英語のリストが使われます。両者はまとめて集計され、「方法と件数」の欄に言語ごとの行がつきます。多くの単語は「単語の分類」（感情プライミング）にも出てきます。一部の単語は「単語の仕分け」（IAT）、「名前と印象」、「色のついた単語」、「目立つ 2 つの単語」、「単語をすばやく分類する」、「単語リストを覚える」、「2 つの単語と点」にも出てきます。同じ科目の授業でこれらの課題をいくつか行うと、学生はすでに見た単語に出会うことになります。ドイツ語のリストの練習用の単語にも、「単語を覚える」と「単語か、単語でないか？」（Sonne）、「単語の再認」（Musik）に出てくるものがあります。拡大・縮小は回答そのものなので、画面の動きを減らす設定にしていても再生されます。出典は Chen & Bargh（1999, Personality and Social Psychology Bulletin, https://doi.org/10.1177/0146167299025002007）と Rinck & Becker（2007）です。Kahveci et al.（2024, Behavior Research Methods, https://doi.org/10.3758/s13428-023-02109-1）は、分析方法の選び方によって接近・回避課題（AAT）の結果が変わることを扱っています。この課題で分析のルールを固定しているのはそのためですが、キーやタッチによるこの方式の妥当性を示すものではありません。",
            "resultHint": "接近・回避課題では、評価と行動がどのように関わり合うかを調べます。画面上で行うこの課題では、キーを押すかタッチすると、単語が拡大・縮小しました。差が正の値のときは、ポジティブな単語を近づけてネガティブな単語を遠ざけるほうが、2 つの動きを合わせてみると、逆のルールより速かったことを示します。結果は、単語の意味、単語と動きの割り当て、練習、順序、端末に左右されることがあります。拡大・縮小による回答は、腕の動きを直接測定したものではなく、その人の日常の行動を予測するものでもありません。",
            "teachingNote": "接近・回避課題では、評価と行動がどのように関わり合うかを調べます。画面上で行うこの課題では、キーを押すかタッチすると、単語が拡大・縮小しました。差が正の値のときは、ポジティブな単語を近づけてネガティブな単語を遠ざけるほうが、2 つの動きを合わせてみると、逆のルールより速かったことを示します。結果は、単語の意味、単語と動きの割り当て、練習、順序、端末に左右されることがあります。拡大・縮小による回答は、腕の動きを直接測定したものではなく、その人の日常の行動を予測するものでもありません。",
            "discussionQuestions": [
                "ポジティブな単語を近づけてネガティブな単語を遠ざけるときと、その逆の割り当てのときとで、反応時間に違いはありますか？",
                "キーを押すと単語が拡大・縮小するという方法は、なぜ、引く・押すという身体の動きを画面上で置き換えたものにすぎないのでしょうか？　そのことは、結果にどのような違いをもたらす可能性がありますか？",
                "2 つのルールの順序、練習、入力方法は、差にどのように影響する可能性がありますか？",
                "単語の意味によって回答が決まっていたのに、この課題から、無意識の評価や、その人の接近・回避の傾向について何も言えないのはなぜですか？"
            ]
        },
        "emotional_word_memory": {
            "studentAction": "教員向けの課題カードには「さまざまな単語を覚え、あとでどの種類の単語を思い出せるかを調べます。」と書かれています。学生に表示されるのは、中立的な説明「これから単語が 1 つずつ表示されます。できるだけ覚えてください。別の短い課題をしたあと、まだ覚えている単語をすべて入力してください。順番は自由です。」と、内容についての注意書きだけです。はじめに、2 語と 10 秒間の入力による練習があります。次に、1 秒間の注視点に続いて、36 語が 1 つずつ表示されます（各 1.2 秒、間のブランク 0.3 秒）。内訳は、ネガティブな単語（脅威に関するもの）12 語、中性の道具の単語 12 語、互いに関連のない中性の単語 12 語で、3 語ごとの組に各種類が 1 語ずつ入ります。続いて、10 個の数字が 3 秒ずつ表示され、偶数か奇数かを答えます（F キー / J キー、または 2 つのボタン）。最後に、90 秒間で、覚えている単語を 1 つずつ入力します（コンマ、セミコロン、改行が単語の区切りになります。入力した単語は取り消せます。「入力を終了」を押して確認すると、時間より早く終われます）。",
            "principle": "単語を 1 つずつ覚え、あとで入力します。",
            "projectorOutput": "主な指標は、再生率の差（ネガティブな単語 − 道具の単語）を参加者ごとに求めたときのクラス平均値で、パーセントポイントの値を t 分布による 95% 信頼区間とともに示します（1 人あたり同じ重み。最後まで終わった実施のみ）。3 本の棒は、単語の種類ごとの再生率（「思い出した単語の割合（%）」）を、0〜100% に固定した軸の上に示します。どの棒も同じ参加者についての値で、棒の下に n、参加者ごとに薄い線が 1 本つきます。主な指標の横には、2 つの記述的な比較（ネガティブ − 混合、道具 − 混合）が、同じ n と信頼区間とともに示され、それぞれに「記述的な比較」と書かれています。投影モードでは、主な比較の横に縦に並びます。図の下の行には、リストにない単語、重複した入力、途中で入力を終了した回数が示されます。結果の表示後には解説の文が現れ、投影モードのボタン「単語グループを表示」を押すと、3 種類の単語が 12 語ずつ表示されます（セッションの教材の言語ごと）。ダッシュボードには、結果の表示後に、各単語をクラスの何 % が再生したか、結果に含まれない実施の件数と理由、「方法と件数」の欄（教材の言語ごとの実施数と、言語が混在したセッションでの注意、途中での入力終了、リストにない単語、重複した入力、偶数・奇数の課題、中断、実測された提示時間）が表示されます。",
            "lectureHallFit": "所要時間の目安は 3〜5 分です。話し合いの時間は別に必要です。結果を表示するとデータ収集が終了するので、「完了」の数が「開始」の数と同じになってから表示してください。学生には「単語リストを覚える」という名前で表示されます。単語の種類の名前は、結果の表示後の解説で初めて現れます。単語の種類にふれた課題カードの文は、この一覧にしか出てきません。この課題は、Talmi & Moscovitch（2004）をもとにした、直後に再生する短縮版です。もとの研究では、情動語、同じカテゴリーに属する中性語、互いに関連のない中性語を、40〜55 分後に比較しました。ここでは 30 秒間の数字の課題のあとに再生するので、記憶の固定化については何も言えません。セッションの教材の言語をドイツ語にすると、すべての端末で、この課題の仕様で定めた独自の単語セット（ewm-de-own-v1：12 + 12 + 12 語と、練習用の Schachtel と Wiese）が使われます。英語にすると、同じ種類の英語の単語セット（ewm-en-own-v1、母語話者による確認を受ける前の案）が使われます。どちらも、出現頻度、覚醒度、意味的関連性について標準化されていないため、差が見られても、情動性だけによるものとは言えません。また、道具の単語は、共通のテーマに気づくと簡単に推測できます。サーバーは、3 つの単語セットに共通する開始位置のずれ（0〜11、巡回式）を、12 人ずつのバランスをとったブロックで割り当てます。3 語ごとの組の中での順序は実施ごとに無作為に決まり（タブに保存されます）、3 種類の単語はリスト全体に散らばります。採点は、表記をそろえたうえでの完全一致です（大文字と小文字の違い、前後の空白、句読点は無視し、ä/ae、ö/oe、ü/ue、ß/ss は同じものとして扱います。打ち間違いや意味の近い単語は正答としません）。そのため、長い単語のつづりを間違えると正答になりません。単語リストか数字の課題の間にページがバックグラウンドになった実施は、クラスの図から除外されます（その学生も再生を続け、自分の結果を見られます）。再生中にバックグラウンドになった場合は、記録されるだけです。再生の成績を理由とした除外はありません。内容についての注意書きは危険にふれています。「Gefahr」 / 「Danger」（危険）はネガティブな単語の 1 つです。単語の重なりにも注意してください。ほかの記憶課題にも出てくる単語があります（「単語を覚える」：Zange、Mantel、Kerze。「単語の学習と予測」：Hammer、Wolke、Fahrrad、Wiese。「単語の再認」：Fenster、Geige。「部屋と物」：Geige、Kalender）。「単語の分類」、「単語か、単語でないか？」、「色のついた単語」、「目立つ 2 つの単語」、「2 つの単語と点」、「単語を動かす」のような単語を使う課題にも、同じ単語が出てきます。この課題の仕様では、同じ授業の別の記憶課題でリストの単語を学習していないことが条件です。この課題を最初に行うか、別の日に行ってください。",
            "resultHint": "情動性と、内容の関連性は、同時に影響することがあります。そのため、2 種類の中性の単語の比較も確認してください。この短縮版で調べているのは、直後の再生です。",
            "teachingNote": "情動性と、内容の関連性は、同時に影響することがあります。そのため、2 種類の中性の単語の比較も確認してください。この短縮版で調べているのは、直後の再生です。",
            "discussionQuestions": [
                "ネガティブな単語を、混合の単語だけでなく道具の単語とも比べるのはなぜですか？　2 種類の中性の単語の比較からは、何がわかりますか？",
                "この単語リストの性質のうち、情動性のほかに（たとえば出現頻度、長さ、推測しやすさなど）、単語の種類による差を説明できるものは何ですか？",
                "30 秒後ではなく、もとの研究のように 40〜55 分後に再生したとしたら、何が変わる可能性がありますか？"
            ]
        },
        "emotional_dot_probe": {
            "studentAction": "学生は、明るい領域の中央にある小さな十字を見ます。左右に、文字数の同じ単語が 2 つ、500 ms 表示されます（1 つはネガティブな情動語、もう 1 つは中性語。セッションの教材の言語に応じて、ドイツ語または英語の単語セットから選ばれます）。単語が消えるのと同じフレームで、どちらかの単語があった位置に 8 px の点が現れます。点が左にあるときは F キーを押すか左の回答ボタンをタップし、右にあるときは J キーを押すか右の回答ボタンをタップして、できるだけ速く正確に答えます（制限時間 1.5 秒。最初に押した回答が記録されます）。はじめに、中性語のペアを使った練習が 8 試行あり、正解か不正解かが表示されます。続く本番は 96 試行で、48 試行ずつの 2 ブロックに分かれ、間に自分で終えられる短い休憩があります。本番では、正解か不正解かは表示されません。課題は、開始画面でスキップすることも、休憩中や一時停止の画面で終了することもできます。",
            "principle": "2 つの単語のあとに現れる点が左右どちらにあるかを、すばやく答えます。",
            "projectorOutput": "図には、2 つの平均値が示されます（単位は ms）。点が情動語の位置に現れたとき（一致）と、中性語の位置に現れたとき（不一致）の、参加者ごとの反応時間のクラス平均値です。参加者ごとの値は、左右それぞれの中央値の平均値です。対象は、どの組み合わせにも分析に使える正答が 16 件以上ある参加者だけで、t 分布による 95% 信頼区間と、参加者ごとの薄い線がつきます（ダッシュボードと投影モードのみ。公開されることはありません）。主な指標は、参加者ごとの差 D（不一致 − 一致）のクラス平均値と、その t 分布による信頼区間です。対応のある検定の欄も、同じ比較を示します。1 人だけのときは、1 回の実施で得られた 1 つの値であることが示され、10 人未満では少人数の注記がつきます。分析対象の参加者がいないときは、データがないことを示す文が表示されます。図の横（ダッシュボードでは下）には、一致試行と不一致試行について、回答の種類別のクラスの合計（正答、左右が逆、無回答、早すぎる回答、技術的な除外）が並びます。結果の表示後、投影モードでは、両方のブロックの値がある参加者について、ブロック 1 の D とブロック 2 の D の関係も示されます（2 つの軸の範囲は同じで、どちらにもゼロの線があります。10 人以上なら散布図、それより少なければ値のペアの暫定的な表になります。符号が同じだった人数と変わった人数も示されます。相関係数や信頼性の数値は示しません）。ダッシュボードには、正答率、誤答と時間切れの割合、早すぎた試行と技術的な理由で除外された試行、ブロックごとの値のカード、測定方法を確かめるための図（2 つのブロックのもとの反応時間を比べたもの）、「方法と件数」の欄（件数、フレームレート、実測された単語の提示時間、教材の言語ごとの実施数）があります。",
            "lectureHallFit": "所要時間の目安は 4〜5 分です（時間切れが多いと、約 6 分までかかります）。話し合いの時間は別に必要です。ノートパソコンと、縦向きのスマートフォンで実施できます（ウィンドウの幅は 336 px あれば足ります）。学生には「2 つの単語と点」という名前で表示されます。開始前の注意書きで、恐怖、対立、痛みに関する単語が含まれることと、課題をスキップできることを伝えます。休憩中や、どの一時停止の画面でも、課題を終了できます。この課題は方法を実演するためのもので、効果を実演するためのものではありません。MacLeod, Mathews & Tata（1986）に始まるドットプローブ課題をもとにした授業用の改変版で、単語のペアを使い、すべての試行で点の位置を答えます。Xu et al.（2025）が、この課題の 36 種類のバージョンと 9,600 人の参加者について調べたところ、通常の差得点に十分な信頼性は認められませんでした（刺激の種類が違うため、この単語セットについての決まった値ではありません）。Kappenman et al.（2014）も、この測定法を批判的に検討しています。どの値も、不安、脅威への敏感さ、無意識の選好、注意のスタイルとは呼びません。臨床的な質問もありません。教材は、ドイツ語の単語セット dot-probe-de-1（この課題の仕様で定めた 12 ペア）と、英語の単語セット dot-probe-en-1 で、セッションの教材の言語によって決まります（「端末ごとの言語」の場合は、開始時のページの表示言語）。どちらも標準化されていない独自の単語リストで、各ペアの文字数は同じです。両方の言語が使われたセッションでは、1 つのクラスの結果にまとめられ、「方法と件数」の欄に言語ごとの行と注意がつきます。「目立つ 2 つの単語」と「2 つの単語と点」では、同じ 24 語の情動語と中性語を使います（どちらの言語でも同じです）。同じ科目の授業で両方の課題を行うと、あとの課題では、学生がすでに知っている単語が表示されます。ドイツ語の単語には、ほかの単語課題にも出てくるものがあります。ANGST、UNFALL、VERLUST などのネガティブな単語は「色のついた単語」、「単語を動かす」、「単語リストを覚える」、「単語の分類」に、一部は「単語の仕分け」と「名前と印象」にも出てきます。一部の中性語（たとえば ORDNER、BECHER、GABEL）も、ほかの単語課題や記憶課題に出てきます。注視点は 400 ms、単語のペアは 500 ms、点は回答するまで（最長 1.5 秒）表示されます。各段階の長さは、直前に測定したフレーム間隔の中央値をもとに、フレーム単位に丸めます。十字の表示から回答までの間に、ページがバックグラウンドになったとき、ウィンドウの大きさ、ズーム、端末の向きが変わったとき、またはフレームが乱れたときは、その試行は技術的な理由で除外されます。代わりの試行が追加されることはありません。フレームのデータが示すのは、ブラウザが予定した描画の時刻であり、画面が実際に光った時刻ではありません。結果を表示するとデータ収集が終了します。「完了」の数が「開始」の数と同じになってから表示してください。",
            "resultHint": "ドットプローブ課題では、単語のペアのあとの反応時間から、空間的注意の向きを推定しようとします。2 つの反応時間の差は小さいことが多く、大きく変動することがあります。このようなバイアス得点の信頼性には、多くの研究が疑問を投げかけています。ここでは、この測定の問題について話し合うために課題を使っています。得られた値は、その人の不安の強さを表すものではありません。",
            "teachingNote": "ドットプローブ課題では、単語のペアのあとの反応時間から、空間的注意の向きを推定しようとします。2 つの反応時間の差は小さいことが多く、大きく変動することがあります。このようなバイアス得点の信頼性には、多くの研究が疑問を投げかけています。ここでは、この測定の問題について話し合うために課題を使っています。得られた値は、その人の不安の強さを表すものではありません。「目立つ 2 つの単語」と「2 つの単語と点」では、同じ 24 語の情動語と中性語を使います（どちらの言語でも同じです）。同じ科目の授業で両方の課題を行うと、あとの課題では、学生がすでに知っている単語が表示されます。ドイツ語の単語には、ほかの単語課題にも出てくるものがあります。ANGST、UNFALL、VERLUST などのネガティブな単語は「色のついた単語」、「単語を動かす」、「単語リストを覚える」、「単語の分類」に、一部は「単語の仕分け」と「名前と印象」にも出てきます。一部の中性語（たとえば ORDNER、BECHER、GABEL）も、ほかの単語課題や記憶課題に出てきます。",
            "discussionQuestions": [
                "2 つのブロックの値は、どのくらい似ていますか？　もとになる 2 つの反応時間がどちらも少し変動すると、小さな差はどうなりますか？",
                "2 つのブロックのもとの反応時間が、2 つの差の値よりもずっとよく一致するのはなぜですか？",
                "クラスの平均値が 0 と違っていても、1 人の D の値からは、不安や注意のスタイルについて何も言えません。なぜですか？"
            ]
        },
        "emotional_face_search": {
            "studentAction": "学生には、まず探す顔の図が示されます。次に、320 × 320 px の明るいフィールドに、4 つまたは 8 つの線画の顔が、見えない円周に沿って並びます。探す顔がその中にあるかどうかを、できるだけ速く正確に答えます（F キーと J キー、または 2 つの回答ボタンで「あり」 / 「なし」。どちらのキーが「あり」になるかは、クラス全体でカウンターバランスをとっています）。はじめに、答えが表示される練習が 8 試行あります。そのあとの本番は 64 試行で、16 試行ずつの 4 ブロックに分かれています（探す顔はブロックごとに 1 つ）。最後に、探した 2 つの顔の印象を任意で評価します（1「とても非友好的」から 5「とても友好的」まで）。",
            "principle": "決められた顔を、ほかの顔の中から見つけます。",
            "projectorOutput": "図の上には、探索時間の差（友好的な顔 − 怒り顔）が、顔 4 つのときと 8 つのときについて、ms で対等に並べて示されます。どちらも、参加者ごとの差のクラス平均値と、その t 分布による 95% 信頼区間です（値が正のときは、今回、怒って見える顔のほうが速く見つかったことを示します）。図が示すのは、ターゲットありの試行だけです。顔 4 つと 8 つのときの、参加者ごとの反応時間の中央値のクラス平均値を、友好的に見えるターゲットと怒って見えるターゲットについて 1 本ずつの線で示し（丸と四角、凡例に n）、参加者ごとの薄い線を添えます（ダッシュボードと投影モードのみ。公開されることはありません）。その横には、集計に数えたすべての実施について、ターゲットの見落とし、誤警報、時間切れのクラスの合計が、探す顔と顔の数ごとに並びます。2 つの差と図は、同じ学生のデータから計算しています（ターゲットありの 4 つの条件のそれぞれに、分析に使える正答が 5 件以上ある学生）。分析対象の学生が 1 人だけのときは、1 人だけの観測値であることが示され、10 人未満では少人数の注記がつきます。さらに 2 つの注記で、符号の意味と、2 種類の項目数だけでは並列処理も直列処理も証明できないことを説明します。ダッシュボードには、8 つの条件すべての正答率（ありは実線、なしは破線）とそれぞれの n、顔ごとの印象評定の分布とそれぞれの回答数、折りたたみ欄にあるターゲットなしの中央値とその n、「方法と件数」の欄があります。結果の表示後、「3 つの顔」の欄に、3 つの顔の図が仮の呼び名とともに拡大して表示されます。",
            "lectureHallFit": "所要時間の目安は 3〜5 分です（回答が遅いと、約 6 分までかかります）。話し合いの時間は別に必要です。ノートパソコンと、縦向きのスマートフォンで実施できます（ウィンドウの幅は 336 px あれば足ります。横向きで高さの低いウィンドウでは、回答ボタンがフィールドの横に並びます）。端末を机などに置くよう、学生に伝えてください。学生には「その顔はある？」という名前で表示されます。自分の結果が出るまで、感情を表す言葉は一度も現れません。各ブロックの前の画面には、「このブロックでは、この顔を探してください。」という文とともに顔が示されます。3 つの顔の図は、アプリが独自に描きます（写真、絵文字、画像データベースは使いません）。描き方はこの課題の仕様で定めたとおりで、座標は図の中心を原点とする CSS px です。輪郭は半径 20 の円で、線の太さは 2 px、色は画面のテーマに関係なく #EEEEEE の地に黒です。目は塗りつぶした半径 1.8 の円で、位置は (−7, −4) と (7, −4) です。鼻は (0, 0) から (0, 4) までの線です。「友好的に見える顔」の口は、(−9, 6) から (0, 16) を制御点として (9, 6) に至る 2 次曲線で、眉は (−11, −8) から (−3, −12) までと、(3, −12) から (11, −8) までの線です。「怒って見える顔」の口は、これを上下反転した同じ長さの曲線で、(−9, 12) から (0, 2) を制御点として (9, 12) に至り、眉は (−11, −12) から (−3, −8) までと、(3, −8) から (11, −12) までの線です。中性の顔は、口が (−9, 9) から (9, 9) までの直線で、眉は y = −10 の位置にある長さ √80 の水平な線です。開いた線はすべて同じ太さで、端は丸めていません（素材 efs-faces-1）。320 × 320 の固定されたフィールドで、顔は半径 95 の見えない円周の上に並びます（位置は 8 か所、整数の px に丸めます）。顔が 8 つのときはすべての位置を使い、4 つのときは偶数番目または奇数番目の位置を同じ回数ずつ使います。探す顔と顔の数の組み合わせごとに、ターゲットは各位置に 1 回ずつ現れます。妨害刺激はいつも中性の顔です。ブロックの順序（友好的–怒り–怒り–友好的、またはその逆）と、「あり」の割り当て（F キー・左、または J キー・右）は、サーバーがバランスをとって割り当てます。位置と順序は、乱数シードを使う生成器（efs-gen-1）で決まります。1 試行の流れは、注視点が 500 ms、完成したフィールドが回答まで、または最長 3,000 ms（反応時間は、完成したフィールドを表示したフレームから測ります）、ブランク画面が 300 ms です。試行中にページがバックグラウンドになったとき、ウィンドウの大きさ、ズーム、端末の向きが変わったとき、またはフィールドが完全に描画されなかったとき（提示開始前の DOM の確認と、最初のフレームで判定します）は、その試行は技術的な理由で除外され、やり直しはありません。150 ms 未満の回答は、早すぎる回答として別に数えます。ウィンドウのフォーカスが外れたことは、記録されるだけです。出典は、線画の顔の探索が Öhman, Lundqvist & Esteves（2001, Journal of Personality and Social Psychology 80, 381–396, https://pubmed.ncbi.nlm.nih.gov/11300573/）、もとの実験パラダイムが Hansen & Hansen（1988, https://pubmed.ncbi.nlm.nih.gov/3397866/）、目立つ物理的特徴については Calvo & Nummenmaa（2008, Journal of Experimental Psychology: General）です。顔の図は Classperiment が独自に作った授業用の素材で、標準化されていません。口の曲がり方と眉の向きが違うため、探索が速くても、情動的な注意だけを取り出して測ったことにはなりません。どちらの顔が速く見つかるかも、この図の描き方に左右されます。写真を使う場合は別に権利処理が必要で、この課題には含まれていません。ブラウザのフレームのデータが示すのは、予定された描画の時刻であり、画面が実際に光った時刻ではありません。",
            "resultHint": "目立つ形の顔は、ほかの顔より速く見つかることがあります。今回の線画では、口の曲がり方と眉の向きが違います。そのため、ある顔が速く見つかったとしても、感情だけが原因とは言えません。本物の写真でも、歯や明るさのような特徴が探索に影響することがあります。どちらの顔が速く見つかるかは、この版の素材で観察された結果です。",
            "teachingNote": "目立つ形の顔は、ほかの顔より速く見つかることがあります。今回の線画では、口の曲がり方と眉の向きが違います。そのため、ある顔が速く見つかったとしても、感情だけが原因とは言えません。本物の写真でも、歯や明るさのような特徴が探索に影響することがあります。どちらの顔が速く見つかるかは、この版の素材で観察された結果です。",
            "discussionQuestions": [
                "線の形による説明と、感情表現による説明とを区別するには、何が必要ですか？",
                "自分の印象では、それぞれの顔の図はどのように見えますか？",
                "ターゲットありの試行となしの試行を分けて見るのはなぜですか？　顔が 4 つから 8 つに増えたときの反応時間の増加から、何がわかり、何がわからないでしょうか？"
            ]
        },
        "four_deck_learning": {
            "studentAction": "学生は、1〜4 の番号がついた見た目の同じ 4 つの山札から 1 つを選ぶことを、100 回繰り返します（F キー、G キー、H キー、J キー、またはタップ）。最初の持ち点は、仮のポイントで 2,000 ポイントです。カードを引くたびにポイントがもらえますが、同時にポイントを失うこともあります。選ぶたびに、まずもらえたポイントが表示され、次に、もらえたポイント、追加の損失（0 の場合も）、差し引き、新しい持ち点がまとめて表示されます。はじめに、練習用の別の山札から 2 回カードを引きます。4 つの山札には、それぞれ異なるポイントの設定があります。2 つは 1 回にもらえるポイントが多いものの長期的には損になり、残りの 2 つは 1 回にもらえるポイントが少ないものの長期的には得になります。",
            "principle": "利得と損失から学びます。",
            "projectorOutput": "結果の表示後、20 回の選択を 1 ブロックとして、山札の種類 C と D の選択率がブロックごとに示されます。0〜100% の軸に 5 つの点が並び、それぞれが、同じ参加者についての選択率の平均値と、その t 分布による 95% 信頼区間です。50% の線と、参加者ごとの薄い折れ線もつきます。対象は、最後まで終わった最初の実施です。主な指標は、学習による変化（ブロック 5 − ブロック 1）の平均値で、パーセントポイントの値を t 分布による信頼区間とともに示します。その下には、100 回の選択に占める山札の種類 A–D それぞれの割合と、均等に選んだ場合を示す 25% の線、ブロックと種類ごとのクラスの合計があります。ブロック 5 の値がブロック 1 より高い人、同じ人、低い人の数も、良し悪しの評価をつけずに示されます。1 人だけのときは 1 人だけの観測値として示され、2〜9 人のときは少人数の注記がつきます。投影モードのボタンを押すと、4 つのポイントの設定が表示されます。ダッシュボードには、ネットスコア、最終の持ち点、追加の損失、切り替えのカード、件数とその理由の行、「方法と件数」の欄があります。",
            "lectureHallFit": "所要時間の目安は 8〜12 分です。導入と話し合いの時間は別に必要です。じっくり考える学生や休憩をとる学生は、もっと長くかかります。ノートパソコンと、縦向きのスマートフォンで実施できます。結果を表示するとデータ収集が終了するので、「完了」の数が「開始」の数と同じになってから表示してください。学生には「4 つの山札」という名前で表示されます。山札の種類、期待値、損失の頻度は、結果を表示するまで伏せられます。そのため、ポイントの設定は課題が終わってから説明してください。結果の表示前には、ダッシュボードをスクリーンに映さないでください（山札の種類が書かれています）。山札の種類 A–D を 4 つの位置に並べる 24 通りの順序は、サーバーが 24 人ずつのブロックで無作為に各端末へ割り当てます。各種類の山札で損失が出る位置は、その山札を 10 回引くごとの周期の中でバランスをとり、参加ごとに一度だけ無作為に決めます。山札を引いた回数は、その山札を選んだときだけ増えます。同じタブで再読み込みすると、課題の続きから始まります。同じセッションで、同じ端末から新しく始めた場合は、再実施として数えます（別に集計し、どの図にも含みません）。「課題を終了」で途中終了した実施は、それまでに記録された選択とともに数えますが、どの図にも含みません。この課題は、アイオワ・ギャンブリング課題（Bechara et al., 1994）をもとに、10 回を 1 周期とする簡単な構造にした、ポイントを使う独自の授業用の改変版です。市販の IGT2（マニュアル、標準値、臨床的な採点）は提供していません。この課題から診断に関わることは何も言えません。",
            "resultHint": "頻繁な小さな損失と、まれな大きな損失とでは、好まれる山札が違ってくることがあります。そのため、4 つの山札すべてと、学習の経過を見てください。個々の獲得ポイントや最終の合計は、偶然によって良くも悪くもなります。",
            "teachingNote": "頻繁な小さな損失と、まれな大きな損失とでは、好まれる山札が違ってくることがあります。そのため、4 つの山札すべてと、学習の経過を見てください。個々の獲得ポイントや最終の合計は、偶然によって良くも悪くもなります。山札 A と B は、1 回にもらえるポイントが多いものの、10 回引くごとに 250 ポイントの損になります。C と D は、もらえるポイントが少ないものの、250 ポイントの得になります。B は大きな損失がまれなので、長い間魅力的に見えることが多く、C は小さな損失が頻繁なので、有利な山札なのに避けられることがあります。C と D の選択率が上がるというのは、授業で扱う仮説としてもっともなものですが、必ずそうなるわけではありません。1 ブロックは 20 回の選択なので、参加者ごとの曲線は大きく変動します。クラスの曲線が平らだったり下がったりしても、それも 1 つの結果です。この課題は、アイオワ・ギャンブリング課題（Bechara et al., 1994。結果の構造は Worthy, Pang & Byrne, 2013 による）をもとに、10 回を 1 周期とする簡単な設定にした、ポイントを使う独自の授業用の改変版です。意思決定の能力を測るものではなく、臨床や診断に関わる判断の根拠にはなりません。",
            "discussionQuestions": [
                "このクラスでは、C と D の選択率は、ブロック 1 からブロック 5 にかけて上がっていますか？　上がっていないとしたら、何が原因と考えられますか？",
                "まれに大きな損失が出る山札は、長期的にはポイントを失うのに、なぜ魅力的に見え続けることがあるのでしょうか？",
                "C と D は長期的には同じだけ得になりますが、頻繁な小さな損失と、まれに 1 回だけ出る中くらいの損失とでは、感じ方がどのように違う可能性がありますか？",
                "最終の持ち点だけでは、学習を測るよい指標にならないのはなぜですか？"
            ]
        },
        "discrimination_generalization": {
            "studentAction": "学生は、まず輪郭だけの正方形で手順を 2 回練習します（1 回は星が現れ、もう 1 回は現れません）。学習段階では、明るい枠の中に、輪郭だけの黒い丸が 2 種類の大きさ（40 または 130 CSS px）のどちらかで 32 回表示されます（8 回ずつの 4 区間）。学生は、星が現れる可能性がどのくらいあるかを、0〜100% の 11 個のボタンで答えます。回答の時間はちょうど 3 秒です。続いて、丸が見えたまま、結果が 700 ms 表示されます。一方の大きさのあとにはいつも星と「星が現れました」が、もう一方のあとにはいつも「星は現れませんでした」が表示されます。これはあらかじめ決められていて、回答には左右されません。短い説明のあとのテストでは、7 種類の大きさ（40〜130 px、15 px 刻み、各 4 回）について 28 回、その丸ならどのくらい星が現れそうかを答えます。回答は最初の選択で終わり、制限時間は 4 秒です。星が現れるかどうかも、正解か不正解かも表示されません。",
            "principle": "出来事から、ある図形のあとに何を期待すればよいかを学びます。",
            "projectorOutput": "結果の表示後、学習基準に達し、テストの曲線がそろった参加者について、般化勾配が示されます。学習基準は、学習段階の最後の 8 試行で、2 種類の丸のそれぞれに 3 回以上回答し、回答の平均値が、星が現れた丸では 70% 以上、もう一方の丸では 30% 以下であることです。テストの曲線には、どの大きさでも 4 回中 3 回以上の回答が必要です。図では、距離 0（その参加者で星が現れた丸）から 6（学習段階のもう一方の丸）までの 7 点について、期待の平均値を、0〜100% の軸の上に t 分布による 95% 信頼区間とともに示します。学習段階で使った両端の大きさは白い四角で示し、凡例にも載せます。参加者ごとに薄い線が 1 本つきます。実際の大きさの向きは 2 通りあるので、文で説明します（0 → 6 は、小さい丸で星が現れた人では 40 → 130 px、大きい丸で星が現れた人では 130 → 40 px。それぞれに n を示します）。主な指標は、期待の広がりを表す参加者ごとの差、つまり、新しい大きさのうち近いもの（距離 1、2）から遠いもの（距離 4、5）を引いた差の平均値で、ポイントの値を t 分布による信頼区間とともに示します。その下には、基準に達しなかった参加者と、達したかどうかを判定できない参加者の曲線が、別に n とともに示されます。横には、表「学習の達成状況」（達成、未達成、判定不能を、終わった学習段階、そろったテストの曲線、途中で終了したテストの別に示したもの）と、学習段階を終えた実施のうち基準に達した割合があります。1 人だけのときは 1 人だけの観測値として示され、2〜9 人のときは少人数の注記がつきます。ダッシュボードには、カード、件数とその理由の行、「方法と件数」の欄があります。折りたたみ欄を開くと、基準に達した参加者の曲線を、星が現れた丸が小さいほうの人と大きいほうの人に分けて、実際の大きさを横軸にして示した図と、8 試行の区間ごとの学習の経過が表示されます。",
            "lectureHallFit": "所要時間の目安は 4〜6 分です（時間の決まった試行は長くても約 5 分）。導入と話し合いの時間は別に必要です。ノートパソコンと、縦向きのスマートフォンで実施できます。学生には「似た図形、似た期待」という名前で表示されます。弁別と般化、CS+ と CS− という用語と、実際の随伴性は、テストが終わるまで現れません。セッションでは、結果の表示後に現れます。学習段階の 2 種類の丸（40 または 130 px）のうち、どちらのあとに星が現れるかは、サーバーが 2 人ずつのブロックで無作為に各端末へ割り当てます。同じ直径の丸の意味は、最後まで変わりません。順序は、開始前に 1 つの乱数シードから決まります。学習段階は 8 試行ずつの 4 区間で、どの区間にも各大きさの試行が 4 回あります（同じ大きさが続くのは、区間をまたいでも 3 回まで）。テストは 7 試行ずつの 4 区間で、7 種類の大きさの順序は区間ごとに変わります（区間の境目で同じ大きさは続かず、4 試行続けて大きさが順に大きくなる並びや、順に小さくなる並びもありません）。学習段階の 1 試行はちょうど 4.8 秒です（注視点 300 ms、丸だけ 500 ms、回答 3,000 ms、結果 700 ms、ブランク 300 ms）。最初の選択が記録され、選んだ印がついたままになります。そのあとに押した回数は数えるだけです。回答がなくても、あらかじめ決められた結果は変わりません。テストの 1 問は、注視点 300 ms、丸だけ 500 ms、最初の選択まで、または最長 4 秒の回答、ブランク 300 ms です。結果は表示されず、「星は現れませんでした」も表示されません。回答がないときは欠測として扱い、0% とはしません。学習段階かテストの試行中に、ページがバックグラウンドになったとき、別のウィンドウが前面に出たとき、またはウィンドウの大きさ、ズーム、ピンチズーム、端末の向き、刺激の枠が変わったときは、課題は中断として終了します（学習段階で中断した実施は、どの図にも含まれません。テストで中断した実施は、学習基準に達した割合には含まれますが、曲線には含まれません）。学習段階とテストの間にズームが変わった場合は、テストの開始時に検出されます。再読み込みして始め直した場合や、同じセッションで同じ端末から 2 回目以降に行った場合は、再実施として数えます。回答の時間が 3 秒に固定されているため、キーボードだけでの操作は難しくなります。CSS px の実際の大きさはスマートフォンのほうが小さいので、スマートフォンとノートパソコンで結果が違うことがあります。この課題は、Lissek et al.（2008）が大きさを段階的に変えた方法をもとにしています。もとの研究で測定されたのは、恐怖によって増強された驚愕反射でした。星、期待の評定、7 種類の丸は、授業用に独自に作った無害な改変版で、標準値はありません。恐怖の般化や不安については何も言えません。馴化と鋭敏化（Rankin et al., 2009）は、この版では測定していません。",
            "resultHint": "学習段階では、2 種類の大きさの丸に、あとに星が現れるかどうかの違いがありました。テストでは、その間の大きさが加わりました。曲線は、期待が似た刺激にどのように広がったかを示します。類似性、意識的に立てたルール、テストでの質問のしかたが関わっている可能性があります。テストでは、新しい大きさについて、星が現れる確率は決められていませんでした。今回、馴化と鋭敏化は測定していません。",
            "teachingNote": "学習段階では、2 種類の大きさの丸に、あとに星が現れるかどうかの違いがありました（16 回中 16 回と、16 回中 0 回）。テストでは、その間の 5 種類の大きさが加わりました。曲線は、期待が似た刺激にどのように広がったかを示します。星が現れた丸からの距離とともに下がる曲線は般化を示し、学習段階で使った 2 つの大きさの間のはっきりした差は弁別を示します。類似性、意識的に立てたルール（「大きいほど現れやすい」）、テストでの質問のしかたは、どれも関わっている可能性があります。そのため、階段状の曲線や直線になっても、それも 1 つの結果です。学習段階で使った大きさの隣に頂点が来ることもありますが、誤りではありません。テストでは、新しい大きさについて、星が現れる確率は決められていなかったので、正しい答えはありません。主な比較には新しい大きさだけを使います（距離 1、2 − 距離 4、5）。学習段階で使った刺激が結果を左右しないようにするためです。今回、馴化と鋭敏化は測定していません。",
            "discussionQuestions": [
                "新しい 5 種類の大きさの丸に、正しい答えも間違った答えもないのはなぜですか？",
                "類似性にもとづく期待からは、どのような曲線になると考えられますか？　「大きいほど星が現れやすい」のような意識的なルールからは、どうですか？",
                "主な比較に、距離 1、2 と距離 4、5 の新しい大きさだけを使い、学習段階で使った両端の大きさと真ん中の大きさを除くのはなぜですか？"
            ]
        },
        "retrieval_induced_forgetting": {
            "studentAction": "学生は、まず天気に関する 2 つの単語と 2 つの練習の質問で手順を試します。次に、カテゴリーと例のペアを 24 組覚えます（1 組 3 秒）。続く 1 回目の質問では、そのうち 6 語を、カテゴリーと最初の 2 文字を手がかりに 3 回ずつ入力します（1 問 7 秒まで）。数字 10 個について偶数か奇数かを答えたあと、最後の質問では、カテゴリーと最初の 1 文字を手がかりに 24 語すべてを入力します（1 問 8 秒まで）。",
            "principle": "カテゴリーと例のペアを覚え、その一部について質問に答えます。あとで、カテゴリーと最初の文字を手がかりに例の単語を入力します。",
            "projectorOutput": "上部：参加者ごとの差「比較用の単語（Nrp−）− 練習したカテゴリーの練習しなかった単語（Rp−）」のクラス平均値（パーセントポイント）と、t 分布による 95% 信頼区間。その横に、練習による伸び（Rp+ − Nrp+）。図：0〜100% に固定した軸の上に 4 つの点（Rp−、Nrp−、Rp+、Nrp+）を、信頼区間と n とともに示します。背景の濃淡でテストのパート 1 とパート 2 を分け、比較用の単語は白抜きの四角で表します。横の欄：参加者ごとの差を点で示し、差が正、0、負だった人数を文で伝えます。ダッシュボードのみ：理由つきの件数の行、1 回目の質問での各ラウンドの再生成績、結果の表示後の単語一覧、バージョンを記した「方法と件数」の欄。結果の表示後は、「単語教材を表示」でカテゴリーと単語を見ることができます。",
            "lectureHallFit": "所要時間の目安は、説明を含めて 6〜8 分です（すべての質問で制限時間を使い切ると、最長で約 9 分半）。話し合いの時間は別に必要です。結果を表示するとデータ収集が終了するため、「完了」の数が「開始」の数と同じになってから表示してください。ノートパソコンでもスマートフォンでも、縦向きでも横向きでも実施できます。スマートフォンでは、画面のキーボードで単語を入力します。このパラダイムを授業で扱う前に実施し、メモを取らないように学生に伝えてください。学生には「カテゴリーと例」という名前で表示されます。専門用語が現れるのは解説だけです。忘却の効果については、クラスの平均値はたいてい正になりますが、信頼区間は 0 を含むと考えておいてください。練習による伸びは、通常ははっきり現れます。どの 3 つのカテゴリーを練習するか、各カテゴリーのどの 2 語を練習するかは、サーバーが 4 人ずつのブロックでバランスを取って割り当てます。各バージョンの人数がどのくらいそろっているかは、「方法と件数」の欄でわかります。単語リストは独自に作成したものです。各カテゴリーの代表的な例のうち、最も頻度の高いものを避けて選び、カテゴリー規準表と照合しました（英語：Van Overschelde et al., 2004、ドイツ語：Schröder et al., 2012）。照合のあと、10 語を入れ替えました。ドイツ語の 3 つのカテゴリー（木、体の部位、魚）は、利用できる規準表に含まれていないため、まだ照合していません。教材の言語に応じて、ドイツ語は rif-de-2、英語は rif-en-2 を使います。ペアの学習中または 1 回目の質問の途中でページがバックグラウンドになると、その実施はクラスの比較から除外されます。最後の質問の途中であれば、除外されるのはその 1 問だけです。Anderson, Bjork & Bjork（1994）に基づいていますが、元の研究ではリストがずっと長く、テストまでに何分もの間隔がありました。この課題では 24 組、30 秒です。効果の大きさについては Murayama et al.（2014）を参照してください。再学習の統制条件がないため、思い出すこと自体が効果を生むことは、この課題では示せません。したがって、練習による伸びも厳密な意味でのテスト効果ではありません。テスト効果を示すには、再学習との比較と、より長い間隔が必要です（Roediger & Karpicke, 2006）。",
            "resultHint": "あるカテゴリーの単語の一部を思い出すと、その単語の記憶は強くなります。一方で、同じカテゴリーの練習しなかった単語は、思い出しにくくなることがあります。その場合、まったく練習しなかったカテゴリーの同じような単語と比べて、あとで思い出せる割合が低くなります。今回の結果にこの効果が現れるかどうかは、1 人あたりわずか数語の回答で決まるため、1 つのクラスでは現れないこともあります。この結果から、日常生活での記憶力についてわかることはありません。",
            "teachingNote": "この課題は、思い出すことの 2 つの面を示します。練習した単語はよく思い出せるようになります。一方、同じカテゴリーの練習しなかった単語は、まったく練習しなかったカテゴリーの単語より思い出しにくくなることが多いです。これを検索誘導性忘却といいます（Anderson, Bjork & Bjork, 1994）。1 条件 6 語なので、1 つのクラスで忘却の効果が確かめられるとは限りません。クラスの平均値はたいてい正になりますが、ほとんどのクラスで信頼区間は 0 を含みます。だからといって、この効果が否定されるわけではありません。これに対して、練習による伸びは、通常ははっきり現れます。このパラダイムを授業で扱う前に実施してください。",
            "discussionQuestions": [
                "練習したカテゴリーの練習しなかった単語を、練習した単語とではなく、練習しなかったカテゴリーの単語と比べるのはなぜでしょうか？　今回の信頼区間は 0 を含んでいます（いません）。そこから何が言えて、何が言えないでしょうか？",
                "最後の質問で、練習しなかった単語とその比較用の単語が先に出るのはなぜでしょうか？　練習した単語を先に質問したら、何が変わる可能性がありますか？",
                "練習したカテゴリーの練習しなかった単語を思い出せた割合が低かったとしたら、それは能動的な抑制によるものでしょうか、それとも競合する単語が強くなった結果でしょうか？　この 2 つを区別するには、どのような条件を加えればよいでしょうか？"
            ]
        },
        "paired_associate_interference": {
            "studentAction": "学生は 2 組のペアで練習したあと、15 組ずつの単語ペアのリストを 2 つ見ます（1 組 4 秒、そのあと 0.5 秒の空白）。単語は、セッションの教材の言語の単語プールから選ばれます。10 語の手がかり語は両方のリストに現れ、組になる 2 つ目の単語がリストごとに違います。ほかに、リスト 1 だけに現れる手がかり語が 5 語、リスト 2 だけに現れる手がかり語が 5 語あります。続いて、20 語の手がかり語について 2 つ目の単語を入力します（1 問 12 秒まで、「わからない」も選べます）。リスト 1 についての 10 問が先、リスト 2 についての 10 問があとです。最後に、繰り返し現れた単語に気づいたかどうかを答えます。",
            "principle": "単語のペアを覚え、あとで 1 つ目の単語を手がかりに 2 つ目の単語を入力します。",
            "projectorOutput": "主な指標は、逆向干渉のクラス平均値です（リスト 1 について、リスト 1 だけの手がかり語 − 両方のリストの手がかり語。パーセントポイント、t 分布による 95% 信頼区間つき）。その横に、順向干渉（リスト 2）を別の信頼区間とともに示します。2 つの値の大きさは比較しません。0〜100% の軸の 4 本の棒は、同じ参加者について、正しく思い出せた 2 つ目の単語の割合を条件別に示し、参加者ごとの薄い線を重ねます。横の表は、回答の種類（正答、もう一方のリストの単語、ほかの単語、無回答）を集計したものです。図の下には、誤答のうちもう一方のリストの単語だった割合と、差の方向ごとの人数を示します。20 人未満のときは、信頼区間が広いという注記がつきます。結果の表示後は、「リストの構成を表示」ボタンでリストのしくみを図で見ることができます。",
            "lectureHallFit": "所要時間の目安は 5〜7 分です（すべての質問で 12 秒を使い切ると、最長で 8 分あまり）。話し合いの時間は別に必要です。結果を表示するとデータ収集が終了するため、「完了」の数が「開始」の数と同じになってから表示してください。参加者は約 30 人以上が望ましいです。1 条件 5 組なので、それより少人数では信頼区間が 0 を含むことが多くなります。A–B/A–C パラダイム（Barnes & Underwood, 1959; Postman & Underwood, 1973）を、混合リスト計画（Wahlheim & Jacoby, 2013）で短くした授業用のバージョンです。元の研究との違いは次のとおりです。学習基準に達するまで学習するのではなく、互いに関連のないペアを 1 回だけ提示します。再生は直後に行い、1 条件は 5 組です。両方の回答を時間の制約なしで再生させる手続きは含みません。教材は独自に作成したもので、標準化されていません（教材の言語がドイツ語のセッションでは pai-de-1、英語のセッションでは pai-en-1 を使います。pai-en-1 は、母語話者による確認を受ける前の案です）。サーバーが 4 つのバージョンを割り当て、どの単語ペアもすべての役割を受け持ちます。質問は必ずリスト 1 が先です。比較の基準となる値はありません。順向干渉は、続けて学習したリストを通じて蓄積するため（Kliegl & Bäuml, 2021）、同じ授業でほかの単語学習課題のすぐあとに実施するのは避けたほうがよいです。",
            "resultHint": "両方のリストに別々の単語と組になって現れた手がかり語は、一方のリストだけに現れた手がかり語より、正しく答えられる割合が低くなることが多いです。リスト 2 がリスト 1 の想起を妨げることも（逆向干渉）、リスト 1 がリスト 2 の想起を妨げることもあります（順向干渉）。短縮版では、順向干渉は小さいことが多いです。意味があるのは、クラスの平均値とその信頼区間だけです。それも、少人数のクラスでは変動します。",
            "teachingNote": "この短縮版で予想される主な効果は逆向干渉です。ただし、1 条件 5 組なので、約 30 人未満では、効果が実際にあってもクラスの信頼区間が 0 を含むことが多くなります。直後に再生する場合、順向干渉は通常は小さくなります。学生が繰り返し現れる手がかり語に気づき、リスト 1 を思い返すと、どちらの干渉も小さくなったり、逆転したりすることがあります（Jacoby et al., 2015）。2 つの値の大きさは比べないでください。リスト 2 の統制語は、そのリストで新しく現れる唯一の手がかり語なので目立ちます。また、2 つの効果は別々の時点で質問しています。もう一方のリストの単語が答えられることは、両方の回答が利用可能で、競合していることを示します。しかし Melton & Irwin（1940）は、このような侵入エラーでは忘却の一部しか説明できないことをすでに見いだしていました。残りが記憶の喪失（学習解除、unlearning）なのか、表に現れない競合なのかは、両方の回答を時間の制約なしで再生させる手続き（Barnes & Underwood, 1959）によって初めて検証されました。この短縮版には、その手続きは含まれていません。繰り返し現れた単語についての最後の質問は、テストのあとに出ます。その回答はテストそのものから得た情報による可能性があり、学習中に気づいていたかどうかの指標にはなりません。",
            "discussionQuestions": [
                "リスト 1 とリスト 2 を単純に比べるのではなく、両方のリストに現れた手がかり語と、一方のリストだけに現れた手がかり語を比べるのはなぜでしょうか？",
                "もう一方のリストの単語を答えた誤りから、忘却の原因について何がわかりますか？　記憶が失われたのでしょうか、それとも 2 つの回答が競合しているのでしょうか？",
                "学習とテストの間が 1 日空いていたら、結果はどう変わるでしょうか？　一部の手がかり語が繰り返し現れると事前に知らされていたら、どうでしょうか？"
            ]
        },
        "psychological_refractory_period": {
            "studentAction": "各試行で、学生は左側に図形（丸か正方形）を見ます。その 50、350、650、または 950 ms 後に、右側に矢印（左向きか右向き）が現れます。両方に順番に答えます。図形には左手で D キーか F キー、矢印には右手で J キーか K キーを押します。スマートフォンでは縦向きに持ち、両手の親指で 4 つの回答ボタンを使います。フィードバックつきの練習が 8 試行、そのあと、休憩をはさんで 2 ブロック、合計 80 試行です。",
            "principle": "2 つの簡単な判断を、短い間隔で続けて行います。",
            "projectorOutput": "図形と矢印への平均反応時間を、4 つの間隔について 2 本の線で示し、参加者ごとの薄い線を重ねます。PRP 効果（矢印への反応時間、間隔 50 ms − 950 ms）を 95% 信頼区間とともに示し、図形についても同じ差を示します。その横に、間隔ごとの試行の内訳を結果別に示します。",
            "lectureHallFit": "所要時間の目安は 4〜6 分です（すべての制限時間を使い切ると約 9 分、説明を含めると約 10 分）。話し合いの時間は別に必要です。キーボードのあるノートパソコン（D、F、J、K）か、縦向きにして両手の親指で操作するスマートフォンで実施します。ウィンドウの大きさは 336 × 352 CSS ピクセルあれば足ります。スマートフォンを横向きにすると、たいていは高さが足りません。学生には「図形と矢印」という名前で表示されます。間隔と効果は、結果を表示するまで伏せられます。ノートパソコンを使う学生には、マウスではなくキーを使うように伝えてください。両方の回答をマウスまたはペンで行った試行は結果に含まれません。ほとんどをそのように回答した実施も含まれません。Pashler（1994）による PRP パラダイムをもとにした授業用の改変版です。音と画像の代わりに、2 つの視覚的な選択課題を使います。講義室で音を出す必要がなく、ヘッドホンによる遅延もありません。本試行は 80 試行で、間隔は 50、350、650、950 ms（各 20 試行）、回答は図形が先、矢印があとです。反応時間の分析に含まれるのは、両方とも正答で、順番が正しく、2 つの回答の間が 100 ms 以上空いている試行だけです。分析対象になるのは、どの間隔でもこのような試行が 8 試行以上ある参加者です。効果は大きく（実験室研究で約 200 ms 以上）、少人数でも見られます。比較の基準となる値はありません。まったく同じ実験計画について公表された値がないためです。",
            "resultHint": "自分の PRP 効果（PRP は psychological refractory period、心理的不応期の略）は、矢印が図形の 50 ms 後に現れたときの矢印への反応時間の中央値から、間隔が 950 ms のときの中央値を引いた差です。反応時間は、矢印が現れた時点から測ります。値が正のときは、矢印が図形のすぐあとに現れた場合に、矢印の難しさは同じなのに回答が遅くなったことを示します。中枢ボトルネックモデルによると、矢印についての判断は、図形についての判断が終わるまで始められません。図形が先に処理されるため、図形への回答の速さはほとんど変わらないと予想されます。1 人の値は変動するので、クラスの結果のほうが傾向を確実に示します。この値は今回の実施についてのもので、マルチタスクの能力を表すものではありません。",
            "teachingNote": "この課題が示すのは PRP 効果です。二重課題における中枢のボトルネックを示す中心的な知見です。矢印が図形のすぐあとに現れると、矢印についての判断は、図形についての判断が終わるまで待たされます。そのため、矢印が現れた時点から測った反応時間は数百ミリ秒長くなります。試行の開始から見ると、矢印への回答が出る時点は、図形についての判断がいつ終わるかでほぼ決まります。一方、図形への回答はほとんど変わりません。音と画像ではなく、どちらも視覚刺激を使っているので、間隔が短いときは 2 つの記号の知覚も多少競合する可能性があります。ボトルネックが固定された限界なのか、方略なのか、容量の共有なのか、また正確にはどこにあるのかは、1 つのクラスのデータでは決められません。同じセッションで注意の瞬きも行うと、2 つを時間的なボトルネックとして比較できます。",
            "discussionQuestions": [
                "矢印そのものは難しくなっていないのに、図形のすぐあとに現れると回答が遅くなったのはなぜでしょうか？　原因は見ることと判断することのどちらにあるのでしょうか？　それはどうすれば確かめられますか？",
                "間隔が短いときに、矢印への回答ははっきり遅くなり、図形への回答はほとんど遅くならなかったとしたら、処理の順序について何が言えるでしょうか？　ボトルネックが見ること、判断すること、キーを押すことのどこにあるかを、このデータだけでは決められないのはなぜでしょうか？　ほかに何を操作する必要がありますか？",
                "ボトルネックは固定された限界でしょうか、それとも方略でしょうか？　方略だとしたら、十分に練習を重ねたあとで何が変わるはずですか？"
            ]
        },
        "habituation_sensitisation": {
            "studentAction": "学生は 8 試行の練習のあと、180 試行で、中央に 200 ms だけ現れる小さな矢印が左右どちらを向いているかをできるだけ速く答えます（F キーと J キー、または 2 つの回答ボタン）。試行の 3 分の 1 では、矢印の 100 ms 前に、課題と無関係な図形が端に現れます。パート 1（96 試行）ではいつも同じ図形です。パート 2（36 試行）では、これに加えて、新しい図形が新しい場所に 6 回現れます。パート 3（48 試行）では再び見慣れた図形が現れ、6 試行のまとまりの前に毎回、黒っぽい大きな四角か灰色の小さな四角が中央に短く提示されます。最後に、この課題をすでに知っていたかどうかを答えます。",
            "principle": "矢印の向きを、できるだけ速く正確に答えます。",
            "projectorOutput": "結果の表示後、繰り返し現れる図形による反応の遅れが、セクション 1 からセクション 4 までにどのくらい減ったかの平均値を示します（ms、t 分布による 95% 信頼区間）。その横に、刺激の変化による差（新しい図形 − 見慣れた図形）と、四角による差（大きい四角のあと − 小さい四角のあと、探索的）を、それぞれの n とともに示します。主な図は、反応の遅れ（図形があるときの反応時間 − 図形がないときの反応時間）を示します。パート 1 は 4 つのセクション別、パート 2 は見慣れた図形と新しい図形、パート 3 は小さい四角のあとと大きい四角のあとで、0 の線と参加者ごとの薄い線がつきます。その下に、パート 1 の図形ありとなしの反応時間、横に、パートごとの試行の内訳を結果別に示します。",
            "lectureHallFit": "所要時間の目安は 5〜7 分です。導入と話し合いの時間は別に必要です。ノートパソコン（F キーと J キー）か、縦向きのスマートフォン（2 つの回答ボタン）で実施します。突然現れる刺激による注意捕捉の馴化（Turatto & Pascucci, 2016）をもとにした、無害な授業用の改変版です。1 回のセッションで 180 試行に短縮し、提示時間と図形は独自のものを使います。生理指標、視線計測、音は使いません。馴化の基準（Rankin et al., 2009）のうち、刺激特異性をパート 2 で、比較用の四角による効果をパート 3 で調べます。パート 3 は探索的で、脱馴化と鋭敏化は区別できません。自発的回復と長期的な馴化は測定しません。この課題を知っている人は、すでに馴化しています。1 つのグループに 1 回だけ使い、事前にスクリーンで実演しないでください。すでにこの課題を行った端末は記録され、別に数えられます。どちらの図形を繰り返すか（四隅の円盤か、四辺の十字か）と四角の順序は、サーバーがバランスを取って割り当てます。1 人ごとの値は大きく変動します。約 15 人では信頼区間が 0 を含むことが多く、約 25 人以上になると、遅れの減少が現れやすくなります。",
            "resultHint": "端に現れた図形は、課題とは関係がありませんでした。測定したのは、図形によって矢印への反応がどのくらい遅くなったかです（図形があるときの反応時間 − 図形がないときの反応時間）。同じ図形が繰り返し現れるうちにこの遅れが小さくなることを、馴化といいます。ただし、図形が矢印の現れる時点を予告することも、遅れが減る理由の一部かもしれません。新しい図形が新しい場所に現れたときに遅れが元に戻れば、遅れの減少はその刺激に特有のもので、全般的な疲労によるものではないことになります。パート 3 では、大きな四角のあとで、見慣れた図形への反応が再び強くなるかどうか（脱馴化、鋭敏化）を、小さな四角と比べて調べます。1 人ごとの値は少ない試行数から計算したものです。意味があるのは、クラスの平均値です。",
            "teachingNote": "測定するのは、矢印の 100 ms 前に端に現れる課題と無関係な図形によって、矢印への回答がどのくらい遅くなるかです。これは定位反応が行動に現れたものです。パート 1 で遅れが減る理由は 2 つ考えられます。図形への馴化と、図形が矢印の現れる時点を予告することによる時間的な利点です。このような全般的な時間的利点は、パート 2 の新しい図形にも当てはまるはずです。したがって、新しい図形で遅れが大きくなれば、時間的な利点だけによる説明にも、全般的な疲労による説明にも合いません。パート 3 では、大きな四角によって見慣れた図形への反応が回復するかどうか（脱馴化）を探索的に調べます。二重過程理論では、これを鋭敏化と解釈します。両者を分離できることは Marcus et al.（1988）がアメフラシで示しましたが、この課題では分離できません。値が 0 に近くても、馴化が否定されるわけではありません。無害な視覚的出来事は、引き金としては弱いからです。また、この間隔では感覚順応が起こるとは考えにくいです（同じ場所が刺激されるのは、約 18 秒に 1 回、100 ms だけです）。同じグループには 1 回だけ使い、実施の前に /try のページをスクリーンで実演しないでください。このような図形への馴化は、文脈に特有の形で長期的に保持されます（Turatto, Bonetti & Pascucci, 2018）。すでにこの課題を行った端末（/try を含む）は記録され、別に数えられます。共用のパソコンやタブレットでは、同じブラウザプロファイルでの 2 回目以降の実施がすべてこれに当たります。個人の端末か、新しいブラウザプロファイルを使ってください。",
            "discussionQuestions": [
                "最初と最後の反応時間だけを比べるのではなく、いつも同じセクションの中で図形ありの試行と図形なしの試行を比べるのはなぜでしょうか？",
                "パート 1 で遅れが減ったことの説明のうち、パート 2 によって除外できるのはどれでしょうか？　パート 2 で遅れが戻ったとしたら、その原因は新しい図形、新しい場所、それとも両方でしょうか？　パート 3 で、比較のために小さな四角が必要なのはなぜでしょうか？",
                "妨害が小さくなっていくのは馴化でしょうか、それとも矢印の現れる時点も含めた、学習された期待でしょうか？　定位反応についての Sokolov のモデルからは、どのように考えられますか？"
            ]
        },
        "risky_lotteries": {
            "studentAction": "学生はまず、確率についての質問に 1 つ答えます（20%、50%、80% から選択）。間違えた場合は、訂正が示されたあと 1 回だけやり直せます。2 回目も間違えるか、質問をスキップすると、選択に進まずに終わります。続いて、確実な金額と、100 回中 50 回、75 回、または 90 回だけ生じる金額（それ以外は何もなし）のどちらかを選びます。選択は 14 回です。利得が 6 回、同じ金額の損失が 6 回で、順序は混ぜてあります。これに、一方が明らかに良い確認用の選択が 2 回加わります。選択のたびに「選択を保存」で確定するか、スキップします。制限時間とフィードバックはなく、実際のお金は使いません。最後に、このような選択で人が通常どのように選ぶかをすでに知っていたかどうかを答えます（はい、いいえ、わからない、またはスキップ）。",
            "principle": "確実な金額と、偶然によって決まる金額のどちらかを選びます。",
            "projectorOutput": "結果の表示後、スクリーンには、主な指標として参加者ごとの差の平均値が表示されます。これは、くじを選んだ割合の差（損失 − 利得）で、単位はポイント、t 分布による信頼区間つきです。その下の行に、くじを選んだ回数が、利得より損失で多かった人、同じだった人、少なかった人の数を示します。続いて、利得と損失それぞれの割合を、参加者ごとの線と 50% の線とともに示します。その横は、参加者ごとのパターンの表です（利得と損失のそれぞれについて、確実な金額のほうが多い、同じ回数、くじのほうが多い）。「解説」のパネルには、選択肢の組とその期待値、確実性効果を加えた価値関数の略図が表示されます。ダッシュボードではさらに、反射パターンを示した人の割合、6 組それぞれの結果、確率別の割合、参加者ごとの差の点、確認用の選択と事前知識を記した「方法と件数」の欄を見ることができます。個人の診断ではありません。",
            "lectureHallFit": "所要時間の目安は 3〜5 分です。話し合いの時間は別に必要です。ノートパソコンでもスマートフォンでも実施できます（縦向きを推奨）。学生には「お金についての選択」という名前で表示されます。反射効果、リスク回避、期待値、プロスペクト理論という用語は、結果を表示するまで伏せられます。金額はすべて架空のもので、支払いも差し引きもありません。サーバーが、確実な金額を左右どちらに置くかを 2 人ずつのブロックで割り当てます。14 回の選択の順序は、端末ごとに無作為に決まります。結果に含まれるのは、確率についての質問に正答し、利得と損失のそれぞれで 6 回中 4 回以上の選択を保存し、確認用の選択で明らかに良いほうを選ばなかった回数が 1 回以下の参加者です。1 人の結果は大まかなものです（利得と損失で 6 回ずつ）。クラスの値である損失と利得の差を見るには、20 人以上が適しています。損失でクラスの過半数がくじを選ぶかどうかは、1 つのクラスではずっと不確かです。課題は Kahneman & Tversky（1979）に基づき、独自のユーロの金額と等しい期待値を使っています。19 か国で架空の金額を使って行われた大規模な追試では、1979 年の知見がおおむね確認されましたが、効果がやや小さいものもありました（Ruggeri et al., 2020）。同じクラスで「2 つの対策からの選択」（フレーミング）も行う場合は、そちらを先にするか、別の日にしてください。結果を表示すると、データ収集が終了します。ドイツ語と英語の実施は、まとめて集計します。",
            "resultHint": "12 回の主な選択では、2 つの選択肢の期待値は同じでした。確実な金額は、くじの金額に確率を掛けた値とちょうど同じで、損失には利得と同じ金額を使いました。多くの人は、このような利得では確実な金額を、同じ金額の損失ではくじを選ぶ傾向があります。プロスペクト理論（Kahneman & Tversky, 1979）は、これを 2 つの仮定で説明します。1 つは、確実な結果が、単に起こりそうな結果よりも重く見られることです。もう 1 つは、利得でも損失でも、出発点から離れるほど、追加の 1 ユーロの重みが少しずつ小さくなることです。どちらを選んだかは、合理的かどうかの指標ではなく、日常生活でどのくらいリスクを取るかを示すものでもありません。金額は架空のものでした。",
            "teachingNote": "主な選択のどの組でも、2 つの選択肢の期待値は同じで、損失には利得と同じ金額を使っています。プロスペクト理論（Kahneman & Tversky, 1979）は、中程度以上の確率について、利得ではリスク回避、損失ではリスク追求を予測します。その説明は、確実な結果への過大な重みづけと、利得では凹、損失では凸の価値関数です。リスク回避だけなら、期待効用理論（凹の効用関数）とも両立します。両立しにくいのは、同じ人が、同じ大きさの損失ではリスク追求的な選択をすることです。これは、参照点を基準にした評価を支持するもので、結果のばらつきを嫌うだけという説明には合いません（Kahneman & Tversky, 1979）。主な指標が検討するのは損失と利得の差であり、損失で過半数がくじを選んだかどうかではありません。反射パターンを自分の選択で示した人が何人いるかは、パターンの表でわかります。全員が示さなくても、クラスとしての差は生じるからです。実際のお金を使うと、差が小さくなった研究もあります（Laury & Holt, 2008）。確率が小さいときは、パターンが逆転することが多いです（Tversky & Kahneman, 1992）。損失回避を調べるには、利得と損失を組み合わせた選択肢が必要です。この課題では、これらはどれも測定しません。フレーミング（Tversky & Kahneman, 1981、課題「2 つの対策からの選択」）とは違い、ここでは記述だけでなく、結果そのものが異なります。",
            "discussionQuestions": [
                "クラスでは、利得と損失のそれぞれで、どのくらいの割合でくじが選ばれましたか？　期待値は同じなのに差があったとしたら、どう説明できるでしょうか？　その差は不合理でしょうか？",
                "反射パターンを自分の選択で示した人は何人いますか？　示さない人が多くても、クラスとしての差が生じるのはなぜでしょうか？",
                "実際のお金を使った場合、確率がとても小さい場合（宝くじ、保険）、利得と損失が混ざった選択肢の場合でも、同じパターンになるでしょうか？"
            ]
        },
        "mouselab_search": {
            "studentAction": "学生は 2 つのカフェで 1 回練習したあと、シェアハウスの部屋を選ぶ架空の選択を 4 回行います。2 部屋からの選択が 2 回、5 部屋からの選択が 2 回です（順序は 2–5–5–2 または 5–2–2–5。部屋の数は事前に知らせません）。どの部屋にも、家賃、大学までの時間、広さ、明るさの 4 つの情報があり、最初は隠れています。マスをタップまたはクリックすると開き、同時に開けるのは 1 つだけです。好きなだけ情報を見てから、部屋を選んで保存します。制限時間とフィードバックはありません。表の向き（部屋が行か列か）、属性の順序、部屋の位置は、参加者によって異なります。",
            "principle": "情報を 1 つずつ開いて調べながら、部屋を選びます。",
            "projectorOutput": "結果の表示後、スクリーンには、主な指標として、開いたマスの割合の差（5 部屋 − 2 部屋）がパーセントポイントで、t 分布による信頼区間とともに表示されます。図は、開いたマスの割合をボードの大きさ別に 0〜100% の軸で示し、参加者ごとの薄い線を重ねます。その下の 2 つ目の図は、探索の方向を示します。Payne の探索指標を使い、−1（属性ごと）から +1（部屋ごと）までの値を、ボードの大きさ別に、部屋が行の場合と列の場合に分けて示します。点線は、同じ参加者が開いた同じマスを、ランダムな順序で開いたとした場合の値です。その横の表は、選択を探索量別に集計したものです（すべてのマス、すべての部屋、一部の部屋だけ、なし）。表の向きごとの人数と、探索指標のランダムな順序での値も示します。「クラスの探索マップ」のパネルでは、5 部屋の 2 つのボードについて、それぞれのマスを開いた人の割合と、それぞれの部屋を選んだ人の割合がわかります。ダッシュボードではさらに、マスを開いた回数、すべての情報を見た部屋、もう一度開いたマス、最初に開いた属性、選択にかかった時間、部屋の間での探索量のばらつき、「方法と件数」の欄を見ることができます。個人の診断ではありません。",
            "lectureHallFit": "所要時間の目安は、説明を含めて 3〜5 分です。話し合いの時間は別に必要です。ノートパソコンか、縦向きのスマートフォンで実施します。横向きのスマートフォンや幅のとても狭いスマートフォンでは、ウィンドウを大きくするか端末の向きを変えるように、開始前に案内が表示されます。一人で、自分のペースで選ぶようにクラスに伝えてください。セッションは、授業の前か、プロジェクターの映像を消した状態で作成してください。セッションのページには、課題の本来の名前と説明が表示されるためです（実験計画の欄は中立的な表現になっています）。課題の説明をしたり、セッションのページを見せたりするのは、結果の表示後にしてください。結果を表示するとデータ収集が終了するため、「完了」の数が「開始」の数と同じになってから表示してください。学生には「部屋を選ぶ」という名前で表示されます。マスを開いた回数、順序、時間を測定することと、部屋の数が変わることは、事前に知らせません。何が保存されたかは、自分の結果とともに表示されます。サーバーが、表の向き（部屋が行か列か）とボードの大きさの順序を、無作為化したブロックで端末ごとに割り当てます。属性の順序と部屋の位置は、参加者ごとに入れ替えます。Payne（1976）に基づき、教材は独自に作成しました。スマートフォンとノートパソコンで同じように操作できるように、マウスを重ねるのではなく、クリック版の Mouselab と同じくタップまたはクリックでマスを開きます。ボードは、大きさごとに 2 つずつ決まっています。2 部屋のボードは長所と短所がちょうど釣り合い、5 部屋のボードには条件の劣る部屋が含まれます。差は、この教材についてのものです。探索指標は、ボードの形（Böckenholt & Hynan, 1994）と表の向きに左右されます。ボードの大きさの比較には、主に開いたマスの割合を使ってください。タッチパッド、マウス、指では操作の速さが違うため、時間は記述的な値にとどまります。同じ端末でもう一度始めると、再実施として扱われます。ドイツ語と英語の実施は、まとめて集計します。",
            "resultHint": "部屋の数が増えると、見る情報の割合は小さくなることが多いです。すべての部屋を最後まで調べるのではなく、少し情報を見て一部の部屋を外したり、十分に良いと思える部屋が見つかった時点でやめたりするからです。どこまで探索したかは、開いたマスの割合でわかります。部屋ごとに調べたか、属性ごとに調べたかは、探索指標（Payne, 1976）でわかります。+1 は同じ部屋の中だけで、−1 は同じ属性の中だけで次のマスに移ったことを示します。この指標は、ボードの形にも左右されます。そのため、同じマスをランダムな順序で開いた場合の値を横に示しています。部屋が行と列のどちらに並んでいたかによっても変わります。選択は 4 回だけなので、自分の値は大まかなものです。この 4 回の選択でどのように探索したかを示すもので、選択の上手さを示すものではありません。",
            "teachingNote": "確かな知見は、開いたマスの割合についてのものです。5 部屋のときは、2 部屋のときと比べて、開いたマスの数は多くなり、割合は小さくなるのが普通です。これは、一部の部屋を外していく方略にも、十分に良い部屋が見つかった時点でやめる方略にも合います。Payne（1976）以来、部屋によって探索量が違うことは、候補を外していく排除型の決定規則のしるしとされてきました（補償型の規則では、どの部屋も同じ程度に調べます）。そのためダッシュボードには、部屋の間での探索量のばらつきと、すべての情報を見た部屋を示しています。探索指標は探索の方向を示しますが、形の違うボードの間で直接比べることはできません。ランダムな順序で開いただけでも、2 部屋では正の値、5 部屋では負の値になります（Böckenholt & Hynan, 1994）。この値はどのマスを開いたかにも左右されるため、図では、開いたマスを同じにした場合の値を示しています。行ごとに読む人は、部屋が行に並んでいれば部屋ごとに、列に並んでいれば属性ごとに探索しやすくなります。それぞれの向きに割り当てられるのはクラスの約半数だけなので、少人数のクラスでは、2 本の線の位置が偶然逆になることもあります。隠れたマスをクリックで開く方法では、日常生活よりも情報を得るコストが高くなります。値が表すのは、探索にコストがかかる状況での探索のしかたであり、その人の意思決定の能力ではありません。",
            "discussionQuestions": [
                "クラスが見た情報の割合は、5 部屋のときのほうが 2 部屋のときより小さかったですか？　小さかったとしたら、それは手抜きでしょうか、それとも手間に合わせた合理的な調整でしょうか？　小さくなかったとしたら、どのような理由が考えられますか（たとえば、「試験のように」すべてのマスを開いた）？",
                "部屋が行の場合と列の場合で、探索指標は、方略について何を示し、読み方の習慣とボードの形について何を示しているでしょうか？　この 2 つはどうすれば分けられますか？",
                "すべての情報が最初から画面に見えていたら、または制限時間があったら（Payne, Bettman & Johnson, 1988）、何が変わるでしょうか？　Mouselab ではわからず、視線計測ならわかることは何でしょうか？"
            ]
        },
        "counting_bounces": {
            "studentAction": "学生は、灰色のフィールドで白い図形 4 つと黒い図形 4 つが折れ曲がった経路を動き、端で跳ね返るのを見ます。15 秒のラウンドを 3 回行い、自分が数える色の図形が端に触れた回数を声を出さずに数えて、その数を入力します。どちらの色を数えるかは、サーバーが 2 人ずつのブロックで割り当てます。ラウンド 3 では、予告なしに黒い十字が真ん中を横切ります。そのあと、何か新しいものに気づいたかどうかを答え、その形を 4 つの図形から選びます。ラウンド 4 では、数えずに見て、何が見えたかを答えます。最後に、このような課題をすでに知っていたかどうかを答えます。",
            "principle": "動く図形を見ながら、回数を数えます。",
            "projectorOutput": "結果の表示後、スクリーンには、「十字に気づいた」割合について、「黒を数えた」群と「白を数えた」群の差が、パーセントポイントで大きく表示されます。その下に、2 つの割合を Wilson の信頼区間つきの棒で示し、差の方向を文で伝えます。「白を数えた」の割合が、非注意性盲目の古典的な条件に当たります。この群では、十字が無視する図形と似ているからです。その横は群ごとの表です（割り当て、完了、比較に含まれる人数、「はい」と答えた人、十字を選んだ人、数えずに見たラウンド 4、事前知識）。さらに下に、差の 95% 信頼区間、事前知識のある人を含む全員での同じ差、ラウンド 4 と事前知識についての行があります。「ラウンド 3 を表示」では、十字が現れるラウンドの例を再生できます。十字に印をつけることもできます。ダッシュボードではさらに、2 つの群を合わせた割合、ラウンド 3 のあとの回答パターン、比較に含まれない理由を記した「方法と件数」の欄を見ることができます。個人の診断ではありません。",
            "lectureHallFit": "所要時間の目安は 3〜5 分です。話し合いの時間は別に必要です。ノートパソコンか、縦向きのスマートフォンで実施し、音は使いません。340 × 460 CSS px より小さいウィンドウ（幅 320 px のスマートフォン、横向きのスマートフォン）では、ウィンドウを大きくするか端末の向きを変えるように案内が表示されます。注意や非注意性盲目を授業で扱う前に実施し、ゴリラの動画は事前に見せないでください。解説までは、教室のスクリーンには投影モードだけを映し、ダッシュボードは決して映さないでください。ダッシュボードのタイトルに効果の名前が出ています。セッションを作成し、全員が待機画面に参加してから開始すると、全員が同時に始められます。静かに取り組むように伝えてください。誰かが声を上げると、まだラウンド 3 に進んでいない人全員に十字のことが知られてしまいます。学生には「跳ね返りを数える」という名前で表示されます。十字、効果の名前、2 つの群は、結果を表示するまで伏せられます。「完了」の数が「開始」の数と同じになったらすぐに結果を表示し（表示するとデータ収集が終了します）、同じ授業の中で解説してください。ラウンド 3 で何が起きたかを説明し、「ラウンド 3 を表示」を使ってください。結果を表示しないと、学生には解説が表示されません。画面の構成は Most et al.（2001）に従っています。この研究では、十字と同じ色の図形を数えた人の多くが十字に気づき、もう一方の色を数えた人の多くが見落としました。クラスの半数が一方の色を、残りの半数がもう一方の色を数えます。次の場合、その実施は比較に含まれません。端末で以前にこの課題が表示されていた場合（共用の端末を含む）、十字が現れたあとラウンド 3 が正常に進まなかった場合、ラウンド 3 についての質問が終わる前に課題を終了した場合、ラウンド 4 の回答が十字ではなかった場合、ラウンド 3 で数えた回数が正しい回数から 50% を超えて外れていた場合、そのあとの質問に回答がない場合、このような課題をすでに知っていたと本人が答えた場合です。全員での差も、別の行に示します。",
            "resultHint": "ラウンド 3 では、黒い十字がフィールドの真ん中を 5 秒間かけて横切りました。ほかのことに集中しているときに、はっきり見えているはずの予期しないものを見落とすことを、非注意性盲目といいます。どのくらい起こりやすいかは、何に注意を向けているかによります。別の色の図形を数えている人は、予期しないものと同じ色の図形を数えている人より、見落とすことが通常は多くなります。十字に気づいたかどうかから、日常生活での注意力や能力についてわかることはほとんどありません。",
            "teachingNote": "ラウンド 3 では、黒い十字がフィールドの真ん中を 5 秒間かけて横切りました。通常、見落とすのは主に白い図形を数えている人です。何に気づくかは注意の構え（attentional set）によって決まり、十字は、意図的に無視している図形と似ているからです（Most et al., 2001; Most et al., 2005）。したがって、「白を数えた」の割合が非注意性盲目の古典的な条件、「黒を数えた」がその対照に当たります。ラウンド 4 は、数える課題がなければ十字が容易に見えることを示します。ラウンド 4 で十字以外の答えを選んだ人と、このような課題をすでに知っていた人は、結果に含まれません。こうした実演を知っている人は、予期しないものが現れると予想するため、十字に気づくことがおそらく多くなります。Simons（2010）では、知っていても、ほかの予期しない変化に気づきやすくはなりませんでした。「気づいた」とは、「はい」と答えたあとに十字を選んだことを指します。「いいえ」と答えて十字を選んだ場合は、当て推量の可能性があります。見落としたものが知覚されなかったのか、すぐに忘れられたのかについては、議論があります（Wolfe, 1999; Ward & Scholl, 2015）。十字に気づいたかどうかから、その人の能力についてわかることはほとんどありません（Kreitz et al., 2015）。このダッシュボードのタイトルと結果には効果の名前が出ているため、解説までは、教室のスクリーンには投影モードだけを映してください。",
            "discussionQuestions": [
                "十字は、フィールドの真ん中を 5 秒間かけて横切りました。見落とした人はどのくらいいましたか？　2 つの群で違いはありましたか？　先行研究からはどのような結果が予想されますか？　クラスの結果が予想と違ったとしたら、何が原因と考えられるでしょうか？",
                "十字を見落とした人は、まったく知覚しなかったのでしょうか、それともすぐに忘れただけでしょうか？　「いいえ」と答えた人が十字を選んだのは、4 回に 1 回より多かったですか？　この問題を別の質問や別の手続きで確かめるには、どうすればよいでしょうか？",
                "非注意性盲目は、日常生活や仕事のどのような場面で問題になるでしょうか（交通、歩きながらのスマートフォンの使用、医用画像の読影など）？　この現象を知っていれば、見落としは防げるでしょうか？"
            ]
        },
        "change_blindness": {
            "studentAction": "学生は、この課題のために描いた日常の 12 場面を見ます。どの場面も、物が 1 つ消えた別の画像と交互に表示されます。6 つの場面では、2 つの画像の間に灰色の画面が短く入ります（画像 300 ms、灰色 100 ms）。残りの 6 つの場面では、画像が直接入れ替わります（それぞれ 400 ms）。変化が見えたらすぐに「見つけた」（ボタンまたはスペースキー）を押し、4 × 3 のマスから変化があったマスを選びます。答えられるのは 1 回だけです。制限時間は 1 枚につき 30 秒で、そのあと変化の場所が表示されます。はじめに 2 枚の画像で練習します。",
            "principle": "画像の中の変化を探します。",
            "projectorOutput": "結果の表示後：ブランク画面なしとありの探索時間（参加者ごとの中央値、クラスの平均値と 95% 信頼区間）を、0〜30 秒の固定した軸に、参加者ごとの薄い線とともに示します。主な指標は、ブランク画面ありからなしを引いた差（秒）と、t 分布による 95% 信頼区間です。その下に、中心的な物と周辺的な物の探索時間を条件別に示します（記述的）。横には、画像の件数を結果別に示します（見つけた、マスが違う、見つからなかった、技術的な除外）。「場面を表示」を押すと、12 の場面すべてがスクリーンに表示されます。場面は中心的な物と周辺的な物に分けて並び、変化の場所と場面ごとのクラスの値が示されます。どの場面も、ブランク画面ありとなしで再生できます。",
            "lectureHallFit": "所要時間の目安は 3〜5 分です（制限時間まで続く画像が多い場合は約 8 分）。話し合いの時間は別に必要です。ノートパソコン、または縦向きのスマートフォンで行います。画像の大きさは、開始前に一度だけ、決まった段階（幅 320〜640 CSS ピクセル）から画面に合わせて選ばれます。横向きのスマートフォンでは高さが足りません。画像が終わるたびに答えが表示され、全員が同じ 12 場面を見るため、静かに一人で取り組むように伝えてください。全員が終わるまで、答えを話さないように伝えてください。学生には「変わったのはどこ？」という名前で表示されます。ちらつく画像が半分だけであることと、その比較が目的であることは、結果を表示するまで伏せられます。灰色の画面が入る画像は 1 秒に約 2.5 回ちらつきます。これは、WCAG 2.2 が上限とする 1 秒に 3 回の閃光を常に下回ります。開始前の注意書きから課題をスキップできます。また、「課題を終了」を押すと、ちらつきはすぐに止まります。すでに場面を表示したことのある端末は、/try で見た場合も含めて再実施として扱われます。授業の前に学生に試させないでください。Rensink, O’Regan & Clark（1997）のフリッカーパラダイムをもとにした授業用の改変版です。写真の代わりに独自の絵 12 枚を使い、画像は 2 回ずつではなく 1 回ずつ交互に提示します。同じ間隔で入れ替わるブランク画面なしの統制条件を加え、口頭での報告の代わりにマスを選ぶ形にしました。どの場面も、クラスの半分ではブランク画面あり、残りの半分ではなしで提示されます。ブランク画面の有無による差は大きいと予想され、分析対象の参加者が 8〜10 人ほどいれば、通常ははっきり見えるはずです（予備実験で確かめるまでの、計画上の仮定です）。中心的な物と周辺的な物は、画像内での位置をそろえてあります。ただし、この比較は独自の絵 6 枚ずつによるもので、記述的なものです（概説：Simons & Rensink, 2005）。比較の基準となる値はありません。この実験計画について公表された値は知られていません。",
            "resultHint": "どの画像でも、ある物が消えたり現れたりしていました。ブランク画面（2 つの画像の間に短く入る灰色の画面）がないと、変化した場所だけが一瞬ちらつき、視線がすぐそこに引きつけられます。そのため、たいていは短い時間で見つかりました。ブランク画面があると画像全体がちらつくため、その場所の信号は埋もれてしまい、物を 1 つずつ確かめなければなりません。一度気づけばはっきり見える変化でも、何秒も気づかないことがよくあります。これを変化の見落とし（change blindness）と呼びます。個人の失敗ではなく、ふつうに起こることです。場面にとって重要な物の変化は、周辺的な物の変化よりも早く見つかることが多いです。ただし、自分の結果でのこの比較は 3 枚ずつの画像だけによるもので、大まかな目安にすぎません。自分の差は、探索時間の中央値について、ブランク画面ありからなしを引いた値です。見つからなかった画像と、違う場所を選んだ画像は 30 s として計算します。1 回の測定で得た値にはばらつきがあります。この値は今回の結果を表すもので、能力を表すものではありません。",
            "teachingNote": "フリッカーパラダイム（Rensink, O’Regan & Clark, 1997）は、変化の見落としを目に見える形で示します。元の画像と変化後の画像の間に灰色の画面が短く入ると、はっきり見えるはずの変化でも、見つけるまでに何度も画像が入れ替わることがよくあります。間に何も入らなければ、同じ変化がほとんどすぐに目に入ります。一般的な解釈は次のとおりです。ブランク画面がないときは、変化した場所に生じる局所的な動きと明るさの信号が注意を引きつけます。ブランク画面があると、そのような信号が画面全体に生じて変化の信号を覆い隠すため、注意がたまたまその物に向いたときに初めて変化に気づきます。同じセッションで「変化検出課題（ワーキングメモリ）」も行う場合は、2 つの課題を結びつけることができます。どちらも同じ限界を示しています。短い中断をはさむと、保持できる物は少数だけだからです。変化検出課題は、この限界を 2〜6 個の四角形で測定します（個数が増えると成績が下がります）。多くの物がある場面では、画像が何度も入れ替わる間に、注意が物を 1 つずつ確かめていかなければなりません。中心的な物と周辺的な物の比較は、画像内の位置をそろえた独自の絵 12 枚によるものです。絵は標準化されておらず、比較は記述的なものです。",
            "discussionQuestions": [
                "ブランク画面がないときは、変化はたいていすぐに見えました。ブランク画面があるときは、同じ変化なのに、何度も画像が入れ替わってからやっと見えることがよくありました。短い灰色の画面は、ふだん変化に気づかせてくれる信号にどのような影響を与えるのでしょうか？",
                "中心的な物と周辺的な物の探索時間を比べてください。中心的な物のほうが早く見つかったとしたら、それは場面にとっての意味によるのでしょうか、目立ちやすさによるのでしょうか、それともこの 12 枚の絵に特有のことなのでしょうか？　これらを区別するには、どうすればよいでしょうか？",
                "変化の見落としから、場面が心の中でどのように表象されているかについて、どのようなことが言えるでしょうか？　逆に、言えないことは何でしょうか？"
            ]
        },
        "oddball": {
            "studentAction": "学生は、画面の中央に 1 つずつ現れる正方形またはひし形を見て、どちらの図形かをできるだけ速く正確に答えます。正方形は F キー、ひし形は J キーで、左右の人差し指を 1 本ずつ置きます。スマートフォンでは、画像の下にある 2 つの回答ボタンを両手の親指でタップします。フィードバックつきの練習 8 試行のあと、84 試行ずつの 2 つのパートを、休憩をはさんで行います。どちらのパートでも一方の図形がまれにしか現れず（分析に含める 80 試行のうち 16 試行）、パート 2 ではまれな図形が入れ替わります。",
            "principle": "2 つの図形をできるだけ速く正確に見分けます。",
            "projectorOutput": "頻繁な図形とまれな図形への反応時間（参加者ごとの中央値のクラス平均値）を、全試行の場合と、図形が変わった直後の試行だけの場合について、参加者ごとの薄い線とともに示します。まれな図形から頻繁な図形を引いた差には、95% 信頼区間をつけます。その下に、キーを間違えた割合を図形ごとに 1 文で示します（ダッシュボードでは図で示します）。",
            "lectureHallFit": "所要時間の目安は約 5 分です（制限時間いっぱいまでかかる場合は約 9 分）。話し合いの時間は別に必要です。ノートパソコンでは F キーと J キーを使い（左右の人差し指を 1 本ずつ置き、マウスやタッチパッドは使いません）、スマートフォンでは縦向きに持って両手の親指で答えます。ウィンドウの大きさは 336 × 370 CSS ピクセルで足ります。横向きのスマートフォンでは、たいてい高さが足りません。セッションは、授業の前か、プロジェクターの映像を消した状態で作成してください。セッションのページには、課題の本来の名前と説明が表示されるためです（実験計画の欄は中立的な内容です）。課題の解説とセッションのページの提示は、結果の表示後にしてください。学生には「正方形か、ひし形か？」という名前で表示されます。一方の図形がまれであること、パート 2 ではそれが入れ替わることは、結果を表示するまで学生に知らされません。オッドボール課題（Sutton et al., 1965; Squires, Squires & Hillyard, 1975; Polich, 2007）をもとにした授業用の改変版で、脳活動を測定しない二者択一の課題です。すべての図形に答えるため、まれな図形と頻繁な図形の両方で反応時間が得られます（選択反応での情報量と確率の効果：Hick, 1952; Hyman, 1953; Proctor & Schneider, 2018）。各パートで分析に含めるのは 80 試行で、そのうち 16 試行がまれな図形です。分析の対象になるのは、両方のパートで、有効回答がまれな図形に 10 件以上、頻繁な図形に 40 件以上あり、マウス、タッチパッド、ペンによる回答が 10 件に 1 件以下の参加者です。比較の基準となる値はありません。まったく同じ実験計画について公表された値は知られていません。",
            "resultHint": "どちらのパートでも、一方の図形はまれに（約 5 回に 1 回）、もう一方は頻繁に現れました。2 つ目のパートでは、それが逆になりました。自分の差は、まれな図形への反応時間（中央値）から、頻繁な図形への反応時間（中央値）を引いた値です。パートごとに計算し、2 つのパートで平均しています。そのため、どちらの図形も、一度はまれな図形として、一度は頻繁な図形として比べられます。値が正のときは、同じ図形でも、まれなときのほうが回答が遅かったことを意味します。どのくらいの頻度で起こるかを経験すると、期待が生まれます。頻繁な図形は速く認識され、対応するキーの準備も進みやすくなります。まれな図形では、たいてい時間が余分にかかり、キーの押し間違いも頻繁な図形より多くなります。差の一部は、頻繁な図形が続けて現れることが多いために生じている可能性があります。「図形が変わった直後」の値はそのような繰り返しを除いたものですが、試行数は少なくなります。1 回の測定で得た値にはばらつきがあります。クラス全体のほうが、傾向を安定して示します。この値は今回の結果を表すもので、能力を表すものではありません。",
            "teachingNote": "この課題が示すのは、オッドボール課題の行動面です。脳活動（古典的なオッドボール研究の P300）は測定しません。あるパートでまれな図形（分析に含める 80 試行のうち 16 試行）は、同じ図形が頻繁なときに比べて、通常は回答が遅く、キーの押し間違いも多くなります。パート 2 ではまれな図形が入れ替わるため、図形そのものでは差を説明できません。一般的な説明は、経験した頻度から生まれる期待です。期待によって、頻繁な図形の認識と対応するキーの準備が有利になると考えます。ただし、頻繁な図形は続けて現れることが多いため、差の一部は繰り返しによる可能性もあります。破線は、図形が変わった直後の試行だけを示します。この場合、まれな図形の直後に現れる頻繁な図形への回答も遅くなることがあります。そのため、この値はどちらかといえば控えめな推定値で、ばらつきも大きくなります。",
            "discussionQuestions": [
                "同じ図形でも、まれなときのほうが回答が遅かったとします。脳は、どちらの図形が頻繁かをどのようにして「知る」のでしょうか？　そして、それが頻繁な図形では役に立ち、まれな図形では不利になるのはなぜでしょうか？",
                "頻繁な図形は続けて現れることが多く、まれな図形が続くことはほとんどありません。差のすべてが、このような繰り返しから生じている可能性はあるでしょうか？　「図形が変わった直後」の線は何を示しているでしょうか？　この線も完全に偏りのない指標とは言えないのは、なぜでしょうか？",
                "手荷物検査、X 線画像の読影、制御室での監視など、日常生活で重要な出来事がまれにしか起こらないのは、どのような場面でしょうか？　この課題の結果は、そのような仕事について何を示唆するでしょうか？"
            ]
        },
        "response_priming": {
            "studentAction": "学生は、画面の中央の十字のあとに、ごく短く現れる小さな二重矢印を見ます。続いて、何も表示されないか、線の模様が表示されます。中央の上または下には、大きな二重矢印が現れます。模様と同時に現れることも、模様のあとに現れることもあります。学生は、この大きな矢印の向きをできるだけ速く答えます（F キーと J キー、または 2 つの回答ボタン。スマートフォンは縦向き）。フィードバックつきの練習が 12 試行、そのあとの 168 試行は 2 ブロックに分かれ（フィードバックは誤答のときだけ）、最後に小さな矢印の向きを答える 24 試行があります。",
            "principle": "大きな矢印の向きを、できるだけ速く正確に答えます。",
            "projectorOutput": "プライミング効果（小さな矢印が逆向きのときの反応時間から、同じ向きのときの反応時間を引いた差）を、マスクなし、大きな矢印がマスクと同時、大きな矢印がマスクのあと、の 3 つの場合について、95% 信頼区間、ゼロの線、参加者ごとの薄い線とともに示します。その下に、識別パートで小さな矢印の向きを正しく答えた割合を示します（チャンスレベル 50%）。横には、条件ごとの試行数を結果別に示します。あわせて、この人数で効果の向きがはっきりしているかどうか、マスクが小さな矢印をどの程度隠していたかについての注記を表示します。",
            "lectureHallFit": "所要時間の目安は 6〜7 分です（制限時間いっぱいまでかかる場合は約 13 分）。話し合いの時間は別に必要です。キーボードのあるノートパソコン（F キーと J キー）、または縦向きのスマートフォンで行います。ウィンドウの大きさは 336 × 374 CSS ピクセルで足ります。画面を明るくし、省電力モードをオフにして、課題のページを前面に置くように伝えてください。1 秒あたり 50 フレーム未満では、パートが始まりません。この課題では、小さな図形が一瞬だけ光ります。学生には「矢印と模様」という名前で表示されます。プライミング、マスク、2 種類の時間間隔には、結果を表示するまで触れません。Atas & Cleeremans（2015）が報告した時間経過に基づく、マスクされた矢印のプライミングの授業用改変版です。刺激は独自のもので、識別パートは Vorberg et al.（2003）にならっています。中央に小さな二重矢印を 2 フレーム（60 Hz で 33.3 ms）提示し、続いて 100 ms の間、何も提示しないか線の模様を提示します。大きな二重矢印は、中央の上または下に、模様と同時、または模様の直後に提示します。本試行は 168 試行（マスクなし 24、マスクがターゲットと同時 72、マスクがターゲットより先 72、それぞれ半分が適合試行）、識別試行は 24 試行です。反応時間の計算には、150〜1,500 ms の正答だけを使います。主な指標の計算には、マスクありの 4 つの条件で、参加者ごとに十分な数の有効な試行が必要です。提示時間はブラウザのフレーム単位で計画した値で、実際の発光時間を測定したものではありません（Bridges et al., 2020）。マスクの強さは画面によって変わります。マスクなしの効果は、ほとんどの場合に見られます。主な指標は、実験室では正の値になりますが、ブラウザで同じ結果になるかは確かではありません。独自の試算では、信頼区間が 0 を含まないのは、15 人のクラスではおよそ 2 クラスに 1 クラス、30 人のクラスではたいていの場合、効果の大きさが半分であればまれです。「マスクがターゲットより先」での逆転は、1 つのクラスでは確実に示されないことがよくあります。比較の基準となる値はありません。まったく同じ実験計画について公表された値は知られていません。",
            "resultHint": "大きな矢印の前には毎回、中央に小さな矢印が短く現れていました。これをプライムと呼びます。プライムが大きな矢印と同じ向きのとき（適合）は、逆向きのとき（不適合）よりも、たいていの人の回答が速くなります。小さな矢印が、すでに反応の準備を進めるためです。これを反応プライミングと呼びます。線の模様（マスク）のために小さな矢印がほとんど見えず、大きな矢印が模様と同時に現れるときも、同じことがよく起こります。クラスの端末でうまくいったかどうかは、クラスの平均値を見て初めてわかります。大きな矢印が模様のあとに現れるときは、差が逆転することがあります。その場合は、小さな矢印が同じ向きのときのほうが回答が遅くなります（負の適合性効果）。この逆転の原因については議論が続いています。識別パートは、小さな矢印がどのくらい見えていたかを示します。自分の値は少ない試行数から計算したものです。クラスの平均値のほうが参考になります。",
            "teachingNote": "この課題は反応プライミングを示します。ごく短く提示された小さな矢印が、その向きの反応を準備させるため、同じ向きの大きな矢印への反応が速くなります。実験室では、マスクによって小さな矢印がほとんど見えず、大きな矢印がマスクと同時に現れる場合にも、この効果が見られます（Atas & Cleeremans, 2015）。クラスの端末のブラウザで同じ結果になるかは確かではなく、主な指標の信頼区間が 0 を含むこともあります。大きな矢印が模様のあとに現れる場合は、多くの研究で効果が逆転しています（負の適合性効果）。この逆転は、準備された反応の抑制（Eimer & Schlaghecken, 1998）、またはマスクの特徴による影響（Lleras & Enns, 2004）と解釈されています。逆転は小さく、マスク、時間間隔、画面によって変わります。この比較は探索的なものです。中立的な小さな矢印がないため、この課題で測定できるのは同じ向きと逆向きの差だけで、利益とコストを分けることはできません。識別パートは、小さな矢印がどのくらい見えていたかを示します。小さな矢印が無意識に処理されたかどうかは、1 条件あたり 8 試行の識別試行では、クラスのデータから示すことはできません（Schmidt & Vorberg, 2006）。",
            "discussionQuestions": [
                "ほとんど見えない小さな矢印が、大きな矢印への反応を変えるのはなぜでしょうか？　このことは、見ることと行動することの順序について何を示しているでしょうか？",
                "大きな矢印が模様のあとに現れたときは、効果が（もしかすると）逆転しました。これは準備された反応の抑制でしょうか？　それとも、模様そのものが逆向きの矢印のように働くのでしょうか？　どうすれば確かめられるでしょうか？",
                "小さな矢印が「無意識に」処理されたと言うためには、何を示す必要があるでしょうか？　クラスが平均してほとんど見分けられなかった、というだけで十分でしょうか？"
            ]
        },
        "prior_entry": {
            "studentAction": "学生は、どの試行でも 2 つの枠を見ます。一方の枠に一瞬だけ目印がつき、そのあと丸と正方形が 0〜133 ms の時間差で現れます。一方のパートではどちらの図形が先だったかを、もう一方のパートでは 2 つが同時だったかどうかを答えます（どちらも F キーまたは J キー）。スマートフォンでは 2 つの回答ボタンをタップします。各パートは、フィードバックつきの練習が 4 試行、フィードバックなしの試行が 54 試行です。どちらのパートから始めるかは、学生ごとに交互に入れ替わります。",
            "principle": "短い間隔で続く出来事の時間順序と同時性を判断します。",
            "projectorOutput": "「目印側の図形が先」の割合と「同時」の割合を、提示開始の時間差ごとに 2 本の曲線で示します。順序判断が目印側へどれだけずれたかを、ms と 95% 信頼区間で示します。その下に、参加者ごとの 2 つのずれ（順序と同時性）を薄い線で示します。横には、試行数を結果別に示します。",
            "lectureHallFit": "所要時間の目安は 5〜6 分です（制限時間いっぱいまでかかる場合は約 9 分）。話し合いの時間は別に必要です。キーボードのあるノートパソコン（F キーと J キー）、または縦向きのスマートフォンで行います。ウィンドウの大きさは 336 × 370 CSS ピクセルで足ります。横向きのスマートフォンでは、ブラウザのバーのために、たいてい高さが足りません。学生には「どちらが先か、それとも同時か？」という名前で表示されます。目印の役割と予想される効果は、結果を表示するまで伏せられます。ただし、目印がランダムにつくことは事前に知らされます。先行入力のパラダイム（Titchener, 1908）をもとにした授業用の改変版です。視覚刺激と周辺手がかりを使い、位置ではなく図形について答える点は、Shore, Spence & Klein（2001）と同じです。順序判断と同時性判断の比較は、Schneider & Bavelier（2003）などで行われています。提示開始の時間差は −133 から +133 ms までの 9 段階で、フレーム単位で刻んでいます。試行数は判断の種類ごとに 54 試行で、パートの順序はカウンターバランスしています。分析に曲線の当てはめは使いません（順序は Spearman–Kärber 法、同時性は「同時」という回答の重心）。ずれを 20 ms とする独自の計画上の仮定（文献の値ではありません）では、分析対象の参加者が約 15 人以上いれば、クラスの順序判断にたいてい効果が見られます。効果がこれより小さいこともあります。同時性判断の値のほうが小さいかどうかは、約 40 人未満のクラスでははっきりしないことが多いです。比較の基準となる値はありません。まったく同じ実験計画について公表された値は知られていません。",
            "resultHint": "どの試行でも、図形が現れる直前に、一方の枠に短く目印がつきました。目印はランダムにつき、順序の手がかりにはなりませんでした。自分の値は、判断が目印側へ何ミリ秒ずれていたかを示します。値が正のときは、目印のついた図形が少し遅れて現れたときに、2 つの図形がほぼ同じ割合で「先」と選ばれたこと、または平均して同時と判断されたことを意味します。先行入力（prior entry）の原理によると、注意を向けたものは少し早く知覚されます。目印は、その枠に短い間、注意を引きつけます。ただし、目印がその場所の感度を一時的に高めているだけかもしれません。また順序判断では、迷ったときに目印のついた図形を選ぶ傾向が影響することもあります。同時性判断は、この影響を受けにくいです。2 つの判断は異なる決定に基づくため、値が違うことがあります。ただし 1 人の結果では、違いがあっても、たいていは試行数が少ないことによる偶然です。この値は今回の結果を表すもので、能力を表すものではありません。",
            "teachingNote": "この課題は先行入力（prior entry）を調べます。短く目印のついた枠の図形は、先に現れたと判断されることが多くなります。つまり、2 つの図形が同じ割合で「先」と判断されるには、目印のついた図形が少し遅れて現れる必要があります。目印は順序を予測せず、2 つの判断で提示される画面も同じです。問われるのは左右の位置ではなく図形なので（Shore, Spence & Klein, 2001 と同じ）、目印が回答キーを通じて、目印のついた図形に有利な反応を系統的に引き起こすことはありません。それでも順序判断では、迷ったときに目印のついた図形を選ぶ傾向が残る可能性があります。同時性判断はこの影響を受けにくいものの、独自の判断基準に従います。同時と判断される時間の幅が広いと、値は 0 に近づきます。そのため、同時性判断の値のほうが小さくても、判断の偏りがあった証拠にはなりません。注意が知覚を速めるのか、目印がその場所を感覚レベルで短くプライミングするだけなのか、それとも判断だけがずれるのかを、1 つのクラスの結果から決めることはできません。",
            "discussionQuestions": [
                "クラスで、目印のついた図形のほうが「先」と答えられることが多かったとします。目印はどちらの図形が先かを予測しなかったのに、なぜそうなるのでしょうか？　その原因が見え方にあるのか、それとも迷ったときに目印のついた図形を選ぶ傾向にあるのかを、どうすれば確かめられるでしょうか？",
                "クラスでは、2 つの推定値に違いがあったでしょうか？　同じ画面が提示されたのに、違いが生じるのはなぜでしょうか？　また、小さな違いが 1 つのクラスでは見られないことが多いのは、なぜでしょうか？",
                "注意は、注意を向けた図形の知覚を速めるのでしょうか？　それとも、もう一方の図形の知覚を遅らせるのでしょうか？　この 2 つを区別するには、何が必要でしょうか？"
            ]
        },
        "wason_selection": {
            "studentAction": "学生は、2 つのカード問題に時間制限なしで取り組みます。最初は文字の規則で、カードは E、K、4、7 です（「カードの片面が母音なら、もう片面は偶数である」）。次は、同じ「もし〜なら」の形をした飲み物の規則です（「ビールを飲んでいるなら、その人は 18 歳以上でなければならない」。カードは「ビールを飲んでいる」「コーラを飲んでいる」「25 歳」「15 歳」）。どちらの問題でも、裏返す必要があるカードを選んで保存します。質問はスキップできます。最後に、このような課題をすでに知っていたかどうかを答えます。カードの位置は参加者ごとにランダムです。",
            "principle": "規則を確かめるためのカードを選びます。",
            "projectorOutput": "結果の表示後、スクリーンには主な指標として、文字の規則で E と 7 だけを選んだ人の割合が、Wilson の信頼区間とともに表示されます。その下に、両方の規則の各カードについて、裏返すと答えた人の割合を示します（棒と n）。横には、選び方のパターンの表があります。続く行には、規則ごとの有効回答数、両方の規則に答えた参加者のうち、両方を解いた人、一方だけを解いた人、どちらも解けなかった人の数、そして自己申告で課題をすでに知っていた人の数を示します。「解説」のパネルには、両方の規則がカードとともに表示され、次の段階で答えとその理由が表示されます。ダッシュボードにはさらに、飲み物の規則から文字の規則を引いた差（t 分布による信頼区間）、課題を知っていたかどうかで分けた割合、「方法と件数」の欄が表示されます。この欄には、スキップされた回答と、集計に含まれない回答の件数も示します。個人についての診断は行いません。",
            "lectureHallFit": "所要時間の目安は 2〜4 分です。話し合いの時間は別に必要です。ノートパソコン、または縦向きのスマートフォンで行います。課題は、授業で推論を扱う前に行ってください。ネットで検索したり話したりせずに一人で取り組むこと、ページを離れないこと、画面をオンのままにしておくことをクラスに伝えてください。1 つの問題の間にページが合計 5 秒以上表示されていなかった場合、その回答はクラスの結果に含まれません。画面の自動ロックを防ぐ機能のないブラウザでは、自動ロックで隠れた場合も同じです。問題 1 でこの時間以上離れていた人は、問題 2 の回答も含まれません。ページを離れた学生には、そのあと、プラットフォーム共通の注意が表示されます。結果は、「完了」の数が「開始」の数と同じになってから表示してください。結果を表示すると、データ収集は終了します。学生には「4 枚のカードと 1 つの規則」という名前で表示されます。ウェイソンと選択課題という名前、および答えは、結果を表示するまで伏せられます。文字の規則は、選択課題の古典的な母音の規則（Wason, 1966; Wason & Johnson-Laird, 1972）で、教科書でよく使われるカード E、K、4、7 を使います。そのあとは必ず、同じ「もし〜なら」の形をした飲み物の規則が続きます。これは Griggs & Cox（1982）にならったもので、文章は独自のものです。文献では、抽象的な課題で p と「q でない」のカードだけを正確に選ぶ人は、ごく少数です。飲酒年齢の規則では、大半の人が正しく選びます。18 歳という年齢は、ここではあるパーティーの規則であり、その地域の法律と一致するとは限りません（飲酒が認められるのは日本では 20 歳からで、ドイツとオーストリアではビールは 16 歳からです）。そのため、飲み物の規則の有利さは、元の研究より小さくなることがあります。課題をすでに知っている学生がいると、割合は大きく変わります。最後の質問から、その人数がわかります。ドイツ語と英語での実施は、まとめて集計します。",
            "resultHint": "「p ならば q」という形の規則に違反するのは、片面が p で、もう片面が q でないカードだけです。そのため、文字の規則では、母音のカード（E）と奇数のカード（7）を裏返す必要があります。偶数（4）と子音（K）は、規則に違反することがありません。多くの人は、E と 4、または E だけを選びます。飲み物の規則も同じ「もし〜なら」の形をしていて、必要なのは「ビールを飲んでいる」と「15 歳」のカードです。こちらは、通常ははるかに多くの人が正しく答えます。どのカードを選んだかは、推論能力の指標ではありません。",
            "teachingNote": "文字の規則で必要なのは E と 7 だけです。規則に違反するのは、片面が母音でもう片面が奇数のカードだけだからです。よく選ばれるのは E と 4、または E だけで、規則の文に出てくるカードです。規則を「〜のとき、かつそのときに限り」と読む人は、4 枚すべてを確かめなければなりません。また、E、4、7 という選び方は、部分的な洞察を示すものとされています（Johnson-Laird & Wason, 1970）。どちらも筋の通った解釈で、でたらめな回答ではありません。飲み物の規則は同じ「もし〜なら」の形をしていますが、「〜しなければならない」という義務の規則です。ここで探すのは規則の違反者であり、規則が真かどうかではありません。そのため、これを別の課題と見なす研究者もいます（Manktelow & Over, 1991）。2 つの規則の差には、質問の文の違いと、順序が固定されていることの影響も含まれます。課題とその答えをすでに見たことのある人は、おそらく正しく解くことが多くなります。最後の質問から、その人数がわかります。1 つの結果から、その人の推論能力については何も言えません。",
            "discussionQuestions": [
                "7 のカードは裏返す必要があるのに、4 のカードはその必要がないのはなぜでしょうか？　それでも多くの人が 4 を選ぶのはなぜでしょうか？",
                "2 つの規則は、同じ「もし〜なら」の形をしています。飲み物の規則のほうが易しいことには、どのような説明が考えられるでしょうか（なじみ深さ、許可の規則、違反者を探すこと、質問の文の違い、固定された順序）？　そもそも、人が何をしなければならないかについての規則は、同じ課題と言えるでしょうか？",
                "課題とその答えをすでに知っている人がいると、結果はどう変わるでしょうか？　Cheng, Holyoak, Nisbett & Oliver（1986）では、論理学の授業を 1 コース受けてもほとんど効果がありませんでした。一方で、まさにこの課題を知っていることは、おそらく役に立ちます。それはなぜでしょうか？"
            ]
        },
        "snarc": {
            "studentAction": "学生は、1 桁の数字（5 を除く 1〜9）を 160 個見て、そのつど、偶数か奇数かをできるだけ速く判断します。ノートパソコンでは F キー（左）と J キー（右）、スマートフォンでは縦向きに持って 2 つの回答ボタンを両手の親指で押します。半分が終わると、左右の割り当てが入れ替わります。前半も後半も、フィードバックつきの練習 8 試行から始まります。",
            "principle": "数字についてすばやく判断します。",
            "projectorOutput": "SNARC の傾きの平均値（数が 1 大きくなるごとの、右 − 左の差の変化）と 95% 信頼区間、点の列で示した参加者ごとの傾き、数字ごとの右 − 左の差の平均値を示します。横には、割り当てごとの試行数を結果別に示します。",
            "lectureHallFit": "所要時間の目安は 4〜6 分です（毎回制限時間いっぱいまでかかる場合は約 9 分、説明を含めると約 10 分）。話し合いの時間は別に必要です。キーボードのあるノートパソコン（F キーと J キー）、または縦向きに持って両手の親指で答えるスマートフォンで行います。ウィンドウの大きさは 336 × 328 CSS ピクセルで足ります。横向きのスマートフォンでは、たいてい高さが足りません。学生には「偶数か、奇数か？」という名前で表示されます。数の大きさを分析することは、結果を表示するまで伏せられます。ノートパソコンを使う学生には、マウスではなくキーで答えるように伝えてください。主にマウスやペンで答えた実施は集計に含まれません。Dehaene, Bossini & Giraux（1993）の偶奇判断パラダイムをもとにした授業用の改変版で、Fias et al.（1996）の傾きの分析を使います。試行数は、数字と左右の組み合わせごとに 10 試行で、講義室向けに短くしてあります。効果は小さく、95% 信頼区間の全体がたいてい 0 を下回るのは、約 30 人からです（独自の計画シミュレーション）。比較の基準となる値はありません。まったく同じ実験計画について公表された値は知られていません。",
            "resultHint": "数字ごとに、右で答えたときと左で答えたときの反応時間を比べました（右の中央値 − 左の中央値）。傾きは、数が 1 大きくなると、この差がどのくらい変わるかを示します。値が負のときは、数が大きいほど、右の回答が左に比べて速くなったことを意味します。つまり、数の大きさは課題に関係がないのに、小さい数では左が、大きい数では右が相対的に速かったということです。全体として左と右のどちらが速かったかは、傾きには影響しません。この傾向を SNARC 効果（Spatial-Numerical Association of Response Codes）と呼びます。説明としては、左から右へ並ぶ心の中の数直線、カテゴリーの対応（「小さい」と「左」、「大きい」と「右」）、ワーキングメモリの中での順序が挙げられています。この傾向がどのくらいはっきりと、どちらの方向に現れるかは、読む習慣や数える習慣とも関連しています。1 回の実施で得られた 1 つの値は、とても不確かです。クラスの平均値のほうが安定しています。この値は今回の結果を表すもので、計算能力を表すものではありません。",
            "teachingNote": "この課題は SNARC 効果を示します。答えに必要なのは偶数か奇数かだけですが、数の大きさが、どちらの側の反応が速いかに影響します。相対的に、小さい数では左、大きい数では右が速くなります。これを、数字に対する右 − 左の差の負の傾きとして測定します（Dehaene, Bossini & Giraux, 1993。分析は Fias et al., 1996 に従います）。効果は平均すると安定していますが、小さいものです。1 人ひとりの傾きは大きくばらつき、偶然に逆方向の傾きを示す人も多くいます。約 20 人未満では、信頼区間が 0 を含むことがよくあります。効果がどのくらいはっきりと、どちらの方向に現れるかは、読む習慣や数える習慣と関連していて（Shaki, Fischer & Petrusic, 2009; Fischer, 2008）、文脈によって変化することもあります。背後にあるのが心的数直線なのか、「小さい」と「左」のようなカテゴリーの対応なのか、それともワーキングメモリの中での順序なのかを、1 つのクラスの結果から決めることはできません。",
            "discussionQuestions": [
                "偶数か奇数かの判断に、数の大きさは関係ありませんでした。それでも、どちらの側が速いかに影響することがあるのはなぜでしょうか（クラスの結果でも、文献でも）？　「心的数直線」を支持するのは何でしょうか？　ほかの説明を支持するのは何でしょうか？",
                "右から左へ文字を読む人でも、同じ効果が見られるでしょうか？　また、効果を決めるのは手でしょうか、それとも左右の位置でしょうか？　どうすれば確かめられるでしょうか？",
                "参加者ごとの傾きは大きくばらつきます。グループの平均値が負でも、多くの人は逆方向の傾きを示します。このことは、「SNARC 効果が強い人は計算が得意だ」といった個人についての主張にとって、何を意味するでしょうか？"
            ]
        },
        "visual_foraging": {
            "studentAction": "学生は、色のついた 60 個の図形が並ぶ黒いフィールドを見て、すべてのターゲットをできるだけ速くタップまたはクリックします。ターゲットは押すと消えます。ほかの図形を押すと、そのフィールドは終了します（代わりのフィールドが表示されます。1 パートにつき 2 回まで）。パートは 2 つあり、順序はカウンターバランスされています。一方のパートでは、ターゲットは色だけでほかの図形と区別できます（別の 2 色の丸の中にある、2 色の丸）。もう一方のパートでは、ターゲットは色と形の組み合わせで決まります（たとえば、青い丸と黄色い正方形の中にある、青い正方形と黄色い丸）。各パートには、図形が 20 個の練習フィールドと、ターゲットが 30 個ずつある本番のフィールドが 4 つあります（設定で 4〜10 に変更できます）。",
            "principle": "図形が並ぶフィールドからターゲットを集めます。",
            "projectorOutput": "結果の表示後：2 つのパートについて、1 フィールドあたりの連（ラン）の数の平均値を示します（連は、同じ種類のターゲットを続けて押したまとまりです）。参加者ごとの 2 つの値を薄い線で、ランダムな順序の場合の値（16）を基準線で示します。主な指標は、色だけのパートから色と形のパートを引いた差と、t 分布による 95% 信頼区間です。カードには、両方のパートについて、1 フィールドあたりの時間と移動距離、押し間違いで終了したフィールドの数を示します。表には、フィールドの数を終了のしかた別に示します。",
            "lectureHallFit": "所要時間の目安は、1 パートあたり 4 フィールドで約 3 分です（10 フィールドでは約 6 分）。話し合いの時間は別に必要です。縦向きのスマートフォン、タブレット、マウスまたはタッチパッドのあるノートパソコンで行います。フィールドの大きさは 288 × 480 CSS ピクセルに固定されていて、全体が見えている必要があります。一人で、違う図形を押さないように、できるだけ速く取り組むように伝えてください。学生には「ターゲットを集める」という名前で表示されます。押した順序を分析することは、結果を表示するまで伏せられます。Kristjánsson, Jóhannesson & Thornton（2014）の iPad による採餌課題をもとにした授業用の改変版です。変更点は次のとおりです。図形は 1 フィールドあたり 80 個ではなく 60 個、本番のフィールドは 1 パートあたり 20 ではなく 4、代わりのフィールドは 1 パートにつき 2 つまでです。端末は 1 台の iPad ではなくスマートフォンやマウスで操作するパソコン、色は赤、緑、青、黄ではなく、色覚の違いに配慮した配色（青、黄、水色、オレンジ）です。予想される結果は次のとおりです。色だけで決まるターゲットでは短い連が多くなり、1 フィールドあたり約 12〜14 で、ランダムな順序（16）をやや下回ります。色と形で決まるターゲットでは、たいてい 2 つの長い連になり、そのぶん移動距離と時間が長くなります。元の研究では差がとても大きく、分析対象の参加者が 8〜10 人ほどいれば、通常ははっきり見えるはずです（予備実験で確かめるまでの、計画上の仮定です）。元の研究では、16 人中 4 人が、結合パートでも特徴パートと同じくらい頻繁に種類を切り替えました。どのクラスにも、そのような人が数人いると考えてください。比較の基準となる値はありません。元の研究の数値は、iPad で 1 フィールドあたり 40 個のターゲットを使って得られたものです。",
            "resultHint": "どちらのパートでも、2 種類のターゲットを集めました。ここで見るのは、押した順序です。同じ種類のターゲットを続けて押したまとまりを、連（ラン）と呼びます。ターゲットが色だけでほかの図形と区別できるときは、たいていの人が 2 種類の間を自由に切り替え、いちばん近いターゲットを取ります。そのため短い連が多くなり、連の数は通常、ランダムな順序の場合（16）より少しだけ少なくなります。ターゲットが色と形の組み合わせで決まるときは、たいていの人が一方の種類をすべて集めてから、もう一方をすべて集めます。フィールドの中を移動する距離が長くなるにもかかわらず、連は長いもの 2 つだけになります。一般的な説明は次のとおりです。このようなターゲットを見つけるには注意が必要で、探す目標を 2 つ同時に頭に置いておくのは難しいため、一方の種類を続けて集めます。見つけにくい食べ物を探す動物にも、同じ傾向が見られます。どちらのパートでも同じくらい頻繁に切り替える人もいます。これは人による違いとして知られているもので、間違いではありません。この値は今回の結果を表すもので、能力を表すものではありません。",
            "teachingNote": "Kristjánsson, Jóhannesson & Thornton（2014）は、動物の採餌についての古典的な観察を、人の注意の研究に取り入れました。食べ物が見つけやすいとき、捕食者はいろいろな種類を混ぜて取ります。見つけにくいときは、1 つの種類を長く続けて取り、もう一方をしばらく無視します。動物研究では、これを注意の限界で説明します。目立たない獲物の探索像は、一度に 1 つの種類についてしか保持できないという考えです。この課題では、2 種類のターゲットが色によってポップアウトする場合（特徴パート）と、色と形の両方が必要な場合（結合パート）があります。これは視覚探索の古典的な区別です（Treisman & Gelade, 1980）。特徴で決まるターゲットでは、連（ラン）の数は、ランダムな順序の場合の約 80% でした。結合で決まるターゲットでは、たいていの参加者が一方の種類をすべて集めてからもう一方に移り（連の数は 2）、画面上の移動距離も時間も長くなりました。少数の参加者（元の研究では 16 人中 4 人）は、結合パートでも特徴パートと同じくらい自由に切り替えました。著者らはこの人たちについて、2 つの結合テンプレートを同時に保持できるだけの容量があると論じています。したがって連の数は、注意のテンプレートを切り替えるコストについて何かを示すもので、速さや正確さを示すものではありません。同じセッションで「視覚探索（特徴探索と結合探索）」も行う場合は、同じ対比が反応時間に見られます。",
            "discussionQuestions": [
                "色だけで決まるターゲットでは、おそらく気づかないうちに 2 種類の間を切り替えていました。色と形で決まるターゲットでは、たいていの人が一方の種類を先に集め終えました。どのターゲットも同じようによく見えていたのに、切り替えの負担が大きくなったのはなぜでしょうか？",
                "一方の種類をすべて集めると、フィールドの中を移動する距離は長くなります。それでも、距離の長いほうがよい方略になることがあるのはなぜでしょうか？　見つけにくい食べ物を探す動物は、それによって何を得て、何を失うでしょうか？",
                "どちらのパートでも自由に切り替える人が少数います。その人たちとほかの人とでは、何が違うのでしょうか？　どうすれば確かめられるでしょうか？"
            ]
        }
    }
}
