import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Digit Memory Span": "مدى الأرقام",
        // two sequences per length (2.0)
        "You will see short digit sequences, one digit at a time. Remember the digits and their order.": "تظهر سلاسل قصيرة من الأرقام، رقمًا بعد رقم. تذكّر الأرقام وترتيبها.",
        "When the response field appears, enter the entire sequence using the on-screen buttons. Tap Delete last digit to correct a mistake. Tap Submit when you are ready.": "عند ظهور حقل الإجابة، أدخل السلسلة كاملة بأزرار الشاشة. لتصحيح خطأ، اضغط على «حذف الرقم الأخير». في النهاية، اضغط على «إرسال».",
        "When the response field appears, enter the entire sequence using your keyboard or the on-screen buttons. Use Delete last digit or Backspace to correct a mistake. Press Submit or Enter when you are ready.": "عند ظهور حقل الإجابة، أدخل السلسلة كاملة بلوحة المفاتيح أو بأزرار الشاشة. لتصحيح خطأ، استخدم «حذف الرقم الأخير» أو المفتاح Backspace. في النهاية، اضغط على «إرسال» أو على المفتاح Enter.",
        "When time runs out, the sequence entered so far will be scored automatically. Please do not take notes. You will receive two different sequences at each length.": "عند انتهاء الوقت، تُحتسب تلقائيًا السلسلة التي أُدخلت حتى تلك اللحظة. لا تدوّن أي ملاحظات. تظهر لكل طول سلسلتان مختلفتان.",
        "In one direction you enter the digits in the same order, in the other in reverse order. Each direction starts with a short practice sequence.": "في أحد الجزأين أدخل الأرقام بالترتيب نفسه، وفي الجزء الآخر بالترتيب العكسي. يبدأ كل جزء بسلسلة تدريبية قصيرة.",
        "You enter the digits in the same order. A short practice sequence comes first.": "أدخل الأرقام بالترتيب نفسه. تظهر أولًا سلسلة تدريبية قصيرة.",
        "You enter the digits in reverse order. A short practice sequence comes first.": "أدخل الأرقام بالترتيب العكسي. تظهر أولًا سلسلة تدريبية قصيرة.",
        // one sequence per length (1.0), as before v0.13.1
        "You will see short digit sequences one digit at a time.": "تظهر سلاسل قصيرة من الأرقام، رقمًا بعد رقم.",
        "Some trials ask you to repeat them ": "في بعض المحاولات أعد الأرقام ",
        "forward": "بالترتيب نفسه",
        "; others ask you to repeat them ": "، وفي محاولات أخرى أعدها ",
        "backward": "بالترتيب العكسي",
        "After each sequence, enter the digits using the on-screen keypad or your number keys, then tap ": "بعد كل سلسلة، أدخل الأرقام بأزرار الشاشة أو بمفاتيح الأرقام، ثم اضغط على ",
        "After each sequence, enter the digits by tapping the on-screen keypad, then tap ": "بعد كل سلسلة، أدخل الأرقام بأزرار الشاشة، ثم اضغط على ",
        " or press ": " أو على المفتاح ",
        "Enter": "Enter",
        // matches the runner's Submit button label so the instructions
        // name the button the student will actually see
        "Submit": "إرسال"
    }, {
        "Total sequences: up to ": "مجموع السلاسل: حتى "
    }),
    runner: section({
        "Enter the digits in the same order. Example: 4–1–8 becomes 4–1–8.": "أدخل الأرقام بالترتيب نفسه. مثال: إذا ظهرت السلسلة 4–1–8، فأدخل 4–1–8.",
        "Enter the digits in reverse order. Example: 6–2 becomes 2–6.": "أدخل الأرقام بالترتيب العكسي. مثال: إذا ظهرت السلسلة 6–2، فأدخل 2–6.",
        "First a practice sequence. It is not scored.": "أولًا سلسلة تدريبية. لا تُحتسب في النتيجة.",
        "Start practice": "بدء التدريب",
        "Practice complete.": "انتهى التدريب.",
        "Start this direction": "بدء هذا الجزء",
        "Recall forward": "أعد الأرقام بالترتيب نفسه",
        "Recall backward": "أعد الأرقام بالترتيب العكسي",
        "Same order as shown.": "بالترتيب الذي ظهرت به.",
        "Reverse order: the last digit first.": "بالترتيب العكسي: الرقم الأخير أولًا.",
        "Enter the entire sequence": "أدخل السلسلة كاملة",
        "Delete last digit": "حذف الرقم الأخير",
        "I do not remember": "لا أتذكر",
        "Enter a sequence or choose I do not remember.": "أدخل سلسلة أو اختر «لا أتذكر».",
        "Sequence complete – submit now or correct it.": "اكتملت السلسلة. أرسلها الآن أو صححها.",
        "Time is up; response recorded.": "انتهى الوقت. سُجلت إجابتك.",
        "Paused.": "توقفت المهمة مؤقتًا.",
        "The sequence was interrupted. A new sequence of the same length follows.": "انقطع عرض السلسلة. تظهر الآن سلسلة جديدة بالطول نفسه.",
        "The sequence was interrupted again. This direction ends here.": "انقطع عرض السلسلة مرة أخرى. ينتهي هذا الجزء هنا."
    }),
    summary: section({
        "Correct Sequences": "السلاسل الصحيحة",
        "Timeouts and Replacements": "انتهاء الوقت والسلاسل البديلة",
        "Correct by Length": "الإجابات الصحيحة حسب الطول",
        "no sequence correct": "لا توجد سلسلة صحيحة",
        "longest length mastered": "اكتملت أطول سلسلة بنجاح",
        "not administered": "لم يُعرض هذا الجزء",
        "incomplete: provisional": "غير مكتمل: قيمة مؤقتة",
        "below ": "أقل من ",
        "at least ": "لا يقل عن ",
        "Forward: ": "بالترتيب نفسه: ",
        "Backward: ": "بالترتيب العكسي: ",
        "Time ran out: ": "حالات انتهاء الوقت: ",
        "Replaced sequences: ": "السلاسل البديلة: "
    }, {
        " of ": " من "
    })
} satisfies TaskRuntimeCopyEntry
