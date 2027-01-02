import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Flanker Task": "Flankerfeladat",
        "You will see a row of 5 arrows on the screen.": "A képernyőn egy 5 nyílból álló sor jelenik meg.",
        "Your task is to identify the direction of the ": "A ",
        " as quickly and accurately as possible, ignoring the flanking arrows on the outside.": " irányára reagálj, minél gyorsabban és pontosabban. A szélső nyilakat hagyd figyelmen kívül.",
        "CENTER arrow": "KÖZÉPSŐ nyíl",
        "← Left": "← Bal",
        "Right →": "Jobb →"
    }),
    runner: section({
        "← Left": "← Bal",
        "Right →": "Jobb →"
    })
} satisfies TaskRuntimeCopyEntry
