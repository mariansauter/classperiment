import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Serial Reaction Time Task": "מטלת זמן תגובה סדרתי",
        "One of four locations will light up on each trial.": "בכל צעד יידלק אחד מארבעה מקומות.",
        "Press or tap the matching lane as quickly and accurately as possible throughout the task.": "לאורך כל המטלה לחצו על הנתיב המתאים מהר ובדיוק ככל האפשר.",
        "Tap the matching lane button under the stimulus as quickly and accurately as possible throughout the task.": "לאורך כל המטלה לחצו על כפתור הנתיב המתאים, מתחת לגירוי, מהר ובדיוק ככל האפשר.",
        "Lane 1": "נתיב 1",
        "Lane 2": "נתיב 2",
        "Lane 3": "נתיב 3",
        "Lane 4": "נתיב 4"
    }),
    runner: section({
        "Lane 1": "נתיב 1",
        "Lane 2": "נתיב 2",
        "Lane 3": "נתיב 3",
        "Lane 4": "נתיב 4",
        " of ": " מתוך "
    }),
    summary: section(
        {
            "Disruption Cost": "מחיר השיבוש",
            "Sequence RT": "זמן תגובה: רצף קבוע",
            "Random RT": "זמן תגובה: אקראי"
        },
        {
            "ACC: ": "דיוק: "
        }
    )
} satisfies TaskRuntimeCopyEntry
