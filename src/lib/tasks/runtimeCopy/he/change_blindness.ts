import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// content note, the screens, the message row, the grid, the pause texts,
// the end dialog, the result, the figure and the lecturer panel); the
// scenes are drawn in code without any text
export default {
    instructions: section({
        "What Changes?": "מה משתנה?",
        // the specification's introduction, verbatim
        "You will see pictures of everyday scenes. Each picture keeps alternating with a second version in which exactly one thing is different: an object is there one moment and gone the next. Sometimes a grey field appears briefly between the two versions, so the picture flickers.": "על המסך יופיעו תמונות של סצנות יום־יומיות. כל תמונה מתחלפת שוב ושוב עם גרסה שנייה, שבה דבר אחד בדיוק שונה: חפץ אחד פעם מופיע ופעם לא. לפעמים מופיע לרגע שדה אפור בין שתי הגרסאות, ואז התמונה מהבהבת.",
        "Look for the change. As soon as you have clearly seen it, press “Found it” (the button below the picture, or the space bar). Then choose the box in which something changed and confirm. You have one try per picture. Please do not guess: if you find nothing, the next picture follows by itself after 30 seconds.": "חפשו את השינוי. מייד כשתראו אותו בבירור, לחצו על ״מצאתי״ (הכפתור שמתחת לתמונה או מקש הרווח). אחר כך בחרו את המשבצת שבה משהו השתנה ואשרו. יש ניסיון אחד לכל תמונה. אל תנחשו: אם לא תמצאו דבר, התמונה הבאה תופיע מעצמה אחרי 30 שניות.",
        "You start with 2 practice pictures. Then come 12 pictures. The whole task takes about 3 to 5 minutes.": "בתחילה יש 2 תמונות לתרגול. אחר כך 12 תמונות. כל המטלה אורכת בערך 3 עד 5 דקות.",
        // the preview: the first practice picture with the button as a pattern
        "Found it": "מצאתי",
        "Space": "רווח",
        "Each picture alternates with a changed version.": "כל תמונה מתחלפת עם גרסה שמשהו בה שונה."
    }),
    runner: section({
        // the start screen: the introduction, the content note, the motion line, the buttons
        "You will see pictures of everyday scenes. Each picture keeps alternating with a second version in which exactly one thing is different: an object is there one moment and gone the next. Sometimes a grey field appears briefly between the two versions, so the picture flickers.": "על המסך יופיעו תמונות של סצנות יום־יומיות. כל תמונה מתחלפת שוב ושוב עם גרסה שנייה, שבה דבר אחד בדיוק שונה: חפץ אחד פעם מופיע ופעם לא. לפעמים מופיע לרגע שדה אפור בין שתי הגרסאות, ואז התמונה מהבהבת.",
        "Look for the change. As soon as you have clearly seen it, press “Found it” (the button below the picture, or the space bar). Then choose the box in which something changed and confirm. You have one try per picture. Please do not guess: if you find nothing, the next picture follows by itself after 30 seconds.": "חפשו את השינוי. מייד כשתראו אותו בבירור, לחצו על ״מצאתי״ (הכפתור שמתחת לתמונה או מקש הרווח). אחר כך בחרו את המשבצת שבה משהו השתנה ואשרו. יש ניסיון אחד לכל תמונה. אל תנחשו: אם לא תמצאו דבר, התמונה הבאה תופיע מעצמה אחרי 30 שניות.",
        "You start with 2 practice pictures. Then come 12 pictures. The whole task takes about 3 to 5 minutes.": "בתחילה יש 2 תמונות לתרגול. אחר כך 12 תמונות. כל המטלה אורכת בערך 3 עד 5 דקות.",
        "In this task, pictures alternate with a grey field about two and a half times per second, so they flicker. If flickering pictures are unpleasant for you or you are sensitive to flickering light, skip the task. You can choose “End task” at any time; the flickering stops at once.": "במטלה הזאת תמונות מתחלפות עם שדה אפור בערך פעמיים וחצי בשנייה, ולכן הן מהבהבות. אם תמונות מהבהבות לא נעימות לכם או שאתם רגישים לאור מהבהב, דלגו על המטלה. אפשר לבחור ״סיום המטלה״ בכל רגע, וההבהוב ייפסק מייד.",
        "Your device is set to reduce motion. This task flickers; you can skip it.": "במכשיר שלכם מופעלת ההגדרה ״הפחתת תנועה״. במטלה הזאת יש הבהוב. אפשר לדלג עליה.",
        "Start practice": "התחלת התרגול",
        "Skip task": "דילוג על המטלה",
        // the status row (the numbers in their own text nodes)
        "One moment …": "עוד רגע…",
        "Practice · picture ": "תרגול · תמונה ",
        " of 2": " מתוך 2",
        "Picture ": "תמונה ",
        " of 12": " מתוך 12",
        // the message row (each at most 60 characters)
        "Press “Found it” as soon as you see the change.": "לחצו על ״מצאתי״ מייד כשאתם רואים את השינוי.",
        "Where did something change? Choose the box.": "איפה משהו השתנה? בחרו את המשבצת.",
        "Correct – this is where something changed.": "נכון. השינוי היה כאן.",
        "Not quite – the change was here.": "לא בדיוק. השינוי היה כאן.",
        "Time is up – the change was here.": "הזמן נגמר. השינוי היה כאן.",
        // the picture, the grid and the action button
        "Picture": "תמונה",
        "Box of the change": "המשבצת שבה היה השינוי",
        "Found it": "מצאתי",
        "Space": "רווח",
        "Confirm choice": "אישור הבחירה",
        "Next picture": "התמונה הבאה",
        "Continue": "המשך",
        // the practice end
        "Practice is over. Now come 12 pictures. In each one, look for the change, press “Found it” and then choose the box. You have one try per picture and at most 30 seconds. Please do not tell anyone what you found.": "התרגול הסתיים. עכשיו 12 תמונות. בכל תמונה חפשו את השינוי, לחצו על ״מצאתי״ ובחרו את המשבצת. יש ניסיון אחד לכל תמונה, ולכל היותר 30 שניות. אל תגלו לאף אחד מה מצאתם.",
        "Start the pictures": "מעבר לתמונות",
        // the pause screen (the restart text is drafted for review)
        "The picture does not fit into the window right now. Enlarge the window or turn your device, then tap “Resume”.": "התמונה לא נכנסת כרגע בחלון. הגדילו את החלון או סובבו את המכשיר, ואחר כך לחצו על ״המשך״.",
        "The task is paused. The last picture does not count.": "המטלה נעצרה. התמונה האחרונה לא נספרת.",
        "The task is paused. The picture starts again when you continue.": "המטלה נעצרה. כשתמשיכו, התמונה תוצג שוב מההתחלה.",
        "Resume": "המשך",
        "Done – thank you!": "סיימתם. תודה!",
        // "End task" and its dialog, verbatim
        "End task": "סיום המטלה",
        "End the task? Your answers so far will then not count towards the class result.": "לסיים את המטלה? התשובות שעניתם עד עכשיו לא ייכללו בתוצאת הכיתה.",
        "Keep going": "חזרה למטלה",
        "End": "סיום"
    }, {
        // the grid's accessible names "Row r, column c" piece by piece
        "Row ": "שורה ",
        ", column ": ", עמודה "
    }),
    summary: section({
        "Change blindness: the flicker paradigm with and without a blank": "עיוורון לשינוי: פרדיגמת ההבהוב עם מסך ריק ובלעדיו",
        "You skipped the task.": "דילגתם על המטלה.",
        "Your participation is counted.": "ההשתתפות שלכם נספרה.",
        "You ended the task early. This round gives no comparison.": "סיימתם את המטלה לפני הזמן. אי אפשר לחשב השוואה.",
        "It does not count towards the class result.": "התשובות לא נכללות בתוצאת הכיתה.",
        // the tiles, verbatim; a missing value is a dash read as "missing"
        "With the blank (median)": "עם מסך ריק (חציון)",
        "Without the blank (median)": "בלי מסך ריק (חציון)",
        "Your difference": "ההפרש שלכם",
        "Found with / without the blank": "נמצאו עם / בלי מסך ריק",
        "With the blank: central object / marginal detail": "עם מסך ריק: אובייקט מרכזי / פרט שולי",
        "30 s (time limit)": "30 שנ׳ (מגבלת הזמן)",
        " of 6": " מתוך 6",
        "missing": "אין נתון",
        "Blank = the brief grey field between the two versions.": "מסך ריק: השדה האפור שמופיע לרגע בין שתי הגרסאות.",
        // the personal figure
        "Your 12 searches": "12 החיפושים שלכם",
        "with the blank": "עם מסך ריק",
        "without the blank": "בלי מסך ריק",
        "found": "נמצא",
        "wrong box (counts as 30 s)": "משבצת לא נכונה (נחשב 30 שנ׳)",
        "not found (30 s)": "לא נמצא (30 שנ׳)",
        "median": "חציון",
        // the result sentences, verbatim (the numbers in their own text nodes)
        "With the blank, your median search time was ": "עם המסך הריק, חציון זמן החיפוש שלכם היה ",
        " s; without it, ": " שנ׳. בלעדיו הוא היה ",
        " s, that is ": " שנ׳. כלומר, עם המסך הריק נדרשו לכם ",
        " s longer.": " שנ׳ יותר.",
        " s shorter.": " שנ׳ פחות.",
        " s, the same.": " שנ׳, כלומר אותו זמן.",
        "With the blank, you did not find most changes correctly within 30 s (median at the time limit); without it, ": "עם המסך הריק לא זיהיתם נכון את רוב השינויים בתוך 30 שנ׳ (החציון הגיע למגבלת הזמן). בלעדיו החציון היה ",
        " s, that is at least ": " שנ׳. כלומר, עם המסך הריק נדרשו לכם לפחות ",
        "Your comparison needs more valid pictures: at least 4 valid pictures with and without the blank, and at least 4 changes found correctly without the blank.": "כדי לחשב את ההשוואה שלכם נדרשות יותר תמונות תקינות: לפחות 4 תמונות תקינות בכל תנאי, עם מסך ריק ובלעדיו, ולפחות 4 שינויים שזוהו נכון בלי מסך ריק.",
        "This device had seen these pictures in an earlier round. Your values are shown here; they do not count towards the class result.": "התמונות האלה כבר הוצגו במכשיר הזה בפעם קודמת. הערכים שלכם מופיעים כאן, אבל לא נכללים בתוצאת הכיתה.",
        // the lecturer panel "Show the scenes" (localised with the summary section)
        "Central objects": "אובייקטים מרכזיים",
        "Marginal details": "פרטים שוליים",
        "with the blank: ": "עם מסך ריק: ",
        "without the blank: ": "בלי מסך ריק: ",
        " s · ": " שנ׳ · ",
        " % found (n = ": "% נמצאו (n = ",
        "The scenes differ a lot; the comparison of central objects and marginal details rests on exactly these twelve drawings.": "הסצנות שונות מאוד זו מזו. ההשוואה בין אובייקטים מרכזיים לפרטים שוליים מבוססת רק על 12 הציורים האלה.",
        "Play with the blank": "הצגה עם מסך ריק",
        "Play without the blank": "הצגה בלי מסך ריק",
        "Stop": "עצירה",
        "Show the change": "הצגת השינוי",
        "Back to all scenes": "חזרה לכל הסצנות",
        "Playback with the blank flickers about two and a half times per second. Announce it; anyone sensitive can look away.": "בהצגה עם מסך ריק התמונות מהבהבות בערך פעמיים וחצי בשנייה. הודיעו על כך מראש, כדי שמי שרגישים להבהוב יוכלו להסיט את המבט.",
        // the scenes' names (the material table)
        "Kitchen": "מטבח",
        "Harbour": "נמל",
        "Street": "רחוב",
        "Market": "שוק",
        "Living room": "סלון",
        "Farm": "חווה",
        "Workshop": "בית מלאכה",
        "Station": "תחנת רכבת",
        "Beach": "חוף ים",
        "Playground": "מגרש משחקים"
    })
} satisfies TaskRuntimeCopyEntry
