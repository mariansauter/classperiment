import { section, type TaskRuntimeCopyEntry } from "../types"

// No entry may match a word or a category label of the material
// (iatMaterials.ts): they render through these tables too
// (tests/iat.test.ts). The German sentences are the specification's, in
// its du-form.
export default {
    instructions: section({
        "Sorting words": "מיון מילים",
        "Sort words using the two response sides. The category labels at the top tell you which side to use. Respond as quickly and accurately as possible. If a cross appears, correct your response to continue. Check the instructions when categories change. There are seven sections. In a classroom session, the explanation and results appear after the instructor releases them.": "מיינו מילים לשני צדדים. שמות הקטגוריות בראש המסך מראים איזה צד שייך לכל קטגוריה. הגיבו מהר ובדיוק ככל האפשר. אם מופיע X מתחת למילה, בחרו את הצד הנכון כדי להמשיך. כשהקטגוריות מתחלפות, קראו שוב את ההנחיות. במטלה שבעה שלבים. במפגש בכיתה, ההסבר והתוצאות יופיעו אחרי אישור המרצה.",
        // shown on English pages only (the German introduction names the keys)
        "Use F for the left side and J for the right side, or the two side buttons on a touch screen.": "לחצו על F לצד שמאל ועל J לצד ימין, או על אחד משני הכפתורים שבצדי המסך במסך מגע.",
        "Total trials: 190 in 7 sections": "סך כל הצעדים: 190 ב־7 שלבים"
    }),
    runner: section({
        "For this task, every word belongs to exactly one of these categories. Always sort the words according to this assignment.": "במטלה הזו כל מילה שייכת לקטגוריה אחת בלבד מהקטגוריות האלה. מיינו את המילים תמיד לפי השיוך הזה.",
        "Start the first section": "התחלת השלב הראשון",
        "Back to the section": "חזרה לשלב",
        "End run": "סיום המטלה",
        "End the run now? Your answers so far are saved, but without all seven sections there is no D score.": "לסיים את המטלה עכשיו? התשובות שעניתם עד עכשיו נשמרות, אבל בלי כל שבעת השלבים אין ציון D.",
        "Continue the task": "חזרה למטלה",
        "Yes, end the run": "כן, סיום המטלה",
        "The sides for Blumen and Insekten are now swapped. Angenehm and Unangenehm keep their sides.": "הקטגוריות Blumen / Insekten החליפו עכשיו צדדים. הקטגוריות Angenehm / Unangenehm נשארות בצדדים שלהן.",
        "The sides for פרחים and חרקים are now swapped. נעים and לא נעים keep their sides.": "הקטגוריות פרחים / חרקים החליפו עכשיו צדדים. הקטגוריות נעים / לא נעים נשארות בצדדים שלהן.",
        "When you are ready, start section 1 of 7.": "כשתהיו מוכנים, התחילו את שלב 1 מתוך 7.",
        "When you are ready, start section 2 of 7.": "כשתהיו מוכנים, התחילו את שלב 2 מתוך 7.",
        "When you are ready, start section 3 of 7.": "כשתהיו מוכנים, התחילו את שלב 3 מתוך 7.",
        "When you are ready, start section 4 of 7.": "כשתהיו מוכנים, התחילו את שלב 4 מתוך 7.",
        "When you are ready, start section 5 of 7.": "כשתהיו מוכנים, התחילו את שלב 5 מתוך 7.",
        "When you are ready, start section 6 of 7.": "כשתהיו מוכנים, התחילו את שלב 6 מתוך 7.",
        "When you are ready, start section 7 of 7.": "כשתהיו מוכנים, התחילו את שלב 7 מתוך 7.",
        "Start section 1": "התחלת שלב 1",
        "Start section 2": "התחלת שלב 2",
        "Start section 3": "התחלת שלב 3",
        "Start section 4": "התחלת שלב 4",
        "Start section 5": "התחלת שלב 5",
        "Start section 6": "התחלת שלב 6",
        "Start section 7": "התחלת שלב 7",
        "Show the category overview": "הצגת הקטגוריות",
        "Section ": "שלב ",
        " of 7": " מתוך 7",
        " of ": " מתוך ",
        "Please sort the word to one of the two sides.": "מיינו את המילה לאחד משני הצדדים.",
        "Wrong side": "הצד הלא נכון",
        // a phone turned upright mid-run (the rotate overlay covered the task)
        "The task paused because the phone was turned upright. This word is not counted. Continue when you are ready.": "המטלה נעצרה כי סובבתם את הטלפון לאורך. המילה הזו לא נספרת. המשיכו כשתהיו מוכנים.",
        "The task paused because the phone was turned upright. Continue when you are ready.": "המטלה נעצרה כי סובבתם את הטלפון לאורך. המשיכו כשתהיו מוכנים.",
        "The task paused because the page was in the background or not in focus. This word is not counted. Continue when you are ready.": "המטלה נעצרה כי הדף היה ברקע או שהחלון שלו לא היה פעיל. המילה הזו לא נספרת. המשיכו כשתהיו מוכנים.",
        "The task paused because the page was in the background or not in focus. Continue when you are ready.": "המטלה נעצרה כי הדף היה ברקע או שהחלון שלו לא היה פעיל. המשיכו כשתהיו מוכנים.",
        "Continue": "המשך",
        "Done. Thank you.": "סיימתם. תודה."
    }),
    summary: section({
        "IAT: flowers and insects": "IAT: פרחים וחרקים",
        "Your observed D score is ": "ציון D שהתקבל אצלכם: ",
        ". In this task, positive values mean faster answers for flowers + pleasant; negative values mean faster answers for insects + pleasant. The result can vary between runs.": ". במטלה הזו ערכים חיוביים פירושם תשובות מהירות יותר בצירוף פרחים + נעים, וערכים שליליים פירושם תשובות מהירות יותר בצירוף חרקים + נעים. התוצאה עשויה להשתנות מפעם לפעם.",
        "No D score could be computed for your run:": "לא היה אפשר לחשב לכם ציון D:",
        "The run was ended early.": "המטלה הסתיימה לפני הזמן.",
        "Too few usable answers after an interruption.": "יש מעט מדי תשובות שמישות כי המטלה הופסקה באמצע.",
        "Too few usable answers because some answers took longer than 10 seconds.": "יש מעט מדי תשובות שמישות, כי חלק מהתשובות נמשכו יותר מ־10 שניות.",
        "Too many answers were faster than 300 ms.": "יותר מדי תשובות ניתנו בפחות מ־300 ms.",
        "Too few usable answers in at least one combined section.": "לפחות באחד השלבים המשולבים יש מעט מדי תשובות שמישות.",
        "The answer times showed no measurable spread.": "לא נמצא פיזור מדיד בזמני התגובה.",
        "Your participation is counted.": "ההשתתפות שלכם נספרה.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "המטלה כבר הופעלה קודם במכשיר הזה. הפעם היא נספרת בנפרד ולא נכללת בתוצאות הכיתה.",
        "D score": "ציון D",
        "positive: faster for flowers + pleasant": "חיובי: מהיר יותר בצירוף פרחים + נעים",
        "Time A: flowers + pleasant": "זמן A: פרחים + נעים",
        "Time B: insects + pleasant": "זמן B: חרקים + נעים",
        "mean, incl. error correction": "ממוצע, כולל תיקון טעויות",
        "First answer wrong, A": "תשובה ראשונה לא נכונה, A",
        "First answer wrong, B": "תשובה ראשונה לא נכונה, B",
        "of the valid trials": "מהצעדים התקינים",
        "Usable answers": "תשובות שמישות",
        "of 120 in sections 3, 4, 6 and 7": "מתוך 120 בשלבים 3, 4, 6 ו־7",
        "Your start: insects + pleasant together in sections 3 and 4.": "ההתחלה שלכם: חרקים + נעים יחד בשלבים 3 ו־4.",
        "Your start: flowers + pleasant together in sections 3 and 4.": "ההתחלה שלכם: פרחים + נעים יחד בשלבים 3 ו־4.",
        "Times run from the appearance of a word to the correct answer, including the correction after a cross. Answers over 10 s and technically invalid trials are not used.": "הזמנים נמדדים מהופעת המילה עד התשובה הנכונה, כולל התיקון אחרי X. תשובות של יותר מ־10 שניות וצעדים שנפסלו מסיבות טכניות לא נכללים בחישוב."
    })
} satisfies TaskRuntimeCopyEntry
