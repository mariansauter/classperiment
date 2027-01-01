import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Remembering Words": "تذكر الكلمات",
        "You will see words one at a time. Remember as many as you can. You then have ": "تظهر كلمات، واحدة بعد الأخرى. احفظ أكبر عدد ممكن منها. بعد ذلك لديك ",
        " seconds to enter the words you remember, in any order. Type one word and press Enter or tap Add. Your entries remain visible and can be removed and entered again until time runs out. Recall only words from the most recent list. Please do not take notes. First, practise the input with three words.": " ثانية لكتابة الكلمات التي تذكرها بأي ترتيب. اكتب كلمة واحدة ثم اضغط على المفتاح Enter أو على «إضافة». تبقى إدخالاتك ظاهرة، ويمكنك إزالتها وكتابتها من جديد حتى انتهاء الوقت. اكتب كلمات من آخر قائمة عُرضت فقط. لا تدوّن ملاحظات. أولًا تدريب على الكتابة بثلاث كلمات.",
        "One list of 15 words": "قائمة واحدة من 15 كلمة",
        "Two lists of 15 words": "قائمتان، في كل منهما 15 كلمة",
        // v0.20.9: the filler task for every student
        "After the last word of each list, you first count backwards in threes for 30 seconds. Then you enter the words.": "بعد آخر كلمة في كل قائمة، عُدّ أولًا تنازليًا بطرح ثلاثة في كل مرة لمدة 30 ثانية. ثم اكتب الكلمات.",
        "Violin": "Violin",
        "Enter one word": "اكتب كلمة واحدة",
        "Add": "إضافة"
    }),
    runner: section({
        "First, practise the input with three words.": "أولًا تدريب على الكتابة بثلاث كلمات.",
        "Practise input": "التدريب على الكتابة",
        // v0.20.9: the filler task
        "After the words you count backwards in threes for a moment, one number per entry. Then you enter the words.": "بعد الكلمات، عُدّ تنازليًا لفترة وجيزة بطرح ثلاثة في كل مرة، عدد واحد في كل إدخال. ثم اكتب الكلمات.",
        "Count backwards in threes from this number.": "عُدّ تنازليًا من هذا العدد بطرح ثلاثة في كل مرة.",
        "Type one number and press Enter or tap Add.": "اكتب عددًا واحدًا ثم اضغط على المفتاح Enter أو على «إضافة».",
        "Your next number": "العدد التالي",
        "Number": "عدد",
        "After each list you count backwards in threes for 30 seconds, then you enter the words.": "بعد كل قائمة، عُدّ تنازليًا بطرح ثلاثة في كل مرة لمدة 30 ثانية، ثم اكتب الكلمات.",
        // the example word of the preview (in neither pool)
        "Violin": "Violin",
        "Practice": "تدريب",
        "List ": "القائمة ",
        " of ": " من ",
        "Which words do you remember?": "ما الكلمات التي تذكرها؟",
        "Which words do you remember from this list?": "ما الكلمات التي تذكرها من هذه القائمة؟",
        "Enter one word": "اكتب كلمة واحدة",
        "Add": "إضافة",
        "Your entries": "إدخالاتك",
        "Remove entry": "إزالة الإدخال",
        "Added: ": "أُضيف: ",
        "Time is up. Your entries have been recorded.": "انتهى الوقت. حُفظت إدخالاتك.",
        "Please enter one word per entry.": "اكتب كلمة واحدة في كل إدخال.",
        "At most 40 characters per entry.": "الحد الأقصى للإدخال الواحد: 40 حرفًا.",
        "You have already added this entry.": "أضفت هذا الإدخال من قبل.",
        "Input limit reached: 40 entries.": "بلغت الحد الأقصى: 40 إدخالًا.",
        "The practice is over. Now the words to remember follow.": "انتهى التدريب. تأتي الآن الكلمات المطلوب حفظها.",
        "Start the list": "بدء القائمة",
        "Start the two lists": "بدء القائمتين",
        "The next list will begin shortly. Remember the new words.": "ستبدأ القائمة التالية بعد قليل. احفظ الكلمات الجديدة."
    }),
    summary: section({
        "Words recalled": "الكلمات التي تذكرتها",
        "of 15": "من 15",
        "of 30": "من 30",
        "run incomplete": "المهمة غير مكتملة",
        "List 1": "القائمة 1",
        "List 2": "القائمة 2",
        "Position effects": "تأثيرات الموقع",
        "Other entries": "إدخالات أخرى",
        "From the other list: ": "من القائمة الأخرى: ",
        "On neither list: ": "من خارج القائمتين: ",
        "recalled": "تذكرتها",
        "Primacy:": "تأثير الأولية:",
        "Recency:": "تأثير الحداثة:",
        "pts": "نقطة مئوية",
        "Show the lists": "إظهار القوائم",
        "Recalled words are marked; other entries are counted but not kept.": "توجد علامة على الكلمات التي تذكرتها. الإدخالات الأخرى تُعدّ ولا تُحفظ.",
        // v0.20.9: the filler task, in sessions with the setting
        "Before each recall you counted backwards in threes for 30 seconds.": "قبل كتابة كلمات كل قائمة، عددت تنازليًا بطرح ثلاثة في كل مرة لمدة 30 ثانية.",
        "In this run you entered the words right after each list, without counting backwards.": "في هذه المهمة كتبت الكلمات بعد كل قائمة مباشرة، دون عدّ تنازلي."
    })
} satisfies TaskRuntimeCopyEntry
