import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// material note, the screens between the parts, the feedback, the
// interruption and visibility pages, the end dialog, the final question,
// the result tiles and texts); the stimuli are drawn shapes, no words
export default {
    instructions: section({
        "Which Way Does the Arrow Point?": "Où pointe la flèche ?",
        // the specification's intro, verbatim
        "A small arrow appears briefly in the middle. Indicate as quickly and accurately as you can which way it points: F for left, J for right – on a phone or tablet, tap the left or right field below the picture. Sometimes shapes appear briefly at the edge. They do not matter for the task; attend only to the arrow. The task has a short practice and three parts with breaks and takes about six minutes.": "Une petite flèche apparaît brièvement au milieu. Indiquez le plus vite possible, en évitant les erreurs, dans quel sens elle pointe : F pour la gauche, J pour la droite. Sur un téléphone ou une tablette, appuyez sur la zone de gauche ou de droite sous l’image. Parfois, des formes apparaissent brièvement sur le bord. Elles n’ont pas d’importance pour la tâche : concentrez-vous uniquement sur la flèche. La tâche comprend un court entraînement et trois parties séparées par des pauses ; elle dure environ six minutes.",
        "In a classroom session, the explanation and the results appear after the instructor releases them.": "En séance, l’explication et les résultats s’affichent une fois débloqués pour tout le groupe.",
        "8 practice trials, then 3 parts with 180 trials in all": "8 essais d’entraînement, puis 3 parties, soit 180 essais en tout",
        // the example on the instructions page
        "A cross in the middle": "Une croix au milieu",
        "Then the arrow: here to the left (F)": "Puis la flèche : ici vers la gauche (F)",
        "left": "gauche",
        "right": "droite"
    }),
    runner: section({
        // the example on the instructions page
        "A cross in the middle": "Une croix au milieu",
        "Then the arrow: here to the left (F)": "Puis la flèche : ici vers la gauche (F)",
        // the start screen: the specification's intro and material note
        "A small arrow appears briefly in the middle. Indicate as quickly and accurately as you can which way it points: F for left, J for right – on a phone or tablet, tap the left or right field below the picture. Sometimes shapes appear briefly at the edge. They do not matter for the task; attend only to the arrow. The task has a short practice and three parts with breaks and takes about six minutes.": "Une petite flèche apparaît brièvement au milieu. Indiquez le plus vite possible, en évitant les erreurs, dans quel sens elle pointe : F pour la gauche, J pour la droite. Sur un téléphone ou une tablette, appuyez sur la zone de gauche ou de droite sous l’image. Parfois, des formes apparaissent brièvement sur le bord. Elles n’ont pas d’importance pour la tâche : concentrez-vous uniquement sur la flèche. La tâche comprend un court entraînement et trois parties séparées par des pauses ; elle dure environ six minutes.",
        "In the last part, a large dark patch appears briefly a few times (a single change, no flicker). You can skip the task.": "Dans la dernière partie, un grand carré sombre apparaît brièvement à plusieurs reprises (un seul changement, sans clignotement). Vous pouvez passer la tâche.",
        "Start practice": "Commencer l’entraînement",
        "Skip task": "Passer la tâche",
        // the answer fields
        "left": "gauche",
        "right": "droite",
        // the status line (updated between two trials only)
        "Practice": "Entraînement",
        " of 8": " sur 8",
        "Part 1 of 3": "Partie 1 sur 3",
        " of 96": " sur 96",
        "Part 2 of 3": "Partie 2 sur 3",
        " of 36": " sur 36",
        "Part 3 of 3": "Partie 3 sur 3",
        " of 48": " sur 48",
        // the message box: the practice feedback and the timeout note
        "Correct": "Correct",
        "Wrong side": "Mauvais côté",
        "Too slow": "Trop tard",
        "Too early": "Trop tôt",
        "No answer recorded": "Aucune réponse enregistrée",
        // the screens between the parts
        "Part 1 of 3 starts now (96 trials, without feedback). Attend only to the arrow.": "La partie 1 sur 3 commence : 96 essais, où vous ne voyez plus si votre réponse est correcte. Concentrez-vous uniquement sur la flèche.",
        "Start part 1": "Commencer la partie 1",
        "Some practice answers were wrong. As a reminder: arrow pointing left = F (left field), arrow pointing right = J (right field).": "Pendant l’entraînement, quelques réponses étaient fausses. Rappel : flèche vers la gauche = F (zone de gauche), flèche vers la droite = J (zone de droite).",
        "Practise again": "Refaire l’entraînement",
        "Continue to part 1": "Passer à la partie 1",
        "Part 1 is done. Short break. Part 2 of 3 (36 trials) continues the same way: attend only to the arrow.": "Fin de la partie 1. Courte pause. La partie 2 sur 3 (36 essais) se déroule de la même façon : concentrez-vous uniquement sur la flèche.",
        "Start part 2": "Commencer la partie 2",
        "Part 2 is done. Part 3 of 3 (48 trials) continues the same way. Now and then a patch appears briefly in the middle between two arrows; it needs no response.": "Fin de la partie 2. La partie 3 sur 3 (48 essais) se déroule de la même façon. De temps en temps, un carré apparaît brièvement au milieu, entre deux flèches ; il ne demande aucune réponse.",
        "Start part 3": "Commencer la partie 3",
        // the interruption and visibility pages (the specification's; the second interruption text drafted)
        "The picture and the answer fields are not fully visible. Scroll so that both are fully visible, or turn the device to portrait or enlarge the window. Then continue.": "L’image et les zones de réponse ne sont pas entièrement visibles. Faites défiler la page pour les voir en entier, tournez l’appareil à la verticale ou agrandissez la fenêtre. La tâche reprend ensuite.",
        "The task was briefly interrupted (page in the background or window changed). This trial does not count. The next trial follows.": "La tâche a été brièvement interrompue (page en arrière-plan ou fenêtre modifiée). Cet essai ne compte pas. Voici l’essai suivant.",
        "The task was briefly interrupted (page in the background or window changed). The next trial follows.": "La tâche a été brièvement interrompue (page en arrière-plan ou fenêtre modifiée). Voici l’essai suivant.",
        "Continue": "Continuer",
        // the end dialog (the specification's)
        "End task": "Arrêter la tâche",
        "End the task? Your answers so far are saved but only partly evaluated.": "Arrêter la tâche ? Vos réponses sont enregistrées, mais elles ne seront que partiellement analysées.",
        "Continue the task": "Continuer la tâche",
        "The dialog opens after this trial.": "La demande de confirmation s’affichera après cet essai.",
        // the final question
        "One last question: have you done this task (arrows with shapes at the edge) before this run – also today or to try it out?": "Une dernière question : aviez-vous déjà fait cette tâche (flèches avec des formes sur le bord) avant cette passation, y compris aujourd’hui ou pour l’essayer ?",
        "Yes": "Oui",
        "No": "Non",
        "Not sure": "Je ne sais pas",
        "Done": "Terminé",
        "Skip question": "Passer la question",
        "Thank you! Your answers are saved.": "Merci ! Vos réponses sont enregistrées."
    }),
    summary: section({
        "Habituation and sensitisation: distraction by a repeated shape": "Habituation et sensibilisation : distraction par une forme répétée",
        "You skipped the task.": "Vous n’avez pas fait cette tâche.",
        "Your participation is counted.": "Votre participation est comptée.",
        "You ended the task early.": "Vous avez arrêté la tâche avant la fin.",
        // the specification's note on the device marker
        "This device has shown this task before. Such runs are counted separately and are not part of the class result.": "Cet appareil a déjà affiché cette tâche. Ces passations sont comptées à part et n’entrent pas dans le résultat du groupe.",
        // the specification's seven tiles and the two missing-value texts
        "Slowing by the shape at the start (section 1)": "Ralentissement dû à la forme au début (section 1)",
        "Slowing at the end of part 1 (section 4)": "Ralentissement à la fin de la partie 1 (section 4)",
        "Decrease in slowing (section 1 minus 4)": "Baisse du ralentissement (section 1 moins 4)",
        "New minus familiar shape (part 2)": "Forme nouvelle moins connue (partie 2)",
        "After the large minus after the small patch (part 3)": "Après le grand moins après le petit carré (partie 3)",
        "Correct answers": "Bonnes réponses",
        "Typical response time without a shape (median)": "Temps de réponse typique sans forme (médiane)",
        "not reached (task ended earlier)": "non atteint (tâche arrêtée avant)",
        "not available (too few valid answers)": "non calculable (trop peu de réponses valides)",
        // the own figure (drafted caption; the groups as in the specification)
        "Your slowing by the shape (response time with minus without a shape, in ms): part 1 by section, part 2 with the familiar and the new shape, part 3 after the small and after the large patch. The dashed line is zero.": "Votre ralentissement dû à la forme (temps de réponse avec forme moins sans forme, en ms) : partie 1 par section, partie 2 avec la forme connue et la nouvelle forme, partie 3 après le petit et après le grand carré. La ligne en pointillés correspond à zéro.",
        "Your slowing by the shape per part (ms)": "Votre ralentissement dû à la forme, par partie (ms)",
        "familiar": "connue",
        "new": "nouvelle",
        "after small": "après petit",
        "after large": "après grand",
        "Part 1": "Partie 1",
        "Part 2": "Partie 2",
        "Part 3": "Partie 3",
        // the own figure's eight values for screen readers (drafted)
        "Part 1, section 1": "Partie 1, section 1",
        "Part 1, section 2": "Partie 1, section 2",
        "Part 1, section 3": "Partie 1, section 3",
        "Part 1, section 4": "Partie 1, section 4",
        "Part 2, familiar shape": "Partie 2, forme connue",
        "Part 2, new shape": "Partie 2, nouvelle forme",
        "Part 3, after the small patch": "Partie 3, après le petit carré",
        "Part 3, after the large patch": "Partie 3, après le grand carré",
        "Your own values rest on few trials and vary a lot; a negative value is not an error.": "Vos valeurs personnelles reposent sur peu d’essais et varient beaucoup ; une valeur négative n’est pas une erreur."
    })
} satisfies TaskRuntimeCopyEntry
