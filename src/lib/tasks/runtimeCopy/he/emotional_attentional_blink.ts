import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German instruction and content note in its
// du-form; the prompts, the feedback, the timeout note, the pause and
// display texts drafted (the masking task's wording where it fits). The
// stream words and the options are the material itself: a German
// device shows the German list, which no entry here may equal
// (tests/emotionalAttentionalBlink.test.ts)
export default {
    instructions: section({
        "Two Highlighted Words": "שתי מילים מודגשות",
        // the specification's instruction, verbatim
        "Remember the two bright words in their order. Afterwards choose first the first and then the second bright word. If you did not recognise any word, choose “Don’t know”. Pay attention to both words.": "זכרו את שתי המילים הבהירות לפי הסדר. אחר כך בחרו קודם את המילה הבהירה הראשונה ואז את השנייה. אם לא זיהיתם מילה, בחרו ״לא ידוע לי״. שימו לב לשתי המילים.",
        "Words appear one after another very quickly in the middle of a grey field. Most are black; two are bright (white). After each sequence four words appear for each question: press the digit 1–4 or tap the word; 5 or the button below them means “Don’t know”. You have up to 3 seconds per question, and the first choice counts.": "במרכז של שדה אפור מופיעות מילים מהר מאוד, זו אחר זו. רובן שחורות, ושתיים בהירות (לבנות). אחרי כל רצף באות שתי שאלות, ובכל שאלה מופיעות ארבע מילים: לחצו על אחת הספרות 1 עד 4 או על המילה עצמה. הספרה 5 או הכפתור שמתחת למילים פירושם ״לא ידוע לי״. לכל שאלה יש עד 3 שניות, והבחירה הראשונה היא שקובעת.",
        "First you practise 8 times; afterwards you briefly see the two bright words and your choices. In a classroom session, the explanation and results appear after the instructor releases them.": "קודם מתרגלים 8 פעמים. אחרי כל צעד תרגול יוצגו לזמן קצר שתי המילים הבהירות ומה שבחרתם. במפגש בכיתה, ההסבר והתוצאות יופיעו אחרי אישור המרצה.",
        "8 practice trials, then 48 trials in 2 blocks": "8 צעדי תרגול, ואחריהם 48 צעדים ב־2 בלוקים"
    }),
    runner: section({
        // the example on the instructions page
        "Most words: black": "רוב המילים: שחורות",
        "The two words to remember: bright": "שתי המילים שצריך לזכור: בהירות",
        // the start screen (the content note: the specification's sentence) and the status line
        "Place your device on a steady surface. Keep the brightness and the display settings unchanged during the task.": "הניחו את המכשיר על משטח יציב. אל תשנו את הבהירות ואת הגדרות התצוגה במהלך המטלה.",
        "The task contains words about fear, conflicts and pain. You can skip it.": "במטלה יש מילים על פחד, על סכסוכים ועל כאב. אפשר לדלג עליה.",
        "Start 8 practice trials": "התחלת 8 צעדי תרגול",
        "Skip task": "דילוג על המטלה",
        "Get ready …": "התכוננו…",
        "Practice trial ": "צעד תרגול ",
        " of 8": " מתוך 8",
        "Trial ": "צעד ",
        " of 48": " מתוך 48",
        // the two questions (drafted prompts; "Weiß ich nicht" is the specification's)
        "Which was the first bright word?": "מה הייתה המילה הבהירה הראשונה?",
        "Which was the second bright word?": "מה הייתה המילה הבהירה השנייה?",
        "Don’t know": "לא ידוע לי",
        // the practice feedback and the timeout note (drafted)
        "First bright word": "המילה הבהירה הראשונה",
        "Second bright word": "המילה הבהירה השנייה",
        "Your choice: ": "הבחירה שלכם: ",
        "no answer": "ללא תשובה",
        "First bright word: ": "המילה הבהירה הראשונה: ",
        "Second bright word: ": "המילה הבהירה השנייה: ",
        ". Your choice: ": ". הבחירה שלכם: ",
        "No answer recorded": "לא נקלטה תשובה",
        // the screens
        "The practice is over. 48 trials follow, with a short break after 24, now without the solution.": "התרגול הסתיים. עכשיו יבואו 48 צעדים, עם הפסקה קצרה אחרי 24. מעכשיו הפתרון לא מוצג.",
        "Start 48 trials": "התחלת 48 הצעדים",
        "Short break. Continue when you are ready.": "הפסקה קצרה. המשיכו כשתהיו מוכנים.",
        "Continue": "המשך",
        // the display check below 50 frames per second
        "The fast word sequence could not be shown reliably just now. Close other active windows or try the task on another device.": "רצף המילים המהיר לא הוצג הפעם בצורה אמינה. סגרו חלונות פעילים אחרים או נסו את המטלה במכשיר אחר.",
        "Turn off power-saving mode.": "כבו את מצב החיסכון בסוללה.",
        "Try again": "ניסיון חוזר",
        "Skip today": "דילוג הפעם",
        // the irregular-display notice before block 2 (drafted, no refusal)
        "The fast word sequence ran irregularly just now. Close other windows, turn off power-saving mode and keep this page in front.": "רצף המילים המהיר הוצג הפעם בקצב לא סדיר. סגרו חלונות אחרים, כבו את מצב החיסכון בסוללה והשאירו את הדף הזה בחזית.",
        "Continue when you are ready.": "המשיכו כשתהיו מוכנים.",
        // the pause texts (the platform's, with the task's word sequence and the practice repetition)
        "The task paused because the window size, the zoom or the orientation changed during the word sequence. This trial is not counted. Keep the device still and continue when you are ready.": "המטלה נעצרה כי השתנו גודל החלון, הזום או כיוון המסך בזמן הצגת רצף המילים. הצעד הזה לא נספר. אל תזיזו את המכשיר, והמשיכו כשתהיו מוכנים.",
        "The task paused because the window size, the zoom or the orientation changed during the word sequence. This practice trial will be shown again. Keep the device still and continue when you are ready.": "המטלה נעצרה כי השתנו גודל החלון, הזום או כיוון המסך בזמן הצגת רצף המילים. צעד התרגול הזה יוצג שוב. אל תזיזו את המכשיר, והמשיכו כשתהיו מוכנים.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "המטלה נעצרה כי השתנו גודל החלון, הזום או כיוון המסך. אל תזיזו את המכשיר, והמשיכו כשתהיו מוכנים.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "המטלה נעצרה כי הדף היה ברקע. הצעד הזה לא נספר. המשיכו כשתהיו מוכנים.",
        "The task paused because the page was in the background. This practice trial will be shown again. Continue when you are ready.": "המטלה נעצרה כי הדף היה ברקע. צעד התרגול הזה יוצג שוב. המשיכו כשתהיו מוכנים.",
        "The task paused because the page was in the background. Continue when you are ready.": "המטלה נעצרה כי הדף היה ברקע. המשיכו כשתהיו מוכנים.",
        // the field not fully on screen before a stream (stageReveal; drafted)
        "The task paused because the grey field was not fully visible. Close anything that covers it and continue when you are ready.": "המטלה נעצרה כי חלק מהשדה האפור היה מוסתר. סגרו כל מה שמכסה אותו, והמשיכו כשתהיו מוכנים.",
        // a part starts at the normal page size only (drafted)
        "First zoom out to the normal page size, so that the whole grey field fits on the screen.": "קודם הקטינו את הזום לגודל הרגיל של הדף, כדי שכל השדה האפור ייכנס למסך.",
        "To continue, set the zoom back to how it was when this block began.": "כדי להמשיך, החזירו את הזום למצב שבו היה בתחילת הבלוק.",
        "Done. Thank you.": "סיימתם. תודה."
    }),
    summary: section({
        "Emotional attentional blink: second word target": "מצמוץ קשבי רגשי: מילת המטרה השנייה",
        "You skipped the task.": "דילגתם על המטלה.",
        "Your participation is counted.": "ההשתתפות שלכם נספרה.",
        "Second word recognised after a correctly recognised first word, negative minus neutral: at Lag 3": "זיהוי המילה השנייה אחרי שהמילה הראשונה זוהתה נכון, מילים שליליות פחות מילים ניטרליות. ב־Lag 3:",
        "points, at Lag 8": "נקודות אחוז, ב־Lag 8:",
        "points. The values describe this run only.": "נקודות אחוז. הערכים מתארים רק את הפעם הזאת.",
        "The display showed fewer than 50 frames per second, so the fast word sequence could not be shown reliably and the task ended early.": "המסך התרענן פחות מ־50 פעמים בשנייה. לכן אי אפשר היה להציג את רצף המילים המהיר בצורה אמינה, והמטלה הסתיימה לפני הזמן.",
        "No complete comparison yet. At least 8 trials with a correctly recognised first word are needed in each of the four conditions.": "עדיין אין השוואה מלאה. בכל אחד מארבעת התנאים דרושים לפחות 8 צעדים שבהם המילה הראשונה זוהתה נכון.",
        "The task was ended early.": "המטלה הסתיימה לפני הזמן.",
        "Lag 3: negative − neutral": "Lag 3: שלילי − ניטרלי",
        "Lag 8: negative − neutral": "Lag 8: שלילי − ניטרלי",
        "Difference of the two": "ההפרש בין השניים",
        "points": "נקודות אחוז",
        "second word given a correct first word": "המילה השנייה כשהראשונה נכונה",
        "Lag 3 minus Lag 8": "Lag 3 פחות Lag 8",
        "Technical failures": "תקלות טכניות",
        "of": "מתוך",
        "Your answers per condition: the second word correct among the trials with a correct first word (with the number of these trials), the first word correct, and the second word correct over all valid trials.": "התשובות שלכם בכל תנאי: המילה השנייה נכונה, מתוך הצעדים שבהם המילה הראשונה נכונה (עם מספר הצעדים האלה); המילה הראשונה נכונה; והמילה השנייה נכונה, מתוך כל הצעדים התקינים.",
        "Condition": "תנאי",
        "2nd | 1st correct": "מילה 2 | מילה 1 נכונה",
        "1st word": "מילה 1",
        "2nd word": "מילה 2",
        "Negative, Lag 3": "שלילי, Lag 3",
        "Negative, Lag 8": "שלילי, Lag 8",
        "Neutral, Lag 3": "ניטרלי, Lag 3",
        "Neutral, Lag 8": "ניטרלי, Lag 8",
        "“Don’t know”: first word": "״לא ידוע לי״: במילה הראשונה",
        ", second word": ", במילה השנייה",
        ". No answer within 3 s: first word": ". ללא תשובה בתוך 3 שנ׳: במילה הראשונה",
        "With four options, guessing alone gives about 25 % correct answers; this reference is not an estimate of your own guessing. A trial with a wrong first word is left out of the column “2nd | 1st correct” only; technically invalid trials are not counted.": "כשיש ארבע אפשרויות, ניחוש בלבד נותן בערך 25% תשובות נכונות. זה ערך להשוואה, לא אומדן של הניחושים שלכם. צעד שבו המילה הראשונה לא נכונה חסר רק בעמודה ״מילה 2 | מילה 1 נכונה״. צעדים שנפסלו מסיבות טכניות לא נספרים."
    })
} satisfies TaskRuntimeCopyEntry
