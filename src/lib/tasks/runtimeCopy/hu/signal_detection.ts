import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Signal Detection Task": "Szignáldetekciós feladat",
        "You will see a square patch of visual static or noise, like an untuned television.": "Egy négyzet alakú mezőt látsz, tele szemcsés zajjal, mint a hangolatlan tévé képernyőjén.",
        "On some trials, a very faint ": "Egyes próbákban egy nagyon halvány ",
        " will be hidden in the center of the noise. On other trials, it is just pure noise.": " rejtőzik a zaj közepén. Más próbákban csak zaj látható.",
        "Your task is to detect whether the target signal was PRESENT or ABSENT.": "Döntsd el, hogy a célkör OTT VOLT-E a zajban, vagy NEM.",
        "Example: the target at high visibility.": "Példa: ilyen a célkör, ha jól látható.",
        "← Noise Only": "← Csak zaj",
        "Signal Present →": "Van jel →"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "A faint circle in the center → Signal, only noise → Noise.": "Halvány kör a közepén → Jel, csak zaj → Zaj."
    }),
    summary: section(
        {
            "Sensitivity (d-prime)": "Érzékenység (d′)",
            "Criterion (c)": "Döntési kritérium (c)"
        },
        {
            "Hit Rate: ": "Találati arány: ",
            "FA Rate: ": "Téves riasztások aránya: "
        }
    )
} satisfies TaskRuntimeCopyEntry
