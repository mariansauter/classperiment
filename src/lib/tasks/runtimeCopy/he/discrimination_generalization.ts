import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Similar shapes, similar expectations": "צורות דומות, ציפיות דומות",
        // the specification's introduction, verbatim
        "Watch what happens after the circles. For each circle, estimate how likely it is that a star appears afterwards. You learn the relations from the events on the screen. The events do not depend on your answer.": "שימו לב מה קורה אחרי העיגולים. בכל עיגול העריכו מה הסיכוי שאחריו יופיע כוכב. את הקשרים לומדים ממה שקורה על המסך. מה שקורה לא תלוי בתשובה שלכם.",
        "Tap or click one of the eleven percentages from 0 to 100 %, or move to it with the arrow keys and press Enter. Your first choice counts.": "לחצו על אחד מ־11 ערכי האחוזים, מ־0 עד 100%, או עברו אליו במקשי החצים ולחצו על המקש Enter. הבחירה הראשונה קובעת.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "במפגש בכיתה, ההסבר והתוצאות יופיעו אחרי אישור המרצה.",
        "2 practice runs, a learning phase with 32 circles, then a test with 28 comparisons": "2 צעדי תרגול, שלב למידה עם 32 עיגולים ואחריו שלב מבחן עם 28 השוואות"
    }),
    runner: section({
        // the specification's questions, scale ends and outcome texts
        "How likely is a star to appear now?": "מה הסיכוי שעכשיו יופיע כוכב?",
        "How likely would a star be with this circle?": "מה הסיכוי שאחרי העיגול הזה יופיע כוכב?",
        "0 % – certainly no star": "0%: בטוח שלא יופיע כוכב",
        "100 % – certainly a star": "100%: בטוח שיופיע כוכב",
        "Star appeared": "הופיע כוכב",
        "No star": "אין כוכב",
        "Your choice is saved.": "הבחירה שלכם נשמרה.",
        // the start screen
        "First, two practice runs with a square. They are not scored.": "קודם שני צעדי תרגול עם ריבוע. הם לא נכללים בתוצאה.",
        "Tap or click a percentage, or move to it with the arrow keys and press Enter.": "לחצו על אחד מערכי האחוזים, או עברו אליו במקשי החצים ולחצו על המקש Enter.",
        "The circle and the scale did not fully fit on the screen. Check the window size and the zoom, then start again.": "העיגול והסולם לא נכנסו במלואם למסך. בדקו את גודל החלון ואת הזום והתחילו שוב.",
        // the specification's buttons
        "Try the procedure": "התנסות קצרה",
        "Start the learning phase": "התחלת שלב הלמידה",
        "Start the test": "התחלת שלב המבחן",
        "Skip task": "דילוג על המטלה",
        "Continue": "המשך",
        // the progress lines (the specification's "Vergleich 1 von 28"; the others drafted)
        "Practice run ": "צעד תרגול ",
        " of 2": " מתוך 2",
        "Trial ": "צעד ",
        " of 32": " מתוך 32",
        "Comparison ": "השוואה ",
        " of 28": " מתוך 28",
        // the screens (drafted; the transition text is the specification's, verbatim)
        "The practice paused because the page was in the background or another window was in front. This practice run is shown again.": "התרגול נעצר כי הדף היה ברקע או שחלון אחר היה בחזית. צעד התרגול הזה יופיע שוב.",
        "The practice is over. Now the learning phase with circles follows.": "התרגול הסתיים. עכשיו שלב הלמידה, עם עיגולים.",
        "Watch what happens after each circle and estimate each time how likely a star is to appear. Keep the page in front until the end and do not change the window size or the zoom.": "שימו לב מה קורה אחרי כל עיגול והעריכו בכל פעם מה הסיכוי שיופיע כוכב. השאירו את הדף בחזית עד הסוף, ואל תשנו את גודל החלון ואת הזום.",
        "Now you will see known and new circle sizes. Estimate how likely a star would be for this size. You will not get any feedback about the event.": "עכשיו יופיעו גדלים מוכרים וגדלים חדשים של עיגולים. העריכו בכל גודל מה הסיכוי שאחריו יופיע כוכב. בשלב הזה לא תראו אם מופיע כוכב.",
        "Run interrupted": "המטלה הופסקה באמצע",
        "The page was in the background, another window was in front, or the window size or zoom changed. This run therefore ends here; its curve is not part of the class results.": "הדף היה ברקע, חלון אחר היה בחזית, או שהשתנו גודל החלון או הזום. לכן המטלה מסתיימת כאן, והעקומה שלכם לא נכללת בתוצאות הכיתה.",
        "Done. Thank you.": "סיימתם. תודה.",
        // the end dialog
        "The task will be skipped and this run stays incomplete. Skip the task?": "אם תדלגו, המטלה לא תושלם. לדלג על המטלה?",
        "The question follows after this trial.": "השאלה תופיע אחרי הצעד הזה."
    }),
    summary: section({
        "Discrimination and generalization: judging similar circles": "הבחנה והכללה: שיפוט של עיגולים דומים",
        "You skipped the task.": "דילגתם על המטלה.",
        "You ended the task early. This run has no complete test curve.": "סיימתם את המטלה לפני הזמן. אין עקומה מלאה של שלב המבחן.",
        "The run was interrupted: the page was in the background, another window was in front, or the window size or zoom changed. Its curve is not part of the class results; your values describe this run only.": "המטלה הופסקה באמצע: הדף היה ברקע, חלון אחר היה בחזית, או שהשתנו גודל החלון או הזום. העקומה שלכם לא נכללת בתוצאות הכיתה, והערכים שלכם מתארים רק את הפעם הזו.",
        "This run follows an earlier start on this device (a repeated learning experience). It is counted apart and is not part of the class results.": "המטלה כבר הופעלה קודם במכשיר הזה, ולכן זו למידה חוזרת. הפעם היא נספרת בנפרד ולא נכללת בתוצאות הכיתה.",
        // the contingencies and the names, after the test
        "In the learning phase only two sizes appeared. For you the small circle (40 px) was always followed by the star, 16 of 16 times; the large circle (130 px) never, 0 of 16 times.": "בשלב הלמידה הופיעו רק שני גדלים. אצלכם הכוכב הופיע תמיד אחרי העיגול הקטן (40 px), 16 מתוך 16 פעמים, ואף פעם לא אחרי העיגול הגדול (130 px), 0 מתוך 16 פעמים.",
        "In the learning phase only two sizes appeared. For you the large circle (130 px) was always followed by the star, 16 of 16 times; the small circle (40 px) never, 0 of 16 times.": "בשלב הלמידה הופיעו רק שני גדלים. אצלכם הכוכב הופיע תמיד אחרי העיגול הגדול (130 px), 16 מתוך 16 פעמים, ואף פעם לא אחרי העיגול הקטן (40 px), 0 מתוך 16 פעמים.",
        // a skipped or early-ended run: the planned design, not what it showed
        "In the full learning phase only two sizes appear. For your run the star was planned after the small circle (40 px) every time, 16 of 16 times, and after the large circle (130 px) never, 0 of 16 times.": "בשלב הלמידה המלא מופיעים רק שני גדלים. אצלכם תוכנן הכוכב להופיע תמיד אחרי העיגול הקטן (40 px), 16 מתוך 16 פעמים, ואף פעם לא אחרי העיגול הגדול (130 px), 0 מתוך 16 פעמים.",
        "In the full learning phase only two sizes appear. For your run the star was planned after the large circle (130 px) every time, 16 of 16 times, and after the small circle (40 px) never, 0 of 16 times.": "בשלב הלמידה המלא מופיעים רק שני גדלים. אצלכם תוכנן הכוכב להופיע תמיד אחרי העיגול הגדול (130 px), 16 מתוך 16 פעמים, ואף פעם לא אחרי העיגול הקטן (40 px), 0 מתוך 16 פעמים.",
        "The circle followed by the star is called CS+, the other one CS−. Telling the two apart is discrimination. In the test five new sizes in between were added; carrying an expectation over to similar sizes is generalization. The new sizes had no set probability of a star: there is no right or wrong answer for them.": "העיגול שאחריו מופיע הכוכב נקרא CS+, והעיגול האחר נקרא CS−. היכולת להבדיל בין השניים היא הבחנה. בשלב המבחן נוספו חמישה גדלים חדשים שביניהם; כשציפייה עוברת גם לגדלים דומים, זו הכללה. לגדלים החדשים לא נקבע סיכוי מסוים לכוכב, ולכן אין לגביהם תשובה נכונה או לא נכונה.",
        "Learning criterion (last 8 learning trials)": "קריטריון הלמידה (8 צעדי הלמידה האחרונים)",
        "Reached.": "הושג.",
        "Not reached.": "לא הושג.",
        // the specification's sentence
        "The learning status cannot be determined because ratings are missing.": "אי אפשר לקבוע אם הקריטריון הושג, כי חסרים אומדנים.",
        "No complete learning phase.": "שלב הלמידה לא הושלם.",
        "After the circle with the star: ": "אחרי העיגול עם הכוכב: ",
        " · after the other one: ": " · אחרי העיגול האחר: ",
        "The criterion: at least 3 ratings after each trained circle, after the circle with the star on average at least 70 %, after the other one at most 30 %.": "הקריטריון: לפחות 3 אומדנים אחרי כל אחד משני העיגולים מהלמידה; אחרי העיגול עם הכוכב ממוצע של לפחות 70%, אחרי העיגול האחר לכל היותר 30%.",
        "Your expectations in the test": "הציפיות שלכם בשלב המבחן",
        "Your expectation of a star per distance": "הציפייה שלכם לכוכב לפי מרחק",
        "Distance from your circle with the star (0) to the other trained circle (6); below it the circle's outer diameter in px. Open squares: the two trained sizes.": "המרחק מהעיגול שאחריו הופיע אצלכם הכוכב (0) עד העיגול האחר מהלמידה (6); מתחתיו הקוטר החיצוני של העיגול ב־px. ריבועים פתוחים: שני הגדלים מהלמידה.",
        // the specification's sentence
        "The curve needs at least three ratings per circle size.": "לעקומה דרושים לפחות שלושה אומדנים לכל גודל של עיגול.",
        "No complete test.": "שלב המבחן לא הושלם.",
        "Near minus far new sizes": "גדלים חדשים: קרובים − רחוקים",
        "points": "נקודות אחוז",
        "distances 1, 2 minus 4, 5": "מרחקים 1, 2 פחות 4, 5",
        "Near new sizes (1, 2)": "חדשים קרובים (1, 2)",
        "Far new sizes (4, 5)": "חדשים רחוקים (4, 5)",
        "No choice in time": "ללא בחירה בזמן",
        "learning phase ": "שלב הלמידה: ",
        " · test ": " · שלב המבחן: ",
        "These values describe this one run. They are not a diagnosis or a grade.": "הערכים האלה מתארים רק את הפעם הזו. הם לא אבחון ולא ציון."
    })
} satisfies TaskRuntimeCopyEntry
