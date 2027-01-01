import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Delay Discounting": "היוון לאורך זמן",
        "Imagine you could choose between €500 now and €1,000 after a waiting time. Both payments are certain in this thought experiment, and there are no fees. The amounts will not actually be paid out.": "דמיינו שאתם יכולים לבחור בין 500 אירו עכשיו ובין 1,000 אירו אחרי זמן המתנה. בניסוי המחשבתי הזה שני התשלומים מובטחים, ואין עמלות. הסכומים לא ישולמו באמת.",
        "Choose the option you would prefer, five times in a row. The waiting time changes with your answers. There are no right or wrong answers.": "בחרו חמש פעמים ברצף את האפשרות שהייתם מעדיפים. זמן ההמתנה משתנה לפי התשובות שלכם. אין תשובות נכונות או לא נכונות.",
        "How to respond": "איך עונים",
        "Choose a card, then confirm": "בחרו כרטיס ואשרו",
        "Total decisions: 5": "סך כל ההחלטות: 5"
    }),
    runner: section({
        "Before you start: will the amounts actually be paid out?": "לפני שמתחילים: האם הסכומים ישולמו באמת?",
        "Yes": "כן",
        "No": "לא",
        "No. The amounts are hypothetical: nothing will be paid out. Decide as if the payments were real.": "לא. הסכומים היפותטיים, ושום דבר לא ישולם. החליטו כאילו התשלומים אמיתיים.",
        "What would you prefer?": "מה הייתם מעדיפים?",
        "€500 now": "€500 עכשיו",
        "€1,000 in": "€1,000 בעוד",
        "Confirm choice": "אישור הבחירה",
        "Your five decisions are complete.": "סיימתם את חמש ההחלטות.",
        "€500 now or €1,000 later?": "€500 עכשיו או €1,000 מאוחר יותר?",
        // the delay words are their own text nodes (DelayWords); on the
        // cards they follow "in", so the plurals take the dative
        "hour": "שעה", "hours": "שעות",
        "day": "יום", "days": "ימים",
        "week": "שבוע", "weeks": "שבועות",
        "month": "חודש", "months": "חודשים",
        "year": "שנה", "years": "שנים"
    }, {
        "Decision ": "החלטה ",
        " of 5": " מתוך 5"
    }),
    summary: section({
        "Equivalence delay": "זמן השקילות",
        "€1,000 later is worth about as much as €500 now": "€1,000 מאוחר יותר שווים בערך כמו €500 עכשיו",
        "Lower limit of the scale": "הקצה התחתון של הסולם",
        "Upper limit of the scale": "הקצה העליון של הסולם",
        "Later chosen": "בחירה בסכום המאוחר",
        "of 5": "מתוך 5",
        "decisions for €1,000 later": "החלטות לטובת €1,000 מאוחר יותר",
        "Discount Rate": "שיעור ההיוון",
        "/day": "ליום",
        "k per day, hyperbolic model V = A / (1 + kD)": "k ליום, לפי המודל ההיפרבולי V = A / (1 + kD)",
        "hour": "שעה", "hours": "שעות",
        "day": "יום", "days": "ימים",
        "week": "שבוע", "weeks": "שבועות",
        "month": "חודש", "months": "חודשים",
        "year": "שנה", "years": "שנים"
    })
} satisfies TaskRuntimeCopyEntry
