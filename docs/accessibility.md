# Accessibility (BITV 2.0 / EN 301 549)

Status: self-assessment, July 12, 2026, with an automated scan on November 27, 2026
(`scripts/sweep/a11y_scan.py`): all pages with axe-core, a keyboard walk, reflow,
zoom and text spacing; every task's instructions and first screens in German and
English with axe-core and for reflow. Statement last updated November 29, 2026. No test with screen readers has taken place. A formal audit by an
external body is not planned at present.
The published user-facing statement lives at `/accessibility` (EN + DE,
`src/app/_screens/accessibility-page.tsx`) — keep this document and that page in sync.

## Test scope for an audit

### In scope: platform chrome — target WCAG 2.1 Level AA

Everything outside a running task is ordinary web content and must conform:

- Session join and consent flow (`/[locale]/consent`)
- Task instructions (`/[locale]/instructions`)
- Result and summary screens (`/[locale]/result`)
- Rankings (`/[locale]/rankings`)
- Instructor screens, including session management and the projector view
- Landing, legal, and privacy pages, header/footer navigation, locale switching

Task settings on the create page (v0.21.0): a quantity (milliseconds,
seconds, counts, percent) is a number field between a minus and a plus
button; a setting with named options (for example Field Format: tall or wide
field, Filler Task: none, every student or half of the class, and every
on/off setting) is a native drop-down select with a visible label. Tab
reaches it, the arrow keys change the choice, Space or Alt+Down open the
list, and phones show their own picker. The label is the select's
accessible name; the description is its tooltip and is read by screen
readers after the label, as on the number fields. An option the session
could not keep with the other settings is disabled (skipped by the arrow
keys, greyed out in the list), as the minus button is at a lower limit.

### Exempt: speeded task runners (measurement-instrument rationale)

The speeded visual reaction-time paradigms (Stroop, Flanker, visual search,
Simon, Posner cueing, and similar) are measurement instruments, not
informational content. The constructs they operationalize are inherently
vision- and reaction-time-dependent: rendering stimuli through assistive
technology or removing time pressure destroys the phenomenon the task is
built to demonstrate. These runners are exempt from the AA target; the audit
should verify the *surrounding* flow (instructions in, results out) instead.

Accommodations that do exist inside the exemption:

- Keyboard-first input architecture: 81 of 89 task runners are fully
  keyboard-operable on desktop (no pointer required). Not counted: Trail
  Making (pointer only), Mark the Middle, Cross Out the Circles and Collect
  the Targets (the marking or collecting needs a pointing device; every
  button works with the keyboard),
  Learning and rating words (keyboard-operable, but every judgement has a
  fixed 5 s limit), Names and Impressions (keyboard-operable, but every
  rating has a fixed limit of 6 s, 4 s for the words) and Shapes announce
  events and Similar shapes, similar expectations (keyboard-operable, but
  every expectancy rating has a fixed 3 s window).
- Non-essential animation respects `prefers-reduced-motion`
  (`src/app/globals.css`, result celebration).

### Card sorting: self-paced, but colour is the stimulus

Since v0.12.5 (task version 2.0) card sorting is not speeded: students take
as long as they need for each card, and the instructions say that speed does
not count. It stays a measurement instrument and is classified explicitly:

- Colour is one of the three sorting dimensions, so it cannot have a
  non-colour alternative (WCAG 1.4.1 does not apply to the stimulus itself).
  The four hues are Okabe–Ito based and also differ in lightness (L* about
  37, 54, 71, 89), so they stay distinguishable with protan and deutan
  colour-vision deficiencies and in greyscale; every figure has a dark
  outline, so the yellow figures also stand out from the white card
  (WCAG 1.4.11).
- Time limit (WCAG 2.2.1): the per-card limit is set by the instructor
  (5–30 s, default 15 s). It pauses while the page is in the background.
  Running into it moves on to the next card ("No response"); it is not
  counted as an error, but it restarts the count of correct sorts in a row,
  so a timeout can delay the next completed category.
- Keyboard and screen readers: keys 1–4, or Tab and Enter/Space on a key
  card. The key cards carry their description as an accessible name
  ("Key card 1: one red triangle"), and a status line announces each card
  to sort and the feedback word. There is no tooltip, because it would name
  the dimensions the instructions deliberately leave unnamed.

### Known limitations (declared in the statement)

- 33 of the 89 tasks require landscape orientation on a phone (the two answer
  areas lie beside the stimulus); the page asks for the rotation before the
  start (WCAG 1.3.4, essential for the measurement).
- 20 tasks need a window wider than 320 CSS pixels (a stimulus field of a fixed
  size) and say so in a narrower one (WCAG 1.4.10, the exception for content
  that needs a two-dimensional layout). Found by the layout sweep at 320x700.
- The instructions of Classic Stroop, Simon Task and Task Switching set single
  colour words in the colour of the stimulus, below 4.5:1 (WCAG 1.4.3); the
  word names the colour in each case. Kept by the owner's decision of
  2026-11-27: the colour shows the stimulus. (Task Switching's six small grey
  hints use the muted text colour since v0.30.2.)
- Trail Making requires continuous pointer interaction (tap/drag across a
  board) and is not keyboard-operable.
- Adaptive tasks have no progress bar — their length depends on responses, so
  overall progress is not conveyed mid-task.
- Letter Search (`location_probability`) ends with a final question that has a
  30 s limit per screen. The limit bounds the lecture slot; a question left
  unanswered is stored as no answer.
- Learning and rating words (`font_size_jol`, v0.16.1) asks for a judgement
  of learning within 5 s after each of 24 words (WCAG 2.2.1: the limit is the
  specification's and cannot be extended; a judgement not given in time is
  stored as missing, never as 0). The eleven buttons are keyboard-operable:
  the group takes the focus without preselecting a value and is named by the
  question and described by the two end texts (`aria-labelledby`,
  `aria-describedby`), Tab or an arrow key moves into it, arrows / Home / End
  move between the values (one tab stop), Enter or Space answers at once; a
  key held from the page before and an auto-repeat never answer, and the
  page before (the word) has no buttons. Below 620 px the values wrap into
  two rows of at least 44 px. In the recall the field takes the focus once,
  so Tab reaches Add and the chips' Remove buttons (a 44 × 44 px hit area
  around the small icon). The quiet time bar
  is decorative (`aria-hidden`). Zooming or resizing during the test ends the
  run as interrupted; zoom before the start is allowed and recorded
  (`dprStart`, `zoomStart`). The task is therefore listed as not fully
  keyboard-operable.
- Colours in Memory (`color_report`, v0.16.2) is a visual colour-memory task:
  telling colours apart is the measured ability, so its first screen offers
  to skip the task (colour vision is never asked or diagnosed). The colour
  wheel is one focusable `role="slider"` (named "Colour wheel", described by
  a hint): the arrow keys move the selection by 2° (10° with Shift), the
  first press starting at the segment nearest the top and moving one step
  from it; Enter or the space bar confirms, and while a trial is on screen
  the arrow keys, Space, Page Up/Down, Home and End never scroll the page;
  the separate "Confirm colour" button (44 px high) is disabled until a
  colour is chosen. "Skip task" on the first screen stays available when
  the window is too small for the stimulus area. Its
  `aria-valuetext` is neutral ("Colour chosen" / "No colour chosen yet"):
  no numbers and no colour names are shown or announced during the task,
  because they would change the memory strategy. Each answer has an 8 s
  limit (the specification's, not extendable); a selection not confirmed in
  time is an omission. Mouse, touch (a tap up to 12 px outside the ring
  counts; a started drag works anywhere) and keyboard give the same answer
  for the same segment. The field uses fixed CSS pixels and
  `forced-color-adjust: none`, so forced-colours and high-contrast modes do
  not repaint the stimuli; a change of the window size or the zoom during a
  trial voids that trial. Feedback in the practice is announced in a live
  region. Counted as keyboard-operable.
- Sorting words (`iat_flowers_insects`, v0.16.3, the flower-insect IAT) is
  sorted with F and J (or the two side buttons on a phone in landscape,
  which show the categories of the current section). There is no deadline:
  a word stays until the correct side is chosen, and after 10 s a neutral
  line asks to sort it. The screens between the sections take Enter or
  Space on their focused button; "End run" asks for a confirmation, on
  every screen and as a quiet button under the word area during a section
  (reachable with Tab; opening it there voids the word on screen like a
  pause), and a cancelled confirmation returns the focus to "End run". A
  phone turned upright mid-run keeps the run under the rotate overlay
  (hidden and inert there). A wrong side shows a cross under
  the word and is announced as "Wrong side" in a live region; the words
  themselves are not read out (they are the measured stimulus). Held keys,
  a key that begins while the other response key is down and a second
  finger on the rails never answer. Counted as keyboard-operable.
- Judging statements (`truth_effect`, v0.16.4, the illusory truth effect)
  shows each German statement (with `lang="de"`, also on English pages) in
  one fixed box. The interest rating (four labelled buttons, digit keys
  1–4) runs for a fixed 6 s per statement whatever the answer; it can be
  changed and is never required. The truth rating (six labelled buttons,
  digit keys 1–6, two rows of three on phones) has a 12 s limit per
  statement (WCAG 2.2.1: the specification's, not extendable; a rating not
  given in time is stored as missing and "No answer recorded" is shown for
  1 s); answers count from 1 s after the onset. Both scales take the focus
  without preselecting a value, are named by their question and described
  by the statement (`aria-describedby`, so a screen reader reads the
  statement when the scale takes the focus), and work with
  Tab or arrows + Enter/Space as well as the digit keys (a held key never
  answers). The digit filler takes F and J or two large buttons (3 s per
  digit, no answer required). "End task" asks for a confirmation and is
  reachable with Tab from the first statement on. The quiet time bar is
  decorative (`aria-hidden`). Counted as keyboard-operable.
- Letters at a Glance (`sperling_partial_report`, v0.16.8, Sperling partial
  report: cue delay) shows a 3 × 4 field of letters for about 50 ms (a whole
  number of frames) and then an arrow beside one row; seeing the brief field
  and knowing the letters is the task itself (the specification says so), so
  the field and the arrow are not announced (their layers are `aria-hidden`,
  black on a fixed #EEEEEE in both themes, `forced-color-adjust: none`). The
  instructions, the three untimed examples (the field stays visible), the
  screens between the blocks and the results (tiles and a table per row)
  work with the keyboard and screen readers. The answer: the four positions
  are a radio group (arrow keys move between them, the current one framed),
  the 18 letters typed in either case or pressed on a 6 × 3 pad of 44 × 44
  CSS px keys with a visible focus ring, "?" or the "Don't know" button,
  Backspace, Enter or "Confirm row" (active only with four filled
  positions), within 8 s per row; at the limit the positions set so far
  count and empty ones stay empty. Each change of a position, the queried
  row and the practice score are announced in a live region. A held key
  never enters twice. "Skip task" is offered on the start screen, before the
  practice and the main part, in the breaks and on every pause screen;
  "Skip today" at the display check (below 50 frames per second a block
  does not start); the examples and the trials themselves have no skip
  button. A change of the window size, the zoom or the orientation from the
  fixation to the end of the arrow, or a hidden page from the fixation to
  the end of the answer, voids that trial. Counted as keyboard-operable.
- Discover a ranking (`transitive_inference`, v0.16.9, transitive inference:
  learning a hidden order) shows two invented names on two cards (plain
  text, 36 CSS px, 120 × 92 CSS px each) and asks which ranks higher, within
  4 s per pair (the specification's response window, not extendable; a pair
  without an answer is stored as missing); learning the order from the
  feedback under time pressure is the task itself. The answers are F (left)
  and J (right) or a tap or click on a card; the key hints stand under the
  cards where a keyboard is likely; answers count from 200 ms after the
  onset and only for keys pressed after it. The feedback ("[name] ranks
  higher.") and the counters are a live region (`role="status"`); the higher
  card is marked by a thick border and a ▲ as well as by colour. The
  instructions, the screens between the phases, the end dialog (an
  `alertdialog`) and the results work with the keyboard and screen readers;
  the screen buttons take the focus (Enter), and "End task" is reachable
  with Tab on every screen up to the end of the test. A hidden page or
  another window in front during the learning or the test phase takes the
  run out of the class results (the student continues). Counted as
  keyboard-operable.
- Recognising Words (`drm_false_recognition`, v0.16.7, DRM: semantic lists
  and false recognition) shows two lists of 12 German words at a fixed pace
  (1.2 s per word) and then 28 single words to judge as seen or not seen;
  reading the words in their rhythm is what is measured, so the words are
  not announced to screen readers while the lists run (the stimulus box is
  plain text in fixed 32 CSS px, no live region). The instructions, the
  screens between the parts and the results (bars with "k of n" as text,
  the resolution as a table) work with the keyboard and screen readers;
  the answers are F and J or two buttons of 134 × 56 CSS px under
  the word, within 6 s per word, or 10 s in the accessible mode the
  instructor can choose (its own task version, never pooled). A missed
  answer is stored as "no answer in time", never filled in. A hidden page
  or a window that loses the focus during the lists ends the run (counted,
  not evaluated); during a question it voids that question and a neutral
  page with Continue follows. A held key must be released before it
  answers. Counted as keyboard-operable.
- Judging symbols (`affect_misattribution`, v0.16.6, the Affect
  Misattribution Procedure) shows a photo or a grey square for 75 ms and an
  abstract symbol for 100 ms; judging the symbol right after the brief
  picture is what is measured, so neither the photos nor the symbols are
  described to screen readers (the frame's layers are `aria-hidden`, the
  photos have empty alt texts). A content note names the pictures before
  the start, and "Skip today" stands next to it. The instructions, the
  screens between the sections, the closing question and the results work
  with the keyboard and screen readers; the answers are F and J or two
  answer fields of 134 × 56 CSS px under the frame, within 5 s per symbol
  (a missed answer is stored as "no answer in time", never filled in). The
  practice sentence after each answer is announced in a live region. The
  frame uses fixed CSS pixels and `forced-color-adjust: none`; a change of
  the window size, the zoom or the orientation, a hidden tab or a window
  that loses the focus during a trial voids that trial, and a held key must
  be released before it answers. Counted as keyboard-operable.
- Spot the Stripes (`gabor_contrast`, v0.16.5, Gabor patches: contrast and
  detectability) is a visual task by nature: telling the direction of the
  briefly shown stripes is what is measured, so a spoken description of the
  pattern would change the task, and the pattern itself is not announced
  (the canvas is `aria-hidden`). The instructions, the screens between the
  blocks and the results work with the keyboard and screen readers; the
  answers are F and J or two large buttons (at least 44 px high, the
  direction drawn as a line and named in words: "Tilted left", "Tilted
  right"), within 1.8 s per trial (the specification's limit; a missed
  answer is stored as "no answer in time", never as an error). The
  practice feedback and the timeout note are announced in a live region.
  "Skip task" is offered on the start screen, before the main part, in the
  break and on every pause screen. The field uses fixed CSS pixels and
  `forced-color-adjust: none`; a change of the window size, the zoom or the
  orientation during a pattern voids that trial, and a held key must be
  released before it answers. Counted as keyboard-operable.

## Per-task input modalities

Generated from `src/lib/tasks/taskMetadata.ts` (`mobileInputMode`,
`landscapeRequired`, `responseButtons`). `shared_pad` = landscape side-rail
touch pads mirroring the keyboard keys; `task_ui` = task-specific on-screen
controls. Regenerate this table when task metadata changes.

| Task | Display name | Mobile input | Landscape required | Keyboard keys |
| --- | --- | --- | --- | --- |
| `stroop_short` | Classic Stroop (2 Color) | shared_pad | yes | R B |
| `flanker` | Eriksen Flanker Task | shared_pad | yes | F J |
| `visual_search_2afc` | Visual Search (Feature vs Conjunction) | shared_pad | yes | F J |
| `simon` | Simon Task | shared_pad | yes | F J |
| `posner_cueing` | Spatial Attention (Posner Cueing) | shared_pad | yes | F J |
| `popout_search` | Visual Search (Present/Absent) | shared_pad | yes | F J |
| `location_probability` | Letter Search | shared_pad | yes | F J |
| `change_detection` | Change Detection (Working Memory) | shared_pad | yes | F J |
| `signal_detection` | Signal Detection | shared_pad | yes | F J |
| `attentional_blink` | Attentional Blink | task_ui | yes | 2-9 |
| `motion_decision` | Random Dot Motion (RDK) | shared_pad | yes | F J |
| `navon_global_local` | Global vs Local (Navon) | shared_pad | yes | F J |
| `spatial_working_memory` | Spatial Working Memory (Corsi) | task_ui | no | arrows + Enter/Space (recall grid) |
| `mental_rotation_letters` | Mental Rotation (Letters) | shared_pad | yes | F J |
| `inhibition_of_return` | Inhibition of Return (IOR) | shared_pad | yes | F J |
| `task_switching` | Task Switching | shared_pad | yes | F J |
| `n_back` | N-Back Task | shared_pad | yes | F J |
| `mueller_lyer` | Mueller-Lyer Illusion | shared_pad | yes | F J |
| `stop_signal` | Stop Signal Task | shared_pad | yes | F J |
| `attentional_network` | Attentional Network Task | shared_pad | yes | F J |
| `digit_span` | Digit Memory Span | task_ui | no | 0-9, Backspace, Enter; buttons for practice, "I do not remember" and the block start |
| `serial_reaction_time` | Serial Reaction Time Task | task_ui | yes | F G H J |
| `mental_rotation_objects` | Mental Rotation (3D Objects) | shared_pad | yes | F J |
| `negative_priming` | Negative Priming | shared_pad | yes | F J |
| `left_right` | Left-Right Task | shared_pad | yes | F J |
| `donders_response_types` | Donders Response Types | shared_pad | yes | F J |
| `stimulus_quality` | Stimulus Quality Task | shared_pad | yes | F J |
| `posner_letter_match` | Posner Letter Match | shared_pad | yes | F J |
| `hearts_and_flowers` | Hearts and Flowers | shared_pad | yes | F J |
| `psychomotor_vigilance` | Psychomotor Vigilance Task | shared_pad | yes | J |
| `redundant_target` | Dot Reaction Task | shared_pad | yes | J (also space bar, Enter) |
| `delay_discounting` | Delay Discounting | task_ui | no | Tab + Space/Enter (two option cards, confirm button) |
| `contingency_learning` | Quick Colour Naming | task_ui | no | F G H J (colour keys); Tab + Enter for the questions |
| `serial_position` | Remembering Words | task_ui | no | text field + Enter (one word per entry), Tab to the chips' remove buttons; with the optional filler task a labelled number field + Enter (one number per entry, the focus stays in the field) |
| `semantic_priming` | Word or Nonword? | shared_pad | yes | F J |
| `framing` | A decision about two programmes | task_ui | no | Tab + Space/Enter, arrow keys between the two programmes, confirm and skip buttons |
| `anchoring` | Four estimation questions | task_ui | no | Tab + Space/Enter, arrow keys between the three answers, a text field for the estimate (Enter confirms), skip buttons |
| `representativeness` | Four short judgement questions | task_ui | no | Tab + Space/Enter, arrow keys between the three statements, a text field for the percentage (Enter confirms), skip buttons |
| `affective_priming` | Classifying words | shared_pad | yes | F J (the side buttons follow the key mapping); Enter on the screen buttons |
| `font_size_jol` | Learning and rating words | task_ui | no | Tab or arrows + Enter/Space on the 0-100 % scale (5 s per judgement); text field + Enter for the recall, Tab to the chips' remove buttons |
| `color_report` | Colours in Memory | task_ui | no | click, tap or drag on the colour wheel; arrows (Shift: larger steps) + Enter or Space on the focused wheel (8 s per answer); Tab to Confirm colour; Start, Skip task and Continue buttons |
| `iat_flowers_insects` | Sorting words | shared_pad | yes | F J (no deadline; the side buttons show the current categories); Enter or Space on the section screens' buttons |
| `truth_effect` | Judging statements | task_ui | no | digit keys 1–4 (interest, 6 s fixed) and 1–6 (truth, 12 s), or Tab/arrows + Enter/Space on the labelled buttons; F J for the digit filler; Enter on the screen buttons |
| `gabor_contrast` | Spot the Stripes | task_ui | no | F J (1.8 s per answer), or tap/click the two answer buttons; Enter or Space on the screen buttons (Start, Continue, Skip task) |
| `affect_misattribution` | Judging symbols | task_ui | no | F J (from the mask's onset, 5 s per symbol), or tap/click the two answer fields; Enter or Space on the screen buttons (Start practice, Skip today, Continue); Tab + Enter on the closing question |
| `drm_false_recognition` | Recognising Words | task_ui | no | F J (6 s per word, 10 s in the accessible mode), or tap/click the two buttons; Enter or Space on the screen buttons (Start practice, Start main task, Continue) |
| `sperling_partial_report` | Letters at a Glance | task_ui | no | the 18 letters (either case), ? for Don't know, Backspace, Enter (8 s per row, 12 or 16 s with the Answer Time setting); or tap/click the letter pad and the positions; arrow keys between the positions; Enter or Space on the screen buttons |
| `transitive_inference` | Discover a ranking | task_ui | no | F J (4 s per pair), or tap/click the two name cards; Enter or Space on the screen buttons (Start practice, Start learning, Start test, Continue); Tab to End task |
| `rapid_visual_processing` | Rapid Visual Processing | shared_pad | yes | F J |
| `symbol_digit_substitution` | Symbol Digit Substitution | task_ui | no | 1-4 |
| `trail_making` | Trail Making | task_ui | no | — (pointer-only board) |
| `card_sorting` | Card Sorting Task | task_ui | no | 1-4 (or Tab + Enter on a key card) |
| `false_consensus` | Choosing and estimating | task_ui | no | Tab to the A/B choice cards, arrow keys (or Enter/Space) choose; Tab + Enter on Continue to the estimate; a text field for the whole-number percentage (Enter saves once the value is valid); Skip question on both pages |
| `allais_choices` | Two choices | task_ui | no | Tab to the answer cards, arrow keys move and choose (the two offers, Both equally attractive, Skip this decision), Enter or Space; Tab to Save decision; the comprehension question the same way; no time limit |
| `repeated_pair_choices` | Repeated pair choices | task_ui | no | Tab to the answers, then arrows (Home/End) move and choose among the two offers, Both equally attractive and Skip this decision, Enter/Space choose; Tab to Save decision + Enter (no time limit); the comprehension question the same way; Enter on Continue |
| `mere_exposure` | Looking at shapes | task_ui | no | no input during the viewing phase (about 61 s, scroll keys disabled); then digit keys 1–7 or Tab/arrows + Enter/Space on the seven values (no time limit; values, Save and Skip armed 500 ms after each page), Tab to Save rating or Skip this shape + Enter; Enter on the screen buttons (Start looking at the shapes, Continue, Start rating) |
| `ease_of_retrieval` | Remembering and judging | task_ui | no | typing in the numbered fields (Enter to the next field; no time limit per field, 120 s for the whole recall from its start); Tab + Enter on Start the recall phase, Continue to judging and I can't think of anything else right now; digit keys 1–7 or Tab/arrows + Enter/Space on the two rating scales, then Save answer or Skip question |
| `visual_masking` | Recognising Brief Shapes | task_ui | no | digits 1–4 of the top row or the numeric keypad (2 s per answer; a held key never answers), or tap/click the four answer fields (156 × 56 CSS px); Enter or Space on the screen buttons (Start, Continue, Try again, Skip today, Skip task); the T and the mask are not announced (seeing them is the task), the feedback is a live region |
| `line_bisection` | Mark the Middle | task_ui | no | Enter or Space on the screen buttons and on Ready; the marking itself needs a pointer (click, tap or pen; 10 s per line to the first press); by default (Marking: Movable marker) the marker can be dragged or moved by a new press and is confirmed with Confirm (at least 44 px high; Tab reaches it, Enter or Space confirm; 20 s after the first press, then the marker counts), Skip task on the start screen, before the 24 lines and on every pause screen |
| `weather_prediction` | Predicting the weather from cues | task_ui | no | F J (2.5 s per prediction), or tap/click the two answer areas Sun and Rain; Enter or Space on the screen buttons (Start 4 practice trials, Start 112 predictions, Continue); Tab to End task (Enter or Space, also during a prediction); the probability tables name their symbols and cues for screen readers |
| `evaluative_conditioning` | Names and Impressions | task_ui | no | Tab or arrows (Home / End) + Enter or Space on the seven rating buttons (6 s per name, 4 s per word) and the four answer buttons (6 s per question), or tap/click; Enter or Space on the screen buttons (Start rating, Start pairings, Continue, Skip task) |
| `schema_scene_memory` | A Room and Its Objects | task_ui | no | F J (the digits 3 s each, the objects 6 s each), or tap/click the two buttons; Enter or Space on the screen buttons (I can clearly make out both, Not clearly, Show the room, Start, Continue). The 30-s picture is a purely visual stimulus with a neutral accessible name that lists no objects; counted as keyboard-operable |
| `endowment_hypothetical` | An object and its price | task_ui | no | Tab + Enter/Space on Continue; arrow keys (Home, End) in the radio groups of the role question, the additional answers and the last question; the amount typed in the field and Enter to confirm; no time limit |
| `cancellation_task` | Cross Out the Circles | task_ui | wide field only | Enter or Space on the screen buttons (Start practice, Start, Continue, Skip task) and on Done (Tab from the field); the search itself needs a pointer (click, tap or pen on the circles; up to 30 s for the practice, 60 s per field); the wide field (Field Format: Wide field) needs landscape on a touch device: the platform's rotate cover asks for it before the start and covers the task when the device is turned to portrait (a field on screen then ends as interrupted); with Stimulus Set: Targets closed the targets differ from the others only by a closed outline (no colour cue); the result view's playback buttons and the step list work by keyboard |
| `emotional_stroop` | Words in Colour | task_ui | no | F G H J (the four colour fields Blue, Green, Orange, Violet; 1.8 s per word), or tap/click the fields; Enter or Space on the screen buttons (Yes, start practice, Skip today, Repeat practice, Start main part, Continue); Tab to End task (Enter or Space, also during a word: its question follows after the trial); the colours always carry their written names, and the stimulus panel keeps its colours under forced colours |
| `emotional_attentional_blink` | Two Highlighted Words | task_ui | no | digits 1–4 of the top row or the numeric keypad for the four options and 5 for “Don’t know” (3 s per question; a held key never answers, presses during the word stream are ignored), or tap/click the options (148 × 56 CSS px, “Don’t know” 304 × 44); Enter or Space on the screen buttons (Start, Continue, Try again, Skip today, Skip task); the word stream is not announced (seeing it is the task), the practice feedback and the timeout note are a live region |
| `valence_contingency` | Assigning words quickly | task_ui | no | F J (1.8 s per word), or tap/click the two answer areas Pleasant and Unpleasant; Enter or Space on the screen buttons (Start 12 practice trials, Start main task, Continue, Resume); digit keys 1–3 or Tab/arrows + Enter/Space on the three answers of each question (6 s each); Tab to Skip task (Enter or Space, also during a trial: its question follows after that trial) |
| `classical_expectancy` | Shapes announce events | task_ui | no | The scale of eleven values 0–100 % takes the focus when it appears, and its name begins with the shape on screen (for example "circle: How likely is a star to appear now?"): arrow keys, Home and End move between the values, Enter or Space chooses (a fresh press; a held key never answers); a click or a tap chooses; the first choice counts and stays marked; each estimate has a fixed 3-s window (the initial estimates up to 6 s); Enter or Space on the screen buttons (Start practice, Give initial expectations, Start 48 trials, Continue); Tab to End task (its question follows after the current trial). Not counted as fully keyboard-operable: the fixed 3-s windows over eleven buttons |
| `operant_fixed_schedules` | Points for Actions | task_ui | no | Space in keyboard mode (a fresh press; a held key and its auto-repeats do not count), or the on-screen button Press in mouse/touch mode (160 × 96 CSS px; a click from assistive technology counts, Enter and Space do not press it); no response is required within the fixed 75-s rounds; Enter or Space on the screen buttons (Choose input, Practise for 20 seconds, Change input, Start the main rounds, Next round, End task); Tab to End early (its confirmation opens inline while the round runs on); the result's toggle First / second experience is a radio group (arrow keys) |
| `approach_avoidance_zoom` | Moving words | task_ui | no | O M or E C (from the word's onset, without a time limit; a held key or a press during the cross never answers), or tap/click the two movement fields, one above the other (at least 240 × 44 CSS px); Enter or Space on the screen buttons (Start practice, Repeat practice, Start section, Continue, New rule read – start practice); the zoom is the answer itself and plays regardless of `prefers-reduced-motion`; the practice feedback is a live region, the words are not announced (seeing them is the task) |
| `emotional_word_memory` | Remembering a word list | task_ui | no | F J for the ten digits (even / odd, 3 s each; the first answer counts), or tap/click the two buttons; the text field + Enter (or Add) for the recall, Tab to the chips' remove buttons and to Finish recall (its confirmation: Keep typing / Finish); Enter or Space on the screen buttons (Start practice, Skip task, Start the word list, Continue) and on End task. The 36 words are a purely visual stimulus (seeing them is the task); counted as keyboard-operable |
| `emotional_dot_probe` | Two Words and a Dot | task_ui | no | F J (1.5 s per dot; a held key or a press during the words never answers), or tap/click the two answer areas left and right (140 × 64 CSS px); Enter or Space on the screen buttons (Start practice, Skip task, Start 96 trials, Continue); Tab to End the task here at the break and on pause screens (a dialog with Continue the task / End the task); the words and the dot are not announced (seeing them is the task), the practice feedback is a live region |
| `emotional_face_search` | Is the Face There? | task_ui | no | F J (3 s per field; a held key never answers), or tap/click the two answer fields (150 × 56 CSS px, beside the field 112 × 96); Enter or Space on the screen buttons (Start the practice, Continue the practice, Start block k of 4, Continue, Skip task); the closing ratings by digit keys 1–5 or Tab/arrows + Enter/Space, then Save or Skip; the faces are not announced (seeing them is the task), the practice solution is a live region |
| `four_deck_learning` | Four Decks | task_ui | no | F G H J (decks 1–4 from left to right, no time limit), or Tab to a deck + Enter/Space, or tap/click a deck; Enter or Space on the screen buttons (Start two practice draws, Start 100 decisions); Tab to End task (Enter or Space; during a feedback its dialog follows after it); every draw's whole result is announced to screen readers |
| `discrimination_generalization` | Similar shapes, similar expectations | task_ui | no | Enter or Space on the screen buttons (Try the procedure, Start the learning phase, Start the test, Continue); in each trial the scale takes the focus: arrows, Home and End move between the eleven values 0–100 %, Enter or Space answers (the first choice counts; 3 s per learning trial, at most 4 s per test question), or tap/click; Tab to Skip task (its dialog opens after the current trial); the star and the circles are not announced, the outcome text is a live region. Not counted as keyboard-operable: the fixed 3-s windows over eleven buttons (the entry-28 precedent) |
| `paired_associate_interference` | Remembering word pairs | task_ui | no | Tab, Enter and typing in the text field (one word per question; Next and Don’t know as buttons), arrows on the final question; fixed 4-s pairs and 12-s answers |
| `retrieval_induced_forgetting` | Categories and examples | task_ui | no | typing the word + Enter (or Next) in every question (f and j type normally; F J answer only in the digit phase), F J for the ten digits (even / odd, 3 s each; the first answer counts) or tap/click the two fields; Enter or Space on the screen buttons (Try the procedure, Skip task, Start the sample questions, Start the pairs, Start the questions, Start the digits, Start the final questions, Continue); Tab to Next and to End task (a dialog with Continue task / End task). The pairs are a polite live region ("OBST, Pfirsich"), the cue names the field ("OBST, word begins with P"); fixed windows (3 s per pair, 7 / 8 s per question, 3 s per digit), no accessible mode with longer times in 1.1; counted as keyboard-operable |
| `wason_selection` | Four cards, one rule | task_ui | no | Tab to the four cards in reading order, Space or Enter selects or deselects a card (aria-pressed; a live line names the selection); Tab to Save selection or Skip this question + Enter; the closing question's radio cards by arrow keys, then Save answer or Skip this question; the progress heading takes the focus on every page; no time limit |
| `psychological_refractory_period` | Shape and Arrow | task_ui | no | D or F for the shape (left hand), then J or K for the arrow (right hand); or tap the four answer fields under the field (64 × 56 CSS px, on a phone with two thumbs, phones in portrait); a held key never answers; Enter or Space on the screen buttons (Start practice, Skip task, Start the main part, Repeat practice, Continue, Resume); Tab to End task (a dialog with Keep going / End); the shapes and arrows are not announced (seeing them is the task), the feedback lines are a live region; one-handed use changes the result |
| `habituation_sensitisation` | Which Way Does the Arrow Point? | task_ui | no | F J (1.5 s per arrow; a held key or a press before the arrow never answers), or tap/click the two answer fields below the picture (150 × 64 CSS px); Enter or Space on the screen buttons; arrows in the final question; Tab to End task (its dialog opens after the current trial); the arrow, the shapes and the patches are not announced (seeing them is the task), the practice feedback is a live region |
| `risky_lotteries` | Decisions about money | task_ui | no | Tab, arrow keys, Space/Enter (one tab stop for the two offer cards and Skip this decision: the arrow keys move and choose, Space or Enter chooses the answer in focus; Tab to Save decision, then End task; the question takes the focus on every page; a held key never answers; the question on probabilities and the final question as radio cards by arrow keys, then Save answer; no time limit) |
| `mouselab_search` | Choosing a room | task_ui | no | Tab into the grid (one tab stop), arrow keys move between the fields, Home/End to the ends of the row, Enter or Space opens or closes the field in focus (its value is announced); Tab to the room letters (arrow keys choose) and to Save choice; Enter or Space on the screen buttons; Tab to End task; no time limit |
| `oddball` | Square or Diamond? | task_ui | no | F J (1.5 s per shape; a held key or a press during the cross never answers), or tap/click the two answer fields (140 × 64 CSS px); Enter or Space on the screen buttons (Start practice, Repeat practice, Start part 1, Start part 2, Resume, Continue, Skip task); Tab to End task (dialog Keep going / End); the shapes are not announced (seeing them is the task), every feedback line (practice and main part) is a live region |
| `response_priming` | Arrows and Patterns | task_ui | no | F J (1.5 s per trial from the large arrow; a held key never answers, a press before the large arrow is too early; in the identification part F J for the small arrow, up to 4 s), or tap/click the two answer fields (140 × 64 CSS px); Enter or Space on the screen buttons (Start practice, Skip task, Start the main part, Repeat practice, Continue, Start the identification part, Try again, Skip today, Resume); Tab to End task (its dialog opens after the current trial); the arrows and patterns are not announced (seeing them is the task), the feedback line is a live region |
| `prior_entry` | First or at the Same Time? | task_ui | no | F J (2.5 s per trial from the second shape; a held key never answers, a press before both shapes ends the trial as too early), or tap/click the two answer fields (140 × 64 CSS px); Enter or Space on the screen buttons (Start practice, Skip task, Start part 1/2, Repeat practice, Continue); Tab to End task (its dialog opens after the current trial); the shapes and the marking are not announced (seeing them is the task), the practice feedback is a live region |
| `counting_bounces` | Counting Bounces | task_ui | no | Tab and Enter or Space on the screen buttons (Next, Start round n, Restart round n); during a round nothing is pressed (the student counts in the head; Space and the arrow keys do not scroll the page); digits in the number field, then Enter or Next; the four questions as radio cards by arrow keys, then Save answer or Skip this question; Tab to End task (during a round its dialog opens after the round); each screen's heading (on the number pages the number field) takes the focus; no time limit for any answer; the field is an image named "Field with moving shapes" whose motion is not described (seeing it is the task), so the task cannot be done without sight |
| `change_blindness` | What Changes? | task_ui | no | Space or Enter for Found it (or the button), arrow keys without wrap and Enter or Space in the 4 × 3 grid of boxes, Tab to Confirm choice and the screen buttons; phones in portrait, a window of at least 352 × 416 CSS px; the flicker stays below three flashes per second and the intro names it with a skip |
| `snarc` | Even or Odd? | task_ui | no | F J (1.5 s per digit; a held key or a press during the cross never answers), or tap/click the two answer fields left and right (148 × 80 CSS px); Enter or Space on the screen buttons (Start practice, Skip task, Start part 1/2, Repeat practice, Resume); Tab to End task (a dialog with Keep going / End); the digit is not announced (seeing it is the task), the practice feedback is a live region |
| `visual_foraging` | Collect the Targets | task_ui | no | Enter or Space on the screen buttons (Start, Start practice, Practise again, Next field, Skip task); collecting needs a pointer (click, tap or pen on the shapes; up to 30 s for a practice field, 60 s per field); the field (288 × 480 CSS px) must be visible as a whole and fits a phone in portrait from 320 px (a low, wide window puts the status line beside the field); the targets differ from the other shapes by colour (one part) or by colour and shape together (the other part), in a palette checked in a simulation of protan, deutan and tritan vision; the screen before each part shows the targets and the other shapes as pictures with their names; the field is not described to screen readers (seeing it is the task), the notes after a field are status messages; the result view's path pictures are decorative, their numbers stand in the captions |

## Document language

The root layout (`src/app/layout.tsx`) resolves `<html lang>` server-side via
next-intl's `getLocale()`, so `/de` routes announce as German on the first
SSR paint (WCAG 3.1.1). Bare redirect stubs (`/`, `/impressum`, ...) fall back
to `en`. `LangSync` still corrects the live DOM after client-side locale
switches.

## Feedback contact

Dr. Marian Sauter — marian.sauter@uni-ulm.de — +49 (0)731 50 31155
(mirrors the Impressum provider block; keep in sync).
