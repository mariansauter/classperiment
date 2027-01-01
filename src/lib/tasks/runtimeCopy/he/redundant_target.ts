import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Dot Reaction Task": "תגובה לנקודות",
        "Keep your eyes on the cross in the center of the screen.": "הסתכלו כל הזמן על הצלב שבמרכז המסך.",
        "After a short wait of varying length a dot flashes up on the left or on the right, or two dots flash up at once, one on each side.": "אחרי המתנה קצרה באורך משתנה תהבהב לרגע נקודה בצד שמאל או בצד ימין, או שיהבהבו יחד שתי נקודות, אחת בכל צד.",
        "Tap a side button as quickly as you can as soon as you see a dot, no matter where it is or how many there are.": "ברגע שאתם רואים נקודה, לחצו מהר ככל האפשר על כפתור בצד המסך. לא משנה איפה הנקודה וכמה נקודות יש.",
        "Press the key as quickly as you can as soon as you see a dot, no matter where it is or how many there are.": "ברגע שאתם רואים נקודה, לחצו על המקש מהר ככל האפשר. לא משנה איפה הנקודה וכמה נקודות יש.",
        "Use your dominant hand: always the same thumb on the same side button.": "השתמשו ביד הדומיננטית: תמיד אותו אגודל על אותו כפתור.",
        "Use your dominant hand, always with the same finger.": "השתמשו ביד הדומיננטית, תמיד באותה אצבע.",
        "Sometimes no dot appears. Then do not respond.": "לפעמים לא מופיעה נקודה. במקרה כזה אל תגיבו.",
        "Response Key": "מקש התגובה",
        "[J] or space bar": "[J] או מקש הרווח",
        "Tap one side button": "לחצו על כפתור אחד בצד המסך"
    }),
    runner: section({
        "Please press only when one or two dots appear.": "לחצו רק כשמופיעה נקודה אחת או שתיים.",
        "Respond as soon as a dot appears": "הגיבו ברגע שמופיעה נקודה"
    }),
    summary: section({
        "Redundancy Gain": "רווח היתירות",
        "One dot minus two dots": "נקודה אחת פחות שתי נקודות",
        "One Dot": "נקודה אחת",
        "Two Dots": "שתי נקודות",
        "Both sides at once": "בשני הצדדים יחד",
        "Left:": "שמאל:",
        "Right:": "ימין:",
        "mean": "ממוצע",
        "Too many responses without a dot or too many missed dots for a reliable result": "יותר מדי תגובות בלי נקודה או יותר מדי החטאות, ולכן התוצאה לא מהימנה"
    }, {
        "Missed: ": "החטאות: ",
        "False alarms: ": "אזעקות שווא: ",
        "Too early: ": "מוקדם מדי: "
    })
} satisfies TaskRuntimeCopyEntry
