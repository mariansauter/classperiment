import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    // the problems, the cards, the closing question, the result and the
    // panel come from the material in the device's language
    // (wasonSelectionMaterials.ts); these are the instructions and the
    // preview, verbatim from the specification (lower-case du)
    instructions: section({
        "Four cards, one rule": "چهار کارت، یک قاعده",
        "You will see four cards and a rule, twice. Each time, think about which cards you would have to turn over to check the rule, and select exactly those. There is no time limit. Please work on your own, without searching the internet, and talk to others about it only after the shared explanation. Please stay on this page until you have finished. A short question follows at the end.": "دو بار چهار کارت و یک قاعده می‌بینید. هر بار فکر کنید که برای بررسی قاعده کدام کارت‌ها را باید برگردانید و دقیقاً همان‌ها را انتخاب کنید. محدودیت زمانی وجود ندارد. به‌تنهایی کار کنید، در اینترنت جست‌وجو نکنید و تا پیش از توضیح در کلاس درباره آن با دیگران صحبت نکنید. تا پایان کار در همین صفحه بمانید. در آخر یک پرسش کوتاه می‌آید.",
        "How to answer": "چگونه پاسخ دهید",
        "Tap or click the cards you want to select, then save your selection. You can deselect a card before saving.": "کارت‌هایی را که می‌خواهید انتخاب کنید لمس کنید یا روی آنها کلیک کنید و بعد انتخاب خود را ذخیره کنید. پیش از ذخیره می‌توانید انتخاب هر کارت را لغو کنید.",
        "Problems: 2 and one short question": "2 مسئله و یک پرسش کوتاه"
    }),
    // the preview on the instructions page
    runner: section({
        "Two rules, four cards each": "دو قاعده، هر کدام با چهار کارت",
        // the interface texts the material module holds (wasonSelectionMaterials.ts): German from here since v0.23; the problems' texts, the faces and the last question stay material
        "Problem 1 of 2": "مسئله 1 از 2",
        "Problem 2 of 2": "مسئله 2 از 2",
        "Tap or click a card to select it. Tap or click it again to deselect it.": "برای انتخاب هر کارت، آن را لمس کنید یا روی آن کلیک کنید. اگر دوباره این کار را بکنید، انتخاب لغو می‌شود.",
        "No card selected yet.": "هنوز کارتی انتخاب نشده است.",
        "selected": "انتخاب‌شده",
        "Save selection": "ذخیره انتخاب",
        "Skip this question": "صرف‌نظر کردن از این پرسش",
        "One last question": "یک پرسش آخر",
        "Save answer": "ذخیره پاسخ",
        "Your answers have been saved.": "پاسخ‌های شما ذخیره شد."
    }, {
        "Selected: ": "انتخاب‌شده: ",
        "Card: ": "کارت: ",
        "Card ": "کارت "
    }),
    // the interface texts the material module holds (wasonSelectionMaterials.ts): German from here since v0.23; the problems' texts, the faces and the last question stay material
    summary: section({
        "Letter rule": "قاعده حرف‌ها",
        "Drinks rule": "قاعده نوشیدنی‌ها",
        "Problem 1: letter rule": "مسئله 1: قاعده حرف‌ها",
        "Problem 2: drinks rule": "مسئله 2: قاعده نوشیدنی‌ها",
        "Must be turned over": "باید برگردانده شود",
        "if there is an odd number on the back, the rule is broken.": "اگر پشت آن عددی فرد باشد، قاعده نقض می‌شود.",
        "Not needed": "لازم نیست",
        "the rule says nothing about cards with a consonant.": "قاعده درباره کارت‌هایی که حرف بی‌صدا دارند چیزی نمی‌گوید.",
        "even a consonant behind the 4 does not break the rule.": "حتی اگر پشت 4 یک حرف بی‌صدا باشد، قاعده نقض نمی‌شود.",
        "if there is a vowel on the back, the rule is broken.": "اگر پشت آن حرفی صدادار باشد، قاعده نقض می‌شود.",
        "if the person is under 18, the rule is broken.": "اگر آن شخص کمتر از 18 سال داشته باشد، قاعده نقض می‌شود.",
        "someone who is not drinking beer cannot break this rule.": "کسی که آبجو نمی‌نوشد نمی‌تواند این قاعده را نقض کند.",
        "at 25 the person never breaks the rule, whatever they drink.": "شخص 25 ساله در هیچ حالتی قاعده را نقض نمی‌کند، هرچه بنوشد.",
        "if the person is drinking beer, the rule is broken.": "اگر آن شخص آبجو بنوشد، قاعده نقض می‌شود.",
        "Wason selection task": "تکلیف انتخاب ویسون",
        "You chose it.": "این کارت را انتخاب کردید.",
        "You did not choose it.": "این کارت را انتخاب نکردید.",
        "Matches the solution: yes": "مطابق پاسخ درست: بله",
        "Matches the solution: no": "مطابق پاسخ درست: خیر",
        "You skipped this question.": "از این پرسش صرف‌نظر کردید.",
        "This answer does not count in the class results because the page was left, or the screen was locked, for a longer time during the problem.": "این پاسخ در نتیجه کلاس به حساب نمی‌آید، چون هنگام حل مسئله برای مدتی طولانی از صفحه خارج شدید یا صفحه نمایش قفل بود.",
        "This answer does not count in the class results because the page was left, or the screen was locked, for a longer time during problem 1.": "این پاسخ در نتیجه کلاس به حساب نمی‌آید، چون هنگام حل مسئله 1 برای مدتی طولانی از صفحه خارج شدید یا صفحه نمایش قفل بود.",
        "Your answer on prior knowledge: ": "پاسخ شما درباره آشنایی قبلی: ",
        "Yes": "بله",
        "No": "خیر",
        "Not sure": "مطمئن نیستم",
        "skipped": "بی‌پاسخ",
        "Which cards can break the rule?": "کدام کارت‌ها ممکن است قاعده را نقض کنند؟",
        "Show solution": "نمایش پاسخ درست",
        "Hide solution": "پنهان کردن پاسخ درست",
        "Both rules have the same if-then form: if p, then q. Such a rule is broken only by a card with p on one side and not-q on the other. The drinks rule is also an obligation: the search is for rule breakers.": "هر دو قاعده یک صورت شرطی دارند: اگر p، آنگاه q. چنین قاعده‌ای را فقط کارتی نقض می‌کند که یک طرف آن p و طرف دیگرش نقیض q باشد. قاعده نوشیدنی‌ها علاوه بر این یک الزام است: باید دنبال کسانی گشت که قاعده را زیر پا گذاشته‌اند."
    }, {
        "Card: ": "کارت: ",
        "Card ": "کارت ",
        "Your selection: ": "انتخاب شما: ",
        " · Needed: ": " · لازم: "
    })
} satisfies TaskRuntimeCopyEntry
