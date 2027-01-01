import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Posner Cueing Task": "مهمة بوزنر للتلميح المكاني",
        "Keep your eyes on the center cross ": "ثبّت نظرك على العلامة في وسط الشاشة ",
        "Two boxes will appear on the screen. Before the target appears, you will see a brief flash (a cue).": "يظهر على الشاشة إطاران. قبل ظهور الهدف يظهر وميض قصير (تلميح).",
        "Sometimes the left or right box will flash.": "أحيانًا يومض الإطار الأيسر أو الإطار الأيمن.",
        "Sometimes both boxes will flash at the same time.": "وأحيانًا يومض الإطاران في الوقت نفسه.",
        "Shortly after, a triangle (the target) appears in one of the boxes, pointing up or down. Press the key for its direction; the box it appears in does not matter.": "بعد ذلك بقليل يظهر مثلث (الهدف) في أحد الإطارين، ويشير إلى الأعلى أو إلى الأسفل. اضغط على مفتاح الاتجاه الذي يشير إليه؛ ولا يهم الإطار الذي يظهر فيه.",
        "Shortly after, a triangle (the target) appears in one of the boxes, pointing up or down. Tap the button for its direction; the box it appears in does not matter.": "بعد ذلك بقليل يظهر مثلث (الهدف) في أحد الإطارين، ويشير إلى الأعلى أو إلى الأسفل. اضغط على زر الاتجاه الذي يشير إليه؛ ولا يهم الإطار الذي يظهر فيه.",
        "▲ Up": "▲ أعلى",
        "▼ Down": "▼ أسفل",
        // 1.2 (v0.29.0): the central arrow's instructions; the rule names 3 out of 4 at 75 %,
        // "half" at 50 %, else the percentage
        "Keep your eyes on the center of the screen the whole time, also while the arrow is shown.": "ثبّت نظرك على وسط الشاشة طوال الوقت، حتى أثناء ظهور السهم.",
        "Two boxes will appear on the screen. Before the target appears, the cross in the center turns into an arrow that points to the left or the right box.": "يظهر على الشاشة إطاران. قبل ظهور الهدف تتحول العلامة في الوسط إلى سهم يشير إلى الإطار الأيسر أو إلى الإطار الأيمن.",
        "In 3 out of 4 trials, the arrow points to the box in which the triangle appears.": "في 3 من كل 4 محاولات، يشير السهم إلى الإطار الذي يظهر فيه المثلث.",
        "The arrow points to the box with the triangle in only half of the trials, so it does not help you predict the box.": "يشير السهم إلى إطار المثلث في نصف المحاولات فقط، ولذلك لا يساعدك على توقع الإطار.",
        // fragments around the percentage ("In about " 85 " % of the trials, ..."), read as one sentence
        "In about ": "في نحو ",
        " % of the trials, the arrow points to the box in which the triangle appears.": "% من المحاولات، يشير السهم إلى الإطار الذي يظهر فيه المثلث."
    }),
    summary: section({
        "Invalid - Valid": "غير صادق − صادق",
        "Valid RT": "زمن الرجع (صادق)",
        "Invalid RT": "زمن الرجع (غير صادق)",
        "Neutral RT": "زمن الرجع (محايد)"
    })
} satisfies TaskRuntimeCopyEntry
