import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Perceptual Decision Task": "Zadanie decyzji percepcyjnej",
        "You will see a cloud of moving dots.": "Na ekranie pojawia się chmura ruchomych punktów.",
        "Some of the dots randomly jump around, but a portion of them are moving ": "Niektóre punkty skaczą losowo po ekranie, ale część porusza się ",
        "together": "razem",
        " either to the LEFT or to the RIGHT.": " w LEWO albo w PRAWO.",
        "Your task is to determine the main direction of the moving wind or flow as quickly and accurately as possible.": "Określ jak najszybciej i jak najdokładniej główny kierunek ruchu.",
        "Sometimes it will be very obvious.": "Czasem jest on bardzo wyraźny.",
        "Other times it will be very difficult to tell. Trust your gut.": "Innym razem bardzo trudno go rozpoznać. Zaufaj wtedy intuicji.",
        "← Left": "← Lewo",
        "Right →": "Prawo →"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Answer the direction the dots move together in, left or right.": "Określ, w którą stronę punkty poruszają się razem: w lewo czy w prawo."
    }),
    summary: section({
        "Accuracy / Coherence Unit": "Poprawność / jednostka spójności",
        "Psychometric Slope (% Accuracy / % Coherence)": "Nachylenie funkcji psychometrycznej (% poprawności / % spójności)",
        "5% Coherence": "Spójność 5%",
        "15% Coherence": "Spójność 15%",
        "30% Coherence": "Spójność 30%"
    })
} satisfies TaskRuntimeCopyEntry
