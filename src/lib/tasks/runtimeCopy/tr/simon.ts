import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Simon Task": "Simon görevi",
        "You will see a colored circle appear on either the left or right side of the screen.": "Ekranın sol ya da sağ tarafında renkli bir daire görünür.",
        "Your task is to respond to the ": "Dairenin konumuna değil, ",
        "COLOR": "RENGİNE",
        " of the circle as quickly and accurately as possible, while ignoring where it appears.": " göre olabildiğince hızlı ve doğru yanıt verin.",
        " Blue": " Mavi",
        " Green": " Yeşil"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Blue → left, green → right, wherever the circle appears.": "Mavi → sol, yeşil → sağ. Dairenin nerede göründüğü önemli değildir."
    })
} satisfies TaskRuntimeCopyEntry
