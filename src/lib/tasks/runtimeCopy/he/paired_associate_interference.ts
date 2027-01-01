import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German texts (lower-case du), keyed by the exact
// English strings of paired_associate_interference.tsx; the words of the
// pairs are stimuli and never keys here (tests/pairedAssociateInterference.test.ts
// checks both pools and every pair string).
export default {
    instructions: section({
        // the neutral title and the specification's intro, verbatim (lower-case du)
        "Remembering word pairs": "זכירת זוגות מילים",
        "In a moment you will see pairs of words, one pair at a time, for four seconds each. For each first word, remember the second word. There are two lists, one after the other. Afterwards you see the first word of a pair and type the second word: first for the first list, then for the second. If you are unsure, you may guess. Please do not take notes.": "מייד יופיעו זוגות של מילים, זוג אחד בכל פעם, ארבע שניות לכל זוג. לכל מילה ראשונה זכרו את המילה השנייה. יש שתי רשימות, זו אחר זו. אחר כך תופיע המילה הראשונה של זוג, ותקלידו את המילה השנייה: קודם לרשימה הראשונה, ואחר כך לשנייה. אם אתם לא בטוחים, אפשר לנחש. אל תרשמו לעצמכם את המילים.",
        "First you practise with two word pairs.": "קודם תתרגלו עם שני זוגות מילים.",
        "Keep this page in front while the word pairs are shown.": "השאירו את הדף הזה בחזית כל עוד זוגות המילים מוצגים.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "במפגש בכיתה, ההסבר והתוצאות יופיעו אחרי אישור המרצה.",
        "2 practice pairs, then two lists of 15 word pairs and 20 questions": "2 זוגות לתרגול, ואחר כך שתי רשימות של 15 זוגות מילים ו־20 שאלות"
    }),
    runner: section({
        // the start screen: the specification's intro and its lines (lower-case du)
        "In a moment you will see pairs of words, one pair at a time, for four seconds each. For each first word, remember the second word. There are two lists, one after the other. Afterwards you see the first word of a pair and type the second word: first for the first list, then for the second. If you are unsure, you may guess. Please do not take notes.": "מייד יופיעו זוגות של מילים, זוג אחד בכל פעם, ארבע שניות לכל זוג. לכל מילה ראשונה זכרו את המילה השנייה. יש שתי רשימות, זו אחר זו. אחר כך תופיע המילה הראשונה של זוג, ותקלידו את המילה השנייה: קודם לרשימה הראשונה, ואחר כך לשנייה. אם אתם לא בטוחים, אפשר לנחש. אל תרשמו לעצמכם את המילים.",
        "First you practise with two word pairs.": "קודם תתרגלו עם שני זוגות מילים.",
        "Keep this page in front while the word pairs are shown.": "השאירו את הדף הזה בחזית כל עוד זוגות המילים מוצגים.",
        "Please hold the phone upright: in landscape the on-screen keyboard covers the words.": "החזיקו את הטלפון לאורך. כשהוא לרוחב, המקלדת שעל המסך מכסה את המילים.",
        "Start practice": "התחלת התרגול",
        "Skip task": "דילוג על המטלה",
        // the progress lines
        "Practice · Pair ": "תרגול · זוג ",
        " of 2": " מתוך 2",
        "List 1 · Pair ": "רשימה 1 · זוג ",
        "List 2 · Pair ": "רשימה 2 · זוג ",
        " of 15": " מתוך 15",
        "Practice · Question ": "תרגול · שאלה ",
        "First list · Question ": "הרשימה הראשונה · שאלה ",
        "Second list · Question ": "הרשימה השנייה · שאלה ",
        " of 10": " מתוך 10",
        // the practice
        "Now two practice questions. You see the first word of a pair. Type the second word and confirm with Enter or “Next”.": "עכשיו שתי שאלות לתרגול. תופיע המילה הראשונה של זוג. הקלידו את המילה השנייה ואשרו במקש Enter או בכפתור ״הבא״.",
        "Start practice questions": "התחלת שאלות התרגול",
        "Second word": "המילה השנייה",
        "Correct.": "נכון.",
        "The word was: ": "המילה הייתה: ",
        "The practice is over. The first list with 15 word pairs starts in a moment.": "התרגול הסתיים. מייד מתחילה הרשימה הראשונה, ובה 15 זוגות מילים.",
        "Start the first list": "התחלת הרשימה הראשונה",
        "The practice was paused. Continue when you are ready.": "התרגול נעצר. המשיכו כשתהיו מוכנים.",
        "Continue": "המשך",
        // the break and the lists
        "The first list is over. The second list with 15 word pairs starts in a moment. Remember these pairs too; later we will ask about both lists.": "הרשימה הראשונה הסתיימה. מייד מתחילה הרשימה השנייה, ובה 15 זוגות מילים. זכרו גם את הזוגות האלה. בהמשך יהיו שאלות על שתי הרשימות.",
        "Start the second list": "התחלת הרשימה השנייה",
        "The list was interrupted because the page was not in front. You can continue; your answers will then appear only in your own result, not in the class comparison.": "הרשימה הופסקה כי הדף לא היה בחזית. אפשר להמשיך, אבל התשובות יופיעו רק בתוצאה שלכם ולא בהשוואה לכיתה.",
        // the questions
        "Now we ask about the first list. You see the first word of a pair. Type the second word that went with it in the first list and confirm with Enter or “Next”. If it does not come to mind, choose “Don’t know”. You have twelve seconds for each question.": "עכשיו שאלות על הרשימה הראשונה. תופיע המילה הראשונה של זוג. הקלידו את המילה השנייה שהופיעה איתה ברשימה הראשונה, ואשרו במקש Enter או בכפתור ״הבא״. אם אתם לא נזכרים בה, בחרו ״לא ידוע לי״. לכל שאלה יש 12 שניות.",
        "Questions about the first list": "שאלות על הרשימה הראשונה",
        "Word from the first list": "המילה מהרשימה הראשונה",
        "Now we ask about the second list. Each time, type the second word that went with it in the second list.": "עכשיו שאלות על הרשימה השנייה. בכל פעם הקלידו את המילה השנייה שהופיעה עם המילה הזאת ברשימה השנייה.",
        "Questions about the second list": "שאלות על הרשימה השנייה",
        "Word from the second list": "המילה מהרשימה השנייה",
        "Next": "הבא",
        "Don’t know": "לא ידוע לי",
        "Type a word or choose “Don’t know”.": "הקלידו מילה או בחרו ״לא ידוע לי״.",
        "Only one word, please.": "מילה אחת בלבד.",
        "At most 40 characters.": "לכל היותר 40 תווים.",
        "Time is up": "הזמן נגמר",
        "This question was interrupted and is not scored.": "השאלה הזאת הופסקה, והיא לא נכללת בתוצאה.",
        // the final question and the closing line
        "One last question: did the second list contain words that had already been in the first list?": "שאלה אחת אחרונה: האם ברשימה השנייה היו מילים שכבר הופיעו ברשימה הראשונה?",
        "Yes": "כן",
        "No": "לא",
        "Not sure": "קשה לי לומר",
        "Save answer": "שמירת התשובה",
        "Continue without answering": "המשך בלי לענות",
        "Done. Thank you!": "סיימתם. תודה!",
        // "End task" (the platform's EndTaskControl)
        "End task": "סיום המטלה",
        "End the task now? Your answers will then not be analysed.": "לסיים את המטלה עכשיו? התשובות שלכם לא ינותחו.",
        "Keep going": "חזרה למטלה",
        "End": "סיום",
        "The task will pause after this word pair.": "המטלה תיעצר אחרי זוג המילים הזה.",
        "The task will pause after this question.": "המטלה תיעצר אחרי השאלה הזאת."
    }),
    summary: section({
        // the own result (the specification's labels and explanation, lower-case du)
        "Your result": "התוצאה שלכם",
        "You skipped the task.": "דילגתם על המטלה.",
        "You ended the task early. Your answers were not analysed.": "סיימתם את המטלה לפני הזמן. התשובות שלכם לא נותחו.",
        "A study list was interrupted; your answers are not part of the class comparison.": "אחת מרשימות הלמידה הופסקה, ולכן התשובות שלכם לא נכללות בהשוואה לכיתה.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "המטלה כבר הופעלה קודם במכשיר הזה. הפעם היא נספרת בנפרד ולא נכללת בתוצאות הכיתה.",
        "First list asked": "שאלות על הרשימה הראשונה",
        "Second list asked": "שאלות על הרשימה השנייה",
        "Cue word only in the first list": "מילת רמז רק ברשימה הראשונה",
        "Cue word also in the second list": "מילת רמז גם ברשימה השנייה",
        "Cue word only in the second list": "מילת רמז רק ברשימה השנייה",
        "Cue word also in the first list": "מילת רמז גם ברשימה הראשונה",
        " of ": " מתוך ",
        "Retroactive interference": "הפרעה רטרואקטיבית",
        "Proactive interference": "הפרעה פרואקטיבית",
        "Answers from the other list": "תשובות מהרשימה האחרת",
        "points": "נקודות אחוז",
        "not available": "אין נתון",
        "This is how the task was built: ten cue words appeared in both lists, each time with a different second word – for you, for example, first “": "כך הייתה המטלה בנויה: עשר מילות רמז הופיעו בשתי הרשימות, בכל פעם עם מילה שנייה אחרת. אצלכם, למשל, קודם ״",
        "”, then “": "״, ואחר כך ״",
        "”. Ten more cue words stood in only one of the two lists. When the second list disturbs remembering the first, this is called retroactive interference; when the first list disturbs remembering the second, proactive interference. A positive value means that you remembered fewer words for cue words from both lists. With five pairs per condition, every single answer moves your value by 20 points or more, so your value says nothing about your memory. Few correct answers are normal after seeing 30 pairs once.": "״. עשר מילות רמז נוספות הופיעו רק באחת משתי הרשימות. כשהרשימה השנייה מפריעה לזכור את הראשונה, זו הפרעה רטרואקטיבית. כשהרשימה הראשונה מפריעה לזכור את השנייה, זו הפרעה פרואקטיבית. ערך חיובי פירושו שזכרתם פחות מילים כשמילת הרמז הופיעה בשתי הרשימות. בכל תנאי יש חמישה זוגות, ולכן כל תשובה בודדת משנה את הערך שלכם ב־20 נקודות אחוז או יותר. הערך הזה לא אומר דבר על הזיכרון שלכם. אחרי צפייה אחת ב־30 זוגות, מעט תשובות נכונות הן תוצאה רגילה.",
        // the projector's panel "Show the design" (rendered with this section)
        "Cue word": "מילת הרמז",
        "First list": "הרשימה הראשונה",
        "Second list": "הרשימה השנייה",
        "Asked about": "השאלה על",
        "only in the first list": "רק ברשימה הראשונה",
        "in both lists": "בשתי הרשימות",
        "only in the second list": "רק ברשימה השנייה",
        "cue – word": "רמז – מילה",
        "cue – word 1": "רמז – מילה 1",
        "cue – word 2": "רמז – מילה 2",
        "first list": "הרשימה הראשונה",
        "second list": "הרשימה השנייה",
        "Example of a cue word in both lists: “": "דוגמה למילת רמז בשתי הרשימות: ״",
        "” in the first list, “": "״ ברשימה הראשונה, ״",
        "” in the second.": "״ בשנייה.",
        "Five cue words in each row; every cue word was asked once. Retroactive interference: rows 1 minus 2. Proactive interference: rows 3 minus 4.": "חמש מילות רמז בכל שורה; על כל מילת רמז נשאלה שאלה אחת. הפרעה רטרואקטיבית: שורה 1 פחות שורה 2. הפרעה פרואקטיבית: שורה 3 פחות שורה 4."
    })
} satisfies TaskRuntimeCopyEntry
