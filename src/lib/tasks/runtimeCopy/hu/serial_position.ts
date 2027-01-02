import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Remembering Words": "Szavak megjegyzése",
        "You will see words one at a time. Remember as many as you can. You then have ": "Szavakat látsz egymás után. Jegyezz meg minél többet. Ezután ",
        " seconds to enter the words you remember, in any order. Type one word and press Enter or tap Add. Your entries remain visible and can be removed and entered again until time runs out. Recall only words from the most recent list. Please do not take notes. First, practise the input with three words.": " másodperced van arra, hogy tetszőleges sorrendben beírd a szavakat, amelyekre emlékszel. Egyszerre egy szót írj be, majd nyomd meg az Enter billentyűt, vagy koppints a „Hozzáadás” gombra. A beírt szavak láthatók maradnak, és amíg le nem jár az idő, eltávolíthatod és újra beírhatod őket. Mindig csak a legutóbbi lista szavait idézd fel. Ne jegyzetelj. Először három szóval gyakorlod a beírást.",
        "One list of 15 words": "Egy 15 szavas lista",
        "Two lists of 15 words": "Két 15 szavas lista",
        // v0.20.9: the filler task for every student
        "After the last word of each list, you first count backwards in threes for 30 seconds. Then you enter the words.": "Minden lista utolsó szava után először 30 másodpercig hármasával visszafelé számolsz. Ezután írod be a szavakat.",
        "Violin": "Violin",
        "Enter one word": "Írj be egy szót",
        "Add": "Hozzáadás"
    }),
    runner: section({
        "First, practise the input with three words.": "Először három szóval gyakorlod a beírást.",
        "Practise input": "Beírás gyakorlása",
        // v0.20.9: the filler task
        "After the words you count backwards in threes for a moment, one number per entry. Then you enter the words.": "A szavak után rövid ideig hármasával visszafelé számolsz, és egyszerre egy számot írsz be. Ezután írod be a szavakat.",
        "Count backwards in threes from this number.": "Számolj ettől a számtól hármasával visszafelé.",
        "Type one number and press Enter or tap Add.": "Írj be egy számot, majd nyomd meg az Enter billentyűt, vagy koppints a „Hozzáadás” gombra.",
        "Your next number": "A következő számod",
        "Number": "Szám",
        "After each list you count backwards in threes for 30 seconds, then you enter the words.": "Minden lista után 30 másodpercig hármasával visszafelé számolsz, majd beírod a szavakat.",
        // the example word of the preview (in neither pool)
        "Violin": "Violin",
        "Practice": "Gyakorlás",
        "List ": "Lista: ",
        " of ": " / ",
        "Which words do you remember?": "Mely szavakra emlékszel?",
        "Which words do you remember from this list?": "Mely szavakra emlékszel ebből a listából?",
        "Enter one word": "Írj be egy szót",
        "Add": "Hozzáadás",
        "Your entries": "A beírt szavaid",
        "Remove entry": "Beírt szó eltávolítása",
        "Added: ": "Hozzáadva: ",
        "Time is up. Your entries have been recorded.": "Lejárt az idő. A beírt szavaidat rögzítettük.",
        "Please enter one word per entry.": "Egyszerre csak egy szót írj be.",
        "At most 40 characters per entry.": "Egyszerre legfeljebb 40 karaktert írhatsz be.",
        "You have already added this entry.": "Ezt már beírtad.",
        "Input limit reached: 40 entries.": "Elérted a felső határt: 40 beírt szó.",
        "The practice is over. Now the words to remember follow.": "Vége a gyakorlásnak. Most következnek a megjegyzendő szavak.",
        "Start the list": "Lista indítása",
        "Start the two lists": "A két lista indítása",
        "The next list will begin shortly. Remember the new words.": "Mindjárt kezdődik a következő lista. Az új szavakat jegyezd meg."
    }),
    summary: section({
        "Words recalled": "Felidézett szavak",
        "of 15": "/ 15",
        "of 30": "/ 30",
        "run incomplete": "befejezetlen feladat",
        "List 1": "1. lista",
        "List 2": "2. lista",
        "Position effects": "Pozícióhatások",
        "Other entries": "Egyéb beírt szavak",
        "From the other list: ": "A másik listáról: ",
        "On neither list: ": "Egyik listán sem szerepel: ",
        "recalled": "felidézve",
        "Primacy:": "Elsőbbségi hatás:",
        "Recency:": "Újdonsági hatás:",
        "pts": "százalékpont",
        "Show the lists": "Listák megjelenítése",
        "Recalled words are marked; other entries are counted but not kept.": "A felidézett szavakat megjelöltük. Az egyéb beírt szavakat megszámoljuk, de nem tároljuk.",
        // v0.20.9: the filler task, in sessions with the setting
        "Before each recall you counted backwards in threes for 30 seconds.": "Minden felidézés előtt 30 másodpercig hármasával visszafelé számoltál.",
        "In this run you entered the words right after each list, without counting backwards.": "Ebben a feladatban minden lista után azonnal beírtad a szavakat, visszafelé számolás nélkül."
    })
} satisfies TaskRuntimeCopyEntry
