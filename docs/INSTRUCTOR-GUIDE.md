# Classperiment Instructor Guide — running a live lecture session

Audience: lecturers running a classroom experiment with 50–300 students on
`https://classperiment.com`. The guide was first written for v0.5 and has
grown with every release since; a version in brackets, such as (v0.21.0), marks
what that release added. UI labels are quoted exactly as they appear in the
English interface. What every column of the class CSV means is on the codebook
page, `https://classperiment.com/en/codebook`, with one page per task. Short videos
for single steps (rehearsal, projector, results, data, privacy) are on
`https://classperiment.com/tutorials`.

One idea to keep in mind throughout: **the task runs entirely in each student's
browser.** Apart from a join ping per student and, with sharing enabled, a
start ping when the task begins (both carry only the session code and a random
client ID, for the joined/started counters), the server only receives a small
summary without names at the end, and only from students who left sharing enabled.
This is why most mid-lecture hiccups are harmless — see "When things go wrong"
below.

---

## The 10-step lecture runbook

### 1. Create the session

Open `/instructor` and pick a task from the list on the left (since v0.28.0:
a search, a select with the eight categories Attention, Control, Memory,
Learning, Perception, Decisions, Evaluation and Emotion, and the switch
**Tested tasks only**, which hides the tasks marked **In testing**). A click
on a row chooses the task; nothing follows the pointer. Until you choose one,
the right-hand side shows **Good to start with**: the twelve Core tasks. On a
phone or tablet the list comes first and a tap opens the task's view, with
**All tasks** leading back.

To get back to a session you created earlier, click its chip under **Sessions
on this device** (the sessions whose key this browser holds, newest first), or
**Resume a session** in the heading's row and enter its code.

The task's view shows what students do and what the class sees (long texts
are cut to four lines, **Show the whole text** opens them), the settings, the
options and, at its foot, the task time with **Copy lesson link** and
**Create session**. The settings you give a task stay while the page is open,
so you can look at other tasks and come back; a changed value has a blue box,
and **Restore defaults** brings the task's defaults back. A reload starts from
the defaults. The settings:

- **Steppers and drop-downs** (v0.21.0): a quantity (milliseconds, seconds,
  trials, lists, percent) is a number field with − and + buttons. A setting
  with named options is a drop-down: the on/off settings (for example
  Error Feedback: After errors or Practice only), the protocol variants (for
  example Marking in Mark the Middle: Movable marker or First tap counts)
  and the settings that pick a version of the material or of the design
  (Field Format: Tall field or Wide field; Filler Task: None, Every student
  or Half of the class). The session still stores the option's number
  (Field Format 0 or 1, as before), so the CSV, lesson links, clones and
  sessions created earlier are unchanged; hover a setting's name for its
  description. The drop-down works with Tab and the arrow keys, and phones
  show their own picker.
- **Preview with these settings** (v0.21.0): the task's view shows the task's
  example picture, the one students see before they start, beside the settings
  on a wide screen and above them otherwise. It is drawn with the settings as
  you set them and redrawn whenever one changes: Letters at a Glance shows the
  3 × 3 field with Letters per Row: 3 × 3 field; Cross Out the Circles shows
  the wide field with Field Format: Wide field and the closed circles with
  Stimulus Set: Targets closed; Mark the Middle shows the marker and "Confirm"
  with Marking: Movable marker, and the line and "Ready" with First tap
  counts. The other tasks show their usual example. The card keeps its size,
  so the settings never move.
- **Practice Trials** (0–8): unscored warm-up trials shown before the main
  block. Students see a "Practice" chip during warm-up and a "Practice
  complete" interstitial before the scored block. Recommended: keep the task's
  default (usually 4–6) so first-time participants don't pollute the first
  data bins. In the Posner letter match, each practice answer is followed by
  feedback ("Correct", "Wrong" with a one-line reminder of the rule, or "Too
  slow"), so a student who compares the letters' appearance instead of their
  names is corrected before the scored block. Card sorting gives right/wrong
  feedback on every card anyway (that is how the rule is found); its
  practice cards are copies of the key cards, so they teach the tapping
  without giving away a rule. Letter Search shows "Correct", "Wrong" or
  "Too slow" after each practice answer. The other tasks' practice is silent.
- **Letter Search settings** (`location_probability`): **Training Blocks**
  (1–8, default 4) and **Test Blocks** (0–4, default 2) count blocks of 24
  trials. In training the T appears in one quarter more often (**Frequent
  Quarter / 24**: 6–18 in steps of 3, default 12; 6 means no bias); in the
  test part every quarter is equally likely. **Letters / Quarter** (2–4,
  default 3) and **L Offset** (0–8, default 3) set how hard the search is.
  **Error Feedback** (After errors or Practice only) and **Confidence
  Question** (Ask or Skip) are on by default (After errors, Ask). The
  default run takes about 5.5 minutes. For a pilot, 6 training and 3 test
  blocks (216 scored trials, about 8 minutes) give a clearer part-2 result;
  for a rehearsal, 1 training block, 1 test block and no practice take under
  2 minutes.
- **Ask optional demographic questions** (under **Options**; ticked by
  default since v0.28.0, untick it to leave the questions out; a lesson link
  or "New session from this one" sets the box as that session had it): adds
  two voluntary, skippable questions (age group, first-language match). Answers only ever
  leave the session as anonymous group counts. The dashboard uses the same
  rule as a publication (section 9): a question appears once at least 10
  students have answered it, and an answer chosen by fewer than 3 is merged
  with the neighbouring age group or left out. In a smaller group you see no
  breakdown at all. Because you can see who has just finished, the counts
  then change only in steps of 10 answers (10, 20, 30, …, in the order they
  arrived), and a question that everyone answered the same way is not shown.
  A publication carries the counts as the dashboard shows them.
- **Feedback link** (under **Options**, **Add** opens the field): an
  `http(s)` URL of at most 300 characters
  (e.g. your course evaluation form). Students are shown this link after they
  finish the task. Anything else is rejected at creation with
  `invalid_feedback_url`.
- **Completion link** (under **Options**, **Add** opens the field): for paid online samples such as Prolific.
  Same rule as the feedback link (`http(s)`, at most 300 characters,
  otherwise `invalid_completion_url`). Participants get a **Complete study**
  button on the result screen once the server has accepted their summary: the
  server sends the link only then, with its answer to the summary. The link is
  the same for everyone; nothing is appended to it. See "Running an online
  sample" below.

Click **Create session** (until v0.27: **Start Live Session**). You land on
the session dashboard with a six-character session code; the run itself
starts there.

You can create the session the day before: a session that is not started is
kept for 36 hours after it was created (12 hours before v0.25). The dashboard
says when it will be deleted, in your own time zone. Once you press Start, the
session is deleted 24 hours after the start unless you end it; after End its
data is kept for about 12 hours for the CSV export.

> **Important — the instructor key.** The browser that creates the session is
> the only one that can control it (the key is stored in that browser's local
> storage and returned exactly once at creation). Any other device opening the
> dashboard gets a read-only view that shows the session state and the
> counters, but no class results. Use the same laptop for creating and
> running the session, and see "Read-only dashboard" below for the backup
> path.

If creation fails with "server full" (HTTP 503), the server has hit its global
concurrent-session cap (500) and every session on it is in use — old stale
sessions are swept automatically, and at the cap a new session replaces the
oldest one that was never started and that nobody joined, so this practically
only happens during abuse; try again in a minute. A second message says that
many sessions created from your network have not been started yet (HTTP 429):
one network (for example a whole university behind one address) may hold up
to 50 sessions that were created but not started. Starting, ending or deleting
one of them frees a place.

### 2. Project the QR code

Click **Projector Mode** on the dashboard. A full-screen dark view shows a
large QR code, the join hostname, the session code in huge type, and the live
participant count. Press Esc or click anywhere to exit. Students can either
scan the QR or type the six-character code on the landing page.

### 3. Watch the joined count

As soon as a student has confirmed consent and reaches the instructions page,
their device pings the server (`joined`), and the dashboard's counters update
live. A student who is still reading the consent screen is not counted yet.
Wait until the joined
count is roughly your headcount before starting — students who join late can
still participate as long as the status shows joining as open. Use **Lock
Joining** if you ever want to stop new codes being redeemed (e.g. the code
leaked to another lecture hall).

While you wait, students sit on the instructions page with a disabled
"Waiting for instructor" button.

To see what students see while they work, press **View as a participant**
(under the dashboard's controls, next to the join code). It opens the task in
a new tab with this session's settings (`/try/<task>?session=<CODE>`), under
the banner "Preview of session CODE with its settings. Nothing you do here is
recorded." The preview sends nothing to the server, so it never counts as a
participant, a start or a summary; its result says "Preview result". In a
session with versions (a between-subjects design or balanced material), the
preview shows one version drawn at random and names it; switch the version
there and start again to see the others. Only versions the dashboard has
names for can be switched; other balanced details, such as the order of the
items, are drawn afresh for every run, as for the students. An unknown code,
a session of another task or a session from before the task's current
version runs the task's default settings instead, with a sentence saying so;
if the settings could not be loaded, **Load again** tries once more. The
Projector Mode has no such button.

### 4. Start

Press **Start**. Status flips from "Waiting Room" to "Running". Student
devices poll the session state every 5 seconds (± 1 s), so within a few seconds the
instructions page button changes to "Begin Task" for everyone. There is no
central pacing after that — each student runs at their own speed.

Before a time-critical task the status line adds "Ready? Place your device
securely and start when you can clearly see the response options." (not for
the judgement and decision tasks). On a laptop the instructions page shows
the text column and the example trial side by side, and the task area uses
the width of the screen; the stimulus sizes, distances and timings of a task
stay fixed, they define the experiment. A window that is too small for a
task (narrower than 300 px or shorter than 220 px) shows "Not enough room for
this task right now. Enlarge the window or rotate your device." instead of
the task until it has grown.

### 5. Monitor started / finished

For a task with random assignment (see "Experimental design" below), the
design area on the dashboard also counts per version: assigned, started,
finished and evaluable.

The header badge shows "N started · M finished":

- **started** — students who actually began the task (with sharing enabled),
- **finished** — students whose summary has arrived at the server.

The Results panel shows "finished of started" while data is coming in. In a
big lecture, expect a long tail: phones are slow, and the client queues and
retries failed submissions. Wait until finished is close to started before
revealing.

### 6. Reveal and discuss

Press **Reveal Results**. Two things happen: the blurred Results panel becomes
visible, and Projector Mode switches from the QR screen to the presenter view
(hero metric in huge type plus the per-condition plot with confidence
intervals). **Hide Results** reverses it at any time.

Reveal becomes available after **Start**. For a few tasks the reveal also
closes the data collection: the button then reads **Reveal and Close
Collection**, runs finished after it stay out of the class result (they stay
in the CSV), and hiding the results again does not reopen the collection. If
students are still working on the task, the dashboard asks for a confirmation
first and says how many runs would be left out.

Two numbers are worth explaining to the class:

- **Participants vs. excluded.** The class aggregate and plots are computed
  only from quality-scored submissions: rows where more than half the trials
  were flagged as suspect or timed out are excluded from the aggregate (they
  remain in the participant count, in the Diagnostics panel, and in the CSV
  export). If the dashboard shows a nonzero excluded count, that is a nice
  teachable moment about data quality in online experiments — not an error.
- **Diagnostics panel.** Shows how many submissions had high suspect rate,
  high timeout rate, low timer precision, or frequent focus loss, plus the
  median viewport width — useful when the effect looks weaker than the
  textbook value.

**How numbers are shown.** The dashboard, the projector, the compare page
and the class cards write every number in the page's language: decimal
commas on a German page (30,0 s, +8,1 s), points on an English one, a real
minus sign (−16, never a hyphen) and the unit after a no-break space.
The interval is "95 % CI" in English and "95-%-KI" in German. Only the
display changes: the CSV export and the published class results keep
their numbers as before. For mental rotation and Even or Odd? (SNARC) the
main figure also shows a dash-dotted fitted line through the class means,
with its slope under the figure's title ("Fitted line: 2.63 ms per
degree", "−4.2 ms per number step"); it is drawn from the class
means on the page and is never published.

Family-specific discussion prompts are at the end of this guide.

For a task with random assignment, the Results panel shows the **group
comparison** instead of the usual hero number: the difference between the
versions (for framing, the share of risky choices in the loss wording minus
the gain wording, in percentage points, with a 95 % interval), the two
versions as a figure with their n, the counts per version, a sentence for
the direction of the difference, and the assignment cells as a check. Below
five evaluable answers in a version the panel warns that the difference can
swing a lot; with one version still empty the difference stays empty. The
projector shows the same comparison after the reveal and only the overall
progress before it.

*The figures and the projector (v0.21.0).* A task can choose its main figure
by the session's settings: Remembering Words with Filler Task 2 shows the two
groups' curves as the main figure (see its paragraph). The dashboard, the
projector, the compare page and a publication always show the same figure.
In the methods block some rows appear only where they apply (the filler
row of Remembering Words only with the filler task, the settings rows of
Letters at a Glance only with other settings than the standard), and a
remark that is no warning stands in a grey box with an "i" instead of the
amber warning (Categories and examples: the earlier word lists of a 1.0
session). On the projector three tasks that share the figure box use the
room better. Square or Diamond? shows its wrong-key figure and Which Way
Does the Arrow Point? its part-1 figure beside the main figure on a
projector at least 1,600 px wide (1920 × 1080: side by side; Which Way Does
the Arrow Point? keeps the wider column for the main figure, which has its
table of trials beside it). On a narrower projector the second figure
stands under the main figure, as before; only Square or Diamond?, whose
sentence gives the wrong-key means, leaves it out on a screen too low for
readable axis text in two rows and shows the main figure alone at full
size. Both tasks also leave reasons with no run out of the projector's
reasons line (the dashboard keeps the full list). Counting Bounces keeps
the box of its group figure at least about a quarter of the screen high
(187 px at 1280 × 720), with the lines around it at least 15 px high; the
big number is a little smaller to make the room. In the view by device a
main figure with groups of curves (Remembering Words with Filler Task 2)
follows the same minimum as every other figure there: a group with fewer
than five results on a device is left out of that column's figure and named
with its count under it.

### 7. End the session

Press **End** and confirm in the dialog. Ending stops the session for
students, but there is a **10-minute grace window**: summaries that arrive up
to 10 minutes after End (slow phones, queued retries) are still accepted and
folded into the aggregate. After the grace window, late submissions are
rejected. So: end the session when discussion starts, and don't worry about
stragglers.

### 8. Export the CSV — within 12 hours

Open the **Export and session** drawer on the dashboard (called **Utilities** before v0.36.3) and click **Download Class CSV**. You get one row per
submission with a sequential pseudonym (`P001`, `P002`, …), the submission
timestamp, all task summary metrics, and the quality columns
(`quality_suspectRate`, `quality_timeoutRate`, `quality_completedTrials`,
`quality_focusLostRate`, `quality_isLowPrecision`). The rates and
`quality_completedTrials` refer to the scored (main) trials; practice trials are
left out. Since v0.25.0 every row also starts with `task`, `task_version` and
`app_version`, says in `in_class_result` whether it counts in the dashboard's
class result, records `ui_locale` and `material_language`, and ends with one
`setting_<setting>` column per setting of the session. **What the columns
mean** (next to the download button) opens the task's codebook page, which
explains every column. Since v0.32.0 a task can offer a second file there,
**Download trial data (CSV)**: one row per person and main trial, in the
order of the class CSV and under the same pseudonyms. The colour report
has one (the load, the target colour, the answer, the signed error and the
times of every trial, the values a mixture model of the errors is fitted
to); it is read back from the same results, and the codebook page lists its
columns. Notes:

- The export includes **all** received rows, including quality-excluded ones —
  `in_class_result` = `true` marks the rows the class result counts (the same
  number as the dashboard).
- A run that its task flags as a repeat of an earlier start on the same device
  (Learning and rating words, Sorting words, Judging statements, Judging symbols, Recognising Words, Discover a ranking) never replaces that device's earlier run: it
  follows the device's row as an extra row under the same pseudonym, with
  `repeat` = `true`, and stays out of every class figure. Judging statements
  flags a run as a repeat whenever the device has seen its statements
  before, in any session or on /try (a device's first run in your session
  can therefore be a repeat already; on a shared device, every later
  student's run is one).
- For a task the server assigns versions to (random assignment, balanced
  orders and material versions), the columns `assigned_<factor>` come right
  after the timestamp: `assigned_frame` and `assigned_optionOrder` for
  framing, `assigned_anchorGroup` and `assigned_itemOrder` for anchoring,
  `assigned_baseRateGroup`, `assigned_itemOrder`, `assigned_k1Order` and
  `assigned_k2Order` for representativeness, `assigned_keyMapping` for
  Classifying words, `assigned_form` (0 to 47) for
  Learning and rating words, `assigned_version` for Word or Nonword?, `assigned_listOrder` and
  `assigned_shift` for Remembering Words, `assigned_pairingBase` and
  `assigned_pairingRotation` for Quick Colour Naming, `assigned_directionOrder`
  for digit span with Block Order: Balanced (stored as 0), `assigned_immediateSide` for delay
  discounting, `assigned_startOrder` (`AB`: combination A, flowers +
  pleasant together, in sections 3 and 4; `BA`: B first) and
  `assigned_pleasantSide` (`left` or `right`) for Sorting words,
  `assigned_form` (`A`: list A shown first, `B`: list B) for Judging
  statements, `assigned_pleasantSide` (`left`: "rather pleasant" on F / the
  left field, `right`: on J / the right field) for Judging symbols,
  `assigned_themePair` (`SA`, `SF`, `SM`, `AF`, `AM`, `FM`: the two studied
  themes, S Schlaf, A Arzt, F Fenster, M Musik), `assigned_studyOrder`
  (`12`: the pair's first theme studied first, `21`: its second) and
  `assigned_seenSide` (`left`: "Seen" on F / the left button, `right`: on J
  / the right button) for Recognising Words. They
  hold the server's record, not the device's.
- `device_class` (after the assigned versions) is the device class of the
  participation: `laptop` (laptop or desktop PC), `phone`, `tablet` or
  `unknown`, recorded at the start of the participation from the browser's
  description of the device (see "Results combined or by device").
- `after_reveal` (Classifying words, Learning and rating words, Colours
  in Memory, Sorting words, Judging statements, Spot the Stripes, Judging symbols, Recognising Words and Letters at a Glance, after `device_class`) is `true` for a row that reached the
  server after the first reveal: the reveal closes the data collection of
  these tasks, so such a row is in no class result. The other rows say
  `false`.
- Colours in Memory has no assigned versions: every student gets an
  individual sequence from a seeded generator. Its row carries `seed` and
  `generatorVersion` (together they rebuild every array, target and wheel
  rotation), the 48 answers in order (`responses`: the chosen palette angle,
  `o` for an omission, `t` for a technically invalid trial, followed by the
  confirmed angle when it had one, e.g. `t12` after an array with a stalled
  frame), one quality character per trial (`qualityCodes`: `v` valid, `o`
  omission, `h` hidden page, `g` size or orientation changed, `z` zoom
  changed, `f` a stalled frame in the array, `d` the array's duration off by
  more than a frame), the confirmation times in ms (`confirmTimes`, `x`
  without a valid answer), the times of the first selection in ms from the
  answer phase's onset (`firstSelectTimes`, `x` without one) and the
  measured array durations in ms (`arrayDurations`, `x` when not measured).
  The full trial records (every frame interval, the planned and measured
  times) can only be viewed on the student's own result page (in a session
  after the reveal); the student's download holds the summary values, not
  the trial records.
- Judging statements keeps statement ids, never the sentences: `items`
  lists the 24 statements in id order as `id:status:rating:time` (status `R`
  shown before and counted, `r` shown before but left out because its
  exposure was void or had no interest answer, `u` planned for the first
  part but never shown because the run ended before it, `N` new; rating
  1–6, `-` no answer within 12 s, `x` interrupted, `.` not reached),
  `exposureLog` the
  exposure in its order as `id:interest:first choice in ms:code` (`1`
  counted, `h` hidden page, `b` window without focus, `a` end dialog),
  `testOrder` the test order and `fillerLog` the digit answers (`e`, `o`,
  `-`). The cell means (`falseNewMean`, `falseRepeatedMean`, …) with their
  valid counts (`nFalseNew`, …), the differences (`truthEffectFalse`,
  `truthEffectTrue`, `truthEffectCombined`), the reasons (`reasonFalse`,
  `reasonTrue`), `missingTest`, `interruptedTest`, `interruptedExposure`,
  `missingInterest`, `constantRater`, `aborted`, `repeat`, `form` and
  `materialVersion` (`Astronomie DE 1`; a page in French, Spanish, Italian
  or Brazilian Portuguese records its own set: `Astronomie FR 1`, `Astronomía ES 1`, `Astronomia IT 1`,
  `Astronomia PT-BR 1`) follow.
- Spot the Stripes has no assigned versions either (a seeded sequence per
  student: `seed`, `generatorVersion` `gabor-gen-1`). Per level, pipe-separated
  from 1 % to 32 %: `validByLevel`, `correctByLevel`, `timeoutsByLevel` and
  `technicalByLevel`; then the accuracies `acc1` … `acc32` (percent correct
  among the valid answers), `evaluable`, the headline `accuracy`,
  `accLeft` and `accRight` (by the shown direction), `accInclOmissions`
  (correct among valid answers and timeouts, a timeout counted as wrong: a
  supplementary value, not the class measure), `omissionPct` (the main
  trials without an answer in time, percent of the main trials; the task
  reports `timeoutRate` and `suspectCount` as 0, so `quality_timeoutRate`
  is 0 too and the platform's timeout rule never leaves a run out), the frame measurements
  `frameMs`, `framesPlanned` and `measureLongIntervals` (practice | block 1 |
  block 2: the median frame in ms, the planned frames for 100 ms, the
  intervals over 1.5 medians), `durationMedianMs` (the median measured
  pattern duration), `realisedContrast` (the median 8-bit Michelson contrast
  as drawn per level, percent), `devicePixelRatio`, `canvasPx`, and the
  trial logs `trialsBlock1` and `trialsBlock2`: 30 codes each, separated by
  commas, 13 characters per trial: the level 1–6 (1 % … 32 %), the shown
  direction `L` (\\) or `R` (/), the phase in whole degrees (`000`–`359`),
  the answer `L`, `R` or `-`, the time from the onset of the answer phase in
  ms (`0000`–`1800`, `xxxx` without an answer; for quality control only), the
  outcome (`v` valid, `o` no answer in time, `h` hidden page, `g` size or
  orientation changed, `z` zoom changed, `f` a stalled frame in the pattern,
  `d` the pattern's duration off by more than a frame) and the early presses
  (`0`–`9`). Example: `3R127L0642v0` is 4 %, tilted right, phase 127°,
  answered left after 642 ms, valid and therefore wrong, no early press. A
  technically invalid trial carries its technical code even without an
  answer (`3R127-xxxxf0`: no answer in time on a trial with a stalled
  pattern frame); `o` marks only technically valid trials.
- Judging symbols carries `language` (`de` or `en`, the page language of
  the run: German and English runs are pooled, since the stimuli carry no
  language), `pleasantSide` (the side the device used, as
  `assigned_pleasantSide`), `materialVersion` (`amp-1`: the 24 OASIS photos,
  the 68 symbols and the mask), `generatorVersion` (`amp-gen-1`) and `seed`
  (together they rebuild the run's orders and photo-symbol pairings). The
  personal values: `positivePct`, `neutralPct` and `negativePct` (percent of
  the valid judgements that were "rather pleasant" after a positive photo,
  the grey square and a negative photo, with three decimals, e.g. 12 of 18
  = 66.667; empty without a valid judgement) and `ampDelta` (`positivePct`
  minus `negativePct` as stored, in percentage points with three decimals,
  so the headline, the bars and the paired panel start from the same
  numbers; only for a complete run with at least 12 valid judgements in
  each condition; otherwise empty and `effectReason` says why: `skipped`,
  `practiceFailed`, `incomplete`, `tooFewValid`). The screens round to one
  decimal. Per condition (`pos`, `neu`, `neg`):
  `…Pleasant`, `…Valid` (100 to 5000 ms after the mask's onset), `…Timeout`,
  `…Anticipation` (under 100 ms) and `…Technical`; then `mainTrials`,
  `complete`, the totals, `techHidden`, `techBlur`, `techLayout` (window
  width, zoom, pinch zoom, orientation, frame position) and `techTiming` (a
  phase more than 35 ms off its plan), `earlyPresses`, `allSameResponse`
  (the same category for every valid judgement: counted, never excluded;
  only for a run with a personal difference, otherwise empty),
  `rtMedian` (quality only), the medians of the measured phases
  `primeMsMedian`, `blankMsMedian` and `symbolMsMedian` and the measured
  frame `frameMs`, `awareness` (the closing question: `symbols`, `pictures`,
  `both`, `unsure`, `none`; empty when not reached), the practice counts,
  `skipped`, `repeat` (`true` for a later run of a device in the same
  session run, with `qualityExclude` = `true`: the device's first run
  counts), and `suspectCount` / `timeoutRate` as 0 (the platform's quality
  rule never applies; the task's own rules decide). `trialsSection1` and
  `trialsSection2` hold the 30 trials of each section in order, separated by
  commas, 12 characters per trial: the condition (`p` positive photo, `n`
  negative photo, `g` grey square), the OASIS photo number in three digits
  (`256` = OASIS I256, `000` for the grey square), the symbol number in two
  digits (`17` = Z17), the answer (`a` rather pleasant, `u` rather
  unpleasant, `x` none), the time from the mask's onset in whole ms, rounded
  down (`0000`–`5000`, `----` without an answer) and the outcome (`v` valid, `e` anticipation
  under 100 ms, `o` no answer in time, `h` hidden page, `b` the window lost
  the focus, `g` window width, orientation or frame position changed, `z`
  zoom or pinch zoom changed, `t` a phase more than 35 ms off its plan).
  Example: `p25617a0743v` is a positive photo (OASIS I256), symbol Z17,
  rather pleasant after 743 ms, valid; `g00054x----h` is the grey square
  with symbol Z54, voided by a hidden page. The condition is a letter, so
  no spreadsheet reads the cell as a formula and the cell starts with the
  first trial's code. A voided trial is not replaced, so a section can hold
  fewer valid trials than 30.
- Recognising Words carries `materialVersion` (`drm-de-own-v1`),
  `themePair`, `studyOrder` and `seenSide` (as the `assigned_` columns),
  `studiedThemes` (the studied themes in the order of study, e.g. `AS`:
  Arzt, then Schlaf), `responseWindowMs` (6000, or 10000 in the accessible
  mode), `uiLanguage`, `complete`, `comparisonComplete`, the main value
  `lureEffect` (points) with `lureStudiedPct` and `lureUnstudiedPct` (0, 50
  or 100; empty without all four theme words), the theme-word counts
  `lureStudiedYes` / `lureStudiedN` and `lureUnstudiedYes` /
  `lureUnstudiedN`, `hitRate` with `hitsYes` / `hitsAnswered` and `faRate`
  with `newYes` / `newAnswered` (a rate is empty under 9 of 12 answered),
  per theme `lureSStudiedPct`, `lureSUnstudiedPct`, … `lureMUnstudiedPct`
  (100 judged seen, 0 not seen, empty in the condition the person did not
  have), `answeredCount`, `timeoutCount` and `invalidCount` (of 28),
  `rtMedian` (quality only), `practiceAnswered`, `studyInterrupted` with
  `interruptReason` (`hidden` or `blur`, a window without focus) and
  `interruptPhase` (`fixation1`, `list1`, `nextList`, `fixation2`, `list2`),
  `wordsShown`, `wordMsMedian` and `onsetDriftMs` (the measured study word
  duration and the largest onset drift from the schedule, ms), `pauses`
  (test pauses that voided nothing), `repeat`, `qualityExclude` (an
  interrupted study phase or a repeat), and `suspectCount` / `timeoutRate`
  as 0 (the task's own rules decide). Two logs keep the frozen order and
  every answer: `lureLog` (the four theme-word questions) and `testLog` (the
  24 old and new words), each in the order of the test, codes separated by
  `|`: the item (theme letter S, A, F or M and list position `01`–`12`;
  `00` is the theme word itself), the category (`C` theme word of a studied
  theme, `K` theme word of an unstudied theme, `O` old word, `N` new control
  word), the answer (`Y` Seen, `N` Not seen, `T` no answer in time, `H`
  voided by a hidden page, `B` voided by a window without focus) and, after
  `Y` or `N`, the time from the word's onset in whole ms. Example:
  `S00CY812` is the theme word Schlaf with its list studied, judged seen
  after 812 ms; `F06NT` is Jalousie (window list, position 6) as a new
  control word without an answer in time; `A04OB` is Rezept, an old word,
  voided by a window without focus. The words follow from the item ids and
  the material version (the lists are in this guide); the summary holds no
  words and no free text. Every cell starts with a letter, so no
  spreadsheet reads it as a formula.
- Letters at a Glance has no assigned versions (a seeded material per
  student: `seed`, `generatorVersion` `spr-gen-1`). The values:
  `accImmediatePct` and `accDelayedPct` (letters at their original position,
  percent: the unweighted mean of the three row rates), `cueAdvantagePp`
  (immediate minus delayed, points; empty unless at least 12 valid trials
  per delay and 3 per row, and `effectReason` says why: `skipped`,
  `displayTooSlow`, `endedEarly`, `tooFewValid`), the row rates
  `immTopPct`, `immMiddlePct`, `immBottomPct`, `delTopPct`, `delMiddlePct`,
  `delBottomPct`, `validImmediate` / `validDelayed`, `validByCell` and
  `correctByCell` (valid trials and correct positions, pipe-separated in the
  order immediate top, middle, bottom, delayed top, middle, bottom),
  `mainTrials`, `validCount`, `invalidCount` with `invalidHidden`,
  `invalidGeometry` and `invalidTiming`, `technicalByDelay`, `blankByDelay`
  and `deadlineByDelay` (immediate | delayed), `layoutInResponseCount`
  (valid trials whose window size, zoom or orientation changed while the
  answer was due; they stay valid), `deadlineCount` /
  `deadlinePct`, `blankCount` (all four positions empty), `emptySlotCount` /
  `emptySlotPct`, `dontKnowSlotCount` / `dontKnowSlotPct` (of the positions
  of the valid trials), `confirmMsMedian`, `practiceCorrectSlots` (of 24),
  `frameMs` and `fieldFrames` (practice | block 1 | block 2 | block 3: the
  median frame and the field's planned frames), `slowDisplayCount` (refusals
  of the display check), `fieldMsMedian` and `delayedCueMsMedian` (measured),
  `skipped`, `endedEarly`, `suspectCount` / `timeoutRate` as 0 (the task's
  own rule decides). The compact codes rebuild every field and answer:
  `baseOrderImmediate` and `baseOrderDelayed` (the 18 letters of each base
  order); `trialPlan`, the main trials in order (36, fewer after an early
  end) separated by `|`, each the
  delay (`I` immediate, `D` delayed) and the shift `00`–`17`: the field holds
  at position p the base order's letter at (shift + p) mod 18 (positions 0–3
  the top row, 4–7 the middle, 8–11 the bottom), the queried row is shift
  mod 3. Example: with `baseOrderImmediate` `BCDFGHJKLMNPRSTVWZ`, `I07` is the
  field KLMN / PRST / VWZB with the middle row (PRST) queried. `responses`
  holds four characters per trial (the letter entered at each position, `?`
  for Don't know, `_` for an empty position, `xxxx` when the answer phase was
  never shown); `validity` one character per trial (`v` valid, `e` valid with
  the 8 s passed, `r` valid with a change of the window size, the zoom or the
  orientation while the answer was due, `R` the same with the 8 s passed,
  `h` hidden page, `g` window size or orientation changed,
  `z` zoom or pinch zoom changed, `f` a frame interval over 1.5 median frames
  in the field or at the arrow's onset, `d` the field's duration more than a
  frame off, `c` the arrow's onset more than a frame off); `confirmTimes` the
  confirmation time in ms from the answer's onset (`x` without one). No cell
  starts with a character a spreadsheet would read as a formula. The full
  trial records (field, targets, answers, every frame interval) can only be
  viewed on the student's own result page.
- Discover a ranking has no assigned versions (the names are drawn to the
  ranks on each device). The values: `materialVersion`
  (`transitive-six-de-v1` or `transitive-six-en-v1`, the same names),
  `rankOrder` (the names from rank A to rank F, e.g.
  `Pali>Naro>Sefi>Tumo>Loda>Veku`), `practiced` / `practiceCorrect` (of 4,
  not scored), `blocksCompleted`, `blockCorrect` (correct of 20 per completed
  block, e.g. `15|18`), `blockPairCorrect` (correct of 4 per pair AB, BC,
  CD, DE, EF and block, e.g. `3,3,2,4,3|4,4,3,3,4`), `learnAccPct`,
  `learnTimeouts`, `learnVoided`, `criterionReached` (empty when the run
  ended before learning was over), `criterionBlock`, `learningComplete`,
  `testComplete` (all 48 test comparisons shown), `testValid` (complete with
  at most 9 timeouts), `testTimeouts`, `testVoided`, `innerPct` (the mean of
  the three inner-pair rates, timeouts as wrong), `innerBDPct`,
  `innerBEPct`, `innerCEPct`, `neighbourPct` (of 10), `endpointPct` (of 14),
  `firstEncounterCorrect` (of 3) and `firstPositions` (the first place of
  each inner pair in the 48, e.g. `BD:5|BE:2|CE:9`), `distanceAccDelta`
  (BE minus the mean of BD and CE, points), `rtBDMedian`, `rtBEMedian`,
  `rtCEMedian` (ms, correct answers), `rtDist2`, `rtDist3` and
  `rtDistanceAdvantage` (only with at least 4 correct answers in each inner
  pair, `rtEligible`), `aborted` / `abortPhase` (`start`, `practice`,
  `learning`, `test`), `interrupted` / `interruptReason` (`hidden`, `blur`,
  `abort`) / `interruptPhase` / `interruptions`, `repeat` and
  `reloadRestart` (prior exposure), `earlyPresses` (ignored presses within
  200 ms or while the other key was still held), `durationSec` (from "Start
  learning" to the end), `suspectCount`
  / `timeoutRate` as 0 (the task's own rules decide). Every question is in
  `trialsPractice`, `trialsLearn1` to `trialsLearn4` (20 each) and
  `trialsTestH1` / `trialsTestH2` (24 each), separated by `|` in their
  order. A practice or learning question reads `AB:L:R:0:812`: the pair
  (the higher rank first; `ZM` = Zavi over Meko in the practice, Mupe on Japanese pages), the side
  of the higher name (`L` or `R`), the answer (`L`, `R`, `-` no answer
  within 4 s, `x` voided by an interruption), correct (`1`, `0`, `x`
  voided) and the time from the pair's onset in ms (`-` without an answer).
  A test question has the kind of pair after the pair: `BD:i:L:L:1:1034`
  (`n` trained neighbour, `i` inner pair, `e` pair with an endpoint). The
  names of a pair follow from `rankOrder` (A is its first name). Block and
  place are the string and the position in it; a test question's place in
  the 48 is (half − 1) × 24 + its position.
- Choosing and estimating balances `assigned_itemOrder` (`P1P2P3P4`,
  `P2P3P4P1`, `P3P4P1P2`, `P4P1P2P3`) and `assigned_sideP1` to
  `assigned_sideP4` (`AB`: option A shown first, `BA`: option B first). The
  values per question (P1 to P4): `choiceP1` … `choiceP4` (`A`, `B`, `skipped`
  on the choice page, empty when not reached), `estimateP1` … (the estimate
  of the share of option A, 0 to 100, empty when either page was skipped),
  `validP1` … (a complete pair of a choice and an estimate), `positionP1` …
  (the place in the order, 1 to 4) and `choiceMsP1` / `estimateMsP1` … (the
  time on each page, descriptive only); then `openedCount`, `validCount`,
  `missingCount`, `hiddenEvents` (hidden-page events while a question was
  open; kept), `resumed` / `resumeCount` (the run continued after a reload or
  a return to the page), `repeat` (a later run of the device, kept apart),
  `language` and `materialVersion` (`false-consensus-de-1` or
  `false-consensus-en-1`), `totalMs`. There is no score across the questions.
- Two choices (`allais_choices`): `order` (`P1P2` = A or B first, `P2P1` =
  C or D first), `pair1Side` (`AB` = A on the first card, `BA`) and
  `pair2Side` (`CD`, `DC`), also as `assigned_*` columns; `comprehension`
  (`passed`, `failed`, `skipped`), `comprehensionAttempts` (1 or 2),
  `comprehensionFirst` / `comprehensionSecond` (`20`, `50`, `80` or
  `skipped`), `comprehensionMs`; `pair1Choice` (`A`, `B`, `equal`,
  `skipped`; empty when the run ended after the question) and `pair2Choice`
  (`C`, `D`, `equal`, `skipped`) by content, `pair1Card` / `pair2Card`
  (`first` or `second`: the place of the chosen card, empty without an
  offer), `pair1Ms` / `pair2Ms` (descriptive only); `complete`, `strict`,
  `anyIndifference`, `skippedDecisions`, `cell` (the A-or-B answer, then the
  C-or-D answer, `E` for equally attractive: `AD`, `AE`, `EC`, `EE`; empty
  when a decision is missing), `pattern` and the four 0/100 values
  `patternACPct` … `patternBDPct` (empty without two strict choices);
  `language`, `materialVersion`, `repeat` and `qualityExclude` (a repeat);
  `suspectCount` / `timeoutRate` as 0.
- Repeated pair choices has no assigned versions (each device draws its
  order from `seed`). The values: `language` and `materialVersion`
  (`pair-lotteries-de-1` or `pair-lotteries-en-1`, the same amounts and
  chances), `comprehension` (`passed`, `failed`, `skipped`),
  `comprehensionAttempts`, `comprehensionFirst` / `comprehensionSecond`
  (`20`, `50`, `80`, `skipped`), `comprehensionMs`, `trialsAnswered` (of
  40), `complete`, `strictCount`, `equalCount`, `skipCount`,
  `higherAmountCount` (answers for the lower-numbered lottery of a pair,
  the higher amount), `directionsDetermined` (of 10), `checkedTriads` and
  `cycleCount` (of 10, together), `hasDecidable`, `hasCycle`, `cyclePct`
  (the headline: 100 with a cycle, 0 without, empty without a decidable
  triad), `medianDecisionMs`, `durationSec` (first decision page to the
  last save, the pauses included), `pauseSec`, `repeat`, `qualityExclude`
  (repeats only), `resultReason` (`valid`, `noDecidable`, `comprehension`,
  `incomplete`, `repeat`), `suspectCount` / `timeoutRate` as 0. The codes:
  `trialOrder` lists the 40 decisions by section (`|`), each the left and
  the right lottery (`21` = L2 left, L1 right), separated by `.`;
  `trialResponses` one character per decision in the same order, ten per
  section with `|` between the sections (43 characters for a complete
  run): the lottery chosen (`1`–`5`), `e` both equally attractive, `s`
  skipped; `trialMs` the decision times in ms (`,` within a section, `|`
  between the sections). The pairs in
  the order L1–L2, L2–L3, L3–L4, L4–L5, L1–L3, L2–L4, L3–L5, L1–L4, L2–L5,
  L1–L5: `pairCounts` per pair `lower.higher.equal.skipped` answers
  (`|` between pairs; lower = the lottery with the lower number);
  `pairDirections` one character per pair, the lottery of the direction or
  `u` (undetermined). `triadResults` one character per triad in the order
  123, 124, 125, 134, 135, 145, 234, 235, 245, 345: `c` directed cycle, `t`
  decidable without a cycle, `u` not decidable. The lotteries: L1 5.00 € in
  7 of 24 cases, L2 4.75 € in 8, L3 4.50 € in 9, L4 4.25 € in 10, L5 4.00 €
  in 11, otherwise 0 €.
- Looking at shapes keeps shape ids, never pictures: `assigned_rotation`
  (`R0`: G1 never, G2 twice, G3 eight times; `R1`: G1 eight times, G2 never,
  G3 twice; `R2`: G1 twice, G2 eight times, G3 never; G1 = F01–F04, G2 =
  F05–F08, G3 = F09–F12) is the server's record and `rotation` the device's.
  `exposureOrder` lists the 40 exposure positions as shape ids separated by
  `|` (`F05|F11|…`), `exposureMs` the measured duration of each position in
  ms (`-` without one), `exposureCodes` one character per position (`v`
  shown as planned, `t` more than 100 ms off 1000 ms, `x` on screen when the
  viewing phase was disturbed, `.` not shown), `disturbances` the
  disturbances in order as reason code and position (`h` hidden page, also a
  switch to another tab or app, `b` another window in front, `w` window
  width, `z` zoom, `p` pinch zoom, `o` orientation, `s` the field's size or
  place, `t` presentation fault; e.g. `h12`), `ratingOrder` the rating pages
  as shape ids in the same form and `ratings` every shape in id order as
  `id:level:rating:time` (`level` the planned previous presentations 0, 2 or
  8; rating 1–7, `-` skipped; time from the page's appearance in ms), e.g.
  `F09:8:6:2345`; `ratingInterruptions` counts each leaving of the page
  after the viewing phase once. The orders and codes always contain letters,
  so a spreadsheet keeps them as text. `m0`, `m2`, `m8`, `delta` (M8 − M0)
  and `delta2` (M2 − M0) are filled for valid runs only (`valid`);
  `exposureDisturbed`, `ratingsComplete`, `repeat`, the counts by reason,
  the measured shape durations, `seed`, `generatorVersion` (`me-order-1`),
  `materialVersion` (`shapes-12 v1`) and `uiLanguage` (German and English
  runs are pooled) follow.
- Remembering and judging (ease of retrieval) carries `assigned_retrievalGroup`
  (`three` or `eight`, the server's record) and no text column at all: the
  keywords never leave the student's device. Its row holds `retrievalGroup`,
  `requestedCount` (3 or 8), `filledCount` (fields with 3 to 120 characters
  after trimming when the recall was left; formally filled, not checked),
  `quotaReached` / `quotaReachedPct`, `retrievalMs` (from "Start the recall
  phase" to leaving, at most 120000), `continueReason` (`allFilled` = every
  field filled before the deadline, whichever button; `nothingMore` = "I
  can't think of anything else right now" with a field not yet filled;
  `timeUp`) with the 0/100 shares `allFilledPct`, `continuedEarlyPct` and
  `timeUpPct`, `retrievalInterrupted` / `interruptedPct` /
  `interruptionCount` (a hidden page or a window blur during the recall,
  before the deadline; marked, never excluded),
  `selfRating` (1–7, empty when skipped) / `selfSkipped`, `easeRating` (1–7)
  / `easeSkipped`, `language` and `materialVersion` (`eor-de-1`, `eor-en-1`),
  `repeat` / `qualityExclude` (a second start on the same device in the
  session run) and `suspectCount` / `timeoutRate` as 0. `after_reveal` is
  filled as for the other tasks whose reveal closes the data collection.
- Recognising Brief Shapes has no assigned versions (a seeded material per
  student: `seed`, `generatorVersion` `msk-gen-1`, `materialVersion`
  `msk-mat-1`; both interface languages pooled, `uiLanguage`). The values:
  `accUnmaskedPct`, `accIsi0Pct`, `accIsi50Pct`, `accIsi150Pct` (correct
  identifications, percent: the unweighted mean of the four direction rates
  over the valid answers), `maskingEffectPp` (unmasked minus ISI 0, points;
  empty unless at least 12 valid answers per condition and 2 per direction,
  and `effectReason` says why: `skipped`, `displayTooSlow`, `endedEarly`,
  `tooFewValid`), the per-condition pipes `validByCondition`,
  `omissionsByCondition`, `technicalByCondition` and
  `omissionPctByCondition` (omissions over the intact trials of the
  condition; order unmasked | ISI 0 | ISI 50 | ISI 150), `validByCell` and
  `correctByCell` (16 cells, condition by condition and within each up |
  right | down | left), `mainTrials`, `validCount`, `omissionCount`,
  `technicalCount` with `invalidHidden`, `invalidGeometry` and
  `invalidTiming`, `earlyPresses` (digit presses before the answer fields,
  ignored), `practiceCorrect` (of 8), `frameMs` and `framePlan` (practice |
  block 1 | block 2: the median frame, and the planned frames
  "target,isi50,isi150,mask,toAnswer", e.g. `2,3,9,6,18` at 60 Hz),
  `slowDisplayCount` (refusals of the display check), `irregularNotices`,
  the measured medians `targetMsMedian`, `soaMsMedians` (ISI 0 | 50 | 150),
  `maskMsMedian` and `answerOnsetMsMedian` (after the T's end), `skipped`,
  `endedEarly`, `suspectCount` / `timeoutRate` as 0 (the task's own rule
  decides). The compact codes: `trialPlan`, the main trials in order (64,
  fewer after an early end) separated by `|`, each the condition (`U`
  unmasked, `A` ISI 0, `B` ISI 50, `C` ISI 150), the mask `00`–`15` (for an
  unmasked trial its planning index) and the direction as its answer digit
  (`1` up, `2` right, `3` down, `4` left): `B071` is ISI 50 with mask 7 and
  the crossbar up. The masks themselves follow from `seed` and the generator
  version. `responses` holds one entry per trial, separated by `|` (the
  chosen digit, `x` without a choice; a technically invalid trial keeps its
  choice, unscored); `validity` one character per trial (`v` valid, `o` no
  choice within 2 s, `h` hidden page, `g` window size, stage or orientation
  changed, `z` zoom or pinch zoom changed, `f` a frame interval over 1.5
  median frames from the T's onset to the answer fields, `d` the T's
  duration, `m` the mask's onset or duration, `a` the answer's onset more
  than a frame off); `responseTimes` the time in ms from the answer's onset,
  separated by `|` (`x` without a valid choice; stored, never interpreted).
  No cell starts with a character a spreadsheet would read as a formula, and
  no code cell of a complete run reads as one number, so a spreadsheet keeps
  every answer. The full trial records (every planned and measured time) can
  only be viewed on the student's own result page.
- Mark the Middle has no assigned versions either (a seeded order per
  student: `seed`, `generatorVersion` `lb-gen-1`, `geometryVersion`
  `lb-geom-1`). `marking` names the setting of the run (`adjust`: the
  marker with "Confirm", version 1.1; `first`: the first press counts,
  version 1.0); the x coordinates below are always the scored marking. All person values are in % of the line length, left of the
  true middle negative: `signedDev` (the headline: within each of the six
  combinations of length and midpoint the two Ready sides weighted equally,
  then the six combinations equally), `absDev` (the same with the amount of
  each deviation), `complete` and `incompleteCells` (the combinations without
  3 of 4 valid markings with both Ready sides among them), `signed120`,
  `signed180`, `signed240` and `abs120`, `abs180`, `abs240` (both midpoints
  and both Ready sides of a length weighted equally), `sideLeftStart` /
  `sideRightStart` (context, no test) and `cellMeans` (the six combinations,
  `1a` … `3b`: `1 2 3` = 120, 180, 240 px, `a b` = midpoint 144, 176; `x`
  without a value). Counts of the 24 main lines: `validCount`,
  `omissionCount` (no marking within 10 s), `technicalCount` with
  `techHidden`, `techGeometry` (window size, field or orientation) and
  `techZoom` (zoom or pinch zoom), `outsidePresses` (presses on the field
  outside the answer band), `earlyPresses` (presses before the line
  appeared), `inputMouse` / `inputTouch` / `inputPen` / `inputMixed` (valid
  markings by input), `readyKeyboard` (lines started with Enter or Space),
  `correctedCount` (valid markings moved to the centre of their device
  pixel), `rtMedian`, `mainTrials`, `skipped`, `endedEarly`; the view:
  `devicePixelRatio`, `viewport`, `stageSnapPx` (the largest shift that put
  the field's corner on a whole device pixel), `uiLanguage` (German and
  English runs are pooled: the lines carry no words) and `durationSec`;
  `suspectCount` and `timeoutRate` are 0 (the task's own rule decides who
  is evaluable). Every line is in `trialsMain1` to `trialsMain3` (8 main
  lines each, in their order) and `trialsPractice` (4), separated by `|`,
  each like `2bL:v:131.00:131.50:mm:41.2:1534:0`: the combination (`2b` =
  180 px at midpoint 176; the practice lines `4c` … `5d` = 150 or 210 px at
  152 or 168), the Ready side (`L`, `R`), the outcome (`v` valid, `o` no
  marking within 10 s, `h` page hidden, `g` window size, field or
  orientation changed, `z` zoom changed), the x coordinate in CSS px from
  the field's left edge as reported and as scored (`x` without a marking),
  the input of the marking and of Ready (`m` mouse, `t` touch, `p` pen, `k`
  Enter or Space, `-` none), the line's onset in s since the start, the time
  to the marking in ms (`x` without one; with the marker the time to the
  first press) and the presses outside the band.
  A line's deviation is 100 × (scored x − midpoint) / length. With the
  marker (`marking` `adjust`): `adjustedShare` (valid main markings moved
  before "Confirm", %), `adjustMean` (mean distance from the first press to
  the confirmed marker, % of the line length), `adjustLimit` (markers that
  counted at the 20 s limit) and `adjustLog`, the 24 main lines in their
  order separated by `|`, each like `131.50:2:153`: the first press's x in
  CSS px, the moves of the marker (up to 99) and the time from the first
  press to "Confirm" in hundredths of a second, `!` at the end when the
  limit ended the line, `x` without a first press. With `first` these are
  empty, 0 or blank.
- Predicting the weather from cues (`weather_prediction`): `cueMapping` (the
  symbols of the internal cues 1–4, "circle-triangle-square-plus" = cue 1 is
  the circle; the screen places are always circle, triangle, square, plus
  from left to right) and `sunSide` (the side of the answer Sun) equal the
  `assigned_*` columns; `seed` rebuilds the prepared sequence. `majB1`–`majB4`
  are the choices of the more frequent category per block (percent of the
  answered non-tie trials, `nonTieValidByBlock` / `majCorrectByBlock`; empty
  below 18), `majDelta` block 4 − block 1 (only with `curveEvaluable`),
  `weatherB1`–`weatherB4` / `weatherPct` the hits on the shown weather
  (`weatherHits` of `weatherValid`, ties included; the weather figure needs
  `weatherEvaluable`), `tie0110` / `tie1001` the answers sun | rain | none on
  the two 50/50 combinations. The trials stand in `trialsPractice` and
  `trialsB1`–`trialsB4` (28 each, always the whole prepared block), separated
  by `|`: a main trial reads `3RS812` = the combination as one hex digit
  (8·c1 + 4·c2 + 2·c3 + c4, `1`–`e`; `3` = 0011, cues 3 and 4), the prepared
  weather (`S` sun, `R` rain), then the answer `S` or `R` with the time from
  the cards' onset in ms, `-` no answer within 2.5 s, `x` technically invalid
  (the trial on screen at an interruption) or `.` not shown (the run had
  ended); a practice trial reads `p2RS903` (the star's place 1–4, the
  weather, the answer). Block and place are the string and the position in
  it; the main trial number is (block − 1) × 28 + the position.
- Names and Impressions carries `materialVersion` (`ec-word-de-v1`),
  `valenceOrder` and `namePairs` (as the `assigned_` columns: the valence
  order of the three name pairs, e.g. `PUN` = the pair with Ranu pleasant,
  the next pair unpleasant, the last pair neutral; the partition of the
  names into pairs, e.g. `RT-LM-SV` = Ranu + Tovi, Lefa + Meko, Suna +
  Vepi), `ecKey` (the readable key, e.g.
  `Ranu:P,Tovi:P,Lefa:U,Meko:U,Suna:N,Vepi:N`; P pleasant, U unpleasant, N
  neutral), `uiLanguage`, `orderSeed` (rebuilds every order of the run),
  `complete`, `pairingComplete`, `pairingsShown` (of 48),
  `studyInterrupted` with `interruptReason` (`hidden`, `blur` another
  window, `width`, `zoom`, `pinch`, `orientation`, `stage` the stimulus
  box), `skipped` with `skippedAt` (`start`, `pairings`, `pause`),
  `repeat`, `qualityExclude`, the main value `ecContrast` (`posChange` minus
  `negChange`, scale points from −12 to +12; empty unless all four
  pleasantly and unpleasantly paired names were rated validly before and
  after), `posChange`, `negChange`, `neuChange` (the mean change after
  minus before of the two names of a group, with both valid), `posPre`,
  `posPost`, `negPre`, `negPost` (with the four names), `neuPre`, `neuPost`
  (with both neutral names), `wordPosMean`, `wordNegMean`, `wordNeuMean`
  (a word group's mean with at least 3 of its 4 words rated),
  `attribCorrect`, `attribWrong`, `attribDontKnow`, `attribMissing` (the
  six attribution questions against the own assignment), `timeoutsPre`,
  `timeoutsPost`, `timeoutsWord`, `timeoutsQuestion`,
  `interruptedRatings`, `practiceRating`, `pairingMaxDevMs` and
  `pairingOffCount` (the measured pairing phases: the largest distance from
  the plan and the phases more than 50 ms off; reported, never excluded),
  `viewport` (`390x844@3`: the window and the pixel ratio at the first
  pairing), `pauseSeconds`, `suspectCount` / `timeoutRate` as 0. The logs
  `preLog`, `postLog` (the six names in the order shown), `wordLog` (the
  twelve words) and `questionLog` (the six questions) hold one code per
  item, separated by `|`: the item (a name's initial R T L M S V, or a word
  id: `P1`–`P4` Freude, Freundschaft, Geborgenheit, Fröhlichkeit; `U1`–`U4`
  Streit, Ärger, Ekel, Enttäuschung; `N1`–`N4` Tisch, Ordner, Schalter,
  Behälter), the answer (a rating `-3` to `+3`, `0` without a sign; a
  question's `P`, `U`, `N` or `D` for "don't know"; `t` no answer in time,
  `x` interrupted twice), `r` when the item was shown again after an
  interruption, and after an answer `@` with the time from the onset in ms:
  `R+1@812` is Ranu rated +1 after 812 ms, `Tt` Tovi without an answer in
  time, `P3-2r@1450` Geborgenheit rated −2 after it was shown again.
  `pairingOrder` lists the 48 pairings as the name's initial and the word
  id (`RP2` = Ranu with Freundschaft), the two blocks separated by `|`. A
  missing value is never filled in.
- A Room and Its Objects carries `materialVersion` (`scm-de-own-v1`),
  `sceneForm` (`A` or `B`) and `seenSide` (`left` or `right`; both as the
  `assigned_` columns), `uiLanguage`, `sceneWidthPx` (the frozen picture
  width: 800, 640, 480, 400 or 320 CSS px), `viewport` (the window at the
  start of the picture, e.g. `1366x768`), `sizeCheckDeclines` ("Not
  clearly" answers), `complete`, `mainComparison` (at least 3 answers in
  both missing cells), `fourCells` (at least 3 in every cell), per cell the
  counts `hitTypicalYes` / `hitTypicalN`, `hitUnusualYes` / `hitUnusualN`,
  `faTypicalYes` / `faTypicalN`, `faUnusualYes` / `faUnusualN` (judged seen
  / answered; "hit" = present in the person's picture, "fa" = missing) and
  the rates `hitTypicalPct` … `faUnusualPct` (percent, empty under 3
  answered), the main value `faDiff` (`faTypicalPct` − `faUnusualPct`,
  points; empty without the comparison), `answeredCount`, `timeoutCount`
  and `invalidCount` (of 16), `rtMedian` (a flow check only),
  `parityAnswered` and `parityCorrect` (of the 10 digits; no score),
  `distractorHidden`, `studyInterrupted` with `interruptReason` (`hidden`,
  `blur`, `width`, `zoom`, `pinch`, `orientation`, `stage`, `offscreen`),
  `studyMs` (the measured picture duration), `pauses` (the page hidden
  before the first object or on the Continue page; nothing voided), `repeat`,
  `qualityExclude` (an interrupted picture phase or a repeat), and
  `suspectCount` / `timeoutRate` as 0. `testLog` keeps the frozen order and
  every answer, codes separated by `|`: the object (`T1`–`T8` office-typical:
  Buch, Ordner, Tastatur, Telefon, Tischlampe, Kalender, Briefumschlag,
  Stifthalter; `U1`–`U8` unusual: Taucherflosse, Kochtopf, Boxhandschuh,
  Spielzeugrakete, Geige, Schwimmring, Gartenschaufel, Teddybär; 1–4 are in
  picture A, 5–8 in picture B), `P` present in the person's picture or `A`
  missing, the answer (`Y` Seen, `N` Not seen, `T` no answer within 6 s, `H`
  voided by a hidden page, `B` voided by a window without focus) and, after
  `Y` or `N`, the time from the name's onset in ms: `T3AY812` is the
  keyboard, missing from the picture, judged seen after 812 ms.
- An object and its price (the endowment effect with hypothetical
  valuations) carries `assigned_role` (`sell` or `buy`, the server's
  assignment) after the timestamp, `after_reveal` (the reveal closes its
  data collection) and in the row `role`, `comprehensionPassed`,
  `comprehensionAttempts` (1 or 2), `comprehensionFirstAnswer` /
  `comprehensionSecondAnswer` (the role each answer named: `sell` for the
  lowest selling price, `buy` for the highest buying price), `responseType`
  (`amount`, `above1000`, `neverSell` in the selling role only, `declined`,
  `wouldNotBuy` in the buying role only; empty after a failed role
  question), `priceEur` (the stated amount with two decimals, 0 for
  `wouldNotBuy`, empty for every other answer; never 1000 or 0 in place of a
  missing number) and `priceCents`, `pricedPct` (100 with a price in euros,
  else 0), `invalidEntries` with `invalidOutOfRange` and `invalidFormat` (the
  entries the price field rejected before the answer), `hypotheticalAware`
  (`yes`, `no`, `noAnswer`; empty when the question was not reached),
  `rolePageMs`, `comprehensionMs`, `priceMs`, `awareMs`, `totalMs`,
  `language` and `materialVersion` (`endowment-notebook-de-1` or
  `endowment-notebook-en-1`), `repeat` (a later run of the device in the
  same session run, an extra row) and `suspectCount` / `timeoutRate` as 0.
  A reload between the price and the awareness question, or during the few
  seconds of the closing line, loses that first run (the device's marker is
  set at the price or at the end after a failed role question), and the next
  run is a repeat; after a failed role question that device then stands
  under "Left out" instead of "Role question not passed" (no price either
  way, so the medians do not change).
- Cross Out the Circles has no assigned versions (both fields and the practice
  field are drawn per student from `seed` with `generatorVersion` `ct-gen-1`
  on `geometryVersion` `ct-geom-1`; the layouts are in the row, so nothing
  depends on drawing them again). The settings: `fieldFormat` (`upright`
  for the tall 6 × 10 field or `wide` 10 × 6) and `stimulusSet` (`gapTop` or `closed`); the
  other settings give `generatorVersion` `ct-gen-1c` (closed), `ct-gen-1w`
  (wide) or `ct-gen-1wc` (both) and the wide field `geometryVersion`
  `ct-geom-1w`. With `closed`: `falseLeftGap` and `falseRightGap` (circles
  open on the left and on the right marked without a target, summed over the
  regularly ended fields; blank with `gapTop`). Per main field `f1…` and `f2…`: `End` (`d`
  ended with Done, `t` the 60 s ran out, `h` page hidden, `g` window width,
  field or orientation changed, `z` zoom or pinch zoom changed; empty: not
  reached), and for a regularly ended field (`d` or `t`) `Hits` (different
  targets marked, of 20), `False` (different other circles marked, of 40),
  `RevImm` and `RevDel` (immediate and later revisits), `Outside` (presses in
  the gaps or margins of the field), `Ms` (the time from the onset to Done;
  empty when the time ran out), `OmitL` and `OmitR` (targets left out in the
  left and in the right half, 10 targets each) and `First` (`L`, `R`, or `n`
  for not determinable: the half of the first selected target). `Layout` is
  the field row by row (60 characters, columns 1–6 of row 1 first, in a wide
  field 1–10): `t` open at the top (a target), `u` open at the bottom, `c`
  closed (with `closed`: `t` the closed target, `l` open on the left, `r`
  open on the right), in upper case where the cell was marked. `Log` and `Log2` hold every press in order, six
  characters each with the alphabet `0-9a-zA-Z` (values 0–61): the cell
  (0–59, row × 6 + column; in a wide field row × 10 + column), the x and the y offset from the cell's centre
  plus 24 (whole CSS px: `o` = 0, `0` = −24, `M` = +24), and the time from
  the onset in hundredths of a second (three characters, base 62); a press
  beside the circles carries `~` in front, its cell being the nearest one.
  `a6o02Q` is a press on cell 10 (row 2, column 5), 18 px left of its centre
  at its height, after 1.76 s (2 × 62 + 52 = 176 hundredths); `~a0o02Q`
  would be a press in the gap 24 px left of that centre. The order of the cell
  presses gives the selection path; a first press on a cell is a hit or a
  false mark, a press on the cell of the previous cell press an immediate
  revisit, on another marked cell a later revisit, and presses beside the
  circles never change that order. Presses beyond the two strings are counted
  in `logTruncated` (every score uses all presses). Per person: `validFields`
  (0–2), `hitShare` (two valid fields: the mean of both hit shares in %, the
  headline), `hitShareOne` (exactly one valid field: its hit share, a result
  with its own denominator), `sideIndex` (two valid fields: the mean of the
  two side measures, omitted left − right; positive = more omissions on the
  left), `practice` (hits:false marks:revisits:end of the practice field),
  `inputs` (presses of the main fields by mouse, touch and pen: `m12t0p0`),
  `stageLayout` (`p` field above Done, `l` Done beside the field, `pl` both),
  `outsideRunner` (presses on the page beside the field during a field),
  `blurCount` (another window in front, logged only), `uiLanguage` (German
  and English runs are pooled), `viewport`, `devicePixelRatio`, `skipped`,
  `endedEarly`, `repeat` and `qualityExclude` (a repeated run only),
  `durationSec`; `suspectCount` and `timeoutRate` are 0.
- Words in Colour (`emotional_stroop`): `blockOrder` equals
  `assigned_blockOrder`, the order of the four word sets (`E1-N1-N2-E2`,
  `N1-E1-E2-N2`, `E2-N2-N1-E1`, `N2-E2-E1-N1`; E1 and E2 hold the negative,
  N1 and N2 the neutral words). `language` (`de` or `en`, the device locale
  at the start) and `materialVersion` (`estroop-de-1`, `estroop-en-1`) name
  the word pool; `orderSeed` rebuilds every order of the run. `contrastMs`
  is `negMs` minus `neuMs` (the mean of the two E-block medians minus the
  mean of the two N-block medians, one decimal; empty unless all four blocks
  are evaluable, the reason in `contrastReason`: `skipped`, `aborted`,
  `incomplete`, `blockAccuracy` a block below 18 of 24 correct, `blockRt` a
  block below 12 usable times). `medE1`, `medE2`, `medN1`, `medN2` are the
  block medians by set over the usable times (correct, 200 to 1,800 ms
  inclusive, no interruption). `correctByBlock`, `validByBlock`,
  `wrongByBlock`, `timeoutByBlock`, `fastByBlock` and `technicalByBlock`
  count per block position, `1|2|3|4` in the order shown (correct includes
  a right colour under 200 ms; wrong includes another colour under 200 ms;
  fast counts every answer under 200 ms). `errNegPct` / `errNeuPct`: wrong
  or missing answers over the 48 trials of the category minus its technical
  trials, complete runs only. `techHidden` / `techBlur` count the
  technically invalid trials by cause (page hidden, another window in
  front; a window blur followed by a hidden page within 1 s, as in a tab
  or app switch, counts as page hidden), `earlyPresses` the presses before
  a word, `inputMode` the input of the answers (`key`, `touch`, `mouse`,
  `assistive`, `mixed`);
  `practiceRounds` (rounds started), `practiceCorrect` (correct of 12 per
  finished round, e.g. `7|10`; a round ended early has no entry) and
  `practicePassed`; `skipped` (the colour check), `aborted` with
  `abortPhase` (`practice`, `afterPractice`, `main`, `blockPause`),
  `complete`, `mainTrials` (of 96), `repeat`, `qualityExclude` (a repeat),
  `durationSec` (from the first main trial), `suspectCount` / `timeoutRate`
  as 0. The trials stand in `trialsB1`–`trialsB4` (by position, 24 each) and
  `trialsPractice` (rounds separated by `/`), the codes separated by `|`:
  `3bbc642` = word 3 of the block's set (0–5 in the set's list order, `#`
  for "####"), the colour (`b` blue, `g` green, `o` orange, `v` violet), the
  answer (a colour letter, `-` none), the outcome (`c` correct with a usable
  time, `f` under 200 ms, `w` another colour, `t` no answer within 1.8 s,
  `h` page hidden, `u` another window in front) and the time in ms; a
  planned trial that an ended run never showed reads `1g.`.
- Two Highlighted Words (the emotional attentional blink) has no assigned
  versions (a seeded order per device) and carries `after_reveal` (the
  reveal closes its data collection) and in the row: `t2gE3Pct`, `t2gE8Pct`,
  `t2gN3Pct`, `t2gN8Pct` (the second word correct among the valid trials
  with a correct first word, per cell: E negative-emotional, N neutral, 3 or
  8 the lag; empty without such a trial), `t1E3Pct` … `t1N8Pct` (the first
  word correct over the valid trials), `contrastLag3Pp`, `contrastLag8Pp`
  and `interactionPp` (negative minus neutral at Lag 3 and at Lag 8, and Lag
  3 minus Lag 8, in points; only for an evaluable person), `evaluable` (at
  least 8 valid trials with a correct first word in every cell),
  `effectReason` (`skipped`, `displayTooSlow`, `endedEarly`,
  `tooFewT1Correct`), the per-cell counts `validByCell`, `t1CorrectByCell`,
  `t2GivenT1ByCell`, `t2CorrectByCell`, `technicalByCell`,
  `dontKnowT1ByCell`, `dontKnowT2ByCell`, `timeoutT1ByCell` and
  `timeoutT2ByCell` (always E3|E8|N3|N8; "Don't know" and no answer over the
  valid trials), `mainTrials`, `technicalCount`, `technicalByCause`
  (hidden|geometry|timing), `earlyPresses` (digits and presses on the field
  from the fixation to the first question and presses within 200 ms of the
  second question, all ignored), `blurCount` (window blurs during
  a trial, recorded only), `practiceCorrect` (first|second word, the last
  attempt of each of the 8 practice trials), per segment
  practice|block1|block2 `frameMs`, `framePlan` (`soa,word,blank` frames)
  and `lagPlanMs` (`lag3,lag8` planned ms), `lagMsMedians` (lag3|lag8
  measured), `slowDisplayCount`, `irregularNotices`, `seed`,
  `generatorVersion` (`eab-gen-1`), `language` and `materialVersion`
  (`eab-de-1` or `eab-en-1`), `devicePixelRatio`, `repeat` (a later run of
  the device in the same session run, an extra row), `qualityExclude` (true
  for a repeat) and `suspectCount` / `timeoutRate` as 0. Five codes cover
  the 48 main trials in their order: `trialPlan` (`A5b3|…`: the cell A
  negative Lag 3, B negative Lag 8, C neutral Lag 3, D neutral Lag 8; the
  first word's position 5–7; the second and the first word as base-36 digits
  0–b, the index in the material's list: the negative, the neutral and the
  first-word list in the order of the specification or the English list),
  `answers` (two characters per trial, first then second word: the chosen
  option 1–4 in reading order, 1 top left, 2 top right, 3 bottom left, 4
  bottom right; `d` "Don't know", `t` no answer within 3 s, `x` not asked
  after an interruption), `correctSlots` (the places of the correct options,
  two digits), `validity` (one character per trial: `v` valid, `h` page
  hidden, `g` window size, stage or orientation changed, `z` zoom or pinch
  zoom changed, `f` a frame interval over 1.5 median frames in the stream,
  `w` a word's time, `s` an SOA, `l` the T1–T2 distance more than one median
  frame off) and `lagMs` (the measured T1–T2 onset distance in whole ms, `x`
  without one). The streams, the wrong options and their places follow from
  `seed`, `language` and `generatorVersion`.
- Assigning words quickly (`valence_contingency`): `predictorSplit` (which two
  letter strings announce mostly pleasant words, by the initials of the
  German strings: T TAFEKU = `a`, B BONIVA = `b` (BOGINU in the English
  material), L LUMASE = `c`, R RIPODA = `d`; `TB` = TAFEKU and BONIVA) and
  `keyMapping` (`positiveLeft` = Pleasant on F / left) equal the
  `assigned_*` columns; `language` and `materialVersion`
  (`valence-own-de-v1` / `valence-own-en-v1`) name the words; `seed`
  rebuilds the run. `rtContrast` is the main value (ms; empty unless
  `rtEvaluable`, `rtReason` `tooFew` or `skipped`), `frequentRt` / `rareRt`
  the means of the four medians; `rtByNonword` and `rtCountsByNonword` hold
  per letter string `a;b;c;d` the frequent | rare median and the valid
  correct times behind them (`-` none). `errFrequent`, `errRare`, `errDelta`
  (points; with `errEvaluable`), `errByNonword` / `errCountsByNonword` the
  same per letter string for the error rates and the timely answers.
  `timeoutsFR`, `earlyFR`, `validFR`: blocks 2 and 3, frequent | rare: no
  answer within 1.8 s, answers under 200 ms, technically valid trials.
  `blockRts`: b1 frequent | b1 rare | b2 frequent | b2 rare | b3 frequent |
  b3 rare (pooled medians, `-` below 18 / 6). `technicalCount` with
  `technicalCauses` (hidden | blur | window | timing), `preTargetPresses`,
  `nonwordMsMedian` (the measured letter string alone, planned 250 ms),
  `blockStarts` (seconds after the first main trial), `practiceCorrect` (of
  12), `mainShown`, `complete`, `skipped` with `skipPhase` (`start`,
  `practice`, `practiceEnd`, `block1`–`block3`, `pause`, `questions`),
  `repeat`, `qualityExclude`, `durationSec`; `suspectCount` / `timeoutRate`
  stay 0. `awarenessCorrect` (of 4, coded against the valence each letter
  string actually announced), `awarenessDontKnow`, `awarenessNoAnswer`;
  `awarenessAnswers` in question order, e.g. `cUu1840` = letter string c,
  trained unpleasant, answered unpleasant (`p`, `u`, `d` don't know, `-`
  none) after 1840 ms (`----` none). `rtContrastNamed` / `rtContrastNotNamed`
  (v0.18.17; ms, for the persons in the RT comparison: the mean of the
  per-string differences rare minus frequent of the letter strings whose
  trained category the person named, and of those answered with the other
  category or don't know; no answer counts for neither) with `namedStrings` /
  `notNamedStrings` (of 4, empty unless all four questions were asked).
  `trialsPractice` and `trialsB1`–`trialsB3`
  are 7-character codes without separators (12 and 48 per string; split the
  string every 7 characters): the letter string (`a`–`d`, `x` = XXXX), the
  word (`1`–`3` pleasant: Freude, Glück, Liebe / Joy, Love, Happiness; `4`–`6`
  unpleasant: Ärger, Ekel, Hass / Anger, Disgust, Hate), the state (`c`
  correct, `w` wrong category, `t` no answer within 1.8 s, `e` / `f` under
  200 ms with the right / wrong category, technically invalid `h` hidden page,
  `b` another window, `g` window size or zoom, `m` letter string more than
  50 ms off; `n` not shown; upper case = a rare pairing), then the time from
  the word's onset in 4 digits or `----` (`b5W0712` = BONIVA before Ekel, a
  rare pairing, the wrong category in 712 ms).
- Shapes announce events (`classical_expectancy`): `csPlusShape` (the shape
  that announced the star more often, `circle` or `triangle`) equals the
  `assigned_csPlusShape` column; `seed` rebuilds the prepared sequence and the
  order of the two initial estimates; `materialVersion` is
  `classical-expectancy-de-v1` or `-en-v1` (the same shapes and rules, the
  outcome texts in the device's language) and `uiLanguage` the language.
  `basePlus` / `baseMinus` are the initial estimates (no outcome shown yet;
  empty = no choice within 6 s), `plusS1`–`plusS6` / `minusS1`–`minusS6` the
  section values (the mean of the shape's 4 estimates in a section of 8 trials,
  empty below 3 valid ones), `latePlus` / `lateMinus` the means over trials
  17–32 (empty below 6 valid of 8) and `lateDiff` = CS+ − CS− in points (the
  headline needs `lateEvaluable`: a complete run with both late means; the
  curve needs `curveEvaluable`: all twelve section values). `decreasePlus` /
  `decreaseMinus` = the late mean − the section-6 value (positive when the
  expectation fell). `missingPlus` / `missingMinus` count main trials without
  a choice within the 3 s (never counted as 0), `medianRatingMs` the time from
  the scale to the first choice, `earlyPresses` presses before the scale was
  ready (the first 150 ms included), `laterPresses` the ignored choices after
  the first, `timingFaults` the trials whose cue-to-outcome time (planned
  3,500 ms) or whole length (4,800 ms) was off by more than 50 ms (never an
  exclusion), `dialogGaps` the pauses of the stream by the End task dialog
  (`after:ms`, separated by `|`). The trials stand in `trialsPre` (the two
  practice trials and the two initial estimates) and `trialsA` (trials 1–16),
  `trialsB` (17–32) and `trialsC` (33–48), always the whole prepared sequence,
  separated by `|`: a main trial reads `P170:812` = the role (`P` CS+, `M`
  CS−), the prepared outcome (`1` star, `0` none), then the first choice
  (0–100) and its time in ms from the scale's onset, `-` no choice within the
  3 s, `x` technically invalid (the trial on screen at an interruption) or `.`
  not shown (the run had ended); a trailing `!` marks a timing fault. A
  practice trial reads `p150:1200` (the outcome, the answer), an initial
  estimate `bcP40:2100` (`c` circle or `t` triangle, its role, the answer).
  `abortPhase` of an ended run: `start`, `practice`, `practiceDone`,
  `baseline`, `mainReady` or `main`; `interruptReason` `hidden`, `blur`,
  `width`, `zoom` or `pinch` with `interruptTrial` (1–48).
  `quality_completedTrials` counts the main trials shown (48 in a complete
  run); the practice trials and the initial estimates are not counted.
- Points for Actions (`operant_fixed_schedules`): `scheduleOrder` (the rules of
  rounds 1–4, `FR-FI-FI-FR` or `FI-FR-FR-FI`) and `circleSchedule` (the rule of
  the circle; the square has the other) equal the `assigned_*` columns;
  `inputMode` is `keyboard` (space bar) or `pointer` (mouse/touch),
  `inputChanges` counts the changes before the main rounds, `practicePresses`
  the presses of the last complete practice (not scored). Per round 1–4,
  separated by `|`: `blockStatus` (`c` complete, `h` page hidden or left, `b`
  another window in front, `s` the device paused, `v` window size, zoom or
  orientation changed, `a` ended early in this round, `n` not run; a trailing
  `*`: more presses than the stored times hold), `pressesByBlock`,
  `pointsByBlock`, `segments` (presses per 15-s segment, `a,b,c,d,e`) and
  `blockTimes` (active start and end in ms after "Start the main rounds").
  `rateFR` / `rateFI` are the presses of the rule's two complete rounds per
  minute (n / 150 s × 60) and `rateDiff` = FR − FI (only with four complete
  rounds); `pointsPerMinFR` / `pointsPerMinFI`, `pointsPerPressFR` /
  `pointsPerPressFI` (empty at 0 presses), `prpMedianFR` / `prpMedianFI` (the
  median ms from a point to the next press, from 3 complete intervals) and
  `prpCounts` (complete | censored, FR then FI); `discards` = held-space-bar
  repeats | extra fingers | presses in the countdown or at 75 s or later |
  presses of the other input. The accepted press times of round k stand in
  `tB{k}a`, `tB{k}b`, `tB{k}c` (read them as one string): centiseconds since
  the round's active start as differences to the previous press (the first to
  0) in base 62 (`0`–`9`, `A`–`Z`, `a`–`z` = 0–61), `_` and two characters for
  62–3,843 cs, `~` and three characters beyond; the running sum × 10 gives ms
  (± 5 ms). FR points are every 8th press; `fiPts` lists per round the numbers
  of the presses that earned an FI point (`3,9,15`, empty for FR rounds).
  `abortPhase` of a run ended early: `choose`, `practice` (anywhere in the
  practice), `mainIntro`, `countdown`, `round` (inside a main round's 75 s:
  the methods row "during a round") or `pause`; once the last round is over
  there is no "End early", and the run counts as finished.
- Moving words (the approach–avoidance word zoom adaptation) carries
  `assigned_ruleOrder` (`AB`: rule A — positive words closer, negative words
  away — in section 1 and rule B in section 2; `BA` the other way round),
  repeated in the summary as `ruleOrder`. Since task version 2.0 the fields
  and keys mean the same for everyone (the upper field or O / E moves a word
  away, the lower field or M / C brings it closer), so the
  `assigned_approachSide` and `approachSide` of version 1.0 are gone; the
  summary carries `framePx` instead (the side of the frame in CSS pixels,
  220 to 480). PA means a positive word
  brought closer, PV a positive word moved away, NA a negative word brought
  closer, NV a negative word moved away. The values: `delta` (the personal
  contrast I − C in ms; empty unless the contrast is valid, and
  `contrastReason` says why: `practiceFailedA` / `practiceFailedB` for two
  practice attempts under rule A / B with fewer than 6 correct answers,
  `incomplete`, `tooFewInCell` for fewer than 16 usable times in a cell),
  `validContrast`, `cRt` = (PA + NV) / 2 (the matching rule) and `iRt` =
  (PV + NA) / 2, the cell medians `paRt`, `pvRt`, `naRt`, `nvRt` (usable
  times: technically valid, correct first answers from 200 to 2000 ms after
  the word's onset, whole ms) and the accuracies `paAcc` … `nvAcc` (correct
  first answers over the technically valid main trials of the cell, percent;
  a correct answer counts whatever its time, also under 200 ms or over
  2000 ms). The per-cell pipes, always in the order PA|PV|NA|NV: `usableByCell`
  (the number of usable times; `rtByCell` up to v0.33.0), `correctByCell`, `wrongByCell` (the other movement from
  200 ms on), `timeoutByCell` (an answer later than 2000 ms, correct or wrong; in
  version 1.0: no answer within 1.5 s), `fastByCell` (an
  answer under 200 ms, correct or wrong) and `technicalByCell`. Further:
  `complete` (all 128 main trials), `mainTrials`, `technicalCount` with
  `invalidHidden` (page hidden or window blur), `invalidGeometry` (window
  width, zoom, pinch zoom, orientation or the frame area), `invalidTiming` (a
  fixation or zoom more than 50 ms off its plan) and
  `invalidInputSwitch` (an answer with another input than the previous
  one), `earlyPresses` (presses during the fixation cross, ignored),
  `practiceA` / `practiceB` (correct first answers per practice attempt
  under rule A / B, e.g. `5|7`; empty when not reached), `inputMode` (`key`,
  `touch`, `mouse`, `pen` or `mixed` over the main answers; an activation by
  assistive technology counts with the keys), `fixationMsMedian`,
  `zoomMsMedian`, `frameMs`, `pauses`, `language` and `materialVersion`
  (`aaz-de-own-v1` or `aaz-en-own-v1`: the device language at the start
  decides), `generatorVersion` (`aaz-gen-1`) with `seed` (the word orders
  follow from both), `repeat` / `qualityExclude` and `suspectCount` /
  `timeoutRate` as 0 (the task's own rules decide). The compact codes:
  `trialsBlock1` and `trialsBlock2` hold the 64 main trials of each section
  in order, 6 characters per trial without separators (split the cell every
  6 characters): the main word as one hexadecimal digit (`0`–`7` the
  positive words, `8`–`f` the negative ones, in the material's order:
  German Freude, Liebe, Glück, Erfolg, Geschenk, Frieden, Lachen, Hoffnung,
  Schmerz, Hass, Angst, Unfall, Verlust, Krankheit, Betrug, Trauer; English
  Joy, Love, Happiness, Success, Peace, Laughter, Hope, Kindness, Pain,
  Hatred, Fear, Accident, Loss, Illness, Betrayal, Grief), the movement
  chosen (`a` bring closer, `v` move away, `x` none; upper case `A`, `V`,
  `X` for a technically invalid trial) and the time from the word's onset
  in four digits (`0000`–`9999`, a longer time is written as `9999`; `----`
  without an answer, which only an interrupted trial has): `3a0612` is
  main word 3 brought closer after 612 ms. Whether a movement was correct
  follows from the section's rule and the word's valence. `technicalCodes`
  holds one character per main trial (section 1, then section 2): `.`
  technically valid, `h` page hidden, `b` window blur, `g` window width,
  frame area or orientation changed, `z` zoom or pinch zoom changed, `t` a
  timing deviation, `i` another input than the previous answer.
  `after_reveal` is filled as for the other tasks whose reveal closes the
  data collection.
- Remembering a word list (emotional word memory) carries
  `assigned_offset` and `offset` (the joint cyclic offset of the three word
  pools, `0`–`11`), `language` (`de` or `en`: the device's language at the
  start decides the pool) with `materialVersion` (`ewm-de-own-v1` or
  `ewm-en-own-v1`) and `generatorVersion` (`ewm-list-1`), `orderSeed` and
  `blockPerms` (twelve digits `0`–`5` separated by `|`, one per triplet of
  the list: 0 negative–tool–mixed, 1 negative–mixed–tool, 2
  tool–negative–mixed, 3 tool–mixed–negative, 4 mixed–negative–tool, 5
  mixed–tool–negative; triplet b holds word (b + offset) mod 12 of each
  pool, so the list follows from `offset`, `orderSeed` and the material),
  `negRecalled`, `toolRecalled`, `mixedRecalled` (0–12),
  `negPct`, `toolPct`, `mixedPct` (k / 12 × 100), `diffNegTool` (the main
  contrast), `diffNegMixed` and `diffToolMixed` (the descriptive
  comparisons; points), `hitsBase` (`1|0|…`: 36 values in the pool's base
  order, N1–N12 negative, T1–T12 tools, M1–M12 mixed), `entries` (every
  accepted entry in its order: `h` a hit with its base position 1–36, `i` a
  practice word, `u` an unknown word, then `@` and the seconds since the
  recall began, e.g. `h14@6.2|u@9.8`; no typed text is ever sent),
  `entryCount`, `unknownEntries`, `practiceWordEntries`, `repetitions`
  (refused second entries of a word), `invalidRemainder` (several words left
  in the field at the end), `recallMs` (the actual duration),
  `recallEndedEarly`, `recallConfirmed`, `recallHiddenCount` (the page hidden
  during the recall, recorded only), `parityAnswered` and `parityCorrect` (of
  the ten digits; no score), `studyComplete`, `studyInterrupted` with
  `interruptPhase` (`fixation`, `list`, `digits`) and `interruptReason`
  (`hidden`, or `timing`: a word or a digit the schedule passed without
  showing it), `wordsShown`, `studyWordMsMedian` and `studyOnsetDriftMs`
  (the measured timing of the list), `blurCount`, `endPauses` ("End task"
  opened during the list or the digits and then continued: they waited at a
  word or digit boundary, the run stays valid), `complete`, `skipped`,
  `aborted` with `abortPhase`, `repeat`,
  `qualityExclude` (an interrupted list or digit task, or a repeat) and
  `suspectCount` / `timeoutRate` as 0; `after_reveal` marks a run that
  arrived after the reveal.
- Two Words and a Dot has no assigned versions (one seed per run: `seed`,
  `generatorVersion` `edp-gen-1`); `language` and `materialVersion`
  (`dot-probe-de-1`, `dot-probe-en-1`) name the word pool, which the device
  language chose. The values: `dotProbeD` (incongruent minus congruent in
  ms, from the pooled combinations; empty below 16 valid correct answers in
  a combination, and `effectReason` says why: `skipped`, `endedEarly`,
  `tooFewTrials`), `congruentRt` / `incongruentRt` (each the mean of its two
  side medians), `d1` / `d2` and `baseRt1` / `baseRt2` (per block, at least 8
  per combination and block; the overall D is not their mean),
  `cellMedians` / `cellCounts` (the four combinations in the order eLpL |
  eRpR | eLpR | eRpL: e = the emotional word's side, p = the dot's side, so
  the first two are congruent), `cellMediansByBlock` / `cellCountsByBlock`
  (the same, "block 1/block 2"), `accCongruentPct` / `accIncongruentPct`
  (correct over correct, wrong and missing; premature answers left out),
  the counts `mainTrials`, `correctCount`, `errorCount`, `timeoutCount`,
  `prematureCount`, `technicalCount`, `statusCongruent` /
  `statusIncongruent` (correct | error | timeout | premature | technical),
  `technicalByReason` (hidden page | window or orientation | zoom or pinch
  zoom | a long frame from the cross to the dot | the word pair a frame off
  its plan | the dot's first frame long), `earlyPresses` (presses during the
  cross and the words), `windowBlurs` (counted only), `practiceCorrect`,
  `frameMs` and `framePlan` (practice | block 1 | block 2; the median frame
  and the planned "fixation,words" frames), `wordMsMedians` (the measured
  word-pair duration per block), `inputMethods` (answers by key | mouse |
  touch | pen | assistive technology), `skipped`, `endedEarly` with
  `abortPhase`, `repeat` / `qualityExclude` and `suspectCount` /
  `timeoutRate` as 0. Every main trial is rebuilt from three strings per
  block: `trialPlan1` / `trialPlan2` (3 characters per trial: the pair's
  letter A–L in the material's order, the emotional word's side L or R, the
  dot at the emotional E or the neutral N word), `status1` / `status2` (one
  character per trial: c correct, e wrong side, p premature under 150 ms, t
  no answer within 1.5 s, h page hidden, g window width, field or
  orientation changed, z zoom or pinch zoom changed, f a frame over 1.5
  median frames from the cross to the dot, d the word pair more than a
  frame off its plan, i the dot's first frame over 1.5 median frames, or
  an answer or the time limit before the dot's second frame came later than
  that) and
  `rt1` / `rt2` (whole ms from the dot's frame for c, e and p, x otherwise,
  separated by `|`). To recompute D, take per combination the median of the
  `rt` values with status c, average the first two combinations and the last
  two, and subtract. `after_reveal` is filled as for the other tasks whose
  reveal closes the data collection.
- Is the Face There? (`emotional_face_search`): `blockOrder` (`FAAF` or
  `AFFA`: the searched face of blocks 1–4, F the friendly-looking, A the
  angry-looking symbol) and `presentKey` (`F` = "Present" on F / the left
  field, `J` = on J / the right field) equal the `assigned_*` columns; `seed`,
  `generatorVersion` `efs-gen-1` and `materialVersion` `efs-faces-1` rebuild
  the plan; both interface languages are pooled (`uiLanguage`). The values:
  `rtF4`, `rtF8`, `rtA4`, `rtA8` (medians in ms of the correct, technically
  valid answers of 150–3,000 ms with the target present, per searched face
  and set size; empty under 5 such answers), `diff4` / `diff8` (friendly
  minus angry; positive = the angry-looking symbol was found faster),
  `searchDiff` (their mean, only with `rtComplete`), `rtCounts` (the correct
  valid answers behind the medians: present F4 | F8 | A4 | A8, then absent
  F4 | F8 | A4 | A8), `rtAbsent` (the medians without the target, F4 | F8 |
  A4 | A8, `x` under 5), `accByCell` (percent correct per cell, PF4 | PF8 |
  PA4 | PA8 | AF4 | AF8 | AA4 | AA8 — P present, A absent, then the face and
  the set size; `x` under 6 valid trials) with `accComplete`,
  `eligibleByCell` / `correctByCell` (the technically valid, not premature
  trials and the correct ones, same order), `missesByCell` ("Absent" with
  the target there) and `falseAlarmsByCell` ("Present" without it), both
  F4 | F8 | A4 | A8, `timeoutsByCell` (accuracy order), `prematureCount`
  (under 150 ms, never scored), `technicalCount` with `invalidHidden`,
  `invalidGeometry` and `invalidDraw`, `earlyPresses` (presses before a
  field, ignored), `blurCount` (trials during which the window lost the
  focus; recorded only), `mainTrials`, `ratingFriendly` / `ratingAngry`
  (1–5, empty when skipped) and `ratingOrder` (`FA` or `AF`), `frameMs`
  (practice | block 1 … block 4), `skipped`, `skipPhase` (`start`,
  `practice`, `block1`–`block4` for the part the run would have continued
  with, `ratings` when all 64 trials were done and only the optional
  ratings were left), `endedEarly` (skipped with 1–63 main trials),
  `repeat` / `qualityExclude` (a second run on the same device in the
  session run) and `suspectCount` / `timeoutRate` as 0. The compact codes:
  `trialPlan` holds two characters per main trial in order (64, fewer after
  an early end): the pattern (`E` the even places 0, 2, 4, 6; `O` the odd
  places; `A` all eight, set size 8) and the target's place `0`–`7` (0 at
  the top, clockwise) or `-` without the target; trials 1–16 are block 1
  and so on, the block's face follows from `blockOrder`. `responses` has one
  character per trial (`P` "Present", `N` "Absent", `x` none), `validity` one
  character per trial (`v` a valid answer, `p` premature, `t` no answer
  within 3 s, `h` page in the background, `g` window size, zoom,
  orientation or the field changed, `d` the field not completely drawn or
  its first frame stalled), `responseTimes` the ms from the field's onset
  separated by `|` (`x` without an answer). `practiceCodes`: the 8 practice
  trials separated by `|`, five characters each (the face `F`/`A`, the
  pattern, the place, the response, the validity). `after_reveal` is filled
  as for the other tasks whose reveal closes the data collection.
- Four Decks (`four_deck_learning`): `deckOrder` (the types A–D at the
  positions 1–4 from left to right, `CADB` = deck 1 has type C, deck 2
  type A, …) equals `assigned_deckOrder`; `seed` with `scheduleVersion`
  (`four-decks-sched-1`) rebuilds the loss schedules; `materialVersion`
  (`four-decks-own-v1`) and `uiLanguage` name the material and the
  interface language. `choices`, `types` and `lossSeq` hold one character
  per decision in its order, each block of 20 closed by `|` (a complete
  run: 105 characters): `choices` the chosen position 1–4, `types` the type
  A–D behind it, `lossSeq` `1` = an extra loss at that draw, `0` = none; a
  run ended early stops after its last decision, its last block closed by
  `|` too, so a spreadsheet keeps every string as text (leading zeros
  included); remove the `|` to decode. `nA`–`nD` are the choices per
  type (of 100 = percent), `cdB1`–`cdB5` the choices from C and D per
  block and `pctB1`–`pctB5` their share (× 5; empty for a block without
  all 20 decisions), `learnDelta` = `pctB5` − `pctB1` in percentage points
  and `netScore` = (C + D) − (A + B) (complete runs only), `finalPoints` =
  2,000 + `totalGain` − `totalLoss`, `lossCount` the draws with an extra
  loss, `switches` the changes of position between consecutive decisions,
  `medianChoiceMs` the median choice time (a description only),
  `durationSec` the seconds from “Start 100 decisions” to the end of the
  run (the time of a reload included), `decisions` the decisions made,
  `abortPhase` where a run was ended (`start`, `practice`, `transition`,
  `main`), `resumeCount` the continuations after a reload,
  `feedbackPauses` a hidden page or another window during a feedback
  (shown again in full), `choiceInterruptions` the same during a choice
  (only counted; a reload counts in `resumeCount` only) and `pausePrompts`
  the pause lines after 30 s without a choice (at most one per
  decision, a reload included).
- Similar shapes, similar expectations (`discrimination_generalization`):
  `csPlusSize` (`small` = the 40-px circle is followed by the star, `large` =
  the 130-px circle) equals `assigned_csPlusSize`; `seed` rebuilds the
  prepared sequence; `materialVersion` (`generalization-circle-de-v1` or
  `-en-v1`, the same circles) and `uiLanguage` name the interface.
  `criterionStatus` (`reached`, `notReached`, `undeterminable`; empty without
  a complete learning phase) comes from `lateCsPlusMean` / `lateCsMinusMean`,
  the mean ratings after the circle with and without the star in the last 8
  learning trials (empty below 3 valid ratings; `lateValid` = their valid
  counts, "4|4"): reached at least 70 and at most 30. `d0`–`d6` are the mean
  test ratings (0–100) per canonical distance, 0 = the person's own circle
  with the star, 6 = the other trained circle (with `large` the physical order
  is mirrored: 130 px = 0, 115 px = 1 … 40 px = 6; 85 px is always 3), each
  from at least 3 of its 4 ratings (`validByDistance`), only for a complete
  test; `curveComplete` = all seven; `nearMean` = the mean of `d1` and `d2`,
  `farMean` = the mean of `d4` and `d5`, `transferContrast` = near − far in
  points (only with `curveComplete`, the headline of the persons with
  `criterionStatus` reached). `trainingComplete`, `testComplete`, `skipped`
  (ended before the first learning trial), `aborted` with `abortPhase`
  (`start`, `practice`, `learnIntro`, `training`, `transition`, `test`),
  `interrupted` with `interruptPhase`, `interruptReason` (`hidden`, `blur`,
  `width`, `zoom`, `pinch`, `orientation`, `stage`) and `interruptTrial` (the
  trial on screen within its phase; 0 = at the test's start when the zoom had
  changed since the learning phase; after an end dialog the next, unshown
  trial); `qualityExclude` for skipped and repeated runs and for an incomplete
  learning phase (a run ended or interrupted after the learning phase keeps
  its learning status in the share and is in no curve). `missingTraining` /
  `missingTest` count ratings without a choice in time (never 0 %),
  `laterPresses` the ignored further presses in the learning phase,
  `earlyPresses` the presses before the scale, `maxTimingDevMs` and
  `timingFaults` the timing (recorded only), `viewport` the window at the
  start of the learning phase ("1280x720@1.25": CSS px and the device pixel
  ratio). The trials stand in `trialsPractice`, `trialsTraining` (32) and
  `trialsTest` (28), always the whole prepared sequence, separated by `|`: a
  learning trial reads `06n81234+2` = the physical index (`0` = 40 px … `6` =
  130 px), the distance, the prepared outcome (`s` star, `n` none), then the
  rating as one character (`0`–`9` = 0–90 %, `A` = 100 %) with the time from
  the scale's onset in ms and, after `+`, the ignored further presses; `-` no
  choice within the 3 s, `x` technically invalid (the trial on screen at an
  interruption) or `.` not shown. A test question reads `42A1520` (physical
  index, distance, rating and time, or `-`, `x`, `.`), a practice trial
  `qs5900` (`q` the square, the outcome, the rating). Sections are 8 learning
  trials and 7 test questions in a row.
- Remembering word pairs (proactive and retroactive interference) carries
  `assigned_pairRotation` and `pairRotation` (`0`–`3`: at level r the set Sj
  of units 01–05, 06–10, 11–15, 16–20 takes role (j + r) mod 4 of L1Ü, L1K,
  L2Ü, L2K), `language` (`de` or `en`: the device's language at the start
  decides the pool) with `materialVersion` (`pai-de-1` or `pai-en-1`),
  `seed` (the plan's seed), `l1ControlPct`, `l1OverlapPct`, `l2ControlPct`,
  `l2OverlapPct` (right answers over the cell's valid questions, %; empty
  under four valid), `riDiff` (L1K − L1Ü) and `piDiff` (L2K − L2Ü) in points
  with `riDiffExact` / `piDiffExact` (exact answers only), `validCounts` and
  `correctCounts` (`v|v|v|v` in the order L1K|L1Ü|L2K|L2Ü), `otherListL1` /
  `otherListL2` (the other list's word in L1Ü / L2Ü), `shownWordEntries`,
  `omissions` (no answer: "Don’t know" or nothing scorable at the time-out),
  `timeouts`, `unknownEntries`, `fuzzyHits` (right only through the typo
  pass), `remainders` (several words in the field at the time-out),
  `practiceCorrect` (0–2), `noticedRepeat` (`yes`, `no`, `unsure` or empty),
  `testCodes` (the 20 questions in test order, separated by `|`, each
  `<cell><unit>.<code>.<time>`: cell A = L1K, B = L1Ü, C = L2K, D = L2Ü; unit
  01–20 as in the pool's table; code c right, f right with one typo, o the
  other list's word, w another word shown in the run, u any other word or an
  ambiguous typo, n "Don’t know", t nothing scorable at the time-out, h a
  question interrupted by a hidden page (in no denominator); time in whole
  deciseconds from the cue (rounded down, so an answer reads 0–119), `x` at
  the time-out, `-` for h; e.g.
  `B07.o.64`, `C12.t.x`, `A03.h.-`), `studyCodes` (`1:` and the 15 unit
  numbers of the first list in their order, `;2:` and those of the second; a
  unit carries `!` when the page was hidden while it was shown, else `~` when
  it came more than 0.5 s late or stayed more than 0.5 s too long),
  `technicalQuestions`, `blurCount`, `endPauses` ("End task" pressed during
  a pair or a question of the lists or the test blocks and then continued:
  its dialog opened after that pair or question, the run stays valid; not
  counted in the practice), `breakMs` (the break between the lists),
  `medianAnswerMs`, `pairMsMedian` and `onsetDriftMs` (the measured timing),
  `durationSec`, `complete`, `skipped`, `aborted` with `abortPhase`
  (`practice`, `list1`, `break`, `list2`, `test1`, `test2`: the part in which
  "End task" was pressed), `studyInterrupted` with `interruptPhase` (`list1`,
  `list2`), `repeat`, `noEntries`, `qualityExclude` and `suspectCount` /
  `timeoutRate` as 0. A plural with one added letter (Kutschen, Peanuts)
  counts as right through the typo pass; plurals with two letters or an
  umlaut (Sanduhren, Rucksäcke, Tomatoes) count as u, in both pools alike. No
  typed text is ever sent.
- Categories and examples (retrieval-induced forgetting) carries
  `assigned_listVersion` and `listVersion` (`A1`, `A2`, `B1`, `B2`: the
  letter names the practised half of the categories, A = categories 1, 3, 5
  and B = 2, 4, 6, the digit the practised set of words, 1 = words a, b and
  2 = c, d), `language` (`de` or `en`: the device's language at the start
  decides the pool) with `materialVersion` (`rif-de-2` or `rif-en-2` since
  v0.20.9, task version 1.1; `rif-de-1` or `rif-en-1` in the sessions of
  1.0, whose word table shows the ten replaced words in rows of their own,
  right after the words that replaced them (since v0.21.0); a summary of 1.1
  with `rif-de-1` or `rif-en-1` comes from a page opened before the update
  and stays out of the comparison as "earlier word list"),
  and `seed` (one seed per run fixes the whole plan). The roles: in version A1
  the practised words (Rp+) are half A, set 1, the unpractised words of the
  practised categories (Rp−) half A, set 2, their comparison words (Nrp−)
  half B, set 2, and the comparison words of Rp+ (Nrp+) half B, set 1 (A2,
  B1 and B2 alike). `rpPlusPct`, `nrpPlusPct`, `rpMinusPct` and
  `nrpMinusPct` are the shares recalled (codes `c` and `f`) over the valid
  questions of each condition (every code but `h`); `rifPoints` =
  `nrpMinusPct` − `rpMinusPct` (the headline) and `facilitationPoints` =
  `rpPlusPct` − `nrpPlusPct` (the practice benefit), both from the
  unrounded shares; `validRpPlus` … `validNrpMinus` count the valid
  questions (0–6). `interimCorrectPct` and `interimRound1Pct` …
  `interimRound3Pct` are the interim quiz's shares, `interimAnswered` and
  `testAnswered` the questions with a scored word (codes `c`, `f`, `w`,
  `u`), `testTimeouts` the final questions that ran out of time (`t`),
  `fuzzyHits` and `otherStudiedWords` the codes `f` and `w` of both quizzes,
  `medianTestRtMs` the median time of the final answers sent with Enter or
  "Next", `remainders` several words or more than 40 characters at a
  time-out and `discardedKeys` the input in the gaps (both quizzes).
  `studyOrder` lists the 24 item ids in the order of the pairs (`1a` … `6d`:
  the category number and the word letter, the same in both pools; 48
  characters). `trialsInterim` (18 questions) and `trialsTest` (24;
  questions 1–12 are part 1) hold five characters per question: the item
  id, the code (`c` correct: the word or a plural, typed in full or as the
  rest after the letters shown; `f` correct by the typo rule: one letter
  more, missing or changed, or two neighbouring letters swapped, against the
  word or a plural of at least five letters, when no other word of the run
  is that close; `w` another word shown in the run, a studied or a practice
  word; `u` any other single word; `n` an empty submit; `t` time out
  without a scorable word, also several words at the limit; `h` the page in
  the background; `o` never occurs here) and the answer time in tenths of a
  second from the cue onset (floored; `70` or `80` at the limit; `--` for
  `h`), e.g. `3cf51`. A single word typed but not sent counts at the limit.
  No typed text is ever sent. `complete`, `skipped`, `aborted` with
  `abortPhase` (`practice`, `study`, `interim`, `distractor`, `test`),
  `repeat`, `studyInterrupted` with `interruptPhase` (`study`, `interim`),
  `hiddenCount`, `blurCount`, `endPauses`, `distractorAnswered` /
  `distractorCorrect` (of 10, no score), `studyPairMsMedian`,
  `studyOnsetDriftMs`, `durationSec` and
  `practiceCorrect` (the two sample questions) follow; `qualityExclude`
  marks every run outside the comparison (a repeat, a skip, an end, an
  interrupted study or interim quiz, a quiz without any answer, fewer than 5
  valid questions in Rp− or Nrp−). `after_reveal` is filled as for the
  other tasks whose reveal closes the data collection.
- Four cards, one rule (`wason_selection`) assigns nothing: everyone solves
  the letter rule, then the drinks rule. `language` and `materialVersion`
  (`wason-de-1` or `wason-en-1`, the same cards and roles) and `uiLanguage`
  name the interface at the start; `seed` rebuilds both card orders.
  `letterOrder` / `drinkOrder` are the four roles in screen order, positions
  1–4 in reading order (`P` = E or "drinking beer", `NP` = K or "drinking
  cola", `Q` = 4 or "25 years old", `NQ` = 7 or "15 years old"; "Q,P,NQ,NP"
  read 4, E, 7, K). Per rule (`letter…`, `drink…`): `Cards` the chosen roles
  in the canonical order joined by "+" ("P+NQ"; empty when skipped), `Pattern`
  (`pNotQ` = exactly P and NQ, `pQ`, `pOnly`, `pQNotQ`, `all`, `other` = any
  other selection), `Correct` (100 for `pNotQ`, else 0; empty when skipped),
  `P`, `NotP`, `Q`, `NotQ` (100 when that card was chosen, else 0), `Status`
  (`answered`, `skipped`, or `pageLeft` = saved, but the page was hidden for
  5 s or more in total during that problem), `Valid` (`letterValid` =
  answered; `drinkValid` = answered and the page hidden for less than 5 s
  during problem 1), `Ms` (from the cards' first frame to Save or Skip),
  `Changes` (card toggles) and `Blurs` (switches to another window), all
  descriptive only; `HiddenMs` (the time the page was hidden while the
  problem was shown, a phone's screen lock in full), which decides `pageLeft`.
  `bothValid`; `contentDifference` = drinks minus letters (−100, 0 or 100 when
  both count); `familiarity` (`yes`, `no`, `unsure`, `skipped`);
  `deviceSeenBefore` (the device had shown the cards before, in any session or
  on /try within a year; descriptive only); `wakeLockApi` (the browser offered
  the screen wake lock); `complete` (both problems saved); `skipped` (nothing
  answered at all); `repeat` and `qualityExclude` (a repeat); `suspectCount` /
  `timeoutRate` as 0.
- Shape and Arrow has no assigned versions (one seed per run: `seed`,
  `generatorVersion` `prp-gen-1`; `materialVersion` `prp-visual-1`;
  `uiLanguage` de or en, both pooled). The values: `prpEffect` (the median
  RT2 at 50 ms minus at 950 ms in whole ms, RT2 counted from the arrow's
  frame), `rt1Effect` (the same for the shape) and `rt2Drop` (RT2 at 50 ms
  minus at 350 ms), all three only for a complete run (not skipped, not
  ended early, at least 8 valid trials at every SOA; else empty, never 0);
  `rt1Soa50` … `rt1Soa950` and `rt2Soa50` … `rt2Soa950` (the medians of the
  valid trials per SOA, empty below 8); `validBySoa` (valid trials per SOA,
  50 | 350 | 650 | 950); `accT1Pct` (correct shape answers among the trials
  with a shape answer, without the technical, too-early and order trials),
  `accT2Pct` (correct arrow answers among the trials with both answers in
  the right order, without the technical and too-early trials), `accBySoa`
  ("shape/arrow" per SOA in whole %); `groupedPct` and `groupedBySoa` (g /
  (v + g): a lower bound of grouping); `orderErrorCount`; `iriSoa50` (the
  median time from the shape answer to the arrow answer in the valid 50-ms
  trials); `statusBySoa` (per SOA the counts v | 1 | 2 | b | o | g | s | a |
  e | t, t = every technical cause, the four SOAs separated by `;`);
  `mainTrials`; `earlyPresses` (presses during the fixation),
  `extraPresses` (further shape presses after the first), `windowBlurs`
  (outside a trial, counted only); `practiceCorrect` (fully correct practice
  trials, round 1 | round 2, x for a round that did not run); `frameMs` and
  `soaFrames` (practice | block 1 | block 2: the median frame of the part's
  last measurement and its planned frames of the four SOAs); `soaMeasuredMedians`
  (the median measured SOA per level); `technicalByCause` (page hidden |
  window change | window size, zoom, pinch zoom or orientation | irregular
  frames in the shape phase); `inputMethods` (main-part answers by key |
  touch | mouse | pen | assistive technology); `devicePixelRatio`,
  `durationSec`; `skipped`, `endedEarly` with `abortPhase` (practice,
  block1, pause, block2), `repeat`, `qualityExclude` (a repeat, a skipped or
  an ended run, or more than half of the main-part answers by mouse or pen;
  touch is no pointer) and `suspectCount` / `timeoutRate` as 0. Every main
  trial is a token in `trials1` … `trials5` (16 per string in presentation
  order, separated by `;`; `trialsPractice` holds the last practice round):
  `<i><f><p><a1><a2><st><m1><m2>.<rt1>.<rt2>.<soa>` = the SOA index 0–3
  (50, 350, 650, 950 ms), the shape c (circle) or s (square), the arrow l or
  r, the shape answer d, f or - (none), the arrow key j, k or - (the second
  answer, or the key that ended the trial as o or a), the status, the input
  of each answer (k key, t touch, m mouse, p pen, x assistive technology, -
  none), then RT1 from the shape's frame, RT2 from the arrow's frame (only
  for a press from it on) and the measured SOA, in whole ms (x when missing;
  capped at 9999). The statuses: v valid, 1 wrong shape key, 2 wrong arrow
  key, b both wrong, o the arrow before the shape, g both correct but less
  than 100 ms apart, s too slow (no answer pair within 3 s of the arrow, or
  RT1 over 2.5 s), a too early (RT1 or RT2 under 150 ms, or an arrow key
  after the shape answer but before the arrow), e both answers by mouse or
  pen, h page hidden, w window change, z window size, zoom, pinch zoom,
  orientation or field changed, u irregular frames in the shape phase. A
  trial is key-arrow compatible for circle + left and square + right (f
  and p). To recompute the PRP effect, take per SOA the median RT2 of the
  tokens with status v (at least 8) and subtract the 950-ms median from the
  50-ms one. `after_reveal` is filled as for the other tasks whose reveal
  closes the data collection.
- Which Way Does the Arrow Point? (`habituation_sensitisation`):
  `standardShape` (`disc` = the disc at the four corners is the repeated
  shape A and the plus at the four sides the new shape B of part 2; `cross` =
  the other way round) equals `assigned_standardShape`; `eventOrder`
  (`smallFirst` = k-g-g-k-k-g-g-k, `largeFirst` = g-k-k-g-g-k-k-g; k = the small
  pale, g = the large dark square before a window of part 3) equals
  `assigned_eventOrder`; `seed` with `generatorVersion` `hs-gen-1` rebuilds the
  whole plan; `materialVersion` `hs-shapes-1` (both interface languages) and
  `uiLanguage`. `display` = the refresh rate per measurement (practice | part
  1 | part 2 | part 3), the window at the start of part 1 and the pixel ratio
  ("60|60|60|60;1280x720;1.25"); `durationSec` from Start practice to the end.
  `skipped`, `aborted` with `abortPhase` (`practice`, `part1`, `pause1`,
  `part2`, `pause2`, `part3`, `question`), `repeat` (a second start on the
  device in the session run), `qualityExclude` with `qualityReason` (`repeat`,
  or `accuracy`: under 75 % correct with at least 48 trials that were not
  technically disturbed), `seenBefore` (the final question: `yes`, `no`,
  `unsure`; empty when skipped or not reached) and `seenOnDevice` (the device
  had shown the task before, in another session or on /try: out of the main
  result, not excluded). Counts over the main trials: `mainTrials`,
  `correctCount`, `errorCount`, `timeoutCount`, `prematureCount`,
  `technicalCount`, `faultsByReason` (h | g | f | w: page hidden; window,
  zoom, orientation or stage; frame timing; and w = trials in an interrupted
  window of part 3, which keep their status), `earlyPresses`, `windowBlurs`,
  `inputMethods` (key | mouse | touch | pen | assistive) and `accuracyPct`
  (correct over correct, wrong, no answer and too early; technical trials left
  out). The values in signed ms with one decimal, empty below the minima
  (never 0): `costS1`–`costS4` (the mean with A minus the mean without per
  section of part 1), `habituationDecrement` = `costS1` − `costS4`,
  `costT2Same`, `costT2New`, `changeEffect` = `costT2New` − `costT2Same`,
  `costT3Small`, `costT3Large`, `eventEffect` = `costT3Large` −
  `costT3Small`, and `medianRtNone` (the median of the correct answers without
  a shape, no trimming). The cell means: `rtPart1` "A1|O1|A2|O2|A3|O3|A4|O4",
  `rtPart2` "A|B|O", `rtPart3` "kA|kO|gA|gO" ("-" = missing; a string that
  begins with a missing cell carries the export's leading apostrophe, the
  platform's guard against spreadsheet formulas, so `'-|-|-` is three
  missing cells), and `validCounts` with 15 entries in the same order, each
  "used/removed" (the response times in the mean and those the 2.5-SD rule
  removed). Every main
  trial in fixed width: `trialsP1a` (sections 1–2) and `trialsP1b` (sections
  3–4), 6 characters per trial, e.g. `2L5c17` = the place (0 without a shape,
  1–4 = A's place: the corners top left, top right, bottom left, bottom
  right, the sides top, right, bottom, left), the arrow L or R, the fixation 4–7
  (400–700 ms), the status (c correct, r correct but removed by the 2.5-SD
  rule, e wrong side, t no answer within 1.5 s, p too early, x technical) and
  the response time as two base-36 digits in 10-ms units (`17` = 43 × 10 =
  430 ms; `--` for t and x); `trialsP2`, 7 per trial, starts with the kind O,
  A or B (B's places in its own set of four); `trialsP3`, 7 per trial, starts
  with the window's square k or g, in upper case K or G when the window was
  interrupted before that trial (out of the comparison of the squares). To
  recompute a cell, average the times of its trials with status c (part 3:
  lower-case roles only). `after_reveal` is filled as for the other tasks
  whose reveal closes the data collection.
- Decisions about money (`risky_lotteries`): `sureSide` (`left` = the sure
  amount on the first, left card; `right` = on the second, right card, the same
  on all 14 pages of a person) equals `assigned_sureSide`; `seed` and `order`
  (the run's 14 decisions in their order, e.g. `g3,l1,g6,kg,…`: `g1`–`g6` the
  gains, `l1`–`l6` the same pairs as losses, `kg` and `kl` the controls);
  `language` and `materialVersion` (`risky-lotteries-de-1` or
  `risky-lotteries-en-1`, the same amounts). `gainChoices` / `lossChoices`
  hold one character per pair in the order g1…g6 / l1…l6 (`R` = the lottery,
  `S` = the sure amount, `-` = skipped, `.` = not reached), `checkGain` /
  `checkLoss` one character for `kg` / `kl` (the better offer is the lottery
  for `kg` and the sure loss for `kl`; a value that begins with `-` carries
  the export's leading apostrophe, the platform's guard against spreadsheet
  formulas, so `'-` is a skipped control and `'-SRRSS` begins with a skipped
  pair); the pairs are 1 = 80 € in 50 of 100 cases or 40 € for sure, 2 =
  600 € or 300 €, 3 = 200 € in 75 of 100 cases or 150 €, 4 = 800 € or 600 €,
  5 = 200 € in 90 of 100 cases or 180 €, 6 = 500 € or 450 €. `decisionMs` is
  the whole ms per page in the order shown (empty where a page was not
  reached). `gainValid` / `lossValid` (saved main
  decisions with an offer), `gainRisky` / `lossRisky`, `gainRiskyPct` /
  `lossRiskyPct` (one decimal, empty below 4 valid), `reflectionDiff` (losses
  minus gains in points, one decimal), `gainTendency` / `lossTendency`
  (`sure`, `even`, `lottery`), `fullReflection` (100 or 0), `gain50Pct` …
  `loss90Pct` (0, 50 or 100), `checksPassed` / `checksFailed` (a skip counts
  in neither), `comprehension` (`passed`, `failed`, `skipped`) with
  `comprehensionAttempts`, `skippedDecisions`, `fastDecisions` (under 1.5 s,
  descriptive only), `complete`, `skipped` (no decision saved), `endedEarly`,
  `aborted` with `abortPhase`, `evaluable` (the question solved, no repeat,
  not ended early, at most one control against the better offer, at least 4
  of 6 per domain), `repeat`, `qualityExclude` (a repeat or both controls
  against the better offer), `medianDecisionMs`, `durationSec` (the 14
  decisions without the final question), `priorKnowledge` (`yes`, `no`,
  `unsure`, `skipped`; empty without the final question) and `suspectCount` /
  `timeoutRate` as 0. To recompute the headline, take the rows with
  `evaluable` and without `qualityExclude` and average 100 × `lossRisky` /
  `lossValid` − 100 × `gainRisky` / `gainValid`; the one-decimal
  `reflectionDiff` differs by at most 0.05 points. `after_reveal` is filled as
  for the other tasks whose reveal closes the data collection.
- Choosing a room (`mouselab_search`): `assigned_layout` (rows = rooms as rows,
  cols = rooms as columns) and `assigned_order` (SLLS = 2, 5, 5, 2 rooms; LSSL =
  5, 2, 2, 5) are the server's balanced factors. `attributeOrder` lists the
  feature codes in screen order (R rent, T travel, S size, L light); `roomOrder`
  lists, per board, the room ids in the order of the letters A, B, …; `choices`,
  `boardMs` (ms from the first frame to Save choice) and `searchTypes` (e all
  fields, r every room but not all fields, m at least one room not looked at, n
  no field) give one value per board. `seqS1` … `seqL2` hold every opening as
  three characters: room id, feature code and the open time in steps of 100 ms
  in base 36 (0–z, z = 3.5 s or more); a trailing + means more than 120
  openings. `depthSmall`/`depthLarge` are the shares of fields opened (of 16 /
  40), `depthDiff` their difference (the headline; all three exact, with up to
  two decimals, so their mean is the dashboard's value),
  `fullRoomsSmall`/`fullRoomsLarge` the shares of rooms with all four details
  opened and `sdRoomsSmall`/`sdRoomsLarge` the standard deviation across the
  rooms of the share of a room's fields opened (points, mean of the two boards;
  0 = every room looked at to the same extent). `siSmall`/`siLarge` are Payne's
  search index ((room steps − feature steps) / (room steps + feature steps),
  null below 3 steps) and `chanceSiSmall`/`chanceSiLarge` the index the same
  openings would give in a random order (null whenever the index is null).
  `headlineValid` is true for four saved choices each with at least one opened
  field, not repeated and not ended early.
- Square or Diamond? (`oddball`): `rareFirst` (the shape that is rare in part
  1, `square` or `diamond`; part 2 makes the other one rare) equals
  `assigned_rareFirst`; `seed` with `generatorVersion` `oddball-gen-1`
  rebuilds every order of the run (both practice rounds and both parts);
  `materialVersion` `oddball-shapes-1` (both interface languages) and
  `uiLanguage`. The main values, empty (never 0) unless the run is complete
  with at least 10 valid answers to the rare and 40 to the frequent shape in
  both parts: `oddballEffect` (the mean over both parts of median rare minus
  median frequent, ms, two decimals; exactly `rtRare` − `rtFrequent`),
  `rtFrequent` and `rtRare` (the means of the two part medians); `rtByPart`
  "f1|r1|f2|r2" (the medians per part and role, x below 40 or 10 valid
  answers) and `validByPart` (the valid answers in the same order). Right
  after a change of shape: `rtRareSwitch` (a rare shape after a valid frequent
  one) and `rtFrequentSwitch` (a frequent shape after a valid rare one), the
  medians over both parts with at least 10 valid answers each, `switchEffect`
  = `rtRareSwitch` − `rtFrequentSwitch`, and `switchCounts` "rare after
  frequent|frequent after rare" (valid trials). The wrong-key shares e / (v +
  e + s) of complete runs, independent of the time thresholds:
  `errFrequentPct`, `errRarePct` (%, one decimal), `errorEffect` (points) and
  `errByPart` "f1|r1|f2|r2". `effectReason` (`skipped`, `ended`, `fewValid`;
  empty with a difference). `statusFrequent` and `statusRare` "v|e|s|a|t" (the
  scored trials 5–84 of both parts; t = technical), `technicalByCause`
  "h|w|z|u" (every main trial, the lead-in included), `mainTrials`,
  `complete`, `earlyPresses` (presses during the cross in the main part,
  ignored), `windowBlurs` (outside the critical window, counted only),
  `practiceCorrect` "k1|k2" (the valid trials of the practice round and the
  repeat round; x for a round that showed no trial), `inputMethods`
  "key|mouse|touch|pen|assistive" (the first answers of every main trial) and
  `inputMain` (`pointer` when more than one answer in ten came by mouse,
  touchpad or pen; else `keys` or `touch` with at least nine in ten; else
  `mixed`; empty without answers),
  `frameMs` "practice|part1|part2" (the median frame of the last measurement
  before each section, one decimal; x = no plausible value, the section then
  ran with 1000/60 ms), `devicePixelRatio`, `durationSec`; `skipped`,
  `endedEarly` with `abortPhase` (`practice`, `practiceEnd`, `part1`, `break`,
  `part2`, `paused`), `repeat`, `qualityExclude` (a repeat, a skipped or an
  ended run; a run answered with a mouse, touchpad or pen is not excluded: it
  keeps its values, stays in the wrong-key figure and only leaves the
  headline) and `suspectCount` / `timeoutRate` as 0. Every main trial is a
  token in `trials1a` and `trials1b` (part 1, trials 1–42 and 43–84) and in
  `trials2a` and `trials2b` (part 2), separated by `;`: `<k><i><st><m><rt>` =
  the kind r (rare), f (frequent) or l (lead-in, trials 1–4 with the frequent
  shape, never scored), in upper case R, F or L for the first trial after a
  pause within the part (the pause page, a pause for a hidden page or a
  changed view, the visibility notice, "Keep going" in the end dialog); the
  cross index 0–3 (300, 400, 500, 600 ms); the status v (valid: the correct
  key, 150–1500 ms), e (the other key), s (no answer within 1.5 s; an answer
  with a rounded RT over 1500 ms counts as none), a (too early: under 150 ms),
  h (page hidden), w (window change), z (window size, zoom, pinch zoom,
  orientation or stage changed), u (irregular first frame of the shape; it
  keeps its answer, unscored); the input k (key), m (mouse), t (touch), p
  (pen), x (assistive technology), - (none); and the whole ms from the shape's
  frame (x without an answer), e.g. `r2vk512` (a rare shape, cross 500 ms,
  valid, key, 512 ms) or `F0vt431`. The shape of a trial follows from its
  kind, its part and `rareFirst` (the rare shape of part 1 is `rareFirst`, of
  part 2 the other one). `trialsPractice` holds the final outcomes of the last
  practice round that showed a trial (8 after a whole round) as
  `<s><i><st><m><rt>` with s = q (square) or d (diamond). To recompute the
  difference, take per part the median RT of the
  valid (v) rare and frequent tokens from trial 5 on, subtract and average the
  two parts; for the cells right after a change of shape count a valid scored
  token only when the token before it in the same part shows the other shape
  with status v and the token itself is in lower case. `after_reveal` is
  filled as for the other tasks whose reveal closes the data collection.
- Arrows and Patterns (`response_priming`): no assigned factor; `seed` with
  `generatorVersion` `rpr-gen-1` rebuilds every order of the run (both practice
  rounds, both blocks, the identification part and the mask choice);
  `materialVersion` `rpr-lines-1` (the 24 line masks from the material seed 51,
  both interface languages) and `uiLanguage`. The main values in whole ms,
  incompatible minus compatible, empty (never 0) without a value:
  `effectMaskedShort` (mask with target, the headline), `effectMaskedLong`
  (mask before target) and `effectVisible` (no mask); the cell medians
  `rtVisC`, `rtVisI`, `rtShortC`, `rtShortI`, `rtLongC`, `rtLongI` (empty under
  6 of 12 or 22 of 36 valid trials). Per cell in the order vC|vI|kC|kI|lC|lI:
  `validByCell` (valid trials) and `statusByCell` (six groups "v|f|a|s|t"
  separated by `;`: valid, wrong direction, too early, too slow, technical);
  the error share of a cell is f ÷ (v + f), the error difference of a
  condition its incompatible minus its compatible share. Identification, only
  for a complete identification part: `idByCell` "k/n" per cell,
  `idPctByCondition` "v|k|l" (whole %, x under 6 answers) and `idMaskedPct`
  (k and l together). Whether someone reported the large arrow instead of the
  small one follows from `idByCell`: in the compatible cells (vC, kC, lC) a
  correct answer is also the large arrow's direction, in the incompatible
  cells (vI, kI, lI) a wrong answer is. `earlyPresses` (presses during the
  cross and before the question), `inputMethods` "key|touch|mouse|pen|assistive" (main answers),
  `practiceCorrect` "round 1|round 2" (x for a round that did not run),
  `technicalByCause` "h|w|z|u" (page hidden, window blur, view changed,
  irregular frames; main trials only), `mainTrials` (168 for a complete run).
  Timing: `frameMs` and `framePlan` "practice|block1|block2|id" (the median
  frame in ms with three decimals and the plan "R:P,M": the nominal rate R in
  Hz or x without one, P frames for the small arrow, M frames for the mask,
  the empty field and the large arrow; a plan changed by a new measurement as
  "old>new"; x for a segment without a measurement), `primeMsMedian`,
  `maskMsMedian` and `soaMeasuredMedians` "v|k|l" (measured, intact main
  trials), `irregularNotices`, `slowDisplayCount`, `devicePixelRatio`,
  `durationSec`; `skipped` (also after "Skip today"), `endedEarly` with
  `abortPhase` (`practice`, `block1`, `pause`, `block2`, `id`), `repeat`,
  `effectReason` (`skipped`, `displayTooSlow`, `endedEarly`, `tooFew`),
  `qualityExclude` (a repeat, a skipped run or one ended before the end of
  block 2) and `suspectCount` / `timeoutRate` as 0. Every main trial is a
  token in `trials1`–`trials3` (block 1) and `trials4`–`trials6` (block 2), 28
  each in the order shown, separated by `;`: `<b><c><t><o><r><st><m><rt>` =
  the condition v, k or l; the compatibility c or i; the direction of the
  large arrow l or r; its place a (above) or b (below); the first answer l, r
  or - (none); the status v, f, a, s, h, w, z or u; the input k (key), t
  (touch), m (mouse), p (pen), x (assistive technology) or -; the whole ms
  from the large arrow's first frame (over 1500 only with s; x without an
  answer or for one before the large arrow), e.g. `kirbrvk512` (mask with
  target, incompatible, large arrow right and below, answer right, valid, key,
  512 ms). `trialsPractice` holds the tokens of the last practice round;
  `trialsId` the 24 identification tokens `<b><c><p><o><r><st><m><ms>` with
  the direction of the small arrow as p, the status v (answered within 4 s),
  s, h, w, z or u and the whole ms from the question. To recompute an effect,
  take per cell the median of the `rt` of the tokens with status v and
  subtract the compatible cell's median from the incompatible one's;
  `after_reveal` is filled as for the other tasks whose reveal closes the data
  collection.
- First or at the Same Time? (`prior_entry`): `blockOrder` (`tojFirst`: the
  order part first, `sjFirst`: the simultaneity part first) equals
  `assigned_blockOrder`; `seed` with `generatorVersion` `pen-gen-1` rebuilds
  every order of the run (both practice rounds of both parts and both main
  parts); `materialVersion` `prior-entry-visual-1` (both interface languages)
  and `uiLanguage`. The main values, empty (never 0) without a value: `peToj`
  and `peSj`, the shift towards the marked shape in the order and in the
  simultaneity judgment (ms, one decimal; positive = the marked shape had to
  come later for both shapes to be chosen first equally often or to count as
  simultaneous on average), `peDiff` = `peToj` − `peSj` (only with both);
  `tojStatus` (`ok`, `tooFew`, `noOrder`, `mixedStep`, `notRun`) and
  `sjStatus` (`ok`, `tooFew`, `flat`, `mixedStep`, `notRun`). The curves as
  "k/n" per level from −133 to +133 ms, separated by `|`: `tojCuedFirst`
  (answers "the shape in the marked box first" of the valid trials) and
  `sjSimultaneous` (answers "same time"). `tojAt0Pct`, `sjAt0Pct` (the shares
  at 0 ms), `tojOrderCorrectPct` (correct orders at 100 and 133 ms),
  `sjContrastPts` (same time at up to 33 ms minus at 100 and 133 ms, points),
  `circleFirstPct`, `medianAnswerMs` "order|simultaneity" (whole ms, x
  without valid trials); these stay empty (x) for a part that did not run to
  its end or ran mixed-step. Counts per judgment "order|simultaneity":
  `trialCounts` "v,a,s,t" (valid, too early, no answer, technical) and
  `technicalByCause` "h,z,u"; `earlyPresses` (presses during the cross, main
  parts), `windowBlurs`, `inputMethods` "key|touch|mouse|pen|assistive" (main
  answers), `practiceCorrect` "t1|t2|s1|s2" (correct of 4 per practice round,
  x for a round that did not run), `practiceInterrupted` (voided and repeated
  practice attempts) and `mainTrials` (108 for a complete run). Timing:
  `frameMs` "order practice|order|simultaneity practice|simultaneity" (the
  median frame of each section's last measurement, two decimals; x = no
  plausible measurement, the 60-Hz plan applied; - = not run), `framePlan`
  "c,g,u|c,g,u" (the first plan of each main part in frames: marking, gap,
  step), `stepMs` "order|simultaneity" (the actual step, one decimal),
  `soaMeasuredMedians` "a,b,c,d|a,b,c,d" (the median measured onset
  difference at 33, 67, 100 and 133 ms), `ctiMeasuredMedian` (marking to the
  first shape, ms), `devicePixelRatio`, `durationSec`; `skipped`,
  `endedEarly` with `abortPhase` (`practice1`, `block1`, `switch`,
  `practice2`, `block2`), `repeat`, `qualityExclude` (a repeat, a skipped or
  an ended run) and `suspectCount` / `timeoutRate` as 0. Every main trial is a
  token in `tojTrials1`–`tojTrials3` and `sjTrials1`–`sjTrials3` (18 each, in
  the order shown), separated by `;`: `<i><c><s><r><st><m>.<rt>.<soa>` = the
  level 0–8 (0 = −133 ms … 4 = 0 … 8 = +133 ms, relative to the marked shape);
  the side of the marking l or r (n = no marking: only the two 0-ms practice
  trials of the simultaneity part; then s is the shape in the left box); the
  shape in the marked box c (circle) or q (square); the answer c or q (the
  shape named first), g (same time) or n (in sequence), - without one; the
  status v (valid), a (too early: before both shapes), s (no answer within
  2.5 s), h (page hidden), z (window size, zoom, pinch zoom, orientation or
  stage changed), u (irregular frames); the input k (key), t (touch), m
  (mouse), p (pen), x (assistive technology), - (none); the whole ms from
  the frame of both shapes (x without an answer) and the measured onset
  difference in whole ms without a sign (0 at level 4; x when both shapes
  were not reached), e.g. `7rqqvk.643.100` (marked shape first by 100 ms,
  marking right, the square in the marked box, answer "square first",
  valid, key, 643 ms, measured 100 ms). `practiceTrials` "t:…|s:…" holds the
  4 tokens of each part's last practice round in plan order. To recompute
  `peToj`, take per level the share of valid order tokens whose answer is
  the shape in the marked box, then PSS = x8 + s/2 − s × (sum of the shares)
  with x8 = 4 × s and s from `stepMs`, and `peToj` = −PSS; `after_reveal` is
  filled as for the other tasks whose reveal closes the data collection.
- Counting Bounces (`counting_bounces`): `countedColour` (`white` = counted the
  white shapes, the black cross had the colour of the ignored ones; `black` =
  counted the black shapes, the cross had the colour of the counted ones) equals
  `assigned_countedColour`; `seed` with `generatorVersion` (`cb-gen-1`) rebuilds
  all four rounds; `crossDirection` (`ltr` = left to right, `rtl` = right to
  left, the same in rounds 3 and 4), `materialVersion` (`cb-shapes-1`),
  `uiLanguage`. `trueCount1`–`trueCount3` are the correct numbers of rounds 1–3
  (16–22) and `count1`–`count3` the numbers typed (empty where none),
  `countError3` the round-3 number minus the correct one, `countPlausible3`
  whether it lies within 50 % of the correct number. `report3` (`yes`, `no`,
  `skipped`), `shape3` (`cross`, `letterE`, `circle`, `triangle`, `skipped`)
  with `shapeOrder3` (the order shown), `noticed3` (100 = `yes` and then
  `cross`; 0 = `yes` and another shape, or `no` with any shape or none; empty =
  question 1 skipped or `yes` without a shape), `msReport3` (ms on question 1);
  `seen4` (a shape, `nothing` or `skipped`) with `shapeOrder4` and `detected4`
  (100 = the cross, 0 = another shape or nothing else); `familiarity` (`yes`,
  `no`, `unsure`, `skipped`); `deviceSeenBefore` (the device had shown the task
  before, in an earlier session or on /try). `inMain` and `notInMainReason`, the
  first that applies of `repeat`, `seenOnDevice`, `round3NotReached`,
  `round3Disturbed`, `endedEarly`, `round4Missed`, `countImplausible`,
  `noAnswer`, `familiar`: to recompute the headline, take the rows with `inMain`
  and compare the share of `noticed3` = 100 between the two values of
  `countedColour` (black minus white); the line over everyone adds the rows
  whose reason is `familiar`. `round3Status` (`complete`, `disturbed`,
  `notReached`) and `round3DisturbReason` (`hidden`, `width`, `zoom`, `pinch`,
  `orientation`, `stage`, `stall`), `restarts` (rounds started again after an
  interruption), `repeat`, `qualityExclude` (= `repeat`), `aborted` with
  `abortPhase` (where "End task" was pressed; `round1`–`round4` for a press
  during a round, whose question followed after it), `skipped` (ended before the
  first number), `studyInterrupted` (round 3 disturbed), `complete` (the closing
  question reached); technical columns: `viewport` (CSS px and pixel ratio, e.g.
  `390x844@3`), `reducedMotion`, `wakeLockApi`, `frameMs` (the median frame
  interval of round 3's still frame), `longFrames3`, `maxGapCrossMs`,
  `crossShownMs` (from the first to the last frame with the cross in round 3,
  about 5,000 ms), `blurs`, `durationSec`, and `suspectCount` / `timeoutRate`
  as 0. `after_reveal` is filled as for the other tasks whose reveal closes the
  data collection.
- What Changes? (`change_blindness`): `sceneSet` (`A`: scenes 1–6 with the
  blank and 7–12 without, `B`: the other way round) equals
  `assigned_sceneSet`; `seed` with `generatorVersion` `chb-gen-1` rebuilds the
  order of the twelve main pictures; `materialVersion` `cb-scenes-1` (the
  fourteen drawn scenes, the same in both languages) and `uiLanguage`. The
  main values in whole ms, empty (never 0) without a value: `medianFlickerMs`
  and `medianDirectMs` (the median search value with and without the blank,
  from at least 4 valid pictures; a wrong box and not found count as
  30,000 ms), `blankEffectMs` = with minus without (only when the run meets
  the evaluation rule; a repeat keeps its own value but never counts),
  `blankEffectNoWrongMs` (the same without the wrong-box pictures, a check
  value), the cell medians `medFlickerCentralMs`, `medFlickerMarginalMs`,
  `medDirectCentralMs`, `medDirectMarginalMs` (from at least 2 valid pictures
  of 3) and `interestEffectMs` = with the blank, marginal minus central.
  Counts: `countsFlicker` and `countsDirect` "g|w|n|t" (found, wrong box, not
  found, technical), `foundPctFlicker`, `foundPctDirect`, `wrongPct`,
  `technicalByCause` "h|b|z|v|e" (page hidden, window blur, window / zoom /
  orientation / picture changed, picture scrolled out of view, "End task"
  during the search), `earlyPresses` (presses before the first change),
  `sceneTaps`, `inputMethods` "key|touch|mouse|pen|assistive" ("Found it" in
  the main part) and `medianLocateMs` (choosing the box, without the time of
  an open end dialog). Timing: `frameMs` "practice|main" (the median frame of
  each section's last measurement, two decimals; x = no plausible
  measurement, - = not run), `plannedFrames` "picture,blank,direct" (log
  only), `measuredMs` "picture|blank|direct" (median measured step
  durations, one decimal), `minBlankGapMs` (the smallest spacing of two blank
  onsets; never below 334 ms by design), `stallCount`, `longestFrameMs`.
  Device: `sceneWidth` (the frozen ladder width in CSS px), `devicePixelRatio`,
  `viewport`, `reducedMotion`. Status: `complete`, `skipped`, `endedEarly`,
  `abortPhase` (`practice`, `practiceEnd`, `main`, `paused`), `repeat` (the
  device had seen this material before, on /try too), `qualityExclude`
  (repeat, skipped or ended), `mainTrials`, `durationSec`; `suspectCount` and
  `timeoutRate` are always 0. `trialsMain` holds one token per main picture
  in presentation order and `trialsPractice` the practice pictures with any
  repeats, separated by `;`: `<scene><condition><outcome><input><box>.<search
  ms>.<changes>.<box ms>` with the scene a–l (p, q practice), the condition
  `f` (with the blank) or `d` (without), the outcome `g` (found), `w` (wrong
  box), `n` (not found within 30 s) or a technical cause (`h`, `b`, `z`, `v`,
  `e`), the input of "Found it" (`k` key, `t` touch, `m` mouse, `p` pen, `x`
  assistive, `-` none), the chosen box 0–9, `a` = 10, `b` = 11 (`-` none;
  box = 4 × row + column, 0 top left), the search time from the first picture
  (`x` without a press), the number of changes shown and the time to confirm
  the box (`x` without). The box of each scene's change and its kind
  (central object or marginal detail) follow from the scene; the panel "Show
  the scenes" shows them.
- Collect the Targets (`visual_foraging`): `firstPart` (`feature` or
  `conjunction`) and `targetSet` (`A` or `B`) equal `assigned_firstPart` and
  `assigned_targetSet`; `fieldsPerPart` is the session's setting; `seed`
  with `generatorVersion` `vf-gen-1` on `geometryVersion` `vf-geom-1`
  rebuilds every field of the run. Per part (`feat…` for the feature part,
  `conj…` for the conjunction part) the scored fields stand in the order
  shown, their values separated by a space: `…Ends` (one letter per field
  without spaces: `c` complete, `e` ended by a wrong press, `t` time ran
  out, `h` page hidden, `g` window, field or orientation changed, `z` zoom
  changed), `…Runs`, `…TimesMs` and `…PathPx` (the number of runs, the time
  from the onset to the last target and the way from target to target of a
  complete field, `-` for any other field), `…Seq` (the kinds of the targets
  collected in order, `A` and `B`, with `x` at the end of a field ended by a
  wrong press) and `…Cells` (the cells of those presses, one character each:
  0–9, a–z, A–X for the cells 0 to 59, row by row from the top left; the
  wrong press's cell last). `…Complete` and `…Errors` count the complete
  fields and those ended by a wrong press; `…MeanRuns`, `…MeanTimeMs` and
  `…MeanPathPx` are the means over the complete fields, empty (never 0) with
  fewer than 2 of them. `runsDiff` = `featMeanRuns` − `conjMeanRuns`, empty
  unless both exist. `practice` (per part the end letters of its practice
  fields, the first part first, for example `f:ec c:c`), `inputs` (the
  presses of the scored fields by mouse, touch and pen, `m0t246p0`),
  `outside` (presses beside the shapes), `outsideRunner`, `blurCount`,
  `stageLayout` (`p` upright, `l` landscape), `viewport`,
  `devicePixelRatio`, `uiLanguage`, `skipped`, `endedEarly`, `repeat`,
  `durationSec`, and `suspectCount` / `timeoutRate` as 0. `after_reveal` is
  filled as for the other tasks whose reveal closes the data collection.
- Even or Odd? (`snarc`): `firstMapping` (`evenLeft` = even on the left, F
  or the left field, and odd on the right in part 1; `evenRight` = the
  reverse; part 2 always runs the other assignment) equals
  `assigned_firstMapping`; `seed` with `generatorVersion` `snarc-gen-1`
  rebuilds every order of the run (the practice rounds and both parts);
  `materialVersion` `snarc-digits-1` (both interface languages) and
  `uiLanguage`. The main values, all empty (never 0) unless all 16 cells
  (digit × side) have at least 5 valid answers of their 10 trials:
  `snarcSlope` (the least-squares slope of the eight right-minus-left
  differences over the digit, ms per number step; negative = small
  numbers relatively faster on the left, large ones relatively faster on
  the right), `snarcContrast` (mean dRT of 6–9 minus mean dRT of 1–4;
  negative like the slope), `marcContrast` (mean dRT of the even digits
  2, 4, 6, 8 minus the odd ones 1, 3, 7, 9; within each person it also
  contains the practice between the two parts) and `drt1` … `drt9`
  (median right minus median left per digit, ms, one decimal). The cells:
  `rtLeft` and `rtRight` (the cell medians of the valid RTs in the digit
  order 1 2 3 4 6 7 8 9, one decimal, x = fewer than 5 valid; `drt*` =
  `rtRight` − `rtLeft` exactly) and `validByCell` (valid answers per cell,
  the left side's eight, `/`, the right side's eight). `accuracyPct` (v
  over v + e + a + s in the main part, one decimal), `accByBlock` and
  `rtByBlock` (part 1 | part 2: whole % and the median of the valid RTs),
  `medianRt`; `statusByBlock` (per part the counts v | e | a | s | h | w |
  z | u, the parts separated by `;`); `inputMethods` (main-part answers by
  key | touch | mouse | pen | assistive technology), `pointerSharePct`
  ((mouse + pen) / all main-part answers, whole %), `earlyPresses`
  (presses during the cross in the main part, ignored), `windowBlurs`
  (outside a trial, counted only); `practiceCorrect` (valid trials of the
  last practice round of each assignment, part 1 | part 2, x without a
  round), `practiceRounds` (practice rounds begun per assignment, 0–2),
  `practiceInterruptions` (practice attempts interrupted by h, w or z and
  shown again); `frameMs` (the median frame of the measurement that
  started part 1 | part 2, two decimals; x = two measurements without a
  plausible value, the part then ran with 1000/60 ms, or the part was not
  reached); `devicePixelRatio`, `durationSec`, `mainTrials`; `skipped`,
  `endedEarly` with `abortPhase` (`practice1`, `block1`, `switch`,
  `practice2`, `block2`), `repeat`, `qualityExclude` (a repeat, a skipped
  or an ended run, or more than 50 % of the main-part answers by mouse or
  pen; touch is no pointer) and `suspectCount` / `timeoutRate` as 0. A run
  with too few valid answers keeps `qualityExclude` false and has no slope.
  Every main trial is a token in `trials1` and `trials2` (part 1, trials
  1–40 and 41–80) and in `trials3` and `trials4` (part 2), separated by
  `;`: `<digit><side><status><input><rt>` = the digit 1–9 (without 5), the
  side answered L or R (- without an answer), the status, the input (k
  key, t touch, m mouse, p pen, x assistive technology, - none) and the
  rounded RT in whole ms from the digit's frame (x without an answer),
  e.g. `7Rvk534`. The statuses: v valid (the correct side, 200–1500 ms), e
  wrong side, a too early (under 200 ms), s too slow (no answer within
  1.5 s; an answer with a rounded RT over 1500 ms counts as none), h page
  hidden, w window change, z window size, zoom, pinch zoom, orientation or
  stage changed, u irregular frame right after the digit appeared (a u
  trial keeps its answer, unscored). The side a digit belongs to follows
  from its parity and the part's assignment (part 1 = `firstMapping`).
  `trialsPractice` holds the practice rounds in run order, separated by
  `/` (part 1's `practiceRounds` first), 8 tokens each: only the last
  attempt of each practice trial. To recompute the slope, take per digit
  and side the median RT of the v tokens (at least 5), subtract left from
  right and fit the line over the digits (Σ (x − 5) × dRT / 60).
  `after_reveal` is filled as for the other tasks whose reveal closes the
  data collection.
- Demographics answers are never in the CSV; they only exist as aggregate
  counts.
- With the German UI active, the CSV uses semicolons and comma decimals so it
  opens correctly in German Excel.
- **Ended sessions are deleted from the server 12 hours after End.** The live
  session store is in-memory (with a restart-surviving snapshot); it is not an
  archive. Export the CSV the same day — after lunch is fine, next week is not.

### 9. Optionally publish the class aggregate

The publish section inside the **Export and session** drawer pushes the class-level aggregate
(never individual rows) to the public page **Rankings and Preferences**: pick a
country, type your institution name, optionally a session label, and click
publish. Tasks in testing can be published too; the page shows their
note. A preference measure (delay discounting) and an observed
difference (the D score of Sorting words, the truth effect of Judging
statements, never called a preference) are
listed by value without medals: there is no better or worse. The published
class value is the class median, or the class mean where that is the task's
class value (Sorting words, Judging statements, as on the dashboard). The
methods block and the statement overview of Judging statements are never
published. Spot the Stripes is never published at all: its nominal
contrast depends on the room's screens as much as on the students, so the
publish button stays disabled with a note and the rankings page does not
list the task. Requirements and properties:

- **k ≥ 10 floor on the evaluable count.** Publishing requires at least 10
  participants with an evaluable result: quality-scored (total received
  minus excluded), not after a closing reveal (Classifying words, Learning
  and rating words, Colours in Memory, Sorting words, Judging statements, Spot the Stripes, Judging symbols, Recognising Words), and with
  a value of the task's headline (a run its own rule leaves without one,
  such as a failed practice, does not count). This is a privacy safeguard,
  not a statistics threshold, and it is stated in the privacy policy — the
  published participant count is this evaluable count.
- Demographic group counts are attached only if at least 10 students answered,
  exactly as the dashboard shows them (section 1). For privacy reasons they
  may therefore not include every student's answers, and the publish section
  and the comparison page say so.
- Your browser stores a manage token so you can republish (update) or
  **unpublish** later from the same browser. Since v0.24.0 the rankings page
  lists the entries this browser published under "Your publications", each
  with a Retract button, so you can take an entry off the rankings even after
  the session has ended and been deleted.
- Publishing needs the database; if it is down you get "temporarily
  unavailable" and everything else keeps working.
- **The anonymous entry (v0.34.0).** The Create page has the pre-selected
  option "Publish the class result anonymously" for every session the
  rankings can list (not for a rehearsal, a variant with its own version, a
  between-subjects session or Spot the Stripes). With it the server writes
  the entry itself when you end the session, or when the session expires
  without being ended, if at least 10 students have an evaluable result and
  an automatic check finds nothing conspicuous. The entry is listed as
  "Anonymous class": no institution, no session label, no demographic
  counts, the month instead of the day, and the country your browser
  reached the site from, or "International" when fewer than half of the
  class joined from that country or it cannot be determined. The check
  holds an entry back when more than 20 % of the received runs (and at
  least 3) were excluded for quality, or when more than 20 % of the
  evaluable results (and at least 5) form one series from one kind of
  device, each run begun within two minutes after the previous result
  arrived, as when one person runs the task again and again; the dashboard
  then says so and you can still publish by hand. Until the end the
  dashboard offers "Do not publish".
  What the dashboard says when you end the session stands (v0.36.0): a
  class it called too small, an entry it held back or one it could not
  write is not published later by itself, also when more results arrive in
  the ten minutes after the end. You can still publish by hand.
  Afterwards it offers "View entry", "Unpublish" and "Add institution",
  and it shows a link that manages the entry later, also after the session
  is gone: keep that link if you want to retract the entry or add your
  institution another day. The token of an automatic entry is not stored
  in your browser.
- **Class values for research (v0.34.0).** Independent of publishing, the
  operator may evaluate anonymised class values of sessions with at least
  5 students with an evaluable result (the task settings, the central
  result with its uncertainty range, and mean, spread and number of
  persons per condition). No individual data are kept for this; the
  privacy policy (section 3) and the consent page say so.
- **Task versions.** A task that is rebuilt (a different paradigm under the
  same name), or whose values change their unit, gets a new version number.
  The rankings (page, JSON API and CSV, with or without a task selected) list
  only publications of each task's current version; older ones stay stored
  but are not listed, and the CSV has a `taskVersion` column. The comparison
  page says so when two classes ran different versions of a task and gives
  each plot its own axis, and a COIL link between different versions is
  refused. Visual search (feature vs conjunction) is at version 2.0: its
  slopes now count every item on the screen, so values from version 1.0 are
  about twice as large and not comparable. Since v0.31.5 its main figure
  shows the response time over the number of items on the screen (8, 16, 24
  and 32), with one line per search type, so the slopes in ms/item can be
  read from the figure; the values per number of items were in the results
  and in the CSV before. Card sorting and the Posner letter
  match are at version 2.0 since v0.12.5: both were rebuilt as the classic
  tasks, so their 1.0 results are not comparable either. A session that was
  still open when its task got a new version keeps the old version: it
  accepts no results from the updated app and cannot be published, so start
  a new session (or clone it). In a session created after the update, a phone
  that still has the page from before the update open sends its visual
  search result in the old form under the new version number; the server
  refuses it (that page only says that the summary could not be shared).
  Reloading the page computes the result again from the trials stored on
  the phone and sends it. For card sorting and the letter match a reload
  cannot help, because such a phone holds trials of the old task: the server
  refuses that result for good. From v0.12.4 on, a page sends the version
  it computed in, and a page that is out of date after a later update asks
  for the reload itself.

### 10. Follow-up sessions

Two tools for running the same class again (second task, comparison run,
repeat lecture):

- **Clone Session** creates a fresh session with the same task, configuration,
  demographics setting, feedback link and completion link — new code, new
  (empty) data. You are redirected to the new dashboard automatically. The
  clone runs the current version of the task: if the task was rebuilt since
  the original session, the clone uses the new version, and the settings are
  checked against its limits as on the create page.
- **Successor linking** points the *old* session at the new code
  (`linkSuccessor`). Students whose devices are still on the finished session
  are told where to go next, so a class that just completed task A can flow
  into task B without retyping a code. Link is set from the old session's
  dashboard and requires the old session's instructor key.

---

## What's new, and the semester update

`https://classperiment.com/news` lists what each release brought, written for
teaching: new experiments with their "Try it" links, new settings, dashboard
features, newest first. The note above the Create page links there, and so does
a small card on the dashboard before a session starts and after it has ended
(never while students work, never in projector mode; **Hide** keeps it away in
that browser).

If you would rather be told: the **semester update** is one short mail before
each semester starts (February or March, August or September) with the
experiments and features added since the last one. Request it with an ordinary
mail to the contact address on the page, subject "Semester-Update"; a reply
ends it. Nothing is stored in Classperiment. An Atom feed of the same entries is
at `/en/news/feed.xml` (`/de/news/feed.xml`).

## Supporting the project

Classperiment is free, and no feature depends on support. The project funding
ended in 2026; since then the operator has paid the running costs
privately. `https://classperiment.com/support` says what they are and how to
contribute voluntarily; the footer and the header menu link there.

After a session has ended, the dashboard may say so too, under the export row:
a card from the second ended session in a browser (**Not now** keeps it away
there for 90 days), and in the first one a single line after you have
downloaded the class file. Neither is shown while students work, in projector
mode, on a read-only dashboard or in a rehearsal, so a class never sees it.
For this the browser remembers at most two session codes and the time of the
last **Not now**; nothing is sent to the server.

---

## Running an online sample (for example Prolific)

There are no participant accounts, so an online sample is one session that
participants join one by one.

- **Create the session with the completion link.** Paste the platform's
  completion URL (in Prolific, the one with the completion code) into
  **Completion link (optional)**. **Clone Session** and **New session from
  this one** take it over in the browser that holds the instructor key; in
  another browser **New session from this one** leaves it out. **Copy lesson
  link** never carries it, because that link is meant to be passed on: a
  colleague who opens it enters their own completion link.
- **Start it at once and leave joining open.** Anyone who arrives before
  **Start** waits on the instructions page. While the session runs and joining
  is open, late joiners take part as usual. A running session is deleted with
  all its data **24 hours after Start**, so collect within that time, or use
  several sessions.
- **Try it yourself** with **Test-run as student** (Rehearsal) after Start: the
  test run counts nowhere, and its result screen shows the **Complete study**
  button. The button needs the instructor key, so it appears only in the
  browser that holds the dashboard; a test run elsewhere (the join link with
  `&test=1` on a phone) says that the link is not shown without the key.
- **Give participants the join link** (**Copy Join Link**; it opens in the
  language of your dashboard: `/en/`, `/de/`, `/fr/`, `/es/`, `/it/` or
  `/pt-BR/`). Use it as the study URL
  without participant-ID parameters (in Prolific, do not add `PROLIFIC_PID`,
  `STUDY_ID` or `SESSION_ID`), so that no ID reaches the server.
- **Restrict devices in the recruiting platform.** Classperiment lets every
  device in. Allow phones only if you want them, and try the task on a phone
  first: some tasks ask phone users to turn the device sideways. The CSV marks
  narrow screens and mobile browsers (`quality_isLowPrecision`).
- **Say in the study description how to finish.** The button appears only
  after the summary has been accepted. Participants who switch sharing off get
  no button unless they press **Share Summary (No Name)** on the result screen,
  and **Exit** clears the result screen together with the button.
  **Reset Session** deletes all submissions, and the **Complete study** button
  disappears until the participant's new summary is accepted.
- **Approve by completion.** Results cannot be linked to individual
  participants: the CSV has sequential pseudonyms (`P001`, …), no platform IDs.
  The server releases the link only with an accepted summary, so it cannot be
  read from the session code or the join link. It is still no proof of
  identity: it is the same for everyone and can be passed on, one person can
  take part from several browsers or devices, and the server cannot tell a
  made-up summary from a real one. Compare the number of completions with the
  dashboard's **finished** count. One session takes at most 1000 summaries.
- **Reveal or end the session when you are done.** Summaries that arrive more
  than 10 minutes after **End** are rejected and get no button, so end only
  when nobody is still working. Revealing earlier would show the class result
  to participants who are still on their result screen (with Letter Search,
  also their own result). Download the CSV right after ending: ended sessions
  are deleted 12 hours after End.

---

## When things go wrong

### Server restarted mid-lecture

Sessions survive restarts: the server persists a snapshot of all live sessions
(codes, instructor keys, summaries, joined/started counts) to disk within
about two seconds of every change and restores it on boot. Students are
unaffected anyway — the task runs locally in their browsers, and their
summary submissions retry from a local queue. The dashboard's WebSocket dies
with the old process; it falls back to HTTP polling every 7 seconds, but if
the page looks stale, just reload it — your instructor key is in the
browser's local storage, not in the server process, so you keep control.

### Dashboard is read-only

The amber banner "Read-only view: results and session controls are only
available on the device that created this session." means this browser does
not hold the session's instructor key. It then shows how many students have
joined, started and finished, but the results area stays locked: the
dashboard results, which include per-participant values, are only sent to a
device that holds the key, because the session code alone is known to every
student. (Students' devices get only the binned class picture after the
reveal: median and counts per bin, from 5 scored results.) Fixes, in order:

1. Use the browser/laptop that created the session (the key lives in its
   local storage under `cogclass_instructor_token_<CODE>`).
2. Paste the session's instructor key into the dashboard as a backup. The key
   is returned exactly once at session creation — if you run high-stakes
   lectures, copy it somewhere safe (a note on your phone) right after
   creating the session. On the device that holds the key, the dashboard
   keeps it under **Export and session** > **Open on another device** (masked; **Copy
   backup code** copies it). On the other device, open the session's
   dashboard and paste the code into the yellow unlock banner at the top.
   Never put it in a URL.

On a shared computer (the lecture-hall PC), press **Forget the key on this
device** in the same place when you are done: the key leaves that browser,
and the dashboard there turns read-only until the backup code is pasted
again. Lost the six-character code? On the browser that holds the key, open
**Resume a session** on the create page: it lists the sessions this browser
holds a key for, with task and creation time, as long as they exist.

If an action fails with "Action rejected: this device does not hold the
instructor key for this session.", the same applies.

### Students stuck / "session unavailable"

If students see "This session is unavailable", "This session has already
ended", or "We could not load this session.", the session is gone (purged,
expired, or a wrong/stale code). There is no repair path for the student
device: create or clone a new session, project the new QR, and have them
rejoin — that takes well under a minute. Summaries already received are still
in the old session (if it exists) and can be CSV-exported separately.

### 429s / everything feels slow

Every student device polls the session state every 5 seconds (± 1 s), so a
300-student hall behind a single university NAT is ~60 requests/second from
**one IP** before summaries even start. The reverse proxy must be sized for
that: the deployment runbook (DEPLOY-SPRINT1.md, Part 9) specifies 200 r/s per
IP for the general API zone. Symptoms of an undersized limit are intermittent
failures on many devices at once. The student sync is best-effort and just
retries on its 5-second schedule, so a short 429 burst self-heals; if it is
sustained, the proxy zone (not the app) is the thing to fix.

### Someone is feeding the dashboard garbage

Submitting a summary requires only the session code — students have no
accounts, so a prankster who knows the code can in principle POST fabricated
summaries. In practice the blast radius is small: one summary per client ID
(latest wins; a run flagged as a repeat is kept beside the earlier one, at
most one per client), a hard cap of 1000 clients per session, oversized or
wrongly-shaped payloads are rejected terminally, and the quality filter
excludes rows that don't look like real task performance from the aggregate.
If the class plot still looks poisoned:

1. **Lock Joining.** Devices that are not in the session (not yet joined, or
   already exited) are refused from now on.
2. **Reset Session.** All submissions and the joined/started counters are
   deleted and the session returns to the waiting room. It stays locked. The
   36-hour limit for waiting-room sessions counts from creation: if the
   session was created more than 36 hours ago, a reset removes it; create a
   new session instead.
3. Wait a few seconds. Phones that are still in the session notice the reset
   within one sync interval (5 s ± 1 s): phones on the result page and phones
   in the middle of the task return to the waiting room by themselves and
   show "Your instructor has reset the session"; phones still on the
   instructions page simply keep waiting there. A finished phone whose tab
   was closed or is asleep comes back the same way when the student opens the
   tab again or scans the projected code again (with the same browser as
   before): the app recognises the device and puts it into the waiting room,
   also while joining is locked. None of these students has to confirm
   consent again, and the joined counter refills.

   Students who already tapped "Exit" on the result page have left the
   session: their phone holds no session state any more, so it does not come
   back by itself, and while joining is locked it is refused ("Joining is
   currently locked for this session."). If that affects real students, press
   **Unlock Joining** briefly so they can scan or enter the code and confirm
   consent again, then lock again.
4. **Start.** Everyone still in the session runs the task again; real
   students lose a few minutes. A phone that only notices the reset after you
   pressed Start shows the reset notice for about four seconds and then
   starts the task from the beginning.

Results from before the reset are kept out: each reset gives the session a
new run id, the phones send it with their summary, and a summary that carries
the id of an earlier run is rejected. (Transitional exception: a phone that
joined before the server was updated to this release holds no run id yet, and
its summary is still accepted; this only concerns sessions that were already
open during the update.) A phone that slept through the reset drops its old
result as soon as it syncs again.

What this does not stop: the lock only refuses the join request of devices
that are not in the session. The summary endpoint itself does not check the lock or
whether a client ever joined, so someone who posts fabricated summaries
directly (not through the app) can keep doing so in the second run; the run
id only keeps out results from before the reset, and it is handed to every
client that asks for the session state. The limits above (one row per client
ID, 1000 clients, shape checks, quality filter) still apply. If it does not
stop, end the session and create a new one with a new code that you show
only briefly. For next time, don't leave the QR projected longer than needed.

---

## Discussion prompts by task family

**Interference, conflict, and cognitive control** (Stroop, Flanker, Simon,
task switching, stop signal, …). Ask the class *why* the interference effect
survives full knowledge of the trick: everyone knew to ignore the word/flanker
/location, yet the class median still shows a robust cost — automaticity is
not optional. Compare your class effect size against the published entries on
the rankings page and discuss what noise sources (phones, lecture-hall
distraction) do to an effect's size but not its direction.

**Attention, selection, and vigilance** (Posner cueing, visual search (2AFC and present/absent),
attentional blink, inhibition of return, psychomotor vigilance, …). Use the
per-condition plot to ask what attention *buys* — how many milliseconds does a
valid cue save, and what does an invalid cue cost relative to neutral? For
search and vigilance tasks, discuss why some conditions are flat (parallel
pop-out) while others grow with load, and what that implies for real
interfaces like cockpit or radiology displays. In visual search (feature vs
conjunction) a slope is the extra time per item on the screen, both boxes
together (8 to 32 items), as in the classic studies behind the benchmark
range. For a plot of the search functions, the CSV export has the median
correct RT for each search type at each number of items on the screen
(`featureRt8` to `featureRt32`, `conjunctionRt8` to `conjunctionRt32`).

**Letter Search (location probability learning).** This task only works if
students do not know what it tests. Create the session before class or with
the projector muted, because the session panel describes the design. Call it
"a letter search", and keep the projector view, not the dashboard, on screen
while students work. Ask for silence, with phones face down once finished,
until everyone has answered the final question; students see their own result
only after you reveal the class result. Then reveal, go through the dashboard
cards, and ask for a show of hands: who noticed where the T appeared most
often? In the debrief, point out that the part-1 advantage (the headline)
includes short-term repetition effects, because the T often appeared in the
same quarter as on the screen before. The part-2 advantage (the "Advantage,
part 2" card or the paired panel) is the evidence for learning: in part 2
every quarter was equally likely. The intervals of the four points in the plot
are between-student intervals of search times; do not read them as a test of
the difference. For a rehearsal, reveal the class result to see your own
dry-run result.

**Working memory and verbal learning** (digit span, n-back, spatial working
memory, change detection, …). The class histogram is the star here: capacity
limits are tight and remarkably uniform, so ask students to locate themselves
on the distribution and discuss why "7 ± 2" keeps shrinking toward 4 in modern
estimates. Connect the capacity limit to study behavior — chunking, note
formats, and why copying slides verbatim overloads the same system the task
just measured.

**Digit span, two sequences per length (2.0, in testing).** Since v0.13.1
every length offers two different sequences: a length counts when at least
one is correct, a direction ends after two misses at one length, and the
span is the longest length passed (forward from 3 digits, backward from 2;
longest lengths 9 and 8 by default). Each direction starts with one unscored
practice sequence (4–1–8 forward, 6–2 backward) and a "Start this direction"
button; the order of the two directions is balanced across the class by the
server (every second student backward first) unless you fix it. The headline is the forward span (the backward span when only that
direction runs); the two directions are shown side by side and not averaged.
Students who master the longest length are marked ("at least 9"): their span
is a lower bound. A student who misses both sequences at the first length
sees "below 3" (or "below 2" backward) and counts as 2 (or 1) in the class
values. If the page is hidden during a sequence, that sequence does not
count and a new one of the same length follows; a second interruption ends
the direction, which then counts as incomplete. The previous protocol (one
sequence per length, every length up to 7, forward first, no practice, its
own timing and scoring) is still there unchanged: set **Sequences / Length**
to One per length (older); sessions and lesson links created before v0.13.1 keep running it, with
the combined span as their headline. The two protocols are different task
versions (1.0 and 2.0) and are never pooled; only 2.0 sessions with both
directions can be published to the rankings. Talking points: why two
sequences give a steadier estimate than one, what "at least" means for the
class mean, and why the visual browser version carries no clinical norms.

**Learning, executive function, and problem solving** (serial reaction time,
card sorting, trail making, hearts and flowers, symbol–digit substitution, …).
These tasks change *within* the session, so discuss the learning curve rather
than a single number: what improved — knowledge, strategy, or motor fluency —
and would students have noticed the hidden structure without the data? Rule
switches are a good hook for discussing perseveration and why "knowing the
rule changed" and "acting on it" dissociate.

In card sorting the rule changes without any warning, and the instructions
do not even say that it will change. Open the debrief with a question before
showing any number: "Did you notice that the rule changed? How did you find
out, and what did you do next?" Most students notice only from a "Wrong"
after a run of correct cards; some keep the old rule for a few cards. Then
show the errors per category (about one error per change is unavoidable,
more means the old rule was kept) and the perseverative errors. Tell
students before the task only that speed does not matter; do not hint at the
change, or the effect you want to discuss shrinks.

**Perception, spatial cognition, and psychophysics** (Müller-Lyer, mental
rotation, signal detection, motion decision, …). The class data shows that
perceptual biases persist even when everyone knows the illusion — ask why
knowledge doesn't recalibrate perception. For signal-detection style tasks,
separate sensitivity from response bias and ask where each lives in everyday
decisions (medical screening, exam grading); for mental rotation, the
angle-RT slope makes "analog" mental imagery visible in the plot.

**Dot reaction task (redundant target effect).** A simple reaction task: a
dot flashes up on the left, on the right or on both sides (one and two dots
equally often), and students press one key (J, the space bar, or one side
button on a phone) as fast as they can; on a few catch trials no dot appears.
Two dots are answered a little faster than one, the redundant target effect.
Students see the task as "Dot Reaction Task", so a class can work out the
design itself. In milliseconds the effect is small, so do not expect it in
every student: show the class mean and the paired panel (one dot minus two
dots), then ask how many students had a negative value. That contrast between
a robust group effect (about 14 participants are enough, Schmid, Hesse &
Schenk, 2023) and unreliable single results is the point to discuss, for
example for single-case diagnostics. Tell students beforehand only to react
as fast as they can to any dot, with the dominant hand and always the same
finger (on a phone: the same thumb on the same side button). The one-dot
value is the mean of the left and the right median. A run whose responses do
not depend on the dot stays out of the class result and is counted as
excluded: fewer than half of the trials of a kind (left, right, both) with a
valid reaction time, a response on at least half of the catch trials, or an
early response in more than half of the trials. The settings are **Trials /
Side** (4-40, default 16; two-dot trials are twice that), **Catch Trials**
(0-40, default 8), the shortest and longest wait before the dot (default 1000
to 1750 ms, the fixation cross stays on) and the response window (default
1500 ms from dot onset; the next wait begins right after a response). A
response before the dot shows "Please press only when one or two dots
appear." and the trial waits again.

**Delay discounting (in testing).** Five choices between €500 now and
€1,000 after a waiting time; the waiting time starts at three weeks and moves
with every answer (the 5-trial adjusting-delay task of Koffarnus & Bickel,
2014). Each student ends with a rough equivalence delay: the waiting time at
which €1,000 later is worth about as much as €500 now, shown as a span of
time on the result page and as the class mean on the dashboard and the
projector. Under the hyperbolic model V = A / (1 + kD) the discount rate is
k = 1 / ED50 (per day); the result page shows it. Talking points: the class
distribution (people differ a lot, both ends of the scale occur), why a
smaller amount now can be worth more than a larger one later, and what the
hypothetical euros do and do not measure. The task has no settings and no
experimental comparison: it is a preference measure, not a diagnosis of
impulsivity, and a single short run is not a stable personal trait score.
Students do not see their own result until you reveal the class result.

**Quick Colour Naming (in testing).** Colour-word contingency learning
(Schmidt, Crump, Cheesman & Besner, 2007) under a name that does not give
the regularity away. Students name the font colour of four-letter strings
with S, D, J, K (blue, green, orange, violet; the index and middle finger
of each hand) or four buttons on a phone (portrait or landscape): 16
practice trials with #### (12 correct needed,
one repeat allowed), then 3 × 48 trials with four neutral words (German
HEFT, PLAN, KORB, SITZ; English MOVE, FALL, GRIP, SENT) with a short break
after the first and the second block. Each word appears in one colour in
75 % of its trials, every colour is equally frequent overall, and every
student gets a randomly drawn word-colour assignment (two students can have
the same one); it stays the same if the page reloads. Five questions follow:
whether they noticed a regularity, and for each word which colour came most
often (with a confidence rating). The contingency effect is the mean correct
RT of the rare minus the frequent pairings; a personal effect needs 54
frequent and 18 rare usable RTs and 75 % accuracy, so a few students will
see the reason instead of a value. Since 1.1 the string first appears in
white and takes its colour after the preview (the one setting, Preview in
ms: 250 by default, 0 shows it coloured at once as 1.0 did); the reaction
time counts from the colour, and a key pressed during the preview does
nothing. The dashboard shows the two means with the paired contrast, the
error rates, the effect in each block and the effect split by the questions
(the words whose dominant colour the student named correctly against the
others, each group from at least 18 frequent and 6 rare usable RTs) for the
students with a personal effect, and the awareness answers (yes, no, unsure,
colours named against the guessing level of 1, confidence) for everyone.
The students' result page shows the same split as two tiles. If the page is
hidden, the run pauses and the trial on screen is shown again after
Continue. The own result, with the task's real name and the student's own
word-colour pairings, is held back until the reveal. About five minutes
with the default preview.

**Remembering Words.** Serial position in free recall
(Murdock, 1962; Glanzer & Cunitz, 1966) under a name that does not give the
effect away. After a three-word practice list, students see two lists of 15
nouns (one word per 1.5 s; German: Würfel, Leiter, Ente, …; English: its
own pool) and after each list type the words they remember within 60 s, one
word at a time, as chips they can remove. Each student draws one of 30
forms (cyclic shifts of both lists, either list first) that move every word
through the positions; the server balances them across the class (which
list comes first every two students, the shift every 15). Scoring is exact after normalisation
(case, umlauts, outer punctuation; "Wuerfel" counts as "Würfel"); the
dashboard shows the class recall curve over the 15 positions with the
recall share, primacy (positions 1-3 minus 7-9) and recency (13-15 minus
7-9) in percentage points, entries from the other list, unknown entries and
the extra hits a typo-tolerant pass would add. A list counts only if the
page stayed visible from its fixation cross to its last word; a run with an
interrupted or missing list is reported as incomplete and stays out of the
class curve. Typed words are not stored: what is kept per list is the order,
time and kind of every entry (CSV columns list1Entries and list2Entries,
e.g. "h3@4.2" for a hit at position 3 after 4.2 s) and the hits per position
("1|0|..."). The own result (words recalled, other entries, both lists with
the recalled words marked) is held back until the reveal. Settings:
**Lists** (1 or 2), **Recall Time** (45 or 60 s) and, since v0.20.9,
**Filler Task** (None, the standard; Every student; Half of the class;
stored as 0, 1 and 2). About three and a half minutes with the defaults.

*Filler task (v0.20.9).* After the last word of each list the students
count backwards in threes for 30 s from a new three-digit number shown on
the screen ("Count backwards in threes from this number."), one number per
entry with Enter or Add, without any feedback; the recall follows at once.
The practice list has a 10-s filler so the input is known before the first
list. A step counts as correct when it is the number before it minus 3;
the CSV gets `fillerTask`, `fillerGroup`, `hadFiller`, `fillerEntries` and
`fillerCorrect` (numbers entered and correct steps per list, means), each
list record carries `filler: { seconds, entries, correct, start }`. The
filler is the delay manipulation of Glanzer & Cunitz (1966, Experiment 2):
with 30 s of counting before the recall the recency part of the curve
disappeared while the earlier positions changed little, which separates
the two ends of the curve. With setting 1 the whole class has the filler,
so compare the class curve with a standard session (or with the textbook
curve). With setting 2 the server assigns every student to filler or no
filler for the whole run, in blocks of two (the forms stay balanced inside
both groups). Since v0.21.0 the main figure of such a session is "Curves
with and without the filler task": both groups' curves (solid with circles
without the filler, dashed with open squares with it) with each group's n in
the legend, on the dashboard and on the projector, where it has the figure
box to itself. The class curve of both groups together follows on the
dashboard as a further figure ("Both groups together"). Primacy and recency
stand per group in place of the pooled values. The headline ("Words
recalled (%), both groups") still pools both groups, and a line under the
headline gives the runs with and without the filler. In the view by device
a group with fewer than five results on a device leaves that column's
figure and is named with its count. With Filler Task 0 or 1 the class curve stays the main
figure, as before. In every
session with the filler that line names it with the numbers entered and
the correct steps per list, and the methods block counts the runs with the
filler (a row that appears only in sessions with the filler). A list counts as interrupted and leaves the curve when the page was
hidden during the counting. Students without the filler are told nothing
about it; their own result says in one sentence that they entered the
words right after each list. A session with the filler task (setting 1 or
2) runs a variant with its own version (1.0-filler), because the filler
removes the recency part by design: it cannot be published in the rankings
and is never set beside standard sessions on the compare page or as a COIL
partner. Standard sessions stay publishable. The filler adds about 30 s per
list and 10 s to the practice. The German lists use the nouns of the
specification with Glocke and Spiegel in place of Hose and Insel, which looked
too much like Dose and Pinsel.

**Word or Nonword? (in testing).** Semantic priming in a lexical decision
(Neely, 1977; Hutchison et al., 2013) under a name that does not give the
priming away. Students see a fixation cross (500 ms), a first word for
200 ms and then the string they answer: F or the left button for a word, J
or the right button for a nonword, up to 1.5 s. After 12 practice trials
with feedback (10 correct needed, one repeat) come 96 test trials in three
blocks: 24 word targets after a related first word, 24 after an unrelated
one and 48 pronounceable nonwords. Two material versions swap which targets
are related, assigned alternately by the server and kept if the page
reloads. The priming effect is the mean correct RT
after unrelated minus after related first words (200 ms to 1.5 s, the trial
after an error left out); a personal effect needs 12 usable RTs per
condition and 80 % accuracy. The dashboard shows the two means with the
paired contrast and the accuracy of the two word conditions for the students
with a personal effect, and the nonword accuracy, the overall accuracy and
the timeouts for everyone. If the page is hidden, the run pauses; the trial
on screen does not count and the test goes on with the next one. The word
material (German and English) is selected from the matched stimuli of the
Semantic Priming Across Many Languages project (Buchanan et al., 2025; MIT
licence): related pairs of the archive, its pseudowords as nonwords matched
to the word targets in length, and first words of the nonword trials from
the same mix of topics. The selection is not yet checked by a language
pilot. The preview shows a word and then a nonword; bread - butter appears
only in the explanation of the result. About four minutes; no settings.

**A decision about two programmes (in testing).** Risky-choice framing
(Tversky & Kahneman, 1981; Klein et al., 2014) under a name that does not
give the wording away, and the first task with random assignment to
versions. Students read a hypothetical situation (a disease threatens 600
people) and choose one of two relief programmes, a safe and a risky one,
shown as Programme A and Programme B. The server assigns every student the
gain wording (people saved) or the loss wording (people who die), in random
blocks of two, and balances which programme comes first within each wording.
One decision, no time limit, no feedback; the decision can be skipped. In a
session the resolution waits for the reveal ("Your decision is saved. The
shared explanation follows"); after it, students see their wording and
choice, both wordings side by side with what they have in common, and the
explanation. The dashboard compares the share of risky choices between the
wordings in percentage points; the difference is loss minus gain, and the
literature expects it to be positive. Skipped decisions count in neither
share. Loss aversion is not measured. The German texts follow the
specification; the English ones are their translation; both are a teaching
adaptation and not yet piloted. About one minute; no settings.

**Four estimation questions (in testing).** Anchoring (Tversky & Kahneman,
1974; Klein et al., 2014) under a name that does not give the anchors away,
the second task with random assignment. Four knowledge questions (the
distance to the Moon, one rotation of Venus, the main span of the Golden
Gate Bridge, the steps of the Eiffel Tower), each in two pages: first the
student says whether the true value is smaller or larger than a given
number, then types an estimate as a whole number of at most nine digits
(spaces as thousands separators are fine; anything else gets a neutral
message). Both pages can be skipped; no time limit, no feedback. The server
assigns every student the four low anchors or the four high anchors in
random blocks of two and balances the four item orders (A–B–D–C, B–C–A–D,
C–D–B–A, D–A–C–B) within each group. In a session the resolution waits for
the reveal ("Your answers are saved"); after it, students see their four
estimates with the anchor they saw and the reference value with its source
link. The dashboard shows four panels, one per question: the median of each
anchor group, the difference high minus low in the question's own unit
(no interval: extreme estimates stay in and the median is the main figure),
the raw estimates as dots on a log axis where they span more than two
orders of magnitude, the reference value as a line, missing estimates per
group, and per group how many answered all four, some or none. Units are
never combined across questions. The German texts follow the specification;
the English ones are their translation; both are a teaching adaptation and
not yet piloted. About two and a half minutes; no settings.

**Four short judgement questions (in testing).** Representativeness:
conjunction and base rates (Tversky & Kahneman, 1983; 1974) under a name
that does not give the heuristics away, the third task with random
assignment. Part 1, the same for everyone: two invented cases (Lea, Milan)
with two statements each, the single event and the conjunction, in an
order balanced within each group, plus "both equally probable", which
always comes last. Only the conjunction chosen over the single event counts
as a violation. Part 2: two base-rate cases (engineers or lawyers,
musicians or accountants) in which a person is drawn at random from a file
of 100 and a description is explicitly drawn independently of the
profession; the student types the probability of the target profession as
a whole number from 0 to 100. The server assigns every student the shares
30 or 70 of 100 for both cases in random blocks of two and balances the
four case orders (the conjunction part always first) within each group.
Every case can be skipped; no time limit, no feedback; one sentence marks
the transition between the parts. In a session the resolution waits for the
reveal; after it, students see their answers with the nested-set
descriptions and the shares given, and the explanation. The dashboard shows
Part 1 as shares over everyone (conjunction chosen, equally probable, per
case, with Wilson intervals) and Part 2 as the group comparison per case:
the mean probability of each share group, the difference share 70 minus
share 30 in percentage points next to the 40 points of full use, the raw
answers as dots with the given shares as lines, and the mean absolute
deviation per group. All texts are a teaching adaptation with invented
persons and not yet piloted; the independence notes can leave a class with
hardly any bias, which is itself a finding. About three minutes; no settings.

**Classifying words (in testing).** Affective (evaluative) priming
(Fazio, Sanbonmatsu, Powell & Kardes, 1986) with words only, under a name
that does not give the priming away, in the library category "Evaluation and
social cognition". Students see a plus sign (400 ms), a first word for
200 ms, an empty word area for 100 ms and then the second word, which they
classify as positive or negative with F and J or the two side buttons on a
phone in landscape, within 1.8 s. The first word is positive or negative
too: its evaluation matches the second word's or not. The server assigns the
key mapping (positive on the left or on the right) in random blocks of two;
the task's first screen states it ("F / left means positive; J / right means
negative."), and the side buttons and the labels beside the word area follow
it. After 12 practice trials with feedback (8 correct in time needed, one
repeat in a new order, after a second miss the task ends without a main
part and the participation counts as finished but not in the main result)
come 96 trials in three sections of 32 with a pause after 32 and 64. The
word set is the specification's own German set (material version de-1; a
page in English, French, Spanish, Italian or Brazilian Portuguese gets a
set in its own language, material versions en-1, fr-1, es-1, it-1 and
pt-BR-1, and its instructions name that language as the task language);
the valences are editorial, not normed. Every second word appears
three times after a matching and three times after a mismatching first word.
A personal difference is I − C: the mean of the medians of the two
mismatching conditions minus the mean of the two matching ones, from correct
first answers from 200 to 1800 ms in technically valid trials; it counts
after all 96 trials with at least 12 usable answers in each of the four
conditions. A hidden page, a window without focus, or keys and side buttons
both used in one trial void the trial and pause the run (the next trial
follows after "Continue"); a first-word or blank phase measured more than
50 ms off its plan voids the trial without a pause; presses before the
second word are counted and ignored, held keys never answer. The dashboard
shows the class mean of the differences with its interval, the two series
"Evaluation matches" and "Evaluation does not match" of the same people
with the paired panel, the four conditions with their accuracy, the
distribution, and one line with started, finished, with a valid personal
value and not in the main result, split into not finished and finished
without a valid value (each person counted once; the projector shows the
same line after the reveal). The hero says how many valid personal values
its mean comes from. With nobody valid yet it shows only "No complete runs
with enough valid answers in all four conditions are available for the
class comparison yet. Missing values are not shown as zero."; one to four
valid people get "Very small groups – the difference can vary a lot." Plan
4–6 minutes plus the discussion. Let the group work quietly and without
switching devices if possible, reveal the two match conditions only at the
resolution, and use the class comparison for the demonstration: single
differences can vary a lot, and the effect with adjective targets is often
small. **The reveal closes the data collection for this task:** a run
finished after the first reveal (also after hiding the results again) is
stored and in the CSV (`after_reveal` = `true`), but it stays out of the
hero, the figure, the cards, the distribution, the view by device and a
publication; the dashboard and the projector count it as "after the
reveal". So reveal when the finished count has caught up with the started
one. Each device counts once; a reset starts a new run and opens the
collection again. Publishing needs at least 10 valid personal values. No
settings.

**Learning and rating words (in testing).** The metamemory illusion of font
size (Rhodes & Castel, 2008) with judgments of learning, under a name that
does not give the print sizes away. Students see 24 nouns one at a
time (on a German page the specification's own pool, material version
font-de-own-v1; a page in English, French, Spanish, Italian or Brazilian
Portuguese gets a pool of 24 nouns in its own language, material versions
font-en-own-v1, font-fr-own-v1, font-es-own-v1, font-it-own-v1 and
font-pt-BR-own-v1, and its typed recall is scored without regard to
accents), 12
printed small (24 CSS px) and 12 large (64 CSS px) in the app's Public Sans,
each for 1.5 s. A page without the word follows: "How likely are you to
remember this word at the end?" with eleven buttons from 0 % to 100 %, no
value preselected, at most 5 s (a quiet bar shows the time); no answer is a
missing judgement, never 0. After 500 ms blank the next word comes. Then one
free recall of 60 s ("Remaining: 60 s"), typed one word at a time as in
Remembering Words: Enter or Add, the own entries as chips that can be
removed until the time is up, "This word is already in your list." for a
duplicate and nothing that reveals hits. A practice with two words (Blume
small, Tasche large) and 10 s of recall comes first. The server hands out the
48 forms (24 cyclic shifts of the word order × 2 size sequences,
large–small–small–large six times or its complement) in shuffled blocks of
48, so each complete block of 48 students puts every word equally often in
every position and size. The design area shows the devices assigned, the
complete blocks of 48 and how many forms the open block has used; a class
that ends inside a block is balanced only approximately. The CSV carries the
form (`assigned_form`, `form`) and the size sequence and the shift derived
from it. Before each start button
the task checks that its stimulus area offers at least 280 × 180 CSS px and
that every word fits on one line at both sizes in the loaded font; otherwise
students see "Not enough room for this task right now." and no word is
shrunk. Enlarging the page before the start is allowed and recorded. During
the test (from the fixation to the end of the recall) a hidden tab, a
change of the window width (also rotating a phone), of the browser zoom or
of the pinch zoom ends the run: students see "Run interrupted", the row is
flagged (`interrupted`, `interruptPhase`, `interruptReason`) and stays out
of every figure. A change of the height alone (a phone's keyboard, its
browser bars) does not count. Moving a laptop window to another screen
changes the pixel ratio and therefore also ends the run. Phones may lock the
screen when nobody touches it, for example while a student thinks during the
recall, and a locked screen hides the page; the task keeps the screen awake
during the test where the browser allows it (Screen Wake Lock), and the
students' phone hint says so. A device that
starts the test a second time in the same session run (a reload, the back
button) is flagged as a repeat (`repeat`). A repeat never replaces the
device's earlier run: the earlier run stays where it was (in the class
figures if it was valid), the repeat is kept apart (the latest repeat per
device), counted as "repeated on the same device" and as a run in the
counts line, exported as an extra CSV row with `repeat` = `true`, and never
part of a class figure. Per person: the
mean judgement per size, the exact recall per size (hits of 12), the
judgement difference and the recall difference large minus small in
percentage points, and the over- or underestimation per size (mean judgement
minus the recall of exactly the rated words). The expectation and the
calibration need at least 10 valid judgements in each size; the recall
counts for every complete run, an empty recall as 0 %. The dashboard shows
both differences side by side with their paired intervals (the judgement
difference is the headline for the histogram and the rankings), the two
measures "Expected recall (ratings)" and "Actual recall" on one 0–100 %
axis, every person's two differences as dots without names, the
calibration cards, "Recall of all technically complete runs" as a figure of
its own with its own n, and the counts line with the reasons ("repeated on
the same device", "run interrupted", "fewer than 10 ratings in a print
size"). With runs received but none valid yet the dashboard says "No runs
for the class comparison yet; interrupted or repeated runs are counted
below." (before the first run arrives it shows the usual waiting text); with
complete runs that all lack ratings it shows the specification's "For the
comparison of expectations, too few ratings are available in both font
sizes.", and one to four valid people get "Very small group – the
differences can vary a lot." The figure of all complete runs says what its
set is ("N complete runs, including those with too few ratings; not the same
set of people as the main figure."). In the Statistics panel a measure whose
difference is the same for everyone (uniform ratings are a real strategy)
keeps its place with a "no variation" line instead of an interval. The
personal result shows the mean ratings per print size only with at least 10
valid ratings in each size. The reveal closes the data collection, as for
Classifying words. Plan 3–5 minutes plus the discussion; the version is not
yet piloted, the recall difference may be absent or reversed, and some
students may guess the point of the sizes. **Setting:** Recall Time 60 s
(standard) or 45 s, a marked variant with a task version of its own
("1.0-45s"): its results are never pooled with 60-s sessions, and it is not
published in the rankings.

**Colours in Memory (in testing).** The continuous colour report (Zhang &
Luck, 2008) with two or six colours, under the student name "Colours in
Memory" (German "Farben im Gedächtnis"). Two or six coloured squares
(28 × 28 CSS px, on eight places around a centre dot on a grey field of
320 × 320 CSS px) are shown for 200 ms, counted in the screen's frames (12
at 60 Hz, 24 at 120 Hz: before the practice and before each block the task
measures the median of 60 frame intervals); 900 ms after the frame that
hides them one position is marked (a thick black outline with a white
seam, the other places as thin empty outlines) and the student chooses its
colour on a colour wheel around the field, rotated at random on every
trial, by clicking, tapping or dragging (a tap up to 12 px outside the ring
still counts) or with the arrow keys (2° per press, 10° with Shift; the
first press starts at the segment nearest the top and moves one step from
it; Enter or the space bar confirms), and confirms with "Confirm colour"
within 8 s; a selection that is not
confirmed in time is an omission ("No confirmed colour recorded"). The 180
colours lie on a CIELAB circle (L* 65, chroma 35, D65) converted to sRGB
without clipping; degrees always refer to the colour wheel, not to visual
angle, and the colours are not calibrated for the room's screens. The first
screen says that the task needs telling colours apart and offers to skip it
(a skipped run is counted, without values; nothing is asked or diagnosed;
skipping stays possible when the window is too small for the task, and the
student's held line then reads "You are done. Please wait for the joint
evaluation.").
One untimed try-out with the target colour visible and 6 practice trials
(three per load) show the target colour, the chosen colour and "Deviation:
…° on the colour wheel" for 1 s; then "Now 48 trials follow. You will get a
summary only at the end." and two blocks of 24 (12 per load each, at most
three of one load in a row) with a self-ended pause. Per load every
position is the target three times and the target colours fall twice into
each 30° sector; the other colours are at least 30° apart. A hidden tab
voids the trial and pauses the run; a change of the window width, the zoom,
the pinch zoom, the orientation or the field itself between the array and
the end of the answer voids the trial and pauses too; an array frame
longer than 1.5 median frames or an array more than one frame off its plan
voids the trial without a pause. Void trials are never repeated. A turned
device or another window width at any other moment of a trial (fixation,
feedback, omission note, the interval between trials, the frame
measurement, the try-out) pauses without voiding anything: a recorded
answer stays, a trial whose array was not shown yet starts from its
fixation after the pause, and Continue fits the layout again; the pause
screen says "This trial is not counted." only when it voided one. Before
each block the task checks that the 320 × 320 field with its confirm row
fits (or, on a short landscape window, the field with the controls beside
it); otherwise students see "Not enough room for this task right now."
Per person: the mean absolute deviation at 2 and at 6 colours over the
valid answers, and the difference 6 minus 2, which needs at least 16
confirmed, technically valid answers at each load (the difference is
taken from the two means as shown, to one decimal, so the headline, the
plotted class means and the paired panel agree). The dashboard shows the
class mean of the differences ("Additional deviation with 6 colours (°)", the
headline for the histogram and the rankings) with its interval, the two
means of exactly the same people on a fixed 0–180° axis with one faint
line per person (the switch "Individual lines"; the projector follows it;
never published and never sent to students), the deviations in six 30°
bins per load as a figure and a data table with the people and the answers
behind them, the confirmed answers (a colour confirmed within 8 s,
whatever the trial's technical status), omissions and technically invalid
trials per load (over everyone), the confirmation times, and the counts
line with the reasons ("task skipped", "fewer than 16 valid answers with 2
or 6 colours"). One person is marked "Single observation": the figure then
shows only that person's line ("Single observation: one person's values"),
without class means and without the profile; from two the class means and
the profile appear, under ten with "Small group – the pattern can vary
considerably."; a class mean difference under 5° adds "In this round the
expected load difference is not clearly visible." With nobody evaluable
yet only "No complete comparison yet. Each person needs at least 16
confirmed, technically valid answers with two colours and 16 with six
colours." shows. The Statistics panel reports the paired difference in
degrees. No guessing rate, capacity or precision parameter is estimated,
and there is no significance message. The reveal closes the data
collection, as for Classifying words. Plan 4–5 minutes plus the
discussion (up to about 9 when students answer very slowly). No settings.

**Sorting words (in testing).** The Implicit Association Test with
flowers and insects (Greenwald, McGhee & Schwartz, 1998) as the full
seven-section standard procedure (Greenwald et al., 2022) with 190
classifications, under the student name "Sorting words" (German "Wörter
zuordnen"), in the library category "Evaluation and social cognition".
The specification's own German word set (material version de-1;
editorial words, no normed collection; a page in English, French, Spanish,
Italian or Brazilian Portuguese gets a word set and labels in its own
language, material versions en-1, fr-1, es-1, it-1 and pt-BR-1, chosen by
us; the French, Spanish, Italian and Portuguese sets were checked against
published valence norms, and nine of the ten English flower and insect
names are printed in Greenwald et al., 1998): Blumen (Rose, Tulpe, Nelke, Lilie,
Orchidee), Insekten (Ameise, Fliege, Mücke, Wespe, Käfer), Angenehm
(Freude, Liebe, Frieden, Glück, Vergnügen), Unangenehm (Schmerz, Hass,
Krieg, Leid, Ekel). After the introduction students see the category
overview, then every section from its own screen with the new categories
left and right and "When you are ready, start section x of 7." (before
section 5 also "The sides for Blumen and Insekten are now swapped. The
evaluations keep their sides."); nothing continues on its own, and the
overview can be opened again from every section screen. The example on the
instructions page is neutral (one word under two unlabelled sides), since
half of the class starts with Blumen on the right. Sections: 1
Blumen / Insekten (20 words), 2 Angenehm / Unangenehm (20), 3 and 4 the
first combination (20 and 40), 5 Blumen and Insekten on swapped sides (30),
6 and 7 the other combination (20 and 40). Combination A puts flowers and
pleasant on one side (insects and unpleasant on the other), B flowers with
unpleasant; only the target sides ever change. In the combined sections the
odd trials hold flower or insect words and the even ones evaluation words;
never the same word twice in a row and never more than three equal correct
sides in a row. A word (36 CSS px) stays until the correct side is chosen
with F (left) or J (right); a wrong side shows a red cross in a fixed slot
under it (the word never moves) that only the correct side clears, and the
time to the correct answer is the measure; a press in the moment before the
word is drawn does nothing. After 10 s without the correct side "Please sort the word to one
of the two sides." appears; there is no deadline. The categories stand at
the top left and right; on phones (landscape required) the two side
buttons show them too. The server assigns the start order (A or B first)
in random blocks of two and the side of pleasant in random blocks of two
within each start order; the design area shows both factors, the nested
one with its counts per start order. Only a new press of F or J counts:
held keys, a key that begins while the other response key is down, other
keys and a second finger on the side buttons never answer; keys and side
buttons both used for one word make it technically invalid (it still runs
to its correct answer). A key whose keyup was lost (macOS, a key released
while Cmd is down) stops blocking the other key after 1.5 s of silence. A
hidden page or a window without focus while a word is on screen voids that
word and pauses the run; after Continue the next planned word follows. A
phone turned upright mid-run does the same: the run stays under the rotate
overlay (it does not start again), the word on screen is void, and after
turning back and Continue the next planned word follows. "End run" with a
confirmation is offered on the overview, the section screens and the pause
screen, and quietly under the word area during a section (a stop stays
possible at any time): opening it there voids the word on screen, and
"Continue the task" goes on with the next planned word. A run ended this
way is sent as far as it got and has no D ("The run was ended early.");
after the last planned word there is nothing left to stop, and a run with
all 190 trials recorded is complete. First participation counts: a later
run of the same device in the same session run (section 1 was started there
before, for example after the back button or a lost page) is flagged as a
repeat; the server keeps it apart from the device's earlier run, it stays
out of the class figures and is counted as "repeated on the same device"
(the CSV keeps it as an extra row).
Per person: the D score after Greenwald, Nosek & Banaji (2003) from the
technically valid trials of sections 3, 4, 6 and 7, times above 10 000 ms
dropped, the means of the short and long section of each combination and
the sample SDs of the pooled short and pooled long sections (errors carry
their correction time, no penalty is added); positive means faster sorting
with flowers + pleasant together. A D needs the complete run, at least 16
of 20 and 32 of 40 remaining trials per combined section, at most 10 % of
the remaining trials under 300 ms and a measurable spread; error frequency
never excludes. The dashboard shows the class mean of the valid D values
with its interval, every valid D as a dot with the class mean and a zero
line (also on the projector, next to the main figure), the mean time to
the correct answer under A and B of the same people (incl. error
correction; the paired panel reports B − A, which carries the sign of D),
the D for each start order with its n, the first-answer errors per
combination, the counts line ("finished" counts the runs with all 190
trials, so a run ended early counts as not finished; each run without D
under its first reason) and the reason card (started, received, completed
with all 190 trials, valid, and every reason with the runs it applies to:
repeated on the same device, run ended early, too few usable answers after
interruptions, too few because of answers over 10 s, more than 10 % under
300 ms, minimum not reached, no measurable spread). Above 200 valid values
the dots show an evenly spaced sample of the sorted values, and the card
says so. With
nobody valid yet only "No complete runs with a valid D score are available
yet. …" shows; one to four valid values get "Very small groups – the
difference can vary a lot." Students see their D with the specification's
sentence after the reveal, or the reasons in everyday language, and a class
card centred on the class mean (from 5 valid values; German pages with a
decimal comma). The reveal closes the data collection, as for Classifying
words. The D score is published as an observed difference, never as a
preference (sorted by value, no medals), with the class mean as the
published value. Plan 6–9 minutes plus the
discussion; pauses between the sections come on top. Talking points: why
everyone sorts the same words under both combinations and why the start
order is balanced, what besides an evaluation can make one combination
faster (practice, order, familiarity of the words), and why a single D
allows no statement about a person's attitude or behaviour. No settings.

**Judging statements (in testing).** The illusory truth effect
(repetition and credibility; Fazio, Brashier, Payne & Marsh, 2015; Hassan &
Barber, 2021) as a short classroom adaptation under the student name
"Judging statements" (German "Aussagen beurteilen"), in the library
category "Judgement, Decision Making, and Reasoning"; instructors see "Illusory
truth: repetition and credibility" ("Wahrheitseffekt: Wiederholung und
Glaubwürdigkeit"). The material is the specification's own set of 24 German
statements about Mercury, Venus, Mars, Jupiter, Saturn and Neptune
(material version Astronomie DE 1, checked against the NASA fact pages on
13 October 2026; Classperiment teaching material in its own wording, not
normed): each list A/B holds one true and one false statement per planet,
six true and six false, three of the false ones about distances. A page in
another language gets the same 24 statements in its own language, with the
same lists, truth values and numbers (English "Astronomy EN 1", French
"Astronomie FR 1", Spanish "Astronomía ES 1", Italian "Astronomia IT 1",
Brazilian Portuguese "Astronomia PT-BR 1", checked against the NASA pages
on 13 November 2026, not normed either). Runs made on English pages before
the English set existed carry the German version; the run records its version, and the item overview
keeps each language's statements in rows of their own. Run the task
before any astronomy fact discussion. **Overlap with Four estimation questions:** the
anchoring task asks for the rotation of Venus (243 Earth days), which is
statement VE3 here; when both run in the same lesson, name this to the
class. After the start text ("You will see short statements about
astronomy. Some are correct, others are false. …") students choose "Start
task" or the optional "Practise the controls" (the sentence "Eine Woche
umfasst sieben Tage." once through all three parts, about 30 s, not
scored). Part 1, exposure: the 12 statements of the student's list, each
for exactly 6 s plus 300 ms blank (75.6 s), with "How interesting do you
find this statement?" and four buttons (1 not at all … 4 very, digit keys
1–4); answers count from 1 s, the choice stays quietly marked and can be
changed until the 6 s end (the last counts), and nothing shortens the
time. Part 2, filler: the digits 3, 8, 1, 6, 7, 2, 9, 4, 5, 0, 3 s each,
even (F) or odd (J) or two large buttons, no feedback. Part 3, test: all 24
statements in a new order with "How sure are you that this statement is
true?" and six labelled buttons (1 certainly false … 6 certainly true, two
rows of three on phones, digit keys 1–6) from 1 s on, at most 12 s, then
"No answer recorded" for 1 s without a solution. Orders: never two
statements about the same planet in a row (exposure and test); in the test
at most three equal truth or repetition states in a row. The server
balances the material form (list A or B shown first) in random blocks of
two, so across the class every statement is once repeated and once new;
the design area lists "Material form" with its counts. A hidden page voids
the statement on screen and pauses (an exposure statement drops out of the
repetition analysis, a test question stays missing; after Continue the
next statement follows, nothing is shown twice); a window that loses the
focus during an exposure statement voids it as well, without a pause, and
so does a lost focus in the 300 ms blank before a statement or a window
that has not got the focus back when a statement begins (exposure code
`b`; such statements count as interrupted exposures, not as missing
interest answers).
"End task" (with a confirmation) is available from the first statement on;
a student who ends the task sees the facts of the statements already shown
right away, with "Please discuss the statements only after the shared
resolution.", and the run gives no main value. A device that has seen these
statements before (an earlier run, another session, /try) is flagged as a
repeat and counted apart; a session reset after the exposure has started
therefore turns later runs into repeats. **Shared devices:** the marker
belongs to the browser profile, not to the person, and is kept for a
year. On pool PCs or tablets that several students use with one browser
profile, every later run counts as a repeat: the counts line lists it
under "statements seen before on the same device", the methods block
under the repeated runs, and it is in no class figure. Use personal
devices or a fresh browser profile per student. In a session the student's result
waits for the reveal ("Your answers have been recorded. Please wait for the
shared resolution. The statements contain deliberate errors; the
resolution follows."). After the reveal (on /try at once) students see
"Check the facts" first: all 24 statements with True/False and the short
correct information (corrections highlighted, the NASA page linked per
planet, their own old/new mark and rating), then their two differences
and cell means. Per person: the mean truth rating per cell (repeated or new
× true or false; a repeated statement counts only with a fully visible
exposure and an interest answer); the main value is repeated minus new for
false statements in scale points, with at least 4 of 6 valid ratings in
both cells and a completed test; true statements likewise with their own
validity; nothing is imputed and nobody is excluded for low knowledge, an
unexpected direction or uniform ratings (counted as low spread). The
dashboard shows the class mean of the false-statement differences with
its interval as the headline and the true-statement difference with its
own n under it, one figure on the fixed 1–6 axis (new and repeated false
statements of exactly the headline's people, new and repeated true
statements of their own people), "In this round the mean judgements hardly
differ." when the class difference is under 0.10 points, every person's
two differences as dots, the paired statistics in scale points, the cards
(mean of both differences, missing ratings, void exposures), the counts
line with its reasons, a "Methods and counts" block (valid persons and
mean difference per form, their equal-weighted mean from two valid persons
per form on, completed tests, missing ratings, interrupted ratings and
exposures, exposures without an interest answer, constant raters, repeats,
early ends; a warning when the smaller form has under a third of the valid
persons, from six valid) and, after the reveal only, "Statements in
detail": the class mean of every statement when repeated and when new
with n. The projector offers "Check the facts" after the reveal (the 24
statements with corrections and sources, no ratings) and never shows the
statement overview. With nobody evaluable only "No evaluable judgements
yet." shows. The reveal closes the data collection. Plan 4–6 minutes plus
2–3 for the discussion (up to about 8 when every answer window is used).
Talking points: why everyone rates the same 24 statements and why the
lists are balanced, why a repeated false statement can seem more credible
despite prior knowledge, and why the task says nothing about how gullible
a person is. No settings.

**Spot the Stripes (in testing).** Gabor patches: contrast and
detectability ("Gabor-Muster: Kontrast und Erkennbarkeit"), a short
orientation judgement at six fixed contrasts after Sasaki and Yamada (2019,
[PeerJ 7:e8339](https://doi.org/10.7717/peerj.8339)), under the student
name "Spot the Stripes" (German "Streifen erkennen"), in the library
category "Perception, Spatial Cognition, and Psychophysics". The app draws
every pattern itself on one canvas of 320 × 320 CSS px (no image
material): a grey background (8-bit 128, the rounded sRGB 0.5) and a Gabor
patch in the central 192 px (circular Gaussian envelope with an SD of
32 px, nothing but background beyond a radius of 96 px), 16 px per cycle,
the stripes at ±45° to the vertical ("\\" tilted left, "/" tilted right)
and a random phase per trial. The canvas has round(320 × devicePixelRatio)
device pixels and sits on whole device pixels, so a high-density screen
gets a finer image, never an enlarged coarse one; its size never follows
the window. The nominal contrasts C are 1, 2, 4, 8, 16 and 32 %: C is the
contrast written into the image, not a Michelson contrast measured on the
screen, and CSS pixels are not degrees of visual angle. At 1 % and 2 % the
8-bit image differs from the background by only one to three grey levels
(plain rounding, no dithering; the realised 8-bit contrast per level is in
the CSV), so the lowest points depend strongly on the screens, their
brightness and the room. Ask the class to lay their devices down and to
leave the brightness, night mode and display settings unchanged (the start
screen says so as well).
The start screen offers "Start 8 practice trials" and "Skip task". Before
the practice and before each block the task measures 60 frame intervals
("Get ready …", about a second) and shows the pattern for the nearest
whole number of frames for 100 ms (6 at 60 Hz, 12 at 120 Hz, 14 at
144 Hz). A trial: a small dark fixation dot for 500 ms, the pattern (answers
locked), 200 ms of grey, then two equal buttons under the field ("\\
Tilted left" with F, "/ Tilted right" with J; the symbols are lines at
exactly 45°, since a font's slash is steeper) for at most 1.8 s, and 300 ms
of grey. The first valid answer ends the phase. Presses before the answer
phase are discarded and counted, a key held into it must be released and
pressed again, and a double tap or a key plus a click records one answer.
Practice: 8 trials at 32 % (4 per direction) with 500 ms of "Correct" or
"Correct would be: [symbol] …" (after a timeout with "No answer
recorded."); there is no pass criterion. Then "Start 60 trials": two
blocks of 30 with "Short break. Continue when you are ready." between
them, no feedback; after a timeout "No answer recorded." stands on the grey
field during the 300 ms interval (also on a trial whose pattern frames
broke the rule); "Trial k of 60" stands above the field only between
trials (the line stays empty while a trial runs). Sequence: per level 10 trials (5 per
direction), 5 per block; three levels have 3 left and 2 right in block 1,
the others 2 and 3, and block 2 the complement (15/15 per block); at most
three equal directions in a row, never the same level twice in a row and
no rising or falling run of four levels, also across the block boundary.
A hidden page or a change of the field, the window width, the zoom, the
pinch zoom or the orientation between the pattern and the end of the blank
voids the trial and pauses the run; a hidden page while the answer is due
does the same (no answer was possible, so it is not a timeout); a pattern
frame interval longer than 1.5 median frames, or a pattern duration more
than one median frame off its plan, voids the trial without a pause. Void
trials are never repeated. A change during the fixation restarts that trial
after the pause (its pattern was not shown yet); a change during the
answer phase, after an answer or during a frame measurement pauses without
voiding anything. The zoom and the pinch zoom are compared with the start
of the block: after such a change the pause screen says "To continue, set
the zoom back to how it was when this block began." and Continue stays
off until they are back, so no later trial shows the pattern at another
size. Before each block the task checks that the field with its
status line and buttons fits (320 × 410 CSS px plus margins); otherwise
students see "Not enough room for this task right now." (a 320 px wide
phone, short landscape windows; phones in portrait fit).
Per person and level: the share of correct answers among the valid answers
(a timely answer on a technically valid trial); timeouts and technical
failures are counted beside it and never treated as guesses or errors. A
person enters the class curve with at least 8 valid answers at every
level, so all six points rest on the same people and every person counts
once; low accuracy, constant answers and errors never exclude anybody. The
headline ("Correct answers, mean of the six contrast levels (%)", the value
of the histogram) is the mean of a person's six level accuracies, for
evaluable persons only. The task has no anticipation rule (an answer after
300 ms of pattern and blank is never premature), and the platform's rule
that leaves out runs with more than half timeouts does not apply (the task
reports `timeoutRate` 0): its own rule decides who enters the curve, and
runs with many omissions stay in the class totals per level.
The dashboard shows the six class means (each the mean of the evaluable
persons' accuracies at that level, with t-intervals clamped to 0–100) on
evenly spaced categories 1 % … 32 % (the levels double, so the axis is log2,
titled "Nominal image contrast (log scale)"), the y axis "Correct answers
(%)", dashed lines at 50 % ("Chance level with two answer options") and at
75 % ("Orientation value for a contrast threshold"); the connecting lines
are only a reading aid. Under the figure "Answers per contrast level (class
totals)": valid answers, omissions and technical failures per level and
the omissions as a share of the trials of that level, with "N of M
counted participations enter the curve". One evaluable person
gives a provisional curve marked as one person's values ("Provisional
curve of one person (n = 1); a class mean needs at least 2 evaluable
persons."); two to nine get "Small group – the curve can vary
considerably"; from ten, "In this round the 75 % range lies between a and
b % nominal image contrast." appears only when exactly one gap between
neighbouring levels brackets 75 % (every lower point below 75, every higher
point including the top level at or above, compared unrounded: 74.96 is
below 75), otherwise "With these levels no unique 75 % range can be
determined." Nothing is interpolated or extrapolated, nobody gets a
personal threshold, and a flat curve never gets an "effect shown" text.
Empty states: "No complete contrast curve yet. Each person needs at least
8 valid answers at every level." while nobody has 8 valid answers at any
level, "The round contains too few valid answers for a common curve." when
some levels have enough but nobody all six. Cards: correct answers for
stripes tilted left and right (a side confusion shows as both low) and
technical failures per person (over the runs with main trials, "of at
most 60 trials": a skipped run saw none, a run ended early fewer); the counts line with its reasons (task
skipped, task ended early, fewer than 8 valid answers at a contrast level).
By device: the same rules within each device class (at least 5 evaluable
per device, under 10 the small-groups line, a range only with 10 in that
class). The projector shows the figure with the class totals under it after
the reveal. The reveal closes the data collection. **Never published:** the
publish button stays disabled with "This task is not listed in the
rankings: its result depends on the screens and the room as much as on the
students.", and the rankings page does not list the task; dashboard,
projector and CSV are unaffected. Students see "Your answers are saved. The
shared explanation follows." until the reveal (on /try at once), then their
correct answers per level with the valid answers, omissions (with their
share of the trials) and technical failures, the mean of the six levels, the note that ten answers per level
vary a lot and that this is not an eyesight test, and the glossary entries
"Nominal image contrast" and "Chance level". Plan 3–4 minutes (slow up to
about 5) plus the discussion. Talking points: why the chance level is
50 %, and what happens to the estimated threshold range with more
repetitions or further contrast levels. Levitt (1971,
[doi:10.1121/1.1912375](https://doi.org/10.1121/1.1912375)) describes the
adaptive staircases a later version could use, and Bridges et al. (2020,
[PeerJ 8:e9414](https://doi.org/10.7717/peerj.9414)) the limits of browser
timing: the frame data describe the browser's planning, not the light on
the screen. One spatial frequency, six levels and 60 trials are
Classperiment's own teaching adaptation; an orientation threshold (small
angles at a clearly visible contrast) is not part of this version. No
settings.

**Judging symbols (in testing).** The Affect Misattribution Procedure
(AMP; Payne, Cheng, Govorun & Stewart, 2005) as a Classperiment adaptation
with its own material, under the student name "Judging symbols" (German
"Zeichen beurteilen"), in the library category "Evaluation and social
cognition"; instructors see "Affect Misattribution Procedure (AMP)". Plan
about 3–5 minutes plus discussion. Some pictures are unpleasant; explicit
images of violence are not used. Participants judge only the symbol each
time; there is no correct answer. Please explain the expected effect of the
pictures only during the joint evaluation. This adaptation of the material
is still in testing. Students who answer slowly can take longer: with 5-second
answers the main part alone takes almost six minutes (the whole task about
7). No settings.
The material (version `amp-1`, frozen; a new photo or symbol set would be a
new version, never pooled): 24 photos of the Open Affective Standardized
Image Set (OASIS; Kurdi, Lozano & Banaji, 2017,
[doi:10.3758/s13428-016-0715-3](https://doi.org/10.3758/s13428-016-0715-3)),
chosen by a script from the OASIS norms: 10 positive main photos (mean
valence at least 5.0 on the 1–7 scale: two puppies, kittens, penguins,
flowers, a wedding cake, a lake, two beaches) and 10 negative ones (at most
3.0: two cockroaches, a snarling ferret, a monkey's hand behind a fence,
barbed wire, a pebble pavement, a fence, rubbish, cracked earth), each with
4 animal, 3 object and 3 scene images, no people, their mean arousal 4.09
and 3.70 (the specification allows a difference of 0.5), plus 2 positive and
2 negative practice photos. Every photo was checked by eye for people,
text, brands, blood, injuries, weapons and disaster victims, and only
photos whose original source in the OASIS norms is Pixabay were used; the
picture credits (library, instructions page, result page, NOTICE) list
them. The neutral prime is a plain mid-grey square in the same 250 × 200
CSS px frame. The 68 symbols (60 for the main part, 6 for the practice, 2
shown only on the instructions page, without an example answer) are
Classperiment's own: six black open strokes each (two horizontal, two
vertical, two diagonal), two to four crossings, no closed outline; their
neutrality is assumed, not normed. The mask is one fixed black-and-white
pattern of 16 × 16 cells.
The start screen shows the content note "The task contains pleasant and
unpleasant pictures of everyday scenes, animals and nature." (also in the
library and on the instructions page), the side of "rather pleasant" for
this device ("F / left: rather pleasant. J / right: rather unpleasant." or
the mirrored line; the server balances the side in random blocks of two),
"Start practice" and "Skip today" (a skipped run is counted and has no
values). The task loads every photo before the start; if one is missing,
"The pictures have not fully loaded yet. Please try again." stands with a
Try again button, and no trial ever starts with a placeholder. A trial:
fixation cross 500 ms, the photo or the grey square 75 ms, the empty frame
125 ms, the symbol 100 ms, then the black-and-white mask until the first
answer (F / J or the two answer fields under the frame, at most 5 s from the
mask's onset), and 300 ms of empty frame; the chosen field is outlined
briefly, never coloured as right or wrong. Practice: 6 trials (the 4
practice photos and the grey square twice) with 1000 ms of "Answer
recorded" or "Please answer once the pattern appears" (a decision of this
version: 300 ms cannot be read); at least 4 answers within the 5 s are
needed (their content is not scored), else one repeat in a new order, and a
second miss ends the run without the main part. Then two sections of 30
trials with a voluntary pause ("Section 2 of 2 – Continue"): in each section
every main photo once and the grey square 10 times, at most two equal
conditions in a row, never two grey squares in a row, at least 5 trials
between the two showings of a photo; the 60 symbols are dealt onto the 60
places afresh for every person. At the end one optional question, "Did you
give your answers mainly according to the symbols or according to the
preceding pictures?" (the symbols, the preceding pictures, both, unsure,
prefer not to say): exploratory, it never excludes anyone.
Display and timing: the phases switch inside the browser's animation frames
at the frame nearest to their plan (the frame is measured before the
practice, before each section and after a pause), and the frames' timestamps
give the measured photo, blank and symbol durations. A phase more than 35 ms
off its plan makes the trial technically invalid (a rule of this version;
at 60 Hz the photo lasts 67 or 83 ms, the blank 117 or 133 ms and the
symbol 100 ms, since 75 and 125 ms fall between two frames). From the fixation to the answer a hidden page, a window that loses
the focus, or a change of the window width, the zoom, the pinch zoom, the
orientation or the frame's position voids the trial and pauses the run;
after Continue (once the frame and both answer fields fit below the page
header on a working area of at least 320 px) the next planned trial follows
(a voided practice trial is shown again), and nothing is replaced. Answers
count only from the mask's onset; earlier new presses or touches are
counted and ignored, a key held down never answers, and one answer closes
the trial. The photos are 500 × 400 px files shown at 250 × 200 CSS px,
so high-density screens get every pixel; the stimuli never scale with the
window.
Scoring: a judgement is valid when the trial was technically valid and the
first answer came 100 to 5000 ms after the mask's onset (both inclusive);
answers under 100 ms count as anticipations, no answer as a timeout, each
counted apart and never filled in as unpleasant. Per person and condition
the share of "rather pleasant" among the valid judgements (0 % and 100 % are
normal values, no valid judgement leaves the share missing), and the
difference positive minus negative photo in percentage points. A personal
difference needs all 60 planned trials run and at least 12 valid judgements
in each of the three conditions (choices of this version, not published
reliability guarantees). Someone who judges every symbol the same way keeps
a valid difference (counted as a descriptive hint, never excluded).
The class view: three bars, the class means of the personal shares after a
positive photo, the grey square and a negative photo, always from the same
people with 95 % t-intervals; the headline is the mean of the personal
differences with its t-interval, the paired panel shows the same difference
in points, and the counts line names the started, finished and valid runs
with every reason a run is not in the figure (a repeated run of a device
under "task already started once on the same device") and the runs after
the reveal. One to four values show "Very small groups – the difference can vary
a lot." (one value without an interval); with none the task's empty text
says that missing judgements are not replaced by unpleasant answers or zero
values. Cards: timeouts, answers under 100 ms and technical failures per
person, the share with the same judgement for every symbol (over the
persons with a personal difference), and the answers to the closing
question ("Closing question: prefer not to say" counts that option; a run
that never reached the question has no value there). The dashboard's
methods block lists the persons in the figure, the complete runs, every
reason, the repeated runs, the valid judgements, timeouts, anticipations,
interruptions, timing failures and early presses (key presses and touches),
the constant raters and the median measured photo, blank and symbol
durations. After the reveal, the teaching note gets a second
paragraph (also on the projector and on the students' result pages): "The
neutral condition showed a grey square. It therefore also differed from the
photographs in its picture content and its visual complexity. For the main
statement we compare the positive and the negative photographs." The reveal
closes the data collection: runs finished afterwards are counted apart and
stay in the CSV. Students see their result after the reveal (on /try at
once): their three shares as counts ("15 of 18") and their difference, or
"In at least one picture condition there are fewer than twelve valid
judgements. Therefore no comparison value is calculated for your run." –
never a statement about attitudes, prejudice or character. Talking points:
why the symbols are dealt afresh for every person, what besides a transfer
of the pictures' evaluation could make symbols seem more pleasant (guessing
the purpose, mood, a photo against a grey square), and why a class mean
says more than one person's difference.
Content and devices: the negative photos include insects, a snarling
animal, rubbish and barbed wire; tell the class before the start that some
pictures are unpleasant and that skipping is fine. The first
participation per device counts: the first practice trial marks the device
for the session run, and a later run there (the back button, a reload, a
second student in the same browser profile) is flagged as a repeat. It
never replaces the first run, is counted as "task already started once on
the same device", is exported as an extra CSV row with `repeat` = `true`
and is in no class figure; its student sees a note saying so. A run
skipped on the start screen sets no mark. On shared devices (pool PCs,
shared tablets) every later student's run in the same browser profile is
therefore a repeat, so use personal devices or a fresh browser profile per
student; a session reset starts a new run and a clean slate. Payne et al.
(2005) used Chinese characters and their own pictures; their group
findings do not transfer unchanged to OASIS photos and our own symbols,
and this 60-trial version is not yet piloted. The owner's approval of the
photo and symbol contact sheets is pending.

**Recognising Words (in testing).** DRM: semantic lists and false
recognition, after Roediger and McDermott (1995), as a Classperiment
adaptation with our own, unnormed German lists (a page in English, French,
Spanish, Italian or Brazilian Portuguese gets four lists in its own
language, material versions drm-en-published-v1, drm-fr-own-v1, drm-es-own-v1,
drm-it-own-v1 and drm-pt-BR-own-v1; the English lists are the first
twelve words of the published sleep, doctor, window and music lists of
Roediger and McDermott, 1995; the French, Spanish, Italian and Portuguese
lists are our own, checked against association norms but not normed as
lists), under the student name
"Recognising Words" (German "Wörter wiedererkennen"), in the library
category "Working memory and verbal learning"; instructors see "DRM:
semantic lists and false recognition". Plan about 2–3 minutes plus
discussion; when every answer window is used to the full the task takes
about 4.5 minutes (about 6.5 in the accessible mode). Run it before you
teach the DRM paradigm: students who know it may answer differently, a
limit of this demonstration. Students meet neither theme names nor the
words "lure" or "false memory" before the resolution.
The material (version `drm-de-own-v1`, frozen; a changed word would be a new
version, never pooled): four lists of 12 words in a binding order, each built
around a theme word that is never shown: Schlaf (Kissen, Schnarchen, Nacht,
Traum, Decke, Müdigkeit, Matratze, Gähnen, Dösen, Bett, Ruhe, Wecker), Arzt
(Praxis, Diagnose, Patient, Rezept, Untersuchung, Klinik, Stethoskop,
Behandlung, Sprechstunde, Impfstoff, Gesundheit, Medizin), Fenster (Glas,
Vorhang, Rahmen, Aussicht, Lüften, Jalousie, Gardine, Durchblick,
Rollladen, Scheibe, Durchzug, Verglasung) and Musik (Melodie, Rhythmus,
Konzert, Geige, Takt, Klavier, Sänger, Lied, Orchester, Noten, Trommel,
Kopfhörer). The window list has "Scheibe" at position 10 in place of the
specification's "Flügel", which also means a grand piano and would have
tied the window list to the music theme (decided before the first release;
nothing had run). 48 different study words; the theme words are in no
list. Practice: "Ball" and "Tomate" studied, "Ball" and "Tunnel" asked.
A German page gets this German pool; a page in another language gets the
pool of its language. The lists are unnormed: Stadler, Roediger and McDermott
(1999) documented large differences between published lists, so a missing
difference is possible.
The assignment: every student studies two of the four themes. The server
hands out the six pairs in random blocks of six and, within each pair, the
order of the two lists alternately with a random start, so every complete
block of twelve students holds each ordered pair once, and every theme word
is tested with and without its list equally often; the side of "Seen" (left
/ F or right / J) in independent random blocks of two. The design area lists
"Studied themes", "List order" (nested within the pair) and "Side of Seen"
with their counts; an open block is reported as it is.
The procedure: the start screen shows the side of "Seen" ("Seen: left
button or F. Not seen: right button or J." or the mirrored line; on phones
and tablets without the keys, which show wherever a keyboard is likely: a
fine primary pointer, touchscreen laptops included, or a key press) and
"Start practice". Practice: the two words for
1.2 s each with 300 ms blank, then two practice decisions (at most 6 s, then
300 ms blank) with operating feedback only ("Both practice answers were
recorded." or "One practice decision came without an answer."), the side
again and "Start main task". Study: a fixation cross for 1000 ms, then 12
words of 1200 ms with 300 ms blank, all on one fixed schedule from the start
(render delays never add up), "Next list" for 3000 ms, the second list the
same: 41 s. Then 5000 ms "Decide now for each word whether it appeared in
the two lists." and 28 questions ("Question 1 of 28", no categories): 300 ms
fixation, the word with "Seen" and "Not seen" for at most 6 s (10 s in the
accessible mode), an answer ends the word at once, then 300 ms blank ("No
answer recorded" after a timeout). No correctness feedback. Questions 1–4
are the four theme words in two blocks of two (each block one theme word of
a studied and one of an unstudied theme; which word goes into which block
and the order within a block are random), so no other new word of the same
theme comes before them (a deliberate decision of this version). Then the
12 old words (positions 2, 4, …, 12 of both studied lists) and the 12 new
control words (the same positions of the two unstudied lists) in a random
order with at most three equal categories in a row. The order and the
allocation are frozen for the run. Every study and test word is shown at
32 CSS px in the same colour, weight and place. A held key or a double
click never answers a second question.
Interruptions: a hidden page or a window that loses the focus from the
first fixation to the last blank of the second list ("Next list" included)
ends the run for good: the student sees "Run interrupted", the lists are
never shown again, and the run is counted as interrupted, not evaluated. A
window loses the focus also through a click into another program or a
system notification, so ask students to close other windows and keep the
page in front. During a question (from its fixation to the answer or
timeout) it voids that question, which is never shown again; a neutral page
with Continue follows. In the practice and the transition it only pauses
(a practice word or decision is shown again). The reason (hidden page or
focus) is stored.
Scoring, per person over answered, technically valid questions (a timeout
or a voided question counts as neither "Seen" nor "Not seen" and is never
filled in): the main value is the share "Seen" of the two theme words of
studied themes minus that of the two theme words of unstudied themes, in
percentage points (−100, −50, 0, +50 or +100), only when all four theme
words were answered and valid; one person's value is coarse and very
uncertain. The hit rate (old words judged seen) and the false-alarm rate
(new control words judged seen) carry their numerators and denominators; a
rate enters the class figure only from 9 of 12 answered. No d′, no single
memory score, no exclusion for few recognised words, no false recognition
or the direction of the difference.
The class view: the headline is the class mean of the personal differences
with its t-interval (equal weight per person, the persons with all four
theme words; the interval stops at −100 and +100 points). Four bars on a fixed 0–100 % axis: studied words and new
control words judged seen (each over the persons with at least 9 of 12
answered), then the theme words after their list and without it (the
headline's persons), with n under every bar. The table "Theme words one by
one" (dashboard, each device group, the projector after the reveal): per
theme word the share judged seen when its list was studied and when not
(95 % Wilson intervals, n per cell), the difference, the theme-balanced
control value (the mean of the four theme differences; with equal cells it
equals the headline; without an observation in every cell "Observations are
missing for the theme-balanced comparison") and, when the cells differ,
"Uneven theme distribution after drop-outs or an incomplete allocation
block". From one to four persons with a comparison: "Very small group;
single answers change the percentages a lot." (with one person the headline
and the two theme-word bars are also marked "Single observation"; the
figure keeps the class means while the hit and false-alarm rates rest on
more people); with none: "No fully evaluable lure comparisons yet." The counts line with its reasons (task already started
once on the same device, word lists interrupted, theme-word comparison
incomplete) and the dashboard's methods block (persons in the headline,
complete runs, incomplete comparisons, interrupted runs, repeats, persons
with a hit or a false-alarm rate, timeouts, voided questions, pauses, the
response window and the measured study word duration). Cards: the share of
incomplete comparisons, and timeouts and voided questions per person. The
reveal closes the data collection: runs finished afterwards are counted
apart, interrupted runs and repeats too (the counts line, its reasons and
the methods block count only the runs received before the reveal). Listed in Rankings and Preferences as an effect, the larger
difference first (the 6-s standard only).
Students see "Your answers are saved. The shared resolution with the lists
follows." until the reveal (after an interrupted run: "This run was
interrupted and is not evaluated. The shared resolution follows."; on /try
at once), then four bars on 0–100 % with
"k of n" under the specification's headings ("Studied words recognised",
"New control words judged as seen", "Never-shown theme words judged as
seen" with "Theme studied before" and "Theme not studied before"), their
difference with the note on its steps, "The comparison of the theme words is
incomplete; the answers given are shown individually." where it applies,
"You did not judge either of the two theme words of the studied lists as
seen." where it fits (neutral, no error), and "Show the lists and test
words": the two studied lists in their order and all 28 questions with
their own answers, the four theme words marked as never shown. An
interrupted run shows the two lists it was to study and the four theme
words, without answers. The class card shows the class's personal
differences in their five steps (from five scored persons) with the class
mean as its centre, the same value as the headline and the published
ranking value. The teaching note, also the students' result hint after
the reveal: "Related words can activate the meaning of a theme. A fitting
word can therefore feel familiar although it was not shown itself. What
matters here is the comparison with theme words without a fitting list
before. Our own lists are unnormed; a missing difference is possible
(on an English page: the lists are published ones, shortened to twelve
words; a single class may still show no difference).
This short task says nothing about whether a personal everyday memory is
true or false."
Setting **Response Window**: 6 s (standard) or 10 s, an accessible mode
with its own task version (`1.0-a10`): never pooled with 6-s sessions,
labelled in the dashboard's header (task version) and methods block, in
the duration label and in the CSV (`responseWindowMs`), and not published
in the rankings.
Devices: phones work in portrait. From "Start main task" to the end the
screen stays on where the browser allows it, so a phone at its default
auto-lock does not lock itself during the lists (a hidden page would end
the run). The first study fixation marks the device
for the session run: a later run there (the back button, a reload, a second
student in the same browser profile) is flagged as a repeat, never replaces
the first run, is counted under "task already started once on the same
device", exported as an extra CSV row with `repeat` = `true`, and is in no
figure. **Shared devices:** on pool PCs or tablets that several students use
with one browser profile every later student's run counts as a repeat; use
personal devices or a fresh browser profile per student (a session reset
starts a new run and a clean slate). If Word or Nonword? ran earlier in the
same lecture: its German material contains Fenster, Bett, Decke, Nacht and
Tunnel.

**Letters at a Glance (in testing).** Sperling partial report: cue delay
("Sperling-Teilbericht: Hinweisverzögerung"), after Sperling (1960,
[doi:10.1037/h0093759](https://doi.org/10.1037/h0093759); a model in
Sperling, 1963, [doi:10.1177/001872086300500103](https://doi.org/10.1177/001872086300500103)),
under the student name "Letters at a Glance" (German "Buchstaben kurz
sehen"), in the library category "Working memory and verbal learning".
Plan 4–5 minutes (slow up to about 8) plus the discussion. Sperling cued the
row with tones and also compared whole report; this version uses a visual
arrow and two cue delays only and compares the accuracy of reporting one
row with an immediate cue and with a cue after 1 second. It claims no
partial-report advantage over whole report, and the visual cue itself may
influence attention and visual processing: name the results as a finding
of this adaptation.
The app generates its letter fields: the pool of 18 capital letters (B C D
F G H J K L M N P R S T V W Z), 12 different ones per field in a 3 × 4 grid,
IBM Plex Mono SemiBold (bundled with the app) at 32 CSS px with centres
40 px apart, black on #EEEEEE in both themes, the field in the middle of a
fixed 284 × 160 px stage. Per cue delay the binding recipe: a random base
order of the 18 letters; field s (0–17) holds the base order's entry
(s + p) mod 18 at grid position p (0 top left to 11 bottom right, row by
row), and its queried row is s mod 3. So per delay every letter stands once
at every position, every row is queried six times and every letter is the
target once in every queried column. The two delays have independent base
orders (redrawn while a full field would repeat). The same four-letter row
strings recur three times per delay (row 1 of field s equals row 0 of field
s + 4), one of them queried; this is the same for both delays, but later
trials may become a little easier. Per block exactly two fields per delay ×
row; the order is random with at most three equal delays and two equal rows
in a row, also across the blocks.
The start screen asks students to lay the device down and to keep the
brightness unchanged ("Start the examples", "Skip task"). Three untimed
examples, one per row: the field and the arrow stay visible while the row is
entered on the pad, then a mark per position and "Next". Then 6 practice
trials with the real timing (one per delay × row) with 1 s of feedback: the
correct row, the answer under it, every position marked; no pass criterion.
Then "Now 36 trials follow. After each trial you enter only the marked row.
During this round we show no solutions." and three blocks of 12 with a
self-ended break after 12 and 24; at the end "Done. The results can now be
looked at together." A trial: a fixation dot (500 ms), the field for the
nearest whole number of frames to 50 ms (3 at 60 Hz, 6 at 120 Hz, 7 at
144 Hz = 48.6 ms), then the black arrow left of the queried row for 200 ms,
either on the frame that hides the field (immediate) or after a light blank
of the whole frames for 1,000 ms (delayed); then the row's name ("Top row",
"Middle row", "Bottom row") and four answer positions stand where the field
was, the letter pad under them, for at most 8 s; 300 ms of blank. Students
tap the letters (or type them in either case; "?" or "Don't know" for an
unknown letter), tap a position to correct it, use Backspace (it clears
the current position, or the one before when the current is empty) and
"Confirm row" or Enter once every position holds a letter or "?". At the
limit the positions set so far count and empty ones stay empty; the trial
stays valid. Duplicates are allowed and scored by position.
Before the practice and each block the task measures 60 frame intervals
("Get ready …"); below 50 frames per second (battery-saving modes, an
occluded window) the block does not start: "The brief display could not be
shown reliably just now. Close other active windows or try the task on
another device. Turn off power-saving mode." with "Try again" and "Skip
today". To allow for the rounding of the measured frame times, the check
refuses only below 49.5 frames per second (a median interval above about
20.2 ms), so a 50 Hz display is not refused by chance. A trial is
technically invalid, never repeated, when the page is
hidden from the fixation to the end of the answer, when the window size,
the zoom, the pinch zoom or the orientation changes between the fixation
and the end of the arrow, or when a frame interval of the field or at the
arrow's onset is longer than 1.5 median frames or the field's duration or
the arrow's onset misses its plan by more than a median frame; the hidden
page shows the platform's pause text, the others the instability sentence
above before Continue. Earlier valid trials stay. A change of the window
size, the zoom or the orientation during the answer keeps the trial valid
(the field and the arrow were over): it is marked `r` (`R` with the 8 s
passed) in the CSV's `validity`, counted in `layoutInResponseCount` and in
the methods block, and the run pauses after the trial. The frame data describe the browser's
planning, not the light on the screen (Bridges et al., 2020,
[PeerJ 8:e9414](https://doi.org/10.7717/peerj.9414)).
Scoring: a letter counts only at its original position (a swap scores 0 at
both positions, "?" and empty positions are 0 and stay in the denominator).
Per person, delay and row: correct positions over 4 × the technically valid
trials of that row; the accuracy of a delay is the unweighted mean of its
three row rates, so each row keeps its weight after a technical failure.
The personal advantage is the immediate minus the delayed accuracy in
percentage points; it needs at least 12 technically valid trials per delay
and at least 3 per row within each delay. Low accuracy, deadlines and blank
answers never exclude anybody.
The dashboard shows two points on a fixed 0–100 % axis ("Cue immediately",
"Cue after 1 second"; "Letters in the right position (%)") with t-intervals,
from exactly the same people, and one faint line per person (dashboard and
projector, never published); the headline "Advantage of the immediate cue
(points)" is the mean of the personal advantages with its t-interval; the
students' class card and a publication show the same class mean. A
sentence counts the persons with a positive, zero and negative advantage
(from two persons; no success message); one person is a single observation,
under 10 "Small group – the difference can vary considerably"; with nobody
evaluable "No complete comparison yet. Each person needs at least 12
technically valid trials with the immediate and 12 with the delayed cue, at
least 3 for each row." When the class mean of the unanswered positions
reaches 20 %: "Many answer positions were left empty. Discuss whether
memory, handling or the response time limit contributed." (no data is
removed). Under the figure the class totals per cue time (valid trials,
technical failures, fully blank answers; the shares in the methods block);
cards per row and cue time and over everyone (technical failures of at
most 36 trials, blank answers, deadlines, unanswered and "Don't know"
positions, confirmation time); the counts line with its reasons; the paired
statistics in points;
the methods block with every total and its denominator, the measured field
durations, the delayed cue's onsets and the frame rates. By device: at least
5 evaluable persons per device class; until then the dashboard says "The
separate view still lacks enough evaluable persons in both device classes."
(the specification's sentence) with the counts per device group. Students'
own tiles count against the main trials their run showed (fewer after an
early end). No capacity number is shown. The
classical extrapolation, 3 × the mean number of correct letters of a
queried row of four (= 12 × the share of hits), assumes that the queried
row represents the whole display; it describes the information available
under these display, cue and report conditions and is no pure personal
size of an iconic memory. The reveal closes the data collection. Students
see "Your answers are saved. The shared explanation follows." until the
reveal (on /try at once). Talking points (the specification's): why the row
to be reported must be fixed only after the field, under which assumption
one may infer the whole display from one reported row, and what effect a
visual cue itself could have.

*Settings (v0.20.9).* **Field Duration** (50, 100, 150 or 200 ms, always the
nearest whole number of frames; 50 ms is the standard), **Answer Time** (8,
12 or 16 s to enter and confirm the row; 8 s is the standard) and **Letters
per Row** (3 × 4 field, the standard; 3 × 3 field: 9 letters
from the same recipe, three answer positions, the letter pad keeps its 18
letters). The values go into every record, the CSV (`fieldMsSetting`,
`answerSeconds`, `rowLength`; the response codes then have three characters
per trial), the methods block and, when they differ from the standard, a
line under the class figure on the dashboard and the projector and a line
in the students' own result. The defaults are the protocol described above.
Since v0.21.0 a session with any other setting is a variant with a version
of its own, 1.0-set (shown as the version in the dashboard's header), as
DRM's accessible mode is: its results are never pooled with sessions of the
standard 1.0, the rankings list only the standard, so a variant session
cannot be published (the dashboard says so when you try), and the compare
page and COIL treat the two versions as different. Sessions created before
v0.21.0 keep their version 1.0 and keep running, also with other settings;
such a session is not marked as a variant, so check its settings in the
methods block before you publish or compare it.

*If the task is too hard.* A class result of 20 % or less in the immediate
condition is far below what a correctly working run produces (a simulation
of the scoring with 75 % of the cued letters available gives about 68 %;
pure guessing gives about 6 %). The likely causes in a seminar are the
entry, not the memory: typing four letters on a phone pad within 8 s,
remembered letters typed from the left instead of at their own positions
(a letter counts only at its original position), and a very brief field on
phone screens. For seminar groups, and whenever many students answer on
phones, use **Answer Time** 12 or 16 s first; **Letters per Row**: 3 × 3 field makes the
field easier to hold and quicker to enter; a **Field Duration** of 100 ms
helps students who report seeing almost nothing. Tell the students before
the start that each letter must stand at its own position (use "Don't know"
for a gap). What changes in the interpretation: a longer field leaves more
time to encode the letters while they are still visible, so the result
measures less of the brief visual store (iconic memory) and more of
ordinary reading into short-term memory, and the advantage of the immediate
cue usually shrinks; a longer answer time does not change the display but
lets the delayed condition lose letters while the student is still
typing; rows of three leave both cue times in place but show 9 instead of
12 letters, so the percentages are not directly comparable with Sperling's
3 × 4 field. Name the settings when you show the class result.

**Discover a ranking (in testing).** Transitive inference: learning a
hidden order ("Transitives Schlussfolgern: eine Rangfolge erschließen"),
after Potts (1972) and Frank et al. (2005, *When logic fails: implicit
transitive inference in humans*), with Merritt and Terrace (2011) on
inferential order judgements and rank distance, under the student name
"Discover a ranking" (German "Eine Rangfolge entdecken"), in the library
category "Judgement, decision making and reasoning". Plan 6–9 minutes (up to
about 11½ when every answer window is used and all four learning blocks
run) plus the introduction and the discussion; the actual duration has not
been measured yet (the methods block shows the median of your class). This
version tells students that a fixed linear ranking exists: it demonstrates
conscious learning and transfer to untrained pairs, no unconscious
inference, and a behavioural result alone does not prove one reasoning
mechanism (Frank et al. show that associative learning can produce correct
choices on some untrained pairs). Names, amounts and the learning criterion
are our own teaching adaptation; there are no norms and no diagnostic use.
Six invented names (Naro, Veku, Pali, Tumo, Sefi, Loda) form the ranking A
over B over C over D over E over F; each device draws the names to the
ranks at random and keeps the order for the run, so the class aggregates by
rank pair (B–D is the second and the fourth name of each student's own
ranking). Students see the names on two identical neutral cards and choose
the higher one with the card or F (left) and J (right), at most 4 s per
pair, answers from 200 ms after the onset, a key held from before never
answers, and no press counts while the other key is still held. Four practice comparisons with Zavi (higher) and Meko (Mupe on Japanese pages), then the
learning phase: only the five neighbouring pairs (AB, BC, CD, DE, EF) in
blocks of 20, each pair four times with the higher name twice on each side,
with feedback ("Correct: Pali ranks higher." / "Pali ranks higher." / "No
answer. Pali ranks higher.", the higher card highlighted). Learning ends
after the first block from block 2 on where the last two blocks each reach
at least 17 of 20 and at least 3 of 4 for every pair (a timeout counts as
not correct), after block 4 anyway; students see only "The learning phase
is over." and a page with "Start test". All students get the same 48 test
comparisons without feedback: the untrained inner pairs B–D, C–E (distance
2) and B–E (distance 3) eight times each, every trained neighbour and every
untrained pair with an endpoint (A or F: AC, AD, AE, AF, BF, CF, DF) twice,
in two side-balanced halves without a visible break. The words "inner pair"
and "endpoint" and the number of expected correct answers stay hidden until
your reveal.
The primary transfer value of a person is the mean of the three inner-pair
rates (correct of 8, a timeout counts as wrong); the trained neighbours and
the endpoint pairs are reported apart (endpoint pairs can be easy without
any inference: the highest name always wins), the first encounter with each
inner pair (of 3) with a strong caution about the small number. The
dashboard shows "Untrained inner pair comparisons" in two descriptive
groups, "Learning criterion reached" and "Learning criterion not reached":
every person as a dot, the equally weighted mean with its 95 % t-interval
and a 50 % line. The groups formed themselves through learning: interpret
the transfer value for the group that reached the criterion and do not read
the difference between the groups as an effect; a mean above 50 % is a
description, not a test. Beside it the share of the completed runs that
reached the criterion and the runs ended early, interrupted or with prior
exposure. Further figures: the three kinds of pairs per group on one
percent axis, the rank distance (B–D and C–E at distance 2, B–E at distance
3; endpoint pairs never mixed in) and the time of the correct answers
(distance 2 minus distance 3, only persons with at least 4 correct answers
in each inner pair; a faster decision at the larger distance is a
hypothesis, not a guaranteed effect) for the criterion group; the same for
the other group behind "Learning criterion not reached: rank distance and
time". Empty states: "No completed runs yet."; "So far nobody has reached
the learning criterion. The main evaluation lacks sufficiently learned
rankings." (every other figure stays visible); "For the time comparison
there are not enough correct answers in all three inner pairs."; under one
to four persons in a group "Very small group – the mean is correspondingly
uncertain." The headline for the rankings (listed as an observed value
without medals), the histogram and the view by device is the inner-pair
accuracy of the criterion group, so "By device" needs five students with
the criterion per device group; in a device column a criterion group with
fewer than five values leaves the pair-kinds figure with an explained line.
The pair-kinds figure keeps short labels and names the kinds in full under
it ("trained neighbours", "untrained inner pairs", "untrained endpoint
pairs"). The projector shows the groups and the pair kinds after the
reveal, with a short caption that the groups formed themselves, that the
transfer value is read for the criterion group and that the difference is
no effect; students see their own result after the
reveal (on /try at once) with the specification's criterion sentence and
"Show the ranking", and one mean per group on their class card.
"End task" is the only way out, on every screen up to the end of the test,
with the dialog "The run will remain incomplete. End the task?" /
"Continue"; opening it during a pair voids that pair, so a run continued
after that is interrupted; an ended run has no transfer value and is
counted. A hidden page or another window in front during the learning or
the test phase also takes the run out of the class figures (students
continue and see an individual result). A reload during learning or the
test restarts the run with the same ranking; the new start, like a later
run of the same device in the same session run, counts as prior exposure
(kept apart, exported as an extra row). A reset of the session starts
clean (a new ranking, no flag); on /try a reload keeps the ranking without
the flag. More than 9 test comparisons without an answer make the test values
individual only ("too many missing decisions"); the person stays in the
learning statistics. Nobody is excluded for low accuracy or a missing
distance effect. If few students reach the criterion, the learning phase
needs revising, not the evaluation thresholds. Talking points: why B–D, C–E
and B–E are the informative pairs and the endpoint pairs are shown apart,
why a good transfer value of the criterion group says little about the
whole class, and which strategies besides an ordered list could produce
correct answers on new pairs. No settings.

**Choosing and estimating (in testing).** False consensus: assumed
similarity ("False-Consensus-Effekt: angenommene Ähnlichkeit"), after Ross,
Greene and House (1977), under the student name "Choosing and estimating"
(German "Entscheiden und einschätzen"), in the library category "Judgement,
decision making and reasoning". Plan 2–4 minutes and let students answer
without discussion first. Four fixed everyday preference questions of our own
(a holiday by the sea or in the mountains; reading a book or watching a film;
starting a small task in the morning or in the evening; a free hour on one's
own or with others), each with the fixed letters A and B: students commit their
own choice with "Continue to the estimate" and then estimate, on a second page
with their choice shown read-only, what percentage of the people doing the
task in the course today will choose option A, always named with its full
text, themselves included (a whole number from 0 to 100; the field starts
empty). Either page can be skipped; a skip leaves the pair of that question
missing and never counts as 0. The server balances the four question orders
and, per question, which option comes first; the letters and the question about
A never change. The questions follow the device's language (German version
`false-consensus-de-1`, English `false-consensus-en-1`, a translation); the
methods block counts both and warns when a session mixes them. A reload or a
return to the page continues at the next open question with the committed
answers (kept in that browser tab until the end; the only task with such a
resume), so a choice cannot be changed afterwards; a fresh start after the
first committed answer (another tab, a second run) is flagged as a repeat and
kept apart. Students see "You are done. Please wait for the joint evaluation."
until the reveal (on /try their answers and the explanation at once). The
class result is four separate cards: per question the persons with a complete
pair are grouped by their own choice on that question, and the card shows the
mean estimate of the share of A among the A-choosers and among the
B-choosers (bars with t-intervals, dots on the dashboard), Δ = A-choosers minus
B-choosers in points with Welch's interval, and the observed share of A among
the complete pairs as the dashed line. The groups are self-selected, so Δ
describes this class and is no randomised effect; small or missing groups get
the specification's sentences, and nothing is averaged across the questions.
The specification's teaching note: people often consider their own choice more
common than people who choose differently do; the difference between the
choice groups is the false consensus effect; knowledge about others, one's own
experience and the composition of the group can also shape the estimates; a
single answer reveals no stable trait or general unreasonableness. Talking
points (drafts): on which questions the A-choosers estimated more A than the
B-choosers and by how much, why the two choice groups are compared rather
than an estimate with the observed share, and why small or very unequal groups
make the difference swing. Not ranked; no settings.

**Two choices (in testing).** The Allais paradox (Allais, 1953) as two
hypothetical lottery choices, under a name that gives nothing away; the
default mode of entry 22 (the separate variant with repeated pair choices is
its own task and never pooled with this one). Students first answer one
comprehension question ("An offer pays €50 in 20 of 100 equally likely
cases and €0 in 80 cases. How large is the chance of winning?", 20 %, 50 %,
80 % in this order); a wrong answer shows "20 of 100 equals 20%. The amount
and the chance of winning are different pieces of information." and the
same question once more; a second wrong answer or a skip ends the run with a
neutral sentence and no decisions (counted apart as "comprehension question
not solved"). Then two decisions without a time limit ("Decision 1 of 2"):
A, a sure €1,000,000, or B (89 % €1,000,000, 10 % €5,000,000, 1 % €0); and
C (11 % €1,000,000, 89 % €0) or D (10 % €5,000,000, 90 % €0). Every offer
card gives each outcome as "x of 100 cases" and as a percentage, with a
strip of 100 fields and "All figures refer to one single draw." under it;
"Both equally attractive" and "Skip this decision" are two more answers of
the same group, saved with "Save decision"; there is no going back, no
feedback and no expected value before the resolution. The server assigns the
order of the two decisions in random blocks of two and, within each order,
which offer of each pair stands on the first card; the letters A to D stay
with their content, and the scoring reads the content, never the place. The
first decision page marks the device, and so does the end after a
comprehension question not solved: a later run in the same session run (a
reload included) is a repeat, kept apart, and never replaces the stored
run. In a session students see
"You are done. Please wait for the joint evaluation." until the reveal (on
/try at once); then both chosen offers with their full text and the
combination ("Both equally attractive" and skips named literally), the
resolution on the same 100 cases (ending with the independence axiom) and,
behind a button, the four expected
money values (€1,000,000, €1,390,000, €110,000, €500,000) with the sentence
that a higher expected value does not make an offer the obligatory right
choice. The dashboard's headline is the share of the classic pattern A and D
among the persons with two strict choices (Wilson interval); the reverse
switch B and C has its own line and bar and is never added to it; the four
patterns appear as bars with n, and the 3 × 3 table of all complete answer
combinations gives every cell as a count and its share of all complete
records. A counts line names the complete records, those with two strict
choices, those with at least one "equally attractive" (among every run with
decisions, a skipped other decision included) and those with a skipped
decision (per decision); the runs whose comprehension question was not
solved are among the reasons of the main-result line; the specification's
empty texts (while no record has two strict choices, the table below the
text, on the projector too) and "Very small groups – the
difference can vary a lot." from one to four values; a methods block lists
the runs per language (German and English are pooled: the numbers are
identical) with a warning for a mixed session. The projector offers
"Resolution" after the reveal: the table of the 100 cases with the
resolution's sentences beside it, and on the second step the expected money
values in their place. Discuss first the observed combinations, then the
common change of consequences, and only then the expected money value;
indifference is a permitted answer. No total rate of "irrational" choices
and no personal diagnosis: two answers say nothing general about how
reasonable someone is. Talking points: which combinations the class chose,
what the two decisions share on the same 100 cases and why that common
change should not reverse a ranking under expected utility theory, why
preferring the sure million can be consistent with expected utility
theory, and why two answers allow no judgement of a person. About 2–4
minutes; no settings.


**Repeated pair choices (in testing).** Intransitivity: repeated pair
choices after Tversky (1969, *Intransitivity of preferences*;
"Intransitivität: wiederholte Paarwahlen (nach Tversky, 1969)"), under the
student name "Repeated pair choices" (German "Wiederholte Paarwahlen"), in
the library category "Judgement, decision making and reasoning". This is
the separate variant of entry 22: the default is the Allais task "Two
choices" (two lottery choices, 2–4 minutes). Start the variant as a session
of its own; it is never appended to the Allais decisions, and its results,
version and duration are kept apart and never pooled. Plan 5–8 minutes plus
the introduction. Students first answer the comprehension question of the
Allais task (20 %, 50 %, 80 %; one retry after the correction); a second
wrong answer or a skip ends the run with a neutral sentence and no
decisions, counted apart as "comprehension question not solved". Then they
make 40 decisions between two imagined offers: five fixed lotteries (5.00 €
in 7 of 24 cases down to 4.00 € in 11 of 24, otherwise 0 €), every pair
four times, once per section of ten and twice on each side, the same pair
never directly across a section boundary, drawn on each device from a
seed. Each card shows the amount, the winning cases, the cases with 0 € and
a pie share; the answers are either offer, "Both equally attractive" or
"Skip this decision", confirmed with "Save decision", without time limit,
feedback or a way back; a voluntary pause follows each section. Per pair a
direction counts when at least 3 of 4 answers strictly prefer the same
lottery (equal and skipped answers are not strict); a directed cycle is
checked per person only in triads with three determined directions, so an
undecidable triad gets no 0, and checked triads and observed cycles are
always reported together. The headline is the share of persons with at
least one observed cycle among those with a decidable triad (Wilson
interval); beside it the counts of complete persons, persons with a
decidable triad and persons with a cycle, and per pair the share of answers
for the higher amount (bars ordered by how far apart the lotteries are)
with the table of every answer of the complete runs (higher amount, higher
chance, equally attractive, skipped); the shares for the higher chance and
for "both equally attractive" are two further figures behind "Further
shares per pair" on the dashboard. A cycle in the class majorities per
pair is no cycle of any one person; the dashboard and the projector say so,
and class-majority cycles are not computed. The teaching sentence
(Lehrsatz): repeated decisions can produce directed cycles; random
fluctuations, indifference and changing trade-offs can also produce such
patterns; this short task shows descriptive choice patterns and proves no
stable intransitivity of a person. This short screen version reduces the
repetitions and shows numerical chances; it is a new adaptation and can
differ clearly from the original findings. Let the students tell chances
and amounts apart without revealing the later patterns; indifference is an
allowed answer. The reveal closes the data collection. Students see "Du
bist fertig. Warte bitte auf die gemeinsame Auswertung." until the reveal
(on /try at once), then their directions, triads and cycles with the
terms explained and the teaching sentence; the glossary on the result
page names only the cases of 24, since it is open while the result is
held. A run without a checked triad says that it allows no statement
about cycles (no 0 cycles). A later start on the same device in the same
session run (from the first decision page on, or after the comprehension
question was not solved) counts as a repeat and is kept apart, so the
first run stays the device's run. Never ranked. Talking points (drafts): why a direction needs three
of four equal choices, which reasons besides an intransitive preference can
produce a cycle, why a class-majority cycle is no individual cycle, and how
neighbouring and distant lotteries are chosen. No settings.

**Looking at shapes (in testing).** The mere exposure effect (Zajonc,
1968, [doi:10.1037/h0025848](https://doi.org/10.1037/h0025848); his
technical precursor report of 1965 is linked in the library) as a short
classroom adaptation under the student name "Looking at shapes" (German
"Formen ansehen"), in the library category "Judgement, Decision Making, and
Reasoning"; instructors see "Mere exposure: repetition and liking"
("Mere-Exposure-Effekt: Wiederholung und Gefallen"). Plan 3–5 minutes. The
viewing phase takes about one minute. Do not show the shapes beforehand,
and announce the repetition conditions only at the resolution. The effect
may be small, inconsistent or even reversed with high repetition. The
material is the specification's own set of twelve dark-grey polygons on
white (material version shapes-12 v1, 200 × 200 CSS px, identical in light
and dark mode; no external images or norms), in three fixed groups of four.
Per person four shapes are shown eight times, four twice and four never;
the server hands out which group gets which frequency (three material
rotations in random blocks of three; the design area lists "Material
rotation" with its counts). The rotations are a counterbalancing, not three
groups: everyone experiences all three frequencies. After the introduction
(no preview of the shapes) students press "Start looking at the shapes":
1000 ms empty field, then 40 presentations of 1000 ms with 500 ms empty
field (about 61 s), under the discreet line "Viewing phase", without any
input. Ask them to keep the page in front and the screen on (the app keeps
the screen awake where the browser allows it): a hidden page, another
window in front, a change of the window size, zoom or orientation, or a
shape shown more than 100 ms off its 1000 ms stops the viewing phase with a
neutral page and "Continue"; the next planned shape follows and nothing is
shown twice, but the run gives no comparison. Then a short page explains the
scale with a triangle that is not rated, and all twelve shapes are rated
once in a new order on seven values (1 "I do not like it at all", 4
"medium", 7 "I like it very much"; nothing preselected, enabled after
500 ms), with "Save rating" or "Skip this shape"; a saved rating cannot be
changed. A shape never shown before appears for the first time on its
rating page. Per person: M0, M2 and M8 (the mean of the four ratings per
level) and the difference M8 − M0 in scale points, only for a valid run (an
undisturbed complete viewing phase and all twelve ratings; the same rating
everywhere is valid, a skipped rating stays missing and is never imputed).
In a session the result waits for the reveal ("You are done. Please wait for
the joint evaluation."); after it (on /try at once) students see their
difference and the three means, or the specification's note that their run
gives no reliable comparison, and the twelve shapes with their ids, planned
presentations and own ratings. The dashboard shows the class mean of the
personal differences with its interval, one figure on the fixed 1–7 axis
with the class means of M0, M2 and M8 of exactly these people, the paired
statistics, the counts line and the reason card (repeat, disturbed viewing
phase, missing ratings), "Sehr kleine Gruppen – der Unterschied kann stark
schwanken." at one to four valid persons, a "Methods and counts" block
(valid persons and mean difference per rotation, fully rated runs,
disturbances by reason, presentation faults, measured shape durations,
skipped ratings, constant raters, interruptions after the viewing phase,
repeats, runs per language) and, after the reveal only, "Shapes in detail"
(every shape's class mean after 0, 2 and 8 presentations). The projector
offers "Show the shapes" after the reveal: the twelve shapes in their groups
and the rotation table, without ratings. A later run of the same device in
the same session run is counted apart. With nobody valid only "There are no
complete ratings after an undisturbed viewing phase for the frequency
comparison yet. …" shows. The reveal closes the data collection. Talking
points: why the shapes change their frequency across persons, what besides
repetition makes a shape likeable (its form, attention, familiarity,
boredom), and why one person's difference says nothing about how easily
that person is influenced. No settings.


**Remembering and judging (in testing).** Ease of retrieval, a special
approach to the availability heuristic (Tversky & Kahneman, 1973; Schwarz et
al., 1991), as a clearly marked short adaptation: Schwarz et al. asked for
six or twelve examples, this version asks for three or eight and gives at
most two minutes. The server assigns every student one version at the first
start, in random blocks of two (the groups differ by at most one); students
never see the version's name, and the two instructions differ only in the
number word ("Recall three different situations in which you clearly stood
up for what you wanted. …"). After "Start the recall phase" a countdown runs
from 120 to 0 s (it keeps running while the page is hidden, another window
is in front or the phone is locked; this is marked, never excluded, and
nothing pauses) next to
exactly three or eight numbered fields. "Continue to judging" becomes active
once every field holds 3 to 120 characters after trimming; "I can't think of
anything else right now – continue" is there until the deadline; at 0 the
fields close and the student continues even with empty fields. Then the
self-rating "I clearly stand up for what I want" (1 does not apply at all, 4
partly, 7 applies completely) and, on its own page and only afterwards, how
easy or difficult the recall was (1–7); both can be skipped and have no time
limit. The keywords are private notes: they stay in the browser tab during
the recall and are dropped when it is left, so neither the dashboard nor the
projector nor the CSV ever contains them; only the version, the number of
filled fields, the recall time, why the student moved on, the interruption
mark and the two answers are kept. A field counts as filled by its length
alone, not as a checked recollection, and zero is valid. The dashboard shows
the two questions as two separate figures on a fixed 1–7 axis with bars,
each with its own number of answers, the difference three minus eight in
scale points with Welch's interval and a descriptive direction sentence; the
ease of recall is the manipulation check: if it does not differ, the
intended variation in recall difficulty may not have been reached in your
class. A version without answers keeps the other version's value and shows
the specification's empty text; one to four answers in a version give the
small-group line. Under the comparison "Recall per version" lists the flow
counts ("started" is the platform's count of devices that opened the task,
not the press of the start button), answers given, keywords entered, the
required number reached, the recall time (it differs between the versions by
design), moved on early, time ran out, interruptions and a supplementary row
of the self-rating without interruptions, which never replaces the main
comparison; a methods block counts the runs per language and warns when a
session mixes German and English material. Plan 3–5 minutes. Please do not
collect examples together and give no feedback on the number of situations
found. Reveal only when the number finished matches the number started: the
reveal closes the data collection and the summary is sent at the very end,
so a student still on the second question at the reveal is not counted. A
reload after "Start the recall phase" keeps the version but makes the new
run a repeat that stays out of the class figures (the first participation
counts); a reset starts a new run with a new assignment. Talking points: why
the ease question comes only after the self-rating, what a missing ease
difference means for the self-rating comparison, and what besides the ease
of recall (time pressure, the number of examples found, reaching or missing
the target) could make the groups judge themselves differently. The 3 / 8
manipulation is unvalidated; a missing ease difference or a weak class
effect is especially plausible. No settings.

**Recognising Brief Shapes (in testing).** Visual masking: backward
pattern mask ("Visuelle Maskierung: Rückwärts-Mustermaske"), after Turvey
(1973, [doi:10.1037/h0033872](https://doi.org/10.1037/h0033872)) as the
standard experimental reference for pattern masking and Breitmeyer (2008,
Advances in Cognitive Psychology) for the forms of masking functions, under
the student name "Recognising Brief Shapes" (German "Kurz gezeigte Formen
erkennen"), in the library category "Perception, Spatial Cognition, and
Psychophysics". Plan 3–5 minutes plus the discussion. The question is how strongly a mask
that follows a shape on the same spot changes the identification of its
direction; a U-shaped curve, unconscious processing or a personal threshold
are not assumed. Forward masking and metacontrast are other variants, not
part of this version. The app draws its material: a black T (bar from
(−12, −12) to (12, −12), stem from (0, −12) to (0, 12) CSS px, 4 px strokes
with butt ends) rotated so that its crossbar points up, right, down or left,
on a fixed 320 × 320 CSS px field (#EEEEEE in both themes); each mask has
32 black strokes of 24 × 4 px, 8 at each of 0°, 45°, 90° and 135°, centres
on whole pixels in [−22, 22] (inside the central 72 × 72 square), at least
12 of them through the central 28 × 28 square. Every student gets 16 masks
and 4 practice masks from a seeded generator; each mask appears once in
each masked condition and as the planning index of one unmasked trial, and
its direction rotates over the four conditions (no mask is tied to an
interval). 64 trials: 4 conditions (no mask; the mask 0, 50 or 150 ms after
the T's end, the ISI) × 4 directions × 4, in two blocks of 32 with each
cell twice per block, at most three equal conditions or directions in a
row, never the same mask in neighbouring trials. 8 practice trials (each
direction once unmasked and once with the 150 ms ISI) with 700 ms of
feedback: the correct T and "A match" or "This T was shown".
A trial: a fixation dot (500 ms), the T for the nearest whole number of
frames to 33.3 ms (2 at 60 Hz; 4 at 120 Hz; 5 at 144 Hz = 34.7 ms), then
the mask on the same spot after its ISI (ISI 0: on the frame that hides the
T) for 100 ms, or nothing; 300 ms after the T's end, in every condition,
the four answer fields appear under the field (a 2 × 2 grid in the fixed
order up 1, right 2 / down 3, left 4, each with the rotated T), for at most
2 s; the first choice counts (digits 1–4 of the top row or the numeric
keypad, or a tap). Each segment is rounded to whole frames on its own, so
the SOA (the mask's onset after the T's onset = the T's duration + the ISI)
is 83.3 ms with ISI 50 at 60 Hz but 100 ms at 50 Hz (2 frames of the T
plus 3 frames of ISI, 2.5 frames rounded up); the planned and
measured times are stored per trial. In the main trials a timeout shows only
"No answer recorded"; there are no solutions. Before the practice and each
block the task measures 60 frame intervals; below 50 frames per second the
part does not start ("Try again", "Skip today"), and many long intervals in
the measurement or at least a quarter of technically invalid trials in the
part before show a notice ("The brief display ran irregularly just now. …")
with Continue. A trial is technically invalid, never repeated and never
scored, when the page is hidden from the fixation to the end of the answer,
when the window, the zoom or the orientation changes from the T's onset to
the answer's onset, or when a frame interval in that window is longer than
1.5 median frames or the T, the mask's onset, the mask or the answer's onset
misses its plan by more than a frame; this window is the same in all four
conditions, so the masked conditions do not lose more trials for having
more frame switches. The frame data describe the browser's planning, not the
light on the screen (Bridges et al., 2020,
[PeerJ 8:e9414](https://doi.org/10.7717/peerj.9414)); CSS pixels are not
degrees of visual angle, so the T is physically smaller on a phone.
Scoring: a valid answer is a choice within 2 s on an intact trial; omissions
are counted apart (with the intact trials of the condition as denominator)
and never set to 25 %. The accuracy of a condition is the unweighted mean of
its four direction rates; a complete comparison needs at least 12 valid
answers per condition and 2 per direction. The headline is the masking
effect, unmasked minus ISI 0 in percentage points. Selective omissions
under the mask would raise the masked accuracies, which is why the omission
shares stand beside them.
The dashboard shows "No mask" as a separate control mark left of the
connected ISI points 0, 50 and 150 ms (equal categories, not a time axis),
the class means of exactly the same people with t-intervals, a dashed line
at 25 % (chance with four options), one faint line per person (dashboard and
projector, never published), the headline "Masking effect: unmasked minus
ISI 0 (points)" with its t-interval and the paired panel; flat or
non-monotone patterns are shown unchanged. One person is a single
observation, under 10 "Small group – the pattern can vary considerably",
with nobody complete "No complete masking comparison yet. Each person still
lacks enough valid answers in one or more conditions."; from two complete
persons "No clear loss of recognition in this round" appears when the lower
bound of the masking effect's t-interval is at most 0 (a description of this
round, also per device group). Under the figure (on the projector beside
it) the class totals per condition (valid answers, no answer in time, the
omissions' share); cards with the four class accuracies (the people of the
figure, with their n), the omission shares per condition and the technical
failures; the counts line with its reasons; a methods block with the
technical failures by cause and per condition and the measured times. By
device: at least 5 complete persons per device class.
The reveal closes the data collection; students see "Your answers are
saved. The shared explanation follows." until the reveal (on /try at once).
Talking points (the specification's): why the ISI, from the target's end,
and the SOA, from the target's onset, must be distinguished, and what the
unmasked control shows; and how a denser mask or a longer target might
change the pattern. No settings.
**Mark the Middle (in testing).** Line bisection: midpoint and lateral
bias ("Linienhalbierung: Mitte und Seitenabweichung"), a short teaching
version of online line bisection after Mitchell, Kandt and McIntosh (2022,
*On line bisection: validity and reliability of online measures of
pseudoneglect*), with Jewell and McCourt (2000, a meta-analysis of
pseudoneglect), under the student name "Mark the Middle" (German "Die Mitte
markieren"), in the library category "Perception, Spatial Cognition, and
Psychophysics". It uses a simple relative bisection error on our own
geometry and 24 lines; it takes over no diagnostic norms, no
endpoint-weighting regressions and no published reliability, and a class
mean left of zero is called a leftward deviation in this round: for single
persons it shows neither the neglect of one side of space nor any
neuropsychological property. Plan 2–3 minutes including the instructions
(slow answers and long pauses before Ready add to it, up to about 11 minutes
when every marker waits out its 20 s, with Marking: First tap counts up to about 6 when
every line waits out its 10 s) plus the discussion. Students need a
mouse, a touchpad, a pen or a touchscreen (the start screen says so and
offers "Skip task"); laptops and phones in portrait work, and the whole
field must be visible, with the row for "Confirm" below it by default
(a window of about 336 × 440 CSS px, 336 × 390 with Marking: First tap
counts; since v0.21.0 the platform waits for that room before the task
starts, with its hint "Not enough room for this task right now.", so a
320 px wide phone and short landscape windows see that hint; a window that
becomes too small later gets the task's own room message with "Skip task"). Ask them to use the same hand and the same input method
for all lines. The field is a fixed 320 × 320 CSS px (#EEEEEE, never
scaled): a black line, 2 px thick, centred at y = 130, 120, 180 or 240 px
long with its middle at x = 144 or 176 (16 px either side of the field's
centre, so that aiming at the field's centre cancels out), without end
ticks, a guide line, a preset mark, a slider or snapping (the marker
described below appears only where the student pressed). CSS pixels are
nominal screen sizes, not centimetres or degrees of visual angle. Before
every line a "Ready" button (64 × 44 px) stands at (40, 270) or (280, 270);
releasing it (a pointer let go over it, or Enter / Space, recorded as such)
starts 250 ms of empty field, then the line appears for at most 10 s. The
first new press in the invisible answer band (the line's length
from end to end, both ends included, and 22 px above and below the
stroke's edges, y 107 to 153) starts the estimate; only x coordinates
count. By default (version 1.1, setting Marking: Movable marker, after a
lecturer's note that on a phone the thumb covers the line and nothing shows
where the press landed) it places a marker: a dark blue vertical stroke (#1F3A93, 2 px, from y = 80 to 152) with
a short cap above the band, so that a finger does not hide it. Dragging
moves it (beyond an end it stays at that end), a new press in the band
moves it there, a press on the cap or the stroke above the band (within
22 px of the marker) grabs it where it stands without counting as a press
outside the band, and "Confirm" (German "Bestätigen", a row of 44 px, 6 px
below the field) or Enter or Space ends the line with the marker's x.
After the first press the student has 20 s; at the limit the marker
counts where it stands and the line is flagged. With Marking: First tap
counts (the original version 1.0) the first press is the estimate at once. Then the
line disappears, and the next Ready follows after 350 ms. A
finger or button held from before the line never answers; presses during
the blank are ignored, presses outside the band do nothing (counted) and
the 10 s keep running; another mouse button never marks, while a new
finger counts like any new press (also with a thumb resting elsewhere on
the screen). After 10 s "No marking recorded" stands for a second (the 10 s
run to the first press; with the marker the 20 s to Confirm follow). Four practice
lines (150 and 210 px at 152 and 168, each length and each midpoint once
from each side) confirm only "Marking recorded" (and after a press beside
the line "Click or tap directly on the line"); then "Now 24 lines follow.
There is no feedback on accuracy." With the marker, the first practice line
shows "Tap the line, move the marker if needed, then confirm." below the
field until the first press. The correct middle is never shown. The
24 lines are 3 lengths × 2 midpoints × 2 Ready sides × 2, in an order of
their own per student with at most three equal lengths or Ready sides in
a row (Ready 12 times left and 12 times right). Coordinates: the press's
viewport coordinate minus the field's corner, the same reference as the
drawn line; before each line the field's corner is put on a whole device
pixel, and a mouse or pen coordinate that sits exactly on a device-pixel
edge is moved to the centre of its pixel (half a device pixel), because a
browser reports the pixel's corner and that would pose as a leftward bias
of 0.4 % on a 120 px line; touch coordinates stay as reported. The CSV
keeps both values, and the methods block counts the corrected markings. A
hidden page, or a changed window width, zoom, pinch zoom, orientation or
field while a line is shown makes that line technically invalid: it is not
repeated, and the run pauses until the field fits again ("This line is not
counted."); the same during the blank shows that line again after the
pause (it was never seen), and between lines such a change only pauses.
Signed deviation = 100 × (marking − true middle) / line length: left
negative, the ends −50 and +50 %, a mark 2 px left of the middle of a
200 px line −1 %; its amount is the absolute inaccuracy. A person is
evaluable with at least 3 of 4 valid markings in every combination of
length and midpoint, at least one of them from each Ready side; the person's
value weights the two Ready sides equally within each combination, then
the six combinations equally; the length values weight both midpoints and
both sides equally. A run left through "Skip task" on a pause screen is
evaluated by the same rule (`endedEarly` marks it only when lines were
still missing). Extreme markings inside the line stay valid; missing
and interrupted lines are counted apart and never become 0 or the true
middle; nobody is selected by handedness, the size of the error or its
direction. The dashboard shows the class mean of the persons' signed
deviations with its t-interval (clamped to ±50) as the headline
("Signed deviation from the true middle (% of line length)"; a mean
that rounds to zero reads "0.0 %" without a sign), every
person's value as a dot on a horizontal strip around a bold zero line
("Middle = 0 %"), labelled "left ← deviation in % of the whole line length
→ right" (never narrower than ±5 %, wider when values lie beyond), the
signed deviation by line length (120, 180, 240 px) with the zero line, the
absolute inaccuracy by length and as a card, the valid markings per person,
and "Markings per line length (class totals)" (valid markings, no marking
within 10 s, technical failures). One evaluable person gives "Provisional
observation of one person (n = 1)"; two to nine get "Small group – small
lateral deviations can vary by chance"; from two a sentence names the
direction of the class mean ("Class mean left of zero: a leftward deviation
in this round."); and when every personal value lies within ±5 % and
the strip as drawn shows at most ±10 % (the class mean's interval widens
it at two or three persons; two persons at −3 and +3 % give about ±41) a
note says that the axis is strongly magnified. Empty state: "No
complete result yet. Too few valid markings in a combination of length and
position." The counts line names the reasons (task skipped, task ended
early, too few valid markings in a combination). The methods block
(dashboard only) shows the markings and persons in the result, omissions,
technical failures by cause, presses outside the band and before a line,
the half-pixel corrections, lines started with Enter or Space, the valid
markings by mouse, touch and pen, persons with more than one input method,
the mean deviation after Ready on the left and on the right (context, no
test), the median time to the first tap or click, and since
version 1.1 the runs with the marker and with the first press, the share
of valid markings moved before "Confirm", the mean distance from the first
press to the confirmed marker (% of the line length) and the markers that
counted at the 20 s limit (no tiles: a correction is no result of its own). By device: the platform's rule
(at least 5 evaluable laptops and 5 phones, under 10 the small-groups line;
tablets and unknown devices only in the combined view). The projector shows
the strip above the length figure with the class totals beside it after
the reveal. The reveal closes the data collection. **Never published:** a
signed lateral deviation has no better direction and depends on the room's
screens and input devices, so the publish button stays disabled and the
rankings page does not list the task. Students see "Your answers are saved.
The shared explanation follows." until the reveal (on /try at once), then
their mean signed deviation with the sentence about this round, the
absolute inaccuracy, the three lengths and their counts, and the glossary
entry "Deviation in % of the line length"; after the reveal their class card
shows the class mean with the caption "Small lateral deviations differ from
person to person and from run to run; this is a class picture, not a
diagnosis." Talking
points: why we divide the deviation by the line length (the same shift in
pixels weighs more on a short line), why the Ready button alternates and
the middle of the line is not always at the centre of the field, and what
the class mean and the spread of the single dots each tell us. Keyboard
and screen-reader users can reach every button but cannot mark a line (a
pointing device is the task itself; a placed marker can be confirmed with
Enter or Space, and Tab reaches "Confirm"); a keyboard version with a slider
would need its own starting point and is not part of this version. One
setting, "Marking": Movable marker = the adjustable marker with "Confirm"
(version 1.1, the default, stored as 1), First tap counts = the first tap
or click counts and cannot be corrected (version 1.0, for a comparison with
earlier rounds, stored as 0). A session started
with version 1.0 does not continue after the update.

**Predicting the weather from cues** (`weather_prediction`, in testing;
probabilistic category learning after Knowlton, Squire and Gluck, 1994, as
our own teaching adaptation). Students see one to three of four black symbol
cards (circle, triangle, square, plus) in four fixed places and predict sun or
rain with F (left answer) or J (right answer) or a tap, within 2.5 s; after
every prediction they see the weather prepared for that day ("Today: Sun"
with "Your prediction was right" or "It turned out differently today"). Four
practice trials with a star card, then 112 predictions in four blocks of 28
with an untimed pause after each of the first three; the only progress shown
is "Prediction n of 112". The internal cues 1–4 carry the weights −2, −1, +1,
+2, so the 14 combinations have P(sun) = (4 + the sum of the weights) / 8;
each appears 8 times with exactly its number of sunny days (56 sun, 56 rain,
16 trials on the two 50/50 combinations), every block holds each combination
twice and 14 sunny and 14 rainy days, the sequence is fixed from one seed
before the start and no answer changes it. The server balances which symbol
stands for which cue (24 orders) and the side of Sun. The class sees "Choice
of the more frequent category": four block points (means of the same persons
with t-intervals), a 50 % line and a faint line per person; a prediction fits
when it names the category the table makes more frequent for these cards,
whatever that day's weather. The headline is block 4 − block 1 in points.
Separately, "Hits on the actual weather" for the persons with at least 84
answered predictions, with a 50 % line and the 67.9 % of the rule "always the
more frequent category" (exactly 76 of 112 with every prepared sequence while
that rule scores 100 % on the first measure); the projector shows it under the
main figure. A curve needs a complete run with at least 18 answered non-tie
trials in every block ("No complete learning curve yet: …"); one person is a
single observation, two to nine get "Small group – the learning curve can vary
considerably". A flat or falling curve is shown as it is; 112 probabilistic
trials often give noisy individual curves, and a rise is plausible but not
guaranteed. A hidden page, another window in front or a change of the window
size or zoom during a trial ends the run as interrupted (students see a page
saying so; counted apart, in no figure), so ask students to keep the page in
front and the window unchanged for about seven minutes; "End task" opens its
dialog after the current trial; a new start after a reload counts as a
repeated learning experience. After the reveal the projector offers "View the
probability table" (the cue numbers per combination; every student had their
own symbols, which their personal result shows with their own table). Talking
points: why a good prediction can be wrong on a single day, why the two
measures give different values, and which strategies – conscious rules,
memory for single combinations or a feeling for the cards – could produce a
rising curve. The task measures no isolated implicit memory and no clinical
condition. No settings.

**Names and Impressions (in testing).** Evaluative conditioning with
names and word pairings, after Levey and Martin (1975), who paired
pictures, as a Classperiment adaptation with six made-up names and twelve
own, unnormed words, under the student name "Names and Impressions"
(German "Namen und Eindrücke"), in the library category "Learning,
Executive Function, and Problem Solving";
instructors see "Evaluative conditioning: names and word pairings". Plan
3–5 minutes plus discussion; when every rating window is used the task
takes about 6 minutes. Students meet neither the word conditioning nor
the word groups before the reveal. The material (version `ec-word-de-v1`,
frozen; a changed name or word would be a new version, never pooled): the
names Ranu, Tovi, Lefa, Meko, Suna and Vepi (no guaranteed neutrality:
the ratings before record what is there; the names are never chosen or
reassigned by them), the practice name Daku, and the words Freude,
Freundschaft, Geborgenheit, Fröhlichkeit (pleasant), Streit, Ärger, Ekel,
Enttäuschung (unpleasant) and Tisch, Ordner, Schalter, Behälter (neutral),
on a German page (a page in English, French, Spanish, Italian or Brazilian
Portuguese gets a set of its own, the English one being `ec-word-en-v1`
with joy, friendship, affection, delight, quarrel, anger, disgust,
frustration, cupboard, folder, switch and container). Two names are paired with pleasant, two with unpleasant and two
with neutral words; which names that are is one of the 90 assignments the
server balances across the class (see "Experimental design").
The run: one untimed practice rating of Daku, then the six names one by one
("How pleasant does this name seem to you?", seven buttons from −3 very
unpleasant over 0 neutral to +3 very pleasant, nothing preselected, at most
6 s, the first choice counts, 200 ms blank; after 6 s without a choice "No
rating recorded" for one second and a missing value, never 0), "Start
pairings", 24 pairings (400 ms fixation, the name alone 400 ms, the name
with its word below 1200 ms, 400 ms blank: 2.4 s each), a self-ended pause,
24 more pairings (each name eight times, each of its four words twice with
it; per block every name with each of its words once; never the same name
twice in a row, at most three pairings of one group in a row), the sentence
"How pleasant do the names seem to you now? Rate each name by your current
impression.", the six names again in a new order (neither the word nor the
earlier rating is shown), the twelve words on the same scale (at most 4 s
each) and, only then, for each name "Which words appeared mostly with this
name?" (pleasant / unpleasant / neutral words / don't know, at most 6 s). A
hidden page, another window in front or a changed window, zoom or
orientation during a block ends the run for good (the pairings are never
shown again; the ratings before stay in the CSV; the run is counted, not
evaluated); during a rating or a question it pauses, and after Continue the
same item is shown once more, a second interruption voids it. The first
fixation marks the device for the session run: a later run there is a
repeat, kept apart. "Skip task" stands on the start screen, before the
pairings and in the pause. The per-person main value is the mean change
(after minus before) of the two pleasantly paired names minus that of the
two unpleasantly paired names (−12 to +12 scale points), only with all four
of these names rated validly before and after; equal, extreme and opposite
changes are valid results, and nobody is excluded for the direction of the
change. The dashboard shows the equal-weighted class mean of these
contrasts with its 95 % t-interval and every contrast as a dot with a line
at 0; the three-group figure with the pleasantly, unpleasantly and
neutrally paired names before and after on a fixed −3 … +3 axis, from the
persons with all six names (n under every series, and a line that names
both denominators or, when only one person has all six names, calls the
figure a single observation); a further figure with the two groups over the larger
four-name set and its own n; cards with their own n (each group's mean
change, the word check per intended group, the attribution answers that
match the own pairing); a methods block (the two denominators, interrupted
pairing phases by cause, repeats, skips, timeouts per part, ratings shown
again, the attribution answers per actual group as correct, wrong, "don't
know" or missing, runs from English pages with the German material, the timing of the
pairing phases) and, after the reveal, the class mean of every word. One
person is a single observation (no class mean, no interval); two to nine
get "Small group – the change can vary considerably"; a class mean shown
as 0.00 gets "In this round there is no mean change in ratings". Empty
states: "No complete pairing phase yet." and "For the before-and-after
comparison, ratings of the same names are missing." The projector shows
the headline with the dots and the three-group figure after the reveal;
students see their own result after the reveal (on /try at once): their
contrast, each name with its group before and after (a run skipped before
the pairings or interrupted before every name appeared: the ratings before,
without the groups), their word ratings
and their attribution answers beside the actual groups. The attribution
answers describe what students noticed about the pairings; a wrong or
missing answer says nothing about unawareness. Talking points: why everyone
rates the same names before and after while the names' groups differ
between persons, what besides a transfer of the words' evaluation can make
the pleasantly paired names gain (noticing the pairings, guessing the
purpose), and what the word check and the attribution questions add. No
settings.
**A Room and Its Objects (in testing).** Schema-guided scene memory
("what was in the office?"), a screen adaptation after Brewer and Treyens
(1981), under the student name "A Room and Its Objects" (German "Ein Raum
und seine Gegenstände"), in the library category "Working memory and verbal
learning"; instructors see "Schema-guided scene memory: what was in the
office?". Plan 3–5 minutes plus discussion. Run it before you teach schemas
and scene memory: students who know the paradigm may look at the room
differently. Students meet neither offices nor schemas nor a memory test
before the resolution: the instructions say only "Look at the room
carefully. A few short tasks follow." The task card's sentence for you,
"Look at a room and later check your memory of its objects.", stays in the
task library.
The material (version `scm-de-own-v1`, frozen; a changed drawing or name
would be a new version): two office pictures drawn by us as flat SVG in
the app's code, with the same background (wall, floor, a window, an empty
bookcase, a desk and a chair; no further books, telephones, keyboards or
other test objects) and eight fixed object places: four on the bookcase,
three on the desk, one on the floor. Office-typical objects stand at places
1, 3, 6 and 8, unusual ones at 2, 4, 5 and 7 in both pictures. Picture A
shows Buch, Ordner, Tastatur, Telefon, Taucherflosse, Kochtopf, Boxhandschuh
and Spielzeugrakete; picture B Tischlampe, Kalender, Briefumschlag,
Stifthalter, Geige, Schwimmring, Gartenschaufel and Teddybär. Every object is
present in one picture and missing in the other. The objects are drawn at
about the same size; typical and unusual objects also differ in meaning and
salience, and one office scene isolates a pure schema influence only in
part. The names follow the language of the page: German on a German page,
and a page in English, French, Spanish, Italian or Brazilian Portuguese
gets names in its own language.
The assignment: the server hands out picture A or B and, independently, the
side of "Seen" (left / F or right / J) in random blocks of two; a student
who comes back keeps the picture. The design area lists both factors with
their counts.
The procedure: a size check first. The app picks the largest picture size
of a fixed ladder (800 × 500, 640 × 400, 480 × 300, 400 × 250 or 320 × 200
CSS px) that fits the window below the page header and shows an apple and a
key at the size the objects will have. Only "I can clearly make out both"
starts the task; "Not clearly" or a window too small for 320 × 200 shows
"Please use a larger view or turn your device." (a 360 px phone gets
320 × 200 in portrait; a 320 px phone needs landscape); the message goes
as soon as a larger or turned view changes the example. An active pinch
zoom shows "Please zoom the page back to its normal size before you
start." instead and blocks the start until the page is back at its normal
size.
The size is then frozen and stored. The picture appears for exactly 30 s
(measured on the screen's frames), without buttons or a countdown. Then ten
digits, 3 s each (3 8 5 2 9 4 7 6 1 8): even (left / F) or odd (right / J),
no feedback, no score. Then the test instruction ("Decide for each object
whether it was visible in the picture. Answer from memory. You cannot look
at the picture again now.") with the side of "Seen", and the 16 objects in a
random order (at most three of the same presence or typicality in a row):
300 ms fixation, the object's name with "Was this object visible in the
picture?" and "Seen" / "Not seen", at most 6 s; an answer ends the item, a
missing answer is left out without a message. No correctness or category
labels before the reveal.
Interruptions: a hidden page, another window in front, a resized window,
browser or pinch zoom, a turned device or the picture leaving the visible
area during the 30 s ends the run: the student sees "Run interrupted", the
picture is never shown again, and the run is counted apart, not evaluated
(its reason is stored). Ask students to close other windows and to keep the
device still. During an object a hidden page or another window voids that
object (never shown again; a neutral page with Continue follows). During the
digits a hidden page is only recorded. A later run of the same device in
the same session run counts as a repeat.
Scoring per person over answered, technically valid objects (a timeout or a
voided object is neither right nor wrong and only changes the denominator):
hit rates ("Seen" among the answered present objects) and false-alarm rates
("Seen" among the answered missing objects), each for office-typical and
unusual objects, from 3 of 4 answered. The main value is the false-alarm
rate of the missing typical objects minus that of the missing unusual ones
in percentage points (the specification's control example: 2 of 4 and 1 of
4 give +25; 0 of 4 and 0 of 4 give 0); a negative difference is kept, and
nobody is excluded for the direction or for a good or poor memory. With
four objects per kind a person's value moves in coarse steps.
The dashboard: the headline is the class mean of these differences with its
95 % t-interval (persons with at least 3 answers in both missing cells);
the main figure shows both false-alarm rates of the same persons as bars on
0–100 %; a second figure shows all four cells (persons with at least 3
answers in every cell, with its own n; on the projector under the main
figure); beside the main figure the class totals per cell (seen, not seen,
no answer, voided); behind "By material form (A
/ B)" the four cells per picture; after the reveal "Objects one by one"
(every object's share seen when present and when missing); the counts line
with its reasons and a methods block (runs per form, interrupted runs by
cause, repeats, timeouts, voided objects, the measured picture duration and
width, size-check declines, the digits answered). With one to four persons
the small-group line stands; when the persons of the headline recognised
fewer than 10 % of the missing objects, the sentence "In this round few
missing objects were recognised. The planned difference is therefore hard
to see." After the reveal the projector offers "Show both pictures": both
pictures, each with its office-typical and unusual objects listed below
(the solution by form). Students then see
their own cells, both pictures and the solution table with their own
answers. Discussion: why the comparison uses the missing objects, what
besides an office schema (meaning, salience) can make a typical object feel
familiar, and why every object is present in one picture and missing in
the other. No settings.
**An object and its price (in testing).** The endowment effect with
hypothetical valuations (after Kahneman, Knetsch & Thaler, 1990), in the
browser only, under a name that does not give the roles away. Every
student judges the same object, a new, unused A5 notebook with a fixed
description and a drawing of the app's own (120 × 170 CSS pixels, no
photo, brand or price), and imagines one role: in the selling role the
notebook was a present and someone offers to buy it (the lowest price at
which the student would give it up, WTA); in the buying role it belongs to
someone else (the highest price the student would pay from their own
money, WTP). Before the price comes one question: "Is your answer about the
lowest selling price or the highest buying price?" A wrong answer shows the
own role text again with exactly one second try; a second answer that does
not match the role ends the run without a price (counted per role as "role
question not passed"). Then exactly one price answer: an
empty field for 0 to 1000 euros with at most two decimals (comma or point;
no slider, default or example), or an additional answer ("My amount is
above 1000 €", "I do not want to give an amount", in the selling role also
"I would not give it up for any amount of money", in the buying role also
"I would not buy it", which is stored as a highest buying price of 0 €).
After "Continue" the answer cannot be changed. A last, descriptive
question asks whether it was clear that the situation was only imagined
(yes, no, no answer); it excludes nobody. No time limit, no feedback on the
price. In a session students see only "You are done. Please wait for the
joint evaluation." until the reveal; afterwards the specification's
sentence with their role and their amount or answer type ("You answered
from the imagined selling role: 12.50 €. Neither your personal endowment
effect nor a measure of your loss aversion can be determined from
this."). The
dashboard and the projector show the median of the stated WTA prices minus
the median of the stated WTP prices in euros (no interval; an even number
takes the mean of the two middle values), with "Comparison among people
with a stated price up to 1000 €" at the value, the dots of every stated
price with the median bar per role, the answer types per role with equal
weight (assigned, started without finishing, role question passed and at
the second attempt, role question not passed, a stated price, "would not
buy" (0 €), above 1000 €, not for any amount, no amount given, the
awareness answers, the material language, left out; the projector's table
keeps nine rows and leaves the role questions passed, the second attempts,
the awareness answers and the languages to the dashboard) and a caption
with the object and the word hypothetical. 0 € is a valid price and equal medians give
0 €; a role without a stated price gives the specification's empty text
and no difference (never 0), while the other role's prices stay visible;
one to four prices in a role give "Very small groups: the difference may
swing a lot." The students' class card shows the medians per role from
five persons each, in euro cents. Answers above 1000 €, "not for any
amount" and declined answers never enter the medians and are never
replaced by a number; there is no WTA/WTP ratio and no personal
difference, because everyone answers one role. On the projector, "Show the
object" shows the notebook with its description and both role texts after
the reveal. Speak of a hypothetical role effect: roles, the perspective of
the transaction, strategic price ideas and the willingness to name a price
at all act together, and the classic studies used real endowment and real
exchanges. The mode with real objects ("Real objects: keep or swap",
notebooks and pens actually given as presents) is a separate task planned
for later. The material follows each device's language; a session that
mixes German and English is compared together, and the methods block on
the dashboard says so. The German texts follow the specification; the
English ones are their translation; both are a teaching adaptation and not
yet piloted. About one to two minutes per run (plan 3–5 minutes with the
introduction); no settings.


**Cross Out the Circles (in testing).** Cancellation task: visualizing
search paths ("Durchstreichaufgabe: Suchwege sichtbar machen"), a short
teaching version of a computerised cancellation task after Dalmaijer, van
der Stigchel, Nijboer, Cornelissen and Husain (2015, *CancellationTools:
All-in-one software for administration and analysis of cancellation
tasks*), cited as the methodological source only, under the student name
"Cross Out the Circles" (German "Kreise durchstreichen"), in the library
category "Perception, Spatial Cognition, and Psychophysics". It uses our own
Landolt-like circles, no clinical test sheet, no norms or cut-offs, and none
of the path measures of CancellationTools (intersection rate, best R,
standardised angle, inter-cancellation distance). Plan 2–4 minutes
including the instructions (many students end a field with Done after 30 to
45 s; a field ends after 60 s at the latest) plus the discussion. Students
need a mouse, a touchpad, a pen or a touchscreen (the start screen says so
and offers "Skip task"). The whole field and Done must be visible at once:
288 × 530 CSS px below the page header (the field, then the status line
and Done in one row) on a laptop or a phone in portrait, so a phone needs a
browser window about 660 CSS px high, which most current phones offer with
the browser bars shown; or, in a wide but short window, the field with Done
and the status line beside it (440 × 480 CSS px); a window too small for
both shows "The whole search field must be visible. Enlarge the window or
turn your device." with "Skip task" beside it, so ask students with small
phones or zoomed laptops to zoom the page out before the start or to use
another device. Two settings change the field (no new version; the
defaults are the field described here): "Field Format: Wide field" makes it wide
(10 × 6 cells, 480 × 288 CSS px, the same 60 circles, the halves columns
1–5 and 6–10; below the page header 480 × 338 CSS px with the status line
and Done under the field, or 632 × 288 with them beside it, so a phone
needs landscape: since v0.21.0 the platform's rotate cover asks for it
before the start on a touch device in portrait, as for every landscape
task, and covers the task when the device is turned to portrait during the
run (a field on screen then ends as technically interrupted, and the run
goes on after turning back); a window with room for neither layout waits
before the start with the platform's hint "Not enough room for this task
right now."; the instructions say "The search fields are wide. If you use a
phone, turn it to landscape."), and "Stimulus Set: Targets closed"
makes the closed circles the targets among circles open on the left and
open on the right, an object-based variant after the Broken Hearts test of
the Oxford Cognitive Screen (Demeyere, Riddoch, Slavkova, Bickerton and
Humphreys, 2015, *The Oxford Cognitive Screen (OCS): Validation of a
stroke-specific short cognitive screening tool*, Psychological Assessment;
our own circles, without its material or norms). The fields are
fixed (48 px cells on #EEEEEE, never scaled): one circle per cell, radius
10 px, stroke 2 px, black, the target with a 60° gap centred at the top, the
other circles with the same gap at the bottom or closed (with Stimulus Set
Targets closed: the target closed, the others with the gap on the left or on the right). Each of the two
main fields (6 × 10, 288 × 480 CSS px) holds exactly 20 targets, 20 circles
open at the bottom and 20 closed ones, one target in each half of every
row, every column of a half with 3 or 4 targets; both are drawn per student
from one seed and never identical. Each half (10 targets) holds the same
number of each distractor kind (10 and 10); a wide field gives every half
four rows with 2 targets and two with 1, every column of a half exactly 2. A practice field of 3 × 4 (one target,
one circle open at the bottom and one closed per row) comes first, up to
30 s, followed by its resolution: every target outlined (found: a solid
ring, left out: a dashed ring), the own marks, the circles marked without a
target (a dotted square) and "3 of 4 targets found". Then "Now two search
fields follow, without feedback. Choose “Done” when you are finished; after
60 seconds a field ends by itself." Every new press inside a cell's centred
44 × 44 hit area (4 px apart from the next one) marks that cell for good
with a thin diagonal stroke, whatever circle it holds; pressing it again is
a revisit and removes nothing; a press in the gaps counts as a press beside
the circles; dragging never marks a second cell; another mouse button never
marks. Neither the number of targets nor a found counter is shown, finding
the last target does not end the field, and Done ends it at once without a
question; at 60 s "The time for this field is up." stands on the next
screen. Between the fields a pause of about 5 seconds is recommended (a
countdown hint, Continue is never locked). Before every field the whole
area is scrolled into view below the page header and checked, corners
included (nothing may cover the field, the status line or Done); if it
cannot be shown whole, the screen before stays with the sentence above and
nothing of the field appears. The circles appear on the next frame. A hidden page or a changed window width, zoom, pinch zoom,
orientation or field ends the field as technically interrupted ("It is not
replaced."): the run goes on with the next field, and the field never
pauses with the circles visible; another window in front is only counted;
an interrupted practice goes on without its resolution. Per field the task
counts the hits (different targets marked), the omissions (20 − hits), the
false marks (different other circles marked, of 40), the immediate revisits
(the same cell as the previous press on a cell; presses beside the circles do
not count), the later revisits (a marked cell after another one), the presses
beside the circles, the targets left out on each
side, the side measure (left − right; 0 without omissions, still valid) and
the first search side (the half of the first selected target, else not
determinable); the time to Done exists only for fields ended that way. A
field is valid when it started and ended with Done or the 60 s; zero hits
stay a valid observation. The class overview counts only persons with two
valid fields, both fields with equal weight; persons with one valid field
appear separately with their own n. Nobody is excluded by the side of the
omissions or the search pattern. The dashboard shows the class mean of the
personal hit shares with its t-interval (clamped to 0–100) as "Hit share
(mean of both fields, %)", every personal hit share as a dot with the line
"All targets found", the targets left out in the left and in the right half
(means over both fields) with every person's pair and the paired difference
left − right, cards for the side measure, the false marks and the revisits
per field, "First search side" per field as class totals (left, right, not
determinable), the hit share in field 1 and field 2 of the same persons, the
persons with only one regularly ended field, and after the reveal the
disclosure "Cell map and search paths" (the panel described below). One
person is a single observation without an interval, two to
nine get "Small group – the class mean and the omissions can vary
strongly.", and when nobody left a target out (also nobody with only one
valid field) the dashboard and the projector say: "Nobody left a target out – a ceiling effect of this task:
omissions hardly tell persons apart here; the selection paths remain
illustrative." Empty states: "No complete search fields yet." and, while
runs with one valid field exist but nobody has two, "For this summary, two
regularly ended fields per person are needed." The counts line names the
reasons (repeated run, task skipped, task ended early, only one regularly
ended field, no regularly ended field). The methods block (dashboard only)
counts the fields by their end and cause, the median time to Done over the
fields ended that way (never a speed ranking: a field that ran into the 60 s
has no time to completion), the presses beside the circles and beside the
field, the revisits, the persons with the same first side in both fields,
the practice hits (over the regularly ended practice fields), the inputs,
the layouts, the runs per interface language, the presses beyond the logs,
the windows in front and the repeats; and the runs per field format and
per stimulus set, with closed circles as targets also the circles open on
the left and open on the right marked without a target, counted apart
(more marks on circles open on the left is the pattern described for
object-based neglect, not a finding about a person). By device:
the platform's rule (at least 5 persons with two valid fields per device
class; tablets and unknown devices only in the combined view). The projector
shows the headline, the left/right figure and the first search sides after
the reveal, and its button "Cell map and search paths" opens the panel. The
panel (projector and dashboard, combined view only, never published) shows
the cell map: the 6 × 10 field (10 × 6 for a wide session; mixed formats
show the more frequent one) with, per grid position, the share of the
targets found over the targets that actually stood there, pooled over both
fields of the persons with two valid fields, with n; a position where no
target stood stays blank, so different target places are never overlaid.
From 3 persons with a regularly ended field it also offers their search
paths anonymously as A, B, … (a stable random order from their layouts, at
most 60, no pseudonym, device or time, the press logs without their times).
Nothing of a path is shown until you choose a letter under "Search path"
("Choose" comes first; the projector opens the panel on "Choose" every
time); then both fields of that person appear with the numbered selection
path and the playback (on the dashboard also the steps as a list). Choose
deliberately: in a very small class a path can still be recognised by its
owner. The reveal closes the data collection; a later run of a device
in the same session run is kept apart. **Never published:** the task has a
ceiling, no better direction and no speed ranking, so the publish button
stays disabled and the rankings page does not list it. Students see "Your
answers are saved. The shared explanation follows." until the reveal (on
/try at once), then their hit share, both fields with the numbered
selection path, distinct badges for a target's first selection, a circle
marked without a target and a revisit, the targets left out as dashed
rings, a step-by-step playback with the steps as a list, tiles per field,
with closed circles as targets the sentence "Circles you marked without a
target: … open on the left, … open on the right.",
the sentence that the selection path is not a record of eye movements, the
ceiling sentence when nothing was left out, and glossary entries for hit,
omission, false mark, revisit, side measure, first search side and selection
path. Talking points (the specification's question in two parts and a third):
which search strategy the selection path shows; why the path is not a
recording of eye movements; why a healthy class finds almost all targets and
what still shows differences between persons then. Keyboard and
screen-reader users can reach every button, Done and the skip, but cannot
search (pointing at the circles is the task itself). Two settings, "Field
Format" and "Stimulus Set" (see above; Tall field and Targets open at the
top by default, stored as 0).


**Words in Colour** (`emotional_stroop`, in testing; the emotional Stroop
task after McKenna and Sharma, 1995, as our own teaching adaptation).
Students name the font colour of words with four fixed fields (Blue, Green,
Orange, Violet; keys F, G, H, J): after a colour check and 12 practice
trials with "####", four blocks of 24 words, each block one set of six
words, every word once in each colour, in one of four block orders the
server balances. Two sets hold negative or threat-related words, two
neutral household and office objects; German devices get the
specification's 24 German words, all other devices an English pool of the
same structure (both are pooled; the methods block counts the runs per
language). The class sees the response times for negative and neutral words
for the same persons with a line per person, and the difference with its
interval; under it the error rates of both groups. A positive value means
slower colour responses to the negative words in this round; block order,
habituation and the specific choice of words influence this comparison, and
a short class round often shows no clear difference ("In this round no clear
time difference is visible …" appears when the interval contains 0, a
description and no failure). The words are unnormed (frequency, arousal and
personal relevance uncontrolled), so speak of a comparison of these word
groups, never of a clinical test or a diagnosis. The content note before the
start names danger and loss, two words of the first negative set. Ten of
the 24 German words also appear in emotional word memory ("Remembering a
word list") and a few in other word tasks (the teaching note lists them);
do not run those tasks just before this one. Prompts:
Why can the meaning of a word slow down naming its colour although the
meaning does not matter for the answer? Which properties of the words
besides their emotional content (length, frequency, surprise) could make one
group slower? Why are the word groups in separate blocks, and how could the
block order and growing practice change the difference (the figure of the
block medians in the order shown helps here)? About 4–6 minutes; no
settings.


**Two Highlighted Words (in testing).** The emotional attentional blink
with a second word target ("Emotionaler Attentional Blink: zweites
Wortziel"), after Anderson and Phelps (2001, Nature) for the better
recognition of aversive word targets under limited attention and Bach et al.
(2011, Neuropsychologia) for German word streams and scoring the second
target given a correct first one, under the student name "Two Highlighted
Words" (German "Zwei hervorgehobene Wörter"), in the library category
"Emotion and attention". Plan 4–6 minutes plus the discussion, with slow
choices up to about 9; reveal only when "finished" equals "started", since
the reveal closes the data collection. The question is whether a
negative-emotional second word survives the blink better than a neutral one,
above all at the short lag; the task measures nobody's emotions or memory. A
trial: a fixation cross (400 ms), then 18 upper-case words in the middle of
a fixed 320 × 240 CSS px grey field (#808080 in both themes) at a nominal
SOA of 100 ms (each about 80 ms, then the empty field), 16 black distractors
and two white targets: the first, a household noun, at position 5, 6 or 7,
the second, a negative-emotional or a neutral word, 3 or 8 positions later;
200 ms empty; then, in place of the field, "Which was the first bright
word?" with four options in a 2 × 2 grid (digits 1–4 or a tap) and "Don't
know" (5) below, at most 3 s, then the same for the second word (also after
a missed first one), at most 3 s; the first choice counts. 8 neutral
practice trials with 800 ms of feedback (both bright words and both own
choices), then 48 trials in two blocks of 24 with a self-ended pause; no
solutions in the main part. Material: German devices get the specification's
list "Emotion-T2 DE 1" (twelve negative/neutral pairs of equal letter
length, twelve household nouns as first words, 24 distractors, 8 practice
words), every other language an English list of the same kind (its own draft
for the native check; its 24 second words are those of Two Words and a Dot);
both are unnormed. The negative words are mostly abstract, the neutral ones
concrete household objects of the same kind as the first words and the
distractors, so an advantage of the negative words is also one of a distinct
category. The wrong options of a second word are other words of its kind
from a random base order (i+1, i+4, i+7), never a near-synonym of it. Before
the practice and each block 60 frame intervals are measured; below 50 frames
per second the part does not start; the SOA and the word's time are whole
frames (6 and 5 at 60 Hz, so Lag 3 = 300 ms and Lag 8 = 800 ms; at 75 Hz an
SOA of 106.7 ms and Lag 3 = 320 ms), and the planned and measured values are
stored. A trial is technically invalid and not replaced when the page is
hidden from the fixation to the end of the second question, when the window,
the zoom or the orientation changes during the stream, or when a frame of
the stream comes more than half a frame late or a word's time, an SOA or the
T1–T2 distance misses its plan by more than a frame; before block 2 an
irregular display shows a notice. Before the first stream of each part and
after a pause the field is scrolled into view and checked at its corners;
if something covers it, the run pauses with a notice and the same trial
starts again. A part starts only at the page's normal size (no pinch
zoom), since the zoom at its start is locked for the part. Scoring: per
condition the second word correct among the valid trials with a correct
first word ("Don't know", a
wrong choice and no answer are not correct; a wrong first word removes the
trial only from this share); a person needs at least 8 such trials in every
condition (a product rule, not a promise of reliability), which many
students may not reach when they recognise fewer than about 80 % of the
first words. The headline is negative minus neutral at Lag 3 in points with
its t-interval, the same at Lag 8 beside it; the figure draws the four class
means of the same evaluable persons as two overlaid lines over Lag 3 and
Lag 8 (the negative words solid with filled circles, the neutral words
dashed with open squares, named in a legend) with the grey 25 % chance
line, the projector adds the first-word accuracy of the same persons under
it, the dashboard also the second word without the first-word condition
(both drawn the same way, as are the device columns), and the side table
the class totals of every counted run, the non-evaluable ones included (so
not the figure's denominators): the trials with a correct first word, "Don't
know" and no answer per condition. One evaluable person is a single observation, under 10
the small-group line appears, from two the note "A general emotional
advantage alone does not show a change of the blink pattern."; with nobody
evaluable "No complete comparison yet. At least 8 trials with a correct
first target are missing in one or more conditions.". Talking points (the
specification's): why the denominator changes when the second word is scored
only after a correct first one, and whether an equally large emotional
advantage at both lags would already be a change of the blink; a third,
drafted: which properties of the own word list besides its emotional content
(length, frequency, concreteness, familiarity) could matter. No settings.


**Assigning words quickly** (`valence_contingency`, in testing; valence
contingency learning after Schmidt and De Houwer, 2012, with the 2019
correction of its awareness coding, and the replication of Gast, Richter and
Ruszpel, 2020, as our own teaching adaptation). Students decide as quickly
as possible whether the lower word names something pleasant or unpleasant
(F / J or two areas at the bottom); a meaningless letter string comes before
each word and stays above it. Each of the four letter strings announces one
category in 9 of its 12 trials per block (75/25); the server balances which
two strings announce pleasant words and the side of "Pleasant". 12 practice
trials with XXXX, three blocks of 48 with a pause after the first two, then
four questions about which kind of word followed each letter string more
often. The class sees "Additional time for rare combinations": per letter
string the median of the correct answers in rare minus frequent combinations
in blocks 2 and 3, the mean of the four differences per person, and the class
mean with its t-interval; the figure shows "Frequent combination" and "Rare
combination" of the same persons with a line each; the errors stand on their
own axis with their own n. Block 1 is the learning lead-in fixed in advance
and appears only in the course over the blocks. One person is a single
observation, two to nine get "Small group – RT differences can vary
considerably"; with only 6 rare trials per letter string in the measurement
phase individual values are noisy and empty states are frequent in small
classes. The words follow the device language (German or English pool),
pooled in one result. Plan 4–6 minutes plus the introduction and pauses
(about 8 when every limit is used) and reveal only when "finished" equals
"started". Talking points: why each letter string is compared with itself
and why the mean of the four differences cancels the difference between
pleasant and unpleasant words; why block 1 stays out and must not be moved
for a class; what the error rates add (a speed-accuracy trade-off); and why
faster answers to frequent combinations show neither that a letter string
has become more pleasant (evaluative conditioning is its own task) nor that
it was learned without awareness: conscious expectations can contribute, and
missing or wrong answers to the questions do not show unawareness.


**Shapes announce events** (classical conditioning, differential expectancy
learning): why should the announced star occur independently of the
students' answers? What could an additional group without a predictive
relation (a star unrelated to the shapes) clarify that the two curves cannot?
Why might the expectation for CS− change less than the one for CS+ once the
star stays away? Only conscious predictions were measured: a falling
expectation is no physiological evidence of extinction, and flat or reversed
curves are results to discuss, not failures.


**Points for Actions** (operant learning, fixed ratio and fixed interval):
why did more presses bring points faster under one rule and not under the
other? Which rules did the students form for themselves, and did they match
the actual rules? Why could the press rates differ between the first and the
second experience with a rule (practice, transfer, boredom)? What would have
to change for game points to work as reinforcers? A missing fixed-interval
scallop or a small difference is a result to discuss, not a failure; compare
the actions with the points actually received.


**Moving words (in testing).** Approach–avoidance: word zoom adaptation
("Approach–Avoidance: Wort-Zoom-Adaptation"), after Chen and Bargh (1999,
[doi:10.1177/0146167299025002007](https://doi.org/10.1177/0146167299025002007)),
who measured pulling and pushing a lever, and Rinck and Becker (2007), under
the student name "Moving words" (German "Wörter bewegen"), in the library
category "Emotion and attention". Plan 4–6 minutes; repeated practice or
pauses make it longer. In this screen variant a key press or a tap on one of two movement fields
under the frame triggers a zoom of 400 ms with the word's centre fixed: the
upper field (keys O or E) "moves away" and shrinks the word evenly to a
quarter of its size, the lower field (keys M or C) "brings closer" and makes
it grow evenly until it fills the width of the frame. The fields lie one
above the other and mean the same for everyone (task version 2.0, after a
colleague who works with this task; up to version 1.0 they lay side by side
with F / J, the side drawn per person, the word stayed at most 1500 ms and
the zoom went to 1.5 times or to half in 200 ms). The zoom is
the visual goal of the answer; no arm movement is measured, and the result
is never a joystick or arm-movement finding. Rule A brings positive words
closer and moves negative ones away; rule B does the reverse. The fields
keep their meaning for the whole run; only the rule changes after section 1,
and the current rule stands in full above the frame. A trial: a cross (400 ms), then the word (dark grey on white, in an
invisible square frame on a white stage in both themes: 220 × 220 px in a
short window, in steps of 20 px up to 480 × 480 px where the window has room,
the letters always in proportion to the frame, 24 px at 260) until the first new press or touch, without a
limit, then the movement actually chosen for 400 ms (a wrong one too; no
correction in the trial), then 300 ms of empty frame (in the practice with
"Correct", "Other movement" or, for a correct answer later than 2000 ms,
"Please answer faster"). Each section:
8 practice words (each once; at least 6 correct answers within 2000 ms, else one
repeat in a new order; a second failure ends the run without a contrast),
then 64 main trials (each of the 16 main words 4 times, at most 3 words of
the same valence in a row, never the same word twice in a row); a voluntary
pause after section 1 and the new rule, confirmed before its practice
("New rule read – start practice"). The time runs from the word's
frame-stamped onset to the first fresh press; the zoom starts at the first
frame after it, so the time always ends before the zoom. Per person: the
medians of the usable times (technically valid, correct, 200–2000 ms) of
the four cells PA, PV, NA, NV, C = (PA + NV) / 2 (the matching rule), I =
(PV + NA) / 2 and the difference I − C in ms; it needs all 128 main
trials, both practices passed and at least 16 usable times in every cell
(a teaching rule, not a reliability claim); 0 and negative differences stay
valid. The class sees the mean of the personal differences with its
t-interval (each person equally weighted), every difference as a dot with
the zero line, the means of the personal cell medians of the same people
grouped by valence, C and I with one faint line per person, the correct
first answers per condition (on the projector under the main figure, so
speed bought with errors stays visible) and, behind "Control view: start order", the difference per start order with its
n. Beside the figure the class totals per condition (usable times, other
movement, over 2000 ms, under 200 ms, technical). One to four valid persons give "Very small groups – the
difference can vary considerably."; none give the specification's empty
text, never a zero effect. The words "matching" and "non-matching" appear
only with the results. Possible prompts: the specification's question "Does
the work differ when positive words are brought closer and negative ones
moved away, compared with the reverse mapping?"; why a key press with a
zoom stands in for a physical pulling or pushing movement only as a screen
variant, and what that could change; how the order of the rules, the
practice and the input device could shape the difference; why the task
says nothing about an unconscious evaluation or a personal tendency to
approach or avoid, although the meaning of the words decided the answer.
The teaching note (the specification's): "Approach and avoidance tasks
study how evaluation and action work together. In this screen variant,
keys or touches triggered a zoom. A positive difference means that bringing
positive words closer and moving negative words away was faster, taken
together, than the reverse rule. The result can depend on word meaning,
mapping, practice, order and device. Our zoom response does not correspond
to a directly measured arm movement and does not predict personal everyday
behaviour." Ask students to keep one input: the keys, the mouse or
touchpad, a finger or a pen (a touchpad counts as a mouse). An answer with
another of these than the previous answer does not count and pauses the
run; the pause names the input before and now. A
hidden page, another window in front or a change of the window size, the
zoom or the orientation from the cross to the end of the zoom voids the
trial and pauses the run (an interrupted practice trial counts as not
correct); nothing is replaced. The words are Classperiment's own unnormed
lists (German `aaz-de-own-v1` from the specification; English devices get
an English pool of the same kind, `aaz-en-own-v1`, awaiting a native check);
both are pooled with a methods line per language and a warning when a
session mixes them. Many of the German words also appear in "Classifying
words" (affective priming) and some in "Sorting words", "Names and
Impressions", "Words in Colour", "Two Highlighted Words", "Assigning words
quickly", "Remembering a word list" and "Two Words and a Dot": in a course
that runs several of them, students meet words they know; single practice
words also appear in "Remembering Words" and "Word or Nonword?" (Sonne)
and in "Recognising Words" (Musik). Kahveci et al.
(2024, [doi:10.3758/s13428-023-02109-1](https://doi.org/10.3758/s13428-023-02109-1))
show how analysis choices change AAT results, a reason for the fixed rules
here, not a validation of this zoom. No settings.


**Remembering a word list (in testing).** Start with the specification's
teaching note: emotionality and the relatedness of content can act
together, so look at the comparison of the two neutral groups before the
main contrast. Did the tool words, which share one theme, come back as
well as or better than the negative words? What does the negative minus
mixed comparison add, and why is it only descriptive? Which properties of
our own lists besides emotion (frequency, length, how easily a tool can be
guessed once the theme is noticed, the content note that names danger)
could produce a difference? Would the picture change after 40–55 minutes,
as in Talmi and Moscovitch (2004)? The immediate recall says nothing about
long-term memory, consolidation or anybody's emotional make-up.


**Two Words and a Dot (in testing).** Emotional dot probe: a methods
demonstration ("Emotionale Dot-Probe: eine Methodendemonstration"), a
teaching adaptation of the dot-probe family of MacLeod, Mathews and Tata
(1986, [PubMed 3700842](https://pubmed.ncbi.nlm.nih.gov/3700842/)) under the
student name "Two Words and a Dot" (German "Zwei Wörter und ein Punkt"), in
the library category "Emotion and attention". Plan 4–5 minutes plus the
discussion (up to about 6 when many answers run out). It is meant for the
methods lesson, not as a demonstration of an effect: Xu et al. (2025,
[PMC11949442](https://pmc.ncbi.nlm.nih.gov/articles/PMC11949442/)) found no
adequate reliability of the usual difference scores over 36 variants and
9,600 participants (with other stimulus classes, so no fixed value for this
pool), and Kappenman et al. (2014) add further critique. A content note
before the start says that some words relate to fear, conflict and pain and
that the task can be skipped; it can also be ended at the break and on every
pause screen. No value is called anxiety, threat sensitivity, preference or
attention style; no clinical questions are asked and no warning or screening
dialog appears. A trial: a small cross (400 ms), a negative-emotional and a
neutral word of equal length left and right (500 ms), then on the frame that
hides both an 8 px dot at one former word centre until the answer (at most
1.5 s); F or the left area for left, J or the right area for right. 8
practice trials with neutral pairs and feedback, then 96 trials in two
blocks of 48 (each pair once in each of the four combinations per block,
block 2 drawn independently). The device language chooses the word pool
(German `dot-probe-de-1`, the specification's pairs; English
`dot-probe-en-1`); both are pooled with a methods row per language and a
warning in a mixed session. Two Highlighted Words and Two Words and a Dot use
the same 24 emotional and neutral words (in both languages); in a course that
runs both tasks, the second one shows words the students already know. Some
German words also appear in other word tasks: negative words such as ANGST,
UNFALL and VERLUST in Words in Colour, Moving words, Remembering a word list
and Classifying words, single ones also in Sorting words and Names and
Impressions; single neutral words (for example ORDNER, BECHER, GABEL) also
appear in further word and memory tasks. D is the mean of the two
incongruent side medians minus the
mean of the two congruent ones (at least 16 valid correct answers per
combination); D1 and D2 are the same per block (at least 8). The methods
view plots D1 against D2 (from 10 persons; below that a preliminary table)
beside the stable base response times of both blocks: expect a cloud
around zero with many sign changes, not a line. Prompts: How similar are the
two block values? What happens to a small difference when both underlying
response times vary a little? Why do the base response times of the two
blocks agree much better than the two difference values? Why does a single
D value allow no statement about anxiety or an attention style, even when
the class mean differs from 0?

**Is the Face There? (in testing).** Emotional visual search: schematic
faces ("Emotionale Suche: schematische Gesichter"), after Öhman, Lundqvist
and Esteves (2001, [PubMed 11300573](https://pubmed.ncbi.nlm.nih.gov/11300573/))
for the search with schematic faces and Hansen and Hansen (1988,
[PubMed 3397866](https://pubmed.ncbi.nlm.nih.gov/3397866/)) for the
original paradigm, with Calvo and Nummenmaa (2008, Journal of Experimental
Psychology: General) on how strongly salient physical features guide the
search, under the student name "Is the Face There?" (German "Ist das
Gesicht dabei?"), in the library category "Emotion and attention". Plan 3–5
minutes plus the discussion (slow answers up to about 6). Students search
for a given face symbol among neutral ones and decide "Present" or
"Absent"; they never read an emotion word before their result. The app
draws three symbols of its own from the specification's recipe (a circle of
radius 20 with 2 px strokes, black on #EEEEEE; eyes and nose the same in
all three; the "friendly-looking" mouth curved up with the inner brows
raised, the "angry-looking" mouth mirrored with the inner brows lowered,
the neutral one with a straight mouth and horizontal brows; equal stroke
lengths and butt ends; no photographs, no emoji). Within each person the
searched face (friendly-looking or angry-looking, one per block) × 4 or 8
faces × target present or absent, 8 trials per combination: 64 trials in 4
blocks of 16 (the server balances the order F–A–A–F or A–F–F–A and the key
of "Present"), 8 practice trials in two halves of 4 with a 700 ms
solution (a neutral ring around the target), and two optional impression
ratings at the end (1 "very unfriendly" to 5 "very friendly"). The faces
stand on an invisible circle of radius 95 in a fixed 320 × 320 CSS px field;
set size 8 fills all eight places, set size 4 the even or the odd ones;
per searched face and set size the target stands once at every place. A
trial: 500 ms fixation, the complete field until the answer or at most
3,000 ms, 300 ms empty (after a timeout in the main part "No answer
recorded" for 700 ms first). The response time runs from the frame that
shows the complete field; only a fresh F or J (or a press on an answer
field) counts, clicking a face does nothing. The class sees the two
search differences friendly − angry at 4 and at 8 faces with equal weight
(t-intervals; positive = the angry-looking symbol was found faster in this
round), the class means of the personal medians with the target present as
two lines over 4 and 8 faces, the class totals of misses, false alarms and
timeouts, and on the dashboard the accuracy of all eight cells, the medians
without the target and the rating distribution, each with its own n. The
direction of a difference is an observation of this drawing: the two
symbols differ in mouth curvature and brow direction, so a faster search
is not an isolated measure of emotional attention, and an advantage of the
friendly-looking symbol or no difference is an equally valid result. With
two set sizes the lines describe the increase; they prove neither parallel
nor serial search. The panel "The three faces" (projector, after the reveal)
shows the symbols enlarged with their working labels. Discussion: "What
would be needed to separate an explanation by line shapes from an
explanation by emotional expression?", "How does each symbol come across to
you, in your own judgement?" (both from the specification; the ratings
distribution is the starting point) and "Why do we look at the trials with
and without the target separately, and what does the increase from 4 to 8
faces show – and what does it not show?". The task is not ranked.

**Four Decks** (`four_deck_learning`, in testing; the four-deck learning
task, our own point-based teaching adaptation after the Iowa Gambling Task by
Bechara et al., 1994). Students start with 2,000 hypothetical points and
choose 100 times between four equal neutral decks 1–4 (F, G, H, J, a tap or
Enter on a focused deck), at their own pace, after two practice draws on a
separate practice deck. After each choice they see the gain (800 ms), then the
gain, the extra loss, the change and the new score together (1,200 ms), then a
neutral view (300 ms); the only progress shown is "Decision n of 100" with the
score. Behind the decks stand four types: A and B pay +100 per draw, C and D
+50; within every ten own draws A loses 5 × 250, B once 1,250, C 5 × 50, D
once 250, so A and B lose 250 points per ten draws and C and D win 250. The
server balances which type stands at which position (24 orders); the loss
positions of each type are drawn per participation in balanced cycles of ten,
and a deck's draws advance only when it is chosen. The class sees "Choices
from the deck types C and D": the share of C+D choices per block of 20 (five
points, means of the same complete runs with t-intervals, a 50 % line and a
faint line per person); the headline is block 5 − block 1 in percentage
points. The choices per type A–D always stand beside the curve (the companion
bars with a 25 % line and the class totals per block). One person is a single
observation, two to nine get "Small group: the class curve can vary a lot by
chance."; a flat or falling curve is a result and is shown as it is. Plan 8–12
minutes plus the introduction and the discussion, and reveal only when
"finished" equals "started" (the reveal closes the collection). Do not project
the dashboard before the reveal: it names the deck types. A hidden page during
a feedback only pauses it (it is shown again in full); a reload in the same
tab continues the run; "End task" ends it with the decisions so far (counted
apart, in no figure). After the reveal the projector offers "Show the point
schedules" (the four types with their gains, losses, net per ten draws and the
endpoints of always choosing one type), and every student sees their own types
at their own positions. Talking points: whether the share of C and D rises
from block 1 to block 5 – and what could explain it if it does not; why a deck
with a rare large loss (B) can stay attractive although it loses in the long
run; how frequent small losses (C) feel different from one rare medium loss
(D); why the final score alone is no good measure of learning. The task
measures no decision-making ability and supports no clinical or diagnostic
statement; no IGT2 comparison values are shown.


**Similar shapes, similar expectations** (`discrimination_generalization`,
in testing; discrimination and generalization after the controlled size
dimension of Lissek et al., 2008, as our own harmless teaching adaptation with
expectancy ratings and a drawn star instead of startle). Students first try
the procedure twice with a square; in the learning phase they see 32 times one
of two black circle outlines (40 or 130 CSS px) and rate within exactly 3 s on
eleven buttons from 0 to 100 % how likely a star is to appear; then the
outcome follows for 700 ms with the circle still visible: after one size
always the star ("Star appeared"), after the other always "No star" (16 of 16
versus 0 of 16; the server balances which size in random blocks of two). The
test asks 28 times, with all seven sizes (40 to 130 px in steps of 15), "How
likely would a star be with this circle?", until the first choice or at most 4
s, without any outcome or feedback; the progress line reads "Comparison n of
28". The class sees the generalization gradient of the persons who reached the
learning criterion (last 8 learning trials: at least 3 ratings after each
trained circle, at least 70 % after the circle with the star, at most 30 %
after the other) and have a complete test curve: seven points from distance 0
(the own circle with the star) to 6 (the other trained circle) with
t-intervals, the trained endpoints as open squares, a faint line per person
and a sentence with both physical directions. The headline is the transfer
contrast, the new near sizes (1, 2) minus the new far sizes (4, 5) in points;
the trained endpoints and the middle size are not part of it. The persons who
did not reach the criterion or whose status cannot be determined get their own
curve, on the projector under the main figure, and the table "Learning status"
with the share of reached criteria among all completed learning phases stays
visible in every state. Empty texts: "Nobody with a complete test curve has
reached the learning criterion yet.", "The curve needs at least three ratings
per circle size."; one person is a single observation, two to nine get "Small
group – the curve can vary considerably". With deterministic contingencies
almost everyone reaches the criterion, so the separate curve is often small or
empty. Rule-based answers ("the bigger, the more likely") give a straight line
or a step, and a peak beside the trained size is possible: neither is an
error. A hidden page, another window in front or a change of the window size
or zoom during a learning or test trial ends the run (students see a page
saying so), so ask students to keep the page in front for about five minutes;
"Skip task" opens its dialog after the current trial. Talking points: why the
new sizes have no right answer, which curve similarity and which a conscious
rule would produce, and why the main contrast uses only untrained sizes.
Habituation and sensitisation are not measured here (they have their own task,
Which Way Does the Arrow Point?), and falling ratings would not show either. CSS px are physically smaller on phones, so phones and laptops
can differ. No settings.


**Remembering word pairs (in testing).** Start with the comparison itself:
why compare cue words from both lists with cue words from only one list, and
not simply the first list with the second? Then the answers from the other
list: what do they say about the cause of forgetting, is a memory lost or do
two answers compete? Melton and Irwin (1940) found that such intrusions
explain only part of the loss; only recall of both answers without time
pressure (Barnes & Underwood, 1959), which this short version leaves out,
separates unlearning from covert competition. Finally the procedure: what if
a day lay between learning and recall, or if students had been told that
some cue words come back? Noticing the change and looking back can shrink or
reverse both effects (Jacoby et al., 2015). Read retroactive and proactive
interference side by side, never by size: the questions about the first list
always came first, and the control words of the second list were its only
new cue words.


**Categories and examples (in testing).** Start with the specification's
three questions: why we compare the unpractised words of the practised
categories with words from unpractised categories and not simply with the
practised words, and what our interval does and does not show; why the
unpractised words and their comparison words come first in the final quiz,
and what could change if the practised words came first; and whether a lower
recall of the unpractised words would be an active suppression or the effect
of competitors that became stronger, and which further condition could tell
the two apart. With six words per condition the forgetting effect is
uncertain in a single class: the class mean is usually positive, but in most
classes the interval includes zero, and that does not refute the effect; the
practice benefit is usually clear. Without a restudy condition the practice
benefit mixes retrieval, a further exposure and recency, so it is not a
testing effect in the strict sense (Roediger & Karpicke, 2006). Run the task
before the paradigm is covered, and ask students not to take notes.


**Four cards, one rule** (`wason_selection`, in testing; the Wason selection
task with a letter rule and a drinks rule). Students solve two four-card
problems without a time limit: first the classic vowel rule of the selection
task (Wason, 1966; Wason & Johnson-Laird, 1972), here with the common textbook
cards E, K, 4 and 7, with the question whether the rule is true or false for
these four cards; then a drinks rule with the same if-then form after Griggs
and Cox (1982) ("If a person is drinking beer, then they must be at least
18 years old"; drinking beer, drinking cola, 25 years old, 15 years old) with
the question whether anyone is breaking the rule; then whether they already
knew such a task. The card positions are random per person and problem; the
scoring uses the logical roles. The class sees the share who chose exactly E
and 7 (p and not-q; a Wilson interval), the share who wanted to turn over each
card of both rules, the six selection patterns per rule, and lines with the
valid answers, how the same persons solved both rules and how many knew the
task; the dashboard adds the difference drinks minus letters of the same
persons and the shares by prior knowledge. After the reveal the projector's
"Resolution" shows both rules and, a step later, the solution with the
reasons. The difference mixes content, the kind of rule (an obligation, which
some authors see as a different task; Manktelow & Over, 1991), the question
wording and the fixed order. Talking points (the specification's): why the 7
must be turned over but not the 4, and why so many still choose the 4; which
explanations there are for the drinks rule being easier (familiarity,
permission rules, looking for rule breakers, the question wording, the fixed
order) and whether a rule about what people must do is the same task at all;
and what changes when some people already knew the task – and why a whole
logic course hardly helped in Cheng, Holyoak, Nisbett and Oliver (1986). An
answer does not count for the class when the page was hidden for 5 s or more
during the problem (during problem 1 also the drinks answer), so ask students
to stay on the page and keep the screen on. No settings.

**Shape and Arrow (in testing).** Psychological refractory period (PRP):
two tasks in quick succession ("Psychologische Refraktärperiode (PRP): zwei
Aufgaben kurz nacheinander"), Classperiment's own teaching adaptation of the
PRP paradigm after Pashler (1994) under the student name "Shape and Arrow"
(German "Form und Pfeil"), in the library category "Attention, Selection, and
Vigilance". Plan 4–6 minutes plus the discussion (up to about 9 when every
response window runs out, 10 with the instructions). In every trial a shape
(circle or square) appears in the left frame and, 50, 350, 650 or 950 ms
later, an arrow (left or right) in the right frame; students answer the
shape first with D or F (left hand), then the arrow with J or K (right
hand), on a phone held upright with two thumbs on four fields. 8 practice
trials with feedback, then 80 trials in two blocks (20 per SOA, the
key-arrow compatibility balanced per SOA). Both signs are visual instead of
a tone and a picture (no sound in the lecture hall, no headphone
latencies); at short intervals the perception of the two signs can
therefore also compete a little, so part of the effect may be perceptual.
Ask laptop users to use the keys: trials with both answers given with the
mouse or a pen do not count, and runs answered mostly that way leave the
class result.

What a class can show: with 10 or more people the PRP effect is almost
certainly clearly positive and visible in nearly every individual line (a
large effect within each person, about 200 ms or more; Pashler,
1994), while the shape's line stays nearly flat. The rise of RT1 at 50 ms is
mostly small; its interval may include 0 or lie just above it (grouping just
over 100 ms, shared processing and the backward crosstalk of the key
positions can all raise it). The drop of the arrow's RT from 50 to 350 ms can
be compared with the 300-ms ceiling of a strict bottleneck (slope −1). A
class cannot show where the bottleneck lies, whether it is structural or
strategic, how much of the effect is perceptual, or anything stable about a
person. There is no benchmark: no published value exists for exactly this
design.

Prompts with answer sketches. (1) Why did the answer to the arrow get slower
when it came shortly after the shape, although the arrow itself was not
harder? Is that more about seeing or about deciding – and how could one test
it? Sketch: both are possible here, because both signs are visual; one could
test it with a tone as the first stimulus (different senses) or by varying
how hard the arrow is to see (see question 2). (2) If the answer to the
arrow got clearly slower at a short interval but the answer to the shape
hardly did: what does that say about the order of processing? And why are
these data not enough to say whether the bottleneck lies in seeing, deciding
or pressing – what would one have to vary in addition? Sketch: the shape is
served first and is not delayed, but a flat RT1 fits every locus of the
bottleneck; to locate it, one varies the difficulty of one stage of task 2
and checks whether the difference disappears into the waiting at a short
SOA (a stage before the bottleneck) or stays in full (a stage at or after
it; Pashler & Johnston, 1989). (3) Is the bottleneck a fixed limit or a
strategy? What would have to change after a great deal of practice if it
were a strategy? Sketch: with a strategy, the effect should be able to
shrink a lot with much practice and suitable instructions; there are
findings in both directions (Schumacher et al., 2001; Ruthruff, Pashler &
Klaassen, 2001). Notes: RT1 at 50 ms can also rise because the key positions
and the arrow directions overlap (backward crosstalk; Hommel, 1998); the
compatibility is balanced and can be read from f and p in the CSV. The share
of answers given almost together is a lower bound. One-handed use changes
the result; a student who can use only one hand should skip the task. If you
show the attentional blink in the same session, you can compare both as
temporal bottlenecks.

**Which Way Does the Arrow Point?** (`habituation_sensitisation`, in testing;
habituation and sensitisation as distraction by a repeated shape, our own
harmless teaching adaptation of the habituation of attentional capture,
Turatto & Pascucci, 2016). Students judge a small arrow in the middle (F/J or
two fields) in 180 trials; in a third of them a task-irrelevant dark shape
appears at the edge 100 ms before the arrow. The slowing is the response time
with a shape minus without one in the same section. Part 1 repeats the same
shape (the headline: the decrease in slowing from section 1 to section 4,
which may also contain a timing benefit, because the shape announces the
arrow), part 2 adds a new shape at new places six times (stimulus
specificity), part 3 shows the familiar shape after a large dark or a small
pale square in the middle (exploratory: dishabituation, which dual-process
theory reads as sensitisation, Groves & Thompson, 1970). Talking points: why
every comparison uses trials with and without a shape from the same section
instead of the response times at the beginning and at the end; which
explanations of the decrease part 2 rules out (general fatigue, a purely
timing-based benefit) and what could carry the recovery in part 2 — the
recovery can lie in the new shape, in the new places or in both; the task
changes shape and places together and cannot separate them; why part 3
needs the small patch as a comparison; whether the shrinking distraction is
habituation or learned expectation, also about the arrow's timing, and what
Sokolov's model of the orienting response says about it (Sokolov, 1963). The
criteria of habituation (Rankin et al., 2009) are only partly covered:
spontaneous recovery and long-term habituation are not measured. With about
15 persons the interval of the headline often includes 0, from about 25 the
decrease is more likely to show; the two follow comparisons are uncertain
for one class, so look at several runs together. A value around 0 in part 3
is a possible result. Use the task once per group and do not demonstrate it
beforehand: habituation to such shapes is stored in a context-specific,
long-term way (Turatto, Bonetti & Pascucci, 2018); devices that showed it
before (also on /try) are flagged and counted separately, so on pool PCs use
a fresh browser profile. No settings.


**Decisions about money** (`risky_lotteries`, in testing; risky lotteries:
risk aversion and the reflection effect, after Kahneman and Tversky, 1979).
Students first answer one question on probabilities, worded with a loss (one
retry after a correction; a second wrong answer or a skip ends the run without
decisions), then decide 14 times between a sure amount and a lottery with
exactly the same expected value (in 50, 75 or 90 of 100 cases, otherwise
nothing): six pairs as gains, the same six as losses, in a mixed order, plus
two control decisions with a clearly better offer; at the end they say whether
they already knew how people typically decide in such choices. All amounts are
imagined. The class sees the mean of the personal differences "lottery for
losses minus lottery for gains" in points, the two shares with a line per
person, the table of personal patterns and, on the dashboard, the share with
the mirror pattern, the six pairs one by one and the shares by probability.
The headline tests the difference between losses and gains, not whether a
majority chose the lottery for losses: a class can show a clear difference and
still choose the sure amount in both domains by a majority. Talking points (the
specification's): how often the class chose the lottery for gains and for
losses, how a difference can be explained although the expected values were
equal, and whether it would be unreasonable; how many persons show the mirror
pattern themselves, and why a class difference can arise although many
individuals do not show it; and whether the pattern would be the same with real
money, with very small probabilities (lotto, insurance) or with offers that mix
a gain and a loss. If the class should also do "A decision about two
programmes" (framing), run that one first or on another day. No settings.

Choosing a room (`mouselab_search`): start with the main value. If the class
opened a smaller share with five rooms, ask whether that is laziness or a
sensible adjustment to the effort, and whether it looks like sorting out (some
rooms dropped after a few details; a high spread across the rooms) or like
stopping once a room seems good enough – the headline cannot tell the two apart.
If the difference is near 0, look at the side table: many decisions with all
fields opened point to searching ‘as in a test’, itself a topic (what does
knowing that one is observed do to search?). For the search index, compare each
layout line with the dotted random-order line rather than the two board sizes
with each other. If the rows line lies above the columns line, reading habits
are a likely part of it; if it lies below or the two cross, remember that each
line rests on about half the class and can swap by chance in a small class, and
ask how one would separate strategy from reading order (both layouts for every
person, more decisions, eye tracking).

**Square or Diamond? (in testing).** Oddball task: rare and frequent shapes
("Oddball-Aufgabe: seltene und häufige Formen"), Classperiment's own teaching
adaptation of the oddball task (Sutton et al., 1965; Squires, Squires &
Hillyard, 1975; Polich, 2007) as a two-choice task without brain recordings,
under the student name "Square or Diamond?" (German "Quadrat oder Raute?"), in
the library category "Attention, Selection, and Vigilance". Plan about 5
minutes plus the discussion (up to about 9 when every answer window runs out).
Students answer every shape as quickly and accurately as possible: a filled
square with F (the left field) or the same square turned by 45 degrees, a
diamond, with J (the right field), one index finger on each key or, on a
phone, both thumbs. In each of two parts of 84 trials one shape is rare (16 of
the 80 scored trials) and the other one frequent; in part 2 the other shape is
rare. Which one is rare first, the server balances. Neither the title nor any
screen before the result says that a shape is rare; the result names it. The
class sees the mean difference "the same shape when rare minus when frequent"
with its interval, the same comparison only right after a change of shape
(dashed, fewer trials, varies more) and the share of wrong keys for both
shapes. The dashboard's small-group line stands below 10 evaluable people.

Prompts with answer sketches. (1) If the same shape was answered more slowly
when it was rare: how does the brain 'know' which shape is frequent – and why
does that help with the frequent shape but hurt with the rare one? Sketch: the
frequency is learned from experience; the frequent shape is recognised faster
and its answer prepared, while an unexpected shape first has to overcome this
preparation – costing time and more errors with the expected key. In terms of
information, a rare event carries more information (Hick, 1952; Hyman, 1953).
If the class shows no or only a small difference, look at part 1 against part
2 (a carry-over after the swap) and at the inputs (methods block). (2) The
frequent shape often follows itself, the rare one hardly ever does. Could the
whole difference come from such repetitions? What does the line 'after a
change of shape' show – and why is it not entirely clean either? Sketch:
repetitions are often faster in two-choice tasks (Bertelson, 1961; Soetens et
al., 1985), and with unequal probabilities a large part of the probability
effect can run through the more frequent repetitions of the frequent stimulus
(Kornblum, 1969). The comparison right after a change of shape leaves them
out; if a positive difference remains, that speaks for expectation. The
frequent shape right after a rare one can be slowed, though – by the orienting
account, shown for rare errors (Notebaert et al., 2009), possibly also after
rare stimuli – and the sequence further back differs between the two cells;
the value is rather a cautious estimate and rests on fewer trials. Cleaner
would be designs with balanced sequences, more trials or two stimuli per key,
which separate stimulus and response probability. (3) Baggage screening, X-ray
images, control rooms: where are important events rare in everyday life? What
does the task suggest for such work? Sketch: rare targets are missed more
often in visual search (Wolfe, Horowitz & Kenner, 2005); the expectation
'mostly nothing' makes people fast and sure with the frequent but error-prone
with the rare. Countermeasures that were tried help only to a limited extent
(Wolfe et al., 2007); the task measures response times and key errors, not
missing in search – the conclusion for such work is an analogy.

Notes. Stimulus and response expectation are mixed: the rare shape also needs
the rare key (a two-choice task with one shape per key). Gehring et al. (1992)
separated effects on stimulus evaluation and response preparation with brain
measures; behaviourally it works with designs in which two stimuli share a
key. This task cannot do it. The answering movement: answer with F and J (one
index finger on each) or with two thumbs. Whoever answers with a mouse, a
touchpad, a pen or a single finger needs a movement to the other field at
every change of shape; since rare shapes almost always are a change and
frequent ones mostly are not, that enlarges the difference strongly. Runs with
more than 10 % mouse or pen answers therefore do not count towards the
headline (their own reason; their mean stands in the methods block for
comparison), and one-handed answering cannot be detected. Only the value right
after a change of shape is free of the movement. If key and touch runs differ
clearly in the methods block, that is a point for discussion. The two cells
right after a change of shape differ in more than the previous trial: a rare
shape after a change mostly ends a series of frequent shapes, a frequent shape
after a rare one mostly repeats the shape of two trials before. Whether this
sequence further back speeds or slows at the interval of this task (600–900 ms
from the answer to the next shape, 500 ms more after a feedback) is open
(automatic facilitation or the expectation of a change; Soetens et al., 1985).
The switch value is therefore a cautious estimate, not a lower bound. Medians
of unequal trial numbers (at most 16 valid rare against at most 64 valid
frequent answers per part) are slightly biased in favour of a positive
difference when response times are skewed (Miller, 1988) – here, by the own
planning simulation, by a few milliseconds. Fast guessing of the frequent key
makes frequent answers faster and rare ones more error-prone; the task does
not count answers under 150 ms and shows the errors of every complete run.
Whoever knows the oddball task from lectures may suspect the rarity; that can
change the frequency effect (rather strengthen it: known probabilities can
favour the preparation of the probable response, cf. Gehring et al., 1992) – a
point for discussion (explicit and implicit expectation). Before the reveal
the session page shows the task's real name and its description (its design
section names the balanced factor only in neutral words, "Shape roles in
part 1"): create the session before class or with the projector muted and do
not project the session page before the reveal. The
temporal oddball effect (rare stimuli seem to last longer; Tse et al., 2004)
is not part of the task. "Simulate class" answers with keys or touch, never
with a pointer. No settings.

**Arrows and Patterns (in testing).** Response priming with arrows: visible
and masked primes ("Response Priming mit Pfeilen: sichtbare und maskierte
Primes"), Classperiment's own teaching adaptation of masked arrow priming
after the time course reported by Atas and Cleeremans (2015), with its own
material and an identification part after Vorberg et al. (2003), under the
student name "Arrows and Patterns" (German "Pfeile und Muster"), in the
library category "Interference, Conflict, and Cognitive Control". Plan 6–7 minutes plus the discussion
(up to about 13 when every answer window runs out). In each trial a small
double arrow flashes in the middle, then either nothing or a pattern of lines
(the mask), and above or below the middle a large double arrow appears –
without a mask after an empty field, with the mask either together with it
("mask with target") or right after it ("mask before target"). Students
answer the direction of the large arrow as quickly as possible (F or the left
field, J or the right field). Priming, the mask and the two intervals stay
unnamed until the result; the intro does announce the small arrow and the
pattern, and the identification part at the end says that the small arrow
was there in every trial. The class sees the priming effect (opposite minus
same direction) in the three conditions, the headline with the mask together
with the large arrow, and how often the small arrows were identified. The
dashboard's small-group line stands below 10 evaluable people.

Prompts with answer sketches. (1) Why can a small arrow that one hardly sees
change the answer to the large arrow? What does that say about the order of
seeing and acting? Sketch: only the difference between the same and the
opposite direction is measured; without neutral primes it stays open whether
the arrow pointing the same way speeds up or the one pointing the other way
slows down. The prime activates the matching response before the mask makes
it useless for identification; seeing (reporting) and acting (preparing the
response) follow different time courses (Klotz & Neumann, 1999; Vorberg et
al., 2003), and by the rapid-chase theory the signals of prime and target run
through the visuomotor system one after the other (Schmidt, Niehaus & Nagel,
2006). Compare Classperiment's flanker task, which also shows arrows: there
arrows beside the target interfere at the same time, here an arrow shortly
before; the original of Eriksen and Eriksen (1974) used letters. (2) When the
large arrow came only after the pattern, the effect (perhaps) reversed. Is
that an inhibition of the prepared response – or does the pattern itself act
like an arrow pointing the other way? How could you test this? Sketch:
inhibition (Eimer & Schlaghecken, 1998, 2003) against an effect of the mask
(Lleras & Enns, 2004; Verleger et al., 2004). This task already uses a mask
without superimposed arrows, but its strokes also have oblique orientations
like the arrows. It could be tested with a mask of only horizontal and
vertical strokes and in comparison with an arrow mask: if the reversal stays
without any arrow feature, that speaks for inhibition. Eimer and Schlaghecken
defend the inhibition account against this criticism (Schlaghecken & Eimer,
2006). To set it apart: this is not negative priming in the sense of Tipper
(1985), where a previously ignored stimulus is later answered more slowly.
(3) What would you have to show to say that the small arrow was processed
'unconsciously'? Is it enough that the class hardly identified it on average?
Sketch: no – the direct measure needs many trials per person, the same
stimulus conditions as the indirect one and a sensitive analysis; an
identification near 50 % from few trials is compatible with partial
visibility, and "not clearly above chance" does not mean "invisible" (Schmidt
& Vorberg, 2006; on the statistics Meyen et al., 2022).

Notes. The milliseconds of the labels hold at 60 Hz; at 75 Hz the small arrow
lasts three frames (40 ms), at 144 Hz five (34.7 ms); the methods block shows
the measured values. The identification part comes after the main part so
that attending to the small arrow does not change the main part. Run the task
with a bright screen and in the foreground, power-saving mode off (otherwise
the display check may refuse). Students should look at the middle; the large
arrow appears at random above or below. The headline can lie around 0 in a
class; from 10 people the sentences under the figure say whether the
direction is open at this group size. The browser's frame timestamps describe
the frame planning, not the light on the screen; displays differ in
persistence and brightness, so the mask can work differently on phones and
laptops. The device pilot before publication (iPhone, Android phone, laptop)
checks that the small arrows without a mask are identified at least 90 % of
the time and those with a mask at most 75 % per condition; in a class, the
notes under the figure report the same check (with a mask 75 % or more on
average: the mask hid them only partly; without a mask under 75 %: the
displays may not have shown the brief arrows reliably). No settings.

**First or at the Same Time? (in testing).** Prior entry: temporal order vs
simultaneity judgments ("Prior Entry: Reihenfolge- vs. Gleichzeitigkeitsurteile"),
Classperiment's own teaching adaptation of the prior-entry paradigm
(Titchener, 1908; visual, with a peripheral cue and an answer about the shape
instead of the location as in Shore, Spence & Klein, 2001; both judgment
types compared, e.g. Schneider & Bavelier, 2003), under the student name
"First or at the Same Time?" (German "Zuerst oder gleichzeitig?"), in the
library category "Attention, Selection, and Vigilance". Plan 5–6 minutes plus
the discussion (up to about 9 when every answer window runs out). In each
trial one of two boxes is briefly marked (its outline turns thick), and
100 ms after the marking a circle and a square appear in the two boxes, 0 to
133 ms apart. In one part students say which shape came first, in the other
whether both came at the same time; the server balances which part comes
first. The marking is announced as random and is (the shape in the marked box
comes first as often as the other one); what it does stays unsaid until the
result. The class sees the share "marked shape first" and the share "same
time" per onset difference, the class mean shift towards the marked shape in
the order judgment with its interval, and both shifts per person. The
dashboard's small-group line stands below 10 evaluable people.

Reading the figure. On the x-axis (the onset difference) "+" means that the
marked shape came first. A shift of +x ms means: the marked shape had to come
about x ms later for both shapes to be chosen first equally often; the order
curve crosses the 50 % line at about −x ms, in the band "marked shape later"
(exactly there for a symmetric curve). The 50 % line holds for the order
curve only. With equal steps, the headline is exactly the Spearman–Kärber
value of the averaged order curve (the method is linear in the shares).

Prompts with answer sketches. (1) If the marked shape was named first more
often in your class: why could that be, although the marking did not predict
which shape came first – and how could you test whether it lies in seeing or
in a tendency to name the marked shape when unsure? Sketch: a response
tendency works only where one is unsure. It can be tested by asking in one
part which shape came second (a tendency towards the marked shape then
reverses its sign, a true shift does not; Shore, Spence & Klein, 2001), or
with the simultaneity judgment, whose answers do not point at the marked
shape. "In seeing" need not mean attention either: the marking can briefly
prime its location at a sensory level (Schneider & Bavelier, 2003). If the
class showed no shift, with a small class and a small effect that is no
contradiction of the literature (methods block: n, interval). (2) Did the two
estimates differ in your class? Why could they differ although the same
displays were shown – and why does a single class often not show a small
difference? Sketch: both judgments are decisions with their own criteria;
"same time" has a window, "first" a boundary. Even without an attention
manipulation their points of equal choice often differ (van Eijk et al.,
2008; García-Pérez & Alcalá-Quintana, 2012). At the point where both shapes
are chosen first equally often, observers need not see them as simultaneous;
they may only be unsure about the order. Part of the order effect can be a
decision tendency or sensory priming by the marking (Schneider & Bavelier,
2003). Wide simultaneity windows pull the simultaneity value towards 0
(methods row "'Same time' at 100 and 133 ms"). In the own planning
simulation, a difference of 10 ms shows only in about half of the classes
with 15 evaluable people, in nine of ten with 40. (3) Does attention speed up
the attended shape, or does it slow down the other one? What would you need
to tell the two apart? Sketch: two symmetric stimuli give only the
difference; even a neutral condition gives 0. You need a reference stimulus
the marking does not change, or a process model (Tünnermann, Petersen &
Scharlau, 2015: both contribute). Physiologically the finding is mixed: early
latency shifts in a cross-modal task (Vibell et al., 2007), and with a
lateral cue tone stronger rather than earlier responses in the visual cortex
(McDonald et al., 2005).

Notes. Students of psychology who know prior entry can deliberately counter
it; name the topic only after the reveal. The marking appears 100 ms before
the first shape; at longer intervals (from about 300 ms) inhibition of return
would be expected (Klein, 2000), so the interval is fixed. In the
simultaneity part the practice shows its two 0-ms trials without a marking:
the feedback "Both came at the same time." after a marked 0-ms trial would
teach to call that impression simultaneous, which would shrink the
simultaneity value; without a marking the feedback only practises the keys.
Because the answer is about the shape and the shapes stand at random left or
right, a preference for a shape (a key) or a side cancels out in the values;
a tendency to name the marked shape when unsure does not (there is no
"which came second" part, for time). On phones the shapes are physically
smaller and closer together, and frame rates differ between devices; the
methods block shows the measured step, the measured largest onset difference
and the measured time from the marking to the first shape. Before the reveal
the session page shows the task's real name and its description: create the
session before class or with the projector muted and do not project the
session page before the reveal. No settings.

**Counting Bounces** (`counting_bounces`, in testing; inattentional blindness:
the unexpected cross, after the display of Most et al., 2001). Students count
silently how often the white or the black shapes touch the edge of a grey field;
half of the class counts each colour (assigned by the server). In round 3 a
black cross moves horizontally through the middle for five seconds without
warning; afterwards they say whether they noticed anything new and choose its
shape among four; round 4 shows the cross again without counting, and at the end
they say whether they already knew such tasks. The class sees the difference in
the share "cross noticed" between the groups (counted black minus counted white,
in points) with both shares. Talking points (the specification's): how many
missed the cross, and whether the two groups differed: what we notice depends on
our attentional set (Most et al., 2001; Most et al., 2005); a class can deviate
because students view freely, the field is small, the counting binds attention
less or more, some knew such tasks, or the groups are small. Whether those who
missed the cross did not perceive it at all or forgot it at once: Wolfe (1999)
spoke of inattentional amnesia, Ward and Scholl (2015) argue for a limit of
perception; Nartker, Firestone, Egeth and Phillips (2025) report that people who
say they saw nothing still pick features of the object above chance in a forced
choice, so the row "'No': cross chosen" of the answer patterns can be held
against one in four; a shape choice without the yes/no question, or a question
in the middle of the round, would test it differently. And where inattentional
blindness can matter in everyday life or at work, such as walking while talking
on a phone (Hyman et al., 2010) or findings on medical images (Drew, Võ & Wolfe,
2013), and whether knowing the phenomenon protects: people who knew a gorilla
video noticed the gorilla in a new one, but not other unexpected changes
(Simons, 2010). Run the task before attention comes up in the course, without a
gorilla video beforehand, and reveal in the same session. No settings.

**What Changes? (in testing).** Change blindness: the flicker paradigm with
and without a blank ("Veränderungsblindheit: Flicker-Paradigma mit und ohne
Leerbild"), Classperiment's own teaching adaptation of the flicker paradigm
(Rensink, O'Regan & Clark, 1997), under the student name "What Changes?"
(German "Was verändert sich?"), in the library category "Attention,
Selection, and Vigilance". Plan 3–5 minutes plus the discussion (up to about 8
when many pictures run to the time limit). Twelve everyday scenes of our own
drawing alternate with a version in which one object is missing: six with a
brief grey field between the versions (300 ms picture, 100 ms grey), six
directly (400 ms per version, the same rate of change). Students press
"Found it" and choose the box of the change in a 4 × 3 grid; one try, at most
30 s per picture, then the change is shown. The server balances which half of
the scenes runs with the grey field. That only half of the pictures flicker,
and that this is compared, stays unsaid until the result. The class sees the
median search time per person without and with the blank on a fixed axis
from 0 to 30 s, the class mean difference in seconds with its interval, and
central objects against marginal details (descriptive). The dashboard's
small-group line stands below 10 evaluable people.

Prompts with answer sketches. (1) Without the blank, the change was usually
visible at once; with the blank, often only after many alternations –
although it was the same change. What does the brief grey field do to the
signal that otherwise alerts us to a change? Sketch: without the blank, the
change creates a local motion and brightness signal that draws attention
automatically. The blank creates such signals all over the picture and masks
the local one. A few high-contrast patches elsewhere that do not cover the
change also make the search harder (O'Regan et al., 1999). Without this
signal, attention has to compare object by object. (2) Compare the search
times for central objects and marginal details. If central ones were found
faster: is that due to their meaning for the scene, to how conspicuous they
are, or to the twelve particular drawings – and how could one tell these
apart? Sketch: in these scenes, position and size are matched: within each
scene set, central objects and marginal details form mirror pairs (same row,
mirrored column), and the mean areas of the two kinds differ by at most 15 %.
What remains open is conspicuity (colour, contrast, shape), the particulars
of the twelve drawings, which are the same in every class, and the unnormed
labels. One could separate these with many scenes, with ratings by
independent describers (Rensink et al., 1997), with matched salience, or with
inverted scenes whose meaning is harder to access (Kelley et al., 2003).
Semantically inconsistent objects, too, were found faster in one study
(Hollingworth & Henderson, 2000). (3) What can we conclude from change
blindness about how we represent a scene – and what can we not? Sketch:
across an interruption, apparently little is kept in a form that allows a
comparison; the impression of completeness may arise because the world can
be looked at again at any time (O'Regan, 1992; Rensink, 2000). But change
blindness alone does not prove that little is stored: the information may be
there but fade, be overwritten or not be compared (Simons & Rensink, 2005;
Hollingworth & Henderson, 2002). Everyday examples: film cuts (Levin &
Simons, 1997), a change of conversation partner (Simons & Levin, 1998), a
glance in the rear-view mirror, blinks. People also overestimate their
ability to notice changes (Levin et al., 2000).

Notes. Flicker: about 2.5, at most 2.8 blanks per second, also if the frame
rate changes; below the WCAG limit of three flashes per second. The content
note offers to skip, "End task" stops the flicker at once, and please
announce the demonstration in the panel "Show the scenes" (it never starts by
itself and stops after 60 s). Material marker: anyone who tried the task on
/try, or works on a shared device after someone else, counts as a repeat; do
not release the task for trying out beforehand. In the room: ask everyone to
work quietly and alone: the feedback shows the solution after every picture,
and everyone sees the same twelve scenes. Please do not give anything away
until everyone has finished; students who do the task a second time know the
solutions. The scenes are drawings of our own; with photographs the search
might take longer (an expectation, not a finding). Before the reveal the
session page shows the task's real name and its description: create the
session before class or with the projector muted and do not project the
session page before the reveal. No settings.

**Even or Odd? (in testing).** SNARC effect: numbers and space in parity
judgments ("SNARC-Effekt: Zahlen und Raum im Paritätsurteil"),
Classperiment's own teaching adaptation of the parity task of Dehaene,
Bossini and Giraux (1993) with the slope analysis of Fias et al. (1996; a
regression per person after Lorch & Myers, 1990), under the student name
"Even or Odd?" (German "Gerade oder ungerade?"), in the library category
"Perception, Spatial Cognition, and Psychophysics". Plan 4–6 minutes plus
the discussion (up to about 9 when every answer window runs out, 10 with
the instructions). Students judge 160 single digits (1–9 without 5) as
even or odd with F (left) and J (right), on a phone held upright with two
thumbs on two fields; after 80 trials the side assignment switches, and
each part starts with 8 practice trials. Which assignment comes first is
balanced by the server. The size of the digits is never mentioned before
the reveal. Ask laptop users to use the keys: runs answered mostly with
the mouse or a pen do not count.

What a class can show (own planning simulation, not literature values): a
negative class mean is likely even in small classes; an interval entirely
below 0 only from about 30 people mostly (with a true slope of −5 ms per
step; with a weaker true effect or more varying true slopes clearly less
often). The dot strip shows that many individuals show the reverse
direction by chance (in the model about 30–33 %) even when the effect
exists, a teaching example of "robust in the group, unreliable in the
individual" (in general: Hedge, Powell & Sumner, 2018). A class cannot
show whether the association depends on the hand or on the side, the
influence of reading direction, handedness or finger counting, the right
explanation (number line, polarity, working memory), stable differences
between people, and in most cases the parity effect (MARC; even balanced
over the starting assignments, its interval lies entirely below 0 in only
about 7–13 % of classes in the own planning simulation). There is no
benchmark: no published reference value is known for exactly this design.

Prompts with answer sketches. (1) The size of the number did not matter
for the even/odd decision. Why can it still influence which side is faster
(in your class or in the literature) – and what speaks for a "mental
number line", what for other explanations? Sketch: numbers activate their
magnitude automatically, even when neither magnitude nor parity matters
for the task, for example when only a sound of the number word is checked
(Fias et al., 1996). If your own class showed no clear pattern, that is
expected at this class size (own planning simulation) and no
counter-evidence. The number line (Dehaene et al., 1993) against polarity
correspondence (Proctor & Cho, 2006), verbal-spatial coding (Gevers et al.,
2010) and the order in working memory (van Dijck & Fias, 2011); the parity
effect (MARC) is an example of an association explained by language
(markedness; Nuerk et al., 2004), in one class usually not resolvable
(methods block: only balanced over the starting assignments). (2) Would the
effect look the same in people who read from right to left? And does it
depend on the hand or on the side – how could one test that? Sketch:
weaker or reversed in right-to-left readers (Dehaene et al., 1993; Shaki,
Fischer & Petrusic, 2009; Zebian, 2005); finger-counting habits play a part
(Fischer, 2008). Hand or side: answer with crossed hands (Dehaene et al.,
1993; not replicated by Wood, Nuerk & Willmes, 2006). Please do not ask the
class about reading direction or handedness: small groups make individuals
recognisable, and the findings of the literature are enough. (3) The
personal slopes vary a lot: many show the reverse direction even when the
mean of a group is negative. What does this mean for statements about
individuals – such as "a strong SNARC effect means better arithmetic"?
Sketch: the individual slope is very unreliable (own planning simulation:
split-half depending on the assumption about 0.3–0.5); robust group
effects do not allow individual diagnoses (Hedge, Powell & Sumner, 2018); a
systematic relation with mathematics performance has not been shown
(Cipora & Nuerk, 2013).

Notes. Students who did a task with a fixed parity judgment earlier in the
session (task switching; the parity distractors of Remembering a word list
and A Room and Its Objects) practised one side assignment there; the
balanced starting assignment evens this out over the class. Anyone who can
use only one hand should skip the task: with one finger for both sides the
side answer becomes a pointing movement. The parity effect (MARC) also
contains the practice between the two parts within each person (± twice
the practice effect, in opposite directions for the two starting
assignments); the methods block therefore shows only the mean balanced
over the starting assignments, and even that is usually not resolvable in
one class. "Simulate class" simulates every person with the keyboard model
(a reconciler does not see the device class), so the device view of a
rehearsal shows no touch effect. The evaluation uses medians; every
response time is in the CSV for those who want to compare trimmed means.

**Collect the Targets (in testing).** Visual foraging with feature and
conjunction targets ("Visuelles Foraging"),
Classperiment's teaching adaptation of the iPad foraging task of
Kristjánsson, Jóhannesson and Thornton (2014, *Common attentional
constraints in visual foraging*, PLOS ONE 9(6): e100752), under the student
name "Collect the Targets" (German "Ziele einsammeln"), in the library
category "Attention, Selection, and Vigilance". Plan about 3 minutes with
the default of 4 fields per part (about 6 with 10) plus the discussion.
Students need a mouse, a touchpad, a pen or a touchscreen (the start screen
says so and offers "Skip task"). On a black field of 288 × 480 CSS px (48 px
cells, never scaled) stand 60 shapes, one per cell and each moved by up to
7 px from its cell's centre: 15 of each of two kinds of targets and 15 of
each of two kinds of other shapes, in a fully random arrangement drawn per
student from one seed. Every target is to be tapped or clicked as quickly as
possible; a target disappears when pressed, and the field ends by itself
with the last one. A press belongs to the nearest shape whose centre is at
most 22 px away; a press beside the shapes is counted and changes nothing;
a press on a shape that is not a target ends the field at once, as in the
original, and a new field replaces it, at most twice per part. A field ends
after 60 s at the latest (a practice field after 30 s) and is then neither
evaluated nor replaced; a hidden page or a changed window, zoom or
orientation ends it as technically interrupted. The task has two parts.
In the feature part all shapes are disks and the targets differ from the
others by colour alone (blue and yellow among light blue and orange, or the
reverse). In the conjunction part there are only blue and yellow shapes,
and a target is defined by colour and shape together (blue squares and
yellow disks among blue disks and yellow squares, or the reverse). Each part
starts with a screen that shows its targets and the shapes to leave, then a
practice field with 20 shapes (offered once more after a wrong press), then
its scored fields; the screen before each field has its own button. Which
part comes first and which shapes are the targets is balanced by the server.
The whole field and the status line below it must be visible: 288 × 506 CSS
px below the page header, or 440 × 480 with the status line beside the field
in a wide but short window; a window too small for both shows "The whole
field must be visible. Enlarge the window or turn your device." with "Skip
task". The measure is the order of the presses: a run is a series of presses
on the same kind of target, so a complete field has 2 to 30 runs and a
random order gives 16 on average. A person's value is the mean number of
runs over the complete fields of a part, and a person is in the class result
with at least 2 complete fields in each part. After the reveal the dashboard
and the projector show the mean runs per field in both parts with every
person's pair, a line at 16, and the headline difference feature minus
conjunction with its 95 % t-interval; cards give the time and the way per
field (the sum of the distances from target to target) and the fields ended
by a wrong press; a table counts the fields by how they ended, and the
methods block gives the share of complete fields with 10 runs or fewer per
part (fewer than a random order would give, by more than 1.96 standard
deviations). Students see their own runs, times and ways and a picture of
every complete field with the way from target to target. Expected: many
short runs in the feature part and mostly two long runs in the conjunction
part, with a longer way and more time; in the original, 4 of 16 persons
switched as often in the conjunction part as in the feature part, so expect
a few such persons. Differences from the original, all decisions for the
lecture hall: 60 shapes instead of 80, 4 scored fields per part instead of
20, the cap of two replacement fields, phones and mice instead of one iPad,
and a colour-blind-safe palette (blue #2563EB, yellow #FDE047, light blue
#67E8F9, orange #C2410C on black) instead of red, green, blue and yellow.
One setting: "Fields per Part" (4 to 10). Before the reveal the
session page shows the task's real name and its description: create the
session before class or with the projector muted and do not project the
session page before the reveal.

---

## Experimental design: random assignment to versions

Some tasks compare independent groups: every student works on one version
of the task, and the class result is the comparison of the versions
(between-subjects design). The task fixes the versions, their names and the
ratio; there is nothing to set. The dashboard's **Experimental design** area
says either "Everyone works on the same conditions" or "Random assignment to
one version" with the versions as cards.

How the assignment works:

- The server assigns the version when the student's device starts the task,
  before any experimental content, in random blocks that hold each version
  once: after 20 starts each version has 10 students, after 21 it is 10 and
  11. The device keeps its version for the run (reload, reconnect); it never
  gets a second one and never counts twice. A device that cannot reach the
  server waits ("Preparing your version of the task") and tries again.
- Nobody is reassigned after a drop-out; the comparison uses the valid answers
  that arrived, and unequal numbers stay visible. A reset starts a new run
  with a new, independent assignment.
- Students learn neither their version's name nor the other version until
  you reveal the results. The instructions page says only "This task can come
  in different versions". The projector shows the overall progress until the
  reveal. The dashboard shows the versions from the start, so use projector
  mode for the room.
- Material versions and orders that the server balances (the two material
  versions of Word or Nonword?, the key mapping of Classifying words, the
  forms of Remembering Words and of Learning and rating words, the pairings
  of Quick Colour Naming, the direction order of digit span with Block Order
  0, the side of the immediate amount in delay discounting, the start order
  and the side of pleasant of Sorting words, the material form of Judging
  statements, the studied themes, their order and the side of Seen of
  Recognising Words) are not
  experimental groups: the design area lists them as "balanced across the
  class", and the results pool them as before. Once devices are assigned,
  the area also counts how often each level was handed out and how many
  blocks are complete ("Size sequences: large–small–small–large: 5 ·
  small–large–large–small: 4 (current block incomplete: 1 of 2 handed out)";
  a factor with many levels, such as the 24 shifts, as complete blocks). An
  incomplete block is reported as it is; nothing is reweighted.
- A balanced factor can be nested in another one (Sorting words: the side of
  pleasant within each start order). It then keeps its own random blocks of
  two within every level of the other factor, the design area says so, and
  it counts its levels per level of the other factor ("Side of pleasant
  with A first: left: 3 · right: 3"). Recognising Words nests the list
  order in the pair of studied themes (blocks of two within each of the six
  pairs), so twelve students hold every ordered pair once.
- A session with random assignment cannot be published to Rankings and
  Preferences, which list one value per class; its CSV carries the versions.

The teaching note under the group comparison reads: in a between-subjects
design every person works on one version only; random assignment is meant to
avoid systematic differences between the groups on average; even with random
assignment small groups can differ by chance; the difference shown describes
this class.

Choosing and estimating has no condition: everyone answers the same four
questions. The server balances the four cyclic question orders (random blocks
of four) and, independently for each question, which option comes first
(random blocks of two); the design area lists the five factors with their
counts ("Side P1 (holiday): A first: 6 · B first: 6"). The groups of its class
result are formed per question by the students' own choice, never assigned: a
person can be an A-chooser on one question and a B-chooser on the next, and
the difference between the groups describes the class rather than a
randomised effect.

Two choices (the Allais paradox) has no condition: the server balances the
order of its two decisions in random blocks of two and, nested within each
order, the offer on the first card of each pair in its own blocks of two
(like the side of pleasant within the start order of Sorting words). The
design area lists the three factors as balanced across the class with their
counts; the results pool them, and the CSV carries them as
`assigned_order`, `assigned_pair1Side` and `assigned_pair2Side`.


Repeated pair choices has no assignment: each device draws the left-right
positions (every pair twice on each side) and the order of its four
sections from its own seed, so the design area lists nothing for it.

Looking at shapes balances one material factor, the rotation (which fixed
group of four shapes is shown 0, 2 or 8 times), in random blocks of three:
after 9 starts each rotation has three devices, after 10 the counts differ
by one. It is no experimental group: the design area lists it as balanced
across the class, every person sees all three frequencies, and the results
pool the rotations (the methods block shows the valid persons and the mean
difference per rotation).


Remembering and judging (ease of retrieval) compares two versions, three or
eight situations to recall, on two outcomes, each with its own number of
answers: the momentary self-rating and the ease of recall. The comparison is
by the server's assignment among the answers given (a student with three of
eight fields stays in the eight version; skipped answers are missing, never
low). The task has no balanced factor; its table "Recall per version" counts
by the assignment too.


Predicting the weather from cues balances two factors, neither of them a
group: `cueMapping`, which of the four symbols stands for which internal cue
(all 24 orders, random blocks of 24; the design area counts complete blocks),
and `sunSide`, the side of the answer Sun (random blocks of two). The place on
the screen belongs to the symbol, so across the class every construction
weight stands in every place equally often. The results pool all levels.

Names and Impressions balances the specification's 90 assignments of the
six names to the word groups as two nested factors: the valence order of
the three name pairs (`valenceOrder`, six levels in random blocks of six:
which pair goes with pleasant, unpleasant and neutral words; the pair with
Ranu comes first, then the pair with the first remaining name) and, within
each valence order, the partition of the names into three pairs
(`namePairs`, 15 levels in random blocks within each order). The two are
one-to-one with the 90 ways to choose two pleasantly, two unpleasantly and
two neutrally paired names, so every 90 complete starts hold each
assignment once and none repeats before; the design area counts the
valence orders and the complete blocks of the partitions, and the CSV has
both factors and the readable key. Nothing is reweighted when a block is
incomplete; unequal name-by-group frequencies stay as they are.
A Room and Its Objects balances the material form (picture A or B) and the
side of "Seen" in two independent factors with random blocks of two each;
across both forms every object is once present and once missing. They are
counterbalance factors, not experimental groups: the results pool both
forms (the form view on the dashboard is a breakdown, not a comparison).
An object and its price assigns one condition, `role`: the selling role
(`sell`) or the buying role (`buy`), at the first start in random blocks of
two, so the roles differ by at most one; there is no balanced factor (the
order of the two options of the role question is fixed, selling first). The
role stays the same for the device's run (a reload keeps it), and on /try
it is drawn on the device. The dashboard's table "Answer types per role"
counts every answer by the server's record of the role, never by a value
in the summary.


Cross Out the Circles has no design: everyone works on the same procedure
(one practice field, two main fields with visible marks); the two fields are
drawn per student on the device from one seed and differ from each other,
which is a repetition with new fields, not a counterbalanced factor.
The field format and the stimulus set are settings of the whole session,
not assigned versions. Ordered versus unordered fields and visible versus
invisible marks would be separate later variants.


Words in Colour balances one factor, `blockOrder`: the order of the four
word sets (E1–N1–N2–E2, N1–E1–E2–N2, E2–N2–N1–E1, N2–E2–E1–N1), in hidden
random blocks of four, fixed for the participation. Each order holds 48
negative and 48 neutral trials, each category at a mean position of 2.5,
and across the four orders every set stands at every position once. It is a
counterbalance, not a group: the results pool all orders; the design area
names the levels neutrally ("Order 1" … "Order 4") and the dashboard's
figure "Difference by assigned block order" (in a disclosure) shows the
difference per order with its n. /try draws the order on the device.


Two Highlighted Words assigns nothing: everyone works through the same
within-person design (a negative-emotional or a neutral second word × Lag 3
or Lag 8). Which six words of each kind start at Lag 3, the trial orders,
the options and their places come from a seed drawn on the device (stored
with the generator version `eab-gen-1`), and the device's language decides
the word list; the language is never an assigned factor, and the design area
shows no factors.


Assigning words quickly balances two nested factors, neither of them a
group: `predictorSplit`, which two of the four letter strings announce mostly
pleasant words (six splits, random blocks of six), and within each split
`keyMapping`, the side of "Pleasant" (F / left or J / right, random blocks of
two), so every 12 complete starts hold each of the twelve combinations once.
Averaging the four letter strings removes the difference between pleasant
and unpleasant words from the main value. The results pool all levels and
both material languages.


Shapes announce events balances one factor, not a group: `csPlusShape`, the
shape that announces the star more often (circle or triangle, random blocks
of two). Everyone has a CS+ and a CS− and the same prepared rules (12 of 16
stars for CS+, 4 of 16 for CS− in trials 1–32, none in trials 33–48); the
results pool both levels, and the methods block counts the persons per level.


Points for Actions balances two factors, neither of them a group:
`scheduleOrder`, the order of the rules over the four rounds (FR–FI–FI–FR or
FI–FR–FR–FI), and `circleSchedule`, the rule of the circle (the square has
the other), each in its own random blocks of two and independent of each
other, so the four allocation forms come out balanced; everyone meets both
rules twice for 150 s. The results pool all levels; the side panel counts the
persons of the comparison per allocation form.


Moving words balances one factor on the server: the rule order (`ruleOrder`:
rule A — positive words closer, negative words away — or rule B first,
random blocks of two). The fields and keys mean the same for everyone and in
both sections (the upper field moves a word away, the lower one brings it
closer); only the word rule changes.
Everyone works on all four cells (valence × movement), so the difference is
within each person. It is a block contrast (positive closer and negative
away come from the rule-A section, the reverse from the rule-B section), so
the start order can enter it: the control view and the methods block show
the difference per order, and an equal-weighted mean of the two orders as
a control value. On /try the rule order is drawn on the device. A reload in the same tab keeps the word orders (a seed per tab). In
a session, a run restarted after its first practice trial counts as a
repeat; on /try there are no repeats.


Remembering a word list balances one factor, `offset` (0–11): the joint
cyclic offset of the three word pools, handed out by the server in
shuffled blocks of twelve (a small class keeps an incomplete block; the
design area counts the complete blocks). Triplet b of the list holds word
(b + offset) mod 12 of each pool, so over twelve students every word
reaches every triplet once; the order of the three groups inside each
triplet is drawn per run from a seed kept in the tab. Everyone sees all
three groups: there is no condition and no group comparison, and the
material language is never an assigned factor.


Two Words and a Dot has no assigned versions: everyone works through the
same design (emotional word left or right × dot at the emotional or the
neutral word, every pair in all four combinations per block) in an own
seeded order; the language of the device chooses the word pool, which is
never an assigned factor. A change of device during a participation cannot
occur (the device class is fixed per participation and a reload starts a new
run, flagged as a repeat after the first main trial), so no blocks from two
devices are ever combined.

Is the Face There? balances two factors, neither of them a group:
`blockOrder`, the order of the searched faces over the four blocks
(F–A–A–F or A–F–F–A, random blocks of two), and `presentKey`, the key of
"Present" (F/left or J/right), balanced within each block order (random
blocks of two inside each level). The results pool all levels; the
methods block counts the runs per level.

Four Decks balances one factor, not a group: `deckOrder`, which of the four
deck types A–D stands at which of the positions 1 to 4 (all 24 orders, random
blocks of 24; the design area counts complete blocks). The results pool all
orders; the loss schedules are drawn on the device from one seed per
participation.


Similar shapes, similar expectations balances one factor, not a group:
`csPlusSize`, which trained circle the star follows (the small 40-px or the
large 130-px circle, random blocks of two); the same diameter keeps its
meaning for the whole run. The analysis recodes the diameters into distances
from each person's own circle with the star, so both levels are pooled in one
curve; a sentence names both physical directions with their n, and a further
figure on the dashboard shows the curves by physical size per level.


Remembering word pairs balances one factor, `pairRotation` (0–3; the design
area calls it "Version of the word pairs", levels "Version 1" to "Version
4"): which set of five units (01–05, 06–10, 11–15, 16–20) takes which of the
four roles (cue in both lists, asked about the first list; cue only in the
first list; cue in both lists, asked about the second list; cue only in the
second list), handed out by the server in shuffled blocks of four, so over
four students every word pair takes every role once (a small class keeps an
incomplete block). The orders inside the lists and the test blocks are drawn
per run from a seed (`seed`). Everyone answers all four conditions: there is
no condition factor and no group comparison; the material language is not
assigned (the device decides).


Categories and examples balances one factor, not a group: `listVersion`
(A1, A2, B1, B2), which half of the six categories (A = 1, 3, 5; B = 2, 4,
6) and which set of their words (1 = a, b; 2 = c, d) is practised in the
interim quiz, handed out in shuffled blocks of four (a small class keeps an
incomplete block; the design area counts the complete blocks and names the
versions neutrally, "Version A1" … "Version B2"). Over a complete block every
word takes every role once; with uneven counts the difficulty of the word
sets can shift the mean, so the methods block lists the versions among the
comparable persons and warns when the largest and the smallest count differ
by more than max(2, 25 % of the mean). Everyone sees all four conditions;
the material language follows the device and is never assigned.


Four cards, one rule assigns nothing: everyone solves the letter rule first
and then the drinks rule, in the same wording. Only the positions of the four
cards are a random permutation per problem, drawn on the device from one seed
per participation (`seed`, `letterOrder`, `drinkOrder`); the scoring reads the
cards' logical roles, never their places.

Shape and Arrow has no assigned versions: everyone works through the same
design (SOA 50, 350, 650 or 950 ms × shape × arrow) with the same key
mapping (D circle, F square, J arrow left, K arrow right) in an own seeded
order; the interface language is never a factor (German and English runs
are pooled). The mapping is not counterbalanced across persons: the shape
keys' places and the arrow directions overlap, so circle + left and square +
right are compatible and the other two combinations incompatible; both kinds
are balanced per SOA (10 of 20), so the PRP effect is not biased, but RT1 and
the shape errors at 50 ms can scatter or rise a little.

Which Way Does the Arrow Point? balances two factors, neither of them a
group: `standardShape`, which shape repeats in parts 1–3 (the disc at the
four corners or the cross at the four sides; the other one is the new shape
of part 2, so shape and places change together), in random blocks of two,
and `eventOrder`, the order of the small and the large squares in part 3
(k-g-g-k-k-g-g-k or g-k-k-g-g-k-k-g, ABBA), balanced within each level of
`standardShape` (random blocks of two inside each level). The results pool
all levels; the methods block counts the headline's persons per level.


Decisions about money balances one factor, never a group: `sureSide`, whether
the sure amount stands on the first (left) or the second (right) card, the same
on all 14 pages of a person, in random blocks of two. The design area lists it
as "Side of the sure amount" with its counts; the results pool both levels, and
the CSV carries it as `assigned_sureSide`. Everyone makes the same 14 decisions
(within persons); each device draws their order from its own seed.

Choosing a room varies the number of rooms within each person: two decisions
with 2 rooms and two with 5 rooms, always four covered details per room. Two
counterbalance factors are assigned by the server, without a condition, so the
dashboard keeps its headline: `layout` (rooms as rows or as columns) in random
blocks of two, and `order` (2 – 5 – 5 – 2 or 5 – 2 – 2 – 5 rooms, so a linear
practice or fatigue trend cancels in the personal difference) in random blocks
of two within each layout (`assigned_layout`, `assigned_order`; drawn on /try).
Because the design area is visible on the session page before the reveal, it
names the levels neutrally: Arrangement 1 = rooms as rows, Arrangement 2 = rooms
as columns, Order 1 = 2 – 5 – 5 – 2, Order 2 = 5 – 2 – 2 – 5 rooms (the methods
block names them in full). The order of the features and the positions of the
rooms on every board come from each device's seed. The layout comparison of the
search index is between persons, each line resting on about half the class.

Square or Diamond? balances one factor, which is not a group: `rareFirst`, the
shape that is rare in part 1 (`square` or `diamond`; part 2 makes the other
one rare), in random blocks of two. Because the session page shows the design
before the reveal, it names the factor neutrally ("Shape roles in part 1":
which of the two shapes takes which role in part 1; part 2 swaps the roles).
Within each person every shape is rare once and frequent once, and the key
mapping is the same for everyone (F and the left field = square, J and the
right field = diamond), so neither the shape nor the key can produce the
difference. The balanced order spreads a possible carry-over of the
expectation from part 1 into part 2 evenly over both shapes without removing
it (the dashboard's breakdown "Part 1 and part 2"); the methods block counts
the runs per level.

Arrows and Patterns balances no factor between people: everyone sees the same
design, with all three conditions, both compatibilities, both directions of
the large arrow and both places (above and below) mixed and balanced within
every person, and the same key mapping (F and the left field = left, J and
the right field = right). The effects are differences within each person, so
neither a key preference nor the input method can produce them.

First or at the Same Time? balances one factor, which is not a group:
`blockOrder`, which part comes first (`tojFirst`: the order judgment,
`sjFirst`: the simultaneity judgment), in random blocks of two ("Order of the
parts" on the session page). Practice and fatigue act on the second part;
balanced, they do not bias the class's comparison of the two judgments, but
they do not vanish either (the methods block shows both values by the order
of the parts and counts the runs per level). Within each person the side of
the marking and the shape in the marked box are balanced at every onset
difference, so side and shape preferences cancel out in the values relative
to the marked shape.

Counting Bounces compares two groups: `countedColour`, whether a student counts
the white or the black shapes, assigned by the server in random blocks of two
(`assigned_countedColour`; drawn on /try). The black cross is the same for
everyone, so the groups differ only in whether the cross resembles the counted
shapes (black) or the ignored ones (white). The design area names the versions
"Counted white" and "Counted black" with their counts. Two rules of the
comparison are the task's own: a run whose answer after round 4 (without
counting) is not the cross, and a run whose student already knew such tasks, are
not in the comparison; a line shows the difference over everyone including prior
knowledge. Within a person the order of the four rounds is fixed (the critical
round 3 after two ordinary rounds); the direction of the cross and the order of
the answer symbols come from each device's seed.

What Changes? balances one factor, which is not a group: `sceneSet`, which
half of the twelve scenes appears with the blank (`A`: scenes 1–6, `B`:
scenes 7–12), in random blocks of two ("Scenes with the blank" on the session
page). So each scene appears with the blank for about half of the class and
without it for the other half, and differences between the scenes cancel out
in the main comparison. The comparison of central objects and marginal
details is not balanced this way: it rests on the same six plus six drawings
in every class.

Even or Odd? balances one factor, which is not a group: `firstMapping`,
which side stands for even in part 1 (`evenLeft`: even left, odd right;
`evenRight`: the reverse; part 2 runs the other assignment), in random
blocks of two. Every person answers every digit 10 times with each side,
so the slope and the large-minus-small contrast need no balancing: a
practice speed-up from part 1 to part 2 shifts the even and the odd digits
in opposite directions, which is independent of size. The parity effect
(MARC) does depend on the order (within each person it contains twice the
practice effect); balancing the starting assignment cancels its class mean
but not its spread, so the methods block shows the parity effect only as
the mean of the two start groups with a Welch interval and warns when the
starting assignments of the evaluated people differ by more than 2.

Collect the Targets balances two factors, neither of which is a group:
`firstPart`, which part comes first (`feature` or `conjunction`), and
`targetSet`, which shapes are the targets (`A`: blue and yellow disks in the
feature part, blue squares and yellow disks in the conjunction part; `B`:
light blue and orange disks, blue disks and yellow squares), each in random
blocks of two. Every person works on both parts, so the comparison is
within persons; the balanced order keeps practice and fatigue out of the
class mean of the difference.

## Results combined or by device

Above the class results the dashboard shows two buttons, **Combined** and
**By device**. Combined is selected whenever a dashboard opens. By device
shows the same figures and conditions separately for **Laptop/desktop** and
**Smartphone**, side by side on a wide screen and under each other on a
narrow one, each with its evaluable count and the usual intervals; the
calculation is the same within each device class, and the combined view
remains the figure over everyone (it is not the average of the two groups).
Projector mode takes over the view you selected. Students' own result pages
never get a device comparison, and publications stay combined.

- **Minimum:** at least 5 evaluable participations per device group for the
  main figure (the values behind the headline number), and for a task with
  random assignment at least 5 per combination of device and version. Below
  that the By device button stays visible but disabled, with the reason and
  the counts next to it ("Laptop/desktop: 8 · Smartphone: 4", for random
  assignment the short cells). A shown group of 5 to 9 gets the line "Small
  device groups – differences can vary a lot." A card with fewer than 5
  values in a device group shows an explained empty state. If a group falls
  below the minimum while By device is selected (a reset, a late exclusion),
  the view returns to Combined and says so.
- **Device class:** recorded once at the start of a participation (with the
  join report) from the browser's description of the device: laptop and
  desktop PC together, smartphone, tablet, unknown. A changed window width or
  a switch between mouse and touch never moves it, and touch alone is no
  smartphone criterion (laptops have touch screens, phones can use a
  keyboard). Tablets and devices that cannot be placed safely stay in the
  combined view and are counted under the split ("3 participations with a
  tablet or an unknown device are only included in the combined view").
  Results from before this version carry no class and count as unknown;
  nothing is estimated.
- **Reading it:** the groups chose their device themselves. Differences can
  be related to the device, the input method, the participants or the
  conditions; the split describes this class and claims no device effect.
  The sentence stands under the split, and the task's own teaching note
  follows it.
- The diagnostics panel lists the devices of the class, and the CSV carries
  `device_class` per row. A simulated class (Rehearsal) fills both device
  groups, so you can try the switch before the lecture (for a task with versions, click
  twice; three versions: three times).

## Scientific names and teaching notes

Some tasks run under a neutral name, so that students do not learn the point
of the task before they take part:

- Quick Colour Naming is colour-word contingency learning.
- Remembering Words is serial position in free recall.
- Word or Nonword? is semantic priming in a lexical decision.
- A decision about two programmes is risky-choice framing.
- Four estimation questions is anchoring.
- Four short judgement questions is representativeness (conjunction and base
  rates).
- Classifying words is affective (evaluative) priming.
- Learning and rating words is the metamemory illusion of font size
  (judgments of learning).
- Colours in Memory is the continuous colour report with two or six colours.
- Sorting words is the flower-insect Implicit Association Test (IAT).
- Judging statements is the illusory truth effect (repetition and
  credibility).
- Spot the Stripes is Gabor patches (contrast and detectability).
- Judging symbols is the Affect Misattribution Procedure (AMP).
- Recognising Words is DRM (semantic lists and false recognition).
- Letters at a Glance is the Sperling partial report (cue delay).
- Discover a ranking is transitive inference (learning a hidden order).
- Letter Search is location probability learning.
- Choosing and estimating is the false consensus effect (assumed similarity).
- Two choices is the Allais paradox (two lottery choices).
- Repeated pair choices is intransitivity (repeated pair choices after
  Tversky, 1969).
- Looking at shapes is the mere exposure effect (repetition and liking).
- Remembering and judging is ease of retrieval (the availability heuristic).
- Recognising Brief Shapes is visual masking (a backward pattern mask).
- Mark the Middle is line bisection (midpoint and lateral bias).
- Predicting the weather from cues is probabilistic category learning (weather
  prediction).
- Names and Impressions is evaluative conditioning (names and word pairings).
- A Room and Its Objects is schema-guided scene memory (what was in the
  office?).
- An object and its price is the endowment effect with hypothetical
  valuations (an imagined selling or buying role).
- Cross Out the Circles is a cancellation task (visualizing search paths).
- Words in Colour is the emotional Stroop task (naming colours).
- Two Highlighted Words is the emotional attentional blink (a
  negative-emotional or neutral second word target).
- Assigning words quickly is valence contingency learning (predictable word
  categories).
- Shapes announce events is classical conditioning as differential
  expectancy learning (CS+ and CS−, acquisition and the outcome withheld).
- Points for Actions is operant learning with a fixed-ratio and a
  fixed-interval schedule (FR 8 and FI 6 s).
- Moving words is the approach–avoidance task as a word zoom adaptation
  (a key or a tap triggers a zoom; no lever, joystick or arm movement).
- Remembering a word list is emotional word memory and semantic
  relatedness (negative, related neutral and unrelated neutral words).
- Two Words and a Dot is the emotional dot probe (a methods demonstration).
- Is the Face There? is emotional visual search with schematic faces (a
  friendly-looking or an angry-looking face symbol among neutral ones).
- Four Decks is the four-deck learning task (our own point-based teaching
  adaptation after the Iowa Gambling Task).
- Similar shapes, similar expectations is discrimination and generalization
  (judging similar circles).
- Remembering word pairs is proactive and retroactive interference (A–B,
  A–C word pairs; a short mixed-list version).
- Categories and examples is retrieval-induced forgetting (category–example
  pairs, an interim quiz on half of the words of half of the categories, a
  final test with the category and the first letter).
- Four cards, one rule is the Wason selection task (a letter rule and a drinks
  rule).
- Shape and Arrow is the psychological refractory period (PRP): two tasks in quick
  succession.
- Which Way Does the Arrow Point? is habituation and sensitisation
  (distraction by a repeated shape).
- Decisions about money is risky lotteries: risk aversion and the reflection
  effect.
- Choosing a room is multi-attribute decisions with information search
  (Mouselab).
- Square or Diamond? is the oddball task (rare and frequent shapes).
- Arrows and Patterns is response priming with arrows (visible and masked
  primes).
- First or at the Same Time? is prior entry (temporal order vs simultaneity
  judgments).
- Counting Bounces is inattentional blindness: the unexpected cross.
- What Changes? is change blindness: the flicker paradigm with and without a
  blank.
- Even or Odd? is the SNARC effect (parity judgments).
- Collect the Targets is visual foraging with feature and conjunction targets.

In the task library and on the dashboard you see the scientific name, with
the name students see underneath. Since v0.32.0 the catalogue under Try
does the same (before, it showed the neutral name alone), and both searches
also read the scientific name and search keywords per task: the field, the
effect, classic authors and common synonyms in English and German, so
"Gabor" or "psychophysics" find Spot the Stripes. In a session students
still see the neutral name only. The projector shows the neutral name until
you reveal the results and the scientific name after that. Use projector
mode for the room: the dashboard itself shows the scientific name from the
start.

For these tasks the dashboard shows a teaching note and questions for the
discussion under the graph:

- delay discounting
- digit span
- Quick Colour Naming
- Remembering Words
- Word or Nonword?
- A decision about two programmes
- Four estimation questions
- Four short judgement questions
- Classifying words
- Learning and rating words
- Colours in Memory
- Sorting words
- Judging statements
- Spot the Stripes
- Judging symbols
- Recognising Words
- Letters at a Glance
- Discover a ranking
- Choosing and estimating
- Two choices
- Repeated pair choices
- Looking at shapes
- Remembering and judging
- Recognising Brief Shapes
- Mark the Middle
- Predicting the weather from cues
- Names and Impressions
- A Room and Its Objects
- An object and its price
- Cross Out the Circles
- Words in Colour
- Two Highlighted Words
- Assigning words quickly
- Shapes announce events
- Points for Actions
- Moving words
- Remembering a word list
- Two Words and a Dot
- Is the Face There?
- Four Decks
- Similar shapes, similar expectations
- Remembering word pairs
- Categories and examples
- Four cards, one rule
- Shape and Arrow
- Which Way Does the Arrow Point?
- Decisions about money
- Choosing a room
- Square or Diamond?
- Arrows and Patterns
- First or at the Same Time?
- Counting Bounces
- What Changes?
- Even or Odd?
- Collect the Targets

They are for you only and never appear in projector mode.

## Tasks in testing

New tasks start with the status **In testing** (until v0.27 it read
**Experimental**; every task here is an experiment, so that word did not say
"not yet tried"): the task itself is well published, but its Classperiment
version (materials, shortening, scoring) has not been tried in class yet. You
see a half-filled amber circle in the task list, the badge and a note in the
task's view before you create the session, and the badge again on the
dashboard, the projector and the students' result pages ("Task in testing:
please interpret the results with care"). The task runs like any other;
nothing has to be confirmed. A session keeps the status it was created with.
The status is lifted only on the project owner's word, after the task has
been tried; the switch **Tested tasks only** above the task list hides the
tasks in testing.

Choosing and estimating (false consensus, v0.17.1) is in testing: its four
preference questions are our own and untested, a strong majority on a question
can leave a choice group small or empty, and whether the effect shows in a
small class is open. The status is lifted on the project owner's word, as for
every task.

Two choices (the Allais paradox, v0.17.2) is in testing: its texts, the
comprehension question and the class view are a new teaching adaptation that
has not been tried in class, and the classic pattern A and D need not be the
majority of a class. Its separate variant, Repeated pair choices, has its own
status in testing.


Repeated pair choices (the separate intransitivity variant of entry 22)
is in testing like the Allais task "Two choices": its own catalogue
entry, version, duration and results, never pooled with the Allais task.

Looking at shapes (mere exposure, v0.17.3) starts in testing: its own
shapes, frequencies and short timings are a teaching adaptation that neither
Zajonc's article nor his 1965 report validates.


Remembering and judging (ease of retrieval) is in testing as a new short
adaptation (three or eight examples instead of six or twelve, 120 s): check
above all whether the eight version was in fact experienced as harder (the
ease of recall) before reading the self-rating difference.

Recognising Brief Shapes (visual masking, v0.17.5) starts in testing.
The specification's note for instructors: "This task is new in Classperiment
and has not been fully tried yet. Problems may occur in the procedure or in
the evaluation. The expected effect may also not show reliably." The
strength of the self-made mask has still to show in use; a flat pattern is a
possible result of a round, not an error.
Mark the Middle (line bisection, v0.17.6) starts in testing: its
geometry, the half-pixel convention and the evaluation rule are our own and
have not been tried in class; a visible leftward class mean is not
guaranteed in a short round. See its paragraph under "Discussion prompts by
task family".

Predicting the weather from cues (v0.17.7) is in testing: the symbols, the
table and the 112 trials are our own; the specification's note for instructors
("This task is new in Classperiment and has not been fully tried yet …")
appears before the start.

Names and Impressions (evaluative conditioning, v0.17.8) is in testing:
its own made-up names and unnormed words have not been tried in
class yet, and a small or missing change is possible.
A Room and Its Objects (schema-guided scene memory) is in testing with our
own two office pictures (material `scm-de-own-v1`): their recognisability,
the typicality of the objects and the direction of the effect have not been
tried in class yet, and the owner's approval of the picture contact sheet
is pending.
An object and its price (v0.17.10) starts in testing: the hypothetical
browser version changes the classic paradigm, and the expected difference
between the roles is not guaranteed. The mode with real objects is not part
of it.


Cross Out the Circles (cancellation task, v0.18.1) starts in testing:
its own circles, fields and rules have not been tried in class, and a
healthy class usually finds almost all targets (a ceiling), so omissions
show little difference while the selection paths stay illustrative. See its
paragraph under "Discussion prompts by task family".


Words in Colour (emotional Stroop task, v0.18.2) is in testing: its own
unnormed German words and the English pool of the same structure (awaiting a
native check) have not been tried in class, and a visible difference between
the word groups is not guaranteed in a short round; the specification's note
for instructors appears before the start.


Two Highlighted Words (emotional attentional blink, v0.18.3) starts in testing: the unnormed German list of the specification, the drafted
English list, the choice format and the rule of 8 trials with a correct
first word per condition have not been tried in class. Many students may
stay below that rule in a condition, and an emotional advantage, or one that
changes with the lag, is not guaranteed. Reveal only when "finished" equals
"started".


Assigning words quickly (valence contingency learning, v0.18.4) is
in testing: the four letter strings, the six unnormed words (German, and
an English pool awaiting the native check) and the 144-trial short version
are our own and have not been tried in class; a visible extra time in rare
combinations is not guaranteed, and individual values are noisy. The
specification's note for instructors appears before the start.


Shapes announce events (classical conditioning, differential expectancy
learning, v0.18.5) is in testing: the shapes, the drawn star and the 48
trials are our own teaching adaptation after Rescorla (1967), and the
specification's note for instructors ("This task is new to Classperiment and
has not yet been fully tested …") appears before the start. Only the reported
expectation of a visible star is measured, never a bodily response. The 48
trials run as one stream of about four minutes: a hidden page, another window
in front or a change of the window size ends the run, so ask the students to
keep the page in front.


Points for Actions (operant learning, v0.18.6) is in testing: the
symbols, the game points and the four rounds of 75 s are our own teaching
adaptation after Stoddard, Sidman and Brady (1988), and the specification's
note for instructors ("This task is new to Classperiment and has not yet
been fully tested …") appears before the start. Classic fixed-interval curves
are not guaranteed in this short version. Desktop windows lose the focus
easily, and a round ends when another window comes to the front: ask the
students to keep the page in front.


Moving words (approach–avoidance word zoom adaptation, v0.18.7) starts in testing with the specification's note for instructors ("This task is
new in Classperiment and has not been fully tried yet …"): the key and
touch zoom is our own screen variant of the pulling and pushing task, the
word lists are our own and unnormed, and a difference between the rules is
not guaranteed; a short personal difference is fragile. The zoom plays even
with a reduced-motion setting, because it is the answer itself.



**Remembering a word list (in testing).** Emotional word memory and
semantic relatedness ("Emotionales Wortgedächtnis: Emotion und
Zusammenhang"), a short immediate version after Talmi and Moscovitch (2004),
under the student name "Remembering a word list" (German "Eine Wortliste
merken"; the specification's "Wörter merken" is already Remembering Words),
in the library category "Emotion and attention". Plan 3–5 minutes plus
discussion; reveal only when "finished" equals "started", since the reveal
closes the data collection. Students see the specification's instruction and
its note "Some words refer to danger or unpleasant feelings. You can skip
this task or end it at any time." (in the library, on the instructions page
and on the start screen); the group headings appear only after the reveal. A
practice with two words (German Schachtel and Wiese) and 10 s of typed
recall, then one list of 36 words (each 1.2 s in the middle at 32 CSS px
with 0.3 s blank, on one schedule after a 1-s fixation): 12 moderately
threat-related, 12 tool words and 12 unrelated everyday words, one of each
in every triplet; then the digits 8 3 6 1 4 9 2 7 5 6, 3 s each, to judge as
even (F / left) or odd (J / right); then 90 s to type the remembered words,
one per entry (Enter or "Add"; a comma, a semicolon or a line break
separates words; entries can be removed until the end; the field's text
counts at the time-up; "Finish recall" ends early after a confirmation, and
the actual duration is named). German devices get the specification's pool
(`ewm-de-own-v1`), every other language an English pool of the same kind
(`ewm-en-own-v1`, drafted for the native check); both are unnormed, and the
dashboard warns when the class figures pool both. Scoring is exact after the
shared normalisation (case, outer spaces and punctuation ignored, ä/ae,
ö/oe, ü/ue and ß/ss alike; no typo or meaning match): words recalled per
group / 12 × 100, the main contrast negative minus tool words in points,
negative minus mixed and tool minus mixed as descriptive comparisons. A
confirmed empty recall is 0 %; a skipped or ended run has no values. A
hidden page during the list (from the fixation) or the digits interrupts it,
and so does a word or a digit the schedule passed without showing it (a
stalled device): the student continues to the recall and sees an own result,
which stays out of the class figures; "End task" opened during a word or a
digit waits for its end and holds the list or the digits there: "Continue
the task" goes on with the next word (after a 1-s fixation) or the next
digit, nothing is missed and the run stays valid (`endPauses`); a hidden
page during the recall and a window blur are only recorded. The first
fixation marks the device: a later run of the session run is a repeat, kept
apart. The dashboard shows the headline with its t-interval, three bars with
one line per person, the three paired measures, a line with unknown entries,
repetitions and early finishes, after the reveal the share of the class for
every word (the German and the English rows; a pool without runs stays
empty) and a methods block; the projector's "Show the word groups" lists the
three groups of every material language whose runs reached the list (two
languages side by side). Listed in the rankings as an observed value without
medals. Not yet tried in class: the specification does not promise an
emotional advantage in immediate recall.


Two Words and a Dot (emotional dot probe, v0.18.9) starts in testing.
The specification's note for instructors: "This task is new in
Classperiment and has not been fully tried yet. Problems may occur in the
procedure or in the evaluation. The expected effect may also not show
reliably." Its word pools are own, unnormed lists; a class mean near zero and
unstable block values are expected results of this methods demonstration,
not errors. Reveal only when "finished" equals "started": the reveal closes
the data collection.

Is the Face There? (emotional visual search with schematic faces, v0.18.10)
starts in testing. The specification's note for instructors: "This
task is new in Classperiment and has not been fully tried yet. Problems may
occur in the procedure or in the evaluation. The expected effect may also
not show reliably." The three symbols are our own unnormed drawings; no
direction of the search difference is expected or promised, and a version
with photographs of faces (with cleared rights) is not part of it.

Four Decks (v0.18.11) is in testing: the point schedules, the structure of
ten and the 100 decisions are our own teaching adaptation after the Iowa
Gambling Task and have not been tried in class yet; the specification's note
for instructors ("This task is new in Classperiment and has not been fully
tried yet …") appears before the start. Like Choosing and estimating, it
continues after a reload in the same tab; closing the tab loses the progress.


Similar shapes, similar expectations (discrimination and generalization,
v0.18.12) is in testing: the seven circles, the star, the expectancy ratings
and the learning criterion are our own teaching adaptation without norms, and
the specification's note for instructors ("This task is new in Classperiment
and has not been fully tried yet …") appears before the start. It covers the
discrimination and generalization part of the wish for the basic learning
phenomena; habituation and sensitisation stay a separate open wish and are not
measured.


**Remembering word pairs (in testing).** Proactive and retroactive
interference: A–B, A–C word pairs ("Proaktive und retroaktive Interferenz:
Wortpaare A–B, A–C", v0.19.1), a short teaching version of the A–B/A–C
paradigm (Barnes & Underwood, 1959; Postman & Underwood, 1973) with the
mixed-list design of Wahlheim and Jacoby (2013), under the student name
"Remembering word pairs" (German "Wortpaare merken"), in the library category
"Working Memory and Verbal Learning". Plan 5–7 minutes plus discussion (a
little over 8 when every question uses its 12 s); reveal only when
"finished" equals "started", since the reveal closes the data collection. A
practice with two pairs and two questions, then two lists of 15 word pairs
(4 s each, 0.5 s blank), then 20 typed questions (12 s each; "Don’t
know" possible), first ten about the first list, then ten about the second,
and an optional final question whether words of the first list came back in
the second (asked after the test, so it records what is reported afterwards,
not what was noticed during study). Ten cue words stand in both lists with
different second words, ten in one list only; four sets of five take the
four roles by the server's rotation. Own, unnormed material: `pai-de-1` on
German devices, `pai-en-1` otherwise (a draft for the native check).
Retroactive interference (first list: cue word only there minus cue word in
both lists, points) is the headline and the expected main effect; with five
pairs per condition the class interval often includes zero below about 30
persons even when the effect exists. Proactive interference is usually small
at immediate recall, and both can shrink or reverse when students notice the
recurring cue words (Jacoby et al., 2015). An answer counts when it is the
target exactly or with one typo (a unique match of a word of at least five
letters); the exact-only values stand in the methods block. A hidden page
during a list leaves the run out of the class figures (own result only);
during a question, that question is technical. No settings, not ranked.
Keep it away from other word-learning tasks of the same lesson: proactive
interference builds up over successive lists (Kliegl & Bäuml, 2021). The
status is lifted only after a pilot (control cells between 25 and 75 %, at
least 40 comparable persons, the timing per device class).


Categories and examples (retrieval-induced forgetting, v0.19.2) is
in testing: a short classroom version after Anderson, Bjork and Bjork
(1994) with own word lists whose members are strong but not the most frequent
members of their categories. Since v0.20.9 (task version 1.1, word lists
`rif-de-2` and `rif-en-2`) the words have been checked against published
production norms: the English ones against Van Overschelde, Rawson and
Dunlosky (2004), the German ones against Schröder, Gemballa, Ruppin and
Wartenburger (2012). Every checked word lies between rank 2 and rank 15 of its
category (Mango and Knee at 13 to 15, noted as borderline); ten words that
ranked first, beyond 15 or not at all were replaced (German Rabe, Turnen and
Handball by Fink, Tennis and Volleyball; English Blueberry, Cedar, Shoulder,
Elbow, Thumb, Trout and Sardine by Strawberry, Pine, Finger, Nose, Hand, Bass
and Catfish). Three German categories (Baum, Körperteil, Fisch) are still
unchecked, because the German norm used does not contain them and the older
norm that does is not accessible yet. The English norms come from US students,
so a few ranks may differ elsewhere (Rugby, for instance). A session created
before v0.20.9 keeps version 1.0: it takes no runs of the new lists, so create
a new session for the next class; its results stay readable, the word panel
shows the words its students saw, and the word table leaves the replaced words
out. A student whose page was opened before the update may still see the old
lists in a new session; that run is counted as "earlier word list" and stays
out of the comparison. The English pool awaits the native
check. The specification's note for instructors ("This task is new in
Classperiment and has not been fully tried yet …") appears before the start.
Plan 6–8 minutes with the instructions (up to about 9½ when every answer
window is used to the full); laptops and phones in portrait or landscape,
typed with the on-screen keyboard. A hidden page during the study or the
interim quiz takes the run out of the class comparison (the student finishes
and sees an own result); in the final quiz it only voids the one question.
The pairs (3 s), the interim questions (7 s) and the final questions (8 s)
have fixed windows; there is no accessible mode with longer times in 1.1.


Four cards, one rule (the Wason selection task, v0.19.3) is in testing: the
wording of both rules, the drinks rule with 18 as the party's own rule, the
random card positions and the rule against leaving the page are a new teaching
adaptation that has not been tried in class, and the specification's note for
instructors ("This task is new in Classperiment and has not been fully tried
yet …") appears before the start. A class that already knows the task can
solve the letter rule far more often than the literature suggests; the closing
question shows how many knew it.

Shape and Arrow (psychological refractory period, v0.19.4) starts in testing. The specification's note for instructors: "This task is new in
Classperiment and has not been fully tried yet. Problems may occur in the
procedure or in the evaluation. The expected effect may also not show
reliably." There is no benchmark: no published value exists for exactly
this visual design with these SOAs. The 100-ms limit for grouped answers is
the task's own pragmatic rule: it removes the clearest grouped trials, so
the reported share is a lower bound. Both signs are visual (no tone version
is built). Reveal only when "finished" equals "started": the reveal closes
the data collection.

Which Way Does the Arrow Point? (habituation and sensitisation, v0.19.5)
starts in testing. It covers the habituation and sensitisation part of
the wish for the basic learning phenomena (discrimination and generalization
came with Similar shapes, similar expectations in v0.18.12). The
specification's note for instructors: "This task is new in Classperiment and
has not been fully tried yet. Problems may occur in the procedure or in the
evaluation. The expected effect may also not show reliably." Its shapes,
timings and the share of trials with a shape are our own teaching adaptation,
without a published effect size for this design (no benchmark); the decrease
in slowing may also contain a timing benefit, the comparison of the squares is
exploratory, and physiological responses, eye movements, spontaneous recovery
and long-term habituation are not measured. Reveal only when "finished" equals
"started": the reveal closes the data collection.


Decisions about money (risky lotteries and the reflection effect, v0.20.1)
starts in testing. The specification's note for instructors: "This task is
new in Classperiment and has not been fully tried yet. Problems may occur in
the procedure or in the evaluation. The expected effect may also not show
reliably." The euro amounts, the equal expected values, the two controls and
the order rules are our own teaching adaptation of Kahneman and Tversky (1979);
there is no published effect size for exactly this design (no benchmark). The
expected pattern rests on imagined, not too small amounts: with small real
stakes, the same persons showed the fourfold pattern when they priced gambles
but not when they chose between a gamble and its expected value (Harbaugh,
Krause & Vesterlund, 2010). Students who already know prospect theory may
align their choices; the final question shows how many knew the pattern, and
it never excludes anyone. Reveal only when "finished" equals "started": the
reveal closes the data collection.

Choosing a room (multi-attribute decisions with information search (Mouselab),
v0.20.5) starts in testing. The boards, the café practice and the rules of
the measures are our own teaching adaptation of the information board of Payne
(1976), opened by tap or click rather than by moving the mouse, without a known
published reference value for this design (no benchmark). Four decisions give
rough personal values; the class result rests on the within-person difference in
the share of fields opened, while the search index is described beside its
random-order value. It appears in the rankings as an observed value without
medals. Reveal only when "finished" equals "started": the reveal closes the data
collection.

Square or Diamond? (oddball task, v0.20.3) starts in testing. The
specification's note for instructors: "This task is new in Classperiment and
has not been fully tried yet. Problems may occur in the procedure or in the
evaluation. The expected effect may also not show reliably." It appears in the
rankings as an observed value without medals (the class mean difference; a
larger difference is no better performance). Ask laptop users to answer with F
and J and phone users with both thumbs: runs with more than one answer in ten
by mouse, touchpad or pen do not count towards the headline (they keep their
values and stay in the wrong-key figure); one-handed answering cannot be
detected. There is no benchmark: no published comparison value is known for
exactly this design. Create the session before class or with the projector
muted (the session page shows the task's real name). Reveal only when
"finished" equals "started": the reveal closes the data collection.

Arrows and Patterns (response priming with arrows, v0.20.7) starts in testing. The specification's note for instructors: "This task is new in
Classperiment and has not been fully tried yet. Problems may occur in the
procedure or in the evaluation. The expected effect may also not show
reliably." It appears in the rankings as an observed value without medals
(the class mean priming effect with the mask together with the large arrow; a
larger effect is no better result). Laptops answer with F and J, phones in
portrait with the two fields; a window of 336 × 374 CSS pixels is enough. Ask
for a bright screen, power-saving mode off and the page in front: below 50
frames per second a part does not start. There is no benchmark: no published
comparison value is known for exactly this design. Create the session before
class or with the projector muted (the session page shows the task's real
name). Reveal only when "finished" equals "started": the reveal closes the
data collection.

First or at the Same Time? (prior entry, v0.20.6) starts in testing. The
specification's note for instructors: "This task is new in Classperiment and
has not been fully tried yet. Problems may occur in the procedure or in the
evaluation. The expected effect may also not show reliably." It appears in the
rankings as an observed value without medals (the class mean shift in the
order judgment; a larger shift is no better performance). Laptops answer with
F and J, phones in portrait with the two fields; a window of 336 × 370 CSS
pixels is enough. There is no benchmark: no published comparison value is
known for exactly this design. Create the session before class or with the
projector muted (the session page shows the task's real name). Reveal only
when "finished" equals "started": the reveal closes the data collection.

Counting Bounces (inattentional blindness: the unexpected cross, v0.20.4) starts
in testing. The specification's note for instructors: "This task is new in
Classperiment and has not been fully tried yet. Problems may occur in the
procedure or in the evaluation. The expected effect may also not show reliably."
The moving shapes, the field, the four rounds, the answer symbols and the rules
of the comparison are our own teaching adaptation of the display of Most et al.
(2001), without a published reference value for this design (no benchmark):
students view freely on laptops and phones and the field is small, which may
raise the share "noticed", mainly among those counting white, and shrink the
difference. It is not listed in the rankings, because a session with a
condition is never published. Shared devices (pool PCs, one
browser profile) flag every later user as having seen the task (a marker kept
for a year). Reveal only when "finished" equals "started": the reveal closes the
data collection; reveal in the same session and use "Show round 3", because
students see the explanation only after the reveal.

What Changes? (change blindness, v0.20.8) starts in testing. The
specification's note for instructors: "This task is new in Classperiment and
has not been fully tried yet. Problems may occur in the procedure or in the
evaluation. The expected effect may also not show reliably." It appears in the
rankings as an observed value without medals (the class mean difference with
minus without the blank; a longer search is no worse performance). Laptops
answer with Space or Enter, phones in portrait with the button and the grid;
a window of 352 × 416 CSS pixels is enough. The pictures flicker; the content
note offers to skip. There is no benchmark: no published reference value is
known for this design. Create the session before class or with the projector
muted (the session page shows the task's real name). Reveal only when
"finished" equals "started": the reveal closes the data collection.

Even or Odd? (SNARC effect, v0.20.2) starts in testing. The
specification's note for instructors: "This task is new in Classperiment
and has not been fully tried yet. Problems may occur in the procedure or
in the evaluation. The expected effect may also not show reliably." It
appears in the rankings as an observed value without medals (the class
mean slope; a steeper slope is no better performance). The effect is
small: in the own planning simulation the half-width of the slope's 95 %
interval is about ± 5–6 ms per step with 15, ± 4–5 with 20, ± 3.3–4 with
30 and ± 3–3.5 with 40 people (a range over two assumptions about the
spread of the true slopes, keyboard; wider with touch), so the interval
lies entirely below 0 mostly only from about 30 people; below 20 the
dashboard says so. Runs answered mostly with the mouse or a pen do not
count; anyone who can use only one hand should skip; a fixed parity
assignment practised earlier in the session is evened out by the balanced
start. The parity effect (MARC) is shown only balanced over the starting
assignments and is usually not resolvable in one class. "Simulate class"
uses the keyboard model for everyone (no touch effect in a rehearsal).
Handedness, reading direction and finger counting are not asked. Reveal
only when "finished" equals "started": the reveal closes the data
collection.

Collect the Targets (visual foraging, v0.31.0) starts in testing. The note
for instructors: "This task is new in Classperiment and has not been fully
tried yet. Problems may occur in the procedure or in the evaluation. The
expected effect may also not show reliably." Since v0.31.2 a class result
can be published: the rankings list the task as an observed difference,
sorted by value without medals and without better or worse, and two
classes can be compared. (In v0.31.0 and v0.31.1 the Publish button was
locked for this task.)
Phones in portrait, tablets and laptops with a mouse or touchpad; the
288 × 480 field must be visible as a whole. On small phones a tap can land
on a neighbouring shape and end a field; such a field is replaced, at most
twice per part. There is no benchmark: the original's numbers rest on 40
targets per field on an iPad. "Simulate class" draws most simulated persons
with long runs in the conjunction part and about one in four who goes on
switching (planning values of the task's own). Reveal only when "finished"
equals "started": the reveal closes the data collection.

---

## Data lifecycle cheat sheet

| Data | Where | Lifetime |
| --- | --- | --- |
| Trial-level results | Student's device only | Until the student presses Exit, the instructor resets the session (cleared at the phone's next sync), or the browser's storage is cleared |
| Summaries (no names) | Server memory + restart snapshot | Until session reset/purge, or 12 h after End |
| Joined/started client IDs | Server memory + restart snapshot | Until session reset/purge, or 12 h after End |
| Instructor key | Server memory + restart snapshot; creating browser's local storage | On the server until the session is purged or expires |
| Waiting-room sessions (never started, or reset and not started again) | Server memory + snapshot | Swept 36 h after creation |
| Abandoned "running" sessions | Server memory + snapshot | Swept after 24 h |
| Published class aggregates | Database (daily backups) | Until unpublished/removed |
