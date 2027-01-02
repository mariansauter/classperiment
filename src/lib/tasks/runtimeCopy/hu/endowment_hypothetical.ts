import { section, type TaskRuntimeCopyEntry } from "../types"

// Since v0.23 the interface texts of endowmentHypotheticalMaterials.ts come
// from here (the English variant's texts are the keys); the introduction, the
// object, the roles, the price prompt and the answers to choose from, the
// role question and the awareness question stay material
export default {
    instructions: section({
        "An object and its price": "Egy tárgy és az ára"
    }),
    runner: section({
        "Drawing: an upright dark grey A5 notebook with a darker spine on the left and a light grey page edge on the right": "Rajz: álló, sötétszürke, A5-ös jegyzetfüzet, bal oldalon sötétebb gerinccel, jobb oldalon világosszürke lapszéllel",
        "Amount in euros": "Összeg euróban",
        "Or choose an alternative answer:": "Vagy válassz a további lehetőségek közül:",
        "Please enter 0 to 1000 € or choose the matching alternative answer.": "Írj be egy összeget 0 és 1000 € között, vagy válaszd a megfelelő további lehetőséget.",
        "Please enter a number with at most two decimal places and without a thousands separator.": "Olyan számot írj be, amelyben legfeljebb két tizedesjegy van, és nincs ezres tagolás.",
        "After you press “Continue”, the answer can no longer be changed.": "A „Tovább” gomb megnyomása után a válasz már nem módosítható.",
        "Your role": "A szereped",
        "Thank you. This run ends here; no price is recorded.": "Köszönjük. A feladat itt véget ér, árat nem rögzítünk.",
        "The object and your role": "A tárgy és a szereped",
        "A question about your role": "Kérdés a szerepedről",
        "Your price": "A te árad",
        "One last question": "Még egy utolsó kérdés",
        "Continue": "Tovább",
        "Thank you. Your answers are saved.": "Köszönjük. A válaszaidat elmentettük."
    }),
    summary: section({
        "Drawing: an upright dark grey A5 notebook with a darker spine on the left and a light grey page edge on the right": "Rajz: álló, sötétszürke, A5-ös jegyzetfüzet, bal oldalon sötétebb gerinccel, jobb oldalon világosszürke lapszéllel",
        "Endowment effect: hypothetical valuations": "Birtoklási hatás: hipotetikus árak",
        "“My amount is above 1000 €”": "„Az összegem több mint 1000 €”",
        "“I would not give it up for any amount of money”": "„Semennyi pénzért nem válnék meg tőle”",
        "“I do not want to give an amount”": "„Nem szeretnék összeget megadni”",
        "“I would not buy it” (a highest buying price of 0 €)": "„Nem venném meg” (a legmagasabb vételár 0 €)",
        "Your imagined role": "Az elképzelt szereped",
        "Selling role: the lowest price at which you would give up the notebook (WTA, willingness to accept)": "Eladói szerep: a legalacsonyabb ár, amelyért megválnál a jegyzetfüzettől (WTA, elfogadási hajlandóság)",
        "Buying role: the highest price you would pay for the notebook (WTP, willingness to pay)": "Vevői szerep: a legmagasabb ár, amelyet kifizetnél a jegyzetfüzetért (WTP, fizetési hajlandóság)",
        "Was it clear to you that the situation was only imagined?": "Egyértelmű volt számodra, hogy a helyzet csak elképzelt?",
        "not asked": "nem kérdeztük",
        "This run follows an earlier run on this device. It is counted apart and is not part of the class results.": "Ezen az eszközön ez a feladat már korábban is elindult. A mostani válaszaid külön számítanak, és nem részei a kurzus eredményének.",
        "The object": "A tárgy",
        "You answered in the imagined selling role: ": "Az elképzelt eladói szerepben ezt válaszoltad: ",
        "You answered in the imagined buying role: ": "Az elképzelt vevői szerepben ezt válaszoltad: ",
        ". Neither your personal endowment effect nor a measure of your loss aversion can be determined from this.": ". Ebből nem állapítható meg sem a személyes birtoklási hatásod, sem a veszteségkerülésed mértéke.",
        "Your imagined role was the selling role. The role question was answered differently twice, so this run contains no price. Neither your personal endowment effect nor a measure of your loss aversion can be determined from this.": "Az elképzelt szereped az eladói szerep volt. A szerepedre vonatkozó kérdésre kétszer is mást válaszoltál, ezért nem rögzítettünk árat. Ebből nem állapítható meg sem a személyes birtoklási hatásod, sem a veszteségkerülésed mértéke.",
        "Your imagined role was the buying role. The role question was answered differently twice, so this run contains no price. Neither your personal endowment effect nor a measure of your loss aversion can be determined from this.": "Az elképzelt szereped a vevői szerep volt. A szerepedre vonatkozó kérdésre kétszer is mást válaszoltál, ezért nem rögzítettünk árat. Ebből nem állapítható meg sem a személyes birtoklási hatásod, sem a veszteségkerülésed mértéke."
    })
} satisfies TaskRuntimeCopyEntry
