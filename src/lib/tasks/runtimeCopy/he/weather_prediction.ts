import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the title, the introduction, the
// operation text, the buttons "4 Übungsdurchgänge starten", "112
// Vorhersagen starten", "Weiter", "Aufgabe beenden", the progress text,
// the feedback lines, the tie sentence, the empty text, the button
// "Wahrscheinlichkeitstabelle ansehen") in its du-form; the pause text is
// the owner's. The symbols carry no words.
export default {
    instructions: section({
        "Predicting the weather from cues": "חיזוי מזג האוויר לפי רמזים",
        // the specification's introduction and operation text, verbatim
        "On each screen you see some cards. Predict whether sun or rain follows. You learn the relations from the feedback. The same cards can lead to different weather. So try to find the prediction that is more likely in the long run. Do not take notes.": "בכל מסך יופיעו כמה קלפים. חזו מה יבוא אחריהם: שמש או גשם. את הקשרים תלמדו מהמשוב. אותם קלפים יכולים להוביל למזג אוויר שונה, ולכן נסו למצוא את התחזית הסבירה יותר לאורך זמן. אל תרשמו לעצמכם שום דבר.",
        "F stands for the left answer, J for the right one. You can also tap an answer. Decide even when you are unsure.": "F היא התשובה השמאלית, J היא התשובה הימנית. אפשר גם ללחוץ על התשובה. ענו גם אם אתם לא בטוחים.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "במפגש בכיתה, ההסבר והתוצאות יופיעו אחרי אישור המרצה.",
        "4 practice trials, then 112 predictions in 4 blocks with a pause after each of the first three": "4 צעדי תרגול, ואז 112 תחזיות ב־4 בלוקים, עם הפסקה אחרי כל אחד משלושת הראשונים"
    }),
    runner: section({
        // the answer areas and the example screen
        "Sun": "שמש",
        "Rain": "גשם",
        // the start screen
        "First, four practice trials with a star card. They are not scored.": "בתחילה יש ארבעה צעדי תרגול עם קלף שעליו כוכב. הם לא נכללים בתוצאה.",
        "F stands for the left answer, J for the right one. You can also tap or click an answer.": "F היא התשובה השמאלית, J היא התשובה הימנית. אפשר גם ללחוץ על התשובה במסך.",
        "Tap the answer Sun or Rain.": "לחצו על התשובה ״שמש״ או ״גשם״.",
        // the specification's buttons
        "Start 4 practice trials": "התחלת 4 צעדי תרגול",
        "Start 112 predictions": "התחלת 112 התחזיות",
        "Continue": "המשך",
        "End task": "סיום המטלה",
        // the specification's progress text ("Vorhersage 17 von 112")
        "Practice trial ": "צעד תרגול ",
        " of 4": " מתוך 4",
        "Prediction ": "תחזית ",
        " of 112": " מתוך 112",
        // the specification's feedback
        "Today: Sun": "היום: שמש",
        "Today: Rain": "היום: גשם",
        "Your prediction was right": "התחזית שלכם הייתה נכונה",
        "It turned out differently today": "היום יצא אחרת",
        "No prediction made": "לא ניתנה תחזית",
        // the screens
        "The practice is over. Now 112 predictions follow with four other cards.": "התרגול הסתיים. עכשיו יבואו 112 תחזיות עם ארבעה קלפים אחרים.",
        "After every prediction you see the weather of that day. After 28, 56 and 84 predictions there is a pause.": "אחרי כל תחזית תראו את מזג האוויר של אותו יום. אחרי 28, 56 ו־84 תחזיות יש הפסקה.",
        // the owner's pause text
        "Pause. When you are ready, press “Continue”.": "הפסקה. כשתהיו מוכנים, לחצו על ״המשך״.",
        "The practice paused because the page was in the background or another window was in front. This practice trial is shown again.": "התרגול נעצר כי הדף היה ברקע או שחלון אחר היה בחזית. צעד התרגול הזה יוצג שוב.",
        "Run interrupted": "המטלה הופסקה באמצע",
        "The page was in the background, another window was in front, or the window size or zoom changed during a prediction. This run therefore ends here and is not part of the class results.": "הדף היה ברקע, חלון אחר היה בחזית, או שגודל החלון או הזום השתנו בזמן תחזית. לכן המטלה מסתיימת כאן, והתשובות שלכם לא נכללות בתוצאות הכיתה.",
        "The run will remain incomplete and will give no learning curve. End the task?": "המטלה תישאר לא שלמה ולא תתקבל עקומת למידה. לסיים את המטלה?",
        "Done. Thank you.": "סיימתם. תודה."
    }),
    summary: section({
        "Probabilistic category learning: weather prediction": "למידת קטגוריות הסתברותית: חיזוי מזג האוויר",
        "You ended the task early. This run gives no learning curve.": "סיימתם את המטלה לפני הזמן, ולכן אין עקומת למידה.",
        "The run was interrupted: the page was in the background, another window was in front, or the window size or zoom changed during a prediction. It is not part of the class results; your values describe this run only.": "המטלה הופסקה באמצע: הדף היה ברקע, חלון אחר היה בחזית, או שגודל החלון או הזום השתנו בזמן תחזית. התשובות שלכם לא נכללות בתוצאות הכיתה, והערכים מתארים רק את הפעם הזאת.",
        "This run follows an earlier start on this device (a repeated learning experience). It is counted apart and is not part of the class results.": "המטלה כבר הופעלה קודם במכשיר הזה (למידה חוזרת). הפעם היא נספרת בנפרד ולא נכללת בתוצאות הכיתה.",
        // the specification's figure title
        "Choice of the more frequent category": "בחירת הקטגוריה השכיחה יותר",
        "Your choices of the more frequent category per block": "הבחירות שלכם בקטגוריה השכיחה יותר בכל בלוק",
        "Block ": "בלוק ",
        // the colon after the block number ("Block 1: 14 of 20") is a text of
        // its own, so a language can write it with a space before it (French)
        ": ": ": ",
        " of ": " מתוך ",
        "no value": "אין נתון",
        // the specification's empty text
        "No complete learning curve yet: at least 18 answered non-tie trials are needed in every block.": "אין עדיין עקומת למידה מלאה: בכל בלוק דרושות לפחות 18 תשובות בשילובים שיש בהם קטגוריה שכיחה יותר.",
        "The twelve combinations with a more frequent category are counted: a prediction fits when it names the category that is more frequent for these cards, whatever the weather of that day.": "נספרים 12 השילובים שיש בהם קטגוריה שכיחה יותר. תחזית נחשבת מתאימה כשהיא מציינת את הקטגוריה השכיחה יותר עבור הקלפים האלה, בלי קשר למזג האוויר של אותו יום.",
        "Block 4 minus block 1": "בלוק 4 פחות בלוק 1",
        "points": "נקודות אחוז",
        "choice of the more frequent category": "בחירת הקטגוריה השכיחה יותר",
        "Hits on the actual weather": "תחזיות שהתאימו למזג האוויר בפועל",
        " answered predictions": " תחזיות שניתנו",
        "only for a complete run with at least 84 answered predictions": "רק כשהמטלה הושלמה וניתנו לפחות 84 תחזיות",
        "No prediction in time": "ללא תחזית בזמן",
        "of ": "מתוך ",
        " predictions shown": " תחזיות שהוצגו",
        "Always choosing the more frequent category (and one fixed choice on the two 50/50 combinations) hits exactly 76 of 112 days, ": "בחירה קבועה בקטגוריה השכיחה יותר (ותמיד אותה תשובה בשני השילובים של 50/50) מצליחה בדיוק ב־76 מתוך 112 ימים, ",
        " %, with every prepared sequence: a good prediction can still be wrong on a single day.": "%, בכל אחד מהרצפים שהוכנו מראש: גם תחזית טובה יכולה לטעות ביום מסוים.",
        "On the two 50/50 combinations (16 predictions): Sun ": "בשני השילובים של 50/50 (16 תחזיות): שמש ",
        ", Rain ": ", גשם ",
        ", no prediction ": ", ללא תחזית ",
        "These values describe this one run. They are not a diagnosis or a grade, and they do not measure memory ability.": "הערכים האלה מתארים רק את הפעם הזאת. הם לא אבחון ולא ציון, והם לא מודדים יכולת זיכרון.",
        // the specification's button and the table
        "View the probability table": "הצגת טבלת ההסתברויות",
        "Every combination appeared 8 times. The table shows how often it was followed by sun, which weather was more frequent and how you predicted it. The cards are in the same places as on your screen.": "כל שילוב הופיע 8 פעמים. הטבלה מראה כמה פעמים באה אחריו שמש, איזה מזג אוויר היה שכיח יותר ומה חזיתם. הקלפים נמצאים באותם מקומות כמו במסך שלכם.",
        // a run that ended before the 112th prediction
        "Every combination was planned 8 times. The table shows how often sun was planned for it, which weather was more frequent and how you predicted it in the predictions shown before the end. The cards are in the same places as on your screen.": "כל שילוב תוכנן להופיע 8 פעמים. הטבלה מראה כמה פעמים תוכננה אחריו שמש, איזה מזג אוויר היה שכיח יותר ומה חזיתם בתחזיות שהוצגו לפני הסיום. הקלפים נמצאים באותם מקומות כמו במסך שלכם.",
        // the symbols' names for screen readers (the glyphs are hidden from them)
        "circle": "עיגול",
        "triangle": "משולש",
        "square": "ריבוע",
        "plus": "פלוס",
        "Your symbols for cues 1 to 4:": "הסמלים שלכם לרמזים 1 עד 4:",
        "Cards": "קלפים",
        "Sun of 8": "שמש מתוך 8",
        "More frequent": "שכיח יותר",
        "Your predictions": "התחזיות שלכם",
        "Sun": "שמש",
        "Rain": "גשם",
        // the specification's tie sentence
        "For this combination both kinds of weather are equally frequent.": "בשילוב הזה שני סוגי מזג האוויר שכיחים באותה מידה.",
        "Sun ": "שמש ",
        " · Rain ": " · גשם ",
        " · none ": " · ללא תחזית ",
        // the projector's panel after the reveal
        "Every student had their own symbols for cues 1 to 4 (24 balanced assignments); their personal result shows their own. Each combination appeared 8 times; 56 days were sunny and 56 rainy.": "הסמלים של רמזים 1 עד 4 לא היו זהים אצל כל הסטודנטים (24 הקצאות מאוזנות). בתוצאה האישית מופיעים הסמלים האישיים. כל שילוב הופיע 8 פעמים; 56 ימים היו שמשיים ו־56 גשומים.",
        "Cues present": "הרמזים שהופיעו",
        // the cues of a row for screen readers ("Cues 1, 2")
        "Cue ": "רמז ",
        "Cues ": "רמזים ",
        "P(sun)": "P(שמש)",
        "Cues 1 and 2 point towards rain, cues 3 and 4 towards sun, cues 1 and 4 most strongly. The weights −2, −1, +1 and +2 were only used to build the table: P(sun) = (4 + the sum of the weights) / 8.": "רמזים 1 ו־2 מצביעים על גשם, רמזים 3 ו־4 על שמש, ורמזים 1 ו־4 בעוצמה הרבה ביותר. המשקלים −2, −1, +1 ו־+2 שימשו רק לבניית הטבלה: P(שמש) = (4 + סכום המשקלים) / 8."
    })
} satisfies TaskRuntimeCopyEntry
