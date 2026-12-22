import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the title, the introduction, the
// operation text, the buttons "4 Übungsdurchgänge starten", "112
// Vorhersagen starten", "Weiter", "Aufgabe beenden", the progress text,
// the feedback lines, the tie sentence, the empty text, the button
// "Wahrscheinlichkeitstabelle ansehen") in its du-form; the pause text is
// the owner's. The symbols carry no words.
export default {
    instructions: section({
        "Predicting the weather from cues": "Prédire la météo à partir d’indices",
        // the specification's introduction and operation text, verbatim
        "On each screen you see some cards. Predict whether sun or rain follows. You learn the relations from the feedback. The same cards can lead to different weather. So try to find the prediction that is more likely in the long run. Do not take notes.": "À chaque écran, vous voyez quelques cartes. Prédisez s’il va faire soleil ou pleuvoir. Après chaque réponse, vous voyez le temps qu’il a fait : c’est ainsi que vous apprenez les liens. Les mêmes cartes peuvent mener à des temps différents. Cherchez donc la prédiction la plus probable à long terme. Ne prenez pas de notes.",
        "F stands for the left answer, J for the right one. You can also tap an answer. Decide even when you are unsure.": "F correspond à la réponse de gauche, J à celle de droite. Vous pouvez aussi appuyer sur une réponse. Répondez même en cas de doute.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "En séance, l’explication et les résultats s’affichent une fois débloqués pour tout le groupe.",
        "4 practice trials, then 112 predictions in 4 blocks with a pause after each of the first three": "4 essais d’entraînement, puis 112 prédictions en 4 blocs, avec une pause après chacun des trois premiers"
    }),
    runner: section({
        // the answer areas and the example screen
        "Sun": "Soleil",
        "Rain": "Pluie",
        // the start screen
        "First, four practice trials with a star card. They are not scored.": "D’abord, quatre essais d’entraînement avec une carte étoile. Ils ne comptent pas.",
        "F stands for the left answer, J for the right one. You can also tap or click an answer.": "F correspond à la réponse de gauche, J à celle de droite. Vous pouvez aussi appuyer ou cliquer sur une réponse.",
        "Tap the answer Sun or Rain.": "Appuyez sur la réponse Soleil ou Pluie.",
        // the specification's buttons
        "Start 4 practice trials": "S’entraîner (4 essais)",
        "Start 112 predictions": "Lancer les 112 prédictions",
        "Continue": "Continuer",
        "End task": "Arrêter la tâche",
        // the specification's progress text ("Vorhersage 17 von 112")
        "Practice trial ": "Essai d’entraînement ",
        " of 4": " sur 4",
        "Prediction ": "Prédiction ",
        " of 112": " sur 112",
        // the specification's feedback
        "Today: Sun": "Aujourd’hui : soleil",
        "Today: Rain": "Aujourd’hui : pluie",
        "Your prediction was right": "Votre prédiction était juste",
        "It turned out differently today": "Aujourd’hui, il a fait un autre temps",
        "No prediction made": "Aucune prédiction donnée",
        // the screens
        "The practice is over. Now 112 predictions follow with four other cards.": "Fin de l’entraînement. Suivent maintenant 112 prédictions avec quatre autres cartes.",
        "After every prediction you see the weather of that day. After 28, 56 and 84 predictions there is a pause.": "Après chaque prédiction, vous voyez le temps qu’il a fait ce jour-là. Une pause est prévue après 28, 56 et 84 prédictions.",
        // the owner's pause text
        "Pause. When you are ready, press “Continue”.": "Pause. Quand vous voulez, appuyez sur « Continuer ».",
        "The practice paused because the page was in the background or another window was in front. This practice trial is shown again.": "L’entraînement a été mis en pause, car la page était en arrière-plan ou une autre fenêtre était au premier plan. Cet essai d’entraînement va être présenté de nouveau.",
        "Run interrupted": "Passation interrompue",
        "The page was in the background, another window was in front, or the window size or zoom changed during a prediction. This run therefore ends here and is not part of the class results.": "La page était en arrière-plan, une autre fenêtre était au premier plan, ou la taille de la fenêtre ou le zoom a changé pendant une prédiction. La passation s’arrête donc ici et n’entre pas dans les résultats du groupe.",
        "The run will remain incomplete and will give no learning curve. End the task?": "La passation restera incomplète et ne donnera pas de courbe d’apprentissage. Arrêter la tâche ?",
        "Done. Thank you.": "Terminé, merci."
    }),
    summary: section({
        "Probabilistic category learning: weather prediction": "Apprentissage probabiliste de catégories : prédiction de la météo",
        "You ended the task early. This run gives no learning curve.": "Vous avez arrêté la tâche avant la fin. Cette passation ne donne pas de courbe d’apprentissage.",
        "The run was interrupted: the page was in the background, another window was in front, or the window size or zoom changed during a prediction. It is not part of the class results; your values describe this run only.": "La passation a été interrompue : la page était en arrière-plan, une autre fenêtre était au premier plan, ou la taille de la fenêtre ou le zoom a changé pendant une prédiction. Elle n’entre pas dans les résultats du groupe ; vos valeurs décrivent uniquement cette passation.",
        "This run follows an earlier start on this device (a repeated learning experience). It is counted apart and is not part of the class results.": "La tâche avait déjà été commencée sur cet appareil (ce n’est donc pas un premier apprentissage). Cette passation est comptée à part et n’entre pas dans les résultats du groupe.",
        // the specification's figure title
        "Choice of the more frequent category": "Choix de la catégorie la plus fréquente",
        "Your choices of the more frequent category per block": "Vos choix de la catégorie la plus fréquente, par bloc",
        "Block ": "Bloc ",
        // the colon after the block number ("Block 1: 14 of 20") is a text of
        // its own, so a language can write it with a space before it (French)
        ": ": " : ",
        " of ": " sur ",
        "no value": "aucune valeur",
        // the specification's empty text
        "No complete learning curve yet: at least 18 answered non-tie trials are needed in every block.": "Pas encore de courbe d’apprentissage complète : il faut, dans chaque bloc, au moins 18 essais avec réponse en dehors des combinaisons 50/50.",
        "The twelve combinations with a more frequent category are counted: a prediction fits when it names the category that is more frequent for these cards, whatever the weather of that day.": "Seules les douze combinaisons qui ont une catégorie plus fréquente sont comptées : une prédiction est juste quand elle désigne la catégorie la plus fréquente pour ces cartes, quel que soit le temps de ce jour-là.",
        "Block 4 minus block 1": "Bloc 4 moins bloc 1",
        "points": "points",
        "choice of the more frequent category": "choix de la catégorie la plus fréquente",
        "Hits on the actual weather": "Prédictions justes (météo du jour)",
        " answered predictions": " prédictions données",
        "only for a complete run with at least 84 answered predictions": "seulement pour une passation complète avec au moins 84 prédictions données",
        "No prediction in time": "Pas de prédiction à temps",
        "of ": "sur ",
        " predictions shown": " prédictions affichées",
        "Always choosing the more frequent category (and one fixed choice on the two 50/50 combinations) hits exactly 76 of 112 days, ": "En choisissant toujours la catégorie la plus fréquente (et toujours la même réponse pour les deux combinaisons 50/50), on tombe juste exactement 76 jours sur 112, quelle que soit la série préparée, soit ",
        " %, with every prepared sequence: a good prediction can still be wrong on a single day.": " % : une bonne prédiction peut quand même être fausse un jour donné.",
        "On the two 50/50 combinations (16 predictions): Sun ": "Pour les deux combinaisons 50/50 (16 prédictions) : soleil ",
        ", Rain ": ", pluie ",
        ", no prediction ": ", sans prédiction ",
        "These values describe this one run. They are not a diagnosis or a grade, and they do not measure memory ability.": "Ces valeurs décrivent uniquement cette passation. Elles ne sont ni un diagnostic ni une note et ne mesurent pas vos capacités de mémoire.",
        // the specification's button and the table
        "View the probability table": "Voir le tableau des probabilités",
        "Every combination appeared 8 times. The table shows how often it was followed by sun, which weather was more frequent and how you predicted it. The cards are in the same places as on your screen.": "Chaque combinaison est apparue 8 fois. Le tableau montre combien de fois elle a donné du soleil, quel temps était le plus fréquent et ce que vous avez prédit. Les cartes sont aux mêmes places que sur votre écran.",
        // a run that ended before the 112th prediction
        "Every combination was planned 8 times. The table shows how often sun was planned for it, which weather was more frequent and how you predicted it in the predictions shown before the end. The cards are in the same places as on your screen.": "Chaque combinaison était programmée 8 fois. Le tableau montre combien de fois le soleil était programmé pour elle, quel temps était le plus fréquent et ce que vous avez prédit pour les prédictions affichées avant l’arrêt. Les cartes sont aux mêmes places que sur votre écran.",
        // the symbols' names for screen readers (the glyphs are hidden from them)
        "circle": "cercle",
        "triangle": "triangle",
        "square": "carré",
        "plus": "croix",
        "Your symbols for cues 1 to 4:": "Vos symboles pour les indices 1 à 4 :",
        "Cards": "Cartes",
        "Sun of 8": "Soleil sur 8",
        "More frequent": "Plus fréquent",
        "Your predictions": "Vos prédictions",
        "Sun": "Soleil",
        "Rain": "Pluie",
        // the specification's tie sentence
        "For this combination both kinds of weather are equally frequent.": "Pour cette combinaison, le soleil et la pluie sont aussi fréquents l’un que l’autre.",
        "Sun ": "Soleil ",
        " · Rain ": " · Pluie ",
        " · none ": " · aucune ",
        // the projector's panel after the reveal
        "Every student had their own symbols for cues 1 to 4 (24 balanced assignments); their personal result shows their own. Each combination appeared 8 times; 56 days were sunny and 56 rainy.": "Chaque personne avait ses propres symboles pour les indices 1 à 4 (24 attributions équilibrées) ; son résultat personnel montre les siens. Chaque combinaison est apparue 8 fois ; 56 jours étaient ensoleillés et 56 pluvieux.",
        "Cues present": "Indices présents",
        // the cues of a row for screen readers ("Cues 1, 2")
        "Cue ": "Indice ",
        "Cues ": "Indices ",
        "P(sun)": "P(soleil)",
        "Cues 1 and 2 point towards rain, cues 3 and 4 towards sun, cues 1 and 4 most strongly. The weights −2, −1, +1 and +2 were only used to build the table: P(sun) = (4 + the sum of the weights) / 8.": "Les indices 1 et 2 vont dans le sens de la pluie, les indices 3 et 4 dans le sens du soleil, 1 et 4 le plus fortement. Les poids −2, −1, +1 et +2 n’ont servi qu’à construire le tableau : P(soleil) = (4 + somme des poids) / 8."
    })
} satisfies TaskRuntimeCopyEntry
