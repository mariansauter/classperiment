import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    // the runner, the result and the panel take their texts from the
    // material in the device's language (mouselabSearchMaterials.ts);
    // these are the instructions and the preview, verbatim from the
    // specification (lower-case du).
    // tests/mouselabSearch.test.ts checks that no German table changes a
    // text of the German material
    instructions: section({
        "Choosing a room": "Choisir une chambre",
        "Imagine you are looking for a room in a shared flat. You are about to make four decisions between rooms. Each room has four details: rent per month in € (bills included), travel time to the university in minutes, room size in m² and light from 1 (dark) to 5 (very bright). The details are covered. Tap or click a field to uncover it; it stays open until you open another field. Look at as many or as few details as you like, then choose the room you would take. There is no right or wrong choice and no time limit. The rooms and amounts are made up.": "Imaginez que vous cherchez une chambre en colocation. Vous allez faire quatre choix entre des chambres. Pour chaque chambre, il y a quatre informations : le loyer mensuel en € (charges comprises), le trajet jusqu’à l’université en minutes, la surface en m² et la luminosité de 1 (sombre) à 5 (très claire). Les informations sont cachées. Appuyez sur une case pour la découvrir ; elle reste ouverte jusqu’à ce que vous en ouvriez une autre. Regardez autant d’informations que vous voulez, peu ou beaucoup, puis choisissez la chambre que vous prendriez. Il n’y a pas de bon ou de mauvais choix, ni de temps limite. Les chambres et les montants sont inventés.",
        "Tap or click a grey field to see the detail; tapping it again closes it. Then choose the room's letter below and tap Save choice. With a keyboard: Tab takes you into the grid, the arrow keys move between fields, Enter or Space opens one.": "Appuyez sur une case grise pour voir l’information ; appuyez à nouveau pour la refermer. Choisissez ensuite la lettre de la chambre, en dessous, et appuyez sur « Enregistrer le choix ». Au clavier : Tab mène dans la grille, les touches fléchées font passer d’une case à l’autre, Entrée ou Espace ouvre la case.",
        "How to respond": "Comment répondre",
        "One practice round, then four decisions": "Un entraînement, puis quatre choix"
    }),
    // the preview on the instructions page (the café board, Café A · Price open)
    runner: section({
        // the interface texts the material module holds (mouselabSearchMaterials.ts): German from here since v0.23; the details, values, places and questions stay material
        "First you practise with two cafés.": "Vous commencez par vous entraîner avec deux cafés.",
        "Start practice": "Commencer l’entraînement",
        "Skip task": "Passer la tâche",
        "Practice": "Entraînement",
        "Tap or click a grey field to see the detail.": "Appuyez sur une case grise pour voir l’information.",
        "In practice: first open a field, then choose and save.": "Pendant l’entraînement : ouvrez d’abord une case, puis choisissez et enregistrez.",
        "Save choice": "Enregistrer le choix",
        "The practice is over. Next come four decisions between rooms in a shared flat. The fields work as in the practice.": "Fin de l’entraînement. Viennent maintenant quatre choix entre des chambres en colocation. Les cases fonctionnent comme pendant l’entraînement.",
        "Start the decisions": "Commencer les choix",
        "Decision 1 of 4": "Choix 1 sur 4",
        "Decision 2 of 4": "Choix 2 sur 4",
        "Decision 3 of 4": "Choix 3 sur 4",
        "Decision 4 of 4": "Choix 4 sur 4",
        "Grid with 2 rooms and four details. Arrow keys move between the fields, Enter or Space opens one.": "Grille de 2 chambres et quatre informations. Les touches fléchées font passer d’une case à l’autre, Entrée ou Espace ouvre la case.",
        "Grid with 5 rooms and four details. Arrow keys move between the fields, Enter or Space opens one.": "Grille de 5 chambres et quatre informations. Les touches fléchées font passer d’une case à l’autre, Entrée ou Espace ouvre la case.",
        "Grid with two cafés and two details. Arrow keys move between the fields, Enter or Space opens one.": "Grille de deux cafés et deux informations. Les touches fléchées font passer d’une case à l’autre, Entrée ou Espace ouvre la case.",
        "Done – thank you! Your choices have been saved.": "Terminé, merci ! Vos choix sont enregistrés.",
        "End task": "Arrêter la tâche",
        "End the task? Your choices so far will then not count towards the class result.": "Arrêter la tâche ? Vos choix ne seront alors pas comptés dans le résultat du groupe.",
        "Keep going": "Continuer",
        "End": "Arrêter"
    }),
    // the interface texts the material module holds (mouselabSearchMaterials.ts): German from here since v0.23; the details, values, places and questions stay material
    summary: section({
        "Information search (Mouselab)": "Recherche d’informations (Mouselab)",
        "You skipped the task; there are no values.": "Vous avez passé la tâche ; il n’y a pas de valeurs.",
        "Fields opened with 2 rooms": "Cases ouvertes avec 2 chambres",
        "Fields opened with 5 rooms": "Cases ouvertes avec 5 chambres",
        "Difference 5 − 2 rooms": "Différence 5 − 2 chambres",
        "Search index with 2 rooms": "Indice de recherche avec 2 chambres",
        "Search index with 5 rooms": "Indice de recherche avec 5 chambres",
        "Openings in total": "Ouvertures au total",
        "points": "points",
        "Your search in your first decision with five rooms": "Votre recherche lors de votre premier choix avec cinq chambres",
        "Chosen: room A": "Choisie : chambre A",
        "Chosen: room B": "Choisie : chambre B",
        "Chosen: room C": "Choisie : chambre C",
        "Chosen: room D": "Choisie : chambre D",
        "Chosen: room E": "Choisie : chambre E",
        "The numbers show the order in which you first opened the fields. You did not open the grey fields.": "Les nombres indiquent l’ordre dans lequel vous avez ouvert les cases pour la première fois. Vous n’avez pas ouvert les cases grises.",
        "In at least one decision you chose without opening a field. Your values therefore do not count towards the class's main value; your decisions appear only in the table of search extent.": "Pour au moins un choix, vous avez choisi sans ouvrir de case. Vos valeurs ne comptent donc pas dans la valeur principale du groupe ; vos choix apparaissent seulement dans le tableau sur l’étendue de la recherche.",
        "You ended the task early. Your values do not count towards the class result.": "Vous avez arrêté la tâche avant la fin. Vos valeurs ne comptent pas dans le résultat du groupe.",
        "This was a repeat on the same device; it does not count towards the class result.": "C’était une répétition sur le même appareil ; elle ne compte pas dans le résultat du groupe.",
        "For every decision, what was saved is which fields you opened, in which order, for how long and with what (mouse, finger, pen or keyboard), how long the decision took, whether the page was hidden meanwhile and which room you chose; from the practice only the number of openings. The rooms were made up; there was no right choice.": "Pour chaque choix, on a enregistré les cases que vous avez ouvertes, dans quel ordre, pendant combien de temps et avec quoi (souris, doigt, stylet ou clavier), la durée du choix, si la page a été masquée entre-temps et la chambre choisie ; pour l’entraînement, seulement le nombre d’ouvertures. Les chambres étaient inventées ; il n’y avait pas de bon choix.",
        "Board S1 (5 rooms)": "Grille S1 (5 chambres)",
        "Board S2 (5 rooms)": "Grille S2 (5 chambres)",
        "Board L1 (5 rooms)": "Grille L1 (5 chambres)",
        "Board L2 (5 rooms)": "Grille L2 (5 chambres)",
        "Room 1": "Chambre 1",
        "Room 2": "Chambre 2",
        "Room 3": "Chambre 3",
        "Room 4": "Chambre 4",
        "Room 5": "Chambre 5",
        "chosen": "choisie",
        "Share of persons who opened the field at least once; the positions were mixed for each person.": "Part des personnes qui ont ouvert la case au moins une fois ; les positions étaient mélangées pour chaque personne.",
        "No data yet.": "Pas encore de données."
    }, {
        // a label glued to the index ("random order: +0.12")
        "random order: ": "ordre aléatoire : "
    })
} satisfies TaskRuntimeCopyEntry
