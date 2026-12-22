import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Remembering Words": "Wörter merken",
        "You will see words one at a time. Remember as many as you can. You then have ": "Du siehst gleich Wörter, eines nach dem anderen. Merke dir möglichst viele. Danach hast du ",
        " seconds to enter the words you remember, in any order. Type one word and press Enter or tap Add. Your entries remain visible and can be removed and entered again until time runs out. Recall only words from the most recent list. Please do not take notes. First, practise the input with three words.": " Sekunden, um die erinnerten Wörter in beliebiger Reihenfolge einzugeben. Schreibe jeweils ein Wort und drücke Enter oder tippe auf Hinzufügen. Deine Einträge bleiben sichtbar und können bis zum Ende der Zeit entfernt und neu eingegeben werden. Trage nur Wörter aus der zuletzt gezeigten Liste ein. Verwende keine Notizen. Zuerst übst du die Eingabe mit drei Wörtern.",
        "One list of 15 words": "Eine Liste mit 15 Wörtern",
        "Two lists of 15 words": "Zwei Listen mit je 15 Wörtern",
        // v0.20.9: the filler task for every student
        "After the last word of each list, you first count backwards in threes for 30 seconds. Then you enter the words.": "Nach dem letzten Wort jeder Liste zählst du zuerst 30 Sekunden lang in Dreierschritten rückwärts. Danach gibst du die Wörter ein.",
        "Violin": "Geige",
        "Enter one word": "Ein Wort eingeben",
        "Add": "Hinzufügen"
    }),
    runner: section({
        "First, practise the input with three words.": "Zuerst übst du die Eingabe mit drei Wörtern.",
        "Practise input": "Eingabe üben",
        // v0.20.9: the filler task
        "After the words you count backwards in threes for a moment, one number per entry. Then you enter the words.": "Nach den Wörtern zählst du kurz in Dreierschritten rückwärts, eine Zahl pro Eintrag. Danach gibst du die Wörter ein.",
        "Count backwards in threes from this number.": "Zähle von dieser Zahl in Dreierschritten rückwärts.",
        "Type one number and press Enter or tap Add.": "Schreibe jeweils eine Zahl und drücke Enter oder tippe auf Hinzufügen.",
        "Your next number": "Deine nächste Zahl",
        "Number": "Zahl",
        "After each list you count backwards in threes for 30 seconds, then you enter the words.": "Nach jeder Liste zählst du 30 Sekunden lang in Dreierschritten rückwärts, danach gibst du die Wörter ein.",
        // the example word of the preview (in neither pool)
        "Violin": "Geige",
        "Practice": "Übung",
        "List ": "Liste ",
        " of ": " von ",
        "Which words do you remember?": "Welche Wörter erinnerst du?",
        "Which words do you remember from this list?": "Welche Wörter erinnerst du aus dieser Liste?",
        "Enter one word": "Ein Wort eingeben",
        "Add": "Hinzufügen",
        "Your entries": "Deine Einträge",
        "Remove entry": "Eintrag entfernen",
        "Added: ": "Hinzugefügt: ",
        "Time is up. Your entries have been recorded.": "Zeit abgelaufen. Deine Einträge wurden übernommen.",
        "Please enter one word per entry.": "Bitte gib ein Wort pro Eintrag ein.",
        "At most 40 characters per entry.": "Höchstens 40 Zeichen pro Eintrag.",
        "You have already added this entry.": "Diesen Eintrag hast du bereits hinzugefügt.",
        "Input limit reached: 40 entries.": "Eingabegrenze erreicht: 40 Einträge.",
        "The practice is over. Now the words to remember follow.": "Die Übung ist beendet. Jetzt folgen die Wörter zum Merken.",
        "Start the list": "Mit der Liste beginnen",
        "Start the two lists": "Mit den zwei Listen beginnen",
        "The next list will begin shortly. Remember the new words.": "Die nächste Liste beginnt gleich. Merke dir die neuen Wörter."
    }),
    summary: section({
        "Words recalled": "Erinnerte Wörter",
        "of 15": "von 15",
        "of 30": "von 30",
        "run incomplete": "Durchlauf unvollständig",
        "List 1": "Liste 1",
        "List 2": "Liste 2",
        "Position effects": "Positionseffekte",
        "Other entries": "Weitere Einträge",
        "From the other list: ": "Aus der anderen Liste: ",
        "On neither list: ": "Auf keiner Liste: ",
        "recalled": "erinnert",
        "Primacy:": "Primacy:",
        "Recency:": "Recency:",
        "pts": "Pkt.",
        "Show the lists": "Listen anzeigen",
        "Recalled words are marked; other entries are counted but not kept.": "Erinnerte Wörter sind markiert; andere Einträge werden gezählt, aber nicht gespeichert.",
        // v0.20.9: the filler task, in sessions with the setting
        "Before each recall you counted backwards in threes for 30 seconds.": "Vor jedem Abruf hast du 30 Sekunden lang in Dreierschritten rückwärts gezählt.",
        "In this run you entered the words right after each list, without counting backwards.": "In diesem Durchlauf hast du die Wörter direkt nach jeder Liste eingegeben, ohne rückwärts zu zählen."
    })
} satisfies TaskRuntimeCopyEntry
