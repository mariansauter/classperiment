import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction and its
// addition, the pause line, the end sentence, the empty text, the type
// names, the table headers) in lower-case du; the rest drafted for
// review. The decks carry no words; numbers are formatted by the page.
export default {
    instructions: section({
        // the specification's neutral title
        "Four Decks": "Quatre paquets",
        // the specification's instruction, verbatim
        "You start with 2,000 points. Choose one of the four decks 100 times. Each draw brings points and can also cost points. Try to have as many points as possible at the end. On every draw you can freely decide which deck you choose.": "Vous commencez avec 2 000 points. Choisissez 100 fois l’un des quatre paquets. Chaque tirage rapporte des points et peut aussi en faire perdre. Essayez d’avoir le plus de points possible à la fin. À chaque tirage, vous choisissez librement le paquet.",
        // the specification's addition, verbatim
        "The points are hypothetical. A low score has no consequences. The four decks stay available; their rules do not change during your participation.": "Les points sont fictifs. Un score bas n’a aucune conséquence. Les quatre paquets restent disponibles et leurs règles ne changent pas pendant votre participation.",
        "F, G, H and J choose decks 1 to 4 from left to right; you can also tap or click a deck. After each choice you first see the gain, then the whole result with your new score.": "Les touches F, G, H et J choisissent les paquets 1 à 4, de gauche à droite ; vous pouvez aussi appuyer sur un paquet. Après chaque choix, vous voyez d’abord le gain, puis le résultat complet avec votre nouveau score.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "En séance, l’explication et les résultats s’affichent une fois débloqués pour tout le groupe.",
        "2 practice draws, then 100 decisions; about 8–12 minutes, longer at your own pace": "2 tirages d’entraînement, puis 100 choix ; environ 8 à 12 minutes, plus si vous prenez votre temps"
    }),
    runner: section({
        // the progress ("Entscheidung 17 von 100") and the score; also the example screen
        "Decision ": "Choix ",
        " of 100": " sur 100",
        "Score ": "Score : ",
        // the start screen
        "First, two practice draws from a separate practice deck. They are not scored.": "D’abord, deux tirages d’entraînement dans un paquet à part. Ils ne comptent pas.",
        "In the practice, F, G, H or J or a click on the practice deck draws a card.": "Pendant l’entraînement, appuyez sur F, G, H ou J, ou cliquez sur le paquet d’entraînement pour tirer une carte.",
        "In the practice, tap the practice deck.": "Pendant l’entraînement, appuyez sur le paquet d’entraînement.",
        "Start two practice draws": "Commencer l’entraînement",
        // after a reload
        "Your decisions so far are saved. The task continues where you left off.": "Vos choix sont enregistrés. La tâche reprend là où elle s’était arrêtée.",
        // the practice
        "Practice draw ": "Tirage d’entraînement ",
        " of 2": " sur 2",
        "Practice score ": "Score d’entraînement : ",
        "Practice": "Entraînement",
        "Practice deck": "Paquet d’entraînement",
        // a deck's name for screen readers ("Stapel 2")
        "Deck ": "Paquet ",
        // the keys under the practice deck
        "F G H J": "F G H J",
        // the feedback (the specification's steps)
        "Shown again after an interruption": "Affiché à nouveau après une interruption",
        "Gain ": "Gain ",
        "Gain": "Gain",
        "Extra loss": "Perte supplémentaire",
        "Change": "Variation",
        "New practice score": "Nouveau score d’entraînement",
        "New score": "Nouveau score",
        // the specification's line after 30 s without a choice
        "Do you need a break? You can continue here.": "Besoin d’une pause ? Vous pourrez reprendre ici.",
        // the whole result for screen readers
        ", extra loss ": ", perte supplémentaire ",
        ", change ": ", variation ",
        ", new practice score ": ", nouveau score d’entraînement ",
        ", new score ": ", nouveau score ",
        // the screen after the practice
        "Now the task begins with 2,000 points and four new decks.": "La tâche commence maintenant avec 2 000 points et quatre nouveaux paquets.",
        "The practice deck tells you nothing about the four new decks.": "Le paquet d’entraînement ne dit rien des quatre nouveaux paquets.",
        "F, G, H and J choose decks 1 to 4 from left to right; you can also click a deck.": "Les touches F, G, H et J choisissent les paquets 1 à 4, de gauche à droite ; vous pouvez aussi choisir un paquet d’un clic.",
        "Tap a deck to choose it.": "Appuyez sur un paquet pour le choisir.",
        "Start 100 decisions": "Commencer les 100 choix",
        // the specification's sentence after an end
        "Your decisions so far have been recorded. The full learning comparison needs 100 decisions.": "Vos choix jusqu’ici ont été enregistrés. La comparaison complète de l’apprentissage demande 100 choix.",
        "Done. Thank you.": "Terminé, merci.",
        // the specification's button and the drafted dialog
        "End task": "Arrêter la tâche",
        "End the task now? Your decisions so far are kept, but the full learning comparison needs 100 decisions.": "Arrêter la tâche maintenant ? Vos choix sont conservés, mais la comparaison complète de l’apprentissage demande 100 choix.",
        "Continue": "Continuer",
        "The question to end the task follows after this feedback.": "La demande de confirmation s’affichera après ce tirage."
    }),
    summary: section({
        // the colon that code puts after a number or a name ("Block 1: 8 of 20", "Deck 2: C") is a text of
        // its own, so a language can write it with a space before it (French)
        ": ": " : ",
        // the task's name after the reveal (no IGT on the students' side)
        "Four decks: learning from gains and losses": "Quatre paquets : apprendre des gains et des pertes",
        // the specification's sentence
        "Your decisions so far have been recorded. The full learning comparison needs 100 decisions.": "Vos choix jusqu’ici ont été enregistrés. La comparaison complète de l’apprentissage demande 100 choix.",
        "This run follows an earlier start on this device in this session. It is counted apart and is not part of the class results.": "La tâche avait déjà été commencée sur cet appareil pendant cette séance. Cette passation est comptée à part et n’entre pas dans les résultats du groupe.",
        // the own decks with their types (the specification's type names)
        "Your four decks": "Vos quatre paquets",
        "Each deck had one of four point schedules. Positions and schedules stayed the same for all 100 decisions.": "Chaque paquet suivait l’un des quatre barèmes de points. Les positions et les barèmes sont restés les mêmes pendant les 100 choix.",
        "Deck ": "Paquet ",
        "A: frequent losses, unfavourable": "A : pertes fréquentes, défavorable",
        "B: rare large loss, unfavourable": "B : grosse perte rare, défavorable",
        "C: frequent small losses, favourable": "C : petites pertes fréquentes, favorable",
        "D: rare medium loss, favourable": "D : perte moyenne rare, favorable",
        "Gain per draw ": "Gain par tirage : ",
        " · extra losses in ten draws ": " · pertes supplémentaires sur dix tirages : ",
        " · net per ten draws ": " · solde pour dix tirages : ",
        "Your choices: ": "Vos choix : ",
        " of ": " sur ",
        // the own curve
        "Your choices from C and D per block": "Vos choix de C et D par bloc",
        "Your share of choices from C and D per block": "Votre part de choix de C et D par bloc",
        "Block ": "Bloc ",
        " from C or D": " tirés de C ou D",
        " (incomplete block)": " (bloc incomplet)",
        "Show your incomplete curve": "Afficher votre courbe incomplète",
        "Incomplete: only blocks with all 20 decisions have a share. This curve is in no class figure.": "Incomplet : seuls les blocs complets (20 choix) ont une proportion calculée. Cette courbe ne figure dans aucun graphique du groupe.",
        // the tiles
        "Block 5 minus block 1": "Bloc 5 moins bloc 1",
        "percentage points": "points de pourcentage",
        "share of choices from C and D": "part des choix de C et D",
        "Net choice score": "Score net",
        "choices from C and D minus A and B, from −100 to +100": "choix de C et D moins A et B, de −100 à +100",
        "Final score": "Score final",
        "game points": "points de jeu",
        "after ": "après ",
        " decisions": " choix",
        " decision": " choix",
        "Extra losses": "Pertes supplémentaires",
        "in ": "lors de ",
        " draws": " tirages",
        " draw": " tirage",
        "Switches": "Changements",
        "between consecutive decisions": "entre deux choix successifs",
        "These values describe this one run. Single gains and the final total can turn out favourable or unfavourable by chance; they are not a diagnosis or a grade.": "Ces valeurs décrivent uniquement cette passation. Les gains isolés et le total final peuvent être favorables ou défavorables par hasard ; ce n’est ni un diagnostic ni une note.",
        // the projector's panel after the reveal (the specification's table headers)
        "Every student had the four deck types at their own positions 1 to 4 (24 balanced orders); their personal result shows their own. Within every ten draws from a deck the extra losses came in a random order.": "Chaque personne avait les quatre types de paquets à ses propres positions 1 à 4 (24 ordres équilibrés) ; son résultat personnel montre les siennes. Sur chaque série de dix tirages dans un paquet, les pertes supplémentaires arrivaient dans un ordre aléatoire.",
        "Type": "Type",
        "Gain on every draw": "Gain à chaque tirage",
        "Extra losses in ten own draws": "Pertes supplémentaires sur dix tirages du paquet",
        "Net / ten draws": "Solde / dix tirages",
        "Mean net / draw over a full cycle": "Solde moyen / tirage sur un cycle complet",
        "Always A or always B: ": "Toujours A ou toujours B : ",
        " points after 100 draws; always C or always D: ": " points après 100 tirages ; toujours C ou toujours D : ",
        " points (start: ": " points (départ : "
    })
} satisfies TaskRuntimeCopyEntry
