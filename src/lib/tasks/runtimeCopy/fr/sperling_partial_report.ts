import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, instruction, the sentence
// before the main part, the closing line, the instability sentence,
// "Weiß ich nicht", "Zeile bestätigen", "Aufgabe überspringen") in its
// du-form; the room sentence comes from the page's shared notice
// (pages.task.space). The letters of the field and of the pad are never
// translated (they are no keys here).
export default {
    instructions: section({
        "Letters at a Glance": "Lettres entrevues",
        // v0.20.9: the letters per row and the time to answer follow the settings
        "Look at the middle. In a moment a field with three rows will appear very briefly. Remember as much as you can from the whole field. Only afterwards does an arrow show which row you should report. Enter its": "Regardez le centre de l’écran. Une grille de trois lignes va apparaître très brièvement. Retenez le plus de lettres possible de toute la grille. C’est seulement ensuite qu’une flèche indique la ligne à restituer. Saisissez ses",
        "four letters": "quatre lettres",
        "three letters": "trois lettres",
        "from left to right. If you do not know one, choose “Don’t know”. Confirm your row; you have up to": "de gauche à droite. Si vous ne connaissez pas une lettre, choisissez « Je ne sais pas ». Validez votre ligne ; vous avez pour cela jusqu’à",
        "seconds for this.": "secondes.",
        "Tap or click the letters on the letter pad, or type them on the keyboard: ? stands for “Don’t know”, Backspace deletes, Enter confirms. Tap a position to correct it.": "Appuyez sur les lettres du pavé à l’écran ou saisissez-les au clavier : ? signifie « Je ne sais pas », Retour arrière efface et Entrée valide. Pour corriger une case, appuyez dessus.",
        "First, three examples in which the field stays visible, then 6 practice trials. In a classroom session, the explanation and results appear after the instructor releases them.": "D’abord trois exemples où la grille reste visible, puis 6 essais d’entraînement. En séance, l’explication et les résultats s’affichent une fois débloqués pour tout le groupe.",
        "3 examples, 6 practice trials, then 36 trials in 3 blocks": "3 exemples, 6 essais d’entraînement, puis 36 essais en 3 blocs"
    }),
    runner: section({
        // the start screen
        "Lay your device down so that it stays still, and keep the brightness and the display settings unchanged during the task.": "Posez votre appareil pour qu’il ne bouge pas, et ne modifiez ni la luminosité ni les réglages d’affichage pendant la tâche.",
        "First, three examples in which the field stays visible, then 6 practice trials and 36 trials in 3 blocks.": "D’abord trois exemples où la grille reste visible, puis 6 essais d’entraînement et 36 essais en 3 blocs.",
        "Start the examples": "Commencer les exemples",
        "Skip task": "Passer la tâche",
        // the status line
        "Get ready …": "Préparez-vous…",
        "Example ": "Exemple ",
        " of 3": " sur 3",
        "Practice ": "Entraînement ",
        " of 6": " sur 6",
        "Block ": "Bloc ",
        "Trial ": "essai ",
        " of 36": " sur 36",
        // the examples
        "The arrow points to the top row. Enter its four letters from left to right, then confirm.": "La flèche indique la ligne du haut. Saisissez ses quatre lettres de gauche à droite, puis validez.",
        "The arrow points to the middle row. Enter its four letters from left to right, then confirm.": "La flèche indique la ligne du milieu. Saisissez ses quatre lettres de gauche à droite, puis validez.",
        "The arrow points to the bottom row. Enter its four letters from left to right, then confirm.": "La flèche indique la ligne du bas. Saisissez ses quatre lettres de gauche à droite, puis validez.",
        // v0.20.9: rows of three letters
        "The arrow points to the top row. Enter its three letters from left to right, then confirm.": "La flèche indique la ligne du haut. Saisissez ses trois lettres de gauche à droite, puis validez.",
        "The arrow points to the middle row. Enter its three letters from left to right, then confirm.": "La flèche indique la ligne du milieu. Saisissez ses trois lettres de gauche à droite, puis validez.",
        "The arrow points to the bottom row. Enter its three letters from left to right, then confirm.": "La flèche indique la ligne du bas. Saisissez ses trois lettres de gauche à droite, puis validez.",
        " of 3 letters in the right position.": " sur 3 lettres à la bonne position.",
        "In the examples the field stays visible and there is no time limit. Later the field appears only very briefly, and the arrow follows afterwards.": "Dans les exemples, la grille reste visible et il n’y a pas de limite de temps. Ensuite, la grille n’apparaît que très brièvement, et la flèche ne vient qu’après.",
        " of 4 letters in the right position.": " sur 4 lettres à la bonne position.",
        "Next": "Suivant",
        // the queried row (the heading of the answer) and the answer positions
        "Top row": "Ligne du haut",
        "Middle row": "Ligne du milieu",
        "Bottom row": "Ligne du bas",
        "Answer positions": "Cases de réponse",
        "Position ": "Case ",
        "empty": "vide",
        "right position": "bonne position",
        "not right": "erreur",
        // the letter pad
        "Letter pad": "Pavé de lettres",
        "Don’t know": "Je ne sais pas",
        "Confirm row": "Valider la ligne",
        // the practice feedback
        "Correct row": "Ligne correcte",
        "Your answer": "Votre réponse",
        // the screens
        "Now 6 practice trials follow with the real timing: the field appears only very briefly, then the arrow. After each trial you see the correct row and your answer for a moment.": "Suivent maintenant 6 essais d’entraînement en conditions réelles : la grille n’apparaît que très brièvement, puis vient la flèche. Après chaque essai, vous voyez un instant la ligne correcte et votre réponse.",
        "Start practice": "Commencer l’entraînement",
        "Now 36 trials follow. After each trial you enter only the marked row. During this round we do not show the correct answers.": "Suivent maintenant 36 essais. Après chaque essai, vous saisissez seulement la ligne indiquée. Pendant cette partie, les bonnes réponses ne sont pas affichées.",
        "Start": "Commencer",
        "Short break. Continue when you are ready.": "Courte pause. Continuez quand vous voulez.",
        "Continue": "Continuer",
        // the display check below 50 frames per second, and the instability sentence
        "The brief display could not be shown reliably just now. Close other active windows or try the task on another device.": "L’affichage bref n’a pas pu être présenté de façon fiable. Fermez les autres fenêtres actives ou faites la tâche sur un autre appareil.",
        "Turn off power-saving mode.": "Désactivez le mode économie d’énergie.",
        "Try again": "Réessayer",
        "Skip today": "Passer pour aujourd’hui",
        // the platform's pause texts
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "La tâche a été mise en pause, car la taille de la fenêtre, le zoom ou l’orientation a changé. Gardez l’appareil immobile et continuez quand vous voulez.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "La tâche a été mise en pause, car la page était en arrière-plan. Cet essai ne compte pas. Continuez quand vous voulez.",
        "The task paused because the page was in the background. Continue when you are ready.": "La tâche a été mise en pause, car la page était en arrière-plan. Continuez quand vous voulez.",
        "To continue, set the zoom back to how it was when this block began.": "Pour continuer, remettez le zoom comme au début de ce bloc.",
        // the specification's closing line
        "Done. The results can now be looked at together.": "Terminé. Vous pouvez maintenant regarder les résultats ensemble."
    }),
    summary: section({
        "Sperling partial report: cue delay": "Rapport partiel de Sperling : délai de l’indice",
        "You skipped the task.": "Vous n’avez pas fait cette tâche.",
        "Your participation is counted.": "Votre participation est comptée.",
        "Letters in the right position: with the immediate cue": "Lettres à la bonne position : avec l’indice immédiat",
        ", with the cue after 1 second": ", avec l’indice après 1 seconde",
        ". Your difference:": ". Votre écart :",
        "points. The values describe this run only.": "points. Ces valeurs ne décrivent que cette passation.",
        "The display showed fewer than 50 frames per second, so the brief field could not be shown reliably and the task ended early.": "L’écran affichait moins de 50 images par seconde : la grille brève ne pouvait donc pas être présentée de façon fiable, et la tâche s’est arrêtée avant la fin.",
        "For a comparison, at least 12 technically valid trials with each cue time are needed, at least 3 of them for each row.": "Pour une comparaison, il faut au moins 12 essais techniquement valides pour chaque délai de l’indice, dont au moins 3 pour chaque ligne.",
        "The task was ended early.": "La tâche a été arrêtée avant la fin.",
        "Advantage of the immediate cue": "Avantage de l’indice immédiat",
        "points": "points",
        "immediately minus after 1 second": "immédiat moins après 1 seconde",
        "Cue immediately": "Indice immédiat",
        "Cue after 1 second": "Indice après 1 seconde",
        "letters in the right position; valid trials": "lettres à la bonne position ; essais valides",
        // the denominators: the main trials the run showed (fewer after an early end)
        " of ": " sur ",
        "of": "sur",
        "Technical failures": "Problèmes techniques",
        "Letters in the right position per row (valid trials in brackets)": "Lettres à la bonne position, par ligne (essais valides entre parenthèses)",
        "Row": "Ligne",
        "Top row": "Ligne du haut",
        "Middle row": "Ligne du milieu",
        "Bottom row": "Ligne du bas",
        "Of your valid trials – deadline passed:": "Parmi vos essais valides, délai dépassé :",
        "; all positions empty:": " ; toutes les cases vides :",
        // v0.20.9: the settings of the run, when they differ from the standard
        "Settings of this run: letters shown for": "Réglages de cette passation : lettres affichées pendant",
        "ms;": "ms ;",
        "letters per row;": "lettres par ligne ;",
        "seconds to answer.": "secondes pour répondre.",
        "; empty positions:": " ; cases vides :",
        "%; “Don’t know”:": "% ; « Je ne sais pas » :",
        "A letter counts only at its original position.": "Une lettre ne compte qu’à sa position d’origine."
    })
} satisfies TaskRuntimeCopyEntry
