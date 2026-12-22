import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Four short judgement questions": "Quatre courtes questions de jugement",
        "You read four invented short cases. In two cases you compare statements; in two cases you give a probability in percent. Please use only the information of the respective text and answer on your own.": "Vous allez lire quatre courts cas inventés. Dans deux cas, vous comparez des affirmations ; dans les deux autres, vous donnez une probabilité en pourcentage. Tenez-vous-en aux informations du texte et répondez sans aide.",
        "Statements are meant literally: additional attributes remain open when a statement does not mention them. There is no time limit. You may skip any case. The explanation follows after the shared reveal.": "Les affirmations sont à prendre au pied de la lettre : quand une affirmation ne mentionne pas une caractéristique, la question reste ouverte. Il n’y a pas de limite de temps. Vous pouvez passer n’importe quel cas. L’explication viendra une fois les résultats présentés à tout le groupe.",
        "How to respond": "Comment répondre",
        "Choose a statement or type a percentage": "Choisir une affirmation ou saisir un pourcentage",
        "Total cases: 4": "Nombre de cas : 4"
    }),
    runner: section({
        "Case 1 of 2": "Cas 1 sur 2",
        "Which statement is more probable?": "Quelle affirmation est la plus probable ?",
        "Statement 1": "Affirmation 1",
        "Statement 2": "Affirmation 2",
        "Both equally probable": "Aussi probables l’une que l’autre",
        "Then two probability questions": "Puis deux questions de probabilité",
        "Continue": "Continuer",
        "Confirm answer": "Valider la réponse",
        "Confirm probability": "Valider la probabilité",
        "Skip this case": "Passer ce cas",
        "Your answers are saved.": "Vos réponses sont enregistrées.",
        // material interface texts (v0.23): the German variant derives them from these keys
        "Two probability questions follow now.": "Viennent maintenant deux questions de probabilité.",
        "Please enter a whole number from 0 to 100, or skip the case.": "Saisissez un nombre entier de 0 à 100, ou passez ce cas."
    }, {
        "Part 1 · Compare statements · Case ": "Partie 1 · Comparer des affirmations · Cas ",
        "Part 2 · Estimate probabilities · Case ": "Partie 2 · Estimer des probabilités · Cas ",
        " of 2": " sur 2"
    }),
    summary: section({
        "Representativeness: conjunction and base rates": "Représentativité : conjonction et taux de base",
        "Part 1: comparing statements": "Partie 1 : comparer des affirmations",
        "Part 2: estimating probabilities": "Partie 2 : estimer des probabilités",
        "Your answer: ": "Votre réponse : ",
        "skipped / not answered": "question passée / sans réponse",
        "Your probability": "Votre probabilité",
        "Share given": "Proportion indiquée",
        "Deviation": "Écart",
        "matches the share given": "correspond à la proportion indiquée",
        "pts": "pts"
    })
} satisfies TaskRuntimeCopyEntry
