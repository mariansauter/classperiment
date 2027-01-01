import { section, type TaskRuntimeCopyEntry } from "../types"

// valence_contingency (v0.18.4): the specification's German sentences
// (the title, the introduction, the answer areas "Angenehm" /
// "Unangenehm", the feedback "Falsche Kategorie" / "Keine Antwort", the
// buttons "12 Übungsdurchgänge starten", "Hauptaufgabe starten",
// "Weiter", "Fortsetzen", "Aufgabe überspringen", "k von 12 richtig und
// rechtzeitig", the question with "angenehm" / "unangenehm" / "weiß ich
// nicht", the main value's wording, the empty text and "Fehlende oder
// falsche Antworten belegen keine Unbewusstheit."), lower-case du; the
// other screen texts are drafted for review. The letter strings and the
// words are material: no entry ever names them.
export default {
    instructions: section({
        "Assigning words quickly": "שיוך מהיר של מילים",
        // the specification's introduction, verbatim
        "Decide as quickly and accurately as possible whether the lower word names something pleasant or unpleasant. Before it, a meaningless string of letters appears each time. Respond to the lower word. The keys for this are shown at the bottom of the screen.": "החליטו מהר ובדיוק ככל האפשר אם המילה התחתונה מציינת משהו נעים או לא נעים. לפני כל מילה מופיע רצף אותיות חסר משמעות. הגיבו למילה התחתונה. המקשים מוצגים בתחתית המסך.",
        "You can also tap the two areas at the bottom. Keep this page in front while the words are shown. You can skip the task at any time.": "אפשר גם ללחוץ על שני הכפתורים שבתחתית המסך. כל עוד המילים מוצגות, השאירו את הדף הזה בחזית. אפשר לדלג על המטלה בכל רגע.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "במפגש בכיתה, ההסבר והתוצאות יופיעו אחרי אישור המרצה.",
        "12 practice trials, then 3 blocks of 48 trials and 4 short questions": "12 צעדי תרגול, ואחריהם 3 בלוקים של 48 צעדים ו־4 שאלות קצרות"
    }),
    runner: section({
        // the answer areas, the word table and the example
        "Pleasant": "נעים",
        "Unpleasant": "לא נעים",
        "pleasant": "נעים",
        "unpleasant": "לא נעים",
        "left": "שמאל",
        "right": "ימין",
        "F or the left area: pleasant. J or the right area: unpleasant.": "F או הכפתור השמאלי: נעים. J או הכפתור הימני: לא נעים.",
        "F or the left area: unpleasant. J or the right area: pleasant.": "F או הכפתור השמאלי: לא נעים. J או הכפתור הימני: נעים.",
        "Left area: pleasant. Right area: unpleasant.": "הכפתור השמאלי: נעים. הכפתור הימני: לא נעים.",
        "Left area: unpleasant. Right area: pleasant.": "הכפתור השמאלי: לא נעים. הכפתור הימני: נעים.",
        // the start screen
        "These six words appear. Sort each one into its category:": "אלה שש המילים שיופיעו. שייכו כל מילה לקטגוריה שלה:",
        "First 12 practice trials with the sign XXXX, then 3 blocks of 48 trials and 4 short questions.": "קודם 12 צעדי תרגול עם הסימן XXXX, ואחריהם 3 בלוקים של 48 צעדים ו־4 שאלות קצרות.",
        "Start 12 practice trials": "התחלת 12 צעדי תרגול",
        // the progress line ("Block 2 von 3 · Durchgang 17 von 48")
        "Practice": "תרגול",
        "Trial ": "צעד ",
        " of 12": " מתוך 12",
        "Block ": "בלוק ",
        " of 3": " מתוך 3",
        " of 48": " מתוך 48",
        // the specification's feedback
        "Wrong category": "הקטגוריה הלא נכונה",
        "No answer": "ללא תשובה",
        // the practice screen ("k von 12 richtig und rechtzeitig")
        "The practice is over.": "התרגול הסתיים.",
        " of 12 correct and in time": " מתוך 12 תשובות היו נכונות ובזמן",
        "For these words the answer did not fit or came too late:": "במילים האלה התשובה לא התאימה או הגיעה מאוחר מדי:",
        "Some answers came in under 200 ms, too fast to count. Answer once you have read the lower word.": "חלק מהתשובות הגיעו אחרי פחות מ־200 ms, מהר מכדי להיספר. ענו רק אחרי שקראתם את המילה התחתונה.",
        "Some trials were technically disturbed (page in the background, another window in front, a changed window or irregular display timing); they do not count here.": "בחלק מהצעדים הייתה תקלה טכנית (הדף היה ברקע, חלון אחר היה בחזית, החלון השתנה או שקצב התצוגה לא היה סדיר). הצעדים האלה לא נספרים כאן.",
        "If the words or the task are difficult for you, you can skip the task with “Skip task”. That is fine.": "אם המילים או המטלה קשות לכם, אפשר ללחוץ על ״דילוג על המטלה״. זה בסדר גמור.",
        "The words and their categories:": "המילים והקטגוריות שלהן:",
        "In the main part a letter string appears above instead of XXXX. Keep responding to the lower word. 3 blocks of 48 trials with a pause between the blocks.": "בחלק העיקרי יופיע למעלה רצף אותיות במקום XXXX. המשיכו להגיב למילה התחתונה. יהיו 3 בלוקים של 48 צעדים, עם הפסקה בין הבלוקים.",
        "Start main task": "התחלת המטלה עצמה",
        // the pause between blocks
        "Pause. When you are ready, continue with “Continue”.": "הפסקה. כשתהיו מוכנים, לחצו על ״המשך״.",
        "Next: block ": "הבא: בלוק ",
        " of 3.": " מתוך 3.",
        "Continue": "המשך",
        // the four questions
        "Finally, four short questions about the letter strings follow, each for at most 6 seconds.": "לסיום יבואו ארבע שאלות קצרות על רצפי האותיות. לכל שאלה יש עד 6 שניות.",
        "Question ": "שאלה ",
        " of 4": " מתוך 4",
        "Which kind of word followed more often?": "איזה סוג של מילה הופיע אחריו יותר פעמים?",
        "don't know": "לא ידוע לי",
        "Keys 1 to 3, or the arrow keys and Enter.": "המקשים 1 עד 3, או מקשי החצים ו־Enter.",
        // the pause after a disturbance
        "The task paused: the page was in the background, another window was in front, or the window size or zoom changed during a trial. This trial is not counted. With “Resume”, the next trial follows.": "המטלה נעצרה: הדף היה ברקע, חלון אחר היה בחזית, או שגודל החלון או הזום השתנו באמצע צעד. הצעד הזה לא נספר. אחרי לחיצה על ״המשך״ יבוא הצעד הבא.",
        "The task paused because the page was in the background or another window was in front. Your last answer was saved. With “Resume”, the next trial follows.": "המטלה נעצרה כי הדף היה ברקע או שהיה חלון אחר בחזית. התשובה האחרונה שלכם נשמרה. אחרי לחיצה על ״המשך״ יבוא הצעד הבא.",
        "The task paused because the page was in the background or another window was in front. With “Resume”, the next trial follows.": "המטלה נעצרה כי הדף היה ברקע או שהיה חלון אחר בחזית. אחרי לחיצה על ״המשך״ יבוא הצעד הבא.",
        "The task paused because the page was in the background or another window was in front. With “Resume”, the next question follows.": "המטלה נעצרה כי הדף היה ברקע או שהיה חלון אחר בחזית. אחרי לחיצה על ״המשך״ תבוא השאלה הבאה.",
        "The task paused because the page was in the background or another window was in front. With “Resume”, the question is shown again.": "המטלה נעצרה כי הדף היה ברקע או שהיה חלון אחר בחזית. אחרי לחיצה על ״המשך״ השאלה תוצג שוב.",
        "Resume": "המשך",
        "Done. Thank you.": "סיימתם. תודה.",
        // "Skip task" and its question
        "Skip task": "דילוג על המטלה",
        "Skip the task? Your run is then not part of the class results.": "לדלג על המטלה? אם תדלגו, התשובות שלכם לא ייכללו בתוצאות הכיתה.",
        "Back to the task": "חזרה למטלה",
        "The question follows after this trial.": "השאלה אם לדלג תופיע אחרי הצעד הזה.",
        "You can confirm skipping after this question.": "אחרי השאלה הזאת תוכלו לאשר את הדילוג."
    }),
    summary: section({
        "Valence contingency learning: predictable word categories": "למידת קונטינגנטיות של ערכיות: קטגוריות מילים צפויות",
        "You skipped the task. This run gives no values and is not part of the class results.": "דילגתם על המטלה. לכן אין ערכים, והיא לא נכללת בתוצאות הכיתה.",
        "This run follows an earlier start on this device. It is counted apart and is not part of the class results.": "המטלה כבר הופעלה קודם במכשיר הזה. הפעם היא נספרת בנפרד ולא נכללת בתוצאות הכיתה.",
        "More than 7 trials were technically disturbed (page in the background, another window in front, a changed window or irregular display timing). This run is therefore not part of the class comparison.": "ביותר מ־7 צעדים הייתה תקלה טכנית (הדף היה ברקע, חלון אחר היה בחזית, החלון השתנה או שקצב התצוגה לא היה סדיר). לכן התשובות שלכם לא נכללות בהשוואה של הכיתה.",
        // the specification's main value
        "Additional time for rare combinations: ": "תוספת הזמן בשילובים נדירים: ",
        "Per letter string, the median of your correct answers in rare combinations minus that in frequent combinations (blocks 2 and 3), then the mean of the four differences. A minus sign means faster in rare combinations.": "לכל רצף אותיות מחשבים את חציון זמן התגובה של התשובות הנכונות שלכם בשילובים הנדירים, פחות החציון בשילובים השכיחים (בלוקים 2 ו־3), ואחר כך את ממוצע ארבעת ההפרשים. סימן מינוס פירושו תגובה מהירה יותר בשילובים הנדירים.",
        // the specification's empty text
        "For a complete RT comparison, there are not enough correct answers for all four letter strings.": "להשוואה מלאה של זמני התגובה אין מספיק תשובות נכונות בכל ארבעת רצפי האותיות.",
        "Frequent combination": "שילוב שכיח",
        "Rare combination": "שילוב נדיר",
        "mean of four medians": "ממוצע של ארבעה חציונים",
        "Errors, frequent": "טעויות: שכיח",
        "Errors, rare": "טעויות: נדיר",
        "blocks 2 and 3": "בלוקים 2 ו־3",
        "No answer in time": "ללא תשובה בזמן",
        "blocks 2 and 3, of 96": "בלוקים 2 ו־3, מתוך 96",
        "Under 200 ms": "פחות מ־200 ms",
        "logged, not scored": "נרשם, לא נכלל בתוצאה",
        "Rare − frequent, category named": "נדיר − שכיח, הקטגוריה צוינה",
        "Rare − frequent, category not named": "נדיר − שכיח, הקטגוריה לא צוינה",
        " of 4 letter strings": " מתוך 4 רצפי אותיות",
        "Block 1 (lead-in, not in the main value): ": "בלוק 1 (תחילת הלמידה, לא נכלל בערך המרכזי): ",
        "Block 2: ": "בלוק 2: ",
        "Block 3: ": "בלוק 3: ",
        "frequent ": "שכיח ",
        " · rare ": " · נדיר ",
        "Your four letter strings": "ארבעת רצפי האותיות שלכם",
        "Letter string": "רצף אותיות",
        "Mostly followed by": "בדרך כלל הופיעו אחריו",
        "Your answer": "התשובה שלכם",
        "Fits?": "מתאים?",
        "pleasant words": "מילים נעימות",
        "unpleasant words": "מילים לא נעימות",
        "pleasant": "נעים",
        "unpleasant": "לא נעים",
        "don't know": "לא ידוע לי",
        "no answer": "ללא תשובה",
        "fits": "מתאים",
        "does not fit": "לא מתאים",
        // the specification's sentence
        "Missing or wrong answers do not show that you learned without awareness.": "תשובות חסרות או לא נכונות הן לא הוכחה שלמדתם בלי להיות מודעים לכך.",
        "These values describe this one run. They are not a diagnosis and say nothing about whether you like a letter string more or less.": "הערכים האלה מתארים רק את הפעם הזאת. הם לא אבחון, והם לא אומרים אם רצף אותיות מסוים מוצא חן בעיניכם יותר או פחות."
    })
} satisfies TaskRuntimeCopyEntry
