import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, subtitle, instruction,
// start note, buttons, pause, "Keine Antwort erfasst.", "Richtig",
// "Richtig wäre:") in its du-form; the room sentence comes from the
// page's shared notice (pages.task.space).
export default {
    instructions: section({
        "Spot the Stripes": "Repérer les rayures",
        "Decide which way the stripes were tilted.": "Indiquez dans quel sens les rayures étaient inclinées.",
        "Look at the dot in the middle. Then a striped pattern appears very briefly. Choose tilted left or tilted right. If you are unsure, choose a direction anyway. Answer as soon as the two answer buttons appear.": "Regardez le point au centre. Un motif à rayures apparaît ensuite très brièvement. Indiquez s’il est incliné à gauche ou à droite. Dans le doute, choisissez quand même un sens. Répondez dès que les deux boutons de réponse apparaissent.",
        "Use F for tilted left and J for tilted right, or tap or click the two buttons under the grey field.": "Appuyez sur F pour « incliné à gauche » et sur J pour « incliné à droite », ou sur les deux boutons sous la zone grise.",
        "First you practise 8 times with feedback. In a classroom session, the explanation and results appear after the instructor releases them.": "Vous commencez par 8 essais d’entraînement, où vous voyez si votre réponse est correcte. En séance, l’explication et les résultats s’affichent une fois débloqués pour tout le groupe.",
        "8 practice trials, then 60 trials in 2 blocks": "8 essais d’entraînement, puis 60 essais en 2 blocs"
    }),
    runner: section({
        "Place your device on a steady surface. Keep the brightness and the display settings unchanged during the task.": "Posez votre appareil sur une surface stable. Ne modifiez ni la luminosité ni les réglages d’affichage pendant la tâche.",
        "Start 8 practice trials": "Commencer les 8 essais d’entraînement",
        "Skip task": "Passer la tâche",
        "Get ready …": "Préparez-vous…",
        "Practice trial ": "Essai d’entraînement ",
        " of 8": " sur 8",
        "Trial ": "Essai ",
        " of 60": " sur 60",
        // the answer buttons, the feedback and the example on the instructions page
        "Tilted left": "Incliné à gauche",
        "Tilted right": "Incliné à droite",
        "Correct": "Correct",
        "Correct answer:": "Bonne réponse :",
        "No answer recorded.": "Aucune réponse enregistrée.",
        "The practice is over. Next come 60 trials without feedback, with a short break after 30.": "Fin de l’entraînement. Suivent 60 essais, avec une courte pause après 30 ; désormais, vous ne voyez plus si votre réponse est correcte.",
        "Start 60 trials": "Commencer les 60 essais",
        "Short break. Continue when you are ready.": "Courte pause. Continuez quand vous voulez.",
        "Continue": "Continuer",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "La tâche a été mise en pause, car la taille de la fenêtre, le zoom ou l’orientation a changé pendant un essai. Cet essai ne compte pas. Gardez l’appareil immobile et continuez quand vous voulez.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "La tâche a été mise en pause, car la page était en arrière-plan. Cet essai ne compte pas. Continuez quand vous voulez.",
        // the pauses that void no trial (a fixation starts again, a recorded answer stays)
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "La tâche a été mise en pause, car la taille de la fenêtre, le zoom ou l’orientation a changé. Gardez l’appareil immobile et continuez quand vous voulez.",
        "The task paused because the page was in the background. Continue when you are ready.": "La tâche a été mise en pause, car la page était en arrière-plan. Continuez quand vous voulez.",
        // the pause screen while the zoom or the pinch zoom differs from the block's start
        "To continue, set the zoom back to how it was when this block began.": "Pour continuer, remettez le zoom comme au début de ce bloc.",
        "Done. Thank you.": "Terminé, merci."
    }),
    summary: section({
        "Gabor patches: contrast and detectability": "Patchs de Gabor : contraste et détectabilité",
        "You skipped the task.": "Vous n’avez pas fait cette tâche.",
        "Your participation is counted.": "Votre participation est comptée.",
        "Your share of correct answers at each of the six contrast levels. With ten answers per level the values vary a lot; this is not an eyesight test.": "Votre taux de bonnes réponses à chacun des six niveaux de contraste. Avec dix réponses par niveau, les valeurs varient beaucoup ; ce n’est pas un test de vue.",
        "For the class curve, at least 8 valid answers are needed at every contrast level.": "Pour la courbe du groupe, il faut au moins 8 réponses valides à chaque niveau de contraste.",
        "The task was ended early.": "La tâche a été arrêtée avant la fin.",
        "Correct answers, mean of the six levels": "Bonnes réponses, moyenne des six niveaux",
        "chance level: 50 %": "niveau du hasard : 50 %",
        "Valid answers": "Réponses valides",
        "of 60": "sur 60",
        "No answer in time": "Pas de réponse à temps",
        "Technical failures": "Problèmes techniques",
        "Your answers per nominal image contrast": "Vos réponses par contraste nominal de l’image",
        "Contrast": "Contraste",
        "Correct": "Bonnes réponses",
        "The percentages describe the image file (nominal image contrast), not what reached your eyes: screen, brightness, viewing distance and the display time change what is visible.": "Les pourcentages décrivent le fichier image (contraste nominal de l’image), pas ce qui est arrivé jusqu’à vos yeux : l’écran, la luminosité, la distance de vision et la durée d’affichage modifient ce qui est visible."
    })
} satisfies TaskRuntimeCopyEntry
