import type { AccessibilityContent } from "./types"

export const content: AccessibilityContent = {
    eyebrow: "Legal",
    title: "Accessibility Statement",
    subtitle: "Accessibility statement for Classperiment pursuant to BITV 2.0 and EN 301 549.",
    updatedLabel: "Last updated",
    updatedValue: "November 29, 2026",
    methodLabel: "Evaluation method",
    methodLines: [
        "Self-assessment with an automated scan"
    ],
    contactLabel: "Feedback contact",
    contactLines: [
        "marian.sauter@uni-ulm.de",
        "+49 (0)731 50 31155"
    ],
    sections: [
        {
            title: "1. Scope and conformance target",
            paragraphs: [
                "This statement applies to the web application Classperiment, a teaching tool for classroom experiments in cognitive psychology.",
                "The platform chrome — joining a session, consent, task instructions, results, rankings, and the instructor screens — targets conformance with WCAG 2.1 Level AA, as required by BITV 2.0 and EN 301 549."
            ]
        },
        {
            title: "2. Non-accessible content: the experiments themselves",
            paragraphs: [
                "The speeded visual reaction-time paradigms (for example Stroop, Flanker, and visual search) are measurement instruments, not informational content. The constructs they measure are inherently dependent on vision and reaction time: presenting their stimuli through a screen reader or removing the time pressure would destroy the very phenomenon each task is designed to demonstrate. These task runners are therefore exempt from the conformance target above.",
                "Within that constraint, the tasks are built accessibility-first where the science allows it: the great majority of the tasks can be operated fully by keyboard (no pointer required on desktop), and non-essential animation respects the reduced-motion preference of your operating system.",
                "The task Mark the Middle asks you to mark the middle of horizontal lines with one click or tap; the marking needs a mouse, a touchpad, a pen or a touchscreen, because the free position of the press is what is measured. The instructions, the Ready button, the screens and the results work with the keyboard, and the start screen, the screen before the 24 lines and every pause screen offer to skip the task.",
                "The task Discover a ranking shows two invented names on two cards and asks which of them ranks higher, within 4 seconds per pair; learning the order from the feedback under this time limit is the task itself. You answer with the keys F (left card) and J (right card) or by tapping or clicking a card; the feedback and the counters are announced to screen readers, and the higher name is marked by a border and a symbol as well as by colour. The instructions, the screens between the phases, the end dialog and the results work with the keyboard and screen readers, and “End task” can be reached with the Tab key on every screen up to the end of the test.",
                "The task Letters at a Glance shows a field of twelve letters for about 50 milliseconds and then an arrow that marks one row; seeing the brief field is the task itself, so the letters are not read out to screen readers. The instructions, the examples, the screens between the blocks and the results work with the keyboard and screen readers; the four letters of the row are entered by typing them (? stands for “Don’t know”, Backspace deletes, Enter confirms) or on an on-screen letter pad with keys of at least 44 × 44 pixels, within 8 seconds per row (the positions set by then count). “Skip task” is offered on the start screen, before the practice and the main part, in the breaks between the blocks and on every screen after an interruption (“Skip today” at the display check). Changing the window size or the zoom before the arrow has ended, or hiding the page before the answer has ended, makes that trial invalid; below 50 frames per second the task does not start a block.",
                "The tasks Remembering word pairs and Categories and examples ask you to type one word per question into a text field that stays focused for a whole block of questions, within 12 seconds (word pairs) or 7 to 8 seconds (categories); remembering under this time limit is the task itself. Enter or the Next button confirms, and in Remembering word pairs a Don't know button is offered; the cue names the field for screen readers, a quiet time bar is not read out, and a polite status line reports an answer that is not a single word. The instructions, the screens between the phases, the end dialog and the results work with the keyboard and screen readers; there is no mode with longer time windows.",
                "The task What Changes? shows pictures that flicker: each picture alternates with a second version of itself, with or without a brief grey field in between, about two and a half times per second for at most 30 seconds per picture, below the limit of three flashes per second; the instructions name this before the start and offer a skip, and a line for reduced-motion settings says the same. The search is the task itself: finding the change works equally with the keyboard (Space or Enter, then the arrow keys in the grid of boxes) and by touch; the pictures are not described to screen readers, because seeing the change is what is measured.",
                "The task Recognising Words shows two short word lists in the language of the task material one at a time and then asks for single words whether they were in the lists; reading the words in their fixed rhythm is the task itself, so they are not read out to screen readers during the lists. The instructions, the screens between the parts and the results work with the keyboard and screen readers, the answers with the keys F and J or two large buttons (6 seconds per word; instructors can choose a mode with 10 seconds). Hiding the page or switching to another window while the lists are shown ends the run; during a question it makes that question invalid.",
                "The task Judging symbols shows a photo or a grey square very briefly and then an abstract symbol, which you judge as rather pleasant or rather unpleasant; seeing them is the task itself, so the pictures are not described to screen readers. A note before the start names the pictures, and you can skip the task there. The instructions, the questions and the results work with the keyboard and screen readers, the answers with the keys F and J or two large answer fields (5 seconds per symbol). Changing the window size or the zoom, or switching to another window during a trial makes that trial invalid.",
                "The task Spot the Stripes asks you to tell the direction of briefly shown stripes; seeing them is the task itself, so a spoken description of the pattern would change what is measured. The instructions and the results work with the keyboard and screen readers, the answers with the keys F and J or two large buttons (1.8 seconds per answer), and every screen of the task lets you skip it. Changing the window size or the zoom while a pattern is shown makes that trial invalid.",
                "The task Colours in Memory asks you to remember colours and to choose one again on a colour wheel; telling colours apart is part of the task, and its first screen lets you skip it (nothing is asked about your colour vision). The wheel works with the mouse, by touch or with the keyboard (the arrow keys choose, Enter confirms), within 8 seconds per answer; no numbers or colour names are shown, and screen readers hear only whether a colour has been chosen. Changing the window size or the zoom during a trial makes that trial invalid; you can enlarge the page before you start.",
                "The card sorting task is not speeded: you take as long as you need for each card. It is still a measurement instrument, for two reasons. First, colour is one of the three properties the cards are sorted by, so it cannot be replaced by another cue; the four colours were chosen to stay distinguishable with common colour-vision deficiencies and also differ in lightness, and every figure has a dark outline. Second, the instructor sets a time limit per card (5 to 30 seconds, 15 by default). It pauses while the page is in the background. Running into it brings up the next card and is not counted as an error, but it restarts the count of correct sorts in a row. The cards can be sorted with the keys 1 to 4 or with Tab and Enter, and screen readers receive each card as a text description."
            ]
        },
        {
            title: "3. Known limitations",
            bullets: [
                "The Trail Making task requires continuous pointer interaction (tapping or dragging across a board) and cannot be operated by keyboard.",
                "Adaptive tasks do not display a progress bar, because their length depends on your responses; overall progress is not conveyed during these tasks.",
                "The Letter Search task ends with a short question, sometimes followed by a second one, each with a time limit of 30 seconds that cannot be extended; a question left unanswered is saved as no answer.",
                "The task Learning and rating words asks for an estimate within 5 seconds after each word. The scale of eleven values can be used with the keyboard (Tab or the arrow keys, then Enter or Space), but the time limit cannot be extended, and an estimate not given in time is saved as missing; so the task is not fully operable for everyone who needs more time. Changing the zoom during the task ends the run; you can enlarge the page before you start.",
                "The task Names and Impressions asks for a rating with seven buttons from −3 to +3 within a fixed time: 6 seconds for each name and each question, 4 seconds for each word. The buttons can be used with the keyboard (the arrow keys, then Enter), but the time limits cannot be extended, and a rating not given in time is saved as missing; so the task is not fully operable for everyone who needs more time.",
                "The task Cross Out the Circles asks you to mark circles in a search field with one click or tap each; the marking needs a mouse, a touchpad, a pen or a touchscreen, because the search path of the presses is what is measured. The instructions, the Start, Done and Skip buttons, the screens between the fields and the results work with the keyboard.",
                "The task Collect the Targets asks you to tap or click coloured shapes in a field; this needs a mouse, a touchpad, a pen or a touchscreen, because the order of the presses across the field is what is measured, and a field ends after 60 seconds at the latest. The targets differ from the other shapes by their colour, in one of the two parts by colour and shape together, so telling the colours apart is part of the task; the four colours were chosen to stay distinguishable with the common colour-vision deficiencies, and the screen before each part shows the targets as pictures with their names. The instructions, the Start, Next field and Skip buttons, the screens between the fields and the results work with the keyboard.",
                "The tasks Shapes announce events and Similar shapes, similar expectations ask for an expectancy rating within 3 seconds after each shape. The scale can be used with the keyboard (Tab or the arrow keys, then Enter or Space), but the window cannot be extended, and a rating not given in time is saved as missing; so the two tasks are not fully operable for everyone who needs more time.",
                "33 tasks require landscape orientation on a phone, because the two answer areas lie to the left and right of the stimulus. The page asks you to rotate the phone before the start; without rotating, the task cannot be done on a phone.",
                "20 tasks need a window wider than 320 CSS pixels, because their stimulus field has a fixed size. In a narrower window the task says so.",
                "In the instructions of the tasks Classic Stroop (2 Color), Simon Task and Task Switching, single colour words are set in the colour of the stimulus and do not reach the contrast ratio of 4.5:1. The word names the colour in each case.",
                "The videos on the start page and the pages for instructors (/teach and /tutorials) have captions and a text transcript, but no audio description; what is shown on screen is described by the narration only in part."
            ]
        },
        {
            title: "4. Feedback and contact",
            paragraphs: [
                "If you encounter a barrier while using Classperiment, or need any content in an accessible format, please contact:",
                "Dr. Marian Sauter, marian.sauter@uni-ulm.de, +49 (0)731 50 31155."
            ]
        },
        {
            title: "5. Preparation of this statement",
            paragraphs: [
                "This statement was prepared on July 12, 2026, based on a self-assessment of the application, and was last updated on November 29, 2026. On November 27, 2026, all pages were checked automatically: with the testing tool axe-core, with a keyboard walk-through, and for reflow, zoom and text spacing. For every task, the instructions and the first screens were checked in German and English with axe-core and for reflow. No test with screen readers has taken place. A formal audit by an external body is not planned at present."
            ]
        }
    ]
}
