import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    // the problems, the cards, the closing question, the result and the
    // panel come from the material in the device's language
    // (wasonSelectionMaterials.ts); these are the instructions and the
    // preview, verbatim from the specification (lower-case du)
    instructions: section({
        "Four cards, one rule": "Négy kártya, egy szabály",
        "You will see four cards and a rule, twice. Each time, think about which cards you would have to turn over to check the rule, and select exactly those. There is no time limit. Please work on your own, without searching the internet, and talk to others about it only after the shared explanation. Please stay on this page until you have finished. A short question follows at the end.": "Kétszer látsz négy kártyát és egy szabályt. Mindkétszer gondold végig, mely kártyákat kellene megfordítanod, hogy ellenőrizd a szabályt, és pontosan azokat válaszd ki. Nincs időkorlát. Dolgozz egyedül, ne keress az interneten, és csak a közös megbeszélés után beszélj róla másokkal. Maradj ezen az oldalon, amíg el nem készülsz. A végén egy rövid kérdés következik.",
        "How to answer": "Így válaszolj",
        "Tap or click the cards you want to select, then save your selection. You can deselect a card before saving.": "Koppints vagy kattints azokra a kártyákra, amelyeket ki szeretnél választani, majd mentsd el a választásodat. Mentés előtt még megszüntetheted egy kártya kijelölését.",
        "Problems: 2 and one short question": "2 feladat és egy rövid kérdés"
    }),
    // the preview on the instructions page
    runner: section({
        "Two rules, four cards each": "Két szabály, mindkettőhöz négy kártya",
        // the interface texts the material module holds (wasonSelectionMaterials.ts): German from here since v0.23; the problems' texts, the faces and the last question stay material
        "Problem 1 of 2": "Feladat: 1 / 2",
        "Problem 2 of 2": "Feladat: 2 / 2",
        "Tap or click a card to select it. Tap or click it again to deselect it.": "Koppints vagy kattints egy kártyára, ha ki szeretnéd választani. Ha még egyszer megnyomod, megszűnik a kijelölés.",
        "No card selected yet.": "Még nem választottál ki kártyát.",
        "selected": "kiválasztva",
        "Save selection": "Választás mentése",
        "Skip this question": "Kérdés kihagyása",
        "One last question": "Még egy utolsó kérdés",
        "Save answer": "Válasz mentése",
        "Your answers have been saved.": "A válaszaidat elmentettük."
    }, {
        "Selected: ": "Kiválasztva: ",
        "Card: ": "Kártya: ",
        "Card ": "Kártya: "
    }),
    // the interface texts the material module holds (wasonSelectionMaterials.ts): German from here since v0.23; the problems' texts, the faces and the last question stay material
    summary: section({
        "Letter rule": "Betűszabály",
        "Drinks rule": "Italszabály",
        "Problem 1: letter rule": "1. feladat: betűszabály",
        "Problem 2: drinks rule": "2. feladat: italszabály",
        "Must be turned over": "Meg kell fordítani",
        "if there is an odd number on the back, the rule is broken.": "ha páratlan szám van a hátoldalán, a szabály sérül.",
        "Not needed": "Nem szükséges",
        "the rule says nothing about cards with a consonant.": "a mássalhangzós kártyákról a szabály semmit nem mond.",
        "even a consonant behind the 4 does not break the rule.": "a 4 hátoldalán mássalhangzó is állhat, az sem sérti a szabályt.",
        "if there is a vowel on the back, the rule is broken.": "ha magánhangzó van a hátoldalán, a szabály sérül.",
        "if the person is under 18, the rule is broken.": "ha az illető 18 évnél fiatalabb, a szabály sérül.",
        "someone who is not drinking beer cannot break this rule.": "aki nem sört iszik, nem szegheti meg ezt a szabályt.",
        "at 25 the person never breaks the rule, whatever they drink.": "25 évesen az illető bármit ihat, soha nem szegi meg a szabályt.",
        "if the person is drinking beer, the rule is broken.": "ha az illető sört iszik, a szabály sérül.",
        "Wason selection task": "Wason-féle szelekciós feladat",
        "You chose it.": "Kiválasztottad.",
        "You did not choose it.": "Nem választottad ki.",
        "Matches the solution: yes": "Egyezik a megoldással: igen",
        "Matches the solution: no": "Egyezik a megoldással: nem",
        "You skipped this question.": "Ezt a kérdést kihagytad.",
        "This answer does not count in the class results because the page was left, or the screen was locked, for a longer time during the problem.": "Ez a válasz nem számít bele a kurzus eredményébe, mert a feladat közben hosszabb időre elhagytad az oldalt, vagy zárolva volt a képernyő.",
        "This answer does not count in the class results because the page was left, or the screen was locked, for a longer time during problem 1.": "Ez a válasz nem számít bele a kurzus eredményébe, mert az 1. feladat közben hosszabb időre elhagytad az oldalt, vagy zárolva volt a képernyő.",
        "Your answer on prior knowledge: ": "A válaszod arra, hogy ismertél-e már ilyen feladatot: ",
        "Yes": "Igen",
        "No": "Nem",
        "Not sure": "Nem tudom biztosan",
        "skipped": "kihagyva",
        "Which cards can break the rule?": "Mely kártyák sérthetik meg a szabályt?",
        "Show solution": "Megoldás megmutatása",
        "Hide solution": "Megoldás elrejtése",
        "Both rules have the same if-then form: if p, then q. Such a rule is broken only by a card with p on one side and not-q on the other. The drinks rule is also an obligation: the search is for rule breakers.": "Mindkét szabálynak ugyanaz a ha–akkor formája: ha p, akkor q. Az ilyen szabályt csak az a kártya sérti meg, amelynek az egyik oldalán p, a másikon nem-q áll. Az italszabály emellett előírás is: a szabályszegőket keressük."
    }, {
        "Card: ": "Kártya: ",
        "Card ": "Kártya: ",
        "Your selection: ": "A választásod: ",
        " · Needed: ": " · Szükséges: "
    })
} satisfies TaskRuntimeCopyEntry
