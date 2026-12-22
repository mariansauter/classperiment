import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form; the words,
// categories, stems and practice words are stimuli and never keys here,
// and the task has no substring entry (tests/retrievalInducedForgetting.test.ts
// checks both pools against every section).
export default {
    instructions: section({
        // the neutral title and the specification's intro, verbatim (lower-case du)
        "Categories and examples": "Catégories et exemples",
        "You will see pairs of a category and an example, such as WEATHER – Hail. Remember the pairs well. Afterwards you will be asked for some of the examples: you see the category and the beginning of the word and type the whole word. After a short task with digits, there are more questions about the pairs. Please do not take notes and keep this page in front.": "Vous allez voir des paires formées d’une catégorie et d’un exemple, comme MÉTÉO – Grêle. Retenez bien ces paires. Ensuite, on vous demandera certains exemples : vous voyez la catégorie et le début du mot, et vous saisissez le mot entier. Après une courte tâche avec des chiffres, d’autres questions portent sur les paires. Ne prenez pas de notes et gardez cette page au premier plan.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "En séance, l’explication et les résultats s’affichent une fois débloqués pour tout le groupe."
    }),
    runner: section({
        // the example on the instructions page and the field's button
        "Next": "Suivant",
        // the start screen: the title, the intro and the specification's buttons
        "Categories and examples": "Catégories et exemples",
        "You will see pairs of a category and an example, such as WEATHER – Hail. Remember the pairs well. Afterwards you will be asked for some of the examples: you see the category and the beginning of the word and type the whole word. After a short task with digits, there are more questions about the pairs. Please do not take notes and keep this page in front.": "Vous allez voir des paires formées d’une catégorie et d’un exemple, comme MÉTÉO – Grêle. Retenez bien ces paires. Ensuite, on vous demandera certains exemples : vous voyez la catégorie et le début du mot, et vous saisissez le mot entier. Après une courte tâche avec des chiffres, d’autres questions portent sur les paires. Ne prenez pas de notes et gardez cette page au premier plan.",
        "Try the procedure": "Essayer d’abord",
        "Skip task": "Passer la tâche",
        // the screens between the phases: the specification's sentences, verbatim
        "The practice was paused. Continue when you are ready.": "L’entraînement a été mis en pause. Continuez quand vous voulez.",
        "Continue": "Continuer",
        "Now two sample questions. Type the whole word and press Enter or “Next”.": "Voici maintenant deux questions d’exemple. Saisissez le mot entier, puis appuyez sur Entrée ou « Suivant ».",
        "Start the sample questions": "Commencer les questions d’exemple",
        "You will now see 24 pairs of a category and an example, each for 3 seconds. Remember as many pairs as you can. Please do not take notes.": "Vous allez voir 24 paires catégorie–exemple, chacune pendant 3 secondes. Retenez autant de paires que possible. Ne prenez pas de notes.",
        "Start the pairs": "Commencer les paires",
        "The page was in the background, so the pairs were interrupted. This run does not count for the class comparison; you can still finish the task.": "La page est passée en arrière-plan, ce qui a interrompu les paires. Cette passation n’entre pas dans les résultats du groupe ; vous pouvez quand même terminer la tâche.",
        "Now some questions about the pairs. You see the category and the first two letters of a word from the pairs. Type the whole word and press Enter or “Next”. If nothing comes to mind, just press “Next”. You have up to 7 seconds each.": "Voici maintenant quelques questions sur les paires. Vous voyez la catégorie et les deux premières lettres d’un mot des paires. Saisissez le mot entier, puis appuyez sur Entrée ou « Suivant ». Si rien ne vous vient, appuyez simplement sur « Suivant ». Vous avez chaque fois jusqu’à 7 secondes.",
        "Start the questions": "Commencer les questions",
        "The page was in the background, so the questions were interrupted. This run does not count for the class comparison; you can still finish the task.": "La page est passée en arrière-plan, ce qui a interrompu les questions. Cette passation n’entre pas dans les résultats du groupe ; vous pouvez quand même terminer la tâche.",
        "A short task with digits: decide for each digit whether it is even or odd. Key F or “even”, key J or “odd”. Each digit stays for 3 seconds.": "Courte tâche avec des chiffres : pour chaque chiffre, indiquez s’il est pair ou impair. Touche F ou « pair », touche J ou « impair ». Chaque chiffre reste affiché 3 secondes.",
        "Start the digits": "Commencer les chiffres",
        "Finally: you see a category and the first letter of a word from the pairs. Type the whole word. There is no feedback. You have up to 8 seconds each.": "Pour finir : vous voyez une catégorie et la première lettre d’un mot des paires. Saisissez le mot entier. Cette fois, vous ne voyez pas si votre réponse est correcte. Vous avez chaque fois jusqu’à 8 secondes.",
        "Start the final questions": "Commencer les dernières questions",
        "The page was in the background. This question does not count. The next question follows.": "La page est passée en arrière-plan. Cette question ne compte pas. Voici la question suivante.",
        "Done. Your answers are saved.": "Terminé. Vos réponses sont enregistrées.",
        // the progress lines: exact entries only (no key of this task occurs in a stimulus)
        "Practice · Pair ": "Entraînement · paire ",
        " of 2": " sur 2",
        "Pair ": "Paire ",
        " of 24": " sur 24",
        "Practice · Question ": "Entraînement · question ",
        "Question ": "Question ",
        " of 18": " sur 18",
        "Digit ": "Chiffre ",
        " of 10": " sur 10",
        // the sample questions' feedback, the field's name and status lines, the practice hint
        "Correct.": "Correct.",
        "The word was: ": "Le mot était : ",
        "word begins with": "le mot commence par",
        "Please type one word only.": "Saisissez un seul mot.",
        "At most 40 characters.": "40 caractères au maximum.",
        "Nothing comes to mind? Just press “Next”.": "Rien ne vous vient ? Appuyez simplement sur « Suivant ».",
        // the digits
        "Even or odd?": "Pair ou impair ?",
        "even": "pair",
        "odd": "impair",
        // "End task" (the platform's EndTaskControl): the specification's wording
        "End task": "Arrêter la tâche",
        "End the task now? Your answers so far will then not be analysed.": "Arrêter la tâche maintenant ? Vos réponses ne seront alors pas analysées.",
        "Continue task": "Continuer la tâche",
        "The task stops after the current pair, question or digit.": "La tâche s’arrêtera après la paire, la question ou le chiffre en cours."
    }),
    summary: section({
        "You skipped the task.": "Vous n’avez pas fait cette tâche.",
        "You ended the task early. No result was computed.": "Vous avez arrêté la tâche avant la fin. Aucun résultat n’a été calculé.",
        // the specification's four tiles and two sentences
        "Practised words (Rp+)": "Mots pratiqués (Rp+)",
        "Comparison words for Rp+ (Nrp+)": "Mots de référence pour Rp+ (Nrp+)",
        "Unpractised words from practised categories (Rp−)": "Mots non pratiqués des catégories pratiquées (Rp−)",
        "Comparison words for Rp− (Nrp−)": "Mots de référence pour Rp− (Nrp−)",
        " of ": " sur ",
        "Your difference Nrp− minus Rp−: ": "Votre différence Nrp− moins Rp− : ",
        "Your practice benefit Rp+ minus Nrp+: ": "Votre gain dû à la pratique, Rp+ moins Nrp+ : ",
        "cannot be determined": "non calculable",
        " points": " points",
        "In the first questions you practised words from: ": "Dans la première série de questions, vous avez pratiqué des mots de ces catégories : ",
        "With six words each, a single word shifts your value by about 17 points. Your own value is therefore very uncertain; only the class mean says something.": "Avec six mots par condition, un seul mot déplace votre valeur d’environ 17 points. Votre valeur personnelle est donc très incertaine ; seule la moyenne du groupe est parlante.",
        // why the run is not in the comparison (the specification's example for the study)
        "Your run is not in the class comparison because it repeats an earlier start on this device.": "Votre passation n’est pas comptée dans les résultats du groupe, car elle répète un démarrage antérieur sur cet appareil.",
        "Your run is not in the class comparison because the first questions were interrupted.": "Votre passation n’est pas comptée dans les résultats du groupe, car la première série de questions a été interrompue.",
        "Your run is not in the class comparison because the pairs were interrupted.": "Votre passation n’est pas comptée dans les résultats du groupe, car la présentation des paires a été interrompue.",
        "Your run is not in the class comparison because the first questions have no answer.": "Votre passation n’est pas comptée dans les résultats du groupe, car la première série de questions n’a reçu aucune réponse.",
        "Your run is not in the class comparison because the final questions have no answer.": "Votre passation n’est pas comptée dans les résultats du groupe, car les dernières questions n’ont reçu aucune réponse.",
        "Your run is not in the class comparison because too few questions were valid.": "Votre passation n’est pas comptée dans les résultats du groupe, car trop peu de questions étaient valides.",
        "Your run is not in the class comparison because it used an earlier word list.": "Votre passation n’est pas comptée dans les résultats du groupe, car elle utilisait une ancienne liste de mots.",
        // the specification's debriefing: in a session, and on /try
        "Which categories you practised was assigned at random. The server handed out four versions in turn, so across the class every category and every word was practised about equally often. The question was how practising some words affects the other words of the same category.": "Les catégories que vous avez pratiquées ont été tirées au hasard. Le serveur a distribué quatre versions à tour de rôle, si bien que dans le groupe, chaque catégorie et chaque mot ont été pratiqués à peu près aussi souvent. La question était de savoir comment la pratique de certains mots agit sur les autres mots de la même catégorie.",
        "Which categories you practised was assigned at random. Across many people, every category and every word is practised equally often. The question was how practising some words affects the other words of the same category.": "Les catégories que vous avez pratiquées ont été tirées au hasard. Sur un grand nombre de personnes, chaque catégorie et chaque mot sont pratiqués aussi souvent. La question était de savoir comment la pratique de certains mots agit sur les autres mots de la même catégorie.",
        // the projector's panel (rendered with this section)
        "German word material": "Matériel en allemand",
        "English word material": "Matériel en anglais",
        "Half": "Moitié",
        "Category": "Catégorie",
        "Set 1": "Lot 1",
        "Set 2": "Lot 2",
        "The server assigned per person which half and which set were practised (versions A1, A2, B1, B2).": "Le serveur a attribué à chaque personne la moitié et le lot à pratiquer (versions A1, A2, B1, B2)."
    })
} satisfies TaskRuntimeCopyEntry
