import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    // the runner, the result and the panel take their texts from the
    // material in the device's language (mouselabSearchMaterials.ts);
    // these are the instructions and the preview, verbatim from the
    // specification (lower-case du).
    // tests/mouselabSearch.test.ts checks that no German table changes a
    // text of the German material
    instructions: section({
        "Choosing a room": "اختيار غرفة",
        "Imagine you are looking for a room in a shared flat. You are about to make four decisions between rooms. Each room has four details: rent per month in € (bills included), travel time to the university in minutes, room size in m² and light from 1 (dark) to 5 (very bright). The details are covered. Tap or click a field to uncover it; it stays open until you open another field. Look at as many or as few details as you like, then choose the room you would take. There is no right or wrong choice and no time limit. The rooms and amounts are made up.": "تخيّل أن عليك العثور على غرفة في سكن مشترك. في هذه المهمة أربعة قرارات لاختيار غرفة. لكل غرفة أربع معلومات: الإيجار الشهري باليورو (شامل الفواتير)، ومدة الطريق إلى الجامعة بالدقائق، ومساحة الغرفة بالمتر المربع، والإضاءة من 1 (مظلمة) إلى 5 (مضيئة جدًا). المعلومات مغطاة. اضغط على خانة لكشفها، وتبقى مفتوحة إلى أن تُفتح خانة أخرى. يمكنك الاطلاع على أي عدد من المعلومات، كثيرًا كان أو قليلًا. ثم اختر الغرفة المفضلة لديك. لا يوجد اختيار صحيح أو خاطئ، ولا يوجد حد زمني. الغرف والمبالغ افتراضية.",
        "Tap or click a grey field to see the detail; tapping it again closes it. Then choose the room's letter below and tap Save choice. With a keyboard: Tab takes you into the grid, the arrow keys move between fields, Enter or Space opens one.": "اضغط على خانة رمادية لرؤية المعلومة. الضغط عليها مرة ثانية يغلقها. ثم اختر حرف الغرفة في الأسفل واضغط على «حفظ الاختيار». بلوحة المفاتيح: المفتاح Tab للدخول إلى الجدول، مفاتيح الأسهم للانتقال بين الخانات، المفتاح Enter أو مفتاح المسافة لفتح خانة.",
        "How to respond": "طريقة الإجابة",
        "One practice round, then four decisions": "تدريب واحد، ثم أربعة قرارات"
    }),
    // the preview on the instructions page (the café board, Café A · Price open)
    runner: section({
        // the interface texts the material module holds (mouselabSearchMaterials.ts): German from here since v0.23; the details, values, places and questions stay material
        "First you practise with two cafés.": "تبدأ المهمة بتدريب قصير: الاختيار بين مقهيين.",
        "Start practice": "بدء التدريب",
        "Skip task": "تخطي المهمة",
        "Practice": "تدريب",
        "Tap or click a grey field to see the detail.": "اضغط على خانة رمادية لرؤية المعلومة.",
        "In practice: first open a field, then choose and save.": "في التدريب: افتح خانة أولًا، ثم اختر واحفظ.",
        "Save choice": "حفظ الاختيار",
        "The practice is over. Next come four decisions between rooms in a shared flat. The fields work as in the practice.": "انتهى التدريب. تأتي الآن أربعة قرارات لاختيار غرفة في سكن مشترك. تعمل الخانات كما في التدريب.",
        "Start the decisions": "بدء القرارات",
        "Decision 1 of 4": "القرار 1 من 4",
        "Decision 2 of 4": "القرار 2 من 4",
        "Decision 3 of 4": "القرار 3 من 4",
        "Decision 4 of 4": "القرار 4 من 4",
        "Grid with 2 rooms and four details. Arrow keys move between the fields, Enter or Space opens one.": "جدول (عدد الغرف: 2) فيه أربع معلومات عن كل غرفة. مفاتيح الأسهم للانتقال بين الخانات، المفتاح Enter أو مفتاح المسافة لفتح خانة.",
        "Grid with 5 rooms and four details. Arrow keys move between the fields, Enter or Space opens one.": "جدول (عدد الغرف: 5) فيه أربع معلومات عن كل غرفة. مفاتيح الأسهم للانتقال بين الخانات، المفتاح Enter أو مفتاح المسافة لفتح خانة.",
        "Grid with two cafés and two details. Arrow keys move between the fields, Enter or Space opens one.": "جدول بمقهيين فيه معلومتان عن كل مقهى. مفاتيح الأسهم للانتقال بين الخانات، المفتاح Enter أو مفتاح المسافة لفتح خانة.",
        "Done – thank you! Your choices have been saved.": "انتهت المهمة، شكرًا لك! حُفظت اختياراتك.",
        "End task": "إنهاء المهمة",
        "End the task? Your choices so far will then not count towards the class result.": "إنهاء المهمة؟ لن تُحتسب اختياراتك السابقة في نتيجة الصف.",
        "Keep going": "متابعة",
        "End": "إنهاء"
    }),
    // the interface texts the material module holds (mouselabSearchMaterials.ts): German from here since v0.23; the details, values, places and questions stay material
    summary: section({
        "Information search (Mouselab)": "البحث عن المعلومات (Mouselab)",
        "You skipped the task; there are no values.": "تخطيت المهمة، ولذلك لا توجد قيم.",
        "Fields opened with 2 rooms": "الخانات المفتوحة (عدد الغرف: 2)",
        "Fields opened with 5 rooms": "الخانات المفتوحة (عدد الغرف: 5)",
        "Difference 5 − 2 rooms": "الفرق (عدد الغرف: 5 − 2)",
        "Search index with 2 rooms": "مؤشر البحث (عدد الغرف: 2)",
        "Search index with 5 rooms": "مؤشر البحث (عدد الغرف: 5)",
        "Openings in total": "مجموع مرات الفتح",
        "points": "نقطة مئوية",
        "Your search in your first decision with five rooms": "بحثك في أول قرار بين خمس غرف",
        "Chosen: room A": "الغرفة المختارة: A",
        "Chosen: room B": "الغرفة المختارة: B",
        "Chosen: room C": "الغرفة المختارة: C",
        "Chosen: room D": "الغرفة المختارة: D",
        "Chosen: room E": "الغرفة المختارة: E",
        "The numbers show the order in which you first opened the fields. You did not open the grey fields.": "تبيّن الأرقام ترتيب فتح الخانات لأول مرة. الخانات الرمادية لم تُفتح.",
        "In at least one decision you chose without opening a field. Your values therefore do not count towards the class's main value; your decisions appear only in the table of search extent.": "في قرار واحد على الأقل اخترت دون فتح أي خانة. لذلك لا تُحتسب قيمك في القيمة الرئيسية للصف، وتظهر قراراتك في جدول مدى البحث فقط.",
        "You ended the task early. Your values do not count towards the class result.": "أنهيت المهمة مبكرًا. لا تُحتسب قيمك في نتيجة الصف.",
        "This was a repeat on the same device; it does not count towards the class result.": "كانت هذه إعادة للمهمة على الجهاز نفسه، ولذلك لا تُحتسب في نتيجة الصف.",
        "For every decision, what was saved is which fields you opened, in which order, for how long and with what (mouse, finger, pen or keyboard), how long the decision took, whether the page was hidden meanwhile and which room you chose; from the practice only the number of openings. The rooms were made up; there was no right choice.": "حُفظت لكل قرار المعلومات الآتية: الخانات التي فتحتها، وترتيب فتحها ومدته، والوسيلة المستخدمة (الفأرة أو الإصبع أو القلم أو لوحة المفاتيح)، ومدة القرار، وهل كانت الصفحة مخفية أثناءه، والغرفة التي اخترتها. ولم يُحفظ من التدريب سوى عدد مرات الفتح. الغرف افتراضية، ولم يكن بين الاختيارات اختيار صحيح.",
        "Board S1 (5 rooms)": "الجدول S1 (5 غرف)",
        "Board S2 (5 rooms)": "الجدول S2 (5 غرف)",
        "Board L1 (5 rooms)": "الجدول L1 (5 غرف)",
        "Board L2 (5 rooms)": "الجدول L2 (5 غرف)",
        "Room 1": "الغرفة 1",
        "Room 2": "الغرفة 2",
        "Room 3": "الغرفة 3",
        "Room 4": "الغرفة 4",
        "Room 5": "الغرفة 5",
        "chosen": "مختارة",
        "Share of persons who opened the field at least once; the positions were mixed for each person.": "نسبة الأشخاص الذين فتحوا الخانة مرة واحدة على الأقل. اختلف ترتيب المواضع عشوائيًا من شخص إلى آخر.",
        "No data yet.": "لا توجد بيانات بعد."
    }, {
        // a label glued to the index ("random order: +0.12")
        "random order: ": "ترتيب عشوائي: "
    })
} satisfies TaskRuntimeCopyEntry
