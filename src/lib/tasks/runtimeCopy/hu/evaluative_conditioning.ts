import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, introduction, rating
// question, scale labels, the sentence before the ratings after,
// attribution question and options, buttons, "Keine Bewertung erfasst")
// verbatim in the du-form; the further screens as the decisions word
// them. The names and words of the material are never translated (they
// are no keys here).
export default {
    instructions: section({
        "Names and Impressions": "Nevek és benyomások",
        // the specification's introduction, verbatim
        "First you rate a few made-up names. Then names appear together with words. Watch the pairings carefully. Afterwards you rate the names again based on your personal impression. There is no right or wrong answer in these ratings.": "Először néhány kitalált nevet értékelsz. Ezután a nevek szavakkal együtt jelennek meg. Nézd figyelmesen a párosításokat. Végül újra értékeled a neveket a személyes benyomásod alapján. Ezeknél az értékeléseknél nincs helyes vagy hibás válasz.",
        "You answer with one of seven buttons from −3 (very unpleasant) to +3 (very pleasant), by tapping or clicking; with the keyboard use the arrow keys and Enter. You have at most 6 seconds for each name.": "Hét gomb egyikével válaszolsz, −3 (nagyon kellemetlen) és +3 (nagyon kellemes) között. Koppints vagy kattints a gombra, billentyűzeten pedig a nyílbillentyűket és az Enter billentyűt használd. Minden névre legfeljebb 6 másodperced van.",
        "Keep this page in front while the names and words are shown: if the page is hidden or another window comes to the front, the round ends. In a classroom session, the explanation and results appear after the instructor releases them.": "Tartsd ezt az oldalt előtérben, amíg a nevek és a szavak láthatók. Ha az oldal a háttérbe kerül, vagy egy másik ablak jelenik meg előtte, a forduló véget ér. Élő munkamenetben a magyarázat és az eredmények akkor jelennek meg, amikor az oktató megmutatja a kurzus eredményét.",
        "1 practice rating, 6 names, 48 pairings in two halves, the 6 names again, 12 words, 6 short questions": "1 gyakorló értékelés, 6 név, 48 párosítás két részben, újra a 6 név, 12 szó, 6 rövid kérdés"
    }),
    runner: section({
        "Names and Impressions": "Nevek és benyomások",
        "First you rate a few made-up names. Then names appear together with words. Watch the pairings carefully. Afterwards you rate the names again based on your personal impression. There is no right or wrong answer in these ratings.": "Először néhány kitalált nevet értékelsz. Ezután a nevek szavakkal együtt jelennek meg. Nézd figyelmesen a párosításokat. Végül újra értékeled a neveket a személyes benyomásod alapján. Ezeknél az értékeléseknél nincs helyes vagy hibás válasz.",
        // the specification's buttons
        "Start rating": "Értékelés indítása",
        "Start pairings": "Párosítások indítása",
        "Continue": "Tovább",
        "Skip task": "Feladat kihagyása",
        "Pairings: part ": "Párosítások, rész: ",
        " of 2": " / 2",
        "Name ": "Név: ",
        " of 6": " / 6",
        "Word ": "Szó: ",
        " of 12": " / 12",
        "Question ": "Kérdés: ",
        // the specification's question and scale labels
        "How pleasant does this name seem to you?": "Mennyire kellemes számodra ez a név?",
        "very unpleasant": "nagyon kellemetlen",
        "neutral": "semleges",
        "very pleasant": "nagyon kellemes",
        // the word check (the decisions' wording)
        "How pleasant does this word seem to you?": "Mennyire kellemes számodra ez a szó?",
        // the specification's attribution question and options
        "Which words appeared most often with this name?": "Milyen szavak jelentek meg a leggyakrabban ezzel a névvel?",
        "pleasant words": "kellemes szavak",
        "unpleasant words": "kellemetlen szavak",
        "neutral words": "semleges szavak",
        "don't know": "nem tudom",
        // the specification's timeout hint; the questions' own variant
        "No rating recorded": "Nincs rögzített értékelés",
        "No answer recorded": "Nincs rögzített válasz",
        // the practice rating
        "Practice rating: this name does not appear again.": "Gyakorló értékelés: ez a név később nem fordul elő.",
        "With the keyboard: arrow keys, then Enter.": "Billentyűzettel: nyílbillentyűk, majd Enter.",
        "Recorded: ": "Rögzítve: ",
        "In the ratings that follow, your first choice counts, as it did here; you have at most 6 seconds for each name.": "A következő értékeléseknél is az első választásod számít, ahogy itt; minden névre legfeljebb 6 másodperced van.",
        // the screens between the parts (the decisions' wording)
        "In a moment, names appear together with words. Watch the pairings carefully.": "Mindjárt nevek jelennek meg szavakkal együtt. Nézd figyelmesen a párosításokat.",
        "Keep this page in front while the pairings run (about one minute per half); otherwise the round ends.": "Tartsd ezt az oldalt előtérben, amíg a párosítások tartanak (részenként körülbelül egy perc), különben a forduló véget ér.",
        "Short break. When you are ready, press “Continue”.": "Rövid szünet. Ha készen állsz, nyomd meg a „Tovább” gombot.",
        // the specification's sentence before the ratings after, verbatim
        "How pleasant do the names seem to you now? Rate each name based on your current impression.": "Mennyire kellemesek számodra most a nevek? Mindegyiket a mostani benyomásod szerint értékeld.",
        "To finish, you rate single words on the same scale.": "Befejezésül néhány szót is értékelsz ugyanezen a skálán.",
        "Last, a few short questions about the pairings.": "Végül néhány rövid kérdés következik a párosításokról.",
        // a hidden page or another window during a rating
        "The task paused because the page was in the background or another window was in front.": "A feladat szünetel, mert az oldal a háttérbe került, vagy egy másik ablak volt előtérben.",
        "This rating will be shown again.": "Ez az értékelés újra megjelenik.",
        "This question will be shown again.": "Ez a kérdés újra megjelenik.",
        "This rating is not counted.": "Ez az értékelés nem számít.",
        "This question is not counted.": "Ez a kérdés nem számít.",
        "Continue when you are ready.": "Folytasd, ha készen állsz.",
        // an interrupted pairing phase
        "Round interrupted": "A forduló megszakadt",
        "During the pairings the page was hidden, another window came to the front or the view changed. This round is saved as interrupted and is not part of the class results; the pairings are not shown again.": "A párosítások közben az oldal a háttérbe került, egy másik ablak jelent meg előtte, vagy megváltozott a nézet. Ezt a fordulót megszakadtként mentjük, és nem számít bele a kurzus eredményébe; a párosítások nem jelennek meg újra.",
        "Done. Thank you.": "Kész. Köszönjük."
    }),
    summary: section({
        "Evaluative conditioning: names and word pairings": "Evaluatív kondicionálás: nevek és szavak párosítása",
        "Round interrupted: during the pairings the page was hidden, another window came to the front or the view changed. This round is not evaluated and is not part of the class results.": "A forduló megszakadt: a párosítások közben az oldal a háttérbe került, egy másik ablak jelent meg előtte, vagy megváltozott a nézet. Ezt a fordulót nem értékeljük ki, és nem számít bele a kurzus eredményébe.",
        "You skipped the task.": "Kihagytad a feladatot.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "Ezen az eszközön ez a feladat már korábban is elindult. A mostani válaszaid külön számítanak, és nem részei a kurzus eredményének.",
        "Your difference: pleasantly − unpleasantly paired names": "A különbség nálad: kellemes − kellemetlen szavakkal párosított nevek",
        "scale points": "skálapont",
        "change after minus before, mean of the two names in each group": "változás: utána − előtte, csoportonként a két név átlaga",
        "Names paired with pleasant words": "Kellemes szavakkal párosított nevek",
        "Names paired with unpleasant words": "Kellemetlen szavakkal párosított nevek",
        "Names paired with neutral words": "Semleges szavakkal párosított nevek",
        "mean change": "átlagos változás",
        // the specification's empty text, verbatim
        "For the before-and-after comparison, ratings of the same names are missing.": "Az előtte–utána összehasonlításhoz hiányoznak értékelések ugyanazokról a nevekről.",
        "Your names": "A látott nevek",
        "Name": "Név",
        "Paired with": "Párosítás",
        "Before": "Előtte",
        "After": "Utána",
        "Change": "Változás",
        "pleasant words": "kellemes szavak",
        "unpleasant words": "kellemetlen szavak",
        "neutral words": "semleges szavak",
        "Ratings from −3 (very unpleasant) to +3 (very pleasant); — no valid rating.": "Értékelések −3 (nagyon kellemetlen) és +3 (nagyon kellemes) között; „—”: nincs érvényes értékelés.",
        // a run without a pairing for every name: the ratings before, no word groups
        "Your ratings of the names": "Így értékelted a neveket",
        "The pairings did not run for every name, so the names are shown without word groups.": "Nem minden névnél futottak le a párosítások, ezért a nevek itt szócsoport nélkül szerepelnek.",
        "Rating": "Értékelés",
        "Your word ratings": "Így értékelted a szavakat",
        "Pleasant words": "Kellemes szavak",
        "Unpleasant words": "Kellemetlen szavak",
        "Neutral words": "Semleges szavak",
        "The mean of the four words of a group, with at least three of them rated.": "Egy csoport négy szavának átlaga, ha legalább hármat értékeltél közülük.",
        "Which words appeared most often with each name?": "Milyen szavak jelentek meg a leggyakrabban az egyes nevekkel?",
        "Your answer": "A válaszod",
        "pleasant": "kellemes",
        "unpleasant": "kellemetlen",
        "neutral": "semleges",
        "don't know": "nem tudom",
        "no answer in time": "nem érkezett válasz időben",
        "not counted (interruption)": "nem számít (megszakadt)",
        "No rating in time: ": "Nem érkezett értékelés időben: ",
        " of 12 names, ": " / 12 név, ",
        " of 12 words; questions without an answer in time: ": " / 12 szó; időben meg nem válaszolt kérdések: ",
        " of 6.": " / 6.",
        "A positive difference means that the names paired with pleasant words gained more in your ratings than the names paired with unpleasant words. With two names per group a single run varies a lot; the class comparison says more. This short task allows no judgement about individual persons.": "A pozitív különbség azt jelenti, hogy a kellemes szavakkal párosított nevek többet javultak az értékeléseidben, mint a kellemetlen szavakkal párosítottak. Csoportonként két név mellett egy-egy résztvevő értéke erősen ingadozik; a kurzus összesített eredménye többet mond. Ebből a rövid feladatból egyes emberekről nem lehet ítéletet mondani."
    })
} satisfies TaskRuntimeCopyEntry
