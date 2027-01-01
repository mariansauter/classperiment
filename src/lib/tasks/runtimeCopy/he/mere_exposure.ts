import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, introduction, start
// button, "Betrachtungsphase", question, anchors, buttons, progress line,
// personal failure note) in its lower-case du-form; the room sentence
// comes from the page's shared notice (pages.task.space).
export default {
    instructions: section({
        "Looking at shapes": "התבוננות בצורות",
        "First you will see a short sequence of abstract shapes. Look at the shapes attentively; you do not need to click anything or memorise anything. Afterwards you will rate some shapes based on your personal impression. There are no right or wrong ratings. The explanation and the class results appear after the shared reveal.": "בתחילה יופיע רצף קצר של צורות מופשטות. התבוננו בהן בתשומת לב. לא צריך ללחוץ על שום דבר ולא צריך לזכור שום דבר. אחר כך תדרגו כמה צורות לפי הרושם האישי שלכם. אין דירוגים נכונים או לא נכונים. ההסבר ותוצאות הכיתה יופיעו אחרי אישור המרצה.",
        "About one minute of looking, then 12 ratings": "בערך דקה של התבוננות, ואז 12 דירוגים"
    }),
    runner: section({
        "Abstract shape": "צורה מופשטת",
        "The viewing phase takes about one minute. Keep this page in front during it; you do not need to click anything.": "שלב ההתבוננות נמשך בערך דקה. בזמן הזה השאירו את הדף בחזית. לא צריך ללחוץ על שום דבר.",
        "Start looking at the shapes": "תחילת ההתבוננות בצורות",
        "Viewing phase": "שלב ההתבוננות",
        "The viewing phase was interrupted because a shape was not shown for the planned time.": "שלב ההתבוננות הופסק כי אחת הצורות לא הוצגה למשך הזמן המתוכנן.",
        "The viewing phase was interrupted because the page was in the background or another window was in front.": "שלב ההתבוננות הופסק כי הדף היה ברקע או שחלון אחר היה בחזית.",
        "The viewing phase was interrupted because the window size, the zoom or the orientation changed.": "שלב ההתבוננות הופסק כי השתנו גודל החלון, הזום או כיוון המסך.",
        "You can finish the task, but this run is not part of the class comparison. The viewing phase continues with the next shapes. Continue when you are ready.": "אפשר לסיים את המטלה, אבל התשובות שלכם לא ייכללו בהשוואה לכיתה. שלב ההתבוננות ממשיך עם הצורות הבאות. המשיכו כשתהיו מוכנים.",
        "You can finish the task, but this run is not part of the class comparison. The viewing phase is over; the ratings follow. Continue when you are ready.": "אפשר לסיים את המטלה, אבל התשובות שלכם לא ייכללו בהשוואה לכיתה. שלב ההתבוננות הסתיים, ועכשיו מתחילים הדירוגים. המשיכו כשתהיו מוכנים.",
        "Continue": "המשך",
        "The viewing phase is over.": "שלב ההתבוננות הסתיים.",
        "Now you will rate shapes based on your personal impression: 1 means you do not like the shape at all, 4 means medium, 7 means you like it very much. There are no right or wrong ratings.": "עכשיו תדרגו צורות לפי הרושם האישי שלכם: 1 פירושו שהצורה לא מוצאת חן בעיניכם בכלל, 4 פירושו במידה בינונית, 7 פירושו שהיא מוצאת חן בעיניכם מאוד. אין דירוגים נכונים או לא נכונים.",
        "An example, not part of the task: if you liked this triangle very much, you would choose 7; not at all, 1; somewhere in between, a value in the middle.": "דוגמה שלא שייכת למטלה: אם המשולש הזה מוצא חן בעיניכם מאוד, בחרו 7. אם הוא לא מוצא חן בעיניכם בכלל, בחרו 1. אם זה משהו באמצע, בחרו ערך אמצעי.",
        "You can change a value until you save it. Saved ratings cannot be changed.": "אפשר לשנות את הערך עד ששומרים אותו. אי אפשר לשנות דירוג שנשמר.",
        "Start rating": "התחלת הדירוג",
        "Rating ": "דירוג ",
        " of 12": " מתוך 12",
        "How much do you like this shape?": "עד כמה הצורה הזאת מוצאת חן בעיניכם?",
        "I do not like it at all": "לא מוצאת חן בעיניי בכלל",
        "medium": "במידה בינונית",
        "I like it very much": "מוצאת חן בעיניי מאוד",
        "Save rating": "שמירת הדירוג",
        "Skip this shape": "דילוג על הצורה",
        "Done. Thank you.": "סיימתם. תודה."
    }),
    summary: section({
        "Mere exposure: repetition and liking": "אפקט החשיפה גרידא: חזרה וחיבה",
        "Your ratings": "הדירוגים שלכם",
        "This device had already started this task in this session. Such a run is counted apart and is not part of the class results.": "המטלה כבר הופעלה קודם במכשיר הזה במפגש הנוכחי. הפעם היא נספרת בנפרד ולא נכללת בתוצאות הכיתה.",
        "Your run contains missing ratings or an interrupted viewing phase. Your individual ratings remain visible; no reliable comparison of the repetition levels is calculated from them.": "חסרים דירוגים, או ששלב ההתבוננות הופסק באמצע. הדירוגים שלכם מוצגים כאן, אבל אי אפשר לחשב מהם השוואה אמינה בין רמות החזרה.",
        "Difference: 8 − 0 previous presentations": "הפרש: 8 פחות 0 הצגות קודמות",
        "scale points": "נקודות בסולם",
        "mean liking, scale 1 to 7": "חיבה ממוצעת, סולם 1 עד 7",
        "Shown 0 times before": "0 הצגות קודמות",
        "Shown 2 times before": "2 הצגות קודמות",
        "Shown 8 times before": "8 הצגות קודמות",
        "mean of 4 ratings": "ממוצע של 4 דירוגים",
        "Ratings given: ": "דירוגים שניתנו: ",
        " of 12": " מתוך 12",
        " · skipped: ": " · דילוגים: ",
        "A positive difference means that you liked the shapes you had seen eight times before more than the shapes that were new when you rated them. With four shapes per level a single run varies a lot; the class comparison says more. This short task allows no conclusion about how easily an individual person is influenced.": "הפרש חיובי פירושו שהצורות שראיתם קודם שמונה פעמים מצאו חן בעיניכם יותר מהצורות שהיו חדשות בזמן הדירוג. כשיש רק ארבע צורות בכל רמה, תוצאה של אדם אחד משתנה מאוד. ההשוואה לכיתה מלמדת יותר. מהמטלה הקצרה הזאת אי אפשר להסיק עד כמה קל להשפיע על אדם מסוים.",
        "Show the twelve shapes with your ratings": "הצגת 12 הצורות עם הדירוגים שלכם",
        "The numbers of presentations are the planned ones; your viewing phase was interrupted.": "מספרי ההצגות הם המספרים המתוכננים. שלב ההתבוננות שלכם הופסק באמצע.",
        "Not shown before (new when rated)": "לא הוצגו קודם (חדשות בזמן הדירוג)",
        "your rating: ": "הדירוג שלכם: ",
        "skipped": "דילוג",
        "not reached": "לא הוצגה לדירוג",
        "Group ": "קבוצה ",
        "How often each group was shown before the rating, by material rotation (every person had one rotation)": "כמה פעמים הוצגה כל קבוצת צורות לפני הדירוג, לפי רוטציה של החומרים (לכל אדם הייתה רוטציה אחת)",
        "Rotation": "רוטציה"
    })
} satisfies TaskRuntimeCopyEntry
