import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    // the runner, the result and the panel take their texts from the
    // material in the device's language (mouselabSearchMaterials.ts);
    // these are the instructions and the preview, verbatim from the
    // specification (lower-case du).
    // tests/mouselabSearch.test.ts checks that no German table changes a
    // text of the German material
    instructions: section({
        "Choosing a room": "انتخاب اتاق",
        "Imagine you are looking for a room in a shared flat. You are about to make four decisions between rooms. Each room has four details: rent per month in € (bills included), travel time to the university in minutes, room size in m² and light from 1 (dark) to 5 (very bright). The details are covered. Tap or click a field to uncover it; it stays open until you open another field. Look at as many or as few details as you like, then choose the room you would take. There is no right or wrong choice and no time limit. The rooms and amounts are made up.": "تصور کنید در یک آپارتمان مشترک دانشجویی دنبال اتاق می‌گردید. چهار بار بین چند اتاق تصمیم می‌گیرید. برای هر اتاق چهار مشخصه هست: اجاره ماهانه به یورو (همراه با قبض‌ها)، فاصله تا دانشگاه به دقیقه، اندازه اتاق به متر مربع و نور از 1 (تاریک) تا 5 (بسیار روشن). مشخصات پوشیده است. برای باز کردن هر کادر، آن را لمس یا کلیک کنید؛ کادر باز می‌ماند تا وقتی که کادر دیگری را باز کنید. هر تعداد از مشخصات را که می‌خواهید ببینید، زیاد یا کم، و بعد اتاقی را انتخاب کنید که خودتان می‌گرفتید. انتخاب درست یا نادرست وجود ندارد و محدودیت زمانی هم نیست. اتاق‌ها و مبلغ‌ها ساختگی است.",
        "Tap or click a grey field to see the detail; tapping it again closes it. Then choose the room's letter below and tap Save choice. With a keyboard: Tab takes you into the grid, the arrow keys move between fields, Enter or Space opens one.": "برای دیدن هر مشخصه، کادر خاکستری آن را لمس یا کلیک کنید؛ اگر دوباره همان کادر را لمس کنید، بسته می‌شود. بعد در پایین، حرف اتاق را انتخاب کنید و «ذخیره انتخاب» را بزنید. با صفحه‌کلید: با کلید Tab وارد جدول می‌شوید، با کلیدهای جهت بین کادرها جابه‌جا می‌شوید و با کلید Enter یا کلید فاصله (Space) یک کادر را باز می‌کنید.",
        "How to respond": "چگونه پاسخ دهید",
        "One practice round, then four decisions": "یک تمرین، بعد چهار تصمیم"
    }),
    // the preview on the instructions page (the café board, Café A · Price open)
    runner: section({
        // the interface texts the material module holds (mouselabSearchMaterials.ts): German from here since v0.23; the details, values, places and questions stay material
        "First you practise with two cafés.": "ابتدا با دو کافه تمرین می‌کنید.",
        "Start practice": "شروع تمرین",
        "Skip task": "صرف‌نظر کردن از تکلیف",
        "Practice": "تمرین",
        "Tap or click a grey field to see the detail.": "برای دیدن هر مشخصه، کادر خاکستری آن را لمس یا کلیک کنید.",
        "In practice: first open a field, then choose and save.": "در تمرین: اول یک کادر را باز کنید، بعد انتخاب و ذخیره کنید.",
        "Save choice": "ذخیره انتخاب",
        "The practice is over. Next come four decisions between rooms in a shared flat. The fields work as in the practice.": "تمرین تمام شد. حالا چهار تصمیم بین چند اتاق در یک آپارتمان مشترک می‌آید. کادرها مثل تمرین کار می‌کنند.",
        "Start the decisions": "شروع تصمیم‌ها",
        "Decision 1 of 4": "تصمیم 1 از 4",
        "Decision 2 of 4": "تصمیم 2 از 4",
        "Decision 3 of 4": "تصمیم 3 از 4",
        "Decision 4 of 4": "تصمیم 4 از 4",
        "Grid with 2 rooms and four details. Arrow keys move between the fields, Enter or Space opens one.": "جدول با 2 اتاق و چهار مشخصه. با کلیدهای جهت بین کادرها جابه‌جا می‌شوید و با کلید Enter یا کلید فاصله (Space) یک کادر را باز می‌کنید.",
        "Grid with 5 rooms and four details. Arrow keys move between the fields, Enter or Space opens one.": "جدول با 5 اتاق و چهار مشخصه. با کلیدهای جهت بین کادرها جابه‌جا می‌شوید و با کلید Enter یا کلید فاصله (Space) یک کادر را باز می‌کنید.",
        "Grid with two cafés and two details. Arrow keys move between the fields, Enter or Space opens one.": "جدول با دو کافه و دو مشخصه. با کلیدهای جهت بین کادرها جابه‌جا می‌شوید و با کلید Enter یا کلید فاصله (Space) یک کادر را باز می‌کنید.",
        "Done – thank you! Your choices have been saved.": "تمام شد، متشکریم! انتخاب‌های شما ذخیره شد.",
        "End task": "پایان دادن به تکلیف",
        "End the task? Your choices so far will then not count towards the class result.": "تکلیف پایان یابد؟ در این صورت انتخاب‌های شما تا اینجا در نتیجه کلاس به حساب نمی‌آید.",
        "Keep going": "ادامه تکلیف",
        "End": "پایان"
    }),
    // the interface texts the material module holds (mouselabSearchMaterials.ts): German from here since v0.23; the details, values, places and questions stay material
    summary: section({
        "Information search (Mouselab)": "جست‌وجوی اطلاعات (Mouselab)",
        "You skipped the task; there are no values.": "از این تکلیف صرف‌نظر کردید؛ مقداری برای نمایش نیست.",
        "Fields opened with 2 rooms": "کادرهای بازشده با 2 اتاق",
        "Fields opened with 5 rooms": "کادرهای بازشده با 5 اتاق",
        "Difference 5 − 2 rooms": "تفاوت: 5 اتاق منهای 2 اتاق",
        "Search index with 2 rooms": "شاخص جست‌وجو با 2 اتاق",
        "Search index with 5 rooms": "شاخص جست‌وجو با 5 اتاق",
        "Openings in total": "تعداد کل باز کردن‌ها",
        "points": "واحد درصد",
        "Your search in your first decision with five rooms": "جست‌وجوی شما در اولین تصمیم با پنج اتاق",
        "Chosen: room A": "انتخاب شما: اتاق A",
        "Chosen: room B": "انتخاب شما: اتاق B",
        "Chosen: room C": "انتخاب شما: اتاق C",
        "Chosen: room D": "انتخاب شما: اتاق D",
        "Chosen: room E": "انتخاب شما: اتاق E",
        "The numbers show the order in which you first opened the fields. You did not open the grey fields.": "عددها نشان می‌دهد که کادرها را نخستین بار به چه ترتیبی باز کردید. کادرهای خاکستری را باز نکردید.",
        "In at least one decision you chose without opening a field. Your values therefore do not count towards the class's main value; your decisions appear only in the table of search extent.": "دست‌کم در یک تصمیم، بدون باز کردن هیچ کادری انتخاب کردید. به همین دلیل مقدارهای شما در مقدار اصلی کلاس به حساب نمی‌آید؛ تصمیم‌های شما فقط در جدول میزان جست‌وجو آمده است.",
        "You ended the task early. Your values do not count towards the class result.": "تکلیف را زودتر پایان دادید. مقدارهای شما در نتیجه کلاس به حساب نمی‌آید.",
        "This was a repeat on the same device; it does not count towards the class result.": "این تکلیف پیش‌تر هم روی این دستگاه انجام شده است؛ این اجرا در نتیجه کلاس به حساب نمی‌آید.",
        "For every decision, what was saved is which fields you opened, in which order, for how long and with what (mouse, finger, pen or keyboard), how long the decision took, whether the page was hidden meanwhile and which room you chose; from the practice only the number of openings. The rooms were made up; there was no right choice.": "برای هر تصمیم این اطلاعات ذخیره شد: کدام کادرها را به چه ترتیبی، چه مدت و با چه وسیله‌ای (ماوس، انگشت، قلم یا صفحه‌کلید) باز کردید، تصمیم چقدر طول کشید، آیا صفحه در این مدت پنهان بود و کدام اتاق را انتخاب کردید. از تمرین فقط تعداد باز کردن‌ها ذخیره شد. اتاق‌ها ساختگی بود و انتخاب درستی وجود نداشت.",
        "Board S1 (5 rooms)": "جدول S1 (5 اتاق)",
        "Board S2 (5 rooms)": "جدول S2 (5 اتاق)",
        "Board L1 (5 rooms)": "جدول L1 (5 اتاق)",
        "Board L2 (5 rooms)": "جدول L2 (5 اتاق)",
        "Room 1": "اتاق 1",
        "Room 2": "اتاق 2",
        "Room 3": "اتاق 3",
        "Room 4": "اتاق 4",
        "Room 5": "اتاق 5",
        "chosen": "انتخاب‌شده",
        "Share of persons who opened the field at least once; the positions were mixed for each person.": "درصد شرکت‌کنندگانی که کادر را دست‌کم یک بار باز کردند؛ جای کادرها برای هر نفر به‌طور تصادفی عوض شده بود.",
        "No data yet.": "هنوز داده‌ای نیست."
    }, {
        // a label glued to the index ("random order: +0.12")
        "random order: ": "ترتیب تصادفی: "
    })
} satisfies TaskRuntimeCopyEntry
