import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Inhibition of Return": "Hamowanie powrotu",
        "▲ Up": "▲ Góra",
        "▼ Down": "▼ Dół",
        "You will see three boxes on the screen. Keep your eyes on the center box.": "Na ekranie są trzy ramki. Patrz cały czas na środkową ramkę.",
        "One of the outer boxes will briefly flash (the cue). ": "Jedna z zewnętrznych ramek na chwilę błyska (wskazówka). ",
        "Ignore the flash": "Ignoruj ten błysk",
        "Shortly after the flash, a triangle (the target) appears in the left or the right box, pointing up or down.": "Zaraz po błysku w lewej lub prawej ramce pojawia się trójkąt (cel), który wskazuje w górę lub w dół.",
        "Respond as quickly as possible to the direction of the triangle; the box it appears in does not matter.": "Reaguj jak najszybciej na kierunek trójkąta. Nie ma znaczenia, w której ramce się pojawi."
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Answer the direction of the triangle; ignore the flash and the box.": "Reaguj na kierunek trójkąta. Ignoruj błysk i ramkę."
    }),
    summary: section({
        // established term, kept as-is in German
        "Inhibition of Return (IOR)": "Hamowanie powrotu (IOR)",
        "Time relative difference (Cued vs Uncued)": "Różnica czasu reakcji (miejsce wskazane i niewskazane)",
        "Cued RT - Uncued RT": "RT: miejsce wskazane − niewskazane",
        "Uncued RT": "RT (miejsce niewskazane)",
        "Cued RT": "RT (miejsce wskazane)",
        "(Slower)": "(wolniej)"
    })
} satisfies TaskRuntimeCopyEntry
