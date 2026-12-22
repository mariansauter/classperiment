"""Known findings of the layout sweep (v0.22.0, owner decision 27): findings that are recorded in
scripts/sweep/known-findings.json with a reference to the later fix (such as "Batch 8 (a)") are reported in their
own section and do not fail the run; an entry that did not occur in a run that swept its locale, page and viewport
is reported as resolved (remove it from the list). Pure functions, so test_known_findings.py can check them with
fixture result lists; layout_sweep.py applies them.

An entry: {"locale", "page", "viewport", "rule", "detail", "since", "reference"}. A finding is what the sweep's table
shows as one row: one rule on one swept page (locale, page, viewport) with every element that breaks it. An entry
covers the finding when locale, page, viewport and rule are equal and its "detail" occurs in the detail of one of
those elements (a stable part, such as the element selector, without the pixel amount that varies from run to run).
The further elements of the row belong to the known finding: one cause, such as a button that is wider than its card,
pushes several elements over the edge, and which ones varies with the text. Once the entry's own element no longer
occurs, the entry is resolved and what is left of the row fails again. An entry whose element the baseline locale
shows too (same page, viewport and rule) is not resolved: the comparison with the baseline hides it, it did not go
away (masked_by_baseline).
"""
import io
import json
import os

KNOWN_FINDINGS_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "known-findings.json")
FIELDS = ("locale", "page", "viewport", "rule", "detail", "since", "reference")


def load_known(path=KNOWN_FINDINGS_FILE):
    """The entries of the list ([] when the file does not exist); raises ValueError on a malformed list."""
    if not path or not os.path.exists(path):
        return []
    with io.open(path, encoding="utf-8-sig") as handle:
        data = json.load(handle)
    entries = data.get("findings") if isinstance(data, dict) else data
    problems = validate(entries)
    if problems:
        raise ValueError(f"{path}: " + "; ".join(problems))
    return entries


def validate(entries):
    """Problems of a list of entries (empty: fine)."""
    if not isinstance(entries, list):
        return ["the findings must be a list"]
    problems = []
    seen = set()
    for index, entry in enumerate(entries):
        if not isinstance(entry, dict):
            problems.append(f"entry {index} is no object")
            continue
        missing = [field for field in FIELDS if field not in entry]
        extra = [field for field in entry if field not in FIELDS]
        if missing or extra:
            problems.append(f"entry {index}: missing {missing}, unknown {extra}")
            continue
        if not isinstance(entry["rule"], int) or not 1 <= entry["rule"] <= 8:
            problems.append(f"entry {index}: rule must be 1 to 8")
        for field in ("locale", "page", "viewport", "detail", "since", "reference"):
            if not isinstance(entry[field], str) or not entry[field].strip():
                problems.append(f"entry {index}: {field} must be a non-empty string")
        key = tuple(str(entry.get(field)) for field in ("locale", "page", "viewport", "rule", "detail"))
        if key in seen:
            problems.append(f"entry {index} repeats an earlier entry")
        seen.add(key)
    return problems


def covering_entries(known, locale, page, viewport, rule, details):
    """The indices of the entries that cover one finding (details: every element that breaks the rule on this page),
    in list order."""
    return [index for index, entry in enumerate(known)
            if entry["locale"] == locale and entry["page"] == page and entry["viewport"] == viewport and entry["rule"] == rule
            and any(entry["detail"] in detail for detail in details)]


def split_findings(known, locale, page, viewport, items):
    """items: {rule: [detail, ...]} (the new findings of one page: per rule every element that breaks it). Returns
    (unknown {rule: [detail]}, matched [(entry index, rule, detail)]). A rule that an entry covers is known as a
    whole: matched has one item per covering entry, its detail names the entry's own element first and how many more
    there are. Every other rule stays unknown with all its elements."""
    unknown = {}
    matched = []
    for rule, details in items.items():
        if not details:
            continue
        indices = covering_entries(known, locale, page, viewport, rule, details)
        if not indices:
            unknown[rule] = list(details)
        for index in indices:
            own = [detail for detail in details if known[index]["detail"] in detail]
            matched.append((index, rule, summarize(own + [detail for detail in details if detail not in own])))
    return unknown, matched


def masked_by_baseline(known, locale, page, viewport, baseline_items):
    """The indices of the entries of (locale, page, viewport) whose element the baseline has at the same page and
    viewport under the same rule (baseline_items: {rule: [detail, ...]}, every finding of the baseline record), as a
    set. compare_items drops such a finding from the locale's findings, so the entry matches nothing there although
    the element is still on the page: it must not be reported as resolved."""
    masked = set()
    for rule, details in baseline_items.items():
        masked.update(covering_entries(known, locale, page, viewport, rule, details))
    return masked


def resolved_entries(known, matched_indices, covered):
    """The entries that matched nothing although the run swept their (locale, page, viewport) (covered: a set of
    such triples), in list order."""
    return [entry for index, entry in enumerate(known)
            if index not in matched_indices and (entry["locale"], entry["page"], entry["viewport"]) in covered]


def summarize(details):
    """One table cell for the findings of one rule: the first one and how many more."""
    return details[0] + (f" (+{len(details) - 1} more)" if len(details) > 1 else "")
