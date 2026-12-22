import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Dot Reaction Task": "Tâche de réaction aux points",
        "Keep your eyes on the cross in the center of the screen.": "Gardez les yeux sur la croix au centre de l’écran pendant toute la tâche.",
        "After a short wait of varying length a dot flashes up on the left or on the right, or two dots flash up at once, one on each side.": "Après une courte attente de durée variable, un point apparaît brièvement à gauche ou à droite, ou bien deux points apparaissent en même temps, un de chaque côté.",
        "Tap a side button as quickly as you can as soon as you see a dot, no matter where it is or how many there are.": "Dès que vous voyez un point, appuyez le plus vite possible sur un bouton latéral, peu importe où il se trouve et combien il y en a.",
        "Press the key as quickly as you can as soon as you see a dot, no matter where it is or how many there are.": "Dès que vous voyez un point, appuyez sur la touche le plus vite possible, peu importe où il se trouve et combien il y en a.",
        "Use your dominant hand: always the same thumb on the same side button.": "Utilisez votre main dominante : toujours le même pouce sur le même bouton latéral.",
        "Use your dominant hand, always with the same finger.": "Utilisez votre main dominante, toujours avec le même doigt.",
        "Sometimes no dot appears. Then do not respond.": "Parfois, aucun point n’apparaît. Dans ce cas, ne répondez pas.",
        "Response Key": "Touche de réponse",
        "[J] or space bar": "[J] ou barre d’espace",
        "Tap one side button": "Appuyez sur un bouton latéral"
    }),
    runner: section({
        "Please press only when one or two dots appear.": "N’appuyez que lorsqu’un ou deux points apparaissent.",
        "Respond as soon as a dot appears": "Répondez dès qu’un point apparaît"
    }),
    summary: section({
        "Redundancy Gain": "Gain de redondance",
        "One dot minus two dots": "Un point moins deux points",
        "One Dot": "Un point",
        "Two Dots": "Deux points",
        "Both sides at once": "Des deux côtés à la fois",
        "Left:": "Gauche :",
        "Right:": "Droite :",
        "mean": "moyenne",
        "Too many responses without a dot or too many missed dots for a reliable result": "Trop de réponses sans point ou trop de points manqués pour un résultat fiable"
    }, {
        "Missed: ": "Omissions : ",
        "False alarms: ": "Fausses alarmes : ",
        "Too early: ": "Trop tôt : "
    })
} satisfies TaskRuntimeCopyEntry
