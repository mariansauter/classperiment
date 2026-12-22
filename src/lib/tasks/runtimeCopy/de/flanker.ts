import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Flanker Task": "Eriksen-Flanker-Aufgabe",
        "You will see a row of 5 arrows on the screen.": "Du siehst eine Reihe aus fünf Pfeilen auf dem Bildschirm.",
        "Your task is to identify the direction of the ": "Deine Aufgabe ist es, die Richtung des ",
        " as quickly and accurately as possible, ignoring the flanking arrows on the outside.": " so schnell und genau wie möglich zu bestimmen und die flankierenden Pfeile außen zu ignorieren.",
        "CENTER arrow": "MITTLEREN Pfeils",
        "← Left": "← Links",
        "Right →": "Rechts →"
    }),
    runner: section({
        "← Left": "← Links",
        "Right →": "Rechts →"
    })
} satisfies TaskRuntimeCopyEntry
