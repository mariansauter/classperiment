import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the introduction, the rule
// sentences A and B, the field labels "Heranholen" / "Wegbewegen", the
// practice feedback, the progress "Abschnitt x von 2", the personal
// text and the closing line) in its lower-case du-form; the other
// screens are drafted (listed in the CHANGELOG for review) and follow
// the AMP and the IAT.
export default {
    instructions: section({
        "Moving words": "הזזת מילים",
        // the specification's introduction (its last sentence stands on the start screen in a session)
        "You will see positive and negative words. Depending on the section, you are to bring certain words closer and move others away. Bringing a word closer makes it larger; moving it away makes it smaller. Use the keys or answer fields shown, as quickly and accurately as possible. The keys and fields keep their meaning; the rule for positive and negative words changes after the first section. Before each section you practise.": "על המסך יופיעו מילים חיוביות ושליליות. בכל שלב קרבו מילים מסוג אחד והרחיקו מילים מהסוג האחר, לפי הכלל של השלב. כשמקרבים מילה היא גדלה, וכשמרחיקים אותה היא קטנה. השתמשו במקשים או בכפתורים שמוצגים, מהר ובדיוק ככל האפשר. התפקיד של המקשים ושל הכפתורים לא משתנה; הכלל למילים החיוביות והשליליות מתחלף אחרי השלב הראשון. לפני כל שלב יש תרגול.",
        "The two answer fields lie under the frame, one above the other: the upper one moves a word away, the lower one brings it closer. On a keyboard, use O (away) and M (closer) with your right hand, or E and C with your left. Please use one kind of input throughout: the keys, the mouse or touchpad, your finger or a pen.": "שני כפתורי התגובה נמצאים מתחת למסגרת, זה מעל זה: העליון מרחיק את המילה, התחתון מקרב אותה. במקלדת השתמשו במקשים O (הרחקה) ו־M (קירוב) ביד ימין, או במקשים E (הרחקה) ו־C (קירוב) ביד שמאל. ענו לכל אורך המטלה באופן אחד בלבד: במקשים, בעכבר או במשטח המגע, באצבע או בעט.",
        "2 × 8 practice words and 2 sections of 64 words": "2 × 8 מילות תרגול ו־2 שלבים של 64 מילים",
        // the example on the instructions page
        "Bring closer": "קירוב",
        "Move away": "הרחקה"
    }),
    runner: section({
        // the example on the instructions page and the two movement fields
        "Bring closer": "קירוב",
        "Move away": "הרחקה",
        // the specification's rule sentences
        "Bring positive words closer; move negative words away.": "קרבו את המילים החיוביות והרחיקו את השליליות.",
        "Move positive words away; bring negative words closer.": "הרחיקו את המילים החיוביות וקרבו את השליליות.",
        "Upper field, key O or E: move away. Lower field, key M or C: bring closer.": "הכפתור העליון, המקש O או E: הרחקה. הכפתור התחתון, המקש M או C: קירוב.",
        "Upper field: move away. Lower field: bring closer.": "הכפתור העליון: הרחקה. הכפתור התחתון: קירוב.",
        // the start screen
        "The explanation and the results follow after the joint release.": "ההסבר והתוצאות יופיעו אחרי אישור המרצה.",
        "Section 1 of 2 follows this rule:": "הכלל בשלב 1 מתוך 2:",
        "Please use one kind of input throughout: the keys, the mouse or touchpad, your finger or a pen.": "ענו לכל אורך המטלה באופן אחד בלבד: במקשים, בעכבר או במשטח המגע, באצבע או בעט.",
        "First you practise with 8 words, then section 1 follows with 64 words.": "קודם תרגול עם 8 מילים, ואחריו שלב 1 עם 64 מילים.",
        "The rule, the frame and both fields must be fully visible. Scroll or enlarge the window, then try again.": "הכלל, המסגרת ושני הכפתורים צריכים להיראות במלואם. גללו את הדף או הגדילו את החלון ונסו שוב.",
        "Start practice": "התחלת התרגול",
        // the progress line (the specification's "Abschnitt x von 2")
        "Get ready …": "התכוננו…",
        "Practice": "תרגול",
        "Trial ": "צעד ",
        " of 8": " מתוך 8",
        "Section ": "שלב ",
        " of 2": " מתוך 2",
        " of 128": " מתוך 128",
        // the specification's practice feedback
        "Correct": "נכון",
        "Other movement": "תנועה אחרת",
        "Please answer faster": "ענו מהר יותר",
        // the practice screens
        "Fewer than 6 of the 8 answers were correct and in time. Please read the rule again: the practice is repeated once in a new order.": "פחות מ־6 מתוך 8 התשובות היו נכונות ובזמן. קראו שוב את הכלל: התרגול יחזור פעם אחת נוספת בסדר חדש.",
        "Repeat practice": "תרגול חוזר",
        "Again fewer than 6 of the 8 answers were correct and in time, so the task ends here without a valid main comparison.": "גם הפעם פחות מ־6 מתוך 8 התשובות היו נכונות ובזמן, ולכן המטלה מסתיימת כאן בלי השוואה עיקרית תקינה.",
        "Your participation is counted.": "ההשתתפות שלכם נספרה.",
        "Continue": "המשך",
        "The practice is over. Section 1 of 2 follows with 64 words; from now on there is no feedback.": "התרגול הסתיים. עכשיו שלב 1 מתוך 2 עם 64 מילים. מכאן והלאה אין משוב.",
        "The practice is over. Section 2 of 2 follows with 64 words; from now on there is no feedback.": "התרגול הסתיים. עכשיו שלב 2 מתוך 2 עם 64 מילים. מכאן והלאה אין משוב.",
        "Start section 1 of 2": "התחלת שלב 1 מתוך 2",
        "Start section 2 of 2": "התחלת שלב 2 מתוך 2",
        // the voluntary pause and the rule change, confirmed before the second practice
        "Section 1 of 2 is done. Take a short break if you like and continue when you are ready.": "שלב 1 מתוך 2 הסתיים. אפשר לעשות הפסקה קצרה. המשיכו כשתהיו מוכנים.",
        "New rule for section 2:": "הכלל החדש לשלב 2:",
        "The movement fields keep their meaning; the word rule changes.": "התפקיד של כפתורי ההזזה לא משתנה; הכלל למילים מתחלף.",
        "First you practise the new rule with 8 words.": "קודם תרגול של הכלל החדש עם 8 מילים.",
        "New rule read – start practice": "קראתי את הכלל החדש – התחלת התרגול",
        // the pauses after an interruption or another input
        "You answered with another kind of input than before. Please use one kind of input from now on. Continue when you are ready.": "החלפתם את אופן התגובה. מכאן והלאה השתמשו רק באופן תגובה אחד, בלי להחליף. המשיכו כשתהיו מוכנים.",
        "You answered with another kind of input than before. This trial is not counted. Please use one kind of input from now on. Continue when you are ready.": "החלפתם את אופן התגובה. הצעד הזה לא נספר. מכאן והלאה השתמשו רק באופן תגובה אחד, בלי להחליף. המשיכו כשתהיו מוכנים.",
        // which input before and which now (the four input classes; a touchpad reports as a mouse)
        "Before:": "קודם:",
        ". Now:": ". עכשיו:",
        "the keys": "המקשים",
        "the mouse or touchpad": "העכבר או משטח המגע",
        "your finger": "האצבע",
        "a pen": "העט",
        "The task paused because the window size, the zoom or the orientation changed during a word. This practice trial counts as not correct. Continue when you are ready.": "המטלה נעצרה כי השתנו גודל החלון, הזום או כיוון המסך בזמן שהופיעה מילה. צעד התרגול הזה נחשב לא נכון. המשיכו כשתהיו מוכנים.",
        "The task paused because the window size, the zoom or the orientation changed during a word. This trial is not counted. Continue when you are ready.": "המטלה נעצרה כי השתנו גודל החלון, הזום או כיוון המסך בזמן שהופיעה מילה. הצעד הזה לא נספר. המשיכו כשתהיו מוכנים.",
        "The task paused because the window size, the zoom or the orientation changed. Continue when you are ready.": "המטלה נעצרה כי השתנו גודל החלון, הזום או כיוון המסך. המשיכו כשתהיו מוכנים.",
        "The task paused because the page was in the background or not in focus during a word. This practice trial counts as not correct. Continue when you are ready.": "המטלה נעצרה כי בזמן שהופיעה מילה הדף היה ברקע או שהחלון שלו לא היה פעיל. צעד התרגול הזה נחשב לא נכון. המשיכו כשתהיו מוכנים.",
        "The task paused because the page was in the background or not in focus during a word. This trial is not counted. Continue when you are ready.": "המטלה נעצרה כי בזמן שהופיעה מילה הדף היה ברקע או שהחלון שלו לא היה פעיל. הצעד הזה לא נספר. המשיכו כשתהיו מוכנים.",
        "The task paused because the page was in the background or not in focus. Continue when you are ready.": "המטלה נעצרה כי הדף היה ברקע או שהחלון שלו לא היה פעיל. המשיכו כשתהיו מוכנים.",
        // the specification's closing line before the reveal
        "You are done. Please wait for the joint evaluation.": "סיימתם. חכו להסבר בכיתה.",
        "Done. Thank you.": "סיימתם. תודה."
    }),
    summary: section({
        "Approach–avoidance: word zoom adaptation": "התקרבות־הימנעות: גרסה עם הגדלה והקטנה של מילים",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "המטלה כבר הופעלה קודם במכשיר הזה. הפעם היא נספרת בנפרד ולא נכללת בתוצאות הכיתה.",
        "In both practice attempts before section 1, fewer than 6 of 8 answers were correct and in time, so the main comparison did not take place.": "בשני סבבי התרגול לפני שלב 1, פחות מ־6 מתוך 8 התשובות היו נכונות ובזמן, ולכן לא נערכה ההשוואה העיקרית.",
        "In both practice attempts before section 2, fewer than 6 of 8 answers were correct and in time, so the main comparison did not take place.": "בשני סבבי התרגול לפני שלב 2, פחות מ־6 מתוך 8 התשובות היו נכונות ובזמן, ולכן לא נערכה ההשוואה העיקרית.",
        "Your participation is counted.": "ההשתתפות שלכם נספרה.",
        // the specification's personal text
        "Your observed mapping difference is ": "ההפרש בין הכללים שנמדד אצלכם: ",
        "This value describes the run with these words, rules and your input device. It is not a diagnosis of your approach or avoidance tendency.": "הערך הזה מתאר את המטלה עם המילים והכללים האלה ועם המכשיר שבו עניתם. הוא לא אבחון של נטיית ההתקרבות או ההימנעות שלכם.",
        "Not all 128 main trials were completed, so no comparison value is calculated for your run.": "לא הושלמו כל 128 הצעדים העיקריים, ולכן לא מחושב עבורכם ערך השוואה.",
        "In at least one of the four conditions there are fewer than 16 usable answers, so no comparison value is calculated for your run.": "לפחות באחד מארבעת התנאים יש פחות מ־16 תשובות שמישות, ולכן לא מחושב עבורכם ערך השוואה.",
        // the tiles: "passend" / "unpassend" appear only here, after the reveal
        "Difference I − C": "הפרש I − C",
        "non-matching minus matching rule": "כלל לא תואם − כלל תואם",
        "Matching rule (C)": "כלל תואם (C)",
        "positive closer, negative away": "חיובי: קירוב, שלילי: הרחקה",
        "Non-matching rule (I)": "כלל לא תואם (I)",
        "positive away, negative closer": "חיובי: הרחקה, שלילי: קירוב",
        "Main trials": "הצעדים העיקריים",
        "of 128": "מתוך 128",
        // the table of the four conditions
        "Your four conditions: median of the usable times, correct first answers and the trials per reason": "ארבעת התנאים שלכם: חציון הזמנים השמישים, תשובות ראשונות נכונות ומספר הצעדים לפי סיבה",
        "Condition": "תנאי",
        "Median": "חציון",
        "Correct": "נכון",
        "Usable": "שמיש",
        "Other movement": "תנועה אחרת",
        "Over 2000 ms": "יותר מ־2000 ms",
        "Under 200 ms": "פחות מ־200 ms",
        "Technical": "טכני",
        "Positive · bring closer": "חיובי · קירוב",
        "Positive · move away": "חיובי · הרחקה",
        "Negative · bring closer": "שלילי · קירוב",
        "Negative · move away": "שלילי · הרחקה",
        "Usable: correct first answers from 200 to 2000 ms in technically valid trials; at least 16 per condition are needed.": "שמיש: תשובות ראשונות נכונות עם זמן תגובה של 200 עד 2000 ms, בצעדים שלא נפסלו מסיבות טכניות. דרושות לפחות 16 בכל תנאי.",
        "Correct: correct first answers of the technically valid trials, whatever their time.": "נכון: תשובות ראשונות נכונות בצעדים שלא נפסלו מסיבות טכניות, בלי קשר לזמן התגובה.",
        "Presses during the cross (ignored):": "לחיצות בזמן הצלב (לא נספרו):",
        "Input:": "אופן התגובה:",
        "keys": "מקשים",
        "touch": "מגע",
        "mouse": "עכבר",
        "pen": "עט",
        "mixed": "מעורב",
        "none": "ללא תשובה"
    })
} satisfies TaskRuntimeCopyEntry
