import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, "Markierung
// erfasst", "Keine Markierung erfasst", the practice hint "Klicke oder
// tippe direkt auf die Linie", the main part's introduction) in its
// du-form; the field and the lines carry no words.
export default {
    instructions: section({
        "Mark the Middle": "Marquer le milieu",
        // the specification's instruction, verbatim
        "Mark the middle of the line as precisely as you can. Click or tap there once. Use the same hand and the same input method for all lines. What counts is your estimate; you do not need to be particularly fast.": "Marquez le plus précisément possible le milieu de la ligne. Cliquez ou appuyez une fois à cet endroit. Utilisez la même main et le même mode de saisie pour toutes les lignes. C’est votre estimation qui compte ; inutile d’aller particulièrement vite.",
        "Before each line, press “Ready” and let go; the line appears a moment later and stays for up to 10 seconds. Only your first click or tap on the line counts, and it cannot be corrected. In a classroom session, the explanation and results appear after the instructor releases them.": "Avant chaque ligne, appuyez sur « Afficher » et relâchez ; la ligne apparaît un instant plus tard et reste visible au maximum 10 secondes. Seul votre premier clic ou appui sur la ligne compte, et il ne peut pas être corrigé. En séance, l’explication et les résultats s’affichent une fois débloqués pour tout le groupe.",
        // 1.1: the adjustable marker (the default marking)
        "Mark the middle of the line as precisely as you can. Tap or click there; a marker appears. You can drag the marker or tap again to move it. Then choose “Confirm”. Use the same hand and the same input method for all lines. What counts is your estimate; you do not need to be particularly fast.": "Marquez le plus précisément possible le milieu de la ligne. Appuyez ou cliquez à cet endroit : une marque apparaît. Vous pouvez la faire glisser ou appuyer de nouveau pour la déplacer. Choisissez ensuite « Valider ». Utilisez la même main et le même mode de saisie pour toutes les lignes. C’est votre estimation qui compte ; inutile d’aller particulièrement vite.",
        "Before each line, press “Ready” and let go; the line appears a moment later and stays for up to 10 seconds until your first tap or click. After that you have up to 20 seconds to confirm. In a classroom session, the explanation and results appear after the instructor releases them.": "Avant chaque ligne, appuyez sur « Afficher » et relâchez ; la ligne apparaît un instant plus tard et reste visible au maximum 10 secondes, jusqu’à votre premier appui ou clic. Vous avez ensuite jusqu’à 20 secondes pour valider. En séance, l’explication et les résultats s’affichent une fois débloqués pour tout le groupe.",
        "4 practice lines, then 24 lines": "4 lignes d’entraînement, puis 24 lignes"
    }),
    runner: section({
        // the start screen
        "For this task you need a mouse, a touchpad, a pen or a touchscreen.": "Pour cette tâche, il faut une souris, un pavé tactile, un stylet ou un écran tactile.",
        "Before each line, press “Ready” and let go; the line appears a moment later. Mark its middle with one click or tap. First 4 practice lines, then 24 lines.": "Avant chaque ligne, appuyez sur « Afficher » et relâchez ; la ligne apparaît un instant plus tard. Marquez son milieu d’un seul clic ou appui. D’abord 4 lignes d’entraînement, puis 24 lignes.",
        "Before each line, press “Ready” and let go; the line appears a moment later. Tap or click its middle. A marker appears; you can move it, then choose “Confirm”. First 4 practice lines, then 24 lines.": "Avant chaque ligne, appuyez sur « Afficher » et relâchez ; la ligne apparaît un instant plus tard. Appuyez ou cliquez sur son milieu. Une marque apparaît ; vous pouvez la déplacer, puis choisir « Valider ». D’abord 4 lignes d’entraînement, puis 24 lignes.",
        "Start practice": "Commencer l’entraînement",
        "Skip task": "Passer la tâche",
        // the status line
        "Practice ": "Entraînement ",
        " of 4": " sur 4",
        "Line ": "Ligne ",
        " of 24": " sur 24",
        "Marking recorded": "Marque enregistrée",
        "No marking recorded": "Aucune marque enregistrée",
        "Click or tap directly on the line": "Cliquez ou appuyez directement sur la ligne",
        "Scroll or zoom out until the whole grey field is visible, then press Ready again.": "Faites défiler la page ou réduisez le zoom jusqu’à voir toute la zone grise, puis appuyez de nouveau sur « Afficher ».",
        // the field and its button (also the preview on the instructions page)
        "Task field": "Zone de la tâche",
        "Ready": "Afficher",
        // 1.1: the row below the field (the first practice line, then "Confirm")
        "Tap the line, move the marker if needed, then confirm.": "Appuyez sur la ligne, déplacez la marque si besoin, puis validez.",
        "Confirm": "Valider",
        // the screens
        "Now 24 lines follow. There is no feedback on accuracy.": "Suivent maintenant 24 lignes. Vous ne saurez pas si vos marques sont précises.",
        "Start": "Commencer",
        "The task paused because the window size, the zoom or the orientation changed while a line was shown. This line is not counted. Keep the device still and continue when you are ready.": "La tâche a été mise en pause, car la taille de la fenêtre, le zoom ou l’orientation a changé pendant qu’une ligne était affichée. Cette ligne ne compte pas. Gardez l’appareil immobile et continuez quand vous voulez.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "La tâche a été mise en pause, car la taille de la fenêtre, le zoom ou l’orientation a changé. Gardez l’appareil immobile et continuez quand vous voulez.",
        "The task paused because the page was in the background while a line was shown. This line is not counted. Continue when you are ready.": "La tâche a été mise en pause, car la page est passée en arrière-plan pendant qu’une ligne était affichée. Cette ligne ne compte pas. Continuez quand vous voulez.",
        "The task paused because the page was in the background. Continue when you are ready.": "La tâche a été mise en pause, car la page était en arrière-plan. Continuez quand vous voulez.",
        "Continue": "Continuer",
        "Done. Thank you.": "Terminé, merci."
    }),
    summary: section({
        "Line bisection: midpoint and lateral bias": "Bissection de lignes : milieu et biais latéral",
        "You skipped the task. Your participation is counted.": "Vous n’avez pas fait cette tâche. Votre participation est comptée.",
        "Your mean deviation from the true middle:": "Votre écart moyen par rapport au vrai milieu :",
        "% of the line length": "% de la longueur de la ligne",
        "(a leftward deviation in this round).": "(écart vers la gauche dans cette passation).",
        "(a rightward deviation in this round).": "(écart vers la droite dans cette passation).",
        "(no lateral deviation in this round).": "(pas d’écart latéral dans cette passation).",
        "This describes this run only. It shows neither neglect of one side of space nor any other neuropsychological characteristic.": "Ce résultat décrit uniquement cette passation. Il ne révèle ni négligence spatiale unilatérale ni aucune autre particularité neuropsychologique.",
        "No complete result for this run: for each combination of line length and position, at least 3 of 4 valid markings are needed, at least one of them after Ready on the left and one after Ready on the right.": "Pas de résultat complet pour cette passation : pour chaque combinaison de longueur et de position de ligne, il faut au moins 3 marques valides sur 4, dont au moins une avec le bouton « Afficher » à gauche et une avec ce bouton à droite.",
        "Signed deviation": "Écart signé",
        "of the line length; minus = left": "de la longueur de la ligne ; moins = gauche",
        "Absolute inaccuracy": "Imprécision absolue",
        "of the line length, without direction": "de la longueur de la ligne, quel que soit le côté",
        "120 px lines": "Lignes de 120 px",
        "180 px lines": "Lignes de 180 px",
        "240 px lines": "Lignes de 240 px",
        "signed deviation": "écart signé",
        "Valid markings:": "Marques valides :",
        "of 24; no marking within 10 s:": "sur 24 ; aucune marque en 10 s :",
        "; technically interrupted:": " ; interruptions techniques :",
        "The percentages refer to the length of each line on your screen; screen pixels are not centimetres.": "Les pourcentages se rapportent à la longueur de chaque ligne sur votre écran ; les pixels d’écran ne sont pas des centimètres."
    })
} satisfies TaskRuntimeCopyEntry
