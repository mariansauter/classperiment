import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, introduction, rating
// question, scale labels, the sentence before the ratings after,
// attribution question and options, buttons, "Keine Bewertung erfasst")
// verbatim in the du-form; the further screens as the decisions word
// them. The names and words of the material are never translated (they
// are no keys here).
export default {
    instructions: section({
        "Names and Impressions": "שמות ורשמים",
        // the specification's introduction, verbatim
        "First you rate a few made-up names. Then names appear together with words. Watch the pairings carefully. Afterwards you rate the names again based on your personal impression. There is no right or wrong answer in these ratings.": "קודם תדרגו כמה שמות מומצאים. אחר כך יופיעו שמות יחד עם מילים. עקבו היטב אחרי הצימודים. לבסוף תדרגו שוב את השמות לפי הרושם האישי שלכם. בדירוגים האלה אין תשובה נכונה או לא נכונה.",
        "You answer with one of seven buttons from −3 (very unpleasant) to +3 (very pleasant), by tapping or clicking; with the keyboard use the arrow keys and Enter. You have at most 6 seconds for each name.": "עונים בלחיצה על אחד משבעה כפתורים: −3 (מאוד לא נעים) עד +3 (נעים מאוד). במקלדת משתמשים במקשי החצים ובמקש Enter. לכל שם יש לכם 6 שניות לכל היותר.",
        "Keep this page in front while the names and words are shown: if the page is hidden or another window comes to the front, the round ends. In a classroom session, the explanation and results appear after the instructor releases them.": "השאירו את הדף הזה בחזית כל עוד מוצגים שמות ומילים: אם הדף מוסתר או שחלון אחר עובר לחזית, הסבב מסתיים. במפגש בכיתה, ההסבר והתוצאות יופיעו אחרי אישור המרצה.",
        "1 practice rating, 6 names, 48 pairings in two halves, the 6 names again, 12 words, 6 short questions": "דירוג תרגול אחד, 6 שמות, 48 צימודים בשני חצאים, שוב אותם 6 שמות, 12 מילים, 6 שאלות קצרות"
    }),
    runner: section({
        "Names and Impressions": "שמות ורשמים",
        "First you rate a few made-up names. Then names appear together with words. Watch the pairings carefully. Afterwards you rate the names again based on your personal impression. There is no right or wrong answer in these ratings.": "קודם תדרגו כמה שמות מומצאים. אחר כך יופיעו שמות יחד עם מילים. עקבו היטב אחרי הצימודים. לבסוף תדרגו שוב את השמות לפי הרושם האישי שלכם. בדירוגים האלה אין תשובה נכונה או לא נכונה.",
        // the specification's buttons
        "Start rating": "התחלת הדירוג",
        "Start pairings": "התחלת הצימודים",
        "Continue": "המשך",
        "Skip task": "דילוג על המטלה",
        "Pairings: part ": "צימודים: חלק ",
        " of 2": " מתוך 2",
        "Name ": "שם ",
        " of 6": " מתוך 6",
        "Word ": "מילה ",
        " of 12": " מתוך 12",
        "Question ": "שאלה ",
        // the specification's question and scale labels
        "How pleasant does this name seem to you?": "עד כמה השם הזה נעים בעיניכם?",
        "very unpleasant": "מאוד לא נעים",
        "neutral": "ניטרלי",
        "very pleasant": "נעים מאוד",
        // the word check (the decisions' wording)
        "How pleasant does this word seem to you?": "עד כמה המילה הזאת נעימה בעיניכם?",
        // the specification's attribution question and options
        "Which words appeared most often with this name?": "אילו מילים הופיעו לרוב עם השם הזה?",
        "pleasant words": "מילים נעימות",
        "unpleasant words": "מילים לא נעימות",
        "neutral words": "מילים ניטרליות",
        "don't know": "לא ידוע לי",
        // the specification's timeout hint; the questions' own variant
        "No rating recorded": "לא נקלט דירוג",
        "No answer recorded": "לא נקלטה תשובה",
        // the practice rating
        "Practice rating: this name does not appear again.": "דירוג תרגול: השם הזה לא יופיע שוב.",
        "With the keyboard: arrow keys, then Enter.": "במקלדת: מקשי החצים, ואז Enter.",
        "Recorded: ": "נקלט: ",
        "In the ratings that follow, your first choice counts, as it did here; you have at most 6 seconds for each name.": "גם בדירוגים הבאים הבחירה הראשונה שלכם קובעת. לכל שם יש לכם 6 שניות לכל היותר.",
        // the screens between the parts (the decisions' wording)
        "In a moment, names appear together with words. Watch the pairings carefully.": "עוד רגע יופיעו שמות יחד עם מילים. עקבו היטב אחרי הצימודים.",
        "Keep this page in front while the pairings run (about one minute per half); otherwise the round ends.": "השאירו את הדף הזה בחזית כל עוד מוצגים הצימודים (בערך דקה לכל חצי), אחרת הסבב מסתיים.",
        "Short break. When you are ready, press “Continue”.": "הפסקה קצרה. כשתהיו מוכנים, לחצו על ״המשך״.",
        // the specification's sentence before the ratings after, verbatim
        "How pleasant do the names seem to you now? Rate each name based on your current impression.": "עד כמה השמות נעימים בעיניכם עכשיו? דרגו כל שם לפי הרושם שלכם כרגע.",
        "To finish, you rate single words on the same scale.": "לסיום תדרגו מילים בודדות באותו סולם.",
        "Last, a few short questions about the pairings.": "ולבסוף, כמה שאלות קצרות על הצימודים.",
        // a hidden page or another window during a rating
        "The task paused because the page was in the background or another window was in front.": "המטלה נעצרה כי הדף היה ברקע או שחלון אחר היה בחזית.",
        "This rating will be shown again.": "הדירוג הזה יוצג שוב.",
        "This question will be shown again.": "השאלה הזאת תוצג שוב.",
        "This rating is not counted.": "הדירוג הזה לא נספר.",
        "This question is not counted.": "השאלה הזאת לא נספרת.",
        "Continue when you are ready.": "המשיכו כשתהיו מוכנים.",
        // an interrupted pairing phase
        "Round interrupted": "הסבב הופסק",
        "During the pairings the page was hidden, another window came to the front or the view changed. This round is saved as interrupted and is not part of the class results; the pairings are not shown again.": "בזמן הצימודים הדף היה מוסתר, חלון אחר עבר לחזית או שהתצוגה השתנתה. הסבב הזה נשמר כסבב שהופסק ולא נכלל בתוצאות הכיתה. הצימודים לא יוצגו שוב.",
        "Done. Thank you.": "סיימתם. תודה."
    }),
    summary: section({
        "Evaluative conditioning: names and word pairings": "התניה הערכתית: צימוד של שמות ומילים",
        "Round interrupted: during the pairings the page was hidden, another window came to the front or the view changed. This round is not evaluated and is not part of the class results.": "הסבב הופסק: בזמן הצימודים הדף היה מוסתר, חלון אחר עבר לחזית או שהתצוגה השתנתה. הסבב הזה לא מנותח ולא נכלל בתוצאות הכיתה.",
        "You skipped the task.": "דילגתם על המטלה.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "המטלה כבר הופעלה קודם במכשיר הזה. הפעם היא נספרת בנפרד ולא נכללת בתוצאות הכיתה.",
        "Your difference: pleasantly − unpleasantly paired names": "ההפרש שלכם: שמות עם מילים נעימות − שמות עם מילים לא נעימות",
        "scale points": "נקודות בסולם",
        "change after minus before, mean of the two names in each group": "השינוי: אחרי פחות לפני, ממוצע של שני השמות בכל קבוצה",
        "Names paired with pleasant words": "שמות שצומדו למילים נעימות",
        "Names paired with unpleasant words": "שמות שצומדו למילים לא נעימות",
        "Names paired with neutral words": "שמות שצומדו למילים ניטרליות",
        "mean change": "שינוי ממוצע",
        // the specification's empty text, verbatim
        "For the before-and-after comparison, ratings of the same names are missing.": "להשוואה בין לפני לאחרי חסרים דירוגים של אותם שמות.",
        "Your names": "השמות שדירגתם",
        "Name": "שם",
        "Paired with": "המילים שצומדו",
        "Before": "לפני",
        "After": "אחרי",
        "Change": "שינוי",
        "pleasant words": "מילים נעימות",
        "unpleasant words": "מילים לא נעימות",
        "neutral words": "מילים ניטרליות",
        "Ratings from −3 (very unpleasant) to +3 (very pleasant); — no valid rating.": "דירוגים: −3 (מאוד לא נעים) עד +3 (נעים מאוד). הסימן — פירושו שאין דירוג תקין.",
        // a run without a pairing for every name: the ratings before, no word groups
        "Your ratings of the names": "הדירוגים שלכם לשמות",
        "The pairings did not run for every name, so the names are shown without word groups.": "הצימודים לא הוצגו לכל השמות, ולכן השמות מופיעים כאן בלי קבוצות המילים.",
        "Rating": "דירוג",
        "Your word ratings": "הדירוגים שלכם למילים",
        "Pleasant words": "מילים נעימות",
        "Unpleasant words": "מילים לא נעימות",
        "Neutral words": "מילים ניטרליות",
        "The mean of the four words of a group, with at least three of them rated.": "הממוצע של ארבע המילים בכל קבוצה, אם דורגו לפחות שלוש מהן.",
        "Which words appeared most often with each name?": "אילו מילים הופיעו לרוב עם כל שם?",
        "Your answer": "התשובה שלכם",
        "pleasant": "נעים",
        "unpleasant": "לא נעים",
        "neutral": "ניטרלי",
        "don't know": "לא ידוע לי",
        "no answer in time": "ללא תשובה בזמן",
        "not counted (interruption)": "לא נספרה (הפסקה באמצע)",
        "No rating in time: ": "ללא דירוג בזמן: ",
        " of 12 names, ": " מתוך 12 שמות, ",
        " of 12 words; questions without an answer in time: ": " מתוך 12 מילים; שאלות ללא תשובה בזמן: ",
        " of 6.": " מתוך 6.",
        "A positive difference means that the names paired with pleasant words gained more in your ratings than the names paired with unpleasant words. With two names per group a single run varies a lot; the class comparison says more. This short task allows no judgement about individual persons.": "הפרש חיובי פירושו שהדירוג שנתתם לשמות שצומדו למילים נעימות עלה יותר מהדירוג שנתתם לשמות שצומדו למילים לא נעימות. כשיש רק שני שמות בכל קבוצה, תוצאה של אדם אחד משתנה מאוד. ההשוואה לכיתה מלמדת יותר. המטלה הקצרה הזאת לא מאפשרת לשפוט אדם מסוים."
    })
} satisfies TaskRuntimeCopyEntry
