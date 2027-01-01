import { section, type TaskRuntimeCopyEntry } from "../types"

// Ease of retrieval (v0.17.4): the chrome of "Remembering and judging"
// (the specification's buttons and steps); the task's texts (the two
// recall instructions, the privacy sentence, both questions and their
// labels) come from easeOfRetrievalMaterials.ts in the device's language
export default {
    instructions: section({
        "Remembering and judging": "التذكر والحكم",
        // the specification's common introduction, verbatim (lower-case du)
        "First you recall a few everyday situations, then you answer two short questions. Write only brief keywords, and no names or confidential details. Your notes are not shown to the class.": "في البداية تذكّر بعض المواقف اليومية، ثم أجب عن سؤالين قصيرين. اكتب عبارات قصيرة فقط، دون أسماء أو تفاصيل خاصة. لا تُعرض ملاحظاتك على الصف.",
        "Afterwards, answer according to your impression at this moment. ": "بعد ذلك أجب حسب انطباعك في هذه اللحظة. ",
        // in a session; on /try the explanation and the own result follow the task at once
        "The explanation and the results appear once they are released to the whole class.": "يظهر الشرح والنتائج بعد عرضها في المحاضرة.",
        "The explanation and your result appear right after the task.": "يظهر الشرح ونتيجتك بعد المهمة مباشرة."
    }),
    runner: section({
        // the step line: Erinnern → Einschätzen → Abschluss
        "Progress": "التقدم في المهمة",
        "Remember": "التذكر",
        "Judge": "الحكم",
        "Finish": "الختام",
        // the specification's buttons (a no-break space before the dash:
        // on a phone the second line never starts with it)
        "Start the recall phase": "بدء مرحلة التذكر",
        "Continue to judging": "الانتقال إلى الحكم",
        "I can't think of anything else right now – continue": "لا يخطر ببالي شيء آخر الآن. متابعة",
        "Save answer": "حفظ الإجابة",
        "Skip question": "تخطي السؤال",
        // the countdown, its announcements and the line after the deadline
        "Seconds left": "الثواني المتبقية",
        "seconds left": "ثانية متبقية",
        "Time is up.": "انتهى الوقت.",
        // the fields' accessible names and the disabled button's hint
        "Situation": "الموقف",
        "Available once every field holds at least three characters, or when the time is up.": "يصبح الزر متاحًا عندما يحتوي كل حقل على ثلاثة أحرف على الأقل، أو عند انتهاء الوقت.",
        "Choose a value first, then save it.": "اختر قيمة أولًا، ثم احفظها.",
        "Your answers are saved.": "حُفظت إجاباتك.",
        // material interface texts (v0.23): the German variant derives them from these keys
        "Your keywords are for you alone. What is kept for the analysis is the number of keywords, the time you needed and your answers on the two scales.": "عباراتك لك وحدك. لا يُحفظ للتحليل سوى عدد العبارات والوقت الذي احتجت إليه وإجابتيك على المقياسين."
    }),
    summary: section({
        "Availability heuristic: ease of retrieval": "قاعدة التوافر: سهولة الاسترجاع",
        "Situations requested": "المواقف المطلوبة",
        "Keywords entered": "العبارات المكتوبة",
        "fields with at least 3 characters": "حقول فيها 3 أحرف على الأقل",
        "Your self-rating": "تقييمك الذاتي",
        "Ease of recall": "سهولة التذكر",
        "Skipped": "تخطيت السؤال",
        // the specification's sentence (lower-case du)
        "This is your judgement in this run. The task is not a personality test.": "هذا حكمك في هذه المرة. المهمة ليست اختبار شخصية.",
        "This device had already started the recall in this session. Such a run is counted apart and is not part of the class results.": "سبق بدء مرحلة التذكر على هذا الجهاز في هذه الجلسة. تُحتسب هذه المشاركة على حدة ولا تدخل في نتائج الصف."
    })
} satisfies TaskRuntimeCopyEntry
