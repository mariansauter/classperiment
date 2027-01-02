import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// screens, the progress lines, the feedback and question line, the
// fields, the pause texts, the end dialogs, the result tiles, the table
// and the sentences); the stimuli are arrows and line patterns drawn in
// code, without any text. Every German meaning has its own English
// text: Continue / Resume / Keep going / End task / End / Skip task /
// Skip today
export default {
    instructions: section({
        "Arrows and Patterns": "Nyilak és mintázatok",
        // the specification's introduction, verbatim
        "In each trial a large arrow appears above or below the middle. Indicate as quickly and accurately as possible which way it points: F for left, J for right. On a phone, tap the left or the right field below the picture.": "Minden próbában megjelenik egy nagy nyíl a középpont fölött vagy alatt. Jelezd minél gyorsabban és pontosabban, merre mutat. Balra: F billentyű, jobbra: J billentyű. Telefonon koppints a kép alatti bal vagy jobb oldali mezőre.",
        "Keep looking at the middle. Shortly before the large arrow, a small arrow flashes there each time, often followed by a pattern of lines. The small arrow does not tell you which way the large one points: respond only to the large arrow.": "Végig középre nézz. Röviddel a nagy nyíl előtt mindig felvillan ott egy kis nyíl, és gyakran egy vonalakból álló mintázat követi. A kis nyíl nem árulja el, merre mutat a nagy: csak a nagy nyílra reagálj.",
        "You start with 12 practice trials with feedback. Then come 168 trials in two blocks with a short break, and finally a short part with 24 trials about the small arrow. The whole task takes about 6 minutes.": "Először 12 gyakorló próba következik visszajelzéssel. Utána 168 próba jön két blokkban, közben rövid szünettel, végül egy rövid rész 24 próbával a kis nyílról. Az egész feladat körülbelül 6 perc.",
        "12 practice trials, then 168 trials in 2 blocks and 24 trials about the small arrow": "12 gyakorló próba, majd 168 próba 2 blokkban és 24 próba a kis nyílról",
        // the preview's captions and the fields' words
        "small arrow": "kis nyíl",
        "pattern": "mintázat",
        "large arrow (above or below)": "nagy nyíl (fent vagy lent)",
        "left": "bal",
        "right": "jobb"
    }),
    runner: section({
        // the answer fields (the preview on the instructions page speaks like the runner)
        "small arrow": "kis nyíl",
        "pattern": "mintázat",
        "large arrow (above or below)": "nagy nyíl (fent vagy lent)",
        "left": "bal",
        "right": "jobb",
        // the fields' accessible names
        "Left (F)": "Bal (F)",
        "Right (J)": "Jobb (J)",
        // the question line of the identification part
        "Which way did the small arrow point?": "Merre mutatott a kis nyíl?",
        // the start screen
        "Place your device on a steady surface or hold it still. Do not set the brightness too low, and keep it unchanged during the task.": "Tedd az eszközödet stabil felületre, vagy tartsd mozdulatlanul. Ne állítsd túl sötétre a képernyőt, és a feladat közben ne változtass a fényerőn.",
        "Start practice": "Gyakorlás indítása",
        "Skip task": "Feladat kihagyása",
        // the display check (the wording of visual_masking, as the task's own entries)
        "The brief display could not be shown reliably just now. Close other active windows or try the task on another device.": "A rövid ideig látható ábra most nem jelent meg megbízhatóan. Zárd be a többi aktív ablakot, vagy próbáld ki a feladatot egy másik eszközön.",
        "Turn off power-saving mode.": "Kapcsold ki az energiatakarékos módot.",
        "Try again": "Próbáld újra",
        "Skip today": "Ma kihagyom",
        "The brief display ran irregularly just now. Close other windows, turn off power-saving mode and keep this page in front.": "A rövid ideig látható ábra most egyenetlenül jelent meg. Zárd be a többi ablakot, kapcsold ki az energiatakarékos módot, és tartsd ezt az oldalt előtérben.",
        "Continue when you are ready.": "Folytasd, ha készen állsz.",
        "Continue": "Tovább",
        // the practice end (the score in its own text node)
        "Practice is over: ": "Vége a gyakorlásnak: ",
        " of 12 trials were correct. Now come 168 trials in two blocks with a short break. From now on, feedback only follows errors.": " / 12 próba helyes. Most 168 próba következik két blokkban, közben rövid szünettel. Innentől csak hiba után kapsz visszajelzést.",
        "Start the main part": "Éles feladat indítása",
        "Repeat practice": "Gyakorlás ismétlése",
        // the break and the screen before the identification part
        "Break. Block 1 of 2 is done. Keep responding only to the large arrow, as quickly and accurately as possible.": "Szünet. Kész az 1. blokk a 2-ből. Továbbra is csak a nagy nyílra reagálj, minél gyorsabban és pontosabban.",
        "Almost done. Finally, 24 trials with a different task. The small arrow was there in every trial, even when the pattern came. Now watch the small arrow in the middle: after each trial we ask which way it pointed. If you did not see it, guess. You have up to 4 seconds for each answer; you do not need to be fast here. You do not need to respond to the large arrow.": "Már majdnem kész vagy. Végül 24 próba következik egy másik feladattal. A kis nyíl minden próbában ott volt, akkor is, amikor megjelent a mintázat. Most a középen lévő kis nyilat figyeld: minden próba után megkérdezzük, merre mutatott. Ha nem láttad, tippelj. Minden válaszra legfeljebb 4 másodperced van, de itt nem kell sietned. A nagy nyílra nem kell reagálnod.",
        "Start the identification part": "Azonosítási rész indítása",
        "Done – thank you!": "Kész, köszönjük!",
        // the progress line (the numbers in their own text nodes)
        "Get ready …": "Készülj…",
        "Practice · trial ": "Gyakorlás · próba: ",
        " of 12": " / 12",
        "Identification · trial ": "Azonosítás · próba: ",
        " of 24": " / 24",
        "Block ": "Blokk: ",
        " of 2 · trial ": " / 2 · próba: ",
        " of 84": " / 84",
        // the feedback line
        "Correct": "Helyes",
        "Wrong direction": "Rossz irány",
        "Too early": "Túl korai",
        "Too slow": "Túl lassú",
        "No answer recorded": "Nincs rögzített válasz",
        // the pause page and the zoom sentence (visual_masking's wording, as the task's own entries)
        "The task is paused.": "A feladat szünetel.",
        "The last trial does not count.": "Az utolsó próba nem számít.",
        "To continue, set the zoom back to how it was when this block began.": "A folytatáshoz állítsd vissza a nagyítást olyanra, amilyen a blokk elején volt.",
        "Resume": "Folytatás",
        // "End task" and its two dialogs, verbatim
        "End task": "Feladat leállítása",
        "End the task? Your answers so far will then not count towards the class result.": "Leállítod a feladatot? Akkor az eddigi válaszaid nem számítanak bele a kurzus eredményébe.",
        "End the identification part? Your answers from the main part stay saved.": "Leállítod az azonosítási részt? Az éles próbákban adott válaszaid mentve maradnak.",
        "Keep going": "Folytatás",
        "End": "Leállítás",
        "The question about ending appears after this trial.": "A leállításról szóló kérdés e próba után jelenik meg."
    }),
    summary: section({
        "Response priming with arrows: visible and masked primes": "Válasz-előfeszítés nyilakkal: látható és maszkolt előfeszítő ingerek",
        "The display showed fewer than 50 frames per second, so the brief arrows could not be shown reliably.": "A kijelző másodpercenként 50 képnél kevesebbet mutatott, ezért a rövid ideig látható nyilakat nem lehetett megbízhatóan megjeleníteni.",
        "You skipped the task.": "Kihagytad a feladatot.",
        "Your participation is counted.": "A részvételed így is számít.",
        "You ended the task early. This round gives no priming effect.": "A feladatot idő előtt leállítottad. Ebből a fordulóból nem számítható ki az előfeszítési hatás.",
        "It does not count towards the class result.": "Nem számít bele a kurzus eredményébe.",
        // the tiles, verbatim; a missing value is the platform's dash
        "No pattern": "Mintázat nélkül",
        "Pattern with the large arrow": "Mintázat a nagy nyíllal együtt",
        "Pattern before the large arrow": "Mintázat a nagy nyíl előtt",
        "opposite minus same direction": "ellentétes − azonos irány",
        "Small arrow identified – with pattern": "Kis nyíl helyes, mintázattal",
        "Small arrow identified – without pattern": "Kis nyíl helyes, mintázat nélkül",
        "Large arrow correct": "Nagy nyíl helyes",
        " of ": " / ",
        // the table
        "Your response times (median, ms)": "A reakcióidőid (medián, ms)",
        "Condition": "Feltétel",
        "same direction": "azonos irány",
        "opposite direction": "ellentétes irány",
        "difference": "különbség",
        "no pattern": "mintázat nélkül",
        "pattern with the large arrow": "mintázat a nagy nyíllal együtt",
        "pattern before the large arrow": "mintázat a nagy nyíl előtt",
        // the result sentences, verbatim (the numbers in their own text nodes)
        "Your values need more valid trials: with the pattern, each of the two pattern conditions needs at least 22 of 36 correct answers within 1.5 s, for the same direction and for the opposite direction each.": "Az értékeidhez több érvényes próba kell: mindkét mintázatos feltételben legalább 22 helyes válasz a 36-ból, 1,5 másodpercen belül, külön az azonos és külön az ellentétes irányra.",
        "When the pattern came together with the large arrow, your median answer was ": "Amikor a mintázat a nagy nyíllal együtt jelent meg, a reakcióidőid mediánja ",
        " ms slower when the small arrow pointed the other way than when it pointed the same way.": " ms-mal hosszabb volt, ha a kis nyíl az ellentétes irányba mutatott, mint ha azonos irányba.",
        " ms faster when the small arrow pointed the other way than when it pointed the same way.": " ms-mal rövidebb volt, ha a kis nyíl az ellentétes irányba mutatott, mint ha azonos irányba.",
        "When the pattern came together with the large arrow, your median answer was just as fast whether the small arrow pointed the same way or the other way.": "Amikor a mintázat a nagy nyíllal együtt jelent meg, a reakcióidőid mediánja ugyanakkora volt, akár azonos, akár ellentétes irányba mutatott a kis nyíl.",
        "Your value without the pattern needs more valid trials (at least 6 of 12 for each direction).": "A mintázat nélküli értékhez több érvényes próba kell (irányonként legalább 6 a 12-ből).",
        "You identified the small arrow with the pattern correctly in ": "Mintázat mellett ennyi próbában adtad meg helyesen a kis nyíl irányát: ",
        " trials (": " próba (",
        " %). Pure guessing gives half on average. Fewer hits do not show that you did not see the small arrow – ": "százalék). Puszta találgatással átlagosan a válaszok fele helyes. Ha ennél kevesebb a találatod, az nem mutatja azt, hogy nem láttad a kis nyilat: ehhez ",
        " trials are too few for that.": " próba túl kevés.",
        "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "Ezen az eszközön ez már ismétlés volt: az értékeidet itt látod, de a kurzus eredményébe csak az első forduló számít bele.",
        "You ended the part about the small arrow; there are no values for it.": "A kis nyílról szóló részt leállítottad, ezért ahhoz nincsenek értékek."
    })
} satisfies TaskRuntimeCopyEntry
