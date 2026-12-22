"""Layout sweep (v0.22.0): every page and every task runner in several locales and viewports, failing where a
locale breaks the layout that English keeps intact. A release gate run by hand against a running build; not part
of npm test. See scripts/sweep/README.md.

    python scripts/sweep/layout_sweep.py --base http://localhost:3000 --out sweep-out
    python scripts/sweep/layout_sweep.py --base http://localhost:3000 --out sweep-out --locales en,de --tasks stroop_short,flanker

The locales run in the order given (default en, de, fr-XA); the first one is the baseline. A page fails in a later
locale when one of these rules is broken there by a finding the baseline does not have at the same page and viewport
(findings are compared one by one: the element without its text, the console message, the key; not rule by rule):

  1  the page scrolls sideways (documentElement.scrollWidth > innerWidth + 1)
  2  a visible element crosses the left or right viewport edge by more than 1 px (elements wholly off canvas skipped)
  3  clipped text: the closing pseudo bracket of a text lies outside its nearest overflow-hidden/clip ancestor, or an
     element with text-overflow: ellipsis or line-clamp overflows its box
  4  a raw message key is visible, or the console reports a missing message
  5  the "too small" notice of the task stage, the room gate or a runner's own room message shows
  6  a touch-rail label is wider than its rail
  7  the projector reports a fit overflow or a truncated title
  8  page errors or console errors

Driver errors are never compared away: a start or advance step that cannot be done, or a task runner whose screen
never changes (the start press changed nothing, or no advance step changed the runner's first screen), is a failure
in every locale, the baseline included, because the page was not swept. Every step records whether it changed the
page (a fingerprint of the main element's text and element skeleton); results.json keeps the step list. When Space
changes nothing in a runner, the task's first response key (as the key-press smoke derives it) is pressed instead; on
a choice screen the first option is picked and the button it enables pressed; on a question with several plain
buttons (yes / no) the first one.

Known noise (KNOWN_NOISE, dropped before the comparison): host names that the raw-key pattern would read as a key
(stats.classperiment.com), and a missing media file on the teach page of a local build without the media folder.

Coverage warning (not a failure, pseudo locale only): visible runs of two or more ASCII words inside the runner card
that carry no pseudo bracket, i.e. text that bypasses the messages and the runtime copy.

Buttons are found by their labels in messages/<locale>.json of the swept locale. For the pseudo locale (fr-XA,
which has no messages file of its own) a button's visible text is reverted with depseudo() (brackets, padding
syllables and accents stripped) and compared with the English label.

Known findings (scripts/sweep/known-findings.json, owner decision 27; known_findings.py): a new finding (one rule on
one page, viewport and locale, with every element that breaks it) that an entry of the list covers (locale, page,
viewport and rule equal, and the entry's detail inside the detail of one of those elements) is reported in its own
section "Known findings (Batch 8)" and does not fail the run; an entry that did not occur although the run swept its
locale, page and viewport against the English baseline is reported as resolved (remove it from the list), also
without failing. --known names another list, --no-known ignores it.

A page that fails is run once more before it is reported (timing). Writes <out>/results.json, <out>/table.md and
screenshots under <out>/<locale>/ (per page and viewport the step with the largest overflow, the earliest on a tie).
Exit 1 on a failure (a finding that is not a known one) or a driver error in any locale.
"""
import hashlib
import argparse
import io
import json
import multiprocessing
import os
import re
import sys
import time
import urllib.error
import urllib.request

from keypress_smoke import derive_runners
from known_findings import KNOWN_FINDINGS_FILE, load_known, masked_by_baseline, resolved_entries, split_findings, summarize
from sweep_common import DESKTOP_UA, PHONE_UA, PSEUDO_LOCALES, ROOT, Labels, card_buttons, find_button, new_context, press_button, read_json

VIEWPORTS = {
    "390x844": {"width": 390, "height": 844, "touch": True},
    "336x740": {"width": 336, "height": 740, "touch": True},
    "320x700": {"width": 320, "height": 700, "touch": True},
    "1280x800": {"width": 1280, "height": 800, "touch": False},
    "1280x720": {"width": 1280, "height": 720, "touch": False},
    "1920x1080": {"width": 1920, "height": 1080, "touch": False},
}
# a task whose runner asks for landscape at 390x844 is also swept here
LANDSCAPE = {"844x390": {"width": 844, "height": 390, "touch": True}}
STATIC_PAGES = ["", "/try", "/news", "/teach", "/accessibility", "/privacy"]
RAW_KEY = re.compile(r"\b[a-z]+(\.[A-Za-z0-9_]+){2,}\b")
# known noise, dropped before the comparison: a host name read as a key; the teach page's media files, which a local
# build does not serve (the console then reports a 404 resource)
HOST_NAME = re.compile(r"\.(?:com|org|net|de|eu|io|ai)$")
KNOWN_NOISE = [("static:/teach", re.compile(r"status of 404"))]
LOCALE_SEGMENT = re.compile(r"/(?:[a-z]{2}(?:-[A-Za-z]{2})?)(?=/|$)")
# a cheap fingerprint of what the page shows: the main element's text and its element skeleton (tag, class and data
# attributes; no style, so an animation alone does not count as a change)
FINGERPRINT_JS = r"""
() => {
  const main = document.querySelector('main') || document.body
  const parts = [main.innerText]
  for (const el of main.querySelectorAll('*')) {
    const data = [...el.attributes].filter((a) => a.name.startsWith('data-') || a.name === 'disabled' || a.name === 'hidden').map((a) => a.name + '=' + a.value).join(',')
    parts.push(el.tagName + '.' + (el.getAttribute('class') || '') + '[' + data + ']')
  }
  return parts.join('\n')
}
"""

MEASURE_JS = r"""
() => {
  const vw = window.innerWidth
  const sw = document.documentElement.scrollWidth
  const visible = (el) => {
    const cs = getComputedStyle(el)
    if (cs.visibility === 'hidden' || cs.display === 'none' || cs.opacity === '0') return false
    // the content of a closed <details> keeps its boxes but is not shown (its summary is)
    const closed = el.closest('details:not([open])')
    if (closed && !el.closest('summary')) return false
    const r = el.getBoundingClientRect()
    for (let a = el; a; a = a.parentElement) {
      const as = getComputedStyle(a)
      if (a.classList.contains('sr-only') || (as.clip && as.clip !== 'auto')) return false
      // the content of a closed disclosure: an ancestor that clips to (almost) nothing, or a box wholly outside
      // the ancestor that clips it, is not seen
      if (a !== el && (/hidden|clip/.test(as.overflowX) || /hidden|clip/.test(as.overflowY))) {
        const q = a.getBoundingClientRect()
        if (q.height < 2 || q.width < 2) return false
        if (r.bottom <= q.top || r.top >= q.bottom || r.right <= q.left || r.left >= q.right) return false
      }
    }
    return true
  }
  // the element without its text: the same element in every locale (the key of the per-finding comparison)
  const sig = (el) => {
    let s = el.tagName.toLowerCase()
    const data = [...el.attributes].filter((a) => a.name.startsWith('data-') && a.name !== 'data-state').map((a) => a.name).slice(0, 2)
    if (data.length) s += '[' + data.join('][') + ']'
    const cls = (el.getAttribute('class') || '').split(/\s+/).filter(Boolean).slice(0, 3).join('.')
    if (cls) s += '.' + cls
    return s
  }
  const desc = (el) => {
    const s = sig(el)
    const t = (el.innerText || el.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 40)
    return t ? s + ' "' + t + '"' : s
  }
  // rule 2: elements crossing the viewport edge
  const edge = []
  for (const el of document.querySelectorAll('body *')) {
    const r = el.getBoundingClientRect()
    if (r.width < 2 || r.height < 2) continue
    if (r.right <= 0 || r.left >= vw) continue
    const over = Math.max(r.right - vw, -r.left)
    if (over <= 1 || !visible(el)) continue
    let d = 0
    for (let p = el; p; p = p.parentElement) d++
    edge.push({ over: Math.round(over * 10) / 10, el: desc(el), key: sig(el), depth: d })
  }
  edge.sort((a, b) => b.over - a.over || b.depth - a.depth)
  // rule 3: clipped text
  const clipped = []
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node.nodeValue
    const at = text.lastIndexOf('⟧')
    if (at < 0 || !node.parentElement || !visible(node.parentElement)) continue
    const range = document.createRange()
    range.setStart(node, at)
    range.setEnd(node, at + 1)
    const r = range.getBoundingClientRect()
    if (r.width === 0 && r.height === 0) continue
    for (let a = node.parentElement; a && a !== document.body; a = a.parentElement) {
      const cs = getComputedStyle(a)
      const clips = /hidden|clip/.test(cs.overflowX) || /hidden|clip/.test(cs.overflowY)
      if (!clips) continue
      const q = a.getBoundingClientRect()
      // the text must start inside the box (a text wholly outside it is hidden, not cut)
      const open = text.indexOf('⟦')
      const head = document.createRange()
      head.setStart(node, Math.max(open, 0))
      head.setEnd(node, Math.max(open, 0) + 1)
      const h = head.getBoundingClientRect()
      const startsInside = h.right > q.left && h.left < q.right && h.bottom > q.top && h.top < q.bottom
      if (startsInside && (r.right > q.right + 1 || r.left < q.left - 1 || r.bottom > q.bottom + 1 || r.top < q.top - 1)) {
        clipped.push({ kind: 'bracket', el: desc(node.parentElement), box: desc(a), key: 'bracket ' + sig(node.parentElement) + ' in ' + sig(a) })
      }
      break
    }
  }
  for (const el of document.querySelectorAll('body *')) {
    const cs = getComputedStyle(el)
    const ellipsis = cs.textOverflow === 'ellipsis'
    const clamp = cs.webkitLineClamp && cs.webkitLineClamp !== 'none'
    if (!ellipsis && !clamp) continue
    if (!visible(el) || el.clientWidth === 0) continue
    if ((ellipsis && el.scrollWidth > el.clientWidth + 1) || (clamp && el.scrollHeight > el.clientHeight + 1)) clipped.push({ kind: ellipsis ? 'ellipsis' : 'line-clamp', el: desc(el), key: (ellipsis ? 'ellipsis ' : 'line-clamp ') + sig(el) })
  }
  // rule 5: the stage's too-small notice and the room gate
  // (the cancellation task and schema scene memory have room messages of their own)
  const gate = document.querySelector('[data-stage-fit-notice]') ? 'stage-fit-notice' : document.querySelector('[data-space-gate]') ? 'space-gate' : document.querySelector('[data-ct-room], [data-scm-size-message]') ? 'room-notice' : ''
  // rule 6: touch-rail labels
  const rails = []
  for (const button of document.querySelectorAll('button.rounded-\\[24px\\]')) {
    const box = button.querySelector('div')
    const label = box && box.querySelector('span')
    if (!label || !visible(button)) continue
    const b = button.getBoundingClientRect()
    const l = label.getBoundingClientRect()
    if (l.width > b.width + 1 || label.scrollWidth > box.clientWidth + 1 || l.left < b.left - 1 || l.right > b.right + 1) rails.push({ el: desc(button), key: sig(button), label: Math.round(l.width), rail: Math.round(b.width) })
  }
  // rule 7: the projector's own fit markers
  const projector = []
  if (document.querySelector('[data-projector-fit-overflow]')) projector.push('fit-overflow')
  if (document.querySelector('[data-projector-title-truncated="true"]')) projector.push('title-truncated')
  // coverage: ASCII word runs without a pseudo bracket inside the runner card
  const card = document.querySelector('.rounded-\\[28px\\]')
  const cardText = card ? card.innerText : ''
  return { vw, sw, hscroll: sw > vw + 1, edge: edge.slice(0, 6), edgeCount: edge.length, clipped: clipped.slice(0, 6), clippedCount: clipped.length, gate, rails, projector, text: document.body.innerText, cardText }
}
"""


def fingerprint(page):
    return hashlib.sha1(page.evaluate(FINGERPRINT_JS).encode("utf-8")).hexdigest()[:12]


# the options of a choice screen (scenario questions, choice cards, selectable cards)
CHOICE_OPTION = "main [role='radio']:visible, main input[type='radio']:visible, main [role='checkbox']:visible, main input[type='checkbox']:visible, main button[aria-pressed='false']:visible"


def _attribute(locator, name):
    """An attribute of a button that a timed runner may have re-rendered away: None instead of a 30 s wait."""
    try:
        return locator.get_attribute(name, timeout=500)
    except Exception:
        return None


def choose_option(page, labels, touch):
    """A choice screen: picks the first option and presses the button the choice enabled (else a start-like one).
    Returns the step label, or None when the screen has no options."""
    option = page.locator(CHOICE_OPTION).first
    if not option.count():
        return None
    before = {text for text, _ in card_buttons(page, labels)}
    if not press_button(option, touch):
        return None
    page.wait_for_timeout(300)
    after = [(text, button) for text, button in card_buttons(page, labels) if _attribute(button, "role") not in ("radio", "checkbox") and _attribute(button, "aria-pressed") is None]
    target = [item for item in after if item[0] not in before] or [item for item in after if item[0] in labels.advance]
    if target and press_button(target[0][1], touch):
        return "choice+" + target[0][0][:24]
    return "choice"


def advance(page, labels, touch, response_key=None):
    """One advance step in a runner: a start-like button, else the only button of the card, else Space; when Space
    changes nothing, the task's first response key, else (a choice screen) the first option and the button it
    enables, else the first of the card's buttons."""
    candidates = card_buttons(page, labels)
    for text, button in candidates:
        if text in labels.advance and press_button(button, touch):
            return "button:" + text[:30]
    if len(candidates) == 1 and press_button(candidates[0][1], touch):
        return "only:" + candidates[0][0][:30]
    before = fingerprint(page)
    page.keyboard.press("Space")
    page.wait_for_timeout(600)
    if fingerprint(page) != before:
        return "space"
    how = "space"
    if response_key and response_key != "Space":
        for name in response_key.split("+"):
            page.keyboard.press(name)
            page.wait_for_timeout(120)
        page.wait_for_timeout(480)
        if fingerprint(page) != before:
            return "space+key:" + response_key
        how = "space+key:" + response_key
    chosen = choose_option(page, labels, touch)
    if chosen:
        return how + "+" + chosen
    # a question answered by one of several plain buttons (yes / no): the first one
    candidates = card_buttons(page, labels)
    if candidates and press_button(candidates[0][1], touch):
        return how + "+first:" + candidates[0][0][:24]
    return how


def open_context(browser, locale, viewport):
    spec = VIEWPORTS.get(viewport) or LANDSCAPE[viewport]
    return new_context(browser, locale, spec["width"], spec["height"], spec["touch"]), spec["touch"]


def measure(page, step, console):
    data = page.evaluate(MEASURE_JS)
    data["step"] = step
    data["rawKeys"] = sorted(set(m.group(0) for m in RAW_KEY.finditer(data.pop("text"))))[:8]
    card_text = data.pop("cardText")
    stripped = re.sub(r"⟦[^⟧]*⟧", " ", card_text, flags=re.S)
    data["uncovered"] = sorted(set(m.group(0) for m in re.finditer(r"\b[A-Za-z]{2,}(?:[ \t]+[A-Za-z]{2,})+\b", stripped)))[:5]
    data["console"] = list(console)
    return data


def worst_index(steps):
    # the earliest step on a tie, so the label names the first screen that shows the problem
    return max(range(len(steps)), key=lambda i: (max([e["over"] for e in steps[i]["edge"]] or [0]), int(steps[i]["hscroll"]), steps[i]["clippedCount"], -i))


def run_job(job):
    """One page in one locale and viewport; returns the record with every measured step."""
    from playwright.sync_api import sync_playwright

    base, locale, page_id, viewport, session, out = job["base"], job["locale"], job["page"], job["viewport"], job["session"], job["out"]
    labels = Labels(locale)
    record = {"locale": locale, "page": page_id, "viewport": viewport, "steps": [], "errors": [], "landscape": False, "rotate": False}
    response_key = job.get("responseKey")
    shots = []
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        context, touch = open_context(browser, locale, viewport)
        if session and page_id.startswith("instructor"):
            context.add_init_script(f"try {{ localStorage.setItem('cogclass_instructor_token_{session['code']}', '{session['token']}') }} catch (e) {{}}")
        page = context.new_page()
        console = []
        page.on("console", lambda m: console.append(m.text[:200]) if m.type == "error" else None)
        page.on("pageerror", lambda e: console.append("pageerror: " + str(e)[:200]))

        def snap(step):
            data = measure(page, step, console)
            data["fp"] = fingerprint(page)
            previous = record["steps"][-1]["fp"] if record["steps"] else None
            data["changed"] = previous is None or data["fp"] != previous
            record["steps"].append(data)
            shots.append(page.screenshot())

        try:
            prefix = f"{base}/{locale}"
            if page_id.startswith("static:"):
                # load, not networkidle: the teach page streams its videos
                page.goto(prefix + page_id[len("static:"):], wait_until="load", timeout=45000)
                page.wait_for_timeout(1500)
                snap("page")
            elif page_id.startswith("try:"):
                task = page_id[len("try:"):]
                page.goto(f"{prefix}/try/{task}", wait_until="networkidle", timeout=45000)
                page.wait_for_timeout(500)
                snap("instructions")
                start = find_button(page, labels, labels.get("pages.try.intro.startButton"))
                if start is None:
                    raise RuntimeError("no start button")
                if not press_button(start, touch):
                    raise RuntimeError("the start button could not be pressed")
                page.wait_for_timeout(1200)
                snap("runner")
                if not record["steps"][-1]["changed"]:
                    raise RuntimeError("the start press changed nothing")
                if touch and labels.visible(page.inner_text("body")).find(labels.get("pages.try.rotate.badge")) >= 0:
                    # the runner asks the phone to turn; from 390x844 the page is also swept at 844x390
                    record["rotate"] = True
                    record["landscape"] = viewport == "390x844"
                for index in range(4):
                    how = advance(page, labels, touch, response_key)
                    page.wait_for_timeout(1000)
                    snap(f"step{index + 1}:{how}")
                # a runner behind the rotate notice or the room gate is swept in the landscape pass or reported
                # under rule 5; any other runner that never changes was not swept
                gated = record["rotate"] or any(step["gate"] for step in record["steps"])
                if not gated and not any(step["changed"] for step in record["steps"][2:]):
                    raise RuntimeError("no advance step changed the runner's first screen")
            elif page_id == "student":
                code = session["code"]
                page.goto(f"{prefix}/consent?code={code}", wait_until="networkidle", timeout=45000)
                page.wait_for_timeout(800)
                snap("consent")
                box = page.get_by_role("checkbox").first
                if box.count():
                    box.check(timeout=3000)
                cont = find_button(page, labels, labels.get("pages.consent.card.continueButton"))
                if cont is None or not press_button(cont, touch):
                    raise RuntimeError("no continue button on consent")
                page.wait_for_url(re.compile(r"/instructions"), timeout=15000)
                page.wait_for_timeout(1000)
                snap("instructions")
                begin = find_button(page, labels, labels.get("pages.instructions.card.beginButton"))
                if begin is None or not press_button(begin, touch):
                    raise RuntimeError("no begin button on instructions")
                page.wait_for_url(re.compile(r"/task"), timeout=15000)
                page.wait_for_timeout(1500)
                snap("task")
                if labels.visible(page.inner_text("body")).find(labels.get("pages.task.rotate.badge")) >= 0:
                    # a shared-pad task asks a portrait phone to rotate: turn the viewport
                    size = page.viewport_size
                    page.set_viewport_size({"width": size["height"], "height": size["width"]})
                    page.wait_for_timeout(1500)
                    snap("task-landscape")
                for _ in range(60):
                    if "/result" in page.url:
                        break
                    page.keyboard.press("r" if _ % 2 == 0 else "b")
                    page.wait_for_timeout(700)
                page.wait_for_url(re.compile(r"/result"), timeout=20000)
                page.wait_for_timeout(2000)
                snap("result")
            elif page_id.startswith("instructor"):
                code = session["code"]
                page.goto(f"{prefix}/instructor/session/{code}", wait_until="networkidle", timeout=45000)
                page.wait_for_timeout(1500)
                if page_id == "instructor:session":
                    snap("overview")
                elif page_id == "instructor:results":
                    # the results sit on the session page below the controls; the device switch toggles them
                    page.evaluate("() => window.scrollTo(0, document.body.scrollHeight / 2)")
                    page.wait_for_timeout(500)
                    snap("results")
                    device = find_button(page, labels, labels.get("pages.instructorSession.devices.byDevice"))
                    if device is None or not press_button(device, touch):
                        raise RuntimeError("no by-device switch")
                    page.wait_for_timeout(1200)
                    snap("by-device")
                    if not record["steps"][-1]["changed"]:
                        raise RuntimeError("the by-device switch changed nothing")
                elif page_id == "instructor:projector":
                    button = find_button(page, labels, labels.get("pages.instructorSession.controls.projector"))
                    if button is None or not press_button(button, touch):
                        raise RuntimeError("no projector button")
                    page.wait_for_timeout(2500)
                    snap("projector")
        except Exception as error:
            record["errors"].append("driver: " + str(error).splitlines()[0][:200])
        if record["steps"]:
            worst = worst_index(record["steps"])
            record["worst"] = record["steps"][worst]["step"]
            folder = os.path.join(out, locale)
            os.makedirs(folder, exist_ok=True)
            name = re.sub(r"[^A-Za-z0-9_.-]+", "_", f"{page_id}@{viewport}")
            with open(os.path.join(folder, name + ".png"), "wb") as handle:
                handle.write(shots[worst])
            record["screenshot"] = f"{locale}/{name}.png"
        context.close()
        browser.close()
    return record


def noise(page_id, line):
    return any(page_id == page and pattern.search(line) for page, pattern in KNOWN_NOISE)


def findings(record):
    """{rule: {finding key: detail}}: every finding of a record, keyed so that the same finding in another locale
    has the same key (the element without its text, the console message without its locale segment)."""
    found = {}
    steps = record["steps"]

    def add(rule, key, detail):
        found.setdefault(rule, {}).setdefault(key, detail)

    if any(step["hscroll"] for step in steps):
        add(1, "hscroll", "scrollWidth " + str(max(step["sw"] for step in steps)) + " > " + str(steps[0]["vw"]))
    for item in sorted((item for step in steps for item in step["edge"]), key=lambda item: -item["over"]):
        add(2, item.get("key", item["el"]), f"{item['over']} px: {item['el']}")
    for item in (item for step in steps for item in step["clipped"]):
        add(3, item.get("key", item["el"]), f"{item['kind']}: {item['el']}")
    for key in sorted({key for step in steps for key in step["rawKeys"]}):
        if not HOST_NAME.search(key):
            add(4, key, key)
    for line in (line for step in steps for line in step["console"] if "MISSING_MESSAGE" in line):
        add(4, LOCALE_SEGMENT.sub("/<locale>", line[:160]), line[:120])
    for gate in sorted({step["gate"] for step in steps if step["gate"]}):
        add(5, gate, gate)
    for item in (item for step in steps for item in step["rails"]):
        add(6, item.get("key", item["el"]), f"label {item['label']} px > rail {item['rail']} px: {item['el']}")
    for marker in sorted({item for step in steps for item in step["projector"]}):
        add(7, marker, marker)
    for line in sorted({line for step in steps for line in step["console"] if "MISSING_MESSAGE" not in line}):
        if not noise(record["page"], line):
            add(8, LOCALE_SEGMENT.sub("/<locale>", line[:160]), line[:160])
    return found


def driver_errors(record):
    return [error for error in record["errors"] if error.startswith("driver:")]


def violations(record):
    """The rules a record breaks: {rule: detail of the first finding}; driver errors count as rule 8."""
    found = {rule: next(iter(items.values())) for rule, items in findings(record).items()}
    if driver_errors(record) and 8 not in found:
        found[8] = driver_errors(record)[0][:160]
    return found


def compare_items(record, baseline):
    """Findings of the record that the baseline does not have at the same page and viewport: {rule: [detail, ...]}.
    A driver error is never compared away (the page was not swept in that locale)."""
    mine = findings(record)
    theirs = findings(baseline) if baseline else {}
    out = {}
    for rule, items in mine.items():
        new = [detail for key, detail in items.items() if key not in theirs.get(rule, {})]
        if new:
            out[rule] = new
    return out



def api(base, body):
    request = urllib.request.Request(f"{base}/api/instructor/session", data=json.dumps(body).encode(), headers={"content-type": "application/json"})
    try:
        return json.loads(urllib.request.urlopen(request, timeout=30).read())
    except urllib.error.HTTPError as error:
        return json.loads(error.read())


def post_summary(base, code, index, phone):
    effect = 40 + (index * 17) % 90
    summary = {"medCongruent": 520 + index * 3, "medIncongruent": 520 + index * 3 + effect, "errCongruent": "0.0", "errIncongruent": "4.2", "stroopEffect": effect, "suspectCount": 0, "suspectWarning": False, "timeoutRate": 0, "timeoutWarning": False, "directionCorrect": None, "magnitudeDelta": None}
    payload = {
        "version": "1.0", "sessionCode": code, "clientId": f"sweep-client-{index}", "summaryId": f"sweep-summary-{index}", "taskName": "stroop_short", "taskVersion": "1.0",
        "sentAtIso": time.strftime("%Y-%m-%dT%H:%M:%S.000Z", time.gmtime()), "summary": summary,
        "quality": {"suspectRate": 0, "timeoutRate": 0, "completedTrials": 24, "focusLostRate": 0, "isLowPrecision": False},
        "meta": {"userAgent": PHONE_UA if phone else DESKTOP_UA, "viewportWidth": 390 if phone else 1280, "viewportHeight": 844 if phone else 800, "deviceClass": "phone" if phone else "laptop"},
    }
    request = urllib.request.Request(f"{base}/api/summary", data=json.dumps(payload).encode(), headers={"content-type": "application/json"})
    return json.loads(urllib.request.urlopen(request, timeout=30).read()).get("ok") is True


def set_up_session(base):
    """A started stroop session with a short run (8 trials, no practice) and twelve summaries, results revealed."""
    created = api(base, {"action": "create", "taskName": "stroop_short", "config": {"trialsCount": 8, "practiceTrials": 0}})
    code, token = created.get("sessionCode"), created.get("instructorToken")
    if not code:
        raise RuntimeError(f"session create failed: {created}")
    api(base, {"action": "start", "sessionCode": code, "instructorToken": token})
    accepted = sum(post_summary(base, code, index, index % 2 == 1) for index in range(12))
    api(base, {"action": "reveal", "sessionCode": code, "instructorToken": token, "revealStage": "aggregate"})
    return {"code": code, "token": token, "summaries": accepted}


def task_ids():
    return list(read_json(os.path.join(ROOT, "messages", "en.json"))["tasks"]["meta"].keys())


def run_jobs(jobs, workers):
    if workers <= 1:
        return [run_job(job) for job in jobs]
    with multiprocessing.Pool(workers) as pool:
        return pool.map(run_job, jobs, chunksize=1)


def write_table(path, results):
    lines = ["# Layout sweep", "", f"Base {results['base']}; locales {', '.join(results['locales'])} (baseline {results['locales'][0]}); {results['jobs']} page runs.", ""]
    lines += ["## Failures (new compared with the baseline)", "", "| locale | page | viewport | rule | detail | screenshot |", "|---|---|---|---|---|---|"]
    for item in results["failures"]:
        lines.append(f"| {item['locale']} | {item['page']} | {item['viewport']} | {item['rule']} | {item['detail'].replace('|', '/')[:140]} | {item['screenshot']} |")
    lines += ["", f"## Known findings (Batch 8; listed in {results['knownFile']}, not a failure)", "", "| locale | page | viewport | rule | detail | reference | screenshot |", "|---|---|---|---|---|---|---|"]
    for item in results["known"]:
        lines.append(f"| {item['locale']} | {item['page']} | {item['viewport']} | {item['rule']} | {item['detail'].replace('|', '/')[:140]} | {item['reference']} | {item['screenshot']} |")
    lines += ["", "## Resolved known findings (swept and not found: remove them from the list)", "", "| locale | page | viewport | rule | detail | reference |", "|---|---|---|---|---|---|"]
    for item in results["resolved"]:
        lines.append(f"| {item['locale']} | {item['page']} | {item['viewport']} | {item['rule']} | {item['detail'].replace('|', '/')[:140]} | {item['reference']} |")
    lines += ["", "## Driver errors (any locale, the baseline included: the page was not swept)", "", "| locale | page | viewport | detail | screenshot |", "|---|---|---|---|---|"]
    for item in results["driverErrors"]:
        lines.append(f"| {item['locale']} | {item['page']} | {item['viewport']} | {item['detail'].replace('|', '/')[:140]} | {item['screenshot']} |")
    lines += ["", "## Baseline findings (already in the baseline locale; not failures of the others)", "", "| page | viewport | rule | detail |", "|---|---|---|---|"]
    for item in results["baseline"]:
        lines.append(f"| {item['page']} | {item['viewport']} | {item['rule']} | {item['detail'].replace('|', '/')[:140]} |")
    lines += ["", "## Coverage warnings (pseudo locale: ASCII words without brackets in the runner card)", "", "| page | viewport | text |", "|---|---|---|"]
    for item in results["warnings"]:
        lines.append(f"| {item['page']} | {item['viewport']} | {'; '.join(item['text'])[:160].replace('|', '/')} |")
    lines += ["", "## Flaky (failed once, passed on the re-run)", ""]
    lines += [f"- {item['locale']} {item['page']} @ {item['viewport']}: rules {item['rules']}" for item in results["flaky"]] or ["- none"]
    with io.open(path, "w", encoding="utf-8", newline="\n") as handle:
        handle.write("\n".join(lines) + "\n")


def main():
    parser = argparse.ArgumentParser(description="Layout sweep across locales and viewports (release gate).")
    parser.add_argument("--base", required=True, help="the running build, e.g. http://localhost:3000")
    parser.add_argument("--out", required=True, help="output folder (results.json, table.md, screenshots)")
    parser.add_argument("--locales", default="en,de,fr-XA", help="comma-separated; the first is the baseline")
    parser.add_argument("--tasks", default="", help="comma-separated task ids (default: every task in messages/en.json)")
    parser.add_argument("--viewports", default=",".join(VIEWPORTS), help="comma-separated, from: " + ", ".join(VIEWPORTS))
    parser.add_argument("--pages", default="static,try,student,instructor", help="page groups: static, try, student, instructor")
    parser.add_argument("--workers", type=int, default=4)
    parser.add_argument("--known", default=KNOWN_FINDINGS_FILE, help="the list of known findings (default scripts/sweep/known-findings.json)")
    parser.add_argument("--no-known", action="store_true", help="ignore the list of known findings")
    args = parser.parse_args()
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8", errors="replace", line_buffering=True)
    known = [] if args.no_known else load_known(args.known)
    os.makedirs(args.out, exist_ok=True)
    locales = [code for code in args.locales.split(",") if code]
    viewports = [name for name in args.viewports.split(",") if name]
    groups = set(args.pages.split(","))
    tasks = [task for task in args.tasks.split(",") if task] or task_ids()
    response_keys = {task: info["key"] for task, info in derive_runners().items()}
    session = set_up_session(args.base) if groups & {"student", "instructor"} else None
    if session:
        print(f"session {session['code']} with {session['summaries']} summaries")

    def jobs_for(locale, viewport_list, only=None):
        pages = []
        if "static" in groups:
            pages += ["static:" + path for path in STATIC_PAGES]
        if "try" in groups:
            pages += ["try:" + task for task in tasks]
        if "student" in groups:
            pages.append("student")
        if "instructor" in groups:
            pages += ["instructor:session", "instructor:results", "instructor:projector"]
        return [{"base": args.base, "locale": locale, "page": page, "viewport": viewport, "session": session, "out": args.out,
                 "responseKey": response_keys.get(page[len("try:"):]) if page.startswith("try:") else None}
                for viewport in viewport_list for page in pages if only is None or (page, viewport) in only]

    records = {}
    for locale in locales:
        started = time.time()
        batch = run_jobs(jobs_for(locale, viewports), args.workers)
        records[locale] = {(record["page"], record["viewport"]): record for record in batch}
        print(f"{locale}: {len(batch)} page runs in {round(time.time() - started)} s")
    # the landscape pass: every page that asked any locale to rotate, in every locale (so each has a baseline)
    landscape = {(record["page"], vp) for locale in locales for record in records[locale].values() if record.get("landscape") for vp in LANDSCAPE}
    if landscape:
        for locale in locales:
            batch = run_jobs(jobs_for(locale, list(LANDSCAPE), landscape), args.workers)
            records[locale].update({(record["page"], record["viewport"]): record for record in batch})
        print(f"landscape: {len(landscape)} page(s) at {', '.join(LANDSCAPE)} in every locale")

    baseline_locale = locales[0]
    baseline = records[baseline_locale]
    results = {"base": args.base, "locales": locales, "jobs": sum(len(v) for v in records.values()), "session": session and session["code"], "failures": [], "driverErrors": [], "baseline": [], "warnings": [], "flaky": [], "records": {},
               "knownFile": "none (--no-known)" if args.no_known else os.path.relpath(args.known, ROOT).replace(os.sep, "/"), "known": [], "resolved": []}
    matched_known = set()
    # a known entry is "resolved" only when its locale was compared with the English baseline and its page swept
    covered = set()
    # driver errors first, in every locale (the baseline too): re-run once, then report
    for locale in locales:
        broken = {key for key, record in records[locale].items() if driver_errors(record)}
        if broken:
            for record in run_jobs(jobs_for(locale, sorted({vp for _, vp in broken}), broken), args.workers):
                key = (record["page"], record["viewport"])
                if not driver_errors(record):
                    results["flaky"].append({"locale": locale, "page": key[0], "viewport": key[1], "rules": ["driver"]})
                records[locale][key] = record
        for (page, viewport), record in sorted(records[locale].items()):
            for error in driver_errors(record):
                results["driverErrors"].append({"locale": locale, "page": page, "viewport": viewport, "detail": error[:200], "screenshot": record.get("screenshot", "")})
    for (page, viewport), record in sorted(baseline.items()):
        for rule, items in sorted(findings(record).items()):
            for detail in items.values():
                results["baseline"].append({"page": page, "viewport": viewport, "rule": rule, "detail": detail})
    for locale in locales[1:]:
        def unknown_of(key, record):
            """The new findings of a page that no known entry covers: {rule: [detail]}."""
            return split_findings(known, locale, key[0], key[1], compare_items(record, baseline.get(key)))[0]

        failing = {key: unknown_of(key, record) for key, record in records[locale].items()}
        failing = {key: rules for key, rules in failing.items() if rules}
        if failing:
            rerun = run_jobs(jobs_for(locale, sorted({vp for _, vp in failing}), set(failing)), args.workers)
            for record in rerun:
                key = (record["page"], record["viewport"])
                again = unknown_of(key, record)
                if not again:
                    results["flaky"].append({"locale": locale, "page": key[0], "viewport": key[1], "rules": sorted(failing[key])})
                    del failing[key]
                else:
                    records[locale][key] = record
                    failing[key] = again
        for (page, viewport), rules in sorted(failing.items()):
            for rule, details in sorted(rules.items()):
                results["failures"].append({"locale": locale, "page": page, "viewport": viewport, "rule": rule, "detail": summarize(details), "details": details, "screenshot": records[locale][(page, viewport)].get("screenshot", "")})
        for (page, viewport), record in sorted(records[locale].items()):
            if baseline_locale == "en" and not driver_errors(record):
                covered.add((locale, page, viewport))
            # an entry whose element the baseline shows too is hidden by the comparison, not resolved
            base_record = baseline.get((page, viewport))
            base_items = {rule: list(items.values()) for rule, items in findings(base_record).items()} if base_record else {}
            matched_known.update(masked_by_baseline(known, locale, page, viewport, base_items))
            for index, rule, detail in split_findings(known, locale, page, viewport, compare_items(record, baseline.get((page, viewport))))[1]:
                matched_known.add(index)
                results["known"].append({"locale": locale, "page": page, "viewport": viewport, "rule": rule, "detail": detail, "reference": known[index]["reference"], "since": known[index]["since"], "screenshot": record.get("screenshot", "")})
        if locale in PSEUDO_LOCALES:
            for (page, viewport), record in sorted(records[locale].items()):
                text = sorted({item for step in record["steps"] for item in step["uncovered"]})
                if text and page.startswith("try:"):
                    results["warnings"].append({"page": page, "viewport": viewport, "text": text[:5]})
    for locale in locales:
        results["records"][locale] = {
            f"{page}@{viewport}": {k: v for k, v in record.items() if k != "steps"}
            | {"steps": [{"step": step["step"], "changed": step["changed"], "fp": step["fp"]} for step in record["steps"]],
               "changedSteps": sum(1 for step in record["steps"][1:] if step["changed"]),
               "violations": {str(r): d for r, d in violations(record).items()}}
            for (page, viewport), record in sorted(records[locale].items())}
    results["resolved"] = resolved_entries(known, matched_known, covered)
    if session:
        api(args.base, {"action": "purge", "sessionCode": session["code"], "instructorToken": session["token"]})
    with io.open(os.path.join(args.out, "results.json"), "w", encoding="utf-8") as handle:
        json.dump(results, handle, ensure_ascii=False, indent=1)
    write_table(os.path.join(args.out, "table.md"), results)
    print(f"failures {len(results['failures'])}, driver errors {len(results['driverErrors'])}, known findings {len(results['known'])}, resolved known findings {len(results['resolved'])}, baseline findings {len(results['baseline'])}, warnings {len(results['warnings'])}, flaky {len(results['flaky'])}")
    sys.exit(1 if results["failures"] or results["driverErrors"] else 0)


if __name__ == "__main__":
    main()
