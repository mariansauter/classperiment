import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the block intro "Suche in
// diesem Block dieses Gesicht.", the instruction, "Keine Antwort
// erfasst", the rating question with its anchors, "Überspringen", the
// accuracy empty text) in its du-form; the screens follow the visual
// masking task (pause texts), the rest drafted for review.
export default {
    instructions: section({
        "Is the Face There?": "האם הפרצוף מופיע?",
        "You search for a given face among other faces and decide whether it is there.": "חפשו פרצוף מסוים בין פרצופים אחרים והחליטו אם הוא מופיע.",
        "Before each block you see the face you are looking for. Then several faces appear on a light field. Decide as quickly and accurately as possible whether the face is among them: “Present” or “Absent”. Answer with the two answer fields below the field or with the keys F and J; tapping or clicking a face does nothing. Which side means “Present” is shown before the practice.": "לפני כל בלוק תראו את הפרצוף שצריך לחפש. אחר כך יופיעו כמה פרצופים על שדה בהיר. החליטו מהר ובדיוק ככל האפשר אם הפרצוף נמצא ביניהם: ״יש״ או ״אין״. ענו בשני כפתורי התגובה שמתחת לשדה או במקשים F ו־J; לחיצה על פרצוף לא עושה דבר. באיזה צד נמצא ״יש״ תראו לפני התרגול.",
        "First you practise 8 times with the solution shown. Then 4 blocks of 16 trials follow, with a break between the blocks. At the end you can give your impression of two faces. In a classroom session, the explanation and results appear after the instructor releases them.": "קודם 8 צעדי תרגול שאחרי כל אחד מהם מוצג הפתרון. אחר כך 4 בלוקים של 16 צעדים, עם הפסקה בין הבלוקים. בסוף תוכלו לציין איזה רושם עושים עליכם שני פרצופים. במפגש בכיתה, ההסבר והתוצאות יופיעו אחרי אישור המרצה.",
        "For this task you need to see and tell apart the face symbols. You can skip the task.": "במטלה הזו צריך לראות את ציורי הפרצופים ולהבחין ביניהם. אפשר לדלג על המטלה.",
        "8 practice trials, then 64 trials in 4 blocks": "8 צעדי תרגול, ואחריהם 64 צעדים ב־4 בלוקים"
    }),
    runner: section({
        // the example on the instructions page
        "An example field with four faces": "שדה לדוגמה עם ארבעה פרצופים",
        // the answer fields and the mapping (the specification's words)
        "Present": "יש",
        "Absent": "אין",
        ": F (left field)": ": F (הכפתור השמאלי)",
        ": J (right field)": ": J (הכפתור הימני)",
        ": left field": ": הכפתור השמאלי",
        ": right field": ": הכפתור הימני",
        // the block intro and the instruction, verbatim
        "Search for this face in this block.": "בבלוק הזה חפשו את הפרצוף הזה.",
        "Decide as quickly and accurately as possible whether this face appears among the other faces. Choose “Present” or “Absent”. It can appear at most once.": "החליטו מהר ובדיוק ככל האפשר אם הפרצוף הזה מופיע בין הפרצופים האחרים. בחרו ״יש״ או ״אין״. הוא יכול להופיע לכל היותר פעם אחת.",
        // the start screen
        "Place your device on a steady surface and keep this page in front during the task.": "הניחו את המכשיר על משטח יציב והשאירו את הדף בחזית במהלך המטלה.",
        "For this task you need to see and tell apart the face symbols. You can skip the task.": "במטלה הזו צריך לראות את ציורי הפרצופים ולהבחין ביניהם. אפשר לדלג על המטלה.",
        "Start the practice": "התחלת התרגול",
        "Skip task": "דילוג על המטלה",
        // the intros of the practice halves and the blocks
        "Practice: 4 trials with this face, then 4 with another one. You see the solution after each trial.": "תרגול: 4 צעדים עם הפרצוף הזה, ואז 4 עם פרצוף אחר. אחרי כל צעד מוצג הפתרון.",
        "Practice: now 4 trials with another face.": "תרגול: עכשיו 4 צעדים עם פרצוף אחר.",
        "Continue the practice": "המשך התרגול",
        "The practice is over. Now the main part follows. There is no feedback any more.": "התרגול הסתיים. עכשיו החלק העיקרי. מכאן והלאה אין משוב.",
        "Block ": "בלוק ",
        " of 4 done. Take a break for as long as you like.": " מתוך 4 הסתיים. אפשר לעשות הפסקה ארוכה ככל שתרצו.",
        "Start block ": "התחלת בלוק ",
        " of 4": " מתוך 4",
        "Get ready …": "התכוננו…",
        // the practice solution and the timeout note
        "Correct": "נכון",
        "Not correct": "לא נכון",
        "No answer recorded": "לא נקלטה תשובה",
        "The face was there.": "הפרצוף הופיע.",
        "The face was not there.": "הפרצוף לא הופיע.",
        // the pause texts (the platform's, and one for a field out of view)
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "המטלה נעצרה כי השתנו גודל החלון, הזום או כיוון המסך באמצע צעד. הצעד הזה לא נספר. אל תזיזו את המכשיר, והמשיכו כשתהיו מוכנים.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "המטלה נעצרה כי השתנו גודל החלון, הזום או כיוון המסך. אל תזיזו את המכשיר, והמשיכו כשתהיו מוכנים.",
        "The task paused because the search field and the two answer fields were not completely visible. Continue when you are ready.": "המטלה נעצרה כי שדה החיפוש ושני כפתורי התגובה לא נראו במלואם. המשיכו כשתהיו מוכנים.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "המטלה נעצרה כי הדף היה ברקע. הצעד הזה לא נספר. המשיכו כשתהיו מוכנים.",
        "The task paused because the page was in the background. Continue when you are ready.": "המטלה נעצרה כי הדף היה ברקע. המשיכו כשתהיו מוכנים.",
        "Continue": "המשך",
        // the optional ratings (the specification's question, anchors and skip)
        "Finally, two optional questions about the two faces you searched for.": "לסיום, שתי שאלות רשות על שני הפרצופים שחיפשתם.",
        "Question ": "שאלה ",
        " of 2": " מתוך 2",
        "How does this face seem to you?": "איך הפרצוף הזה נראה לכם?",
        "very unfriendly": "מאוד לא ידידותי",
        "very friendly": "מאוד ידידותי",
        "Save": "שמירה",
        "Skip": "דילוג",
        "Done. Thank you.": "סיימתם. תודה."
    }),
    summary: section({
        "Emotional visual search: schematic faces": "חיפוש חזותי רגשי: פרצופים סכמטיים",
        "You skipped the task.": "דילגתם על המטלה.",
        "Your participation is counted.": "ההשתתפות שלכם נספרה.",
        "Your search difference friendly − angry: at 4 faces": "ההפרש שלכם בזמן החיפוש (ידידותי − כועס). עם 4 פרצופים:",
        ", at 8 faces": ", עם 8 פרצופים:",
        ". Positive values mean that you found the angry-looking face faster in this run. The values describe this run only.": ". ערכים חיוביים פירושם שהפעם מצאתם מהר יותר את הפרצוף שנראה כועס. הערכים מתארים רק את הפעם הזו.",
        // the specification's RT empty text
        "No complete search comparison yet. For each target type and set size, at least 5 correct, valid answers with the target present are needed.": "עדיין אין השוואה מלאה של זמני החיפוש. לכל סוג מטרה ולכל מספר פרצופים דרושות לפחות 5 תשובות נכונות ותקינות בצעדים שבהם המטרה הופיעה.",
        "The task was ended early.": "המטלה הסתיימה לפני הזמן.",
        "Your median response times with the face present (correct, valid answers only):": "חציוני זמן התגובה שלכם כשהפרצוף הופיע (רק תשובות נכונות ותקינות):",
        "Searched face": "הפרצוף שחיפשתם",
        "4 faces": "4 פרצופים",
        "8 faces": "8 פרצופים",
        "friendly-looking": "נראה ידידותי",
        "angry-looking": "נראה כועס",
        "Your correct answers per cell, with the face present and without it (a missing answer within 3 seconds counts as not correct; premature answers and technically invalid trials are not counted):": "התשובות הנכונות שלכם בכל תא, כשהפרצוף הופיע וכשלא הופיע (צעד ללא תשובה בתוך 3 שניות נחשב לא נכון; תשובות מוקדמות מדי וצעדים שנפסלו מסיבות טכניות לא נספרים):",
        "Trials": "צעדים",
        "Present · 4 faces": "יש · 4 פרצופים",
        "Present · 8 faces": "יש · 8 פרצופים",
        "Absent · 4 faces": "אין · 4 פרצופים",
        "Absent · 8 faces": "אין · 8 פרצופים",
        // the specification's accuracy empty text
        "There are still too few valid trials for this cell.": "בתא הזה יש עדיין מעט מדי צעדים תקינים.",
        "This device had already started the task in this session; this run is kept apart.": "המטלה כבר הופעלה קודם במכשיר הזה באותו מפגש. הפעם היא נשמרת בנפרד.",
        "Of the ": "מתוך ",
        " main trials: ": " הצעדים העיקריים: ",
        " without an answer within 3 s, ": " ללא תשובה בתוך 3 שנ׳, ",
        " technically invalid, ": " עם תקלה טכנית, ",
        " premature (under 150 ms).": " עם תשובה מוקדמת מדי (פחות מ־150 ms).",
        // the projector's panel "The three faces" (rendered with this section)
        "“friendly-looking”": "״נראה ידידותי״",
        "“angry-looking”": "״נראה כועס״",
        "neutral (the other faces)": "ניטרלי (הפרצופים האחרים)",
        "Corners of the mouth up": "זוויות הפה כלפי מעלה",
        "Corners of the mouth down": "זוויות הפה כלפי מטה",
        "Mouth straight": "פה ישר",
        "Brows higher at the inside": "הגבות גבוהות יותר בצד הפנימי",
        "Brows lower at the inside": "הגבות נמוכות יותר בצד הפנימי",
        "Brows horizontal": "גבות אופקיות",
        "Working labels of our own drawings: outline, eyes, nose and line width are the same; the two searched faces differ from the others in the curvature of the mouth and the direction of the brows. The drawings are not normed. In the search each face was 40 CSS pixels wide.": "אלה שמות עבודה לציורים מקוריים של Classperiment. קו המתאר, העיניים, האף ועובי הקו זהים בכולם; שני פרצופי המטרה שונים מהאחרים בעקמומיות הפה ובכיוון הגבות. לציורים אין נורמות. בחיפוש היה רוחב כל פרצוף 40 פיקסלים של CSS."
    })
} satisfies TaskRuntimeCopyEntry
