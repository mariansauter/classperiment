import { section, type TaskRuntimeCopyEntry } from "../types"

// valence_contingency (v0.18.4): the specification's German sentences
// (the title, the introduction, the answer areas "Angenehm" /
// "Unangenehm", the feedback "Falsche Kategorie" / "Keine Antwort", the
// buttons "12 Übungsdurchgänge starten", "Hauptaufgabe starten",
// "Weiter", "Fortsetzen", "Aufgabe überspringen", "k von 12 richtig und
// rechtzeitig", the question with "angenehm" / "unangenehm" / "weiß ich
// nicht", the main value's wording, the empty text and "Fehlende oder
// falsche Antworten belegen keine Unbewusstheit."), lower-case du; the
// other screen texts are drafted for review. The letter strings and the
// words are material: no entry ever names them.
export default {
    instructions: section({
        "Assigning words quickly": "Classer des mots rapidement",
        // the specification's introduction, verbatim
        "Decide as quickly and accurately as possible whether the lower word names something pleasant or unpleasant. Before it, a meaningless string of letters appears each time. Respond to the lower word. The keys for this are shown at the bottom of the screen.": "Indiquez le plus vite possible, en évitant les erreurs, si le mot du bas désigne quelque chose d’agréable ou de désagréable. Juste avant, une suite de lettres sans signification apparaît à chaque fois. Répondez au mot du bas. Les touches à utiliser sont indiquées en bas de l’écran.",
        "You can also tap the two areas at the bottom. Keep this page in front while the words are shown. You can skip the task at any time.": "Vous pouvez aussi appuyer sur les deux zones en bas. Gardez cette page au premier plan pendant l’affichage des mots. Vous pouvez passer la tâche à tout moment.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "En séance, l’explication et les résultats s’affichent une fois débloqués pour tout le groupe.",
        "12 practice trials, then 3 blocks of 48 trials and 4 short questions": "12 essais d’entraînement, puis 3 blocs de 48 essais et 4 courtes questions"
    }),
    runner: section({
        // the answer areas, the word table and the example
        "Pleasant": "Agréable",
        "Unpleasant": "Désagréable",
        "pleasant": "agréable",
        "unpleasant": "désagréable",
        "left": "gauche",
        "right": "droite",
        "F or the left area: pleasant. J or the right area: unpleasant.": "F ou la zone de gauche : agréable. J ou la zone de droite : désagréable.",
        "F or the left area: unpleasant. J or the right area: pleasant.": "F ou la zone de gauche : désagréable. J ou la zone de droite : agréable.",
        "Left area: pleasant. Right area: unpleasant.": "Zone de gauche : agréable. Zone de droite : désagréable.",
        "Left area: unpleasant. Right area: pleasant.": "Zone de gauche : désagréable. Zone de droite : agréable.",
        // the start screen
        "These six words appear. Sort each one into its category:": "Ces six mots vont apparaître. Classez chacun dans sa catégorie :",
        "First 12 practice trials with the sign XXXX, then 3 blocks of 48 trials and 4 short questions.": "D’abord 12 essais d’entraînement avec le signe XXXX, puis 3 blocs de 48 essais et 4 courtes questions.",
        "Start 12 practice trials": "Lancer les 12 essais d’entraînement",
        // the progress line ("Block 2 von 3 · Durchgang 17 von 48")
        "Practice": "Entraînement",
        "Trial ": "Essai ",
        " of 12": " sur 12",
        "Block ": "Bloc ",
        " of 3": " sur 3",
        " of 48": " sur 48",
        // the specification's feedback
        "Wrong category": "Mauvaise catégorie",
        "No answer": "Pas de réponse",
        // the practice screen ("k von 12 richtig und rechtzeitig")
        "The practice is over.": "L’entraînement est terminé.",
        " of 12 correct and in time": " sur 12 sans erreur et dans les temps",
        "For these words the answer did not fit or came too late:": "Pour ces mots, la réponse était fausse ou trop tardive :",
        "Some answers came in under 200 ms, too fast to count. Answer once you have read the lower word.": "Certaines réponses sont arrivées en moins de 200 ms, trop vite pour être comptées. Répondez seulement après avoir lu le mot du bas.",
        "Some trials were technically disturbed (page in the background, another window in front, a changed window or irregular display timing); they do not count here.": "Certains essais ont été perturbés pour des raisons techniques (page en arrière-plan, autre fenêtre au premier plan, fenêtre modifiée ou durée d’affichage irrégulière) ; ils ne comptent pas ici.",
        "If the words or the task are difficult for you, you can skip the task with “Skip task”. That is fine.": "Si les mots ou la tâche vous sont difficiles, choisissez « Passer la tâche ». Ce n’est pas un problème.",
        "The words and their categories:": "Les mots et leur catégorie :",
        "In the main part a letter string appears above instead of XXXX. Keep responding to the lower word. 3 blocks of 48 trials with a pause between the blocks.": "Dans la tâche proprement dite, une suite de lettres apparaît en haut à la place de XXXX. Continuez à répondre au mot du bas. Il y a 3 blocs de 48 essais, avec une pause entre les blocs.",
        "Start main task": "Passer à la tâche",
        // the pause between blocks
        "Pause. When you are ready, continue with “Continue”.": "Pause. Appuyez sur « Continuer » quand vous voulez.",
        "Next: block ": "Ensuite : bloc ",
        " of 3.": " sur 3.",
        "Continue": "Continuer",
        // the four questions
        "Finally, four short questions about the letter strings follow, each for at most 6 seconds.": "Pour finir, quatre courtes questions sur les suites de lettres, avec au plus 6 secondes pour chacune.",
        "Question ": "Question ",
        " of 4": " sur 4",
        "Which kind of word followed more often?": "Quel type de mot suivait le plus souvent ?",
        "don't know": "je ne sais pas",
        "Keys 1 to 3, or the arrow keys and Enter.": "Touches 1 à 3, ou les flèches et Entrée.",
        // the pause after a disturbance
        "The task paused: the page was in the background, another window was in front, or the window size or zoom changed during a trial. This trial is not counted. With “Resume”, the next trial follows.": "La tâche a été mise en pause : la page était en arrière-plan, une autre fenêtre était au premier plan, ou la taille de la fenêtre ou le zoom a changé pendant un essai. Cet essai ne compte pas. Appuyez sur « Reprendre » pour passer à l’essai suivant.",
        "The task paused because the page was in the background or another window was in front. Your last answer was saved. With “Resume”, the next trial follows.": "La tâche a été mise en pause, car la page était en arrière-plan ou une autre fenêtre était au premier plan. Votre dernière réponse a été enregistrée. Appuyez sur « Reprendre » pour passer à l’essai suivant.",
        "The task paused because the page was in the background or another window was in front. With “Resume”, the next trial follows.": "La tâche a été mise en pause, car la page était en arrière-plan ou une autre fenêtre était au premier plan. Appuyez sur « Reprendre » pour passer à l’essai suivant.",
        "The task paused because the page was in the background or another window was in front. With “Resume”, the next question follows.": "La tâche a été mise en pause, car la page était en arrière-plan ou une autre fenêtre était au premier plan. Appuyez sur « Reprendre » pour passer à la question suivante.",
        "The task paused because the page was in the background or another window was in front. With “Resume”, the question is shown again.": "La tâche a été mise en pause, car la page était en arrière-plan ou une autre fenêtre était au premier plan. Appuyez sur « Reprendre » pour revoir la question.",
        "Resume": "Reprendre",
        "Done. Thank you.": "Terminé, merci.",
        // "Skip task" and its question
        "Skip task": "Passer la tâche",
        "Skip the task? Your run is then not part of the class results.": "Passer la tâche ? Votre passation ne comptera alors pas dans les résultats du groupe.",
        "Back to the task": "Revenir à la tâche",
        "The question follows after this trial.": "La demande de confirmation s’affichera après cet essai.",
        "You can confirm skipping after this question.": "Vous pourrez confirmer que vous passez la tâche après cette question."
    }),
    summary: section({
        "Valence contingency learning: predictable word categories": "Apprentissage de contingences de valence : catégories de mots prévisibles",
        "You skipped the task. This run gives no values and is not part of the class results.": "Vous n’avez pas fait cette tâche. Cette passation ne donne aucune valeur et n’entre pas dans les résultats du groupe.",
        "This run follows an earlier start on this device. It is counted apart and is not part of the class results.": "Cette passation fait suite à un premier démarrage sur cet appareil. Elle est comptée à part et n’entre pas dans les résultats du groupe.",
        "More than 7 trials were technically disturbed (page in the background, another window in front, a changed window or irregular display timing). This run is therefore not part of the class comparison.": "Plus de 7 essais ont été perturbés pour des raisons techniques (page en arrière-plan, autre fenêtre au premier plan, fenêtre modifiée ou durée d’affichage irrégulière). Cette passation n’entre donc pas dans la comparaison du groupe.",
        // the specification's main value
        "Additional time for rare combinations: ": "Temps supplémentaire pour les combinaisons rares : ",
        "Per letter string, the median of your correct answers in rare combinations minus that in frequent combinations (blocks 2 and 3), then the mean of the four differences. A minus sign means faster in rare combinations.": "Pour chaque suite de lettres : médiane de vos bonnes réponses dans les combinaisons rares moins celle des combinaisons fréquentes (blocs 2 et 3), puis moyenne des quatre différences. Un signe moins signifie que vous avez répondu plus vite dans les combinaisons rares.",
        // the specification's empty text
        "For a complete RT comparison, there are not enough correct answers for all four letter strings.": "Pour une comparaison complète des TR, il n’y a pas assez de bonnes réponses pour chacune des quatre suites de lettres.",
        "Frequent combination": "Combinaison fréquente",
        "Rare combination": "Combinaison rare",
        "mean of four medians": "moyenne de quatre médianes",
        "Errors, frequent": "Erreurs, cas fréquents",
        "Errors, rare": "Erreurs, cas rares",
        "blocks 2 and 3": "blocs 2 et 3",
        "No answer in time": "Pas de réponse à temps",
        "blocks 2 and 3, of 96": "blocs 2 et 3, sur 96",
        "Under 200 ms": "Moins de 200 ms",
        "logged, not scored": "enregistrées, non comptées",
        "Rare − frequent, category named": "Rares − fréquentes, catégorie nommée",
        "Rare − frequent, category not named": "Rares − fréquentes, catégorie non nommée",
        " of 4 letter strings": " sur 4 suites de lettres",
        "Block 1 (lead-in, not in the main value): ": "Bloc 1 (phase d’apprentissage, hors valeur principale) : ",
        "Block 2: ": "Bloc 2 : ",
        "Block 3: ": "Bloc 3 : ",
        "frequent ": "fréquentes ",
        " · rare ": " · rares ",
        "Your four letter strings": "Vos quatre suites de lettres",
        "Letter string": "Suite de lettres",
        "Mostly followed by": "Surtout suivie de",
        "Your answer": "Votre réponse",
        "Fits?": "Correspond ?",
        "pleasant words": "mots agréables",
        "unpleasant words": "mots désagréables",
        "pleasant": "agréable",
        "unpleasant": "désagréable",
        "don't know": "je ne sais pas",
        "no answer": "pas de réponse",
        "fits": "correspond",
        "does not fit": "ne correspond pas",
        // the specification's sentence
        "Missing or wrong answers do not show that you learned without awareness.": "Des réponses manquantes ou fausses ne prouvent pas que vous avez appris sans en avoir conscience.",
        "These values describe this one run. They are not a diagnosis and say nothing about whether you like a letter string more or less.": "Ces valeurs décrivent cette seule passation. Elles ne constituent pas un diagnostic et ne disent rien sur le fait que vous aimiez plus ou moins une suite de lettres."
    })
} satisfies TaskRuntimeCopyEntry
