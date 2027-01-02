import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Simon Task": "Simon-feladat",
        "You will see a colored circle appear on either the left or right side of the screen.": "A képernyő bal vagy jobb oldalán megjelenik egy színes kör.",
        "Your task is to respond to the ": "A kör ",
        "COLOR": "SZÍNÉRE",
        " of the circle as quickly and accurately as possible, while ignoring where it appears.": " reagálj, minél gyorsabban és pontosabban. Az nem számít, hol jelenik meg.",
        " Blue": " Kék",
        " Green": " Zöld"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Blue → left, green → right, wherever the circle appears.": "Kék → bal, zöld → jobb, bárhol jelenik meg a kör."
    })
} satisfies TaskRuntimeCopyEntry
