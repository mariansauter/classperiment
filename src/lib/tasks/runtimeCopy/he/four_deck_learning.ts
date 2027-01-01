import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction and its
// addition, the pause line, the end sentence, the empty text, the type
// names, the table headers) in lower-case du; the rest drafted for
// review. The decks carry no words; numbers are formatted by the page.
export default {
    instructions: section({
        // the specification's neutral title
        "Four Decks": "ארבע חפיסות",
        // the specification's instruction, verbatim
        "You start with 2,000 points. Choose one of the four decks 100 times. Each draw brings points and can also cost points. Try to have as many points as possible at the end. On every draw you can freely decide which deck you choose.": "בהתחלה יש לכם 2,000 נקודות. בחרו 100 פעמים אחת מארבע החפיסות. כל משיכה מביאה נקודות, ולפעמים גם מורידה נקודות. נסו לסיים עם כמה שיותר נקודות. בכל משיכה אתם חופשיים לבחור איזו חפיסה שתרצו.",
        // the specification's addition, verbatim
        "The points are hypothetical. A low score has no consequences. The four decks stay available; their rules do not change during your participation.": "הנקודות היפותטיות. לניקוד נמוך אין השלכות. ארבע החפיסות זמינות לכל אורך המטלה, והכללים שלהן לא משתנים במהלכה.",
        "F, G, H and J choose decks 1 to 4 from left to right; you can also tap or click a deck. After each choice you first see the gain, then the whole result with your new score.": "המקשים F, G, H ו־J בוחרים את החפיסות 1 עד 4 משמאל לימין; אפשר גם ללחוץ על חפיסה. אחרי כל בחירה תראו קודם את הרווח, ואז את התוצאה המלאה עם הניקוד החדש.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "במפגש בכיתה, ההסבר והתוצאות יופיעו אחרי אישור המרצה.",
        "2 practice draws, then 100 decisions; about 8–12 minutes, longer at your own pace": "2 משיכות תרגול, ואחריהן 100 החלטות; בערך 8 עד 12 דקות, ובקצב אישי גם יותר"
    }),
    runner: section({
        // the progress ("Entscheidung 17 von 100") and the score; also the example screen
        "Decision ": "החלטה ",
        " of 100": " מתוך 100",
        "Score ": "ניקוד: ",
        // the start screen
        "First, two practice draws from a separate practice deck. They are not scored.": "קודם שתי משיכות תרגול מחפיסת תרגול נפרדת. הן לא נכללות בתוצאה.",
        "In the practice, F, G, H or J or a click on the practice deck draws a card.": "בתרגול מושכים קלף במקש F, G, H או J או בלחיצה על חפיסת התרגול.",
        "In the practice, tap the practice deck.": "בתרגול לחצו על חפיסת התרגול.",
        "Start two practice draws": "התחלת שתי משיכות תרגול",
        // after a reload
        "Your decisions so far are saved. The task continues where you left off.": "ההחלטות שלכם עד עכשיו נשמרו. המטלה ממשיכה מהמקום שבו הפסקתם.",
        // the practice
        "Practice draw ": "משיכת תרגול ",
        " of 2": " מתוך 2",
        "Practice score ": "ניקוד בתרגול: ",
        "Practice": "תרגול",
        "Practice deck": "חפיסת התרגול",
        // a deck's name for screen readers ("Stapel 2")
        "Deck ": "חפיסה ",
        // the keys under the practice deck
        "F G H J": "F G H J",
        // the feedback (the specification's steps)
        "Shown again after an interruption": "מוצג שוב אחרי הפסקה באמצע",
        "Gain ": "רווח: ",
        "Gain": "רווח",
        "Extra loss": "הפסד נוסף",
        "Change": "שינוי",
        "New practice score": "ניקוד חדש בתרגול",
        "New score": "ניקוד חדש",
        // the specification's line after 30 s without a choice
        "Do you need a break? You can continue here.": "צריכים הפסקה? אפשר להמשיך מכאן.",
        // the whole result for screen readers
        ", extra loss ": ", הפסד נוסף: ",
        ", change ": ", שינוי: ",
        ", new practice score ": ", ניקוד חדש בתרגול: ",
        ", new score ": ", ניקוד חדש: ",
        // the screen after the practice
        "Now the task begins with 2,000 points and four new decks.": "עכשיו המטלה מתחילה עם 2,000 נקודות וארבע חפיסות חדשות.",
        "The practice deck tells you nothing about the four new decks.": "אי אפשר ללמוד מחפיסת התרגול דבר על ארבע החפיסות החדשות.",
        "F, G, H and J choose decks 1 to 4 from left to right; you can also click a deck.": "המקשים F, G, H ו־J בוחרים את החפיסות 1 עד 4 משמאל לימין; אפשר גם ללחוץ על חפיסה.",
        "Tap a deck to choose it.": "כדי לבחור חפיסה, לחצו עליה.",
        "Start 100 decisions": "התחלת 100 ההחלטות",
        // the specification's sentence after an end
        "Your decisions so far have been recorded. The full learning comparison needs 100 decisions.": "ההחלטות שלכם עד עכשיו נשמרו. להשוואת הלמידה המלאה דרושות 100 החלטות.",
        "Done. Thank you.": "סיימתם. תודה.",
        // the specification's button and the drafted dialog
        "End task": "סיום המטלה",
        "End the task now? Your decisions so far are kept, but the full learning comparison needs 100 decisions.": "לסיים את המטלה עכשיו? ההחלטות שלכם עד עכשיו יישמרו, אבל להשוואת הלמידה המלאה דרושות 100 החלטות.",
        "Continue": "חזרה למטלה",
        "The question to end the task follows after this feedback.": "השאלה אם לסיים את המטלה תופיע אחרי המשוב הזה."
    }),
    summary: section({
        // the colon that code puts after a number or a name ("Block 1: 8 of 20", "Deck 2: C") is a text of
        // its own, so a language can write it with a space before it (French)
        ": ": ": ",
        // the task's name after the reveal (no IGT on the students' side)
        "Four decks: learning from gains and losses": "ארבע חפיסות: למידה מרווחים ומהפסדים",
        // the specification's sentence
        "Your decisions so far have been recorded. The full learning comparison needs 100 decisions.": "ההחלטות שלכם עד עכשיו נשמרו. להשוואת הלמידה המלאה דרושות 100 החלטות.",
        "This run follows an earlier start on this device in this session. It is counted apart and is not part of the class results.": "המטלה כבר הופעלה קודם במכשיר הזה באותו מפגש. הפעם היא נספרת בנפרד ולא נכללת בתוצאות הכיתה.",
        // the own decks with their types (the specification's type names)
        "Your four decks": "ארבע החפיסות שלכם",
        "Each deck had one of four point schedules. Positions and schedules stayed the same for all 100 decisions.": "כל חפיסה פעלה לפי אחד מארבעה כללי ניקוד. המיקומים והכללים נשארו זהים לאורך כל 100 ההחלטות.",
        "Deck ": "חפיסה ",
        "A: frequent losses, unfavourable": "A: חפיסה לא משתלמת, הפסדים תכופים",
        "B: rare large loss, unfavourable": "B: חפיסה לא משתלמת, הפסד גדול ונדיר",
        "C: frequent small losses, favourable": "C: חפיסה משתלמת, הפסדים קטנים ותכופים",
        "D: rare medium loss, favourable": "D: חפיסה משתלמת, הפסד בינוני ונדיר",
        "Gain per draw ": "רווח בכל משיכה: ",
        " · extra losses in ten draws ": " · הפסדים נוספים בעשר משיכות: ",
        " · net per ten draws ": " · נטו בעשר משיכות: ",
        "Your choices: ": "הבחירות שלכם: ",
        " of ": " מתוך ",
        // the own curve
        "Your choices from C and D per block": "הבחירות שלכם מ־C ומ־D בכל בלוק",
        "Your share of choices from C and D per block": "שיעור הבחירות שלכם מ־C ומ־D בכל בלוק",
        "Block ": "בלוק ",
        " from C or D": " היו מ־C או מ־D",
        " (incomplete block)": " (בלוק לא שלם)",
        "Show your incomplete curve": "הצגת העקומה החלקית שלכם",
        "Incomplete: only blocks with all 20 decisions have a share. This curve is in no class figure.": "עקומה חלקית: שיעור מחושב רק לבלוקים שהושלמו בהם כל 20 ההחלטות. העקומה הזו לא מופיעה באף תרשים של הכיתה.",
        // the tiles
        "Block 5 minus block 1": "בלוק 5 פחות בלוק 1",
        "percentage points": "נקודות אחוז",
        "share of choices from C and D": "שיעור הבחירות מ־C ומ־D",
        "Net choice score": "ציון הבחירות נטו",
        "choices from C and D minus A and B, from −100 to +100": "בחירות מ־C ומ־D פחות בחירות מ־A ומ־B (טווח: −100 עד +100)",
        "Final score": "הניקוד הסופי",
        "game points": "נקודות במשחק",
        "after ": "אחרי ",
        " decisions": " החלטות",
        " decision": " החלטה",
        "Extra losses": "הפסדים נוספים",
        "in ": "עם הפסד נוסף: ",
        " draws": " משיכות",
        " draw": " משיכה",
        "Switches": "מעברים בין חפיסות",
        "between consecutive decisions": "בין החלטה להחלטה שאחריה",
        "These values describe this one run. Single gains and the final total can turn out favourable or unfavourable by chance; they are not a diagnosis or a grade.": "הערכים האלה מתארים רק את הפעם הזו. רווחים בודדים והסכום הסופי עשויים לצאת טובים או פחות טובים באופן מקרי. הם לא אבחון ולא ציון.",
        // the projector's panel after the reveal (the specification's table headers)
        "Every student had the four deck types at their own positions 1 to 4 (24 balanced orders); their personal result shows their own. Within every ten draws from a deck the extra losses came in a random order.": "אצל כל הסטודנטים היו אותם ארבעה סוגי חפיסות, אבל במיקומים שונים מ־1 עד 4 (24 סדרים מאוזנים); בתוצאה האישית מופיעים המיקומים האישיים. בכל עשר משיכות מאותה חפיסה הופיעו ההפסדים הנוספים בסדר אקראי.",
        "Type": "סוג",
        "Gain on every draw": "רווח בכל משיכה",
        "Extra losses in ten own draws": "הפסדים נוספים בעשר משיכות מאותה חפיסה",
        "Net / ten draws": "נטו לעשר משיכות",
        "Mean net / draw over a full cycle": "ממוצע נטו למשיכה במחזור מלא",
        "Always A or always B: ": "תמיד A או תמיד B: ",
        " points after 100 draws; always C or always D: ": " נקודות אחרי 100 משיכות; תמיד C או תמיד D: ",
        " points (start: ": " נקודות (בהתחלה: "
    })
} satisfies TaskRuntimeCopyEntry
