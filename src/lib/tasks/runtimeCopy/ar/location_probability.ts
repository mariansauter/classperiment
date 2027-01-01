import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Letter Search": "البحث عن حرف",
        "Each screen shows one T among several Ls. The T lies on its side.": "في كل شاشة حرف T واحد بين عدة حروف L، وهو مقلوب على جانبه.",
        "Find the T and decide which way its stem points.": "ابحث عن الحرف T، وحدد إلى أي جهة تشير ساقه.",
        "Stem points left": "الساق تشير إلى اليسار",
        "Press F": "اضغط على المفتاح F",
        "Tap the left button": "اضغط على الزر الأيسر",
        "Stem points right": "الساق تشير إلى اليمين",
        "Press J": "اضغط على المفتاح J",
        "Tap the right button": "اضغط على الزر الأيمن",
        "Answer as quickly as you can without making mistakes.": "أجب بأسرع ما يمكنك ودون أخطاء.",
        "A short message appears after a wrong or late answer.": "بعد الإجابة الخاطئة أو المتأخرة تظهر رسالة قصيرة.",
        "Look at the cross in the middle before each screen.": "قبل كل شاشة، انظر إلى العلامة + في الوسط.",
        "Rest your thumbs on the outer half of the two buttons and hold your phone the same way until the end.": "ضع إبهاميك على النصف الخارجي من الزرين، وأمسك الهاتف بالطريقة نفسها حتى النهاية.",
        "Keep your fingers on F and J.": "أبقِ أصابعك على المفتاحين F / J.",
        "There are no breaks.": "لا توجد استراحات."
    }),
    // the Preview is rewritten with the runner table, so its chip labels
    // ("Stem left/right") live here too
    runner: section({
        "Too slow": "إجابة متأخرة",
        "One last question": "سؤال أخير",
        "In which quarter did the T appear most often?": "في أي ربع من الشاشة ظهر الحرف T أكثر من غيره؟",
        "Choose that quarter. If you are not sure, guess.": "اختر هذا الربع. إذا لم تكن الإجابة واضحة لك، فخمّن.",
        "How sure are you?": "ما مدى ثقتك بإجابتك؟",
        "I guessed": "خمّنت",
        "I had a feeling": "كان لدي إحساس",
        "I am fairly sure": "ثقتي كبيرة إلى حد ما",
        "Top left quarter": "الربع العلوي الأيسر",
        "Top right quarter": "الربع العلوي الأيمن",
        "Bottom left quarter": "الربع السفلي الأيسر",
        "Bottom right quarter": "الربع السفلي الأيمن",
        "Stem left": "الساق إلى اليسار",
        "Stem right": "الساق إلى اليمين"
    }),
    summary: section({
        "Your Advantage, Part 1": "ميزتك الزمنية، الجزء 1",
        "Other quarters minus your frequent quarter": "الأرباع الأخرى − الربع الأكثر تكرارًا لديك",
        "Frequent Quarter": "الربع الأكثر تكرارًا",
        "Other Quarters": "الأرباع الأخرى",
        "Part 1": "الجزء 1",
        "Advantage, Part 2": "الميزة الزمنية، الجزء 2",
        "All quarters equally often": "الأرباع كلها بالتكرار نفسه",
        "Your Frequent Quarter": "الربع الأكثر تكرارًا لديك",
        // exact text node including its trailing space; the quarter name
        // follows in its own span
        "Your answer: ": "إجابتك: ",
        "No answer": "لا توجد إجابة",
        "Top left": "العلوي الأيسر",
        "Top right": "العلوي الأيمن",
        "Bottom left": "السفلي الأيسر",
        "Bottom right": "السفلي الأيمن",
        "Too many errors for a reliable effect": "كثرة الأخطاء لا تسمح بتقدير موثوق للأثر"
    })
} satisfies TaskRuntimeCopyEntry
