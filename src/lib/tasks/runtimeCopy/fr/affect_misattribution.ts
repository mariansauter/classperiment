import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Judging symbols": "Juger des symboles",
        // the specification's intro (lower-case du)
        "You will briefly see a photograph or a grey square, followed by an unfamiliar symbol. Judge only the symbol: does it look more pleasant or more unpleasant to you? There is no correct answer. Respond with your first impression when the black-and-white pattern appears. The preceding image may influence your impression; try to base your answer only on the symbol. There are six practice trials and two sections of 30 trials. In a classroom session, the explanation and results appear after the instructor releases them.": "Vous voyez d’abord brièvement une photo ou un carré gris, puis un symbole inconnu. Jugez uniquement le symbole : vous semble-t-il plutôt agréable ou plutôt désagréable ? Il n’y a pas de bonne ou de mauvaise réponse. Répondez selon votre première impression, dès que le motif noir et blanc apparaît. L’image qui précède peut influencer votre impression ; essayez malgré tout de ne juger que le symbole. Il y a d’abord six essais d’entraînement, puis deux parties de 30 essais. En séance, l’explication et les résultats s’affichent une fois débloqués pour tout le groupe.",
        "Answer with F and J or with the two answer fields under the picture frame. Which side stands for rather pleasant is shown before the practice.": "Répondez avec F et J ou avec les deux zones de réponse sous le cadre de l’image. Le côté qui correspond à « plutôt agréable » est indiqué avant l’entraînement.",
        "Two symbols of the kind you will judge:": "Deux exemples des symboles que vous allez juger :",
        "6 practice trials, then 60 trials in 2 sections": "6 essais d’entraînement, puis 60 essais en 2 parties"
    }),
    runner: section({
        // the specification's mapping line, mirrored for the right side
        "F / left: rather pleasant. J / right: rather unpleasant.": "F / gauche : plutôt agréable. J / droite : plutôt désagréable.",
        "F / left: rather unpleasant. J / right: rather pleasant.": "F / gauche : plutôt désagréable. J / droite : plutôt agréable.",
        "rather pleasant": "plutôt agréable",
        "rather unpleasant": "plutôt désagréable",
        // the specification's content note
        "The task contains pleasant and unpleasant pictures of everyday scenes, animals and nature.": "La tâche contient des images agréables et désagréables de scènes du quotidien, d’animaux et de nature.",
        "Loading the pictures …": "Chargement des images…",
        // the specification's load-error text
        "The pictures have not fully loaded yet. Please try again.": "Les images ne sont pas encore toutes chargées. Réessayez.",
        "Try again": "Réessayer",
        "First six practice trials, then two sections of 30 symbols.": "D’abord six essais d’entraînement, puis deux parties de 30 symboles.",
        "Start practice": "Commencer l’entraînement",
        "Skip today": "Passer pour aujourd’hui",
        "Get ready …": "Préparez-vous…",
        "Practice": "Entraînement",
        "Trial ": "essai ",
        " of 6": " sur 6",
        "Section ": "Partie ",
        " of 2": " sur 2",
        " of 60 done": " sur 60 terminés",
        // the practice interval (the specification's texts)
        "Answer recorded": "Réponse enregistrée",
        "Please answer once the pattern appears": "Répondez quand le motif apparaît",
        "Fewer than four answers came in time. Please answer as soon as the black-and-white pattern appears. The practice is repeated once in a new order.": "Moins de quatre réponses ont été données à temps. Répondez dès que le motif noir et blanc apparaît. L’entraînement va recommencer une fois, dans un autre ordre.",
        "Repeat practice": "Refaire l’entraînement",
        "In the practice, fewer than four answers came in time again, so the task ends here without the main part.": "Cette fois encore, moins de quatre réponses ont été données à temps pendant l’entraînement. La tâche s’arrête donc ici, sans la partie principale.",
        "Your participation is counted.": "Votre participation est comptée.",
        "Continue": "Continuer",
        "The practice is over. Two sections of 30 symbols follow; from now on, no message appears after your answers.": "Fin de l’entraînement. Suivent deux parties de 30 symboles ; désormais, aucun message ne s’affiche après vos réponses.",
        "Section 1 of 2 – Start": "Commencer la partie 1 sur 2",
        "Short break. Continue when you are ready.": "Courte pause. Continuez quand vous voulez.",
        // the specification's button before the second section
        "Section 2 of 2 – Continue": "Passer à la partie 2 sur 2",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This practice trial is shown again. Continue when you are ready.": "La tâche a été mise en pause, car la taille de la fenêtre, le zoom ou l’orientation a changé pendant un essai. Cet essai d’entraînement va être repris. Continuez quand vous voulez.",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Continue when you are ready.": "La tâche a été mise en pause, car la taille de la fenêtre, le zoom ou l’orientation a changé pendant un essai. Cet essai ne compte pas. Continuez quand vous voulez.",
        "The task paused because the window size, the zoom or the orientation changed. Continue when you are ready.": "La tâche a été mise en pause, car la taille de la fenêtre, le zoom ou l’orientation a changé. Continuez quand vous voulez.",
        "The task paused because the page was in the background or not in focus. This practice trial is shown again. Continue when you are ready.": "La tâche a été mise en pause, car la page était en arrière-plan ou la fenêtre n’était plus active. Cet essai d’entraînement va être repris. Continuez quand vous voulez.",
        "The task paused because the page was in the background or not in focus. This trial is not counted. Continue when you are ready.": "La tâche a été mise en pause, car la page était en arrière-plan ou la fenêtre n’était plus active. Cet essai ne compte pas. Continuez quand vous voulez.",
        "The task paused because the page was in the background or not in focus. Continue when you are ready.": "La tâche a été mise en pause, car la page était en arrière-plan ou la fenêtre n’était plus active. Continuez quand vous voulez.",
        // the specification's closing question and its five options
        "Did you base your answers mainly on the symbols or on the preceding pictures?": "Qu’est-ce qui a surtout guidé vos réponses : les symboles ou les images qui les précédaient ?",
        "The symbols": "Les symboles",
        "The preceding pictures": "Les images précédentes",
        "Both": "Les deux",
        "Unsure": "Je ne sais pas",
        "Prefer not to say": "Je préfère ne pas répondre",
        // the specification's closing line in a session
        "You are done. Please wait for the joint evaluation.": "Vous avez terminé. Attendez la mise en commun avec le groupe.",
        "Done. Thank you.": "Terminé, merci."
    }),
    summary: section({
        "Affect Misattribution Procedure (AMP)": "Affect Misattribution Procedure (AMP)",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "La tâche avait déjà été commencée sur cet appareil. Cette passation est comptée à part et n’entre pas dans les résultats du groupe.",
        "You skipped the task today.": "Vous n’avez pas fait cette tâche aujourd’hui.",
        "Your participation is counted.": "Votre participation est comptée.",
        "In both practice rounds, fewer than four answers came in time, so the main part did not take place.": "Lors des deux entraînements, moins de quatre réponses ont été données à temps ; la partie principale n’a donc pas eu lieu.",
        "Your observed difference (positive minus negative photo): ": "Écart observé chez vous (photo positive moins photo négative) : ",
        " points.": " points.",
        "The value describes this run only.": "Cette valeur ne décrit que cette passation.",
        "Not all 60 trials were completed, so no comparison value is calculated for your run.": "Les 60 essais n’ont pas tous été faits ; aucune valeur de comparaison n’est donc calculée pour votre passation.",
        // the specification's personal failure text
        "In at least one picture condition there are fewer than twelve valid judgements. Therefore no comparison value is calculated for your run.": "Dans au moins une condition d’image, il y a moins de douze jugements valides. Aucune valeur de comparaison n’est donc calculée pour votre passation.",
        "Judged rather pleasant, of your valid judgements": "Symboles jugés plutôt agréables, parmi vos jugements valides",
        "Before the symbol": "Avant le symbole",
        "Rather pleasant": "Plutôt agréable",
        "Share": "Part",
        "Positive photo": "Photo positive",
        "Grey square": "Carré gris",
        "Negative photo": "Photo négative",
        " of ": " sur ",
        "Difference": "Écart",
        "points": "points",
        "positive minus negative photo": "photo positive moins photo négative",
        "Valid judgements": "Jugements valides",
        "of 60": "sur 60",
        "No answer in time": "Pas de réponse à temps",
        "Answers under 100 ms": "Réponses en moins de 100 ms",
        "Technically invalid trials (interruptions, display timing):": "Essais invalides pour raison technique (interruptions, durée d’affichage) :",
        // F / J presses and touches of an answer field
        "Presses before the pattern:": "Appuis avant le motif :",
        // the specification's material note
        "The neutral condition showed a grey square. It therefore also differed from the photographs in its picture content and its visual complexity. For the main conclusion we compare the positive and the negative photographs.": "La condition neutre montrait un carré gris. Elle différait donc aussi des photos par le contenu de l’image et par sa complexité visuelle. Pour la conclusion principale, nous comparons les photos positives et les photos négatives."
    })
} satisfies TaskRuntimeCopyEntry
