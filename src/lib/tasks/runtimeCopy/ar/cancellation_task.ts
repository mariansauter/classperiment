import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, the sentence for
// too little room) verbatim in its du-form; the other screens, the
// resolution, the result view and the panel are drafted (for review)
export default {
    instructions: section({
        "Cross Out the Circles": "شطب الدوائر",
        // the specification's instruction, verbatim
        "Find all circles that are open at the top and tap or click them. Circles you have marked stay crossed out. Search as completely as you can. When you are done, choose “Done”. The field ends after one minute at the latest.": "ابحث عن كل الدوائر المفتوحة من الأعلى واضغط عليها. تبقى الدوائر التي ضغطت عليها مشطوبة. حاول ألا يفوتك أي هدف. عند الانتهاء، اضغط على «تم». ينتهي الحقل بعد دقيقة واحدة على الأكثر.",
        "Every new tap or click marks one circle; tapping it again does not remove the mark. In the two search fields there is no feedback. In a classroom session, the explanation and results appear after the instructor releases them.": "كل ضغطة جديدة تشطب دائرة واحدة، والضغط عليها مرة أخرى لا يزيل الشطب. لا توجد تغذية راجعة في حقلي البحث. في جلسة الصف، يظهر الشرح والنتائج بعد عرضها في المحاضرة.",
        "1 practice field (up to 30 s), then 2 search fields (up to 60 s each)": "حقول التدريب: 1 (حتى 30 ث)، ثم حقول البحث: 2 (حتى 60 ث لكل حقل)",
        // v0.20.9: the closed set (the specification's instruction with its own target) and the wide field
        "Find all closed circles (circles without a gap) and tap or click them. Circles you have marked stay crossed out. Search as completely as you can. When you are done, choose “Done”. The field ends after one minute at the latest.": "ابحث عن كل الدوائر المغلقة (الدوائر التي ليست فيها فتحة) واضغط عليها. تبقى الدوائر التي ضغطت عليها مشطوبة. حاول ألا يفوتك أي هدف. عند الانتهاء، اضغط على «تم». ينتهي الحقل بعد دقيقة واحدة على الأكثر.",
        "The search fields are wide. If you use a phone, turn it to landscape.": "حقلا البحث عرضيان. على الهاتف، ضع الجهاز في الوضع الأفقي."
    }),
    runner: section({
        // the preview on the instructions page
        "Target: open at the top": "الهدف: مفتوحة من الأعلى",
        "Target: closed": "الهدف: مغلقة",
        "Not a target": "ليست هدفًا",
        // the start screen
        "For this task you need a mouse, a touchpad, a pen or a touchscreen.": "تحتاج هذه المهمة إلى فأرة أو لوحة لمس أو قلم رقمي أو شاشة لمس.",
        "First a practice field with 12 circles (up to 30 s), then two search fields with 60 circles each (up to 60 s each). Every circle you tap or click stays crossed out.": "في البداية حقل تدريبي فيه 12 دائرة (حتى 30 ثانية)، ثم حقلا بحث في كل منهما 60 دائرة (حتى 60 ثانية لكل حقل). عند الضغط على دائرة تبقى مشطوبة.",
        // the specification's sentence for too little room, verbatim
        "The whole search field must be visible. Enlarge the window or turn your device.": "يجب أن يظهر حقل البحث كله على الشاشة. كبّر النافذة أو غيّر وضع الجهاز.",
        // v0.20.9: the closed set's target on the start screen; the wide field in a window higher than wide
        "The targets are the closed circles, the circles without a gap.": "الأهداف هي الدوائر المغلقة، أي الدوائر التي ليست فيها فتحة.",
        "The wide search field needs more width. Widen the window or turn your device to landscape.": "يحتاج حقل البحث العرضي إلى مساحة أعرض. وسّع النافذة أو ضع الجهاز في الوضع الأفقي.",
        "Start practice": "بدء التدريب",
        "Skip task": "تخطي المهمة",
        // the field
        "Practice": "تدريب",
        "Field ": "الحقل ",
        " of 2": " من 2",
        "Done": "تم",
        "Search field": "حقل البحث",
        "The time for this field is up.": "انتهى وقت هذا الحقل.",
        // the practice resolution
        "Resolution of the practice field": "الأهداف في حقل التدريب",
        " of 4 targets found": " من 4 (عدد الأهداف التي عُثر عليها)",
        "target found": "هدف عُثر عليه",
        "target left out": "هدف فائت",
        "circle marked without a target": "دائرة مشطوبة ليست هدفًا",
        "Continue": "متابعة",
        // the screens
        "Now two search fields follow, without feedback. Choose “Done” when you are finished; after 60 seconds a field ends by itself.": "يأتي الآن حقلا البحث، دون تغذية راجعة. اضغط على «تم» عند الانتهاء؛ وينتهي الحقل تلقائيًا بعد 60 ثانية.",
        "Start": "بدء",
        "Short break – about 5 seconds are recommended. Continue when you are ready.": "استراحة قصيرة، المدة المقترحة نحو 5 ثوانٍ. تابع متى شئت.",
        "Recommended pause: ": "الاستراحة المقترحة: ",
        "The practice field was interrupted for technical reasons (the page was in the background, or the window, the zoom or the orientation changed). The task goes on without the resolution.": "انقطع حقل التدريب لسبب تقني (كانت الصفحة في الخلفية، أو تغيّر حجم النافذة أو نسبة التكبير أو اتجاه الشاشة). تستمر المهمة دون عرض الأهداف.",
        "This field was interrupted for technical reasons (the page was in the background, or the window, the zoom or the orientation changed). It is not replaced.": "انقطع هذا الحقل لسبب تقني (كانت الصفحة في الخلفية، أو تغيّر حجم النافذة أو نسبة التكبير أو اتجاه الشاشة). لا يُعرض حقل بديل.",
        "Done. Thank you.": "انتهت المهمة. شكرًا لك."
    }),
    summary: section({
        // the colon that code puts after a number or a name ("Row 3, column 4: marked") is a text of
        // its own, so a language can write it with a space before it (French)
        ": ": ": ",
        "Cancellation task: visualizing search paths": "مهمة الشطب: إظهار مسارات البحث",
        "You skipped the task. Your participation is counted.": "تخطيت المهمة. تُحتسب مشاركتك.",
        "This run follows an earlier start on this device. It is counted apart and is not part of the class results.": "سبق بدء هذه المهمة على هذا الجهاز. تُحتسب هذه المشاركة على حدة ولا تدخل في نتائج الصف.",
        "Your hit share over both fields:": "نسبة الإصابة لديك في الحقلين معًا:",
        "% of the targets (both fields with equal weight).": "% من الأهداف (للحقلين الوزن نفسه).",
        "Only one field ended regularly. Its hit share:": "اكتمل حقل واحد فقط. نسبة الإصابة فيه:",
        "% of the 20 targets of that field. A summary over both fields needs two regularly ended fields.": "% من أهداف هذا الحقل وعددها 20. لا يُحسب ملخص للحقلين معًا إلا إذا اكتمل كلاهما.",
        "No field ended regularly, so there is no result for this run.": "لم يكتمل أي حقل، ولذلك لا توجد نتيجة لهذه المشاركة.",
        "You left out no target in either field. That is common in this task (a ceiling effect); what stays informative is the order of your selections.": "لم يفتك أي هدف في الحقلين. هذا شائع في هذه المهمة (تأثير السقف)، ومع ذلك يبقى ترتيب اختياراتك غنيًا بالمعلومات.",
        // v0.20.9: the closed set's false marks by gap
        "Circles you marked without a target:": "دوائر مشطوبة ليست أهدافًا:",
        "open on the left,": "مفتوحة من اليسار،",
        "open on the right.": "مفتوحة من اليمين.",
        "The selection path shows the order of your selections, not your eye movements. These self-made fields are not a clinical test.": "يبيّن مسار الاختيار ترتيب اختياراتك، لا حركات عينيك. هذه الحقول من إعدادنا وليست اختبارًا سريريًا.",
        "Show larger": "عرض أكبر",
        "Show smaller": "عرض أصغر",
        // the legend of the path
        "first selection of a target": "أول اختيار لهدف",
        "circle marked without a target": "دائرة مشطوبة ليست هدفًا",
        "revisit": "إعادة ضغط",
        "target left out": "هدف فائت",
        // one field
        "Field ": "الحقل ",
        "This field was not reached.": "لم تصل المهمة إلى هذا الحقل.",
        "This field was interrupted for technical reasons and is not evaluated.": "انقطع هذا الحقل لسبب تقني، ولذلك لا يُحلل.",
        "Targets found": "أهداف عُثر عليها",
        "of 20": "من 20",
        "Targets left out": "أهداف فائتة",
        "left ": "يسار: ",
        " · right ": " · يمين: ",
        "Side measure": "مقياس الجهة",
        "left out on the left − on the right": "الفائتة على اليسار − الفائتة على اليمين",
        "Marked without a target": "علامات خاطئة",
        "of 40": "من 40",
        "Revisits": "مرات إعادة الضغط",
        "immediately ": "فورًا: ",
        " · later ": " · لاحقًا: ",
        "Presses beside the circles": "ضغطات خارج الدوائر",
        "Time": "المدة",
        "ended with “Done”": "انتهى بالضغط على «تم»",
        "ended after 60 s (no time to completion)": "انتهى بعد 60 ث (لا يُعرف زمن إتمام البحث)",
        "First search side": "جهة بداية البحث",
        "left": "يسار",
        "right": "يمين",
        "not determinable": "لا يمكن تحديدها",
        // the playback of the path
        "Step back": "خطوة إلى الوراء",
        "Step forward": "خطوة إلى الأمام",
        "Play": "تشغيل",
        "Pause": "إيقاف مؤقت",
        "Show all": "عرض الكل",
        "Step ": "الخطوة ",
        " of ": " من ",
        "Further presses not in the record:": "ضغطات أخرى غير مسجلة:",
        "All steps as a list": "جميع الخطوات في قائمة",
        "Row ": "السطر ",
        ", column ": "، العمود ",
        "target, first selection": "هدف، الاختيار الأول",
        "no target, marked": "ليست هدفًا، شُطبت",
        "revisit (immediately)": "إعادة ضغط (فورًا)",
        "revisit (later)": "إعادة ضغط (لاحقًا)",
        "beside the circles": "خارج الدوائر",
        // the panel "Cell map and search paths" (after the reveal)
        "No complete search fields yet.": "لا توجد حقول بحث مكتملة بعد.",
        "Cell map": "خريطة المواضع",
        // the cell map's table for screen readers ("Row " stands above)
        "Column ": "العمود ",
        "no target": "لا يوجد هدف",
        "For this summary, two regularly ended fields per person are needed.": "يتطلب هذا الملخص حقلين مكتملين لكل شخص.",
        "Share of the targets found at each grid position (%), over both fields of the persons with two regularly ended fields; n = the targets that stood there. Empty positions held no target.": "نسبة الأهداف التي عُثر عليها في كل موضع من الشبكة (%)، في حقلي كل شخص اكتمل لديه الحقلان؛ n = عدد الأهداف التي كانت في هذا الموضع. المواضع الفارغة لم يكن فيها هدف.",
        "Search paths (anonymous)": "مسارات البحث (مجهولة الهوية)",
        "Single search paths are offered from 3 persons with a regularly ended field.": "تُتاح المسارات الفردية عندما يكتمل حقل واحد على الأقل لدى 3 أشخاص أو أكثر.",
        // the choice of a path: the letters in a list, "Choose" first
        "Search path": "مسار البحث",
        "Choose": "اختيار",
        "Choose a search path to show it. Nothing is shown before.": "اختر مسار بحث لعرضه. لا يُعرض شيء قبل ذلك.",
        "This field did not end regularly.": "لم يكتمل هذا الحقل.",
        "The selection path shows the order of the selections, not eye movements.": "يبيّن مسار الاختيار ترتيب الاختيارات، لا حركات العينين.",
        // more than 60 persons (or very long logs): the paths beyond the cap
        "Not offered (the list is capped): ": "غير معروضة (طول القائمة محدود): "
    })
} satisfies TaskRuntimeCopyEntry
