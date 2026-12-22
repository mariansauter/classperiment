"""Shared helpers of the layout sweep and the key-press smoke (v0.22.0): labels from the locale's own data, the
pseudo-locale reversal, button handling, the browser context. See scripts/sweep/README.md."""
import io
import json
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PSEUDO_LOCALES = {"fr-XA"}
PHONE_UA = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36"
DESKTOP_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36"
# the same stimuli on every run: Math.random seeded before the page's own scripts
SEED_JS = "(() => { let a = 0x9e3779b9; Math.random = function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } })()"
PSEUDO_ACCENTS = {"à": "a", "ç": "c", "é": "e", "ñ": "n", "ø": "o", "š": "s", "œ": "oe", "À": "A", "Ç": "C", "É": "E", "Ñ": "N", "Ø": "O", "Š": "S", "Œ": "Oe"}
# classification by the English source text; the label used is the swept locale's own text for that entry
ADVANCE_TEXT = re.compile(r"^(start|begin|continue|next|ready|go|ok|okay|i understand|understood|i'm ready|let's go|on to|to the task|show)\b", re.I)
AVOID_TEXT = re.compile(r"^(exit|end|cancel|back|skip|restart|again|close|quit|abort|menu|repeat|download|done|retry|reload|return|hide|leave|stop|reset|delete|clear|view instructions|all tasks|give feedback)\b", re.I)
ADVANCE_KEY = re.compile(r"(start|begin|continue|next|ready|confirm)[A-Za-z]*Button$", re.I)
AVOID_KEY = re.compile(r"(exit|end|cancel|back|skip|restart|again|close|quit|abort|menu|repeat|download|done|retry|reload|return|hide|leave|stop|reset)[A-Za-z]*Button$", re.I)
PAIR = re.compile(r'^\s*"((?:[^"\\]|\\.)*)":\s*"((?:[^"\\]|\\.)*)",?\s*$')


def depseudo(text):
    """Reverts the pseudo transform on a visible text: padding syllables, brackets and accents stripped."""
    out = re.sub(r"\s?·ɑ·", "", text or "")
    out = out.replace("⟦", "").replace("⟧", "")
    return "".join(PSEUDO_ACCENTS.get(ch, ch) for ch in out)


def normalise(text):
    return re.sub(r"\s+", " ", text or "").strip().lower()


def deep_merge(base, over):
    out = dict(base)
    for key, value in over.items():
        out[key] = deep_merge(base[key], value) if isinstance(value, dict) and isinstance(base.get(key), dict) else value
    return out


def read_json(path):
    with io.open(path, encoding="utf-8-sig") as handle:
        return json.load(handle)


def load_messages(locale):
    """The messages a page in this locale shows: the locale's sparse file over English (the pseudo locale: English)."""
    english = read_json(os.path.join(ROOT, "messages", "en.json"))
    path = os.path.join(ROOT, "messages", f"{locale}.json")
    if locale in PSEUDO_LOCALES or locale == "en" or not os.path.exists(path):
        return english
    return deep_merge(english, read_json(path))


def leaves(tree, prefix=""):
    for key, value in tree.items():
        if isinstance(value, dict):
            yield from leaves(value, prefix + key + ".")
        elif isinstance(value, str):
            yield prefix + key, value


def message(messages, key):
    node = messages
    for part in key.split("."):
        node = node[part]
    return node


def runtime_pairs(locale):
    """(English, shown) pairs of the texts inside the tasks: English for en and the pseudo locale, the locale's
    runtime copy (src/lib/tasks/runtimeCopy/<locale>/) otherwise."""
    folder = os.path.join(ROOT, "src", "lib", "tasks", "runtimeCopy", "de" if locale == "en" or locale in PSEUDO_LOCALES else locale)
    if not os.path.isdir(folder):
        return []
    pairs = []
    for name in sorted(os.listdir(folder)):
        if not name.endswith(".ts"):
            continue
        with io.open(os.path.join(folder, name), encoding="utf-8") as handle:
            for line in handle:
                match = PAIR.match(line)
                if match:
                    english = json.loads('"' + match.group(1) + '"')
                    shown = json.loads('"' + match.group(2) + '"')
                    pairs.append((english, english if locale == "en" or locale in PSEUDO_LOCALES else shown))
    return pairs


class Labels:
    """The button labels of one locale, from its messages file and its runtime copy."""

    def __init__(self, locale):
        self.locale = locale
        self.messages = load_messages(locale)
        english = load_messages("en")
        self.advance = set()
        self.avoid = set()
        for key, value in leaves(self.messages):
            if "{" in value or len(value) > 40:
                continue
            try:
                source = message(english, key)
            except (KeyError, TypeError):
                source = value
            if AVOID_KEY.search(key) or AVOID_TEXT.search(source):
                self.avoid.add(normalise(value))
            elif ADVANCE_KEY.search(key) or ADVANCE_TEXT.search(source):
                self.advance.add(normalise(value))
        for source, shown in runtime_pairs(locale):
            if len(source) > 40 or not source.strip():
                continue
            if AVOID_TEXT.search(source.strip()):
                self.avoid.add(normalise(shown))
            elif ADVANCE_TEXT.search(source.strip()):
                self.advance.add(normalise(shown))
        self.advance -= self.avoid

    def visible(self, text):
        return normalise(depseudo(text) if self.locale in PSEUDO_LOCALES else text)

    def get(self, key):
        return normalise(message(self.messages, key))


def find_button(page, labels, wanted, scope=None):
    """The first visible, enabled button whose text (reverted for the pseudo locale) equals the label."""
    buttons = (scope or page).locator("button:visible")
    for index in range(buttons.count()):
        button = buttons.nth(index)
        try:
            if labels.visible(button.inner_text(timeout=500)) == wanted and button.is_enabled():
                return button
        except Exception:
            continue
    return None


def press_button(button, touch):
    try:
        if touch:
            button.tap(timeout=3000)
        else:
            button.click(timeout=3000)
        return True
    except Exception:
        try:
            button.click(timeout=3000, force=True)
            return True
        except Exception:
            return False


def card_buttons(page, labels):
    """(text, button) of the visible, enabled buttons in the task card that are not exit/back-like."""
    card = page.locator(".rounded-\\[28px\\]").first
    scope = card if card.count() else page
    buttons = scope.locator("button:visible")
    out = []
    for index in range(buttons.count()):
        button = buttons.nth(index)
        try:
            text = labels.visible(button.inner_text(timeout=500))
            enabled = button.is_enabled()
        except Exception:
            continue
        if text and enabled and text not in labels.avoid:
            out.append((text, button))
    return out


def new_context(browser, locale, width, height, touch):
    options = {"viewport": {"width": width, "height": height}, "locale": "en-GB" if locale in PSEUDO_LOCALES else locale}
    if touch:
        options.update(is_mobile=True, has_touch=True, device_scale_factor=2, user_agent=PHONE_UA)
    context = browser.new_context(**options)
    context.add_init_script(SEED_JS)
    # analytics stay out of the measurement
    context.route(lambda url: "/cp.js" in url or "/api/cp" in url, lambda route: route.abort())
    return context
