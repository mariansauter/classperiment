"""Key-press smoke (v0.22.0): every task runner with response keys accepts one real key press as a response, in each
locale. A release gate run by hand against a running build; not part of npm test. See scripts/sweep/README.md.

    python scripts/sweep/keypress_smoke.py --base http://localhost:3000 --out keypress-out
    python scripts/sweep/keypress_smoke.py --base http://localhost:3000 --out keypress-out --locales fr-XA --tasks stroop_short,flanker
    python scripts/sweep/keypress_smoke.py --list      (prints the runner list, its sources and the comparison with
                                                        the runners that use src/lib/keys.ts, then exits)
    python scripts/sweep/keypress_smoke.py ... --latency-ms 150   (the acceptance limit, default 100 ms)

Run it alone, not next to the layout sweep or a build: it measures how fast a page answers a key, and under load a
real response can take longer than the limit.

The runner list is derived from the source, not kept by hand:
  - the task's responseButtons in src/lib/tasks/taskMetadata.ts (first key), else
  - the key tokens its runner file (the .tsx that declares taskName "<task>") and the *Logic.ts / *Keys.ts helpers it
    imports pass to the key handling (FIELD_KEYS / KEY_HINTS tables, matchesKey, responseIndex, keyToken, keyHint):
    F or J first, then another letter, then a digit, then Space (the token "space" of keys.ts). A task whose handling
    only names arrows, " " or Enter (the focus and rating-scale navigation) has no response keys here;
  - plus SUPPLEMENT: runners whose response keys are data in another module (colour tables, a letter pool), which the
    source scan cannot see; minus NOT_RESPONSE_KEYS: a token the scan finds that is not a response key.
--list also compares the list with every runner that uses src/lib/keys.ts (directly or through TimedRatingScale,
useResponseFields or responseFieldsLogic) and names the ones the smoke does not press.
Digit tasks therefore press a digit, the physicalAlso tasks their letter, the two codeFirst tasks a digit.

Per task and locale: open /<locale>/try/<task> on a 1280x800 desktop with Math.random seeded, start it, then advance
until a screen accepts the key. A start-like button in the task card is pressed (labels from the locale's messages and
runtime copy). Otherwise a screen is tested in three windows:
  1. still: no mutation for QUIET_MS (a screen that never gets still is not testable and is never pressed);
  2. control: CONTROL_MS more without a press, which must stay free of mutations (so a trial timer that is about to
     fire disqualifies the screen instead of passing as a response);
  3. press: page.keyboard.press, and the first mutation must come within LATENCY_MS (a response repaints at once; a
     later change is reported as "late" and does not count).
When nothing changes, the only button of the card is pressed (or Space) and the next screen is tried, up to ten
times. SCRIPTED tasks (a screen that never stays still, a response that changes no visible text, or a first block
that does not take the first key of the task's responseButtons) are driven by their own steps to the response screen
and judged by a response-specific signal (the runner's phase attribute or press counter, or the stimulus leaving),
with the same control window and latency limit.

KNOWN_UNDRIVEN: runners whose first keyed screen lies behind a long timed study phase that the generic driver cannot
reach, or whose next change after a press comes from a timer rather than the press. They are still run and reported in their own section, but do not fail the gate; their key path is covered by
the unit oracle of src/lib/keys.ts (tests/keys.test.ts, tests/keysEquivalence.test.ts, tests/keysGuard.test.ts).
The list is empty since v0.23: its four runners (truth_effect, schema_scene_memory, retrieval_induced_forgetting,
emotional_word_memory) are SCRIPTED, driven through their timed phases ("drive" steps) to the digit task their F/J
answer, and judged by the "even" field taking the answer. Those four runs take about 10 s to 3 minutes each.

AltGr: on one F/J runner and one digit runner a German AltGr press, as Linux and ChromeOS report it
(getModifierState("AltGraph") true, key "đ" on KeyF and "²" on Digit2), is dispatched on a screen that passed the
same still and control windows; it must not change the page, and the real key pressed right after must. A hybrid
(physicalAlso) runner documents the opposite, intended rule: it answers by the physical key, AltGr or not.

Writes <out>/results.json and <out>/table.md (task, locale, key, accepted, ms, path) with the latency distribution.
Exit 1 when a press was not accepted (outside KNOWN_UNDRIVEN) or an AltGr check failed.
"""
import argparse
import io
import json
import multiprocessing
import os
import re
import statistics
import sys
import time

from sweep_common import ROOT, Labels, card_buttons, find_button, new_context, press_button, read_json

TASKS_DIR = os.path.join(ROOT, "src", "lib", "tasks")
KEY_LITERAL = re.compile(r'"(Digit[0-9]|Key[A-Z]|[A-Za-z0-9]|space)"')
# lines that hand keys to the key handling: the keys.ts calls, key tables (FIELD_KEYS, SIDE_KEYS, DIGIT_KEYS, ...)
# and their hints, and comparisons of the pressed key or token
HANDLING = re.compile(r"matchesKey\(|responseIndex\(|keyToken\(|KEY_HINTS|keyHint|keyLabel\(|\b[A-Z_]*KEYS\b[^=]*=\s*\[|\b(key|token)\s*[!=]==\s*\"")
# runners whose response keys are data in another module (tests/keypressSmokeList.test.ts pins these entries)
SUPPLEMENT = {
    "contingency_learning": ("s", "colour keys S D J K in contingencyLearningLogic.ts (colourForKey)"),
    "emotional_stroop": ("f", "colour keys F G H J in emotionalStroopMaterials.ts (keyLabel(colour.key))"),
    "sperling_partial_report": ("b", "letters of the pool SPR_LETTERS (slotValueForKey)"),
}
# a token the scan finds that is not a response key
NOT_RESPONSE_KEYS = {
    "mouselab_search": "Space only presses the focused grid field (keyboard navigation of the clickable boxes), not a response key",
    # keys.ts users without response keys (named here so that --list explains every keys.ts user it leaves out)
    "discrimination_generalization": "rating scale without digit keys (pointer, arrows and Enter only)",
    "evaluative_conditioning": "rating scale without digit keys (pointer, arrows and Enter only)",
    "font_size_jol": "rating scale without digit keys (pointer, arrows and Enter only)",
}
# runners whose first keyed screen the generic driver cannot reach (reported apart, not a gate failure). Empty since
# v0.23: the four that stood here (truth_effect, schema_scene_memory, retrieval_induced_forgetting,
# emotional_word_memory) are SCRIPTED now. An entry is "task": "reason".
KNOWN_UNDRIVEN = {
}
# runners driven by their own steps and judged by a response-specific signal:
#   advance  press start-like card buttons first (up to three)
#   clicks   selectors clicked in order before waiting
#   drive    steps after the clicks, in order: ("click", selector[, wait_ms]) waits until the button is visible (up to
#            wait_ms, default 20 s), lets its screen arm (ARM_WAIT_MS) and clicks it; ("submit", cue, key, until[,
#            wait_ms]) presses key on every question screen (cue) after it armed until the until selector appears
#   wait_ms  how long the response screen may take to appear (default 20 s; a timed study phase takes longer)
#   ready    the selector of the response screen
#   signal   "gone" (the ready selector stops matching) or (selector, attribute) whose value changes
#   key      the presses (a "+" pair is pressed 120 ms apart; the latency counts from the last one)
SCRIPTED = {
    # the psychological refractory period answers stimulus 1 with D/F and stimulus 2 with J/K; its screens never stay
    # still during a trial, and the page moves on after both responses
    "psychological_refractory_period": {"advance": True, "ready": "[data-prp-phase='s2']", "signal": "gone", "key": "f+j"},
    # change blindness flickers the picture without pause; Space is "Found it", which ends the search (the "found"
    # button gives way to the locate step's "confirm")
    "change_blindness": {"advance": True, "ready": "[data-chb-action='found']:not([disabled])", "signal": "gone", "key": "Space"},
    # operant schedules: choose the keyboard, start the practice round; a press counts on the root's press counter
    # (an unreinforced press repaints nothing visible)
    "operant_fixed_schedules": {
        "clicks": ["[data-choice-value='keyboard']", "[data-op-choose-input]", "[data-op-start-practice]"],
        "ready": "[data-op-phase='ACTIVE']",
        "signal": ("[data-op-phase]", "data-op-presses"),
        "key": "Space",
    },
    # Donders' response types: F, the first key of its responseButtons, answers only the choice block (the third).
    # The simple block comes first and takes J, Space and Enter while its stimulus (the filled circle) is shown; a
    # press before that only restarts the random foreperiod. The generic driver's F therefore met nothing but the
    # block-cue and trial timers, which now and then fired within the limit and passed as a response. The smoke waits
    # for the simple stimulus and presses J, which ends the trial (the circle leaves)
    "donders_response_types": {"ready": "div.h-28.w-28.rounded-full.bg-primary", "signal": "gone", "key": "j"},
    # The four runners whose F/J answer an even/odd digit task behind a timed phase (v0.23). Each press is judged by
    # the "even" answer field taking the answer (F = even in all four), which the digit timer never sets; the digit
    # stays 3 s whatever the answer, so the stimulus leaving is no signal here.
    # truth_effect: the practice (one sentence, 6 s) leads to two digits of the parity filler, with the same key
    # handling as the main run (whose filler follows a long exposure part)
    "truth_effect": {
        "drive": [("click", "[data-te-practice]")],
        "wait_ms": 30000,
        "ready": "[data-te-digit]",
        "signal": ("[data-te-filler-answer='even']", "aria-pressed"),
        "key": "f",
    },
    # schema_scene_memory: the size check, "Show the room", the 30-s picture, then ten digits of 3 s
    "schema_scene_memory": {
        "drive": [("click", "[data-scm-confirm]"), ("click", "[data-scm-show-room]")],
        "wait_ms": 60000,
        "ready": "[data-scm-digit]",
        "signal": ("[data-scm-parity='even']", "class"),
        "key": "f",
    },
    # retrieval_induced_forgetting: the practice pairs and two sample questions, the 24 study pairs (about 85 s), the
    # 18 interim questions (each ended by an empty Enter once its field armed, as "no answer"), then the digits
    "retrieval_induced_forgetting": {
        "drive": [
            ("click", "[data-rif-button='try']"),
            ("click", "[data-rif-button='startSamples']", 30000),
            ("submit", "[data-rif-quiz='practice'][data-rif-quiz-stage='cue']", "Enter", "[data-rif-button='startStudy']"),
            ("click", "[data-rif-button='startStudy']"),
            ("click", "[data-rif-button='startInterim']", 150000),
            ("submit", "[data-rif-quiz='interim'][data-rif-quiz-stage='cue']", "Enter", "[data-rif-button='startDigits']"),
            ("click", "[data-rif-button='startDigits']"),
        ],
        "wait_ms": 20000,
        "ready": "[data-rif-digit]",
        "signal": ("[data-rif-parity='even']", "data-response-field-highlighted"),
        "key": "f",
    },
    # emotional_word_memory: the practice (two words, 10 s to type them), "Start the word list", 36 words of 1.5 s,
    # then ten digits of 3 s
    "emotional_word_memory": {
        "drive": [("click", "[data-ewm-start]"), ("click", "[data-ewm-start-list]", 40000)],
        "wait_ms": 90000,
        "ready": "[data-ewm-digit]",
        "signal": ("[data-ewm-parity='even']", "data-ewm-parity-chosen"),
        "key": "f",
    },
}
# a screen with buttons ignores presses for 400 ms after it appears (ARM_MS of the runners): the driver waits longer
ARM_WAIT_MS = 700
# the shared helpers through which a runner uses src/lib/keys.ts
KEYS_HELPERS = ("TimedRatingScale", "useResponseFields", "responseFieldsLogic")
# "stimulus": the selector of the response screen of a timed trial; the AltGr press is then dispatched right after
# the stimulus appears (far from the trial's own time limit) and judged by the stimulus leaving
ALTGR_STEPS = {
    "flanker": {"key": "đ", "code": "KeyF", "real": "f", "expect": "ignored", "stimulus": ".flanker-arrows"},
    "digit_span": {"key": "²", "code": "Digit2", "real": "2", "expect": "ignored"},
    # a hybrid (physicalAlso) runner keeps the union rule without a modifier gate: AltGr+F answers F (documented)
    "snarc": {"key": "đ", "code": "KeyF", "real": "f", "expect": "taken", "stimulus": "[data-snarc-phase='digit']"},
}

QUIET_MS = 600
CONTROL_MS = 250
ACCEPT_MS = 250
# the acceptance limit of a press (--latency-ms); a worker process sets both from its job (set_latency)
LATENCY_MS = 100


def set_latency(latency_ms):
    """Sets the acceptance limit (and widens the window a change is waited for when the limit exceeds it)."""
    global LATENCY_MS, ACCEPT_MS
    LATENCY_MS = latency_ms
    ACCEPT_MS = max(250, latency_ms)

WATCH_JS = """() => {
  if (window.__smokeObserver) window.__smokeObserver.disconnect()
  window.__smokeMutations = []
  const root = document.querySelector('main') || document.body
  window.__smokeObserver = new MutationObserver((list) => {
    for (const m of list) {
      // the page's own clock text (a running timer) is not a response
      if (m.type === 'characterData' && /^\\s*[0-9:.,]+\\s*(s|ms)?\\s*$/.test(m.target.nodeValue || '')) continue
      window.__smokeMutations.push(performance.now())
    }
  })
  window.__smokeObserver.observe(root, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class', 'data-state', 'aria-pressed', 'style', 'disabled', 'hidden'] })
  return performance.now()
}"""

# the value of a SCRIPTED signal; installs a watcher that stamps the first change
SIGNAL_JS = """([selector, attribute]) => {
  const read = () => {
    const el = document.querySelector(selector)
    if (attribute === null) return el ? 'present' : 'gone'
    return el ? el.getAttribute(attribute) : null
  }
  if (window.__smokeSignal) window.__smokeSignal.disconnect()
  const initial = read()
  window.__smokeSignalAt = null
  window.__smokeSignal = new MutationObserver(() => {
    if (window.__smokeSignalAt === null && read() !== initial) window.__smokeSignalAt = performance.now()
  })
  window.__smokeSignal.observe(document.body, { subtree: true, childList: true, attributes: true })
  return { initial, at: performance.now() }
}"""


def task_ids():
    return list(read_json(os.path.join(ROOT, "messages", "en.json"))["tasks"]["meta"].keys())


def metadata_block(source, task):
    match = re.search(r"\n    %s: \{" % re.escape(task), source)
    if not match:
        return ""
    following = re.search(r"\n    [a-z_0-9]+: \{", source[match.end():])
    return source[match.end(): match.end() + (following.start() if following else 20000)]


def read_source(name):
    with io.open(os.path.join(TASKS_DIR, name), encoding="utf-8") as handle:
        return handle.read()


def runner_files():
    out = {}
    for name in sorted(os.listdir(TASKS_DIR)):
        if name.endswith(".tsx"):
            for match in re.finditer(r'taskName: "([a-z_0-9]+)"', read_source(name)):
                out.setdefault(match.group(1), name)
    return out


def helper_sources(source):
    """The task's own helper modules (src/lib/tasks/<name>.ts imported as ./<name>), not the shared ones."""
    out = []
    for match in re.finditer(r'from "\./([A-Za-z0-9_]+)"', source):
        if not re.search(r"^(taskMetadata|taskLibrary|types|shared|utils|keyPressGuard|summaryAggregation|practice.*|.*Presenter)$", match.group(1)):
            path = os.path.join(TASKS_DIR, match.group(1) + ".ts")
            if os.path.exists(path):
                with io.open(path, encoding="utf-8") as handle:
                    out.append(handle.read())
    return out


def uses_keys(source):
    """The runner (or one of its own helpers) imports src/lib/keys.ts, or a shared helper built on it."""
    if any(re.search(r'from "(?:@/lib/keys|\.\./keys)"', text) for text in [source] + helper_sources(source)):
        return True
    return re.search(r'from "\./(?:%s)"' % "|".join(KEYS_HELPERS), source) is not None


def token_to_key(token):
    if token == "space":
        return "Space"
    if token.startswith("Digit"):
        return token[5:]
    if token.startswith("Key"):
        return token[3:].lower()
    return token.lower()


def derive_runners():
    """{task: {"key", "source", "runner"}} for every task with response keys."""
    with io.open(os.path.join(TASKS_DIR, "taskMetadata.ts"), encoding="utf-8") as handle:
        metadata = handle.read()
    runners = runner_files()
    out = {}
    for task in task_ids():
        if task in NOT_RESPONSE_KEYS:
            continue
        if task in SUPPLEMENT:
            out[task] = {"key": SUPPLEMENT[task][0], "source": "supplement: " + SUPPLEMENT[task][1], "runner": runners.get(task)}
            continue
        block = metadata_block(metadata, task)
        keys = re.findall(r'responseButtons: pairButtons\("([^"]+)"', block) + re.findall(r'responseButtons: \[\s*\{ key: "([^"]+)"', block)
        keys = [key for key in keys if re.fullmatch(r"[A-Za-z0-9]", key)]
        if keys:
            out[task] = {"key": SCRIPTED.get(task, {}).get("key", keys[0].lower()), "source": "responseButtons", "runner": runners.get(task)}
            continue
        runner = runners.get(task)
        if not runner:
            continue
        source = read_source(runner)
        tokens = []
        helpers = helper_sources(source)
        for text in [source] + helpers:
            for line in text.splitlines():
                stripped = line.strip()
                if stripped.startswith("//") or stripped.startswith("*"):
                    continue
                if HANDLING.search(line):
                    tokens += [token_to_key(token) for token in KEY_LITERAL.findall(line)]
        tokens = list(dict.fromkeys(tokens))
        if not [key for key in tokens if key != "Space"] and any("codeFirst" in text for text in [source] + helpers):
            # the codeFirst runners read the digit row by its physical key
            tokens = ["1"] + tokens
        if not tokens:
            continue
        ranked = sorted(tokens, key=lambda key: (key not in ("f", "j"), key == "Space", not key.isalpha(), tokens.index(key)))
        out[task] = {"key": SCRIPTED.get(task, {}).get("key", ranked[0]), "source": "runner key handling", "runner": runner, "tokens": tokens[:8]}
    return out


def keys_users():
    """{task: runner} of every runner that uses src/lib/keys.ts (directly or through a shared helper)."""
    return {task: runner for task, runner in runner_files().items() if uses_keys(read_source(runner))}


def mutation_times(page, since, limit):
    return page.evaluate("([since, limit]) => window.__smokeMutations.filter((t) => t > since && t - since <= limit).map((t) => t - since)", [since, limit])


def wait_still(page, quiet_ms=QUIET_MS, limit_ms=8000):
    """Waits until quiet_ms have passed since the last mutation (polled every 40 ms, so the still window ends at a
    fixed time after the last change, not up to a whole window later); True, or False when the page never gets still
    within limit_ms."""
    armed = page.evaluate(WATCH_JS)
    started = time.time()
    while (time.time() - started) * 1000 < limit_ms:
        page.wait_for_timeout(40)
        since = page.evaluate("(armed) => performance.now() - Math.max(armed, ...window.__smokeMutations)", armed)
        if since >= quiet_ms:
            return True
    return False


def controlled_screen(page):
    """The still window and then the control window without a press: (True, label) when both passed, else (False,
    reason) with reason "never still" or "control moved (...)"."""
    if not wait_still(page):
        return False, "never still"
    control_at = page.evaluate(WATCH_JS)
    page.wait_for_timeout(CONTROL_MS)
    moved = mutation_times(page, control_at, CONTROL_MS * 10)
    if moved:
        return False, f"control moved ({len(moved)} mutations in {CONTROL_MS} ms without a press)"
    return True, f"still {QUIET_MS} ms, then {CONTROL_MS} ms without a press unchanged"


def press_keys(page, keys):
    """Presses one key or a "+" pair; returns the performance.now() of the last press (the watcher re-armed first)."""
    pressed_at = page.evaluate(WATCH_JS)
    for index, name in enumerate(keys.split("+")):
        if index:
            page.wait_for_timeout(120)
            pressed_at = page.evaluate("() => performance.now()")
        page.keyboard.press(name)
    return pressed_at


def dispatch_altgr(page, step):
    page.evaluate("""(init) => {
      const target = document.activeElement || document.body
      for (const type of ['keydown', 'keyup']) {
        const event = new KeyboardEvent(type, { bubbles: true, cancelable: true, key: init.key, code: init.code })
        Object.defineProperty(event, 'getModifierState', { value: (name) => name === 'AltGraph' })
        target.dispatchEvent(event)
      }
    }""", step)


def judge(page, pressed_at):
    """(verdict, ms): "accepted" when the first mutation after the press comes within LATENCY_MS, "late" when it
    comes later within ACCEPT_MS, "none" when nothing changes."""
    page.wait_for_timeout(ACCEPT_MS)
    times = mutation_times(page, pressed_at, ACCEPT_MS)
    if not times:
        return "none", None
    first = round(times[0])
    return ("accepted" if first <= LATENCY_MS else "late"), first


def stimulus_onset(page, selector, limit_ms=15000):
    """Waits until the selector is absent and then present again (a fresh stimulus); True when it appeared."""
    try:
        page.wait_for_function("(sel) => document.querySelector(sel) === null", arg=selector, timeout=limit_ms, polling=10)
        page.wait_for_function("(sel) => document.querySelector(sel) !== null", arg=selector, timeout=limit_ms, polling=10)
        return True
    except Exception:
        return False


def signal_change(page, selector, presses):
    """Arms the signal on the selector, sends presses (a callable), waits ACCEPT_MS; returns (verdict, ms)."""
    started = page.evaluate(SIGNAL_JS, [selector, None])["at"]
    presses()
    page.wait_for_timeout(ACCEPT_MS)
    at = page.evaluate("() => window.__smokeSignalAt")
    if at is None:
        return "none", None
    ms = round(max(0, at - started))
    return ("accepted" if ms <= LATENCY_MS else "late"), ms


def altgr_stimulus_phase(page, step, record):
    """AltGr on a timed trial: dispatched CONTROL_MS after a fresh stimulus appeared (which must still be there:
    the control), judged by the stimulus leaving; then, for expect "ignored", the real key must make it leave."""
    selector = step["stimulus"]
    for _ in range(6):
        if not stimulus_onset(page, selector):
            record["altgr"].append({"screen": "no fresh stimulus " + selector})
            return
        page.evaluate(SIGNAL_JS, [selector, None])
        page.wait_for_timeout(CONTROL_MS)
        if page.evaluate("() => window.__smokeSignalAt") is not None:
            record["altgr"].append({"screen": "control moved: the stimulus left without a press"})
            continue
        verdict, ms = signal_change(page, selector, lambda: dispatch_altgr(page, step))
        entry = {"key": step["key"], "code": step["code"], "controlled": True, "altgr": verdict, "altgrMs": ms, "real": None, "realMs": None}
        record["altgr"].append(entry)
        if verdict == "accepted":
            return
        if verdict == "late" or step["expect"] == "taken":
            continue
        entry["real"], entry["realMs"] = signal_change(page, selector, lambda: page.keyboard.press(step["real"]))
        if entry["real"] == "accepted":
            return


def altgr_phase(page, step, record):
    """After the runner took a real key: on the next screens that pass the still and control windows an AltGr press
    is dispatched. expect "ignored": it must change nothing and the real key pressed right after must be taken;
    expect "taken": it must be taken within LATENCY_MS. Up to six screens."""
    record["altgr"] = []
    if step.get("stimulus"):
        altgr_stimulus_phase(page, step, record)
        return
    for _ in range(6):
        ok, reason = controlled_screen(page)
        if not ok:
            record["altgr"].append({"screen": reason})
            continue
        before = page.evaluate(WATCH_JS)
        dispatch_altgr(page, step)
        verdict, ms = judge(page, before)
        entry = {"key": step["key"], "code": step["code"], "controlled": True, "altgr": verdict, "altgrMs": ms, "real": None, "realMs": None}
        record["altgr"].append(entry)
        if verdict == "accepted":
            # taken: the expected outcome for a hybrid, a failure otherwise; either way the verdict is settled
            return
        if verdict == "late" or step["expect"] == "taken":
            # a change 100-250 ms after the dispatch is not attributable; try the next screen
            continue
        # the page stayed unchanged for ACCEPT_MS after the AltGr press (a second control): now the real key
        pressed_at = press_keys(page, step["real"])
        entry["real"], entry["realMs"] = judge(page, pressed_at)
        if entry["real"] == "accepted":
            return
        if entry["real"] == "none":
            # not a response screen (a pause or feedback screen): move on as the generic driver does
            advance_screen(page, Labels(record["locale"]))


def altgr_verdict(record, expect):
    """(ok, summary). expect "ignored": ok when one controlled AltGr press changed nothing and the real key was then
    taken, and no controlled AltGr press was taken. expect "taken": ok when a controlled AltGr press was taken."""
    steps = [step for step in record.get("altgr") or [] if step.get("controlled")]
    taken = [step for step in steps if step["altgr"] == "accepted"]
    if expect == "taken":
        return bool(taken), f"{len(taken)} controlled AltGr press(es) taken"
    proven = [step for step in steps if step["altgr"] == "none" and step["real"] == "accepted"]
    return bool(proven) and not taken, f"{len(proven)} ignored then real key taken, {len(taken)} taken"


def drive_step(page, record, step):
    """One "drive" step of a SCRIPTED task (see SCRIPTED): a click on an armed button, or the same key on every
    question screen until the next screen comes."""
    kind = step[0]
    if kind == "click":
        selector, wait_ms = step[1], (step[2] if len(step) > 2 else 20000)
        page.wait_for_selector(selector, state="visible", timeout=wait_ms)
        page.wait_for_timeout(ARM_WAIT_MS)
        page.locator(selector).first.click(timeout=10000)
        record["steps"].append("click " + selector)
        page.wait_for_timeout(300)
        return
    if kind == "submit":
        cue, key, until = step[1], step[2], step[3]
        wait_ms = step[4] if len(step) > 4 else 20000
        either = f"{cue}, {until}"
        presses = 0
        for _ in range(60):
            page.wait_for_selector(either, state="attached", timeout=wait_ms)
            if page.locator(until).count() > 0:
                record["steps"].append(f"{key} on {presses} question(s)")
                return
            page.wait_for_timeout(ARM_WAIT_MS)
            if page.locator(cue).count() > 0:
                page.keyboard.press(key)
                presses += 1
            # the question leaves (or its time runs out) before the next is looked for
            try:
                page.wait_for_selector(cue, state="detached", timeout=10000)
            except Exception:
                pass
        raise RuntimeError(f"submit: {until} did not appear after 60 questions")
    raise ValueError("unknown drive step " + str(kind))


def run_scripted(page, labels, record, spec):
    """Drives a SCRIPTED task to its response screen and judges the press by its signal."""
    for _ in range(3 if spec.get("advance") else 0):
        advance = [(text, button) for text, button in card_buttons(page, labels) if text in labels.advance]
        if advance:
            press_button(advance[0][1], False)
            record["steps"].append("button:" + advance[0][0][:30])
            page.wait_for_timeout(900)
    for selector in spec.get("clicks", []):
        page.locator(selector).first.click(timeout=10000)
        record["steps"].append("click " + selector)
        page.wait_for_timeout(600)
    for step in spec.get("drive", []):
        drive_step(page, record, step)
    signal = spec["signal"]
    selector, attribute = (spec["ready"], None) if signal == "gone" else signal
    for attempt in range(4):
        page.wait_for_selector(spec["ready"], timeout=spec.get("wait_ms", 20000) if attempt == 0 else 20000)
        # control: the signal keeps its value for CONTROL_MS without a press
        page.evaluate(SIGNAL_JS, [selector, attribute])
        page.wait_for_timeout(CONTROL_MS)
        if page.evaluate("() => window.__smokeSignalAt") is not None or page.locator(spec["ready"]).count() == 0:
            record["steps"].append("control moved: the signal changed without a press")
            record["reason"] = "control moved"
            continue
        last = page.evaluate(SIGNAL_JS, [selector, attribute])["at"]
        for index, name in enumerate(record["key"].split("+")):
            if index:
                page.wait_for_timeout(120)
                last = page.evaluate("() => performance.now()")
            page.keyboard.press(name)
        page.wait_for_timeout(ACCEPT_MS)
        at = page.evaluate("() => window.__smokeSignalAt")
        if at is None:
            record["steps"].append(f"press {record['key']}: signal unchanged")
            record["reason"] = "signal unchanged after the press"
            continue
        ms = round(max(0, at - last))
        if ms <= LATENCY_MS:
            record["accepted"] = True
            record["ms"] = ms
            record["control"] = f"signal held {CONTROL_MS} ms without a press"
            record["reason"] = None
            record["steps"].append(f"press {record['key']}: accepted (signal changed)")
            return
        record["steps"].append(f"press {record['key']}: late signal ({ms} ms)")
        record["reason"] = f"late signal ({ms} ms)"


def advance_screen(page, labels):
    """The card's only button, else Space; returns the step label."""
    others = card_buttons(page, labels)
    if len(others) == 1:
        press_button(others[0][1], False)
        step = "only:" + others[0][0][:30]
    else:
        page.keyboard.press("Space")
        step = "space"
    page.wait_for_timeout(900)
    return step


def run_generic(page, labels, record):
    never_still = 0
    for _ in range(10):
        advance = [(text, button) for text, button in card_buttons(page, labels) if text in labels.advance]
        if advance:
            press_button(advance[0][1], False)
            record["steps"].append("button:" + advance[0][0][:30])
            page.wait_for_timeout(900)
            continue
        ok, reason = controlled_screen(page)
        if not ok:
            record["steps"].append(reason)
            record["reason"] = reason
            if reason == "never still":
                never_still += 1
                if never_still >= 2:
                    record["reason"] = "never still: not testable (needs a SCRIPTED entry)"
                    return
            continue
        never_still = 0
        pressed_at = press_keys(page, record["key"])
        verdict, ms = judge(page, pressed_at)
        if verdict == "accepted":
            record["accepted"] = True
            record["ms"] = ms
            record["control"] = reason
            record["reason"] = None
            record["steps"].append(f"press {record['key']}: accepted")
            return
        if verdict == "late":
            # a change 100-250 ms after the press: a timer, not a proven response; test the next screen
            record["steps"].append(f"press {record['key']}: late change ({ms} ms)")
            record["reason"] = f"late change ({ms} ms)"
            continue
        record["steps"].append(f"press {record['key']}: no change")
        record["reason"] = "no change on any screen tried"
        record["steps"].append(advance_screen(page, labels))


def run_task(job):
    from playwright.sync_api import sync_playwright

    base, locale, task, key = job["base"], job["locale"], job["task"], job["key"]
    set_latency(job.get("latencyMs", LATENCY_MS))
    labels = Labels(locale)
    record = {"task": task, "locale": locale, "key": key, "accepted": False, "ms": None, "control": None, "reason": None,
              "scripted": task in SCRIPTED, "knownUndriven": task in KNOWN_UNDRIVEN, "steps": [], "errors": []}
    if job.get("altgr"):
        record["altgr"] = []
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        context = new_context(browser, locale, 1280, 800, False)
        page = context.new_page()
        page.on("pageerror", lambda e: record["errors"].append("pageerror: " + str(e)[:160]))
        try:
            page.goto(f"{base}/{locale}/try/{task}", wait_until="networkidle", timeout=45000)
            page.wait_for_timeout(500)
            start = find_button(page, labels, labels.get("pages.try.intro.startButton"))
            if start is None:
                raise RuntimeError("no start button")
            press_button(start, False)
            page.wait_for_timeout(1000)
            if task in SCRIPTED:
                run_scripted(page, labels, record, SCRIPTED[task])
            else:
                run_generic(page, labels, record)
            if job.get("altgr") and record["accepted"]:
                altgr_phase(page, job["altgr"], record)
        except Exception as error:
            record["errors"].append("driver: " + str(error).splitlines()[0][:200])
            record["reason"] = record["reason"] or "driver error"
        context.close()
        browser.close()
    return record


def run_jobs(jobs, workers):
    if workers <= 1:
        return [run_task(job) for job in jobs]
    with multiprocessing.Pool(workers) as pool:
        return pool.map(run_task, jobs, chunksize=1)


LATENCY_BUCKETS = [(0, 20), (21, 40), (41, 60), (61, 80), (81, 100)]


def latency_buckets():
    """The buckets of the latency table, with one more up to the limit when --latency-ms raises it above 100 ms."""
    return LATENCY_BUCKETS + ([(101, LATENCY_MS)] if LATENCY_MS > 100 else [])


def latency_summary(records):
    values = sorted(record["ms"] for record in records if record["accepted"] and record["ms"] is not None)
    if not values:
        return {"n": 0}
    buckets = {f"{low}-{high}": sum(1 for value in values if low <= value <= high) for low, high in latency_buckets()}
    return {"n": len(values), "min": values[0], "median": statistics.median(values), "max": values[-1], "buckets": buckets}


def print_list(runners):
    for task, info in runners.items():
        flags = (" (scripted)" if task in SCRIPTED else "") + (" (known undriven)" if task in KNOWN_UNDRIVEN else "")
        print(f"{task}\t{info['key']}\t{info['source']}\t{info['runner']}{flags}")
    undriven = sum(1 for task in runners if task in KNOWN_UNDRIVEN)
    print(f"{len(runners)} runners with response keys ({len(runners) - undriven} gated, {undriven} known undriven)")
    users = keys_users()
    missing = sorted(task for task in users if task not in runners)
    extra = sorted(task for task in runners if task not in users)
    print(f"\nRunners that use src/lib/keys.ts: {len(users)}; {len(users) - len(missing)} of them in the smoke list")
    print("keys.ts users the smoke does not press:")
    for task in missing:
        print(f"  {task}\t{users[task]}\t{NOT_RESPONSE_KEYS.get(task, 'no response-key token in the runner or its helpers (navigation, rating scale or text entry)')}")
    print("in the smoke list without a keys.ts import of their own:")
    for task in extra:
        print(f"  {task}\t{runners[task]['runner']}\t{runners[task]['source']}")


def main():
    parser = argparse.ArgumentParser(description="One real response key per runner and locale (release gate).")
    parser.add_argument("--base", help="the running build, e.g. http://localhost:3000")
    parser.add_argument("--out", help="output folder (results.json, table.md)")
    parser.add_argument("--locales", default="en,de")
    parser.add_argument("--tasks", default="", help="comma-separated subset of the derived runner list")
    parser.add_argument("--no-altgr", action="store_true", help="skip the AltGr checks")
    parser.add_argument("--workers", type=int, default=4)
    parser.add_argument("--list", action="store_true", help="print the derived runner list and the keys.ts comparison and exit")
    parser.add_argument("--latency-ms", type=int, default=LATENCY_MS, help="a press counts when the first change follows within this many ms (default 100)")
    args = parser.parse_args()
    if args.latency_ms <= 0:
        parser.error("--latency-ms must be positive")
    set_latency(args.latency_ms)
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8", errors="replace", line_buffering=True)
    runners = derive_runners()
    if args.list:
        print_list(runners)
        return
    if not args.base or not args.out:
        parser.error("--base and --out are required")
    os.makedirs(args.out, exist_ok=True)
    selected = [task for task in args.tasks.split(",") if task] or list(runners)
    unknown = [task for task in selected if task not in runners]
    if unknown:
        parser.error("not in the derived runner list: " + ", ".join(unknown))
    locales = [code for code in args.locales.split(",") if code]
    jobs = [{"base": args.base, "locale": locale, "task": task, "key": runners[task]["key"], "latencyMs": LATENCY_MS} for locale in locales for task in selected]
    if not args.no_altgr:
        jobs += [{"base": args.base, "locale": locale, "task": task, "key": runners[task]["key"], "altgr": step, "latencyMs": LATENCY_MS} for locale in locales for task, step in ALTGR_STEPS.items() if task in selected]
    started = time.time()
    records = run_jobs(jobs, args.workers)
    plain = [record for record in records if "altgr" not in record]
    altgr = [record for record in records if "altgr" in record]
    gated = [record for record in plain if not record["knownUndriven"]]
    failed = [record for record in gated if not record["accepted"]]
    undriven = [record for record in plain if record["knownUndriven"]]
    altgr_failed = [record for record in altgr if not record["accepted"] or not altgr_verdict(record, ALTGR_STEPS[record["task"]]["expect"])[0]]
    latency = {locale: latency_summary([record for record in gated if record["locale"] == locale]) for locale in locales}
    results = {"base": args.base, "locales": locales, "runners": runners, "seconds": round(time.time() - started),
               "windows": {"quietMs": QUIET_MS, "controlMs": CONTROL_MS, "acceptMs": ACCEPT_MS, "latencyMs": LATENCY_MS},
               "latency": latency, "records": records,
               "notAccepted": [f"{r['locale']} {r['task']}: {r['reason']}" for r in failed],
               "knownUndriven": [f"{r['locale']} {r['task']}: {'accepted' if r['accepted'] else r['reason']}" for r in undriven],
               "altgrProblems": [f"{r['locale']} {r['task']}" for r in altgr_failed]}
    with io.open(os.path.join(args.out, "results.json"), "w", encoding="utf-8") as handle:
        json.dump(results, handle, ensure_ascii=False, indent=1)
    gated_count = len([task for task in selected if task not in KNOWN_UNDRIVEN])
    lines = ["# Key-press smoke", "", f"Base {args.base}; locales {', '.join(locales)}; {len(selected)} runners ({gated_count} gated). "
             f"Windows: still {QUIET_MS} ms, control {CONTROL_MS} ms without a press, accepted when the first change follows the press within {LATENCY_MS} ms.", ""]
    buckets = latency_buckets()
    lines += ["## Latency of the accepted presses (ms)", "", "| locale | n | min | median | max | " + " | ".join(f"{low}-{high}" for low, high in buckets) + " |", "|" + "---|" * (4 + len(buckets) + 1)]
    for locale in locales:
        summary = latency[locale]
        if summary["n"]:
            lines.append(f"| {locale} | {summary['n']} | {summary['min']} | {summary['median']} | {summary['max']} | " + " | ".join(str(count) for count in summary["buckets"].values()) + " |")
        else:
            lines.append(f"| {locale} | 0 | - | - | - | " + " | ".join("-" for _ in buckets) + " |")
    lines += ["", "## Gated runners", "", "| task | locale | key | accepted | ms | path |", "|---|---|---|---|---|---|"]

    def row(record):
        path = " > ".join(record["steps"])[:140].replace("|", "/")
        note = (" " + record["errors"][0][:80]) if record["errors"] else ""
        return f"| {record['task']}{' (scripted)' if record['scripted'] else ''} | {record['locale']} | {record['key']} | {'yes' if record['accepted'] else 'NO'} | {record['ms'] if record['accepted'] else '-'} | {path}{note} |"

    for record in sorted(gated, key=lambda r: (r["task"], locales.index(r["locale"]))):
        lines.append(row(record))
    if undriven:
        lines += ["", "## Known undriven (not a gate failure; key path covered by the keys.ts unit oracle)", "", "| task | locale | key | accepted | ms | path |", "|---|---|---|---|---|---|"]
        for record in sorted(undriven, key=lambda r: (r["task"], locales.index(r["locale"]))):
            lines.append(row(record))
        lines += [""] + [f"- {task}: {reason}" for task, reason in KNOWN_UNDRIVEN.items() if task in selected]
    if altgr:
        lines += ["", "## AltGr presses", "", "| task | locale | dispatched | expected | screens tried | verdict |", "|---|---|---|---|---|---|"]
        for record in altgr:
            step = ALTGR_STEPS[record["task"]]
            ok, summary = altgr_verdict(record, step["expect"])
            tried = " / ".join(s["screen"] if "screen" in s else f"altgr {s['altgr']}" + (f", real {s['real']}" if s["real"] else "") for s in record.get("altgr") or [])
            tried = tried or ("the real key was not taken first" if not record["accepted"] else "-")
            lines.append(f"| {record['task']} | {record['locale']} | {step['key']} on {step['code']} + AltGraph | {step['expect']} | {tried[:160]} | {'ok' if ok and record['accepted'] else 'PROBLEM'} ({summary}) |")
    with io.open(os.path.join(args.out, "table.md"), "w", encoding="utf-8", newline="\n") as handle:
        handle.write("\n".join(lines) + "\n")
    print(f"{len(gated)} gated presses, not accepted: {len(failed)}; known undriven: {len(undriven)} "
          f"({sum(1 for r in undriven if r['accepted'])} accepted); AltGr problems: {len(altgr_failed)}; {results['seconds']} s")
    for locale in locales:
        print(f"latency {locale}: {latency[locale]}")
    sys.exit(1 if failed or altgr_failed else 0)


if __name__ == "__main__":
    main()
