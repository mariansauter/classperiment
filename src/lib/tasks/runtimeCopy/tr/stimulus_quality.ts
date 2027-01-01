import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Stimulus Quality": "Uyaran kalitesi",
        "You will see either the digit ": "Her denemede bir rakam görünür: ",
        " or ": " ya da ",
        "Some digits will be clear and some will be visually degraded. Identify the digit as quickly and accurately as you can.": "Rakam bazen net, bazen bozulmuş görünür. Gördüğünüz rakama göre olabildiğince hızlı ve doğru yanıt verin."
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "2 → left, 5 → right, however clear the digit looks.": "2 → sol, 5 → sağ; rakamın ne kadar net göründüğü fark etmez."
    })
} satisfies TaskRuntimeCopyEntry
