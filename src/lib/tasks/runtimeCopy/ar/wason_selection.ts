import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    // the problems, the cards, the closing question, the result and the
    // panel come from the material in the device's language
    // (wasonSelectionMaterials.ts); these are the instructions and the
    // preview, verbatim from the specification (lower-case du)
    instructions: section({
        "Four cards, one rule": "أربع بطاقات وقاعدة واحدة",
        "You will see four cards and a rule, twice. Each time, think about which cards you would have to turn over to check the rule, and select exactly those. There is no time limit. Please work on your own, without searching the internet, and talk to others about it only after the shared explanation. Please stay on this page until you have finished. A short question follows at the end.": "تظهر أربع بطاقات وقاعدة، مرتين. فكّر في كل مرة: أي البطاقات يجب قلبها للتحقق من القاعدة؟ اختر هذه البطاقات وحدها. الوقت غير محدود. أجب بمفردك ودون البحث في الإنترنت، ولا تتحدث مع الآخرين عن المهمة إلا بعد الشرح في المحاضرة. ابقَ في هذه الصفحة حتى نهاية المهمة. في الختام سؤال قصير.",
        "How to answer": "طريقة الإجابة",
        "Tap or click the cards you want to select, then save your selection. You can deselect a card before saving.": "اضغط على البطاقات التي وقع عليها اختيارك، ثم احفظ الاختيار. يمكنك إلغاء اختيار أي بطاقة قبل الحفظ.",
        "Problems: 2 and one short question": "عدد المسائل: 2، ثم سؤال قصير"
    }),
    // the preview on the instructions page
    runner: section({
        "Two rules, four cards each": "قاعدتان، لكل منهما أربع بطاقات",
        // the interface texts the material module holds (wasonSelectionMaterials.ts): German from here since v0.23; the problems' texts, the faces and the last question stay material
        "Problem 1 of 2": "المسألة 1 من 2",
        "Problem 2 of 2": "المسألة 2 من 2",
        "Tap or click a card to select it. Tap or click it again to deselect it.": "اضغط على البطاقة لاختيارها. لإلغاء الاختيار، اضغط عليها مرة أخرى.",
        "No card selected yet.": "لم تُختر أي بطاقة بعد.",
        "selected": "مختارة",
        "Save selection": "حفظ الاختيار",
        "Skip this question": "تخطي هذا السؤال",
        "One last question": "سؤال أخير",
        "Save answer": "حفظ الإجابة",
        "Your answers have been saved.": "حُفظت إجاباتك."
    }, {
        "Selected: ": "البطاقات المختارة: ",
        "Card: ": "البطاقة: ",
        "Card ": "البطاقة "
    }),
    // the interface texts the material module holds (wasonSelectionMaterials.ts): German from here since v0.23; the problems' texts, the faces and the last question stay material
    summary: section({
        "Letter rule": "قاعدة الحروف",
        "Drinks rule": "قاعدة المشروبات",
        "Problem 1: letter rule": "المسألة 1: قاعدة الحروف",
        "Problem 2: drinks rule": "المسألة 2: قاعدة المشروبات",
        "Must be turned over": "يجب قلبها",
        "if there is an odd number on the back, the rule is broken.": "إذا كان على الوجه الآخر عدد فردي، فهذا يخالف القاعدة.",
        "Not needed": "لا حاجة إلى قلبها",
        "the rule says nothing about cards with a consonant.": "لا تقول القاعدة شيئًا عن البطاقات التي عليها حرف ساكن.",
        "even a consonant behind the 4 does not break the rule.": "حتى وجود حرف ساكن خلف العدد 4 لا يخالف القاعدة.",
        "if there is a vowel on the back, the rule is broken.": "إذا كان على الوجه الآخر حرف علة، فهذا يخالف القاعدة.",
        "if the person is under 18, the rule is broken.": "إذا كان عمر الشخص أقل من 18 سنة، فهذا يخالف القاعدة.",
        "someone who is not drinking beer cannot break this rule.": "من لا يشرب البيرة لا يمكن أن يخالف هذه القاعدة.",
        "at 25 the person never breaks the rule, whatever they drink.": "في عمر 25 سنة لا يخالف الشخص القاعدة أبدًا، مهما كان مشروبه.",
        "if the person is drinking beer, the rule is broken.": "إذا كان الشخص يشرب البيرة، فهذا يخالف القاعدة.",
        "Wason selection task": "مهمة الاختيار لواسون",
        "You chose it.": "هذه البطاقة ضمن اختيارك.",
        "You did not choose it.": "هذه البطاقة ليست ضمن اختيارك.",
        "Matches the solution: yes": "مطابق للحل: نعم",
        "Matches the solution: no": "مطابق للحل: لا",
        "You skipped this question.": "تخطيت هذا السؤال.",
        "This answer does not count in the class results because the page was left, or the screen was locked, for a longer time during the problem.": "لا تُحتسب هذه الإجابة في نتائج الصف، لأن الصفحة لم تكن ظاهرة أو كانت الشاشة مقفلة لمدة طويلة أثناء المسألة.",
        "This answer does not count in the class results because the page was left, or the screen was locked, for a longer time during problem 1.": "لا تُحتسب هذه الإجابة في نتائج الصف، لأن الصفحة لم تكن ظاهرة أو كانت الشاشة مقفلة لمدة طويلة أثناء المسألة 1.",
        "Your answer on prior knowledge: ": "إجابتك عن المعرفة السابقة: ",
        "Yes": "نعم",
        "No": "لا",
        "Not sure": "لا أعرف",
        "skipped": "تخطيت السؤال",
        "Which cards can break the rule?": "أي البطاقات يمكن أن تخالف القاعدة؟",
        "Show solution": "إظهار الحل",
        "Hide solution": "إخفاء الحل",
        "Both rules have the same if-then form: if p, then q. Such a rule is broken only by a card with p on one side and not-q on the other. The drinks rule is also an obligation: the search is for rule breakers.": "للقاعدتين الصيغة الشرطية نفسها: إذا كان p، فإن q. لا يخالف قاعدة كهذه إلا بطاقة على أحد وجهيها p وعلى الوجه الآخر نفي q. وتزيد قاعدة المشروبات على ذلك بأنها قاعدة إلزام: المطلوب فيها البحث عمّن يخالفها."
    }, {
        "Card: ": "البطاقة: ",
        "Card ": "البطاقة ",
        "Your selection: ": "اختيارك: ",
        " · Needed: ": " · المطلوب: "
    })
} satisfies TaskRuntimeCopyEntry
