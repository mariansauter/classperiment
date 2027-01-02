import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Perceptual Decision Task": "Perceptuális döntési feladat",
        "You will see a cloud of moving dots.": "Mozgó pontokból álló felhőt látsz.",
        "Some of the dots randomly jump around, but a portion of them are moving ": "A pontok egy része véletlenszerűen ugrál, a többi ",
        "together": "együtt",
        " either to the LEFT or to the RIGHT.": " mozog BALRA vagy JOBBRA.",
        "Your task is to determine the main direction of the moving wind or flow as quickly and accurately as possible.": "Döntsd el minél gyorsabban és pontosabban, merre mozognak együtt a pontok.",
        "Sometimes it will be very obvious.": "Néha ez teljesen egyértelmű.",
        "Other times it will be very difficult to tell. Trust your gut.": "Máskor nagyon nehéz eldönteni. Ilyenkor hallgass a megérzésedre.",
        "← Left": "← Bal",
        "Right →": "Jobb →"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Answer the direction the dots move together in, left or right.": "Azt az irányt válaszd, amerre a pontok együtt mozognak: bal vagy jobb."
    }),
    summary: section({
        "Accuracy / Coherence Unit": "Pontosság / koherenciaegység",
        "Psychometric Slope (% Accuracy / % Coherence)": "Pszichometriai meredekség (pontosság % / koherencia %)",
        "5% Coherence": "5%-os koherencia",
        "15% Coherence": "15%-os koherencia",
        "30% Coherence": "30%-os koherencia"
    })
} satisfies TaskRuntimeCopyEntry
