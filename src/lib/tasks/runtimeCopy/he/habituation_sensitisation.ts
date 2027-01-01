import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// material note, the screens between the parts, the feedback, the
// interruption and visibility pages, the end dialog, the final question,
// the result tiles and texts); the stimuli are drawn shapes, no words
export default {
    instructions: section({
        "Which Way Does the Arrow Point?": "לאן מצביע החץ?",
        // the specification's intro, verbatim
        "A small arrow appears briefly in the middle. Indicate as quickly and accurately as you can which way it points: F for left, J for right – on a phone or tablet, tap the left or right field below the picture. Sometimes shapes appear briefly at the edge. They do not matter for the task; attend only to the arrow. The task has a short practice and three parts with breaks and takes about six minutes.": "במרכז יופיע לרגע חץ קטן. ציינו מהר ובדיוק ככל האפשר לאן הוא מצביע: F לשמאל, J לימין. בטלפון או בטאבלט לחצו על הכפתור השמאלי או הימני שמתחת לתמונה. לפעמים יופיעו לרגע צורות בשוליים. הן לא חשובות למטלה, התרכזו רק בחץ. במטלה יש תרגול קצר ושלושה חלקים עם הפסקות, והיא אורכת בערך שש דקות.",
        "In a classroom session, the explanation and the results appear after the instructor releases them.": "במפגש בכיתה, ההסבר והתוצאות יופיעו אחרי אישור המרצה.",
        "8 practice trials, then 3 parts with 180 trials in all": "8 צעדי תרגול, ואחר כך 3 חלקים ובהם 180 צעדים בסך הכול",
        // the example on the instructions page
        "A cross in the middle": "צלב במרכז",
        "Then the arrow: here to the left (F)": "אחר כך החץ: כאן שמאלה (F)",
        "left": "שמאל",
        "right": "ימין"
    }),
    runner: section({
        // the example on the instructions page
        "A cross in the middle": "צלב במרכז",
        "Then the arrow: here to the left (F)": "אחר כך החץ: כאן שמאלה (F)",
        // the start screen: the specification's intro and material note
        "A small arrow appears briefly in the middle. Indicate as quickly and accurately as you can which way it points: F for left, J for right – on a phone or tablet, tap the left or right field below the picture. Sometimes shapes appear briefly at the edge. They do not matter for the task; attend only to the arrow. The task has a short practice and three parts with breaks and takes about six minutes.": "במרכז יופיע לרגע חץ קטן. ציינו מהר ובדיוק ככל האפשר לאן הוא מצביע: F לשמאל, J לימין. בטלפון או בטאבלט לחצו על הכפתור השמאלי או הימני שמתחת לתמונה. לפעמים יופיעו לרגע צורות בשוליים. הן לא חשובות למטלה, התרכזו רק בחץ. במטלה יש תרגול קצר ושלושה חלקים עם הפסקות, והיא אורכת בערך שש דקות.",
        "In the last part, a large dark patch appears briefly a few times (a single change, no flicker). You can skip the task.": "בחלק האחרון יופיע כמה פעמים לרגע כתם כהה גדול (שינוי יחיד, בלי הבהוב). אפשר לדלג על המטלה.",
        "Start practice": "התחלת התרגול",
        "Skip task": "דילוג על המטלה",
        // the answer fields
        "left": "שמאל",
        "right": "ימין",
        // the status line (updated between two trials only)
        "Practice": "תרגול",
        " of 8": " מתוך 8",
        "Part 1 of 3": "חלק 1 מתוך 3",
        " of 96": " מתוך 96",
        "Part 2 of 3": "חלק 2 מתוך 3",
        " of 36": " מתוך 36",
        "Part 3 of 3": "חלק 3 מתוך 3",
        " of 48": " מתוך 48",
        // the message box: the practice feedback and the timeout note
        "Correct": "נכון",
        "Wrong side": "הצד הלא נכון",
        "Too slow": "לאט מדי",
        "Too early": "מוקדם מדי",
        "No answer recorded": "לא נקלטה תשובה",
        // the screens between the parts
        "Part 1 of 3 starts now (96 trials, without feedback). Attend only to the arrow.": "עכשיו מתחיל חלק 1 מתוך 3 (96 צעדים, בלי משוב). התרכזו רק בחץ.",
        "Start part 1": "התחלת חלק 1",
        "Some practice answers were wrong. As a reminder: arrow pointing left = F (left field), arrow pointing right = J (right field).": "בחלק מתשובות התרגול היו טעויות. תזכורת: חץ שמצביע שמאלה: F (הכפתור השמאלי). חץ שמצביע ימינה: J (הכפתור הימני).",
        "Practise again": "תרגול חוזר",
        "Continue to part 1": "המשך לחלק 1",
        "Part 1 is done. Short break. Part 2 of 3 (36 trials) continues the same way: attend only to the arrow.": "חלק 1 הסתיים. הפסקה קצרה. חלק 2 מתוך 3 (36 צעדים) נמשך באותה צורה: התרכזו רק בחץ.",
        "Start part 2": "התחלת חלק 2",
        "Part 2 is done. Part 3 of 3 (48 trials) continues the same way. Now and then a patch appears briefly in the middle between two arrows; it needs no response.": "חלק 2 הסתיים. חלק 3 מתוך 3 (48 צעדים) נמשך באותה צורה. מדי פעם יופיע לרגע כתם במרכז, בין חץ אחד לבא אחריו. אין צורך להגיב לכתם.",
        "Start part 3": "התחלת חלק 3",
        // the interruption and visibility pages (the specification's; the second interruption text drafted)
        "The picture and the answer fields are not fully visible. Scroll so that both are fully visible, or turn the device to portrait or enlarge the window. Then continue.": "התמונה וכפתורי התגובה לא נראים במלואם. גללו עד ששניהם ייראו במלואם, או סובבו את המכשיר לאורך, או הגדילו את החלון. אחר כך המשיכו.",
        "The task was briefly interrupted (page in the background or window changed). This trial does not count. The next trial follows.": "המטלה הופסקה לרגע (הדף היה ברקע או שהחלון השתנה). הצעד הזה לא נספר. ממשיכים לצעד הבא.",
        "The task was briefly interrupted (page in the background or window changed). The next trial follows.": "המטלה הופסקה לרגע (הדף היה ברקע או שהחלון השתנה). ממשיכים לצעד הבא.",
        "Continue": "המשך",
        // the end dialog (the specification's)
        "End task": "סיום המטלה",
        "End the task? Your answers so far are saved but only partly evaluated.": "לסיים את המטלה? התשובות שעניתם עד עכשיו נשמרות, אבל רק חלק מהן ינותח.",
        "Continue the task": "חזרה למטלה",
        "The dialog opens after this trial.": "השאלה אם לסיים תופיע אחרי הצעד הזה.",
        // the final question
        "One last question: have you done this task (arrows with shapes at the edge) before this run – also today or to try it out?": "שאלה אחת אחרונה: האם כבר עשיתם את המטלה הזאת (חצים עם צורות בשוליים) לפני הפעם הזאת, גם אם זה היה היום או רק כדי להתנסות?",
        "Yes": "כן",
        "No": "לא",
        "Not sure": "קשה לי לומר",
        "Done": "סיום",
        "Skip question": "דילוג על השאלה",
        "Thank you! Your answers are saved.": "תודה! התשובות שלכם נשמרו."
    }),
    summary: section({
        "Habituation and sensitisation: distraction by a repeated shape": "הביטואציה וסנסיטיזציה: הסחת הקשב בגלל צורה חוזרת",
        "You skipped the task.": "דילגתם על המטלה.",
        "Your participation is counted.": "ההשתתפות שלכם נספרה.",
        "You ended the task early.": "סיימתם את המטלה לפני הזמן.",
        // the specification's note on the device marker
        "This device has shown this task before. Such runs are counted separately and are not part of the class result.": "המטלה כבר הוצגה קודם במכשיר הזה. במקרה כזה התשובות נספרות בנפרד ולא נכללות בתוצאת הכיתה.",
        // the specification's seven tiles and the two missing-value texts
        "Slowing by the shape at the start (section 1)": "האטה בגלל הצורה בהתחלה (שלב 1)",
        "Slowing at the end of part 1 (section 4)": "האטה בסוף חלק 1 (שלב 4)",
        "Decrease in slowing (section 1 minus 4)": "ירידה בהאטה (שלב 1 פחות שלב 4)",
        "New minus familiar shape (part 2)": "צורה חדשה פחות צורה מוכרת (חלק 2)",
        "After the large minus after the small patch (part 3)": "אחרי הכתם הגדול פחות אחרי הכתם הקטן (חלק 3)",
        "Correct answers": "תשובות נכונות",
        "Typical response time without a shape (median)": "זמן תגובה אופייני בלי צורה (חציון)",
        "not reached (task ended earlier)": "לא הגעתם לחלק הזה (המטלה הסתיימה קודם)",
        "not available (too few valid answers)": "אין נתון (מעט מדי תשובות תקינות)",
        // the own figure (drafted caption; the groups as in the specification)
        "Your slowing by the shape (response time with minus without a shape, in ms): part 1 by section, part 2 with the familiar and the new shape, part 3 after the small and after the large patch. The dashed line is zero.": "ההאטה שלכם בגלל הצורה (זמן התגובה עם צורה פחות זמן התגובה בלי צורה, ב־ms): חלק 1 לפי שלבים, חלק 2 עם הצורה המוכרת ועם הצורה החדשה, חלק 3 אחרי הכתם הקטן ואחרי הכתם הגדול. הקו המקווקו מסמן אפס.",
        "Your slowing by the shape per part (ms)": "ההאטה שלכם בגלל הצורה בכל חלק (ms)",
        "familiar": "מוכרת",
        "new": "חדשה",
        "after small": "אחרי קטן",
        "after large": "אחרי גדול",
        "Part 1": "חלק 1",
        "Part 2": "חלק 2",
        "Part 3": "חלק 3",
        // the own figure's eight values for screen readers (drafted)
        "Part 1, section 1": "חלק 1, שלב 1",
        "Part 1, section 2": "חלק 1, שלב 2",
        "Part 1, section 3": "חלק 1, שלב 3",
        "Part 1, section 4": "חלק 1, שלב 4",
        "Part 2, familiar shape": "חלק 2, צורה מוכרת",
        "Part 2, new shape": "חלק 2, צורה חדשה",
        "Part 3, after the small patch": "חלק 3, אחרי הכתם הקטן",
        "Part 3, after the large patch": "חלק 3, אחרי הכתם הגדול",
        "Your own values rest on few trials and vary a lot; a negative value is not an error.": "הערכים האישיים שלכם מבוססים על מעט צעדים ומשתנים מאוד. ערך שלילי הוא לא סימן לטעות."
    })
} satisfies TaskRuntimeCopyEntry
