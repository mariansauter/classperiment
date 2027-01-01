import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Flanker Task": "Zadanie flankerów",
        "You will see a row of 5 arrows on the screen.": "Na ekranie pojawia się rząd 5 strzałek.",
        "Your task is to identify the direction of the ": "Określ jak najszybciej i jak najdokładniej, w którą stronę wskazuje ",
        " as quickly and accurately as possible, ignoring the flanking arrows on the outside.": " w tym rzędzie. Ignoruj strzałki po bokach.",
        "CENTER arrow": "ŚRODKOWA strzałka",
        "← Left": "← Lewo",
        "Right →": "Prawo →"
    }),
    runner: section({
        "← Left": "← Lewo",
        "Right →": "Prawo →"
    })
} satisfies TaskRuntimeCopyEntry
