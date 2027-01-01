import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Spatial Working Memory": "זיכרון עבודה מרחבי",
        "You will see a grid of squares on the screen.": "על המסך יופיע לוח של ריבועים.",
        "On each trial, a sequence of squares will flash one by one.": "בכל צעד יהבהבו כמה ריבועים בזה אחר זה.",
        "Your task is to memorize the sequence and then ": "זכרו את הרצף ואז ",
        "tap the squares in the exact same order": "לחצו על הריבועים בדיוק באותו הסדר",
        "Wait until the GO signal before you start clicking.": "חכו לסימן ״קדימה!״ לפני שאתם מתחילים ללחוץ.",
        "Wait until the GO signal before you start tapping.": "חכו לסימן ״קדימה!״ לפני שאתם מתחילים ללחוץ.",
        "The sequences will range from 3 to 7 items long.": "אורך הרצפים הוא 3 עד 7 ריבועים.",
        "Response Input": "אופן התגובה",
        "Use your ": "השתמשו ",
        "mouse or touchscreen": "בעכבר או במסך המגע",
        " to tap the squares.": " כדי ללחוץ על הריבועים.",
        "Tap the squares directly on the screen.": "לחצו ישירות על הריבועים שעל המסך.",
        "You can also use the arrow keys and Enter to select squares.": "אפשר לבחור ריבועים גם במקשי החצים ובמקש Enter."
    }),
    runner: section({
        // matches the instructions, which keep the "GO" signal untranslated
        "GO!": "קדימה!",
        // the reminder after a wrong practice answer (v0.25.0)
        "Pick the squares in the same order as they flashed.": "בחרו את הריבועים באותו הסדר שבו הם הבהבו."
    }, {
        // substring entries: the grid cells' dynamic aria-labels
        // ("Row 2, column 3") are rewritten piecewise
        "Row ": "שורה ",
        ", column ": ", עמודה "
    }),
    summary: section({
        "Memory Span Threshold": "סף טווח הזיכרון",
        "Average highest sequence length recalled successfully": "האורך הממוצע של הרצפים הארוכים ביותר ששוחזרו נכון",
        "Items Capacity": "קיבולת (פריטים)"
    })
} satisfies TaskRuntimeCopyEntry
