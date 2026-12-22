import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German instruction and content note in its
// du-form; the prompts, the feedback, the timeout note, the pause and
// display texts drafted (the masking task's wording where it fits). The
// stream words and the options are the material itself: a German
// device shows the German list, which no entry here may equal
// (tests/emotionalAttentionalBlink.test.ts)
export default {
    instructions: section({
        "Two Highlighted Words": "Deux mots mis en évidence",
        // the specification's instruction, verbatim
        "Remember the two bright words in their order. Afterwards choose first the first and then the second bright word. If you did not recognise any word, choose “Don’t know”. Pay attention to both words.": "Retenez les deux mots en blanc dans leur ordre d’apparition. Ensuite, choisissez d’abord le premier, puis le deuxième mot en blanc. Si vous n’avez reconnu aucun mot, choisissez « Je ne sais pas ». Faites attention aux deux mots.",
        "Words appear one after another very quickly in the middle of a grey field. Most are black; two are bright (white). After each sequence four words appear for each question: press the digit 1–4 or tap the word; 5 or the button below them means “Don’t know”. You have up to 3 seconds per question, and the first choice counts.": "Des mots apparaissent très vite les uns après les autres au milieu d’une zone grise. La plupart sont en noir, deux sont en blanc. Après chaque série, quatre mots s’affichent pour chaque question : appuyez sur un chiffre de 1 à 4 ou sur le mot ; la touche 5 ou le bouton situé dessous signifie « Je ne sais pas ». Vous avez au plus 3 secondes par question, et c’est le premier choix qui compte.",
        "First you practise 8 times; afterwards you briefly see the two bright words and your choices. In a classroom session, the explanation and results appear after the instructor releases them.": "Vous commencez par 8 essais d’entraînement ; après chacun, vous revoyez brièvement les deux mots en blanc et vos choix. En séance, l’explication et les résultats s’affichent une fois débloqués pour tout le groupe.",
        "8 practice trials, then 48 trials in 2 blocks": "8 essais d’entraînement, puis 48 essais en 2 blocs"
    }),
    runner: section({
        // the example on the instructions page
        "Most words: black": "La plupart des mots : en noir",
        "The two words to remember: bright": "Les deux mots à retenir : en blanc",
        // the start screen (the content note: the specification's sentence) and the status line
        "Place your device on a steady surface. Keep the brightness and the display settings unchanged during the task.": "Posez votre appareil sur une surface stable. Ne modifiez pas la luminosité ni les réglages d’affichage pendant la tâche.",
        "The task contains words about fear, conflicts and pain. You can skip it.": "La tâche contient des mots liés à la peur, aux conflits et à la douleur. Vous pouvez la passer.",
        "Start 8 practice trials": "Lancer les 8 essais d’entraînement",
        "Skip task": "Passer la tâche",
        "Get ready …": "Préparez-vous…",
        "Practice trial ": "Essai d’entraînement ",
        " of 8": " sur 8",
        "Trial ": "Essai ",
        " of 48": " sur 48",
        // the two questions (drafted prompts; "Weiß ich nicht" is the specification's)
        "Which was the first bright word?": "Quel était le premier mot en blanc ?",
        "Which was the second bright word?": "Quel était le deuxième mot en blanc ?",
        "Don’t know": "Je ne sais pas",
        // the practice feedback and the timeout note (drafted)
        "First bright word": "Premier mot en blanc",
        "Second bright word": "Deuxième mot en blanc",
        "Your choice: ": "Votre choix : ",
        "no answer": "pas de réponse",
        "First bright word: ": "Premier mot en blanc : ",
        "Second bright word: ": "Deuxième mot en blanc : ",
        ". Your choice: ": ". Votre choix : ",
        "No answer recorded": "Aucune réponse enregistrée",
        // the screens
        "The practice is over. 48 trials follow, with a short break after 24, now without the solution.": "Fin de l’entraînement. Viennent ensuite 48 essais, avec une courte pause après 24, cette fois sans la solution.",
        "Start 48 trials": "Commencer les 48 essais",
        "Short break. Continue when you are ready.": "Courte pause. Continuez quand vous voulez.",
        "Continue": "Continuer",
        // the display check below 50 frames per second
        "The fast word sequence could not be shown reliably just now. Close other active windows or try the task on another device.": "La série rapide de mots n’a pas pu s’afficher de façon fiable. Fermez les autres fenêtres ouvertes ou essayez la tâche sur un autre appareil.",
        "Turn off power-saving mode.": "Désactivez le mode économie d’énergie.",
        "Try again": "Réessayer",
        "Skip today": "Passer pour aujourd’hui",
        // the irregular-display notice before block 2 (drafted, no refusal)
        "The fast word sequence ran irregularly just now. Close other windows, turn off power-saving mode and keep this page in front.": "La série rapide de mots vient de s’afficher de façon irrégulière. Fermez les autres fenêtres, désactivez le mode économie d’énergie et gardez cette page au premier plan.",
        "Continue when you are ready.": "Continuez quand vous voulez.",
        // the pause texts (the platform's, with the task's word sequence and the practice repetition)
        "The task paused because the window size, the zoom or the orientation changed during the word sequence. This trial is not counted. Keep the device still and continue when you are ready.": "La tâche a été mise en pause, car la taille de la fenêtre, le zoom ou l’orientation a changé pendant la série de mots. Cet essai ne compte pas. Gardez l’appareil immobile et continuez quand vous voulez.",
        "The task paused because the window size, the zoom or the orientation changed during the word sequence. This practice trial will be shown again. Keep the device still and continue when you are ready.": "La tâche a été mise en pause, car la taille de la fenêtre, le zoom ou l’orientation a changé pendant la série de mots. Cet essai d’entraînement va être repris. Gardez l’appareil immobile et continuez quand vous voulez.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "La tâche a été mise en pause, car la taille de la fenêtre, le zoom ou l’orientation a changé. Gardez l’appareil immobile et continuez quand vous voulez.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "La tâche a été mise en pause, car la page était en arrière-plan. Cet essai ne compte pas. Continuez quand vous voulez.",
        "The task paused because the page was in the background. This practice trial will be shown again. Continue when you are ready.": "La tâche a été mise en pause, car la page était en arrière-plan. Cet essai d’entraînement va être repris. Continuez quand vous voulez.",
        "The task paused because the page was in the background. Continue when you are ready.": "La tâche a été mise en pause, car la page était en arrière-plan. Continuez quand vous voulez.",
        // the field not fully on screen before a stream (stageReveal; drafted)
        "The task paused because the grey field was not fully visible. Close anything that covers it and continue when you are ready.": "La tâche a été mise en pause, car la zone grise n’était pas entièrement visible. Fermez ce qui la masque, puis continuez quand vous voulez.",
        // a part starts at the normal page size only (drafted)
        "First zoom out to the normal page size, so that the whole grey field fits on the screen.": "Réduisez d’abord le zoom jusqu’à la taille normale de la page, pour que toute la zone grise tienne à l’écran.",
        "To continue, set the zoom back to how it was when this block began.": "Pour continuer, remettez le zoom comme au début de ce bloc.",
        "Done. Thank you.": "Terminé, merci."
    }),
    summary: section({
        "Emotional attentional blink: second word target": "Clignement attentionnel émotionnel : deuxième mot cible",
        "You skipped the task.": "Vous n’avez pas fait cette tâche.",
        "Your participation is counted.": "Votre participation est comptée.",
        "Second word recognised after a correctly recognised first word, negative minus neutral: at Lag 3": "Deuxième mot reconnu quand le premier l’a été correctement, négatif moins neutre : au lag 3",
        "points, at Lag 8": "points, au lag 8",
        "points. The values describe this run only.": "points. Ces valeurs ne décrivent que cette passation.",
        "The display showed fewer than 50 frames per second, so the fast word sequence could not be shown reliably and the task ended early.": "L’écran a affiché moins de 50 images par seconde : la série rapide de mots n’a donc pas pu être présentée de façon fiable, et la tâche s’est arrêtée avant la fin.",
        "No complete comparison yet. At least 8 trials with a correctly recognised first word are needed in each of the four conditions.": "Pas encore de comparaison complète. Il faut, dans chacune des quatre conditions, au moins 8 essais où le premier mot a été correctement reconnu.",
        "The task was ended early.": "La tâche a été arrêtée avant la fin.",
        "Lag 3: negative − neutral": "Lag 3 : négatif − neutre",
        "Lag 8: negative − neutral": "Lag 8 : négatif − neutre",
        "Difference of the two": "Différence des deux",
        "points": "points",
        "second word given a correct first word": "deuxième mot quand le premier est correct",
        "Lag 3 minus Lag 8": "Lag 3 moins lag 8",
        "Technical failures": "Problèmes techniques",
        "of": "sur",
        "Your answers per condition: the second word correct among the trials with a correct first word (with the number of these trials), the first word correct, and the second word correct over all valid trials.": "Vos réponses par condition : le deuxième mot correct parmi les essais où le premier était correct (avec le nombre de ces essais), le premier mot correct, et le deuxième mot correct sur l’ensemble des essais valides.",
        "Condition": "Condition",
        "2nd | 1st correct": "2e | 1er correct",
        "1st word": "1er mot",
        "2nd word": "2e mot",
        "Negative, Lag 3": "Négatif, lag 3",
        "Negative, Lag 8": "Négatif, lag 8",
        "Neutral, Lag 3": "Neutre, lag 3",
        "Neutral, Lag 8": "Neutre, lag 8",
        "“Don’t know”: first word": "« Je ne sais pas » : premier mot",
        ", second word": ", deuxième mot",
        ". No answer within 3 s: first word": ". Pas de réponse en 3 s : premier mot",
        "With four options, guessing alone gives about 25 % correct answers; this reference is not an estimate of your own guessing. A trial with a wrong first word is left out of the column “2nd | 1st correct” only; technically invalid trials are not counted.": "Avec quatre options, répondre au hasard donne environ 25 % de bonnes réponses ; cette référence n’est pas une estimation de votre propre part de hasard. Un essai dont le premier mot est faux n’est exclu que de la colonne « 2e | 1er correct » ; les essais invalides pour raison technique ne comptent pas."
    })
} satisfies TaskRuntimeCopyEntry
