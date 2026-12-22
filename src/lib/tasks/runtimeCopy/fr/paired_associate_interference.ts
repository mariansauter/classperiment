import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German texts (lower-case du), keyed by the exact
// English strings of paired_associate_interference.tsx; the words of the
// pairs are stimuli and never keys here (tests/pairedAssociateInterference.test.ts
// checks both pools and every pair string).
export default {
    instructions: section({
        // the neutral title and the specification's intro, verbatim (lower-case du)
        "Remembering word pairs": "Mémoriser des paires de mots",
        "In a moment you will see pairs of words, one pair at a time, for four seconds each. For each first word, remember the second word. There are two lists, one after the other. Afterwards you see the first word of a pair and type the second word: first for the first list, then for the second. If you are unsure, you may guess. Please do not take notes.": "Vous allez voir des paires de mots, une par une, pendant quatre secondes chacune. Pour chaque premier mot, retenez le deuxième. Il y a deux listes, l’une après l’autre. Ensuite, vous voyez le premier mot d’une paire et vous saisissez le deuxième : d’abord pour la première liste, puis pour la deuxième. En cas de doute, vous pouvez deviner. Ne prenez pas de notes.",
        "First you practise with two word pairs.": "Vous commencez par vous entraîner avec deux paires de mots.",
        "Keep this page in front while the word pairs are shown.": "Gardez cette page au premier plan pendant l’affichage des paires de mots.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "En séance, l’explication et les résultats s’affichent une fois débloqués pour tout le groupe.",
        "2 practice pairs, then two lists of 15 word pairs and 20 questions": "2 paires d’entraînement, puis deux listes de 15 paires de mots et 20 questions"
    }),
    runner: section({
        // the start screen: the specification's intro and its lines (lower-case du)
        "In a moment you will see pairs of words, one pair at a time, for four seconds each. For each first word, remember the second word. There are two lists, one after the other. Afterwards you see the first word of a pair and type the second word: first for the first list, then for the second. If you are unsure, you may guess. Please do not take notes.": "Vous allez voir des paires de mots, une par une, pendant quatre secondes chacune. Pour chaque premier mot, retenez le deuxième. Il y a deux listes, l’une après l’autre. Ensuite, vous voyez le premier mot d’une paire et vous saisissez le deuxième : d’abord pour la première liste, puis pour la deuxième. En cas de doute, vous pouvez deviner. Ne prenez pas de notes.",
        "First you practise with two word pairs.": "Vous commencez par vous entraîner avec deux paires de mots.",
        "Keep this page in front while the word pairs are shown.": "Gardez cette page au premier plan pendant l’affichage des paires de mots.",
        "Please hold the phone upright: in landscape the on-screen keyboard covers the words.": "Tenez le téléphone à la verticale : en mode paysage, le clavier virtuel cache les mots.",
        "Start practice": "Commencer l’entraînement",
        "Skip task": "Passer la tâche",
        // the progress lines
        "Practice · Pair ": "Entraînement · paire ",
        " of 2": " sur 2",
        "List 1 · Pair ": "Liste 1 · paire ",
        "List 2 · Pair ": "Liste 2 · paire ",
        " of 15": " sur 15",
        "Practice · Question ": "Entraînement · question ",
        "First list · Question ": "Première liste · question ",
        "Second list · Question ": "Deuxième liste · question ",
        " of 10": " sur 10",
        // the practice
        "Now two practice questions. You see the first word of a pair. Type the second word and confirm with Enter or “Next”.": "Deux questions d’entraînement maintenant. Vous voyez le premier mot d’une paire. Saisissez le deuxième mot et validez avec Entrée ou « Suivant ».",
        "Start practice questions": "Commencer les questions d’entraînement",
        "Second word": "Deuxième mot",
        "Correct.": "Correct.",
        "The word was: ": "Le mot était : ",
        "The practice is over. The first list with 15 word pairs starts in a moment.": "Fin de l’entraînement. La première liste, avec 15 paires de mots, va commencer.",
        "Start the first list": "Commencer la première liste",
        "The practice was paused. Continue when you are ready.": "L’entraînement a été mis en pause. Continuez quand vous voulez.",
        "Continue": "Continuer",
        // the break and the lists
        "The first list is over. The second list with 15 word pairs starts in a moment. Remember these pairs too; later we will ask about both lists.": "Fin de la première liste. La deuxième liste, avec 15 paires de mots, va commencer. Retenez aussi ces paires : on vous interrogera ensuite sur les deux listes.",
        "Start the second list": "Commencer la deuxième liste",
        "The list was interrupted because the page was not in front. You can continue; your answers will then appear only in your own result, not in the class comparison.": "La liste a été interrompue, car la page n’était plus au premier plan. Vous pouvez continuer ; vos réponses apparaîtront alors seulement dans votre résultat, pas dans les résultats du groupe.",
        // the questions
        "Now we ask about the first list. You see the first word of a pair. Type the second word that went with it in the first list and confirm with Enter or “Next”. If it does not come to mind, choose “Don’t know”. You have twelve seconds for each question.": "Questions sur la première liste. Vous voyez le premier mot d’une paire. Saisissez le deuxième mot qui l’accompagnait dans la première liste et validez avec Entrée ou « Suivant ». Si le mot ne vous revient pas, choisissez « Je ne sais plus ». Vous avez douze secondes par question.",
        "Questions about the first list": "Questions sur la première liste",
        "Word from the first list": "Mot de la première liste",
        "Now we ask about the second list. Each time, type the second word that went with it in the second list.": "Questions sur la deuxième liste. Saisissez chaque fois le deuxième mot qui accompagnait le premier dans la deuxième liste.",
        "Questions about the second list": "Questions sur la deuxième liste",
        "Word from the second list": "Mot de la deuxième liste",
        "Next": "Suivant",
        "Don’t know": "Je ne sais plus",
        "Type a word or choose “Don’t know”.": "Saisissez un mot ou choisissez « Je ne sais plus ».",
        "Only one word, please.": "Saisissez un seul mot.",
        "At most 40 characters.": "40 caractères au maximum.",
        "Time is up": "Temps écoulé",
        "This question was interrupted and is not scored.": "Cette question a été interrompue et ne compte pas.",
        // the final question and the closing line
        "One last question: did the second list contain words that had already been in the first list?": "Une dernière question : la deuxième liste contenait-elle des mots qui figuraient déjà dans la première ?",
        "Yes": "Oui",
        "No": "Non",
        "Not sure": "Je ne sais pas",
        "Save answer": "Enregistrer la réponse",
        "Continue without answering": "Continuer sans répondre",
        "Done. Thank you!": "Terminé, merci !",
        // "End task" (the platform's EndTaskControl)
        "End task": "Arrêter la tâche",
        "End the task now? Your answers will then not be analysed.": "Arrêter la tâche maintenant ? Vos réponses ne seront alors pas analysées.",
        "Keep going": "Continuer",
        "End": "Arrêter",
        "The task will pause after this word pair.": "La tâche se mettra en pause après cette paire de mots.",
        "The task will pause after this question.": "La tâche se mettra en pause après cette question."
    }),
    summary: section({
        // the own result (the specification's labels and explanation, lower-case du)
        "Your result": "Votre résultat",
        "You skipped the task.": "Vous n’avez pas fait cette tâche.",
        "You ended the task early. Your answers were not analysed.": "Vous avez arrêté la tâche avant la fin. Vos réponses n’ont pas été analysées.",
        "A study list was interrupted; your answers are not part of the class comparison.": "Une liste à apprendre a été interrompue ; vos réponses n’entrent pas dans les résultats du groupe.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "Cette passation répète un démarrage antérieur sur cet appareil. Elle est comptée à part et n’entre pas dans les résultats du groupe.",
        "First list asked": "Première liste interrogée",
        "Second list asked": "Deuxième liste interrogée",
        "Cue word only in the first list": "Mot indice seulement dans la première liste",
        "Cue word also in the second list": "Mot indice aussi dans la deuxième liste",
        "Cue word only in the second list": "Mot indice seulement dans la deuxième liste",
        "Cue word also in the first list": "Mot indice aussi dans la première liste",
        " of ": " sur ",
        "Retroactive interference": "Interférence rétroactive",
        "Proactive interference": "Interférence proactive",
        "Answers from the other list": "Réponses de l’autre liste",
        "points": "points",
        "not available": "non calculable",
        "This is how the task was built: ten cue words appeared in both lists, each time with a different second word – for you, for example, first “": "Voici comment la tâche était construite : dix mots indices figuraient dans les deux listes, chaque fois avec un deuxième mot différent. Chez vous, par exemple, d’abord « ",
        "”, then “": " », puis « ",
        "”. Ten more cue words stood in only one of the two lists. When the second list disturbs remembering the first, this is called retroactive interference; when the first list disturbs remembering the second, proactive interference. A positive value means that you remembered fewer words for cue words from both lists. With five pairs per condition, every single answer moves your value by 20 points or more, so your value says nothing about your memory. Few correct answers are normal after seeing 30 pairs once.": " ». Dix autres mots indices ne figuraient que dans une des deux listes. Quand la deuxième liste gêne le rappel de la première, on parle d’interférence rétroactive ; quand la première liste gêne le rappel de la deuxième, d’interférence proactive. Une valeur positive signifie que vous avez retrouvé moins de mots pour les mots indices présents dans les deux listes. Avec cinq paires par condition, chaque réponse déplace votre valeur de 20 points ou plus : votre valeur ne dit donc rien de votre mémoire. Peu de bonnes réponses, c’est normal quand on a vu 30 paires une seule fois.",
        // the projector's panel "Show the design" (rendered with this section)
        "Cue word": "Mot indice",
        "First list": "Première liste",
        "Second list": "Deuxième liste",
        "Asked about": "Liste interrogée",
        "only in the first list": "seulement dans la première liste",
        "in both lists": "dans les deux listes",
        "only in the second list": "seulement dans la deuxième liste",
        "cue – word": "indice – mot",
        "cue – word 1": "indice – mot 1",
        "cue – word 2": "indice – mot 2",
        "first list": "première liste",
        "second list": "deuxième liste",
        "Example of a cue word in both lists: “": "Exemple de mot indice présent dans les deux listes : « ",
        "” in the first list, “": " » dans la première liste, « ",
        "” in the second.": " » dans la deuxième.",
        "Five cue words in each row; every cue word was asked once. Retroactive interference: rows 1 minus 2. Proactive interference: rows 3 minus 4.": "Cinq mots indices par ligne ; chaque mot indice a été demandé une fois. Interférence rétroactive : ligne 1 moins ligne 2. Interférence proactive : ligne 3 moins ligne 4."
    })
} satisfies TaskRuntimeCopyEntry
