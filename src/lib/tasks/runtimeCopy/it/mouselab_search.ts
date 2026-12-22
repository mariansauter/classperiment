import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    // the runner, the result and the panel take their texts from the
    // material in the device's language (mouselabSearchMaterials.ts);
    // these are the instructions and the preview, verbatim from the
    // specification (lower-case du).
    // tests/mouselabSearch.test.ts checks that no German table changes a
    // text of the German material
    instructions: section({
        "Choosing a room": "Scegliere una camera",
        "Imagine you are looking for a room in a shared flat. You are about to make four decisions between rooms. Each room has four details: rent per month in € (bills included), travel time to the university in minutes, room size in m² and light from 1 (dark) to 5 (very bright). The details are covered. Tap or click a field to uncover it; it stays open until you open another field. Look at as many or as few details as you like, then choose the room you would take. There is no right or wrong choice and no time limit. The rooms and amounts are made up.": "Immagina di cercare una camera in un appartamento condiviso. Stai per prendere quattro decisioni tra diverse camere. Per ogni camera ci sono quattro informazioni: affitto mensile in € (spese incluse), tempo di tragitto fino all’università in minuti, dimensione della camera in m² e luminosità da 1 (buia) a 5 (molto luminosa). Le informazioni sono coperte. Tocca o fai clic su una casella per scoprirla; resta aperta finché non ne apri un’altra. Guarda tutte le informazioni che vuoi, tante o poche, poi scegli la camera che prenderesti. Non c’è una scelta giusta o sbagliata e non c’è limite di tempo. Le camere e gli importi sono inventati.",
        "Tap or click a grey field to see the detail; tapping it again closes it. Then choose the room's letter below and tap Save choice. With a keyboard: Tab takes you into the grid, the arrow keys move between fields, Enter or Space opens one.": "Tocca o fai clic su una casella grigia per vedere l’informazione; se la tocchi di nuovo, si chiude. Poi scegli qui sotto la lettera della camera e tocca «Salva la scelta». Con la tastiera: Tab ti porta nella griglia, con i tasti freccia ti sposti tra le caselle, con Invio o la barra spaziatrice ne apri una.",
        "How to respond": "Come rispondere",
        "One practice round, then four decisions": "Una fase di pratica, poi quattro decisioni"
    }),
    // the preview on the instructions page (the café board, Café A · Price open)
    runner: section({
        // the interface texts the material module holds (mouselabSearchMaterials.ts): German from here since v0.23; the details, values, places and questions stay material
        "First you practise with two cafés.": "Prima fai pratica con due bar.",
        "Start practice": "Inizia la pratica",
        "Skip task": "Salta il compito",
        "Practice": "Fase di pratica",
        "Tap or click a grey field to see the detail.": "Tocca o fai clic su una casella grigia per vedere l’informazione.",
        "In practice: first open a field, then choose and save.": "Nella fase di pratica: prima apri una casella, poi scegli e salva.",
        "Save choice": "Salva la scelta",
        "The practice is over. Next come four decisions between rooms in a shared flat. The fields work as in the practice.": "La pratica è finita. Ora seguono quattro decisioni tra camere in un appartamento condiviso. Le caselle funzionano come nella pratica.",
        "Start the decisions": "Inizia le decisioni",
        "Decision 1 of 4": "Decisione 1 di 4",
        "Decision 2 of 4": "Decisione 2 di 4",
        "Decision 3 of 4": "Decisione 3 di 4",
        "Decision 4 of 4": "Decisione 4 di 4",
        "Grid with 2 rooms and four details. Arrow keys move between the fields, Enter or Space opens one.": "Griglia con 2 camere e quattro informazioni. Con i tasti freccia ti sposti tra le caselle, con Invio o la barra spaziatrice ne apri una.",
        "Grid with 5 rooms and four details. Arrow keys move between the fields, Enter or Space opens one.": "Griglia con 5 camere e quattro informazioni. Con i tasti freccia ti sposti tra le caselle, con Invio o la barra spaziatrice ne apri una.",
        "Grid with two cafés and two details. Arrow keys move between the fields, Enter or Space opens one.": "Griglia con due bar e due informazioni. Con i tasti freccia ti sposti tra le caselle, con Invio o la barra spaziatrice ne apri una.",
        "Done – thank you! Your choices have been saved.": "Fine, grazie! Le tue scelte sono state salvate.",
        "End task": "Interrompi il compito",
        "End the task? Your choices so far will then not count towards the class result.": "Vuoi davvero interrompere il compito? Le scelte fatte finora non entreranno nel risultato del gruppo.",
        "Keep going": "Continua",
        "End": "Interrompi"
    }),
    // the interface texts the material module holds (mouselabSearchMaterials.ts): German from here since v0.23; the details, values, places and questions stay material
    summary: section({
        "Information search (Mouselab)": "Ricerca di informazioni (Mouselab)",
        "You skipped the task; there are no values.": "Hai saltato il compito; non ci sono valori.",
        "Fields opened with 2 rooms": "Caselle aperte con 2 camere",
        "Fields opened with 5 rooms": "Caselle aperte con 5 camere",
        "Difference 5 − 2 rooms": "Differenza 5 − 2 camere",
        "Search index with 2 rooms": "Indice di ricerca con 2 camere",
        "Search index with 5 rooms": "Indice di ricerca con 5 camere",
        "Openings in total": "Aperture in totale",
        "points": "punti",
        "Your search in your first decision with five rooms": "La tua ricerca nella prima decisione con cinque camere",
        "Chosen: room A": "Scelta: camera A",
        "Chosen: room B": "Scelta: camera B",
        "Chosen: room C": "Scelta: camera C",
        "Chosen: room D": "Scelta: camera D",
        "Chosen: room E": "Scelta: camera E",
        "The numbers show the order in which you first opened the fields. You did not open the grey fields.": "I numeri indicano l’ordine in cui hai aperto le caselle la prima volta. Le caselle grigie non le hai aperte.",
        "In at least one decision you chose without opening a field. Your values therefore do not count towards the class's main value; your decisions appear only in the table of search extent.": "In almeno una decisione hai scelto senza aprire nessuna casella. Per questo i tuoi valori non contano per il valore principale del gruppo; le tue decisioni compaiono solo nella tabella sull’ampiezza della ricerca.",
        "You ended the task early. Your values do not count towards the class result.": "Hai interrotto il compito prima della fine. I tuoi valori non contano per il risultato del gruppo.",
        "This was a repeat on the same device; it does not count towards the class result.": "Era una ripetizione sullo stesso dispositivo; non conta per il risultato del gruppo.",
        "For every decision, what was saved is which fields you opened, in which order, for how long and with what (mouse, finger, pen or keyboard), how long the decision took, whether the page was hidden meanwhile and which room you chose; from the practice only the number of openings. The rooms were made up; there was no right choice.": "Per ogni decisione sono stati salvati: quali caselle hai aperto, in che ordine, per quanto tempo e con che cosa (mouse, dito, penna o tastiera), quanto è durata la decisione, se nel frattempo la pagina era nascosta e quale camera hai scelto; dalla fase di pratica solo il numero di aperture. Le camere erano inventate; non c’era una scelta giusta.",
        "Board S1 (5 rooms)": "Griglia S1 (5 camere)",
        "Board S2 (5 rooms)": "Griglia S2 (5 camere)",
        "Board L1 (5 rooms)": "Griglia L1 (5 camere)",
        "Board L2 (5 rooms)": "Griglia L2 (5 camere)",
        "Room 1": "Camera 1",
        "Room 2": "Camera 2",
        "Room 3": "Camera 3",
        "Room 4": "Camera 4",
        "Room 5": "Camera 5",
        "chosen": "scelta",
        "Share of persons who opened the field at least once; the positions were mixed for each person.": "Quota di persone che hanno aperto la casella almeno una volta; le posizioni erano mescolate per ogni persona.",
        "No data yet.": "Ancora nessun dato."
    }, {
        // a label glued to the index ("random order: +0.12")
        "random order: ": "ordine casuale: "
    })
} satisfies TaskRuntimeCopyEntry
