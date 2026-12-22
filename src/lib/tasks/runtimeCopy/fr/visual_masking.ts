import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, the labels
// oben / rechts / unten / links, the feedback "Passend" / "Dieses T war
// zu sehen", "Keine Antwort erfasst") in its du-form; the screens follow
// the Gabor patches and the Sperling partial report.
export default {
    instructions: section({
        "Recognising Brief Shapes": "Reconnaître des formes très brèves",
        // the specification's instruction, verbatim
        "Look at the dot in the middle. A T will appear briefly. Remember which way its crossbar points. Lines may appear afterwards. Then choose the matching T. Decide even if you are unsure.": "Regardez le point au centre. Un T va apparaître brièvement. Retenez de quel côté se trouve sa barre. Des lignes peuvent apparaître ensuite. Choisissez alors le T correspondant. Répondez même en cas de doute.",
        "Four answer fields show the T in its four directions: 1 up, 2 right, 3 down, 4 left. Press the digit or tap the field; you have up to 2 seconds, and the first choice counts.": "Quatre zones de réponse montrent le T dans ses quatre orientations : 1 haut, 2 droite, 3 bas, 4 gauche. Appuyez sur la touche du chiffre ou sur la zone ; vous avez jusqu’à 2 secondes, et seul le premier choix compte.",
        "First you practise 8 times with feedback. In a classroom session, the explanation and results appear after the instructor releases them.": "Vous commencez par 8 essais d’entraînement, où vous voyez si votre réponse est correcte. En séance, l’explication et les résultats s’affichent une fois débloqués pour tout le groupe.",
        "8 practice trials, then 64 trials in 2 blocks": "8 essais d’entraînement, puis 64 essais en 2 blocs"
    }),
    runner: section({
        // the example on the instructions page
        "A T (crossbar up)": "Un T (barre en haut)",
        "Lines that may follow": "Lignes qui peuvent suivre",
        // the answer fields (the specification's labels)
        "up": "haut",
        "right": "droite",
        "down": "bas",
        "left": "gauche",
        "Answer fields": "Zones de réponse",
        // the start screen and the status line
        "Place your device on a steady surface. Keep the brightness and the display settings unchanged during the task.": "Posez votre appareil sur une surface stable. Ne changez ni la luminosité ni les réglages d’affichage pendant la tâche.",
        "Start 8 practice trials": "S’entraîner (8 essais)",
        "Skip task": "Passer la tâche",
        "Get ready …": "Préparez-vous…",
        "Practice trial ": "Essai d’entraînement ",
        " of 8": " sur 8",
        "Trial ": "Essai ",
        " of 64": " sur 64",
        // the practice feedback and the timeout note (the specification's words)
        "A match": "Bonne réponse",
        "This T was shown": "Voici le T affiché",
        "This T was shown:": "Le T affiché :",
        "No answer recorded": "Aucune réponse enregistrée",
        // the screens
        "The practice is over. 64 trials follow, with a short break after 32, now without feedback.": "Fin de l’entraînement. Suivent 64 essais, avec une courte pause après 32 ; vous ne voyez plus si votre réponse est correcte.",
        "Start 64 trials": "Lancer les 64 essais",
        "Short break. Continue when you are ready.": "Courte pause. Continuez quand vous voulez.",
        "Continue": "Continuer",
        // the display check below 50 frames per second
        "The brief display could not be shown reliably just now. Close other active windows or try the task on another device.": "L’affichage très bref n’a pas pu être présenté de façon fiable. Fermez les autres fenêtres actives ou faites la tâche sur un autre appareil.",
        "Turn off power-saving mode.": "Désactivez le mode économie d’énergie.",
        "Try again": "Réessayer",
        "Skip today": "Passer pour aujourd’hui",
        // the irregular-display notice before the next part (drafted, no refusal)
        "The brief display ran irregularly just now. Close other windows, turn off power-saving mode and keep this page in front.": "L’affichage très bref a été irrégulier. Fermez les autres fenêtres, désactivez le mode économie d’énergie et gardez cette page au premier plan.",
        "Continue when you are ready.": "Continuez quand vous voulez.",
        // the platform's pause texts
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "La tâche a été mise en pause, car la taille de la fenêtre, le zoom ou l’orientation a changé pendant un essai. Cet essai ne compte pas. Gardez l’appareil immobile et continuez quand vous voulez.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "La tâche a été mise en pause, car la page était en arrière-plan. Cet essai ne compte pas. Continuez quand vous voulez.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "La tâche a été mise en pause, car la taille de la fenêtre, le zoom ou l’orientation a changé. Gardez l’appareil immobile et continuez quand vous voulez.",
        "The task paused because the page was in the background. Continue when you are ready.": "La tâche a été mise en pause, car la page était en arrière-plan. Continuez quand vous voulez.",
        "To continue, set the zoom back to how it was when this block began.": "Pour continuer, remettez le zoom comme au début de ce bloc.",
        "Done. Thank you.": "Terminé, merci."
    }),
    summary: section({
        "Visual masking: backward pattern mask": "Masquage visuel : masquage rétrograde par un motif",
        "You skipped the task.": "Vous n’avez pas fait cette tâche.",
        "Your participation is counted.": "Votre participation est comptée.",
        "Correct identifications without a mask:": "Bonnes réponses sans masque :",
        ", with the mask right after the T (ISI 0):": ", avec le masque juste après le T (ISI 0) :",
        ". Your difference:": ". Votre écart :",
        "points. The values describe this run only.": "points. Ces valeurs décrivent uniquement cette passation.",
        "The display showed fewer than 50 frames per second, so the brief T could not be shown reliably and the task ended early.": "L’écran affichait moins de 50 images par seconde : le T très bref ne pouvait donc pas être présenté de façon fiable, et la tâche s’est arrêtée avant la fin.",
        "For a comparison, at least 12 valid answers are needed in each condition, at least 2 for each direction.": "Pour une comparaison, il faut au moins 12 réponses valides dans chaque condition, dont au moins 2 pour chaque orientation.",
        "The task was ended early.": "La tâche a été arrêtée avant la fin.",
        "Difference": "Écart",
        "points": "points",
        "without a mask minus ISI 0": "sans masque moins ISI 0",
        "Valid answers": "Réponses valides",
        "of": "sur",
        "No answer in time": "Pas de réponse à temps",
        "Technical failures": "Problèmes techniques",
        "Your answers per condition: share correct, valid answers out of the trials shown, no answer within 2 seconds, technically invalid trials (ISI: the interval from the end of the T to the mask).": "Vos réponses par condition : taux de bonnes réponses, réponses valides parmi les essais présentés, absence de réponse dans les 2 secondes, essais perturbés techniquement (ISI : intervalle entre la fin du T et le masque).",
        "Condition": "Condition",
        "Correct": "Bonnes réponses",
        "Valid": "Valides",
        "No answer": "Sans réponse",
        "Technical": "Technique",
        "No mask": "Sans masque",
        // the ISI names stay the same in German
        "ISI 0 ms": "ISI 0 ms",
        "ISI 50 ms": "ISI 50 ms",
        "ISI 150 ms": "ISI 150 ms",
        "With four answer options, guessing alone gives about 25 % correct answers. The share of a condition is the mean of its four directions; answers after 2 seconds and technically invalid trials are not counted.": "Avec quatre réponses possibles, le hasard seul donne environ 25 % de bonnes réponses. Le taux d’une condition est la moyenne de ses quatre orientations ; les réponses données après 2 secondes et les essais perturbés techniquement ne comptent pas."
    })
} satisfies TaskRuntimeCopyEntry
