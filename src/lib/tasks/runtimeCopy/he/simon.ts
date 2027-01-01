import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Simon Task": "מטלת סיימון",
        "You will see a colored circle appear on either the left or right side of the screen.": "בצד שמאל או בצד ימין של המסך יופיע עיגול צבעוני.",
        "Your task is to respond to the ": "ציינו את ",
        "COLOR": "הצבע",
        " of the circle as quickly and accurately as possible, while ignoring where it appears.": " של העיגול מהר ובדיוק ככל האפשר, והתעלמו מהמקום שבו הוא מופיע.",
        " Blue": " כחול",
        " Green": " ירוק"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Blue → left, green → right, wherever the circle appears.": "כחול: שמאל. ירוק: ימין. לא משנה איפה העיגול מופיע."
    })
} satisfies TaskRuntimeCopyEntry
