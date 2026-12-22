import { section, type TaskRuntimeCopyEntry } from "../types"

// The German sentences of the specification (instruction, try-out,
// the screen before the main part, the start screen, the omission
// message, the feedback line) in its du-form; no number or colour name
// is shown during the task. The wheel's aria-valuetext is set by the
// runner in the page's language (not a localized attribute).
export default {
    instructions: section({
        "Colours in Memory": "Couleurs en mémoire",
        "Remember the colours and their positions. After a short pause, one position is highlighted. On the colour wheel, choose the colour that was there as precisely as you can, and confirm your choice. Accuracy matters more than speed. You have up to 8 seconds for this.": "Mémorisez les couleurs et leur position. Après une courte pause, une position est mise en évidence. Sur la roue des couleurs, choisissez le plus précisément possible la couleur qui s’y trouvait, puis validez votre choix. La précision compte plus que la vitesse. Vous avez jusqu’à 8 secondes.",
        "First you try out the colour wheel, then you practise 6 times. In a classroom session, the explanation and results appear after the instructor releases them.": "Vous essayez d’abord la roue des couleurs, puis vous faites 6 essais d’entraînement. En séance, l’explication et les résultats s’affichent une fois débloqués pour tout le groupe.",
        "1 try-out, 6 practice trials, then 48 trials in 2 blocks": "1 prise en main, 6 essais d’entraînement, puis 48 essais en 2 blocs"
    }),
    runner: section({
        "For this task you need to be able to tell colours apart. You can skip the task.": "Cette tâche demande de distinguer les couleurs. Vous pouvez la passer.",
        "Start": "Commencer",
        "Skip task": "Passer la tâche",
        "Try out the colour wheel. Here the target colour stays visible. Click or tap the matching hue, then choose “Confirm colour”.": "Essayez la roue des couleurs. Ici, la couleur cible reste visible. Appuyez sur la teinte correspondante, puis choisissez « Valider la couleur ».",
        "You can also drag along the ring. With the keyboard, the arrow keys move the choice from the top of the wheel in small steps, with Shift in larger steps; Enter or the space bar confirms.": "Vous pouvez aussi faire glisser le doigt le long de l’anneau. Au clavier, les touches fléchées déplacent le choix à partir du haut de la roue, par petits pas, ou par pas plus grands avec Maj ; Entrée ou la barre d’espace valide.",
        "Get ready …": "Préparez-vous…",
        "Try-out": "Prise en main",
        "Practice": "Entraînement",
        "Block ": "Bloc ",
        " of 2": " sur 2",
        "Colour wheel": "Roue des couleurs",
        "Arrow keys choose a colour, Enter or the space bar confirms.": "Touches fléchées pour choisir une couleur, Entrée ou barre d’espace pour valider.",
        "Confirm colour": "Valider la couleur",
        "Target": "Cible",
        "Your colour": "Votre couleur",
        "Deviation: ": "Écart : ",
        "° on the colour wheel": "° sur la roue des couleurs",
        "No confirmed colour recorded": "Aucune couleur validée",
        "Choose a colour on the wheel and confirm it within 8 seconds.": "Choisissez une couleur sur la roue et validez-la dans les 8 secondes.",
        "Now 6 practice trials follow, with the timing of the task. After each one you see the target colour, your colour and the deviation.": "Viennent maintenant 6 essais d’entraînement, au rythme de la tâche. Après chacun, vous voyez la couleur cible, votre couleur et l’écart.",
        "Start practice": "Commencer l’entraînement",
        "Now 48 trials follow. You will get a summary only at the end.": "Viennent maintenant 48 essais. Vous ne verrez un résumé qu’à la fin.",
        "Short break. Continue when you are ready.": "Courte pause. Continuez quand vous voulez.",
        "Continue": "Continuer",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "La tâche a été mise en pause, car la taille de la fenêtre, le zoom ou l’orientation a changé pendant un essai. Cet essai ne compte pas. Gardez l’appareil immobile et continuez quand vous voulez.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "La tâche a été mise en pause, car la page était en arrière-plan. Cet essai ne compte pas. Continuez quand vous voulez.",
        // the pauses that void no trial (between trials, after an answer, during the frame measurement)
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "La tâche a été mise en pause, car la taille de la fenêtre, le zoom ou l’orientation a changé. Gardez l’appareil immobile et continuez quand vous voulez.",
        "The task paused because the page was in the background. Continue when you are ready.": "La tâche a été mise en pause, car la page était en arrière-plan. Continuez quand vous voulez.",
        "Done. Thank you.": "Terminé, merci."
    }),
    summary: section({
        "Continuous colour report: two or six colours": "Reproduction continue de couleur : deux ou six couleurs",
        "Continuous colour report: two or four colours": "Reproduction continue de couleur : deux ou quatre couleurs",
        "You skipped the task. Your participation is counted.": "Vous n’avez pas fait cette tâche. Votre participation est comptée.",
        "Your additional deviation with 6 colours is": "Avec 6 couleurs, votre écart supplémentaire est de",
        "Your additional deviation with 4 colours is": "Avec 4 couleurs, votre écart supplémentaire est de",
        ": the mean deviation on the colour wheel with six colours minus that with two.": ", c’est-à-dire l’écart moyen sur la roue des couleurs avec six couleurs moins celui avec deux.",
        ": the mean deviation on the colour wheel with four colours minus that with two.": ", c’est-à-dire l’écart moyen sur la roue des couleurs avec quatre couleurs moins celui avec deux.",
        "This describes this run; a short run does not show a fixed number of memory slots.": "Ce résultat décrit cette passation ; une courte passation ne montre pas un nombre fixe de places en mémoire.",
        "For a comparison, at least 16 confirmed, technically valid answers with two colours and 16 with six colours are needed.": "Pour une comparaison, il faut au moins 16 réponses validées, sans problème technique, avec deux couleurs, et 16 avec six couleurs.",
        "For a comparison, at least 16 confirmed, technically valid answers with two colours and 16 with four colours are needed.": "Pour une comparaison, il faut au moins 16 réponses validées, sans problème technique, avec deux couleurs, et 16 avec quatre couleurs.",
        "Additional deviation with 6 colours": "Écart supplémentaire avec 6 couleurs",
        "Additional deviation with 4 colours": "Écart supplémentaire avec 4 couleurs",
        // the tile's sub-line (a variable in the SummaryView)
        "task skipped": "tâche non effectuée",
        "fewer than 16 valid answers with 2 or 6 colours": "moins de 16 réponses valides avec 2 ou 6 couleurs",
        "fewer than 16 valid answers with 2 or 4 colours": "moins de 16 réponses valides avec 2 ou 4 couleurs",
        "6 minus 2 colours": "6 moins 2 couleurs",
        "4 minus 2 colours": "4 moins 2 couleurs",
        "2 colours": "2 couleurs",
        "6 colours": "6 couleurs",
        "4 colours": "4 couleurs",
        "mean deviation; valid": "écart moyen ; réponses valides :",
        "of 24": "sur 24",
        "Your answers by the size of the deviation (share of your valid answers)": "Vos réponses selon la taille de l’écart (part de vos réponses valides)",
        "Deviation": "Écart",
        "Omissions:": "Omissions :",
        "(2 colours),": "(2 couleurs),",
        "(6 colours); technically invalid:": "(6 couleurs) ; invalides pour raison technique :",
        "(4 colours); technically invalid:": "(4 couleurs) ; invalides pour raison technique :",
        "(6 colours).": "(6 couleurs).",
        "(4 colours).": "(4 couleurs).",
        "Degrees refer to the colour wheel, not to visual angle.": "Les degrés se rapportent à la roue des couleurs, pas à l’angle visuel."
    })
} satisfies TaskRuntimeCopyEntry
