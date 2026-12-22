import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Perceptual Decision Task": "Compito di decisione percettiva",
        "You will see a cloud of moving dots.": "Vedrai una nuvola di punti in movimento.",
        "Some of the dots randomly jump around, but a portion of them are moving ": "Alcuni punti si spostano a caso, ma una parte si muove ",
        "together": "insieme",
        " either to the LEFT or to the RIGHT.": " verso SINISTRA oppure verso DESTRA.",
        "Your task is to determine the main direction of the moving wind or flow as quickly and accurately as possible.": "Indica la direzione principale del movimento, il più velocemente possibile, cercando di non sbagliare.",
        "Sometimes it will be very obvious.": "A volte la direzione è molto evidente.",
        "Other times it will be very difficult to tell. Trust your gut.": "Altre volte è molto difficile capirla. Fidati del tuo istinto.",
        "← Left": "← Sinistra",
        "Right →": "Destra →"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Answer the direction the dots move together in, left or right.": "Indica la direzione in cui i punti si muovono insieme, sinistra o destra."
    }),
    summary: section({
        "Accuracy / Coherence Unit": "Accuratezza / unità di coerenza",
        "Psychometric Slope (% Accuracy / % Coherence)": "Pendenza psicometrica (% accuratezza / % coerenza)",
        "5% Coherence": "Coerenza 5%",
        "15% Coherence": "Coerenza 15%",
        "30% Coherence": "Coerenza 30%"
    })
} satisfies TaskRuntimeCopyEntry
