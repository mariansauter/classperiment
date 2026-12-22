import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Posner Cueing Task": "Tâche d’indiçage de Posner",
        "Keep your eyes on the center cross ": "Gardez les yeux sur la croix centrale ",
        "Two boxes will appear on the screen. Before the target appears, you will see a brief flash (a cue).": "Deux cadres apparaissent à l’écran. Avant l’apparition de la cible, vous voyez un bref flash (l’indice).",
        "Sometimes the left or right box will flash.": "Parfois, c’est le cadre de gauche ou celui de droite qui clignote.",
        "Sometimes both boxes will flash at the same time.": "Parfois, les deux cadres clignotent en même temps.",
        "Shortly after, a triangle (the target) appears in one of the boxes, pointing up or down. Press the key for its direction; the box it appears in does not matter.": "Peu après, un triangle (la cible) apparaît dans l’un des cadres, la pointe vers le haut ou vers le bas. Appuyez sur la touche qui correspond à sa direction ; peu importe le cadre où il apparaît.",
        "Shortly after, a triangle (the target) appears in one of the boxes, pointing up or down. Tap the button for its direction; the box it appears in does not matter.": "Peu après, un triangle (la cible) apparaît dans l’un des cadres, la pointe vers le haut ou vers le bas. Appuyez sur le bouton qui correspond à sa direction ; peu importe le cadre où il apparaît.",
        "▲ Up": "▲ Haut",
        "▼ Down": "▼ Bas",
        // 1.2 (v0.29.0): the central arrow's instructions; the rule names 3 out of 4 at 75 %,
        // "half" at 50 %, else the percentage
        "Keep your eyes on the center of the screen the whole time, also while the arrow is shown.": "Gardez les yeux au centre de l’écran du début à la fin, y compris quand la flèche est affichée.",
        "Two boxes will appear on the screen. Before the target appears, the cross in the center turns into an arrow that points to the left or the right box.": "Deux cadres apparaissent à l’écran. Avant l’apparition de la cible, la croix du centre se transforme en une flèche qui désigne le cadre de gauche ou celui de droite.",
        "In 3 out of 4 trials, the arrow points to the box in which the triangle appears.": "Dans 3 cas sur 4, la flèche désigne le cadre où apparaît le triangle.",
        "The arrow points to the box with the triangle in only half of the trials, so it does not help you predict the box.": "La flèche ne désigne le cadre du triangle que dans la moitié des cas : elle ne permet donc pas de prévoir où il apparaîtra.",
        // fragments around the percentage ("In about " 85 " % of the trials, ..."), read as one sentence
        "In about ": "Dans environ ",
        " % of the trials, the arrow points to the box in which the triangle appears.": " % des cas, la flèche désigne le cadre où apparaît le triangle."
    }),
    summary: section({
        "Invalid - Valid": "Invalide − valide",
        "Valid RT": "TR (indice valide)",
        "Invalid RT": "TR (indice invalide)",
        "Neutral RT": "TR (indice neutre)"
    })
} satisfies TaskRuntimeCopyEntry
