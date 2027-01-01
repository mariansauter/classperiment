import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, intro, the size-check
// message, the question, "Gesehen" / "Nicht gesehen", the instruction
// before the test, the insufficiency line and the resolution) in its
// wording with lower-case du; the object names are German on every device
export default {
    instructions: section({
        // the specification's neutral title and intro, verbatim (lower-case du)
        "A Room and Its Objects": "غرفة وما فيها",
        "Look at the room carefully. A few short tasks follow.": "انظر إلى الغرفة بانتباه. بعد ذلك بضع مهام قصيرة.",
        // the size check takes its buttons only; F and J answer the digits and the objects (the keys only where a keyboard is likely)
        "First a short size check shows how large the room will appear; answer it with the buttons on the screen.": "في البداية فحص قصير يظهر فيه الحجم الذي ستُعرض به الغرفة. أجب عنه بالأزرار على الشاشة.",
        "Later you answer with two buttons on the screen or with the keys F and J.": "تكون الإجابة لاحقًا بزرين على الشاشة أو بالمفتاحين F / J.",
        "Later you answer with two buttons on the screen.": "تكون الإجابة لاحقًا بزرين على الشاشة.",
        "Keep this page in front while the room is shown: if the page is hidden, another window comes to the front or the view changes, the run ends. In a classroom session, the explanation and results appear after the instructor releases them.": "أبقِ هذه الصفحة ظاهرة على الشاشة أثناء عرض الغرفة. إذا اختفت الصفحة أو ظهرت نافذة أخرى فوقها أو تغيّر العرض، تنتهي المهمة. في جلسة الصف، يظهر الشرح والنتائج بعد عرضها في المحاضرة.",
        "A size check, a room for 30 seconds, then a few short tasks": "فحص للحجم، ثم غرفة لمدة 30 ثانية، ثم بضع مهام قصيرة"
    }),
    runner: section({
        "Seen: left button. Not seen: right button.": "رأيته: الزر الأيسر. لم أره: الزر الأيمن.",
        "Not seen: left button. Seen: right button.": "لم أره: الزر الأيسر. رأيته: الزر الأيمن.",
        "Seen: left button or F. Not seen: right button or J.": "رأيته: الزر الأيسر أو المفتاح F. لم أره: الزر الأيمن أو المفتاح J.",
        "Not seen: left button or F. Seen: right button or J.": "لم أره: الزر الأيسر أو المفتاح F. رأيته: الزر الأيمن أو المفتاح J.",
        // the size check
        "Before the start: a short size check.": "قبل البدء: فحص قصير للحجم.",
        "The room will be shown at this size. Can you clearly make out both objects?": "ستُعرض الغرفة بهذا الحجم. هل يمكنك تمييز الغرضين بوضوح؟",
        // the specification's message, verbatim (lower-case du)
        "Please use a larger view or turn your device.": "كبّر العرض أو ضع الجهاز في الوضع الأفقي.",
        "Please zoom the page back to its normal size before you start.": "أعد الصفحة إلى حجمها العادي قبل البدء.",
        "I can clearly make out both": "يمكنني تمييز الغرضين بوضوح",
        "Not clearly": "ليس بوضوح",
        // the screen before the picture
        "The room will now be shown for 30 seconds. Look at it carefully.": "تُعرض الغرفة الآن لمدة 30 ثانية. انظر إليها بانتباه.",
        "Then ten digits follow, one every 3 seconds. Decide for each digit whether it is even or odd.": "بعد ذلك تظهر عشرة أعداد، عدد كل 3 ثوانٍ. حدد لكل عدد هل هو زوجي أم فردي.",
        "Even: left button or F. Odd: right button or J.": "زوجي: الزر الأيسر أو المفتاح F. فردي: الزر الأيمن أو المفتاح J.",
        "Even: left button. Odd: right button.": "زوجي: الزر الأيسر. فردي: الزر الأيمن.",
        "Keep this page in front while the room is shown; otherwise the run ends.": "أبقِ هذه الصفحة ظاهرة على الشاشة أثناء عرض الغرفة، وإلا انتهت المهمة.",
        "Show the room": "إظهار الغرفة",
        // the picture's neutral accessible name
        "Picture of a room": "صورة غرفة",
        // the digits
        "Even or odd?": "زوجي أم فردي؟",
        "even": "زوجي",
        "odd": "فردي",
        // the test
        "Object ": "الغرض ",
        " of 16": " من 16",
        // the specification's question and buttons
        "Was this object visible in the picture?": "هل ظهر هذا الغرض في الصورة؟",
        "Seen": "رأيته",
        "Not seen": "لم أره",
        // the specification's instruction before the test, verbatim (lower-case du)
        "Decide for each object whether it was visible in the picture. Answer from memory. You cannot look at the picture again now.": "حدد لكل غرض هل ظهر في الصورة أم لا. أجب من الذاكرة. لا يمكنك مشاهدة الصورة من جديد الآن.",
        "You have up to 6 seconds for each object.": "لديك 6 ثوانٍ على الأكثر لكل غرض.",
        "Start": "بدء",
        // the neutral pages after an interruption
        "The page was in the background or another window was in front. This object is not counted and will not be shown again. Continue when you are ready.": "كانت الصفحة في الخلفية أو ظهرت نافذة أخرى فوقها. لا يُحتسب هذا الغرض ولن يُعرض من جديد. تابع متى شئت.",
        "Continue": "متابعة",
        "Run interrupted": "انقطعت المهمة",
        "While the room was shown, the page was hidden, another window came to the front or the view changed. This run is saved as interrupted and is not part of the class results; the room will not be shown again.": "أثناء عرض الغرفة اختفت الصفحة، أو ظهرت نافذة أخرى فوقها، أو تغيّر العرض. تُحفظ هذه المشاركة على أنها منقطعة ولا تدخل في نتائج الصف. لن تُعرض الغرفة من جديد.",
        "OK": "موافق",
        "Done. Thank you.": "انتهت المهمة. شكرًا لك."
    }),
    summary: section({
        "Schema-guided scene memory: what was in the office?": "ذاكرة المشهد الموجهة بالمخطط: ماذا كان في المكتب؟",
        "Run interrupted: while the room was shown, the page was hidden, another window came to the front or the view changed. This run is not evaluated and is not part of the class results.": "انقطعت المهمة: أثناء عرض الغرفة اختفت الصفحة، أو ظهرت نافذة أخرى فوقها، أو تغيّر العرض. لا تُحلل هذه المشاركة ولا تدخل في نتائج الصف.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "سبق بدء هذه المهمة على هذا الجهاز. تُحتسب هذه المشاركة على حدة ولا تدخل في نتائج الصف.",
        "Your difference in false recognitions (missing office-typical minus missing unusual objects): ": "الفرق لديك في التعرف الخاطئ (أغراض غائبة معتادة في المكاتب − أغراض غائبة غير معتادة): ",
        " points.": " نقطة مئوية.",
        "With four objects per kind, this value moves in coarse steps and is very uncertain.": "في كل نوع أربعة أغراض فقط، ولذلك تتغير هذه القيمة بخطوات كبيرة، وهي غير مؤكدة إلى حد كبير.",
        // the specification's sentence, verbatim
        "Answers to several objects are missing for the comparison.": "لا تكفي الإجابات للمقارنة: تنقص إجابات عن عدة أغراض.",
        // the four cells
        "In the picture: judged as seen": "في الصورة: الإجابة «رأيته»",
        "Not in the picture: judged as seen": "ليست في الصورة: الإجابة «رأيته»",
        "Office-typical objects": "أغراض معتادة في المكاتب",
        "Unusual objects": "أغراض غير معتادة",
        " of ": " من ",
        "no valid answer": "لا توجد إجابة صالحة",
        "No answer in time:": "لا إجابة في الوقت المحدد:",
        " of 16": " من 16",
        "Not counted after an interruption:": "لم تُحتسب بعد انقطاع:",
        // the specification's resolution, verbatim; both pictures (also the projector panel) and the solution by form
        "The two pictures contained different objects. This makes it possible to compare, for each object, how often it was remembered when it was actually present or absent.": "احتوت الصورتان على أغراض مختلفة. يتيح ذلك أن نقارن لكل غرض كم مرة تذكره المشاركون عندما كان موجودًا فعلًا وعندما كان غائبًا.",
        "Picture A": "الصورة A",
        "Picture B": "الصورة B",
        "your picture": "صورتك",
        "Office-typical: ": "معتادة في المكاتب: ",
        "Unusual: ": "غير معتادة: ",
        "Object": "الغرض",
        "In picture": "في الصورة",
        "Shaded rows: objects in your picture. Bold answers: judged as seen although the object was missing from your picture.": "الأسطر المظللة: أغراض في صورتك. الإجابات بالخط العريض: الإجابة «رأيته» مع أن الغرض لم يكن في صورتك.",
        "Your answer": "إجابتك",
        "office-typical": "معتاد في المكاتب",
        "unusual": "غير معتاد",
        "Seen": "رأيته",
        "Not seen": "لم أره",
        "No answer in time": "لا إجابة في الوقت المحدد",
        "Not counted (interruption)": "لا تُحتسب (انقطاع)",
        "not asked": "لم يُسأل عنه"
    })
} satisfies TaskRuntimeCopyEntry
