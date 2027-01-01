import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction and its
// addition, the pause line, the end sentence, the empty text, the type
// names, the table headers) in lower-case du; the rest drafted for
// review. The decks carry no words; numbers are formatted by the page.
export default {
    instructions: section({
        // the specification's neutral title
        "Four Decks": "أربع مجموعات أوراق",
        // the specification's instruction, verbatim
        "You start with 2,000 points. Choose one of the four decks 100 times. Each draw brings points and can also cost points. Try to have as many points as possible at the end. On every draw you can freely decide which deck you choose.": "رصيدك في البداية 2,000 نقطة. اختر 100 مرة إحدى مجموعات الأوراق الأربع. كل سحبة تضيف نقاطًا، وقد تخصم نقاطًا أيضًا. حاول أن تجمع أكبر عدد ممكن من النقاط حتى النهاية. في كل سحبة يمكنك اختيار أي مجموعة بحرية.",
        // the specification's addition, verbatim
        "The points are hypothetical. A low score has no consequences. The four decks stay available; their rules do not change during your participation.": "النقاط افتراضية، ولا عواقب للرصيد المنخفض. تبقى المجموعات الأربع متاحة، ولا تتغير قواعدها أثناء مشاركتك في المهمة.",
        "F, G, H and J choose decks 1 to 4 from left to right; you can also tap or click a deck. After each choice you first see the gain, then the whole result with your new score.": "لاختيار المجموعات من 1 إلى 4، من اليسار إلى اليمين، استخدم المفاتيح F / G / H / J بالترتيب. ويمكنك أيضًا الضغط على المجموعة أو النقر عليها. بعد كل اختيار يظهر الربح أولًا، ثم النتيجة كاملة مع رصيدك الجديد.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "في جلسة الصف، يظهر الشرح والنتائج بعد عرضها في المحاضرة.",
        "2 practice draws, then 100 decisions; about 8–12 minutes, longer at your own pace": "سحبات التدريب: 2. ثم 100 قرار. المدة من 8 إلى 12 دقيقة تقريبًا، وقد تطول بحسب سرعتك"
    }),
    runner: section({
        // the progress ("Entscheidung 17 von 100") and the score; also the example screen
        "Decision ": "القرار ",
        " of 100": " من 100",
        "Score ": "الرصيد ",
        // the start screen
        "First, two practice draws from a separate practice deck. They are not scored.": "أولًا سحبتان للتدريب من مجموعة أوراق منفصلة. لا تُحتسبان في النتيجة.",
        "In the practice, F, G, H or J or a click on the practice deck draws a card.": "في التدريب، اسحب ورقة بأي من المفاتيح F / G / H / J أو بالنقر على مجموعة التدريب.",
        "In the practice, tap the practice deck.": "في التدريب، اضغط على مجموعة التدريب.",
        "Start two practice draws": "بدء سحبتي التدريب",
        // after a reload
        "Your decisions so far are saved. The task continues where you left off.": "حُفظت قراراتك السابقة. تُستأنف المهمة من حيث توقفت.",
        // the practice
        "Practice draw ": "سحبة التدريب ",
        " of 2": " من 2",
        "Practice score ": "رصيد التدريب ",
        "Practice": "تدريب",
        "Practice deck": "مجموعة التدريب",
        // a deck's name for screen readers ("Stapel 2")
        "Deck ": "المجموعة ",
        // the keys under the practice deck
        "F G H J": "F G H J",
        // the feedback (the specification's steps)
        "Shown again after an interruption": "عُرضت مرة أخرى بعد انقطاع",
        "Gain ": "الربح ",
        "Gain": "الربح",
        "Extra loss": "خسارة إضافية",
        "Change": "التغير",
        "New practice score": "رصيد التدريب الجديد",
        "New score": "الرصيد الجديد",
        // the specification's line after 30 s without a choice
        "Do you need a break? You can continue here.": "هل تلزمك استراحة؟ يمكنك المتابعة من هنا.",
        // the whole result for screen readers
        ", extra loss ": "، خسارة إضافية ",
        ", change ": "، التغير ",
        ", new practice score ": "، رصيد التدريب الجديد ",
        ", new score ": "، الرصيد الجديد ",
        // the screen after the practice
        "Now the task begins with 2,000 points and four new decks.": "تبدأ المهمة الآن برصيد 2,000 نقطة وبأربع مجموعات أوراق جديدة.",
        "The practice deck tells you nothing about the four new decks.": "لا تدل مجموعة التدريب على شيء بشأن المجموعات الأربع الجديدة.",
        "F, G, H and J choose decks 1 to 4 from left to right; you can also click a deck.": "لاختيار المجموعات من 1 إلى 4، من اليسار إلى اليمين، استخدم المفاتيح F / G / H / J بالترتيب. ويمكنك أيضًا النقر على المجموعة.",
        "Tap a deck to choose it.": "لاختيار مجموعة، اضغط عليها.",
        "Start 100 decisions": "بدء القرارات (100)",
        // the specification's sentence after an end
        "Your decisions so far have been recorded. The full learning comparison needs 100 decisions.": "سُجلت قراراتك السابقة. تتطلب المقارنة الكاملة للتعلم 100 قرار.",
        "Done. Thank you.": "انتهت المهمة. شكرًا لك.",
        // the specification's button and the drafted dialog
        "End task": "إنهاء المهمة",
        "End the task now? Your decisions so far are kept, but the full learning comparison needs 100 decisions.": "إنهاء المهمة الآن؟ تبقى قراراتك السابقة محفوظة، لكن المقارنة الكاملة للتعلم تتطلب 100 قرار.",
        "Continue": "متابعة",
        "The question to end the task follows after this feedback.": "يظهر سؤال إنهاء المهمة بعد عرض نتيجة هذه السحبة."
    }),
    summary: section({
        // the colon that code puts after a number or a name ("Block 1: 8 of 20", "Deck 2: C") is a text of
        // its own, so a language can write it with a space before it (French)
        ": ": ": ",
        // the task's name after the reveal (no IGT on the students' side)
        "Four decks: learning from gains and losses": "أربع مجموعات أوراق: التعلم من الأرباح والخسائر",
        // the specification's sentence
        "Your decisions so far have been recorded. The full learning comparison needs 100 decisions.": "سُجلت قراراتك السابقة. تتطلب المقارنة الكاملة للتعلم 100 قرار.",
        "This run follows an earlier start on this device in this session. It is counted apart and is not part of the class results.": "سبق بدء هذه المهمة على هذا الجهاز في هذه الجلسة. تُحتسب هذه المشاركة على حدة ولا تدخل في نتائج الصف.",
        // the own decks with their types (the specification's type names)
        "Your four decks": "مجموعاتك الأربع",
        "Each deck had one of four point schedules. Positions and schedules stayed the same for all 100 decisions.": "كان لكل مجموعة أوراق واحد من أربعة أنظمة نقاط. بقيت المواضع والأنظمة نفسها في جميع القرارات وعددها 100.",
        "Deck ": "المجموعة ",
        "A: frequent losses, unfavourable": "A: غير مربحة، خسائر متكررة",
        "B: rare large loss, unfavourable": "B: غير مربحة، خسارة كبيرة نادرة",
        "C: frequent small losses, favourable": "C: مربحة، خسائر صغيرة متكررة",
        "D: rare medium loss, favourable": "D: مربحة، خسارة متوسطة نادرة",
        "Gain per draw ": "الربح في كل سحبة ",
        " · extra losses in ten draws ": " · الخسائر الإضافية في عشر سحبات ",
        " · net per ten draws ": " · الصافي لكل عشر سحبات ",
        "Your choices: ": "اختياراتك: ",
        " of ": " من ",
        // the own curve
        "Your choices from C and D per block": "اختياراتك من المجموعتين C / D في كل كتلة",
        "Your share of choices from C and D per block": "نسبة اختياراتك من المجموعتين C / D في كل كتلة",
        "Block ": "الكتلة ",
        " from C or D": " للمجموعتين C / D",
        " (incomplete block)": " (كتلة غير مكتملة)",
        "Show your incomplete curve": "إظهار منحناك غير المكتمل",
        "Incomplete: only blocks with all 20 decisions have a share. This curve is in no class figure.": "غير مكتمل: تُحسب النسبة فقط للكتل التي اكتملت قراراتها وعددها 20. لا يظهر هذا المنحنى في أي رسم بياني للصف.",
        // the tiles
        "Block 5 minus block 1": "الكتلة 5 − الكتلة 1",
        "percentage points": "نقطة مئوية",
        "share of choices from C and D": "نسبة الاختيارات من المجموعتين C / D",
        "Net choice score": "صافي الاختيارات",
        "choices from C and D minus A and B, from −100 to +100": "الاختيارات من المجموعتين C / D ناقص المجموعتين A / B، من −100 إلى +100",
        "Final score": "الرصيد النهائي",
        "game points": "نقطة في اللعبة",
        "after ": "بعد ",
        " decisions": " قرار",
        " decision": " قرار",
        "Extra losses": "الخسائر الإضافية",
        "in ": "في ",
        " draws": " سحبة",
        " draw": " سحبة",
        "Switches": "مرات التبديل",
        "between consecutive decisions": "بين قرارين متتاليين",
        "These values describe this one run. Single gains and the final total can turn out favourable or unfavourable by chance; they are not a diagnosis or a grade.": "تصف هذه القيم هذه المشاركة وحدها. قد تأتي بعض الأرباح والمجموع النهائي أفضل أو أسوأ بالمصادفة. وليست تشخيصًا ولا علامة دراسية.",
        // the projector's panel after the reveal (the specification's table headers)
        "Every student had the four deck types at their own positions 1 to 4 (24 balanced orders); their personal result shows their own. Within every ten draws from a deck the extra losses came in a random order.": "كان لكل مشارك ترتيب خاص لأنواع المجموعات الأربعة على المواضع من 1 إلى 4 (24 ترتيبًا متوازنًا)، وتُظهر النتيجة الشخصية ترتيب صاحبها. في كل عشر سحبات من المجموعة نفسها، جاءت الخسائر الإضافية بترتيب عشوائي.",
        "Type": "النوع",
        "Gain on every draw": "الربح في كل سحبة",
        "Extra losses in ten own draws": "الخسائر الإضافية في عشر سحبات من المجموعة",
        "Net / ten draws": "الصافي / عشر سحبات",
        "Mean net / draw over a full cycle": "متوسط الصافي / سحبة في دورة كاملة",
        "Always A or always B: ": "دائمًا A أو دائمًا B: ",
        " points after 100 draws; always C or always D: ": " نقطة بعد 100 سحبة؛ دائمًا C أو دائمًا D: ",
        " points (start: ": " نقطة (البداية: "
    })
} satisfies TaskRuntimeCopyEntry
