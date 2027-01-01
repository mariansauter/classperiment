import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Flanker Task": "Flanker görevi",
        "You will see a row of 5 arrows on the screen.": "Ekranda yan yana 5 ok görünür.",
        "Your task is to identify the direction of the ": "Yalnızca ",
        " as quickly and accurately as possible, ignoring the flanking arrows on the outside.": " yönüne göre olabildiğince hızlı ve doğru yanıt verin. Kenarlardaki okları dikkate almayın.",
        "CENTER arrow": "ORTADAKİ okun",
        "← Left": "← Sol",
        "Right →": "Sağ →"
    }),
    runner: section({
        "← Left": "← Sol",
        "Right →": "Sağ →"
    })
} satisfies TaskRuntimeCopyEntry
