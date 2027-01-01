import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, subtitle, instruction,
// start note, buttons, pause, "Keine Antwort erfasst.", "Richtig",
// "Richtig wäre:") in its du-form; the room sentence comes from the
// page's shared notice (pages.task.space).
export default {
    instructions: section({
        "Spot the Stripes": "איתור פסים",
        "Decide which way the stripes were tilted.": "החליטו לאיזה כיוון נטו הפסים.",
        "Look at the dot in the middle. Then a striped pattern appears very briefly. Choose tilted left or tilted right. If you are unsure, choose a direction anyway. Answer as soon as the two answer buttons appear.": "הסתכלו על הנקודה שבמרכז. אחר כך תופיע לרגע קצר מאוד תבנית של פסים. בחרו אם הפסים נטו שמאלה או ימינה. גם אם אתם לא בטוחים, בחרו כיוון. ענו מייד כשמופיעים שני כפתורי התשובה.",
        "Use F for tilted left and J for tilted right, or tap or click the two buttons under the grey field.": "לחצו על F כשהפסים נוטים שמאלה, ועל J כשהם נוטים ימינה, או לחצו על אחד משני הכפתורים שמתחת לשדה האפור.",
        "First you practise 8 times with feedback. In a classroom session, the explanation and results appear after the instructor releases them.": "קודם תתרגלו 8 צעדים עם משוב. במפגש בכיתה, ההסבר והתוצאות יופיעו אחרי אישור המרצה.",
        "8 practice trials, then 60 trials in 2 blocks": "8 צעדי תרגול, ואחריהם 60 צעדים ב־2 בלוקים"
    }),
    runner: section({
        "Place your device on a steady surface. Keep the brightness and the display settings unchanged during the task.": "הניחו את המכשיר על משטח יציב. אל תשנו את הבהירות ואת הגדרות התצוגה במהלך המטלה.",
        "Start 8 practice trials": "התחלת 8 צעדי התרגול",
        "Skip task": "דילוג על המטלה",
        "Get ready …": "התכוננו…",
        "Practice trial ": "צעד תרגול ",
        " of 8": " מתוך 8",
        "Trial ": "צעד ",
        " of 60": " מתוך 60",
        // the answer buttons, the feedback and the example on the instructions page
        "Tilted left": "נוטים שמאלה",
        "Tilted right": "נוטים ימינה",
        "Correct": "נכון",
        "Correct answer:": "התשובה הנכונה:",
        "No answer recorded.": "לא נקלטה תשובה.",
        "The practice is over. Next come 60 trials without feedback, with a short break after 30.": "התרגול הסתיים. עכשיו 60 צעדים בלי משוב, עם הפסקה קצרה אחרי 30.",
        "Start 60 trials": "התחלת 60 הצעדים",
        "Short break. Continue when you are ready.": "הפסקה קצרה. המשיכו כשתהיו מוכנים.",
        "Continue": "המשך",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "המטלה נעצרה כי גודל החלון, הזום או כיוון המסך השתנו באמצע צעד. הצעד הזה לא נספר. אל תזיזו את המכשיר, והמשיכו כשתהיו מוכנים.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "המטלה נעצרה כי הדף היה ברקע. הצעד הזה לא נספר. המשיכו כשתהיו מוכנים.",
        // the pauses that void no trial (a fixation starts again, a recorded answer stays)
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "המטלה נעצרה כי השתנו גודל החלון, הזום או כיוון המסך. אל תזיזו את המכשיר, והמשיכו כשתהיו מוכנים.",
        "The task paused because the page was in the background. Continue when you are ready.": "המטלה נעצרה כי הדף היה ברקע. המשיכו כשתהיו מוכנים.",
        // the pause screen while the zoom or the pinch zoom differs from the block's start
        "To continue, set the zoom back to how it was when this block began.": "כדי להמשיך, החזירו את הזום למצב שבו היה בתחילת הבלוק.",
        "Done. Thank you.": "סיימתם. תודה."
    }),
    summary: section({
        "Gabor patches: contrast and detectability": "כתמי גאבור: ניגודיות וגילוי",
        "You skipped the task.": "דילגתם על המטלה.",
        "Your participation is counted.": "ההשתתפות שלכם נספרה.",
        "Your share of correct answers at each of the six contrast levels. With ten answers per level the values vary a lot; this is not an eyesight test.": "שיעור התשובות הנכונות שלכם בכל אחת משש רמות הניגודיות. עם עשר תשובות בכל רמה הערכים משתנים מאוד. זו לא בדיקת ראייה.",
        "For the class curve, at least 8 valid answers are needed at every contrast level.": "לעקומה של הכיתה נדרשות לפחות 8 תשובות תקינות בכל רמת ניגודיות.",
        "The task was ended early.": "המטלה הסתיימה לפני הזמן.",
        "Correct answers, mean of the six levels": "תשובות נכונות, ממוצע של שש הרמות",
        "chance level: 50 %": "רמת הניחוש: 50%",
        "Valid answers": "תשובות תקינות",
        "of 60": "מתוך 60",
        "No answer in time": "ללא תשובה בזמן",
        "Technical failures": "תקלות טכניות",
        "Your answers per nominal image contrast": "התשובות שלכם לפי הניגודיות הנומינלית של התמונה",
        "Contrast": "ניגודיות",
        "Correct": "נכון",
        "The percentages describe the image file (nominal image contrast), not what reached your eyes: screen, brightness, viewing distance and the display time change what is visible.": "האחוזים מתארים את קובץ התמונה (ניגודיות נומינלית), ולא את מה שהגיע לעיניים שלכם: המסך, הבהירות, המרחק מהמסך ומשך ההצגה משנים את מה שאפשר לראות."
    })
} satisfies TaskRuntimeCopyEntry
