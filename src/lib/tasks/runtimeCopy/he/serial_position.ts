import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Remembering Words": "זכירת מילים",
        "You will see words one at a time. Remember as many as you can. You then have ": "המילים יופיעו אחת אחרי השנייה. נסו לזכור כמה שיותר מהן. אחר כך יהיו לכם ",
        " seconds to enter the words you remember, in any order. Type one word and press Enter or tap Add. Your entries remain visible and can be removed and entered again until time runs out. Recall only words from the most recent list. Please do not take notes. First, practise the input with three words.": " שניות להקליד את המילים שאתם זוכרים, בכל סדר. הקלידו מילה אחת ולחצו על המקש Enter או על ״הוספה״. המילים שהקלדתם נשארות על המסך, ואפשר להסיר אותן ולהקליד אותן שוב עד שהזמן נגמר. הקלידו רק מילים מהרשימה האחרונה. אל תרשמו לעצמכם שום דבר. בהתחלה תתרגלו את ההקלדה עם שלוש מילים.",
        "One list of 15 words": "רשימה אחת של 15 מילים",
        "Two lists of 15 words": "שתי רשימות של 15 מילים",
        // v0.20.9: the filler task for every student
        "After the last word of each list, you first count backwards in threes for 30 seconds. Then you enter the words.": "אחרי המילה האחרונה בכל רשימה סופרים קודם לאחור בקפיצות של שלוש במשך 30 שניות. אחר כך מקלידים את המילים.",
        "Violin": "Violin",
        "Enter one word": "הקלידו מילה אחת",
        "Add": "הוספה"
    }),
    runner: section({
        "First, practise the input with three words.": "בהתחלה תתרגלו את ההקלדה עם שלוש מילים.",
        "Practise input": "תרגול ההקלדה",
        // v0.20.9: the filler task
        "After the words you count backwards in threes for a moment, one number per entry. Then you enter the words.": "אחרי המילים סופרים זמן קצר לאחור בקפיצות של שלוש, מספר אחד בכל פעם. אחר כך מקלידים את המילים.",
        "Count backwards in threes from this number.": "ספרו לאחור מהמספר הזה בקפיצות של שלוש.",
        "Type one number and press Enter or tap Add.": "הקלידו מספר אחד ולחצו על המקש Enter או על ״הוספה״.",
        "Your next number": "המספר הבא שלכם",
        "Number": "מספר",
        "After each list you count backwards in threes for 30 seconds, then you enter the words.": "אחרי כל רשימה סופרים לאחור בקפיצות של שלוש במשך 30 שניות, ואז מקלידים את המילים.",
        // the example word of the preview (in neither pool)
        "Violin": "Violin",
        "Practice": "תרגול",
        "List ": "רשימה ",
        " of ": " מתוך ",
        "Which words do you remember?": "אילו מילים אתם זוכרים?",
        "Which words do you remember from this list?": "אילו מילים אתם זוכרים מהרשימה הזאת?",
        "Enter one word": "הקלידו מילה אחת",
        "Add": "הוספה",
        "Your entries": "המילים שהקלדתם",
        "Remove entry": "הסרת המילה",
        "Added: ": "נוספה: ",
        "Time is up. Your entries have been recorded.": "הזמן נגמר. המילים שהקלדתם נשמרו.",
        "Please enter one word per entry.": "הקלידו מילה אחת בכל פעם.",
        "At most 40 characters per entry.": "לכל היותר 40 תווים בכל מילה.",
        "You have already added this entry.": "כבר הוספתם את המילה הזאת.",
        "Input limit reached: 40 entries.": "הגעתם למספר המרבי: 40 מילים.",
        "The practice is over. Now the words to remember follow.": "התרגול הסתיים. עכשיו יופיעו המילים שצריך לזכור.",
        "Start the list": "התחלת הרשימה",
        "Start the two lists": "התחלת שתי הרשימות",
        "The next list will begin shortly. Remember the new words.": "מייד מתחילה הרשימה הבאה. נסו לזכור את המילים החדשות."
    }),
    summary: section({
        "Words recalled": "מילים שזכרתם",
        "of 15": "מתוך 15",
        "of 30": "מתוך 30",
        "run incomplete": "המטלה לא הושלמה",
        "List 1": "רשימה 1",
        "List 2": "רשימה 2",
        "Position effects": "אפקטים של מיקום",
        "Other entries": "מילים אחרות",
        "From the other list: ": "מהרשימה האחרת: ",
        "On neither list: ": "לא הופיעו באף רשימה: ",
        "recalled": "נזכרה",
        "Primacy:": "ראשוניות:",
        "Recency:": "אחרוניות:",
        "pts": "נק׳",
        "Show the lists": "הצגת הרשימות",
        "Recalled words are marked; other entries are counted but not kept.": "המילים שזכרתם מסומנות. מילים אחרות נספרות, אבל לא נשמרות.",
        // v0.20.9: the filler task, in sessions with the setting
        "Before each recall you counted backwards in threes for 30 seconds.": "לפני כל היזכרות ספרתם לאחור בקפיצות של שלוש במשך 30 שניות.",
        "In this run you entered the words right after each list, without counting backwards.": "הפעם הקלדתם את המילים מייד אחרי כל רשימה, בלי לספור לאחור."
    })
} satisfies TaskRuntimeCopyEntry
