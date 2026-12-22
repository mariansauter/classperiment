import { section, type TaskRuntimeCopyEntry } from "../types"

// Since v0.23 the interface texts of endowmentHypotheticalMaterials.ts come
// from here (the English variant's texts are the keys); the introduction, the
// object, the roles, the price prompt and the answers to choose from, the
// role question and the awareness question stay material
export default {
    instructions: section({
        "An object and its price": "Un objet et son prix"
    }),
    runner: section({
        "Drawing: an upright dark grey A5 notebook with a darker spine on the left and a light grey page edge on the right": "Dessin : un carnet A5 gris foncé, posé à la verticale, avec un dos plus foncé à gauche et une tranche gris clair à droite",
        "Amount in euros": "Montant en euros",
        "Or choose an alternative answer:": "Ou choisissez une autre réponse :",
        "Please enter 0 to 1000 € or choose the matching alternative answer.": "Saisissez un montant de 0 à 1000 €, ou choisissez l’autre réponse qui convient.",
        "Please enter a number with at most two decimal places and without a thousands separator.": "Saisissez un nombre avec deux décimales au maximum, sans séparateur de milliers.",
        "After you press “Continue”, the answer can no longer be changed.": "Une fois que vous aurez appuyé sur « Continuer », vous ne pourrez plus modifier la réponse.",
        "Your role": "Votre rôle",
        "Thank you. This run ends here; no price is recorded.": "Merci. Cette passation s’arrête ici ; aucun prix n’est enregistré.",
        "The object and your role": "L’objet et votre rôle",
        "A question about your role": "Une question sur votre rôle",
        "Your price": "Votre prix",
        "One last question": "Une dernière question",
        "Continue": "Continuer",
        "Thank you. Your answers are saved.": "Merci. Vos réponses sont enregistrées."
    }),
    summary: section({
        "Drawing: an upright dark grey A5 notebook with a darker spine on the left and a light grey page edge on the right": "Dessin : un carnet A5 gris foncé, posé à la verticale, avec un dos plus foncé à gauche et une tranche gris clair à droite",
        "Endowment effect: hypothetical valuations": "Effet de dotation : évaluations hypothétiques",
        "“My amount is above 1000 €”": "« Mon montant dépasse 1000 € »",
        "“I would not give it up for any amount of money”": "« Je ne le céderais pour aucune somme »",
        "“I do not want to give an amount”": "« Je ne veux pas indiquer de montant »",
        "“I would not buy it” (a highest buying price of 0 €)": "« Je ne l’achèterais pas » (prix d’achat maximal de 0 €)",
        "Your imagined role": "Votre rôle imaginé",
        "Selling role: the lowest price at which you would give up the notebook (WTA, willingness to accept)": "Rôle du vendeur : le prix le plus bas auquel vous céderiez le carnet (WTA, consentement à recevoir)",
        "Buying role: the highest price you would pay for the notebook (WTP, willingness to pay)": "Rôle de l’acheteur : le prix le plus élevé que vous paieriez pour le carnet (WTP, consentement à payer)",
        "Was it clear to you that the situation was only imagined?": "Était-il clair pour vous que la situation était seulement imaginée ?",
        "not asked": "non posée",
        "This run follows an earlier run on this device. It is counted apart and is not part of the class results.": "Cette passation suit une passation antérieure sur cet appareil. Elle est comptée à part et n’entre pas dans les résultats du groupe.",
        "The object": "L’objet",
        "You answered in the imagined selling role: ": "Vous avez répondu en vous imaginant dans le rôle du vendeur : ",
        "You answered in the imagined buying role: ": "Vous avez répondu en vous imaginant dans le rôle de l’acheteur : ",
        ". Neither your personal endowment effect nor a measure of your loss aversion can be determined from this.": ". On ne peut en déduire ni votre effet de dotation personnel, ni une mesure de votre aversion aux pertes.",
        "Your imagined role was the selling role. The role question was answered differently twice, so this run contains no price. Neither your personal endowment effect nor a measure of your loss aversion can be determined from this.": "Le rôle à imaginer était celui du vendeur. Deux fois, votre réponse à la question sur le rôle ne correspondait pas ; cette passation ne contient donc aucun prix. On ne peut en déduire ni votre effet de dotation personnel, ni une mesure de votre aversion aux pertes.",
        "Your imagined role was the buying role. The role question was answered differently twice, so this run contains no price. Neither your personal endowment effect nor a measure of your loss aversion can be determined from this.": "Le rôle à imaginer était celui de l’acheteur. Deux fois, votre réponse à la question sur le rôle ne correspondait pas ; cette passation ne contient donc aucun prix. On ne peut en déduire ni votre effet de dotation personnel, ni une mesure de votre aversion aux pertes."
    })
} satisfies TaskRuntimeCopyEntry
