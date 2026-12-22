# Release gates: layout sweep and key-press smoke

Two browser checks that run by hand against a running build before a release that touches languages, layout or
key handling. They are not part of `npm test` (they need a server and a browser) and they write their results to a
folder you name; nothing in the repo changes.

| Script | What it checks | Build to run against |
|---|---|---|
| `layout_sweep.py` | every page and every task runner in several locales and viewports: no sideways scrolling, no element across the screen edge, no clipped text, no raw message key, no "too small" notice, no touch-rail label wider than its rail, no projector overflow, no console errors, each compared with English | a preview build with the pseudo locale (`fr-XA`), or a production build for the live languages (en, de, fr, es, pt-BR, it) |
| `keypress_smoke.py` | every task runner with response keys accepts one real key press as a response (proven against a control window without a press); a German AltGr press is ignored | the production build (en, de, fr, es, pt-BR, it); a sample in `fr-XA` on a preview build |
| `a11y_scan.py` | a self-assessment against WCAG 2.1 A and AA, not a release gate: axe-core on every page, every task's first screens, the student run and the instructor's pages; text spacing, reflow at 320 px and at 200 % zoom; a Tab walk of every page; the header's menus and three dialogs | the production build (en and de by default) |

`sweep_common.py` holds what both share (labels from the locale's own data, the pseudo reversal, the browser
context). `known_findings.py` and `known-findings.json` are the sweep's list of known findings (below), with unit
tests in `test_known_findings.py`.

## Install

```
pip install -r scripts/sweep/requirements.txt     (playwright==1.49.0)
playwright install chromium
```

## Run

Build and start the app first, for example on port 3000:

```
npm run build && npx next start -p 3000
```

For the pseudo locale, build a preview build with the opt-in instead (the prebuild guard refuses preview
languages without it):

```
ALLOW_PREVIEW_LOCALES=1 NEXT_PUBLIC_PREVIEW_LOCALES=fr-XA npm run build
node scripts/i18n/assertProductionLocales.cjs --preview=fr-XA
npx next start -p 3000
```

Then:

```
python scripts/sweep/layout_sweep.py --base http://localhost:3000 --out sweep-out
python scripts/sweep/layout_sweep.py --base http://localhost:3000 --out sweep-out --locales en,de --tasks stroop_short --viewports 390x844,1280x800
python scripts/sweep/keypress_smoke.py --base http://localhost:3000 --out keypress-out
python scripts/sweep/keypress_smoke.py --base http://localhost:3000 --out keypress-out --locales fr-XA --tasks stroop_short,flanker,digit_span,simon,psychological_refractory_period
python scripts/sweep/keypress_smoke.py --list
```

Keep the output folders outside the repo (or delete them afterwards). Both scripts take `--workers` (default 4
browsers in parallel). A full sweep of en, de and fr-XA over all viewports takes the better part of an hour.

Run the key-press smoke alone, not next to the layout sweep or a build: it measures how fast a page answers a key,
and under load a real response can miss the limit. `--latency-ms` (default 100) sets the limit for a slower machine.

The unit tests of the known-findings list need no browser; `npm test` runs them too when a Python 3 is on the
PATH (`tests/sweepKnownFindings.test.ts`, skipped otherwise):

```
python -m unittest discover -s scripts/sweep -p "test_*.py"
```

## Layout sweep

- **Locales** run in the order given (default `en,de,fr-XA`); the first is the baseline.
- **Viewports:** 390x844, 336x740 and 320x700 as a touch phone; 1280x800, 1280x720 and 1920x1080 as a desktop. A task
  that asks a 390x844 phone to rotate is also swept at 844x390.
- **Pages:** the landing page, the task catalogue, news, teach, accessibility and privacy; every task on
  `/<locale>/try/<task>` (the instructions, the runner's first screen and up to four further steps); a student run
  through consent, instructions, a short Stroop task and the result page; the instructor's session page, its results
  (combined and by device) and the projector view. The session is created through the API with twelve simulated
  summaries and purged at the end.
- **Labels:** buttons are found by their labels in `messages/<locale>.json` and the locale's runtime copy
  (`src/lib/tasks/runtimeCopy/<locale>/`), classified by their English source text. For the pseudo locale the visible
  text is reverted with `depseudo()` (brackets, padding syllables and accents stripped) and compared with English.
- **A failure** is a finding in a later locale that the baseline does not have at the same page and viewport, under
  one of these rules: 1. the page scrolls sideways; 2. a visible element crosses the left or right edge by more than
  1 px; 3. clipped text (the closing bracket of a pseudo text outside its clipping box, or an ellipsis or line clamp
  that cuts text); 4. a raw message key or a missing-message console error; 5. the task stage's "too small" notice or
  the room gate; 6. a touch-rail label wider than its rail; 7. the projector's fit overflow or truncated title; 8.
  page or console errors. Findings are compared one by one (the element without its text, the console message, the
  key), so an English finding on a page hides only that same finding in the other locales, not the whole rule. A
  failing page is run once more before it is reported, so a timing hiccup does not count. Findings listed in
  `known-findings.json` are reported apart and are not failures (below).
- **Driver errors** are never compared away and fail the run in every locale, English included: a button that is
  missing or cannot be pressed, a start press that changes nothing, or a runner whose first screen no advance step
  changes (outside the rotate notice and the room gate). Every step records whether it changed the page (a
  fingerprint of the main element's text and element skeleton), and `results.json` keeps the step list per page, so
  the output shows which screens were measured. When Space changes nothing in a runner, the task's first response key
  (as the key-press smoke derives it) is pressed instead; on a choice screen the first option is picked and the
  button it enables pressed; on a question with several plain buttons (yes / no) the first one.
- **Known noise** is dropped before the comparison: host names such as `stats.classperiment.com` that the raw-key
  pattern would read as a key, and the 404 of the teach page's media files on a local build without the media folder.
- **Baseline findings** (broken in English already) are listed apart: they are not failures of the other locales,
  but they are worth a look.
- **Coverage warnings** (pseudo locale only): words without brackets inside a task card are text that reaches the
  page without going through the messages or the runtime copy, so a translation would miss it.
- **Known findings** (`known-findings.json`, owner decision 27): failures that are known and referenced to a later
  fix (such as "Batch 8 (a)"). An entry has `locale`, `page` (`try:<task>`, `static:/<path>`, `student`,
  `instructor:<view>`), `viewport`, `rule`, `detail`, `since` and `reference`. A finding is one row of the table:
  one rule on one page, viewport and locale, with every element that breaks it. An entry covers a new finding when
  locale, page, viewport and rule are equal and its `detail` occurs in the detail of one of those elements (use a
  stable part such as the element selector, not the pixel amount). The whole row is then known, because one cause
  (a button wider than its card) pushes several elements over the edge and which ones varies with the text; it is
  listed under "Known findings (Batch 8)" and does not set exit 1. Any other rule on the same page still does, and
  so does the rest of the row once the entry's own element no longer occurs. An entry that did not occur although
  the run swept
  its locale, page and viewport against the English baseline is listed under "Resolved known findings": remove it
  from the list (this does not set exit 1 either). An entry whose element the English page shows too (same page,
  viewport and rule) is not resolved: the comparison with the baseline hides it, it did not go away.
  Removing an entry needs no test edit. `--known <file>` uses another list, `--no-known` none. The list
  started with the ten findings of the v0.22.0 sweep (prior_entry's question line, three nowrap start buttons,
  cancellation_task's room message); they were repaired in v0.23 and the list is empty now.
  `tests/sweepKnownFindings.test.ts` keeps entries in step with the registry, the tasks and the sweep's pages and
  viewports.
- **Output:** `results.json` (with the steps of every page and whether each changed the page), `table.md` and one
  screenshot per page and viewport (the step with the largest overflow, the earliest on a tie) under
  `<out>/<locale>/`. Exit code 1 on a failure (a finding that is not a known one) or a driver error.

What a failure means: a text in that language does not fit where the English one does. Look at the screenshot, then
fix the layout (wrapping, a flexible width, hyphenation) rather than the text, and check that the English and German
pages stay unchanged.

## Key-press smoke

- **Runner list:** derived from the source, so a new task is picked up without editing the script: the first
  `responseButtons` key in `src/lib/tasks/taskMetadata.ts`, else the key tokens the runner file and its own helper
  modules pass to the key handling (`FIELD_KEYS`/`KEY_HINTS` tables, `matchesKey`, `responseIndex`, `keyToken`,
  `keyHint`); F or J first, then another letter, then a digit, then Space. The `codeFirst` runners press a digit; the
  psychological refractory period presses its pair (F, then J). Three runners keep their keys as data in another
  module and are named in `SUPPLEMENT` (contingency learning, emotional Stroop, Sperling partial report); a token that
  is not a response key is named in `NOT_RESPONSE_KEYS` (mouselab search's Space only presses a focused box).
  `tests/keypressSmokeList.test.ts` keeps these lists in step with the code. `--list` prints the list and compares it
  with every runner that uses `src/lib/keys.ts`, naming each one the smoke does not press and why.
- **Per task and locale:** the script opens `/<locale>/try/<task>` on a desktop with `Math.random` seeded, starts the
  task (and its practice) and tests a screen in three windows: the page has been still for 600 ms; then 250 ms more
  without a press must stay unchanged (the control, so a trial timer about to fire disqualifies the screen); then the
  key is pressed with a real keyboard event and the first change must follow within 100 ms (`--latency-ms`; a later
  change counts as "late", not as a response). A screen that never gets still is not testable and is never pressed. When nothing
  changes, the script moves to the next screen (the card's only button, or Space) and tries again, up to ten times.
  Tasks whose screens never stay still, whose response changes no text or whose first block does not take the first
  key of their `responseButtons` (`SCRIPTED`: the psychological refractory period, change blindness, operant
  schedules, and Donders' response types, whose simple block answers J while F belongs to the choice block) are
  driven by their own steps and judged by a response-specific signal (a phase attribute, a press counter, the
  stimulus leaving) with the same control window and latency limit. The output reports the latency distribution of
  the accepted presses.
- **Known undriven:** `KNOWN_UNDRIVEN` names runners whose keyed screen the driver cannot reach; they are run and
  reported in their own section but do not fail the gate. The list is empty since v0.23: its four runners (truth
  effect, schema scene memory, retrieval-induced forgetting, emotional word memory), whose F/J answer an even/odd
  digit task behind a timed phase, are `SCRIPTED` now. Their `drive` steps click through the screens (truth effect:
  its practice, whose filler digits follow one sentence; schema scene memory: the size check and the 30-s picture;
  retrieval-induced forgetting: the practice, the study pairs and the interim questions, each ended by an empty
  Enter; emotional word memory: the practice and the word list), and the F press on a digit is judged by the "even"
  field taking the answer, which the digit timer never sets. These four runs take about 10 s to 3 minutes. The list
  has 63 runners, all gated (`--list` prints it).
- **AltGr:** on one F/J runner (flanker) and one digit runner (digit span), after the runner has taken a real key,
  a German AltGr press as Linux and ChromeOS report it (`getModifierState("AltGraph")` true: `đ` on KeyF, `²` on
  Digit2) is dispatched on a screen that passed the same control (on flanker right after a fresh stimulus, judged by
  the stimulus leaving); it must change nothing, and the real key pressed right after must. A hybrid runner (snarc,
  mode `physicalAlso`) documents the opposite, intended rule: it keeps answering by the physical key, AltGr or not.
- **Output:** `results.json` and `table.md` (task, locale, key, accepted, ms, the path taken, the latency
  distribution). Exit code 1 when a gated press was not accepted or an AltGr check failed.

What a failure means: the runner did not take its response key on that screen. Open the task in that locale and
press the key by hand; a real failure is a key-handling bug (see `src/lib/keys.ts`), not a layout question.

## Accessibility scan

`a11y_scan.py` drives the same pages and steps as the layout sweep (it calls its code) and adds the checks a tool can
make for WCAG 2.1 A and AA. It is a self-assessment, not an audit: no screen reader is run and nobody listens to the
captions. It needs nothing new: `axe-core` is the copy that eslint's accessibility plugin brings into `node_modules`.

```
python scripts/sweep/a11y_scan.py --base http://localhost:3000 --out a11y-out
python scripts/sweep/a11y_scan.py --base http://localhost:3000 --out a11y-out --locales fr,es,it,pt-BR --groups static,student,instructor
```

- **Groups** (`--groups`, default all): `static` (fifteen pages), `try` (every task: the instructions, the runner's
  first screen and up to four further steps), `student`, `instructor`, `reflow` (320x700 and 640x400, a 1280-px
  window at 200 % zoom), `keyboard` (desktop only). The student run turns a portrait phone for the task; the scan
  turns it back before the result page, so that page is measured at the width the run names (320 px for reflow).
- **Per page state** at 1280x800 and 390x844: axe-core with the tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa` and
  `best-practice` (violations and the items axe could not decide), the structure (language, title, headings,
  landmarks, skip link, media tracks, autocomplete, small targets) and, outside running trials, the text-spacing
  override of 1.4.12: text that is cut only with the wider spacing. Text that leaves the visible part of a scrolling
  box is not cut (the reader scrolls to it), and the page gets a resize event after the override, because a
  reader's own stylesheet is there from the start (the projector fits its title to its width).
- **Keyboard:** Tab through each page from a fixed starting point. Per stop: its name, whether it is visible, in
  view or covered, and whether anything changes when it has the focus (outline, ring, else colour only, else
  nothing). After the walk: controls Tab never reached, elements with a pointer cursor that are no control. The
  browser's own video controls are several stops inside one element and are not counted as a trap. A modal dialog
  with a single control keeps the focus on it by design: the table says "modal", not a trap, and a dialog that
  closes on a click anywhere and holds a button for the same is not counted as pointer-only. The skip link
  is checked on every page (first stop, visible on focus, moves the focus into the main content).
- **Flows:** the header's menus (Enter opens, Escape closes, the focus returns), the feedback dialog from the
  wishlist (focus inside, Tab stays inside, Escape, focus back; sent empty, the error is named), the join form with
  a code that does not exist, ending the sharing on the result page, the Create page with a task chosen.
- **Output:** `summary.md` (axe findings by rule with the page states and an example, the structure table, reflow,
  text spacing, the keyboard table, the flows), `results.json` with every detail, one accessibility-tree outline per
  page under `tree/`, and the layout sweep's screenshots. Exit code 1 only when a page could not be driven.
- **Reading the result:** a finding on a running stimulus is inside the exemption of `docs/accessibility.md`; the
  summary names the step (`instructions`, `runner`, `step1` …) so the reader can tell. axe cannot decide the
  contrast of text that sits directly on the page's gradient; those items are listed as undecided. A full run over
  en and de takes about 25 minutes with six workers.
