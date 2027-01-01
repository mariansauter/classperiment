import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    // the problems, the cards, the closing question, the result and the
    // panel come from the material in the device's language
    // (wasonSelectionMaterials.ts); these are the instructions and the
    // preview, verbatim from the specification (lower-case du)
    instructions: section({
        "Four cards, one rule": "Dört kart, bir kural",
        "You will see four cards and a rule, twice. Each time, think about which cards you would have to turn over to check the rule, and select exactly those. There is no time limit. Please work on your own, without searching the internet, and talk to others about it only after the shared explanation. Please stay on this page until you have finished. A short question follows at the end.": "Ekranda iki kez dört kart ve bir kural görünür. Her seferinde, kuralı kontrol etmek için hangi kartları çevirmeniz gerektiğini düşünün ve yalnızca bu kartları seçin. Süre sınırı yok. Tek başınıza çalışın, internette arama yapmayın ve görev hakkında başkalarıyla ancak derste yapılacak açıklamadan sonra konuşun. Bitirene kadar bu sayfada kalın. En sonda kısa bir soru var.",
        "How to answer": "Nasıl yanıt verilir?",
        "Tap or click the cards you want to select, then save your selection. You can deselect a card before saving.": "Seçmek istediğiniz kartlara dokunun ya da tıklayın, sonra seçiminizi kaydedin. Kaydetmeden önce bir kartın seçimini kaldırabilirsiniz.",
        "Problems: 2 and one short question": "2 problem ve kısa bir soru"
    }),
    // the preview on the instructions page
    runner: section({
        "Two rules, four cards each": "İki kural, her birinde dört kart",
        // the interface texts the material module holds (wasonSelectionMaterials.ts): German from here since v0.23; the problems' texts, the faces and the last question stay material
        "Problem 1 of 2": "Problem 1 / 2",
        "Problem 2 of 2": "Problem 2 / 2",
        "Tap or click a card to select it. Tap or click it again to deselect it.": "Seçmek için karta dokunun ya da tıklayın. Seçimi kaldırmak için yeniden dokunun ya da tıklayın.",
        "No card selected yet.": "Henüz kart seçilmedi.",
        "selected": "seçildi",
        "Save selection": "Seçimi kaydet",
        "Skip this question": "Bu soruyu atla",
        "One last question": "Son bir soru",
        "Save answer": "Yanıtı kaydet",
        "Your answers have been saved.": "Yanıtlarınız kaydedildi."
    }, {
        "Selected: ": "Seçilen: ",
        "Card: ": "Kart: ",
        "Card ": "Kart "
    }),
    // the interface texts the material module holds (wasonSelectionMaterials.ts): German from here since v0.23; the problems' texts, the faces and the last question stay material
    summary: section({
        "Letter rule": "Harf kuralı",
        "Drinks rule": "İçecek kuralı",
        "Problem 1: letter rule": "1. problem: harf kuralı",
        "Problem 2: drinks rule": "2. problem: içecek kuralı",
        "Must be turned over": "Çevrilmesi gerekir",
        "if there is an odd number on the back, the rule is broken.": "Arkasında tek sayı varsa kural bozulur.",
        "Not needed": "Gerekli değil",
        "the rule says nothing about cards with a consonant.": "Kural, sessiz harfli kartlar hakkında bir şey söylemez.",
        "even a consonant behind the 4 does not break the rule.": "4 sayısının arkasında sessiz harf olsa bile kural bozulmaz.",
        "if there is a vowel on the back, the rule is broken.": "Arkasında sesli harf varsa kural bozulur.",
        "if the person is under 18, the rule is broken.": "Kişi 18 yaşından küçükse kural çiğnenmiş olur.",
        "someone who is not drinking beer cannot break this rule.": "Bira içmeyen biri bu kuralı çiğneyemez.",
        "at 25 the person never breaks the rule, whatever they drink.": "25 yaşındaki kişi, ne içerse içsin kuralı çiğnemez.",
        "if the person is drinking beer, the rule is broken.": "Kişi bira içiyorsa kural çiğnenmiş olur.",
        "Wason selection task": "Wason seçim görevi",
        "You chose it.": "Bu kartı seçtiniz.",
        "You did not choose it.": "Bu kartı seçmediniz.",
        "Matches the solution: yes": "Çözümle uyuşuyor: evet",
        "Matches the solution: no": "Çözümle uyuşuyor: hayır",
        "You skipped this question.": "Bu soruyu atladınız.",
        "This answer does not count in the class results because the page was left, or the screen was locked, for a longer time during the problem.": "Problem sırasında sayfadan uzun süre ayrıldığınız ya da ekran kilitlendiği için bu yanıt sınıf sonucuna dâhil edilmez.",
        "This answer does not count in the class results because the page was left, or the screen was locked, for a longer time during problem 1.": "1. problem sırasında sayfadan uzun süre ayrıldığınız ya da ekran kilitlendiği için bu yanıt sınıf sonucuna dâhil edilmez.",
        "Your answer on prior knowledge: ": "Bu görevi önceden bilip bilmediğiniz sorusuna yanıtınız: ",
        "Yes": "Evet",
        "No": "Hayır",
        "Not sure": "Emin değilim",
        "skipped": "atlandı",
        "Which cards can break the rule?": "Hangi kartlar kuralı bozabilir?",
        "Show solution": "Çözümü göster",
        "Hide solution": "Çözümü gizle",
        "Both rules have the same if-then form: if p, then q. Such a rule is broken only by a card with p on one side and not-q on the other. The drinks rule is also an obligation: the search is for rule breakers.": "İki kural da aynı “ise” yapısındadır: p ise q. Böyle bir kuralı yalnızca bir yüzü p, diğer yüzü “q değil” olan kart bozar. İçecek kuralı aynı zamanda bir yükümlülüktür: Kuralı çiğneyenler aranır."
    }, {
        "Card: ": "Kart: ",
        "Card ": "Kart ",
        "Your selection: ": "Seçiminiz: ",
        " · Needed: ": " · Gerekli: "
    })
} satisfies TaskRuntimeCopyEntry
