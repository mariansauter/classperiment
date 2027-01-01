import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Mental Rotation (Letters)": "Rotacja mentalna (litery)",
        "You will see a letter (e.g., R, F, G) that may be tilted at various angles.": "Na ekranie pojawia się litera (np. R, F, G), która może być obrócona pod różnym kątem.",
        "Your task is to mentally rotate the letter back to upright and decide if it is a ": "Obróć literę w myślach do pionu i wybierz odpowiedź: ",
        " letter or a backward ": " albo ",
        " letter.": " (litera odwrócona jak w lustrze).",
        "Respond as accurately as you can, and quickly.": "Odpowiadaj jak najdokładniej, ale szybko.",
        "Mirror": "Lustrzane odbicie"
    }),
    runner: section({
        "Normal": "Normalna",
        "Mirror": "Lustrzane odbicie"
    }),
    summary: section({
        "Rotation Slope": "Nachylenie rotacji",
        "Increase in RT per degree of rotation": "Wzrost RT na każdy stopień obrotu",
        "ms/deg": "ms/stopień",
        "RT by Angle (ms)": "RT a kąt obrotu (ms)",
        "Errors by Angle (%)": "Błędy a kąt obrotu (%)"
    })
} satisfies TaskRuntimeCopyEntry
