"""Accessibility scan (self-assessment against WCAG 2.1 A and AA): every page, every task's first screens, the student
run, the instructor's pages. Run by hand against a running production build; not part of npm test and not a
formal audit. See scripts/sweep/README.md.

    python scripts/sweep/a11y_scan.py --base http://localhost:3000 --out a11y-out
    python scripts/sweep/a11y_scan.py --base http://localhost:3000 --out a11y-out --locales en,de --tasks stroop_short --groups static,keyboard

What it does, per page state (the pages and steps are the layout sweep's, driven by its code):

  axe       axe-core (node_modules/axe-core, the copy eslint's plugin brings) with the tags wcag2a, wcag2aa, wcag21a,
            wcag21aa and best-practice; violations and the items axe could not decide ("incomplete")
  structure language, title, headings, landmarks, the skip link, media tracks, autocomplete, small targets
  spacing   the text-spacing override of WCAG 1.4.12: text that is cut only with the wider spacing
  reflow    at 320 CSS px (1.4.10) and at 640x400 (a 1280-px window zoomed to 200 %, 1.4.4): sideways scrolling

and with the keyboard on a desktop (group "keyboard"):

  walk      Tab through the page: every stop with its name, whether it is visible, in view, covered, and what
            changes when it has the focus; controls Tab never reaches; pointer-only elements; the skip link
  flows     the header's menus, the feedback dialog, the join form's error, ending the sharing on the result page:
            open, focus inside, Tab stays inside, Escape closes, focus returns

Writes <out>/results.json, <out>/summary.md, one accessibility-tree outline per page under <out>/tree/ and the layout
sweep's screenshots. The summary groups by rule; whether a finding on a running stimulus counts is for the reader
(docs/accessibility.md, "Exempt: speeded task runners"). Exit 0 unless a page could not be driven.
"""
import argparse
import io
import json
import multiprocessing
import os
import re
import sys
import time

import layout_sweep
from layout_sweep import api, set_up_session, task_ids
from keypress_smoke import derive_runners
from sweep_common import ROOT, Labels, find_button, new_context, press_button

AXE_FILE = os.path.join(ROOT, "node_modules", "axe-core", "axe.min.js")
AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "best-practice"]
# a 1280-px window at 200 % zoom lays out like a 640-px one (WCAG 1.4.4)
layout_sweep.VIEWPORTS["640x400"] = {"width": 640, "height": 400, "touch": False}
AXE_VIEWPORTS = ["1280x800", "390x844"]
REFLOW_VIEWPORTS = ["320x700", "640x400"]
STATIC_PAGES = ["", "/try", "/rankings", "/rankings/compare", "/privacy", "/impressum", "/accessibility", "/support", "/news", "/requests", "/teach",
                "/tutorials", "/codebook", "/codebook/stroop_short", "/instructor"]
CURRENT = {}

AXE_JS = r"""
async (tags) => {
  const result = await axe.run(document, { runOnly: { type: 'tag', values: tags }, resultTypes: ['violations', 'incomplete'] })
  const pick = (items) => items.map((v) => ({
    id: v.id, impact: v.impact, tags: v.tags, help: v.help, count: v.nodes.length,
    nodes: v.nodes.slice(0, 6).map((n) => {
      const data = (n.any[0] && n.any[0].data) || {}
      return {
        target: n.target.join(' ').slice(0, 160), html: n.html.replace(/\s+/g, ' ').slice(0, 200),
        summary: (n.failureSummary || (n.any[0] && n.any[0].message) || '').replace(/\s+/g, ' ').slice(0, 220),
        contrast: data.contrastRatio ? { ratio: data.contrastRatio, fg: data.fgColor, bg: data.bgColor, size: data.fontSize, weight: data.fontWeight, need: data.expectedContrastRatio } : undefined,
      }
    }),
  }))
  return { violations: pick(result.violations), incomplete: pick(result.incomplete) }
}
"""

STRUCTURE_JS = r"""
() => {
  const visible = (el) => {
    const r = el.getBoundingClientRect()
    if (r.width < 1 || r.height < 1) return false
    for (let a = el; a; a = a.parentElement) {
      const cs = getComputedStyle(a)
      if (cs.display === 'none' || cs.visibility === 'hidden') return false
      if (a.tagName === 'DETAILS' && !a.open && !(a.firstElementChild && a.firstElementChild.tagName === 'SUMMARY' && a.firstElementChild.contains(el))) return false
    }
    return true
  }
  const text = (el) => (el.getAttribute('aria-label') || el.innerText || el.getAttribute('title') || '').trim().replace(/\s+/g, ' ').slice(0, 60)
  const headings = [...document.querySelectorAll('h1, h2, h3, h4, h5, h6, [role=heading]')].filter(visible).map((h) => ({ level: Number(h.getAttribute('aria-level') || h.tagName[1]), text: text(h) }))
  const skips = []
  for (let i = 1; i < headings.length; i++) if (headings[i].level > headings[i - 1].level + 1) skips.push('h' + headings[i - 1].level + ' -> h' + headings[i].level + ' "' + headings[i].text + '"')
  const pageLang = document.documentElement.lang
  const langParts = {}
  for (const el of document.querySelectorAll('body [lang]')) if (el.lang !== pageLang) langParts[el.lang] = (langParts[el.lang] || 0) + 1
  const small = []
  for (const el of document.querySelectorAll('a[href], button, input:not([type=hidden]), select, textarea, summary, [role=button], [role=radio], [role=checkbox], [role=tab]')) {
    if (!visible(el) || el.disabled) continue
    const cs = getComputedStyle(el)
    // a link inside a sentence is exempt in every target-size rule
    if (el.tagName === 'A' && cs.display === 'inline' && el.parentElement && el.parentElement.innerText.trim().length > el.innerText.trim().length + 8) continue
    const r = el.getBoundingClientRect()
    if (r.width < 24 || r.height < 24) small.push(el.tagName.toLowerCase() + ' "' + text(el) + '" ' + Math.round(r.width) + 'x' + Math.round(r.height))
  }
  const media = [...document.querySelectorAll('video, audio')].map((m) => ({ tag: m.tagName.toLowerCase(), controls: m.controls, autoplay: m.autoplay, muted: m.muted, tracks: [...m.querySelectorAll('track')].map((t) => t.kind + ':' + t.srclang) }))
  const fields = [...document.querySelectorAll('input:not([type=hidden]), textarea, select')].filter(visible).map((f) => ({ type: f.type || f.tagName.toLowerCase(), name: f.name || f.id || '', autocomplete: f.getAttribute('autocomplete') || '', label: ((f.labels && f.labels[0] && f.labels[0].innerText) || f.getAttribute('aria-label') || '').trim().slice(0, 40), required: f.required || f.getAttribute('aria-required') === 'true' }))
  const first = document.querySelector('a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])')
  const animations = document.getAnimations ? document.getAnimations().filter((a) => a.playState === 'running').length : 0
  return {
    lang: pageLang, title: document.title, h1: headings.filter((h) => h.level === 1).length, headingCount: headings.length, headingSkips: skips,
    landmarks: { main: document.querySelectorAll('main, [role=main]').length, nav: document.querySelectorAll('nav, [role=navigation]').length, banner: document.querySelectorAll('body > header, [role=banner], header').length, contentinfo: document.querySelectorAll('footer, [role=contentinfo]').length },
    skipLink: !!(first && first.tagName === 'A' && /#main/.test(first.getAttribute('href') || '')),
    langParts, live: document.querySelectorAll('[aria-live], [role=status], [role=alert], [role=log], output').length,
    media, fields, smallTargets: small.slice(0, 8), smallTargetCount: small.length, positiveTabindex: document.querySelectorAll('[tabindex]:not([tabindex="0"]):not([tabindex="-1"])').length,
    animations, iframes: document.querySelectorAll('iframe').length,
  }
}
"""

# text cut by its own box or the nearest clipping box; the element without its text is the key. Text that leaves
# the visible part of a scrolling box (overflow auto or scroll on that axis, between the text and the clipping box)
# is not cut: the reader scrolls to it
CLIPPED_JS = r"""
() => {
  const out = {}
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.nodeValue.trim() || !node.parentElement) continue
    const el = node.parentElement
    let shown = true
    for (let a = el; a; a = a.parentElement) {
      const cs = getComputedStyle(a)
      if (cs.display === 'none' || cs.visibility === 'hidden' || a.classList.contains('sr-only') || (a.tagName === 'DETAILS' && !a.open && !(a.firstElementChild && a.firstElementChild.tagName === 'SUMMARY' && a.firstElementChild.contains(el)))) { shown = false; break }
    }
    if (!shown) continue
    const range = document.createRange()
    range.selectNodeContents(node)
    const r = range.getBoundingClientRect()
    if (r.width < 1 || r.height < 1) continue
    let scrollsX = false, scrollsY = false
    for (let a = el; a && a !== document.body; a = a.parentElement) {
      const cs = getComputedStyle(a)
      if (/auto|scroll/.test(cs.overflowX)) scrollsX = true
      if (/auto|scroll/.test(cs.overflowY)) scrollsY = true
      const cx = /hidden|clip/.test(cs.overflowX), cy = /hidden|clip/.test(cs.overflowY)
      if (!cx && !cy) continue
      const q = a.getBoundingClientRect()
      if (q.width < 2 || q.height < 2) break
      const inside = r.right > q.left && r.left < q.right && r.bottom > q.top && r.top < q.bottom
      if (inside && ((cx && !scrollsX && (r.right > q.right + 2 || r.left < q.left - 2)) || (cy && !scrollsY && (r.bottom > q.bottom + 2 || r.top < q.top - 2)))) {
        const key = el.tagName.toLowerCase() + '.' + (el.getAttribute('class') || '').split(/\s+/).slice(0, 3).join('.')
        out[key] = node.nodeValue.trim().replace(/\s+/g, ' ').slice(0, 50)
      }
      break
    }
  }
  return { clipped: out, hscroll: document.documentElement.scrollWidth > window.innerWidth + 1 }
}
"""
SPACING_ON_JS = r"""
() => {
  const style = document.createElement('style')
  style.id = 'a11y-text-spacing'
  style.textContent = '* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important } p { margin-bottom: 2em !important }'
  document.head.appendChild(style)
}
"""
SPACING_OFF_JS = "() => { const style = document.getElementById('a11y-text-spacing'); if (style) style.remove() }"

FOCUS_JS = r"""
() => {
  const el = document.activeElement
  if (!el || el === document.body || el === document.documentElement) return { body: true }
  const r = el.getBoundingClientRect()
  let shown = el
  if (parseFloat(getComputedStyle(el).opacity) === 0 && el.parentElement) {
    const picture = [...el.parentElement.children].find((s) => s !== el && s.getBoundingClientRect().width > 1 && parseFloat(getComputedStyle(s).opacity) > 0)
    if (picture) shown = picture
  }
  const cs = getComputedStyle(shown)
  let hidden = r.width < 1 || r.height < 1
  for (let a = shown; a; a = a.parentElement) {
    const as = getComputedStyle(a)
    if (as.display === 'none' || as.visibility === 'hidden' || parseFloat(as.opacity) === 0) hidden = true
  }
  const inView = r.bottom > 0 && r.top < window.innerHeight && r.right > 0 && r.left < window.innerWidth
  const top = inView ? document.elementFromPoint(Math.min(Math.max(r.left + r.width / 2, 0), window.innerWidth - 1), Math.min(Math.max(r.top + r.height / 2, 0), window.innerHeight - 1)) : null
  const seen = el.hasAttribute('data-a11y-walk')
  if (!seen) el.setAttribute('data-a11y-walk', String((window.__a11yWalk = (window.__a11yWalk || 0) + 1)))
  if (shown !== el) shown.setAttribute('data-a11y-shown', el.getAttribute('data-a11y-walk'))
  const name = (el.getAttribute('aria-label') || el.innerText || el.getAttribute('title') || el.getAttribute('placeholder') || (el.labels && el.labels[0] && el.labels[0].innerText) || el.getAttribute('alt') || '').trim().replace(/\s+/g, ' ').slice(0, 50)
  return {
    id: el.getAttribute('data-a11y-walk'), seen, tag: el.tagName.toLowerCase(), role: el.getAttribute('role') || '', type: el.getAttribute('type') || '', name,
    modal: !!el.closest('[aria-modal=true], dialog[open]'),
    sig: el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + '.' + (el.getAttribute('class') || '').split(/\s+/).slice(0, 2).join('.'),
    top: Math.round(r.top + window.scrollY), left: Math.round(r.left + window.scrollX), width: Math.round(r.width), height: Math.round(r.height),
    hidden, inView, covered: !!(top && !(el.contains(top) || top.contains(el))), sticky: top && !(el.contains(top) || top.contains(el)) ? top.tagName.toLowerCase() + '.' + (top.getAttribute('class') || '').split(/\s+/).slice(0, 2).join('.') : '',
    style: { outline: cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0 ? cs.outlineWidth + ' ' + cs.outlineStyle + ' ' + cs.outlineColor : '', shadow: cs.boxShadow, border: cs.borderTopColor + ' ' + cs.borderTopWidth, bg: cs.backgroundColor, deco: cs.textDecorationLine, color: cs.color },
  }
}
"""
# after the walk, with nothing focused: the resting style of every stop, the controls Tab never reached, and
# clickable elements that are no control
AFTER_WALK_JS = r"""
() => {
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur()
  const visible = (el) => {
    const r = el.getBoundingClientRect()
    if (r.width < 1 || r.height < 1) return false
    for (let a = el; a; a = a.parentElement) {
      const cs = getComputedStyle(a)
      if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) return false
      if (a.tagName === 'DETAILS' && !a.open && !(a.firstElementChild && a.firstElementChild.tagName === 'SUMMARY' && a.firstElementChild.contains(el))) return false
      if (a.hasAttribute('inert') || a.getAttribute('aria-hidden') === 'true') return false
    }
    return true
  }
  const label = (el) => el.tagName.toLowerCase() + (el.getAttribute('role') ? '[' + el.getAttribute('role') + ']' : '') + ' "' + (el.getAttribute('aria-label') || el.innerText || el.getAttribute('title') || el.getAttribute('placeholder') || '').trim().replace(/\s+/g, ' ').slice(0, 40) + '"'
  const rest = {}
  for (const el of document.querySelectorAll('[data-a11y-walk]')) {
    const cs = getComputedStyle(document.querySelector('[data-a11y-shown="' + el.getAttribute('data-a11y-walk') + '"]') || el)
    rest[el.getAttribute('data-a11y-walk')] = { outline: cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0 ? cs.outlineWidth + ' ' + cs.outlineStyle + ' ' + cs.outlineColor : '', shadow: cs.boxShadow, border: cs.borderTopColor + ' ' + cs.borderTopWidth, bg: cs.backgroundColor, deco: cs.textDecorationLine, color: cs.color }
  }
  const walkedRadio = new Set([...document.querySelectorAll('input[type=radio][data-a11y-walk]')].map((r) => r.name))
  const missed = []
  const roleOnly = []
  for (const el of document.querySelectorAll('a[href], button, input:not([type=hidden]), select, textarea, summary, [tabindex], [role=button], [role=link], [role=checkbox], [role=radio], [role=switch], [role=tab], [role=menuitem], [role=slider], [role=option], video[controls], audio[controls]')) {
    if (el.hasAttribute('data-a11y-walk') || el.disabled || !visible(el)) continue
    if (el.tabIndex < 0) {
      // a member of a group with one tab stop is fine; a role without any way to focus it is not
      const group = el.closest('[role=radiogroup], [role=tablist], [role=listbox], [role=menu], [role=grid], [role=toolbar], [role=group]')
      if (!el.hasAttribute('tabindex') && el.getAttribute('role') && !group) roleOnly.push(label(el))
      continue
    }
    if (el.tagName === 'INPUT' && el.type === 'radio' && walkedRadio.has(el.name)) continue
    missed.push(label(el))
  }
  const pointer = []
  const backdrop = []
  for (const el of document.querySelectorAll('body *')) {
    if (getComputedStyle(el).cursor !== 'pointer' || !visible(el)) continue
    // a modal dialog that closes on a click anywhere and holds a button for the same: not pointer-only
    if (el.matches('[role=dialog], [role=alertdialog], dialog') && el.querySelector('button')) { backdrop.push(label(el)); continue }
    if (el.closest('a[href], button, input, select, textarea, summary, label, [tabindex], [role=button], [role=radio], [role=checkbox], [role=tab], [role=option], [role=menuitem], [role=slider], video, audio')) continue
    if (el.parentElement && getComputedStyle(el.parentElement).cursor === 'pointer') continue
    pointer.push(label(el))
  }
  return { rest, missed, roleOnly, pointer: pointer.slice(0, 12), pointerCount: pointer.length, backdrop }
}
"""
DIALOG_JS = r"""
() => {
  const dialogs = [...document.querySelectorAll('[role=dialog], [role=alertdialog], dialog[open]')].filter((d) => d.getBoundingClientRect().width > 0)
  const d = dialogs[dialogs.length - 1]
  if (!d) return null
  const named = d.getAttribute('aria-label') || (d.getAttribute('aria-labelledby') && d.getAttribute('aria-labelledby').split(/\s+/).map((id) => (document.getElementById(id) || {}).innerText || '').join(' ').trim()) || ''
  return { role: d.getAttribute('role') || d.tagName.toLowerCase(), modal: d.getAttribute('aria-modal') || (d.tagName === 'DIALOG' && d.matches(':modal') ? 'native' : ''), name: named.slice(0, 60), focusInside: d.contains(document.activeElement), focusOn: document.activeElement ? document.activeElement.tagName.toLowerCase() + ' "' + (document.activeElement.innerText || document.activeElement.getAttribute('aria-label') || '').trim().slice(0, 30) + '"' : '' }
}
"""


def load_axe(page):
    if not page.evaluate("() => typeof window.axe !== 'undefined'"):
        with io.open(AXE_FILE, encoding="utf-8") as handle:
            page.evaluate(handle.read())


def run_axe(page):
    try:
        load_axe(page)
        return page.evaluate(AXE_JS, AXE_TAGS)
    except Exception as error:
        return {"error": str(error).splitlines()[0][:200], "violations": [], "incomplete": []}


def spacing_check(page):
    """Text that is cut only once the spacing of WCAG 1.4.12 is applied."""
    try:
        before = page.evaluate(CLIPPED_JS)
        page.evaluate(SPACING_ON_JS)
        # a reader's own stylesheet is there from the start: let the page fit itself again (the projector sizes its
        # title to its width)
        page.evaluate("() => window.dispatchEvent(new Event('resize'))")
        page.wait_for_timeout(400)
        after = page.evaluate(CLIPPED_JS)
        page.evaluate(SPACING_OFF_JS)
        page.wait_for_timeout(100)
        new = {key: text for key, text in after["clipped"].items() if key not in before["clipped"]}
        return {"cut": new, "hscroll": after["hscroll"] and not before["hscroll"], "cutBefore": before["clipped"]}
    except Exception as error:
        return {"error": str(error).splitlines()[0][:200], "cut": {}, "hscroll": False, "cutBefore": {}}


def tree_outline(page, limit=500):
    """The accessibility tree as lines 'role "name"', indented."""
    lines = []

    def walk(node, depth):
        if len(lines) >= limit:
            return
        name = (node.get("name") or "").replace("\n", " ")[:80]
        extra = "".join(f" {key}={node[key]}" for key in ("level", "checked", "pressed", "expanded", "disabled", "required", "invalid") if key in node)
        lines.append("  " * depth + node.get("role", "?") + (f' "{name}"' if name else "") + extra)
        for child in node.get("children", []):
            walk(child, depth + 1)

    try:
        snapshot = page.accessibility.snapshot()
        if snapshot:
            walk(snapshot, 0)
    except Exception as error:
        lines.append("error: " + str(error).splitlines()[0][:200])
    return lines


_base_measure = layout_sweep.measure


def audit_measure(page, step, console):
    """The layout sweep's measurement of one step plus the accessibility checks that fit the viewport."""
    viewport, page_id = CURRENT.get("viewport"), CURRENT.get("page", "")
    if page_id == "student" and step == "result" and viewport:
        # the layout sweep turns a portrait phone for a shared-pad task and leaves it turned: the result page is
        # measured at the viewport the run names (320 px wide for the reflow check), not at the turned size
        width, height = (int(part) for part in viewport.split("x"))
        size = page.viewport_size or {}
        if size.get("width") != width or size.get("height") != height:
            page.set_viewport_size({"width": width, "height": height})
            page.wait_for_timeout(1200)
    data = _base_measure(page, step, console)
    timed = page_id.startswith("try:") and step.startswith("step")
    if viewport in AXE_VIEWPORTS:
        data["axe"] = run_axe(page)
        data["structure"] = page.evaluate(STRUCTURE_JS)
        if not timed and step != "task" and step != "task-landscape":
            data["spacing"] = spacing_check(page)
        if viewport == "1280x800" and CURRENT.get("tree"):
            name = re.sub(r"[^A-Za-z0-9_.-]+", "_", f"{page_id}@{step}")
            folder = os.path.join(CURRENT["out"], "tree", CURRENT["locale"])
            os.makedirs(folder, exist_ok=True)
            with io.open(os.path.join(folder, name + ".txt"), "w", encoding="utf-8", newline="\n") as handle:
                handle.write("\n".join(tree_outline(page)) + "\n")
    return data


layout_sweep.measure = audit_measure


def tab_walk(page, limit=260):
    """Tab through the page from the top. Returns the stops, what Tab missed and the focus styles."""
    # the starting point: a probe at the very top that takes the focus and is removed again (a page that moved the
    # focus into its content after a navigation would otherwise be walked from there)
    page.evaluate("() => { window.scrollTo(0, 0); const probe = document.createElement('span'); probe.tabIndex = -1; document.body.prepend(probe); probe.focus(); probe.remove() }")
    stops, bodies, stuck, trap, modal_loop = [], 0, 0, False, False
    for _ in range(limit):
        page.keyboard.press("Tab")
        page.wait_for_timeout(90)
        info = page.evaluate(FOCUS_JS)
        if info.get("body"):
            # the end of the document: one more Tab wraps to the top
            bodies += 1
            if bodies >= 2:
                break
            continue
        bodies = 0
        if info["seen"]:
            if stops and stops[-1]["id"] == info["id"]:
                # the browser's own video controls are several stops inside one element
                stuck += 1
                if stuck >= (16 if info["tag"] in ("video", "audio") else 3):
                    # the only control of a modal dialog keeps the focus by design: its way out is checked apart
                    trap = not info.get("modal")
                    modal_loop = bool(info.get("modal"))
                    break
                continue
            break
        stuck = 0
        stops.append(info)
    after = page.evaluate(AFTER_WALK_JS)
    no_indicator, weak = [], []
    for stop in stops:
        rest = after["rest"].get(stop["id"], {})
        focus = stop["style"]
        label = f'{stop["tag"]} "{stop["name"]}"'
        if focus["outline"] and focus["outline"] != rest.get("outline"):
            continue
        if focus["shadow"] != rest.get("shadow") and focus["shadow"] != "none":
            continue
        if any(focus[key] != rest.get(key) for key in ("border", "bg", "deco", "color")):
            weak.append(label)
        else:
            no_indicator.append(label)
    backward = []
    for previous, stop in zip(stops, stops[1:]):
        if stop["top"] < previous["top"] - 60 and not stop["hidden"] and not previous["hidden"]:
            backward.append(f'"{previous["name"]}" ({previous["top"]}) -> "{stop["name"]}" ({stop["top"]})')
    return {
        "stops": len(stops), "order": [f'{stop["tag"]}{"[" + stop["role"] + "]" if stop["role"] else ""} "{stop["name"]}"' for stop in stops][:120],
        "hidden": [f'{stop["tag"]} "{stop["name"]}"' for stop in stops if stop["hidden"]],
        "notInView": [f'{stop["tag"]} "{stop["name"]}"' for stop in stops if not stop["hidden"] and not stop["inView"]],
        "covered": [f'{stop["tag"]} "{stop["name"]}" under {stop["sticky"]}' for stop in stops if stop["covered"] and not stop["hidden"]],
        "unnamed": [stop["sig"] for stop in stops if not stop["name"] and stop["tag"] not in ("input", "textarea", "select", "video")],
        "noIndicator": no_indicator, "weakIndicator": weak, "backward": backward, "trap": trap, "modalLoop": modal_loop, "hitLimit": len(stops) >= limit - 2,
        "missed": after["missed"], "roleOnly": after["roleOnly"], "pointerOnly": after["pointer"], "pointerOnlyCount": after["pointerCount"], "clickToClose": after["backdrop"],
    }


def skip_link_check(page):
    """The first Tab stop is the skip link, and Enter moves the focus into the main content."""
    page.evaluate("() => { window.scrollTo(0, 0); if (document.activeElement && document.activeElement.blur) document.activeElement.blur() }")
    page.keyboard.press("Tab")
    page.wait_for_timeout(120)
    first = page.evaluate("() => { const el = document.activeElement; const r = el.getBoundingClientRect(); return { tag: el.tagName, href: el.getAttribute('href') || '', text: (el.innerText || '').trim().slice(0, 40), shown: r.width > 1 && r.height > 1 && r.top >= 0 && r.left >= 0 } }")
    result = {"first": f'{first["tag"].lower()} "{first["text"]}" {first["href"]}', "isSkipLink": first["tag"] == "A" and "#main" in first["href"], "visibleOnFocus": first["shown"], "movesFocus": None}
    if result["isSkipLink"]:
        page.keyboard.press("Enter")
        page.wait_for_timeout(250)
        result["movesFocus"] = page.evaluate("() => { const el = document.activeElement; const main = document.getElementById('main-content') || document.querySelector('main'); return !!(el && main && (el === main || main.contains(el))) }")
    return result


def dialog_check(page, trigger, touch=False):
    """Opens a dialog with its trigger: where the focus lands, whether Tab stays inside, Escape closes it and the
    focus returns."""
    result = {"opened": False}
    try:
        trigger.focus(timeout=2000)
    except Exception:
        pass
    trigger_text = ""
    try:
        trigger_text = trigger.inner_text(timeout=1000).strip()[:40]
    except Exception:
        pass
    page.keyboard.press("Enter")
    page.wait_for_timeout(600)
    info = page.evaluate(DIALOG_JS)
    if info is None:
        # some triggers only react to a click
        if not press_button(trigger, touch):
            return result
        page.wait_for_timeout(600)
        info = page.evaluate(DIALOG_JS)
        result["keyboardOpens"] = False
        if info is None:
            return result
    else:
        result["keyboardOpens"] = True
    result.update({"opened": True, "dialog": info, "axe": run_axe(page)})
    escaped = False
    for _ in range(40):
        page.keyboard.press("Tab")
        page.wait_for_timeout(50)
        inside = page.evaluate("() => { const all = [...document.querySelectorAll('[role=dialog], [role=alertdialog], dialog[open]')]; const d = all[all.length - 1]; return !!(d && d.contains(document.activeElement)) }")
        if not inside:
            escaped = True
            break
    result["tabStaysInside"] = not escaped
    page.keyboard.press("Escape")
    page.wait_for_timeout(500)
    result["escapeCloses"] = page.evaluate(DIALOG_JS) is None
    result["focusReturns"] = page.evaluate("(text) => { const el = document.activeElement; return !!(el && el !== document.body && (!text || (el.innerText || '').trim().slice(0, 40) === text)) }", trigger_text)
    result["focusAfter"] = page.evaluate("() => { const el = document.activeElement; return el ? el.tagName.toLowerCase() + ' \"' + (el.innerText || el.getAttribute('aria-label') || '').trim().slice(0, 30) + '\"' : '' }")
    return result


def student_to_result(page, prefix, code, labels, on_state=None):
    """The student run of the layout sweep (consent, instructions, a short Stroop task, the result page)."""
    page.goto(f"{prefix}/consent?code={code}", wait_until="networkidle", timeout=45000)
    page.wait_for_timeout(800)
    if on_state:
        on_state("consent")
    boxes = page.get_by_role("checkbox")
    for index in range(boxes.count()):
        try:
            boxes.nth(index).check(timeout=2000)
        except Exception:
            pass
    cont = find_button(page, labels, labels.get("pages.consent.card.continueButton"))
    if cont is None or not press_button(cont, False):
        raise RuntimeError("no continue button on consent")
    page.wait_for_url(re.compile(r"/instructions"), timeout=15000)
    page.wait_for_timeout(1000)
    if on_state:
        on_state("instructions")
    begin = find_button(page, labels, labels.get("pages.instructions.card.beginButton"))
    if begin is None or not press_button(begin, False):
        raise RuntimeError("no begin button on instructions")
    page.wait_for_url(re.compile(r"/task"), timeout=15000)
    page.wait_for_timeout(1500)
    for index in range(80):
        if "/result" in page.url:
            break
        page.keyboard.press("r" if index % 2 == 0 else "b")
        page.wait_for_timeout(700)
    page.wait_for_url(re.compile(r"/result"), timeout=20000)
    page.wait_for_timeout(2500)
    if on_state:
        on_state("result")


def keyboard_job(job):
    """Desktop only: the Tab walk of one page (or of the student run, or of the instructor's pages) and the flows."""
    from playwright.sync_api import sync_playwright

    base, locale, page_id, session = job["base"], job["locale"], job["page"], job["session"]
    labels = Labels(locale)
    record = {"locale": locale, "page": page_id, "viewport": "1280x800", "walks": {}, "flows": {}, "errors": []}
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        context = new_context(browser, locale, 1280, 800, False)
        if session:
            context.add_init_script(f"try {{ localStorage.setItem('cogclass_instructor_token_{session['code']}', '{session['token']}') }} catch (e) {{}}")
        page = context.new_page()
        prefix = f"{base}/{locale}"

        def walk(name):
            record["walks"][name] = tab_walk(page)

        try:
            if page_id.startswith("kbd:static:"):
                path = page_id[len("kbd:static:"):]
                page.goto(prefix + path, wait_until="load", timeout=45000)
                page.wait_for_timeout(1500)
                record["flows"]["skipLink"] = skip_link_check(page)
                page.goto(prefix + path, wait_until="load", timeout=45000)
                page.wait_for_timeout(1500)
                walk("page")
            elif page_id == "kbd:student":
                student_to_result(page, prefix, session["code"], labels, walk)
                end = find_button(page, labels, labels.get("pages.result.submission.endSharingButton"))
                if end is None:
                    record["flows"]["endSharing"] = {"opened": False, "note": "no button to end the sharing on the result page"}
                else:
                    record["flows"]["endSharing"] = dialog_check(page, end)
                    if not record["flows"]["endSharing"]["opened"]:
                        # an inline confirmation instead of a dialog: what shows after the press
                        record["flows"]["endSharing"]["inline"] = page.evaluate("() => { const el = document.activeElement; return { focus: el ? el.tagName.toLowerCase() + ' \"' + (el.innerText || '').trim().slice(0, 40) + '\"' : '', alerts: [...document.querySelectorAll('[role=alert], [role=status], [aria-live]')].map((a) => (a.innerText || '').trim().slice(0, 80)).filter(Boolean).slice(0, 4) } }")
                        record["flows"]["endSharing"]["axe"] = run_axe(page)
            elif page_id == "kbd:instructor":
                page.goto(f"{prefix}/instructor/session/{session['code']}", wait_until="networkidle", timeout=45000)
                page.wait_for_timeout(1500)
                walk("session")
                button = find_button(page, labels, labels.get("pages.instructorSession.controls.projector"))
                if button is not None and press_button(button, False):
                    page.wait_for_timeout(2500)
                    walk("projector")
            elif page_id == "kbd:flows":
                # the header's menus: every button with aria-expanded or aria-haspopup
                page.goto(prefix, wait_until="load", timeout=45000)
                page.wait_for_timeout(1500)
                menus = []
                triggers = page.locator("header button[aria-expanded], header button[aria-haspopup]")
                for index in range(triggers.count()):
                    trigger = triggers.nth(index)
                    if not trigger.is_visible():
                        continue
                    name = (trigger.get_attribute("aria-label") or trigger.inner_text()).strip()[:40]
                    trigger.focus()
                    page.keyboard.press("Enter")
                    page.wait_for_timeout(500)
                    opened = trigger.get_attribute("aria-expanded") == "true"
                    inside = page.evaluate("() => { const el = document.activeElement; return el ? el.tagName.toLowerCase() + '[' + (el.getAttribute('role') || '') + '] \"' + (el.innerText || el.getAttribute('aria-label') || '').trim().slice(0, 30) + '\"' : '' }")
                    axe = run_axe(page) if opened else None
                    page.keyboard.press("ArrowDown")
                    page.wait_for_timeout(120)
                    arrow = page.evaluate("() => { const el = document.activeElement; return el ? el.tagName.toLowerCase() + '[' + (el.getAttribute('role') || '') + '] \"' + (el.innerText || el.getAttribute('aria-label') || '').trim().slice(0, 30) + '\"' : '' }")
                    page.keyboard.press("Escape")
                    page.wait_for_timeout(400)
                    closed = trigger.get_attribute("aria-expanded") != "true"
                    back = page.evaluate("(name) => { const el = document.activeElement; return !!(el && ((el.getAttribute('aria-label') || el.innerText || '').trim().slice(0, 40) === name)) }", name)
                    menus.append({"trigger": name, "enterOpens": opened, "focusAfterOpen": inside, "focusAfterArrowDown": arrow, "escapeCloses": closed, "focusReturns": back, "axe": axe})
                record["flows"]["headerMenus"] = menus
                # the join form with a code that does not exist
                field = page.get_by_label(re.compile(re.escape(labels.messages["pages"]["landing"]["join"]["label"]), re.I)).first
                if field.count():
                    field.fill("ZZZZZZ")
                    page.keyboard.press("Enter")
                    page.wait_for_timeout(2500)
                    record["flows"]["joinError"] = page.evaluate("() => { const input = document.querySelector('input[name=code], form input'); const describedBy = input && input.getAttribute('aria-describedby'); return { url: location.pathname + location.search, invalid: input ? input.getAttribute('aria-invalid') : null, describedBy: describedBy ? describedBy.split(/\\s+/).map((id) => ((document.getElementById(id) || {}).innerText || '').trim().slice(0, 80)).join(' | ') : '', alerts: [...document.querySelectorAll('[role=alert], [role=status], [aria-live]')].map((a) => (a.getAttribute('role') || a.getAttribute('aria-live')) + ': ' + (a.innerText || '').trim().slice(0, 100)).filter((t) => t.length > 12).slice(0, 5), focus: document.activeElement ? document.activeElement.tagName.toLowerCase() : '' } }")
                    record["flows"]["joinErrorAxe"] = run_axe(page)
                else:
                    record["flows"]["joinError"] = {"note": "no join field found by its label"}
                # the feedback dialog, from the wishlist's button
                page.goto(prefix + "/requests", wait_until="load", timeout=45000)
                page.wait_for_timeout(1500)
                submit = find_button(page, labels, labels.get("pages.requests.submit"))
                if submit is None:
                    record["flows"]["feedbackDialog"] = {"opened": False, "note": "no submit button on the wishlist"}
                else:
                    record["flows"]["feedbackDialog"] = dialog_check(page, submit)
                    # the form's own errors: open again and send it empty
                    if record["flows"]["feedbackDialog"]["opened"] and press_button(submit, False):
                        page.wait_for_timeout(600)
                        record["flows"]["feedbackFields"] = page.evaluate(STRUCTURE_JS)["fields"]
                        send = page.locator("[role=dialog] button[type=submit], dialog[open] button[type=submit]").first
                        if send.count():
                            # empty the text first, so the form has something to refuse
                            for area in page.locator("[role=dialog] textarea, dialog[open] textarea").all():
                                area.fill("")
                            send.click(timeout=3000, force=True)
                            page.wait_for_timeout(800)
                            record["flows"]["feedbackEmptySubmit"] = page.evaluate("() => { const d = [...document.querySelectorAll('[role=dialog], dialog[open]')].pop(); if (!d) return { closed: true }; return { invalid: [...d.querySelectorAll('[aria-invalid=true], :invalid')].map((f) => f.tagName.toLowerCase() + '[' + (f.name || f.id) + ']'), alerts: [...d.querySelectorAll('[role=alert], [role=status], [aria-live]')].map((a) => (a.innerText || '').trim().slice(0, 100)).filter(Boolean), focus: document.activeElement ? document.activeElement.tagName.toLowerCase() + '[' + (document.activeElement.name || document.activeElement.id || '') + ']' : '', validationMessage: (d.querySelector(':invalid') || {}).validationMessage || '' } }")
                        page.keyboard.press("Escape")
                # the Create page with a task chosen
                page.goto(prefix + "/instructor", wait_until="networkidle", timeout=45000)
                page.wait_for_timeout(1500)
                row = page.locator("main button:visible", has_text=re.compile("Stroop", re.I)).first
                if row.count() and press_button(row, False):
                    page.wait_for_timeout(1500)
                    record["flows"]["createTaskChosenAxe"] = run_axe(page)
                    record["walks"]["create:task-chosen"] = tab_walk(page)
        except Exception as error:
            record["errors"].append("driver: " + str(error).splitlines()[0][:200])
        context.close()
        browser.close()
    return record


def scan_job(job):
    if job["page"].startswith("kbd:"):
        return keyboard_job(job)
    CURRENT.clear()
    CURRENT.update({"viewport": job["viewport"], "page": job["page"], "locale": job["locale"], "out": job["out"], "tree": job.get("tree", False)})
    record = layout_sweep.run_job(job)
    for step in record["steps"]:
        # the sweep's own measurements that the summary does not use
        for key in ("uncovered", "rawKeys", "rails", "projector", "clipped", "clippedCount", "fp"):
            step.pop(key, None)
    return record


def run_jobs(jobs, workers):
    if workers <= 1:
        return [scan_job(job) for job in jobs]
    with multiprocessing.Pool(workers) as pool:
        return pool.map(scan_job, jobs, chunksize=1)


def criteria(tags):
    """'wcag143' -> '1.4.3'; the level tag and best-practice stay words."""
    out = []
    for tag in tags:
        match = re.fullmatch(r"wcag(\d)(\d)(\d+)", tag)
        if match:
            out.append(".".join(match.groups()))
    return ", ".join(out) or ("best practice" if "best-practice" in tags else "")


def summarise(records):
    """{kind: {rule id: {...}}} over every record: where a rule fails, how often, with examples."""
    rules = {"violations": {}, "incomplete": {}}
    for record in records:
        for step in record.get("steps", []):
            axe = step.get("axe")
            if not axe:
                continue
            where = f'{record["locale"]} {record["page"]} @{record["viewport"]} [{step["step"].split(":")[0]}]'
            for kind in ("violations", "incomplete"):
                for item in axe[kind]:
                    entry = rules[kind].setdefault(item["id"], {"impact": item["impact"], "criteria": criteria(item["tags"]), "help": item["help"], "nodes": 0, "where": [], "examples": {}})
                    entry["nodes"] += item["count"]
                    entry["where"].append(where)
                    for node in item["nodes"]:
                        key = re.sub(r"\d+", "N", node["target"])[:120]
                        if key not in entry["examples"] and len(entry["examples"]) < 40:
                            entry["examples"][key] = {"where": where, "html": node["html"], "summary": node["summary"], "contrast": node.get("contrast")}
        for name, flow in record.get("flows", {}).items():
            for item in (flow if isinstance(flow, list) else [flow]):
                axe = item.get("axe") if isinstance(item, dict) else None
                if name.endswith("Axe") and isinstance(flow, dict):
                    axe = flow
                if not axe:
                    continue
                where = f'{record["locale"]} {record["page"]} [{name}]'
                for kind in ("violations", "incomplete"):
                    for found in axe.get(kind, []):
                        entry = rules[kind].setdefault(found["id"], {"impact": found["impact"], "criteria": criteria(found["tags"]), "help": found["help"], "nodes": 0, "where": [], "examples": {}})
                        entry["nodes"] += found["count"]
                        entry["where"].append(where)
                        for node in found["nodes"]:
                            key = re.sub(r"\d+", "N", node["target"])[:120]
                            if key not in entry["examples"] and len(entry["examples"]) < 40:
                                entry["examples"][key] = {"where": where, "html": node["html"], "summary": node["summary"], "contrast": node.get("contrast")}
    return rules


def write_summary(path, results, records):
    rules = results["rules"]
    order = {"critical": 0, "serious": 1, "moderate": 2, "minor": 3, None: 4}
    lines = ["# Accessibility scan", "", f"Base {results['base']}; locales {', '.join(results['locales'])}; {results['jobs']} page runs; axe-core {results['axe']}.", ""]
    lines += ["## axe violations by rule", "", "| rule | WCAG | impact | page states | elements | example |", "|---|---|---|---|---|---|"]
    for rule, entry in sorted(rules["violations"].items(), key=lambda item: (order.get(item[1]["impact"], 4), -len(item[1]["where"]))):
        example = next(iter(entry["examples"].values()), {"html": "", "where": ""})
        lines.append(f"| {rule} | {entry['criteria']} | {entry['impact']} | {len(entry['where'])} | {entry['nodes']} | {example['html'][:90].replace('|', '/')} ({example['where']}) |")
    lines += ["", "## axe: not decided by the tool (needs a look)", "", "| rule | WCAG | page states | elements | example |", "|---|---|---|---|---|"]
    for rule, entry in sorted(rules["incomplete"].items(), key=lambda item: -len(item[1]["where"])):
        example = next(iter(entry["examples"].values()), {"summary": "", "where": ""})
        lines.append(f"| {rule} | {entry['criteria']} | {len(entry['where'])} | {entry['nodes']} | {example['summary'][:110].replace('|', '/')} ({example['where']}) |")
    lines += ["", "## Structure", "", "| locale | page | step | lang | h1 | heading skips | main | skip link first | title |", "|---|---|---|---|---|---|---|---|---|"]
    for record in records:
        if record.get("viewport") != "1280x800":
            continue
        for step in record.get("steps", []):
            s = step.get("structure")
            if not s or (record["page"].startswith("try:") and step["step"] != "instructions"):
                continue
            lines.append(f"| {record['locale']} | {record['page']} | {step['step'].split(':')[0]} | {s['lang']} | {s['h1']} | {'; '.join(s['headingSkips'])[:80]} | {s['landmarks']['main']} | {'yes' if s['skipLink'] else 'NO'} | {s['title'][:60].replace('|', '/')} |")
    lines += ["", "## Reflow at 320 px and zoom to 200 % (640x400): sideways scrolling", "", "| locale | page | viewport | step | scroll width |", "|---|---|---|---|---|"]
    for record in records:
        if record.get("viewport") not in REFLOW_VIEWPORTS:
            continue
        for step in record.get("steps", []):
            if step.get("hscroll"):
                lines.append(f"| {record['locale']} | {record['page']} | {record['viewport']} | {step['step'].split(':')[0]} | {step['sw']} > {step['vw']} |")
    lines += ["", "## Text spacing (1.4.12): text cut only with the wider spacing", "", "| locale | page | viewport | step | cut text |", "|---|---|---|---|---|"]
    for record in records:
        for step in record.get("steps", []):
            spacing = step.get("spacing")
            if spacing and (spacing["cut"] or spacing["hscroll"]):
                detail = "; ".join(f"{key}: {text}" for key, text in list(spacing["cut"].items())[:4]) + (" + sideways scrolling" if spacing["hscroll"] else "")
                lines.append(f"| {record['locale']} | {record['page']} | {record['viewport']} | {step['step'].split(':')[0]} | {detail[:200].replace('|', '/')} |")
    lines += ["", "## Keyboard walk", "", "A modal dialog with one control keeps the focus on it by design (\"modal\" in the last column); its way out is the", "control itself and Escape. A trap is a stop that keeps the focus outside a modal dialog.", "",
              "| locale | page | state | stops | hidden stops | no focus indicator | colour-only indicator | never reached | pointer only | backward jumps | covered | trap |", "|---|---|---|---|---|---|---|---|---|---|---|---|"]
    for record in records:
        for name, walk in record.get("walks", {}).items():
            lines.append(f"| {record['locale']} | {record['page']} | {name} | {walk['stops']} | {len(walk['hidden'])} | {len(walk['noIndicator'])} | {len(walk['weakIndicator'])} | {len(walk['missed'])} | {walk['pointerOnlyCount']} | {len(walk['backward'])} | {len(walk['covered'])} | {'YES' if walk['trap'] else 'modal' if walk.get('modalLoop') else ''} |")
    lines += ["", "## Flows", ""]
    skips = [(record, record["flows"]["skipLink"]) for record in records if "skipLink" in record.get("flows", {})]
    good = [record for record, skip in skips if skip["isSkipLink"] and skip["visibleOnFocus"] and skip["movesFocus"]]
    lines.append(f"- skip link: first Tab stop, visible on focus and moving the focus into the main content on {len(good)} of {len(skips)} pages" + "".join(f"; NOT on {record['locale']} {record['page']}" for record, skip in skips if record not in good))
    for record in records:
        for name, flow in record.get("flows", {}).items():
            if name.endswith("Axe") or name == "skipLink":
                continue
            slim = json.loads(json.dumps(flow))
            for item in (slim if isinstance(slim, list) else [slim]):
                if isinstance(item, dict) and isinstance(item.get("axe"), dict):
                    item["axe"] = sorted({found["id"] for found in item["axe"].get("violations", [])})
            lines.append(f"- {record['locale']} {name}: `{json.dumps(slim, ensure_ascii=False)[:700]}`")
    lines += ["", "## Driver errors (the page was not scanned)", ""]
    lines += [f"- {record['locale']} {record['page']} @{record.get('viewport', '')}: {error}" for record in records for error in record.get("errors", [])] or ["- none"]
    with io.open(path, "w", encoding="utf-8", newline="\n") as handle:
        handle.write("\n".join(lines) + "\n")


def main():
    parser = argparse.ArgumentParser(description="Accessibility scan (axe-core, structure, text spacing, reflow, keyboard walk).")
    parser.add_argument("--base", required=True, help="the running build, e.g. http://localhost:3000")
    parser.add_argument("--out", required=True, help="output folder (results.json, summary.md, tree/, screenshots)")
    parser.add_argument("--locales", default="en,de")
    parser.add_argument("--tasks", default="", help="comma-separated task ids (default: every task)")
    parser.add_argument("--groups", default="static,try,student,instructor,reflow,keyboard", help="static, try, student, instructor, reflow, keyboard")
    parser.add_argument("--workers", type=int, default=4)
    args = parser.parse_args()
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8", errors="replace", line_buffering=True)
    os.makedirs(args.out, exist_ok=True)
    locales = [code for code in args.locales.split(",") if code]
    groups = set(args.groups.split(","))
    tasks = [task for task in args.tasks.split(",") if task] or task_ids()
    response_keys = {task: info["key"] for task, info in derive_runners().items()}
    session = set_up_session(args.base) if groups & {"student", "instructor", "keyboard", "reflow"} else None
    if session:
        print(f"session {session['code']} with {session['summaries']} summaries")

    def job(locale, page, viewport, tree=False):
        return {"base": args.base, "locale": locale, "page": page, "viewport": viewport, "session": session, "out": args.out, "tree": tree,
                "responseKey": response_keys.get(page[len("try:"):]) if page.startswith("try:") else None}

    flow_pages = ["student", "instructor:session", "instructor:results", "instructor:projector"]
    jobs = []
    for locale in locales:
        for viewport in AXE_VIEWPORTS:
            if "static" in groups:
                jobs += [job(locale, "static:" + path, viewport, True) for path in STATIC_PAGES]
            if "try" in groups:
                jobs += [job(locale, "try:" + task, viewport, task in ("stroop_short", "digit_span", "framing")) for task in tasks]
            if "student" in groups:
                jobs.append(job(locale, "student", viewport, True))
            if "instructor" in groups:
                jobs += [job(locale, page, viewport, True) for page in flow_pages[1:]]
        if "reflow" in groups:
            for viewport in REFLOW_VIEWPORTS:
                jobs += [job(locale, "static:" + path, viewport) for path in STATIC_PAGES]
                jobs += [job(locale, page, viewport) for page in flow_pages]
        if "keyboard" in groups:
            jobs += [job(locale, "kbd:static:" + path, "1280x800") for path in STATIC_PAGES + ["/try/stroop_short", "/try/digit_span"]]
            jobs += [job(locale, "kbd:student", "1280x800"), job(locale, "kbd:instructor", "1280x800"), job(locale, "kbd:flows", "1280x800")]
    started = time.time()
    records = run_jobs(jobs, args.workers)
    print(f"{len(records)} page runs in {round(time.time() - started)} s")
    if session:
        api(args.base, {"action": "purge", "sessionCode": session["code"], "instructorToken": session["token"]})
    with io.open(os.path.join(ROOT, "node_modules", "axe-core", "package.json"), encoding="utf-8") as handle:
        axe_version = json.load(handle)["version"]
    results = {"base": args.base, "locales": locales, "jobs": len(records), "axe": axe_version, "rules": summarise(records), "records": records}
    with io.open(os.path.join(args.out, "results.json"), "w", encoding="utf-8") as handle:
        json.dump(results, handle, ensure_ascii=False, indent=1)
    write_summary(os.path.join(args.out, "summary.md"), results, records)
    errors = [error for record in records for error in record.get("errors", [])]
    print(f"axe rules violated {len(results['rules']['violations'])}, undecided {len(results['rules']['incomplete'])}, driver errors {len(errors)}")
    sys.exit(1 if errors else 0)


if __name__ == "__main__":
    main()
