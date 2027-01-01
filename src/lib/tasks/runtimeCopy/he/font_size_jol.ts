import { section, type TaskRuntimeCopyEntry } from "../types"

// No entry may match a word of the pool (fontSizeJolMaterials.ts): the
// stimulus words and the word key pass through these tables too
// (tests/fontSizeJol.test.ts). The German sentences are the
// specification's, in its du-form.
export default {
    instructions: section({
        "Learning and rating words": "למידה ודירוג של מילים",
        "You will see 24 words one at a time. Try to remember as many as you can. After each word, estimate the chance that you will recall it at the end, from 0% to 100%.": "לפניכם 24 מילים, אחת אחרי השנייה. נסו לזכור כמה שיותר מהן. אחרי כל מילה העריכו מה הסיכוי שתזכרו אותה בסוף, מ־0% עד 100%.",
        "You will then have one minute to type the words you remember in any order.": "אחר כך תהיה לכם דקה אחת להקליד את המילים שאתם זוכרים, בכל סדר.",
        "You will then have 45 seconds to type the words you remember in any order.": "אחר כך יהיו לכם 45 שניות להקליד את המילים שאתם זוכרים, בכל סדר.",
        "Please do not take notes.": "אל תרשמו לעצמכם שום דבר.",
        "First you practise with two words and 10 seconds of typing. In a classroom session, the explanation and results appear after the instructor releases them.": "בתחילה תרגול עם שתי מילים ו־10 שניות להקלדה. במפגש בכיתה, ההסבר והתוצאות יופיעו אחרי אישור המרצה.",
        "2 practice words, then 24 words and one recall": "2 מילות תרגול, אחריהן 24 מילים והיזכרות אחת"
    }),
    runner: section({
        "First a short practice: two words, each followed by your estimate, then 10 seconds to type them.": "בתחילה תרגול קצר: שתי מילים, אחרי כל אחת דירוג, ואז 10 שניות להקליד אותן.",
        "Start practice": "התחלת התרגול",
        "Practice word ": "מילת תרגול ",
        " of 2": " מתוך 2",
        "Word ": "מילה ",
        " of 24": " מתוך 24",
        // the judgement page (and the preview)
        "How likely are you to remember this word at the end?": "מה הסיכוי שתזכרו את המילה הזאת בסוף?",
        "0% – certainly not": "0% – בטוח שלא",
        "100% – certainly": "100% – בטוח שכן",
        "Choose a value within 5 seconds. The bar shows the time left.": "בחרו ערך בתוך 5 שניות. הפס מראה כמה זמן נשאר.",
        // the recall
        "Type all the words you remember – in any order. Press Enter or choose Add after each word. Your entries so far stay visible.": "הקלידו את כל המילים שאתם זוכרים, בכל סדר. אחרי כל מילה לחצו על המקש Enter או על ״הוספה״. המילים שכבר הקלדתם נשארות על המסך.",
        "Remaining: ": "זמן שנותר: ",
        "Remembered word": "מילה שאתם זוכרים",
        "Add": "הוספה",
        "Remove": "הסרה",
        "Your entries": "המילים שהקלדתם",
        "Time is up. Your entries have been recorded.": "הזמן נגמר. המילים שהקלדתם נשמרו.",
        "Added: ": "נוספה: ",
        "Please enter one word per entry.": "הקלידו מילה אחת בכל פעם.",
        "At most 40 characters per entry.": "לכל היותר 40 תווים בכל מילה.",
        "This word is already in your list.": "המילה הזאת כבר ברשימה שלכם.",
        "Input limit reached: 40 entries.": "הגעתם למספר המרבי: 40 מילים.",
        "The practice is over. Next come the 24 words, then the recall.": "התרגול הסתיים. עכשיו יופיעו 24 המילים, ואחריהן ההיזכרות.",
        "Start main task": "התחלת המטלה עצמה",
        "Run interrupted": "המטלה הופסקה באמצע",
        "The page was hidden, or the window size or the zoom changed during the task. This run is saved as interrupted and is not part of the class results.": "הדף הוסתר, או שגודל החלון או הזום השתנו במהלך המטלה. המטלה נשמרת בתור מטלה שהופסקה באמצע, והתשובות שלכם לא נכללות בתוצאות הכיתה.",
        "Continue": "המשך"
    }),
    summary: section({
        "Metamemory: font size and judgments of learning": "מטא־זיכרון: גודל הגופן ושיפוטי למידה",
        "Run interrupted: this run is not evaluated and is not part of the class results.": "המטלה הופסקה באמצע. התשובות שלכם לא מנותחות ולא נכללות בתוצאות הכיתה.",
        "This run repeats an earlier start on this device. It is counted separately and is not part of the class results.": "המטלה כבר הופעלה קודם במכשיר הזה. הפעם היא נספרת בנפרד ולא נכללת בתוצאות הכיתה.",
        "There are too few ratings in one or both font sizes to compare expectations.": "יש מעט מדי דירוגים באחד מגודלי הגופן או בשניהם, ולכן אי אפשר להשוות בין הציפיות.",
        "You did not enter any words. The recall rate is 0 %.": "לא הקלדתם אף מילה. שיעור ההיזכרות הוא 0%.",
        "Expectation: large − small": "ציפייה: גדול − קטן",
        "Recall: large − small": "היזכרות: גדול − קטן",
        "pts": "נק׳",
        "mean rating, large minus small print": "דירוג ממוצע, גופן גדול פחות גופן קטן",
        "recalled share, large minus small print": "שיעור המילים שזכרתם, גופן גדול פחות גופן קטן",
        "Small print": "גופן קטן",
        "Large print": "גופן גדול",
        "mean rating; recalled": "דירוג ממוצע; נזכרו",
        "of 12": "מתוך 12",
        "Rating minus recall on the words you rated (over- or underestimation): small print": "הדירוג פחות ההיזכרות במילים שדירגתם (הערכת יתר או הערכת חסר): בגופן קטן",
        ", large print": ", בגופן גדול",
        "This describes your run. A short run of 24 words varies a lot; the class comparison says more.": "הערכים מתארים את הפעם הזאת בלבד. במטלה קצרה של 24 מילים התוצאות משתנות מאוד; ההשוואה לכיתה אומרת יותר.",
        "Show the words": "הצגת המילים",
        "Word": "מילה",
        "Print": "גופן",
        "Your rating": "הדירוג שלכם",
        "Recalled": "נזכרה",
        "large": "גדול",
        "small": "קטן",
        "none": "אין",
        "yes": "כן",
        "with a typo": "עם שגיאת הקלדה",
        "no": "לא",
        "Other entries are counted but not kept.": "מילים אחרות נספרות, אבל לא נשמרות."
    })
} satisfies TaskRuntimeCopyEntry
