import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Mental Rotation (Letters)": "Mentális forgatás (betűk)",
        "You will see a letter (e.g., R, F, G) that may be tilted at various angles.": "Egy betűt látsz (pl. R, F, G), amely különböző szögekben el lehet forgatva.",
        "Your task is to mentally rotate the letter back to upright and decide if it is a ": "Forgasd vissza gondolatban a betűt álló helyzetbe, és döntsd el, mit látsz: ",
        " letter or a backward ": " vagy ",
        " letter.": " betűt.",
        "Respond as accurately as you can, and quickly.": "Válaszolj minél pontosabban, de gyorsan.",
        "Mirror": "Tükrözött"
    }),
    runner: section({
        "Normal": "Normál",
        "Mirror": "Tükrözött"
    }),
    summary: section({
        "Rotation Slope": "Forgatási meredekség",
        "Increase in RT per degree of rotation": "A reakcióidő növekedése elforgatási fokonként",
        "ms/deg": "ms/fok",
        "RT by Angle (ms)": "RI szög szerint (ms)",
        "Errors by Angle (%)": "Hibák szög szerint (%)"
    })
} satisfies TaskRuntimeCopyEntry
