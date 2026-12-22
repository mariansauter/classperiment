import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German texts (lower-case du), keyed by the exact
// English strings of paired_associate_interference.tsx; the words of the
// pairs are stimuli and never keys here (tests/pairedAssociateInterference.test.ts
// checks both pools and every pair string).
export default {
    instructions: section({
        // the neutral title and the specification's intro, verbatim (lower-case du)
        "Remembering word pairs": "Wortpaare merken",
        "In a moment you will see pairs of words, one pair at a time, for four seconds each. For each first word, remember the second word. There are two lists, one after the other. Afterwards you see the first word of a pair and type the second word: first for the first list, then for the second. If you are unsure, you may guess. Please do not take notes.": "Gleich siehst du Wortpaare, eines nach dem anderen, jeweils vier Sekunden lang. Merke dir zu jedem ersten Wort das zweite Wort. Es kommen zwei Listen nacheinander. Danach siehst du jeweils das erste Wort eines Paares und tippst das zweite Wort ein: zuerst für die erste Liste, dann für die zweite. Wenn du unsicher bist, darfst du raten. Bitte mach dir keine Notizen.",
        "First you practise with two word pairs.": "Zuerst übst du mit zwei Wortpaaren.",
        "Keep this page in front while the word pairs are shown.": "Lass diese Seite im Vordergrund, solange die Wortpaare zu sehen sind.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "Die Erklärung und die Ergebnisse werden im Klassenraum nach gemeinsamer Freigabe angezeigt.",
        "2 practice pairs, then two lists of 15 word pairs and 20 questions": "2 Übungspaare, dann zwei Listen mit je 15 Wortpaaren und 20 Fragen"
    }),
    runner: section({
        // the start screen: the specification's intro and its lines (lower-case du)
        "In a moment you will see pairs of words, one pair at a time, for four seconds each. For each first word, remember the second word. There are two lists, one after the other. Afterwards you see the first word of a pair and type the second word: first for the first list, then for the second. If you are unsure, you may guess. Please do not take notes.": "Gleich siehst du Wortpaare, eines nach dem anderen, jeweils vier Sekunden lang. Merke dir zu jedem ersten Wort das zweite Wort. Es kommen zwei Listen nacheinander. Danach siehst du jeweils das erste Wort eines Paares und tippst das zweite Wort ein: zuerst für die erste Liste, dann für die zweite. Wenn du unsicher bist, darfst du raten. Bitte mach dir keine Notizen.",
        "First you practise with two word pairs.": "Zuerst übst du mit zwei Wortpaaren.",
        "Keep this page in front while the word pairs are shown.": "Lass diese Seite im Vordergrund, solange die Wortpaare zu sehen sind.",
        "Please hold the phone upright: in landscape the on-screen keyboard covers the words.": "Halte das Telefon bitte hochkant: Im Querformat verdeckt die Bildschirmtastatur die Wörter.",
        "Start practice": "Übung starten",
        "Skip task": "Aufgabe überspringen",
        // the progress lines
        "Practice · Pair ": "Übung · Paar ",
        " of 2": " von 2",
        "List 1 · Pair ": "Liste 1 · Paar ",
        "List 2 · Pair ": "Liste 2 · Paar ",
        " of 15": " von 15",
        "Practice · Question ": "Übung · Frage ",
        "First list · Question ": "Erste Liste · Frage ",
        "Second list · Question ": "Zweite Liste · Frage ",
        " of 10": " von 10",
        // the practice
        "Now two practice questions. You see the first word of a pair. Type the second word and confirm with Enter or “Next”.": "Jetzt zwei Übungsfragen. Du siehst das erste Wort eines Paares. Tippe das zweite Wort ein und bestätige mit Enter oder „Weiter“.",
        "Start practice questions": "Übungsfragen starten",
        "Second word": "Zweites Wort",
        "Correct.": "Richtig.",
        "The word was: ": "Gesucht war: ",
        "The practice is over. The first list with 15 word pairs starts in a moment.": "Die Übung ist vorbei. Gleich beginnt die erste Liste mit 15 Wortpaaren.",
        "Start the first list": "Erste Liste starten",
        "The practice was paused. Continue when you are ready.": "Die Übung wurde angehalten. Weiter, sobald du bereit bist.",
        "Continue": "Weiter",
        // the break and the lists
        "The first list is over. The second list with 15 word pairs starts in a moment. Remember these pairs too; later we will ask about both lists.": "Die erste Liste ist vorbei. Gleich beginnt die zweite Liste mit 15 Wortpaaren. Merke dir auch diese Paare; später fragen wir nach beiden Listen.",
        "Start the second list": "Zweite Liste starten",
        "The list was interrupted because the page was not in front. You can continue; your answers will then appear only in your own result, not in the class comparison.": "Die Liste wurde unterbrochen, weil die Seite nicht im Vordergrund war. Du kannst weitermachen; deine Antworten erscheinen dann nur in deinem eigenen Ergebnis, nicht im Klassenvergleich.",
        // the questions
        "Now we ask about the first list. You see the first word of a pair. Type the second word that went with it in the first list and confirm with Enter or “Next”. If it does not come to mind, choose “Don’t know”. You have twelve seconds for each question.": "Jetzt fragen wir nach der ersten Liste. Du siehst das erste Wort eines Paares. Tippe das zweite Wort ein, das in der ersten Liste dazu gehörte, und bestätige mit Enter oder „Weiter“. Fällt es dir nicht ein, wähle „Weiß ich nicht“. Für jede Frage hast du zwölf Sekunden.",
        "Questions about the first list": "Fragen zur ersten Liste",
        "Word from the first list": "Wort aus der ersten Liste",
        "Now we ask about the second list. Each time, type the second word that went with it in the second list.": "Jetzt fragen wir nach der zweiten Liste. Tippe jeweils das zweite Wort ein, das in der zweiten Liste dazu gehörte.",
        "Questions about the second list": "Fragen zur zweiten Liste",
        "Word from the second list": "Wort aus der zweiten Liste",
        "Next": "Weiter",
        "Don’t know": "Weiß ich nicht",
        "Type a word or choose “Don’t know”.": "Tippe ein Wort ein oder wähle „Weiß ich nicht“.",
        "Only one word, please.": "Bitte nur ein Wort.",
        "At most 40 characters.": "Höchstens 40 Zeichen.",
        "Time is up": "Zeit abgelaufen",
        "This question was interrupted and is not scored.": "Diese Frage wurde unterbrochen und wird nicht gewertet.",
        // the final question and the closing line
        "One last question: did the second list contain words that had already been in the first list?": "Eine letzte Frage: Kamen in der zweiten Liste Wörter vor, die schon in der ersten Liste standen?",
        "Yes": "Ja",
        "No": "Nein",
        "Not sure": "Weiß nicht",
        "Save answer": "Antwort speichern",
        "Continue without answering": "Ohne Antwort weiter",
        "Done. Thank you!": "Geschafft. Danke!",
        // "End task" (the platform's EndTaskControl)
        "End task": "Aufgabe beenden",
        "End the task now? Your answers will then not be analysed.": "Aufgabe jetzt beenden? Deine Antworten werden dann nicht ausgewertet.",
        "Keep going": "Weitermachen",
        "End": "Beenden",
        "The task will pause after this word pair.": "Die Aufgabe hält nach diesem Wortpaar an.",
        "The task will pause after this question.": "Die Aufgabe hält nach dieser Frage an."
    }),
    summary: section({
        // the own result (the specification's labels and explanation, lower-case du)
        "Your result": "Dein Ergebnis",
        "You skipped the task.": "Du hast die Aufgabe übersprungen.",
        "You ended the task early. Your answers were not analysed.": "Du hast die Aufgabe vorzeitig beendet. Deine Antworten wurden nicht ausgewertet.",
        "A study list was interrupted; your answers are not part of the class comparison.": "Eine Lernliste wurde unterbrochen; deine Antworten gehen nicht in den Klassenvergleich ein.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "Dieser Durchgang wiederholt einen früheren Start auf diesem Gerät. Er wird getrennt gezählt und geht nicht in die Klassenergebnisse ein.",
        "First list asked": "Erste Liste abgefragt",
        "Second list asked": "Zweite Liste abgefragt",
        "Cue word only in the first list": "Hinweiswort nur in der ersten Liste",
        "Cue word also in the second list": "Hinweiswort auch in der zweiten Liste",
        "Cue word only in the second list": "Hinweiswort nur in der zweiten Liste",
        "Cue word also in the first list": "Hinweiswort auch in der ersten Liste",
        " of ": " von ",
        "Retroactive interference": "Rückwirkende Störung (retroaktiv)",
        "Proactive interference": "Vorauswirkende Störung (proaktiv)",
        "Answers from the other list": "Antworten aus der anderen Liste",
        "points": "Punkte",
        "not available": "nicht bestimmbar",
        "This is how the task was built: ten cue words appeared in both lists, each time with a different second word – for you, for example, first “": "So war die Aufgabe aufgebaut: Zehn Hinweiswörter kamen in beiden Listen vor, jedes Mal mit einem anderen zweiten Wort – bei dir zum Beispiel erst „",
        "”, then “": "“, dann „",
        "”. Ten more cue words stood in only one of the two lists. When the second list disturbs remembering the first, this is called retroactive interference; when the first list disturbs remembering the second, proactive interference. A positive value means that you remembered fewer words for cue words from both lists. With five pairs per condition, every single answer moves your value by 20 points or more, so your value says nothing about your memory. Few correct answers are normal after seeing 30 pairs once.": "“. Zehn weitere Hinweiswörter standen nur in einer der beiden Listen. Stört die zweite Liste das Erinnern an die erste, heißt das retroaktive Interferenz; stört die erste Liste das Erinnern an die zweite, proaktive Interferenz. Ein positiver Wert heißt: Bei Hinweiswörtern aus beiden Listen hast du weniger richtig erinnert. Mit fünf Paaren je Bedingung ändert jede einzelne Antwort deinen Wert um 20 Punkte oder mehr; dein Wert sagt deshalb nichts über dein Gedächtnis aus. Wenige Treffer sind bei einmaligem Sehen von 30 Paaren normal.",
        // the projector's panel "Show the design" (rendered with this section)
        "Cue word": "Hinweiswort",
        "First list": "Erste Liste",
        "Second list": "Zweite Liste",
        "Asked about": "Abgefragt",
        "only in the first list": "nur in der ersten Liste",
        "in both lists": "in beiden Listen",
        "only in the second list": "nur in der zweiten Liste",
        "cue – word": "Hinweis – Wort",
        "cue – word 1": "Hinweis – Wort 1",
        "cue – word 2": "Hinweis – Wort 2",
        "first list": "erste Liste",
        "second list": "zweite Liste",
        "Example of a cue word in both lists: “": "Beispiel für ein Hinweiswort in beiden Listen: „",
        "” in the first list, “": "“ in der ersten Liste, „",
        "” in the second.": "“ in der zweiten.",
        "Five cue words in each row; every cue word was asked once. Retroactive interference: rows 1 minus 2. Proactive interference: rows 3 minus 4.": "Fünf Hinweiswörter je Zeile; jedes Hinweiswort wurde einmal abgefragt. Retroaktive Interferenz: Zeile 1 minus 2. Proaktive Interferenz: Zeile 3 minus 4."
    })
} satisfies TaskRuntimeCopyEntry
