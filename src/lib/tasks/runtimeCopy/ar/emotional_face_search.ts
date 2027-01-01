import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the block intro "Suche in
// diesem Block dieses Gesicht.", the instruction, "Keine Antwort
// erfasst", the rating question with its anchors, "Überspringen", the
// accuracy empty text) in its du-form; the screens follow the visual
// masking task (pause texts), the rest drafted for review.
export default {
    instructions: section({
        "Is the Face There?": "هل الوجه موجود؟",
        "You search for a given face among other faces and decide whether it is there.": "ابحث عن وجه محدد بين وجوه أخرى، وحدد هل هو موجود أم لا.",
        "Before each block you see the face you are looking for. Then several faces appear on a light field. Decide as quickly and accurately as possible whether the face is among them: “Present” or “Absent”. Answer with the two answer fields below the field or with the keys F and J; tapping or clicking a face does nothing. Which side means “Present” is shown before the practice.": "قبل كل كتلة يظهر الوجه المطلوب. ثم تظهر عدة وجوه على مساحة فاتحة اللون. حدد بأقصى سرعة ودقة ممكنة هل الوجه المطلوب بينها: «موجود» أو «غير موجود». أجب بحقلي الإجابة أسفل مساحة العرض أو بالمفتاحين F / J. الضغط أو النقر على الوجوه نفسها لا يُحتسب. قبل التدريب يُعرض في أي جهة يقع الحقل «موجود».",
        "First you practise 8 times with the solution shown. Then 4 blocks of 16 trials follow, with a break between the blocks. At the end you can give your impression of two faces. In a classroom session, the explanation and results appear after the instructor releases them.": "أولًا تدريب من 8 محاولات يظهر فيه الحل. ثم تأتي 4 كتل، في كل منها 16 محاولة، وبين الكتل استراحة. في النهاية يمكنك إبداء انطباعك عن وجهين. في جلسة الصف، يظهر الشرح والنتائج بعد عرضها في المحاضرة.",
        "For this task you need to see and tell apart the face symbols. You can skip the task.": "تتطلب هذه المهمة رؤية رموز الوجوه والتمييز بينها. يمكنك تخطي المهمة.",
        "8 practice trials, then 64 trials in 4 blocks": "8 محاولات تدريبية، ثم 64 محاولة في 4 كتل"
    }),
    runner: section({
        // the example on the instructions page
        "An example field with four faces": "مثال على العرض: أربعة وجوه",
        // the answer fields and the mapping (the specification's words)
        "Present": "موجود",
        "Absent": "غير موجود",
        ": F (left field)": ": F (الحقل الأيسر)",
        ": J (right field)": ": J (الحقل الأيمن)",
        ": left field": ": الحقل الأيسر",
        ": right field": ": الحقل الأيمن",
        // the block intro and the instruction, verbatim
        "Search for this face in this block.": "ابحث عن هذا الوجه في هذه الكتلة.",
        "Decide as quickly and accurately as possible whether this face appears among the other faces. Choose “Present” or “Absent”. It can appear at most once.": "حدد بأقصى سرعة ودقة ممكنة هل يظهر هذا الوجه بين الوجوه الأخرى. اختر «موجود» أو «غير موجود». لا يظهر الوجه أكثر من مرة واحدة.",
        // the start screen
        "Place your device on a steady surface and keep this page in front during the task.": "ضع جهازك على سطح ثابت، وأبقِ هذه الصفحة ظاهرة على الشاشة أثناء المهمة.",
        "For this task you need to see and tell apart the face symbols. You can skip the task.": "تتطلب هذه المهمة رؤية رموز الوجوه والتمييز بينها. يمكنك تخطي المهمة.",
        "Start the practice": "بدء التدريب",
        "Skip task": "تخطي المهمة",
        // the intros of the practice halves and the blocks
        "Practice: 4 trials with this face, then 4 with another one. You see the solution after each trial.": "تدريب: 4 محاولات بهذا الوجه، ثم 4 محاولات بوجه آخر. يظهر الحل بعد كل محاولة.",
        "Practice: now 4 trials with another face.": "تدريب: الآن 4 محاولات بوجه آخر.",
        "Continue the practice": "متابعة التدريب",
        "The practice is over. Now the main part follows. There is no feedback any more.": "انتهى التدريب. يبدأ الآن الجزء الأساسي. لم يعد الحل يظهر بعد المحاولات.",
        "Block ": "الكتلة ",
        " of 4 done. Take a break for as long as you like.": " من 4 انتهت. خذ استراحة بالقدر الذي يناسبك.",
        "Start block ": "بدء الكتلة ",
        " of 4": " من 4",
        "Get ready …": "استعد…",
        // the practice solution and the timeout note
        "Correct": "صحيح",
        "Not correct": "خطأ",
        "No answer recorded": "لم تُسجل إجابة",
        "The face was there.": "كان الوجه موجودًا.",
        "The face was not there.": "لم يكن الوجه موجودًا.",
        // the pause texts (the platform's, and one for a field out of view)
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "توقفت المهمة مؤقتًا لأن حجم النافذة أو نسبة التكبير أو اتجاه الشاشة تغيّر أثناء محاولة. لا تُحتسب هذه المحاولة. لا تحرك الجهاز، وتابع متى شئت.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "توقفت المهمة مؤقتًا لأن حجم النافذة أو نسبة التكبير أو اتجاه الشاشة تغيّر. لا تحرك الجهاز، وتابع متى شئت.",
        "The task paused because the search field and the two answer fields were not completely visible. Continue when you are ready.": "توقفت المهمة مؤقتًا لأن مساحة العرض وحقلي الإجابة لم تكن ظاهرة بالكامل. تابع متى شئت.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "توقفت المهمة مؤقتًا لأن الصفحة كانت في الخلفية. لا تُحتسب هذه المحاولة. تابع متى شئت.",
        "The task paused because the page was in the background. Continue when you are ready.": "توقفت المهمة مؤقتًا لأن الصفحة كانت في الخلفية. تابع متى شئت.",
        "Continue": "متابعة",
        // the optional ratings (the specification's question, anchors and skip)
        "Finally, two optional questions about the two faces you searched for.": "أخيرًا، سؤالان اختياريان عن الوجهين اللذين بحثت عنهما.",
        "Question ": "السؤال ",
        " of 2": " من 2",
        "How does this face seem to you?": "كيف يبدو لك هذا الوجه؟",
        "very unfriendly": "غير ودود إطلاقًا",
        "very friendly": "ودود جدًا",
        "Save": "حفظ",
        "Skip": "تخطي",
        "Done. Thank you.": "انتهت المهمة. شكرًا لك."
    }),
    summary: section({
        "Emotional visual search: schematic faces": "البحث البصري الانفعالي: وجوه تخطيطية",
        "You skipped the task.": "تخطيت المهمة.",
        "Your participation is counted.": "تُحتسب مشاركتك.",
        "Your search difference friendly − angry: at 4 faces": "الفرق لديك في زمن البحث (الوجه الودود ناقص الوجه الغاضب): عند 4 وجوه",
        ", at 8 faces": "، عند 8 وجوه",
        ". Positive values mean that you found the angry-looking face faster in this run. The values describe this run only.": ". تعني القيم الموجبة أن العثور على الوجه الذي يبدو غاضبًا كان أسرع في هذه الجولة. تصف القيم هذه الجولة وحدها.",
        // the specification's RT empty text
        "No complete search comparison yet. For each target type and set size, at least 5 correct, valid answers with the target present are needed.": "لا توجد بعد مقارنة كاملة. يلزم لكل وجه مطلوب ولكل عدد من الوجوه 5 إجابات صحيحة وصالحة على الأقل في محاولات كان الوجه موجودًا فيها.",
        "The task was ended early.": "أُنهيت المهمة مبكرًا.",
        "Your median response times with the face present (correct, valid answers only):": "وسيط زمن الرجع لديك عندما كان الوجه موجودًا (الإجابات الصحيحة والصالحة فقط):",
        "Searched face": "الوجه المطلوب",
        "4 faces": "4 وجوه",
        "8 faces": "8 وجوه",
        "friendly-looking": "يبدو ودودًا",
        "angry-looking": "يبدو غاضبًا",
        "Your correct answers per cell, with the face present and without it (a missing answer within 3 seconds counts as not correct; premature answers and technically invalid trials are not counted):": "إجاباتك الصحيحة في كل خلية، بوجود الوجه ومن دونه (عدم الإجابة خلال 3 ثوانٍ يُعد إجابة غير صحيحة، ولا تُحتسب الإجابات المبكرة ولا المحاولات المستبعدة لسبب تقني):",
        "Trials": "المحاولات",
        "Present · 4 faces": "موجود · 4 وجوه",
        "Present · 8 faces": "موجود · 8 وجوه",
        "Absent · 4 faces": "غير موجود · 4 وجوه",
        "Absent · 8 faces": "غير موجود · 8 وجوه",
        // the specification's accuracy empty text
        "There are still too few valid trials for this cell.": "عدد المحاولات الصالحة في هذه الخلية ما زال قليلًا.",
        "This device had already started the task in this session; this run is kept apart.": "سبق بدء هذه المهمة على هذا الجهاز في هذه الجلسة. تُحفظ هذه المشاركة على حدة.",
        "Of the ": "من بين ",
        " main trials: ": " محاولة أساسية: ",
        " without an answer within 3 s, ": " دون إجابة خلال 3 ثوانٍ، ",
        " technically invalid, ": " مستبعدة لسبب تقني، ",
        " premature (under 150 ms).": " بإجابة مبكرة (أقل من 150 ms).",
        // the projector's panel "The three faces" (rendered with this section)
        "“friendly-looking”": "«يبدو ودودًا»",
        "“angry-looking”": "«يبدو غاضبًا»",
        "neutral (the other faces)": "محايد (الوجوه الأخرى)",
        "Corners of the mouth up": "زاويتا الفم إلى الأعلى",
        "Corners of the mouth down": "زاويتا الفم إلى الأسفل",
        "Mouth straight": "الفم مستقيم",
        "Brows higher at the inside": "الطرف الداخلي للحاجبين مرتفع",
        "Brows lower at the inside": "الطرف الداخلي للحاجبين منخفض",
        "Brows horizontal": "الحاجبان أفقيان",
        "Working labels of our own drawings: outline, eyes, nose and line width are the same; the two searched faces differ from the others in the curvature of the mouth and the direction of the brows. The drawings are not normed. In the search each face was 40 CSS pixels wide.": "هذه تسميات عملية لرسوم أعددناها بأنفسنا. المحيط والعينان والأنف وسمك الخطوط واحدة في جميع الوجوه، ويختلف الوجهان المطلوبان عن الوجوه الأخرى في انحناء الفم واتجاه الحاجبين. الرسوم غير مقنّنة. كان عرض كل وجه أثناء البحث 40 px (بوحدة CSS)."
    })
} satisfies TaskRuntimeCopyEntry
