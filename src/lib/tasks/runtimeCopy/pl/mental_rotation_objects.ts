import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Mental Rotation (3D Objects)": "Rotacja mentalna (obiekty 3D)",
        "You will see a pair of three-dimensional shapes.": "Na ekranie pojawiają się dwa trójwymiarowe kształty.",
        "The shape on the right will be rotated. It might be the ": "Kształt po prawej jest obrócony. Może to być ",
        " object, just turned in space, or it might be a backward ": " obiekt, tylko obrócony w przestrzeni, albo ",
        " of the shape on the left.": " kształtu po lewej.",
        "Identify whether the two shapes are the SAME or MIRROR versions.": "Zdecyduj, czy oba kształty są TAKIE SAME, czy jeden jest LUSTRZANYM odbiciem drugiego.",
        "Respond as accurately as you can, and quickly.": "Odpowiadaj jak najdokładniej, ale szybko.",
        "Same Object": "Takie same",
        "Mirror Object": "Lustrzane odbicie"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Same if the right shape is only turned, Mirror if it is a mirror image.": "Takie same, jeśli kształt po prawej jest tylko obrócony. Lustrzane odbicie, jeśli jest odbity jak w lustrze."
    }),
    summary: section({
        "3D Rotation Slope": "Nachylenie rotacji 3D",
        "Increase in RT per degree of rotation (Mental Rotation Engine Speed)": "Wzrost RT na każdy stopień obrotu (tempo rotacji mentalnej)",
        "ms/deg": "ms/stopień",
        "RT by Disparity (ms)": "RT a różnica kątów (ms)",
        "Errors by Disparity (%)": "Błędy a różnica kątów (%)"
    })
} satisfies TaskRuntimeCopyEntry
