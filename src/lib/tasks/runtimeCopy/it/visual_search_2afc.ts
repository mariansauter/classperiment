import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section(
        {
            "Visual Search Task": "Ricerca visiva",
            "You will see two boxes side-by-side filled with colored shapes.": "Vedrai due riquadri affiancati, pieni di forme colorate.",
            // segment-wise rewrite cannot move the German verb to the end
            // ("... den blauen Kreis zu finden"), so use the imperative
            "Your task is to find the ": "Trova il ",
            "Exactly ONE of the boxes will contain a Blue Circle. Find it as quickly as possible without making mistakes.": "Esattamente UNO dei due riquadri contiene un cerchio blu. Trovalo il più velocemente possibile, cercando di non sbagliare.",
            "Blue Circle": "cerchio blu",
            "The task starts with a short practice block of 6 trials.": "Si comincia con un breve blocco di pratica di 6 prove."
        },
        {
            "Target is on Left": "Bersaglio a sinistra",
            "Target is on Right": "Bersaglio a destra",
            "(+6 practice)": "(+6 di pratica)"
        }
    ),
    runner: section({
        "Target is on Left": "Bersaglio a sinistra",
        "Target is on Right": "Bersaglio a destra"
    }),
    summary: section({
        "Feature Slope": "Pendenza caratt.",
        "Conj. Slope": "Pendenza congiunz.",
        "Gap Effect": "Differenza di pendenza",
        "ms/item": "ms/elemento"
    })
} satisfies TaskRuntimeCopyEntry
