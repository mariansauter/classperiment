import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Similar shapes, similar expectations": "Formes semblables, attentes semblables",
        // the specification's introduction, verbatim
        "Watch what happens after the circles. For each circle, estimate how likely it is that a star appears afterwards. You learn the relations from the events on the screen. The events do not depend on your answer.": "Observez ce qui se passe après les cercles. Pour chaque cercle, estimez la probabilité qu’une étoile apparaisse ensuite. Vous apprenez les relations à partir de ce qui se passe à l’écran. Ces événements ne dépendent pas de votre réponse.",
        "Tap or click one of the eleven percentages from 0 to 100 %, or move to it with the arrow keys and press Enter. Your first choice counts.": "Appuyez sur l’un des onze pourcentages, de 0 à 100 %, ou sélectionnez-le avec les touches fléchées et appuyez sur Entrée. Seul votre premier choix compte.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "En séance, l’explication et les résultats s’affichent une fois débloqués pour tout le groupe.",
        "2 practice runs, a learning phase with 32 circles, then a test with 28 comparisons": "2 essais d’entraînement, une phase d’apprentissage avec 32 cercles, puis un test de 28 comparaisons"
    }),
    runner: section({
        // the specification's questions, scale ends and outcome texts
        "How likely is a star to appear now?": "Quelle est la probabilité qu’une étoile apparaisse juste après ?",
        "How likely would a star be with this circle?": "Quelle serait la probabilité d’une étoile avec ce cercle ?",
        "0 % – certainly no star": "0 % – sûrement pas d’étoile",
        "100 % – certainly a star": "100 % – sûrement une étoile",
        "Star appeared": "Une étoile est apparue",
        "No star": "Pas d’étoile",
        "Your choice is saved.": "Votre choix est enregistré.",
        // the start screen
        "First, two practice runs with a square. They are not scored.": "Pour commencer, deux essais d’entraînement avec un carré. Ils ne comptent pas.",
        "Tap or click a percentage, or move to it with the arrow keys and press Enter.": "Appuyez sur un pourcentage, ou sélectionnez-le avec les touches fléchées et appuyez sur Entrée.",
        "The circle and the scale did not fully fit on the screen. Check the window size and the zoom, then start again.": "Le cercle et l’échelle ne tenaient pas entièrement à l’écran. Vérifiez la taille de la fenêtre et le zoom, puis recommencez.",
        // the specification's buttons
        "Try the procedure": "Essayer d’abord",
        "Start the learning phase": "Commencer la phase d’apprentissage",
        "Start the test": "Commencer le test",
        "Skip task": "Passer la tâche",
        "Continue": "Continuer",
        // the progress lines (the specification's "Vergleich 1 von 28"; the others drafted)
        "Practice run ": "Essai d’entraînement ",
        " of 2": " sur 2",
        "Trial ": "Essai ",
        " of 32": " sur 32",
        "Comparison ": "Comparaison ",
        " of 28": " sur 28",
        // the screens (drafted; the transition text is the specification's, verbatim)
        "The practice paused because the page was in the background or another window was in front. This practice run is shown again.": "L’entraînement a été mis en pause, car la page était en arrière-plan ou une autre fenêtre était au premier plan. Cet essai d’entraînement va être repris.",
        "The practice is over. Now the learning phase with circles follows.": "Fin de l’entraînement. Vient maintenant la phase d’apprentissage, avec des cercles.",
        "Watch what happens after each circle and estimate each time how likely a star is to appear. Keep the page in front until the end and do not change the window size or the zoom.": "Observez ce qui se passe après chaque cercle et estimez à chaque fois la probabilité qu’une étoile apparaisse. Gardez la page au premier plan jusqu’à la fin et ne changez ni la taille de la fenêtre ni le zoom.",
        "Now you will see known and new circle sizes. Estimate how likely a star would be for this size. You will not get any feedback about the event.": "Vous allez maintenant voir des tailles de cercle déjà vues et de nouvelles tailles. Estimez la probabilité d’une étoile pour chaque taille. Cette fois, vous ne voyez pas si une étoile suit.",
        "Run interrupted": "Passation interrompue",
        "The page was in the background, another window was in front, or the window size or zoom changed. This run therefore ends here; its curve is not part of the class results.": "La page était en arrière-plan, une autre fenêtre était au premier plan, ou la taille de la fenêtre ou le zoom a changé. Cette passation s’arrête donc ici ; sa courbe n’entre pas dans les résultats du groupe.",
        "Done. Thank you.": "Terminé, merci !",
        // the end dialog
        "The task will be skipped and this run stays incomplete. Skip the task?": "Cette passation restera incomplète. Passer la tâche ?",
        "The question follows after this trial.": "La demande de confirmation s’affichera après cet essai."
    }),
    summary: section({
        "Discrimination and generalization: judging similar circles": "Discrimination et généralisation : juger des cercles semblables",
        "You skipped the task.": "Vous n’avez pas fait cette tâche.",
        "You ended the task early. This run has no complete test curve.": "Vous avez arrêté la tâche avant la fin. Cette passation n’a pas de courbe de test complète.",
        "The run was interrupted: the page was in the background, another window was in front, or the window size or zoom changed. Its curve is not part of the class results; your values describe this run only.": "La passation a été interrompue : la page était en arrière-plan, une autre fenêtre était au premier plan, ou la taille de la fenêtre ou le zoom a changé. Sa courbe n’entre pas dans les résultats du groupe ; vos valeurs ne décrivent que cette passation.",
        "This run follows an earlier start on this device (a repeated learning experience). It is counted apart and is not part of the class results.": "Cette passation fait suite à un premier démarrage sur cet appareil (apprentissage répété). Elle est comptée à part et n’entre pas dans les résultats du groupe.",
        // the contingencies and the names, after the test
        "In the learning phase only two sizes appeared. For you the small circle (40 px) was always followed by the star, 16 of 16 times; the large circle (130 px) never, 0 of 16 times.": "Dans la phase d’apprentissage, seules deux tailles sont apparues. Chez vous, le petit cercle (40 px) était toujours suivi de l’étoile, 16 fois sur 16 ; le grand cercle (130 px) jamais, 0 fois sur 16.",
        "In the learning phase only two sizes appeared. For you the large circle (130 px) was always followed by the star, 16 of 16 times; the small circle (40 px) never, 0 of 16 times.": "Dans la phase d’apprentissage, seules deux tailles sont apparues. Chez vous, le grand cercle (130 px) était toujours suivi de l’étoile, 16 fois sur 16 ; le petit cercle (40 px) jamais, 0 fois sur 16.",
        // a skipped or early-ended run: the planned design, not what it showed
        "In the full learning phase only two sizes appear. For your run the star was planned after the small circle (40 px) every time, 16 of 16 times, and after the large circle (130 px) never, 0 of 16 times.": "Dans la phase d’apprentissage complète, seules deux tailles apparaissent. Pour votre passation, l’étoile était prévue après le petit cercle (40 px) à chaque fois, 16 fois sur 16, et jamais après le grand cercle (130 px), 0 fois sur 16.",
        "In the full learning phase only two sizes appear. For your run the star was planned after the large circle (130 px) every time, 16 of 16 times, and after the small circle (40 px) never, 0 of 16 times.": "Dans la phase d’apprentissage complète, seules deux tailles apparaissent. Pour votre passation, l’étoile était prévue après le grand cercle (130 px) à chaque fois, 16 fois sur 16, et jamais après le petit cercle (40 px), 0 fois sur 16.",
        "The circle followed by the star is called CS+, the other one CS−. Telling the two apart is discrimination. In the test five new sizes in between were added; carrying an expectation over to similar sizes is generalization. The new sizes had no set probability of a star: there is no right or wrong answer for them.": "Le cercle suivi de l’étoile s’appelle SC+, l’autre SC−. Distinguer les deux, c’est la discrimination. Dans le test, cinq nouvelles tailles intermédiaires ont été ajoutées ; reporter une attente sur des tailles semblables, c’est la généralisation. Les nouvelles tailles n’avaient pas de probabilité d’étoile fixée : pour elles, il n’y a pas de bonne ou de mauvaise réponse.",
        "Learning criterion (last 8 learning trials)": "Critère d’apprentissage (8 derniers essais d’apprentissage)",
        "Reached.": "Atteint.",
        "Not reached.": "Non atteint.",
        // the specification's sentence
        "The learning status cannot be determined because ratings are missing.": "On ne peut pas savoir si le critère d’apprentissage est atteint, car des estimations manquent.",
        "No complete learning phase.": "Pas de phase d’apprentissage complète.",
        "After the circle with the star: ": "Après le cercle suivi de l’étoile : ",
        " · after the other one: ": " · après l’autre : ",
        "The criterion: at least 3 ratings after each trained circle, after the circle with the star on average at least 70 %, after the other one at most 30 %.": "Le critère : au moins 3 estimations après chacun des deux cercles appris, en moyenne au moins 70 % après le cercle suivi de l’étoile et au plus 30 % après l’autre.",
        "Your expectations in the test": "Vos attentes pendant le test",
        "Your expectation of a star per distance": "Votre attente d’une étoile selon la distance",
        "Distance from your circle with the star (0) to the other trained circle (6); below it the circle's outer diameter in px. Open squares: the two trained sizes.": "Distance entre votre cercle suivi de l’étoile (0) et l’autre cercle appris (6) ; en dessous, le diamètre extérieur du cercle en px. Carrés vides : les deux tailles apprises.",
        // the specification's sentence
        "The curve needs at least three ratings per circle size.": "Pour la courbe, il faut au moins trois estimations par taille de cercle.",
        "No complete test.": "Pas de test complet.",
        "Near minus far new sizes": "Tailles proches − éloignées",
        "points": "points",
        "distances 1, 2 minus 4, 5": "distances 1, 2 moins 4, 5",
        "Near new sizes (1, 2)": "Tailles proches (1, 2)",
        "Far new sizes (4, 5)": "Tailles éloignées (4, 5)",
        "No choice in time": "Hors délai",
        "learning phase ": "phase d’apprentissage ",
        " · test ": " · test ",
        "These values describe this one run. They are not a diagnosis or a grade.": "Ces valeurs décrivent cette seule passation. Ce n’est ni un diagnostic ni une note."
    })
} satisfies TaskRuntimeCopyEntry
