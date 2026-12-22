import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Digit Memory Span": "Empan de chiffres",
        // two sequences per length (2.0)
        "You will see short digit sequences, one digit at a time. Remember the digits and their order.": "Vous allez voir de courtes séries de chiffres, présentés un par un. Retenez les chiffres et leur ordre.",
        "When the response field appears, enter the entire sequence using the on-screen buttons. Tap Delete last digit to correct a mistake. Tap Submit when you are ready.": "Quand la zone de réponse apparaît, saisissez toute la série avec les boutons à l’écran. Pour corriger une erreur, appuyez sur « Effacer le dernier chiffre ». Appuyez sur « Valider » quand vous avez terminé.",
        "When the response field appears, enter the entire sequence using your keyboard or the on-screen buttons. Use Delete last digit or Backspace to correct a mistake. Press Submit or Enter when you are ready.": "Quand la zone de réponse apparaît, saisissez toute la série au clavier ou avec les boutons à l’écran. Pour corriger une erreur, utilisez « Effacer le dernier chiffre » ou la touche Retour arrière. Pour finir, appuyez sur « Valider » ou sur Entrée.",
        "When time runs out, the sequence entered so far will be scored automatically. Please do not take notes. You will receive two different sequences at each length.": "Quand le temps est écoulé, ce que vous avez déjà saisi est pris en compte. Ne prenez pas de notes. Chaque longueur revient deux fois, avec deux séries différentes.",
        "In one direction you enter the digits in the same order, in the other in reverse order. Each direction starts with a short practice sequence.": "Dans une partie, vous saisissez les chiffres dans le même ordre ; dans l’autre, dans l’ordre inverse. Chaque partie commence par une courte série d’entraînement.",
        "You enter the digits in the same order. A short practice sequence comes first.": "Vous saisissez les chiffres dans le même ordre. Vous commencez par une courte série d’entraînement.",
        "You enter the digits in reverse order. A short practice sequence comes first.": "Vous saisissez les chiffres dans l’ordre inverse. Vous commencez par une courte série d’entraînement.",
        // one sequence per length (1.0), as before v0.13.1
        "You will see short digit sequences one digit at a time.": "Vous allez voir de courtes séries de chiffres, un chiffre à la fois.",
        "Some trials ask you to repeat them ": "Dans certains essais, vous restituez les chiffres ",
        "forward": "dans le même ordre",
        "; others ask you to repeat them ": " ; dans d’autres, ",
        "backward": "dans l’ordre inverse",
        "After each sequence, enter the digits using the on-screen keypad or your number keys, then tap ": "Après chaque série, saisissez les chiffres sur le pavé numérique à l’écran ou avec les touches des chiffres, puis appuyez sur ",
        "After each sequence, enter the digits by tapping the on-screen keypad, then tap ": "Après chaque série, saisissez les chiffres sur le pavé numérique à l’écran, puis appuyez sur ",
        " or press ": " ou sur ",
        "Enter": "Entrée",
        // matches the runner's Submit button label so the instructions
        // name the button the student will actually see
        "Submit": "Valider"
    }, {
        "Total sequences: up to ": "Nombre de séries : jusqu’à "
    }),
    runner: section({
        "Enter the digits in the same order. Example: 4–1–8 becomes 4–1–8.": "Saisissez les chiffres dans le même ordre. Exemple : 4–1–8 reste 4–1–8.",
        "Enter the digits in reverse order. Example: 6–2 becomes 2–6.": "Saisissez les chiffres dans l’ordre inverse. Exemple : 6–2 devient 2–6.",
        "First a practice sequence. It is not scored.": "Vous commencez par une série d’entraînement, qui ne compte pas.",
        "Start practice": "Commencer l’entraînement",
        "Practice complete.": "Fin de l’entraînement",
        "Start this direction": "Commencer cette partie",
        "Recall forward": "Restituer dans l’ordre",
        "Recall backward": "Restituer à l’envers",
        "Same order as shown.": "Dans le même ordre qu’à l’écran.",
        "Reverse order: the last digit first.": "Ordre inverse : le dernier chiffre en premier.",
        "Enter the entire sequence": "Saisissez toute la série",
        "Delete last digit": "Effacer le dernier chiffre",
        "I do not remember": "Je ne sais plus",
        "Enter a sequence or choose I do not remember.": "Saisissez une série ou choisissez « Je ne sais plus ».",
        "Sequence complete – submit now or correct it.": "Série complète : validez maintenant ou corrigez-la.",
        "Time is up; response recorded.": "Temps écoulé : votre réponse est enregistrée.",
        "Paused.": "En pause.",
        "The sequence was interrupted. A new sequence of the same length follows.": "La série a été interrompue. Une nouvelle série de même longueur va suivre.",
        "The sequence was interrupted again. This direction ends here.": "La série a de nouveau été interrompue. Cette partie s’arrête ici."
    }),
    summary: section({
        "Correct Sequences": "Séries réussies",
        "Timeouts and Replacements": "Temps écoulé et séries remplacées",
        "Correct by Length": "Réussite par longueur",
        "no sequence correct": "aucune série réussie",
        "longest length mastered": "longueur maximale réussie",
        "not administered": "non réalisé",
        "incomplete: provisional": "incomplet : provisoire",
        "below ": "moins de ",
        "at least ": "au moins ",
        "Forward: ": "Ordre direct : ",
        "Backward: ": "Ordre inverse : ",
        "Time ran out: ": "Temps écoulé : ",
        "Replaced sequences: ": "Séries remplacées : "
    }, {
        " of ": " sur "
    })
} satisfies TaskRuntimeCopyEntry
