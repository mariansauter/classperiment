"""Unit tests of the known-findings list of the layout sweep (known_findings.py), with fixture result lists.
Run: python -m unittest discover -s scripts/sweep -p "test_*.py"   (not part of npm test; no browser needed)"""
import io
import json
import os
import tempfile
import unittest

from known_findings import KNOWN_FINDINGS_FILE, covering_entries, load_known, masked_by_baseline, resolved_entries, split_findings, summarize, validate

ENTRY = {"locale": "fr-XA", "page": "try:four_deck_learning", "viewport": "320x700", "rule": 2,
         "detail": "div[data-fdl-start-screen]", "since": "2026-11-09", "reference": "Batch 8 (b)"}
ROOM = {"locale": "de", "page": "try:cancellation_task", "viewport": "320x700", "rule": 5,
        "detail": "room-notice", "since": "2026-11-09", "reference": "Batch 8 (c)"}
KNOWN = [ENTRY, ROOM]
# the seed entry of the retrieval task (module X's final sweep), kept here as a fixture: the real list loses its
# entries once the sweep reports them as resolved, and removing one needs no test edit
RIF_SEED = {"locale": "fr-XA", "page": "try:retrieval_induced_forgetting", "viewport": "320x700", "rule": 2,
            "detail": "div[data-rif-screen]", "since": "2026-11-09 (v0.22.0, module X final sweep)",
            "reference": "Batch 8 (b): nowrap start button wider than the card at 320 px"}


class KnownFindingsTest(unittest.TestCase):
    def test_the_list_is_valid(self):
        # no count: an entry the sweep reports as resolved is removed from the list without a test edit
        entries = load_known(KNOWN_FINDINGS_FILE)
        self.assertEqual(validate(entries), [])
        self.assertTrue(all(entry["reference"].strip() for entry in entries))

    def test_an_entry_covers_a_finding_by_locale_page_viewport_rule_and_detail_part(self):
        detail = '6.6 px: div[data-fdl-start-screen].flex.max-w-xl.flex-col "Start"'
        self.assertEqual(covering_entries(KNOWN, "fr-XA", "try:four_deck_learning", "320x700", 2, [detail]), [0])
        # the pixel amount may vary from run to run
        self.assertEqual(covering_entries(KNOWN, "fr-XA", "try:four_deck_learning", "320x700", 2, [detail.replace("6.6", "9.1")]), [0])
        for other in (("de", "try:four_deck_learning", "320x700", 2), ("fr-XA", "try:four_deck_learning", "336x740", 2),
                      ("fr-XA", "try:four_deck_learning", "320x700", 3), ("fr-XA", "try:flanker", "320x700", 2)):
            self.assertEqual(covering_entries(KNOWN, *other, [detail]), [], other)
        self.assertEqual(covering_entries(KNOWN, "fr-XA", "try:four_deck_learning", "320x700", 2, ["4 px: button.start"]), [])

    def test_split_an_entry_covers_its_whole_finding_and_nothing_else(self):
        card = '6.6 px: div[data-fdl-start-screen].flex "Start"'
        # the finding of rule 2 has three elements (one cause); rule 3 on the same page is another finding
        items = {2: [card, "2.6 px: p.text-lg", "2.6 px: button[data-fdl-button]"], 3: ['bracket: span "x"']}
        unknown, matched = split_findings(KNOWN, "fr-XA", "try:four_deck_learning", "320x700", items)
        self.assertEqual(unknown, {3: ['bracket: span "x"']})
        self.assertEqual(matched, [(0, 2, card + " (+2 more)")])
        # the entry's own element comes first in the reported detail, whatever the order of the run
        unknown, matched = split_findings(KNOWN, "fr-XA", "try:four_deck_learning", "320x700", {2: ["2.6 px: p.text-lg", card]})
        self.assertEqual((unknown, matched), ({}, [(0, 2, card + " (+1 more)")]))
        # without the entry's own element the rest of the row is no known finding: it fails
        unknown, matched = split_findings(KNOWN, "fr-XA", "try:four_deck_learning", "320x700", {2: ["2.6 px: p.text-lg"]})
        self.assertEqual((unknown, matched), ({2: ["2.6 px: p.text-lg"]}, []))
        # the same element on another viewport, page or locale is not covered
        for other in (("fr-XA", "try:four_deck_learning", "336x740"), ("fr-XA", "try:flanker", "320x700"), ("de", "try:four_deck_learning", "320x700")):
            self.assertEqual(split_findings(KNOWN, *other, {2: [card]}), ({2: [card]}, []), other)
        # only known findings: nothing fails
        unknown, matched = split_findings(KNOWN, "de", "try:cancellation_task", "320x700", {5: ["room-notice"]})
        self.assertEqual(unknown, {})
        self.assertEqual(matched, [(1, 5, "room-notice")])
        # two entries on one row both count as occurring (neither is reported as resolved)
        twice = KNOWN + [dict(ENTRY, detail="p.text-lg")]
        unknown, matched = split_findings(twice, "fr-XA", "try:four_deck_learning", "320x700", {2: [card, "2.6 px: p.text-lg"]})
        self.assertEqual(unknown, {})
        self.assertEqual([index for index, _, _ in matched], [0, 2])
        # a rule without elements is no finding
        self.assertEqual(split_findings(KNOWN, "fr-XA", "try:four_deck_learning", "320x700", {2: []}), ({}, []))

    def test_the_seed_entry_covers_the_three_elements_of_the_retrieval_task_at_320(self):
        # module X's final sweep: "10.6 px: div[data-rif-screen]... (+2 more)" was one of the ten findings
        items = {2: ['10.6 px: div[data-rif-screen].flex.max-w-xl.flex-col "Now two sample questions."',
                     '2.6 px: p.text-lg.font-semibold "Now two sample questions."',
                     '2.6 px: button[data-rif-button].inline-flex.items-center.justify-center "Start the sample questions"']}
        unknown, matched = split_findings([RIF_SEED], "fr-XA", "try:retrieval_induced_forgetting", "320x700", items)
        self.assertEqual(unknown, {})
        self.assertEqual(len(matched), 1)
        self.assertTrue(matched[0][2].startswith("10.6 px: div[data-rif-screen]") and matched[0][2].endswith(" (+2 more)"), matched[0][2])
        # once the card no longer overflows, the entry is resolved and the button fails on its own
        unknown, matched = split_findings([RIF_SEED], "fr-XA", "try:retrieval_induced_forgetting", "320x700", {2: items[2][2:]})
        self.assertEqual((unknown, matched), ({2: items[2][2:]}, []))

    def test_a_fixture_run_known_unknown_and_resolved(self):
        # a run over fr-XA and de: four_deck_learning still breaks (known), cancellation no longer shows the room
        # message (resolved), flanker has a new finding (unknown: a failure)
        run = {
            ("fr-XA", "try:four_deck_learning", "320x700"): {2: ['6.6 px: div[data-fdl-start-screen].flex "Start"']},
            ("fr-XA", "try:flanker", "320x700"): {2: ["2 px: div.flanker"]},
            ("de", "try:cancellation_task", "320x700"): {},
        }
        failures, matched_indices = [], set()
        for (locale, page, viewport), items in run.items():
            unknown, matched = split_findings(KNOWN, locale, page, viewport, items)
            failures += [(locale, page, viewport, rule, summarize(details)) for rule, details in unknown.items()]
            matched_indices |= {index for index, _, _ in matched}
        self.assertEqual(failures, [("fr-XA", "try:flanker", "320x700", 2, "2 px: div.flanker")])
        self.assertEqual(resolved_entries(KNOWN, matched_indices, set(run)), [ROOM])
        # an entry whose page the run did not sweep is neither known nor resolved
        self.assertEqual(resolved_entries(KNOWN, set(), {("fr-XA", "try:flanker", "320x700")}), [])

    def test_an_entry_the_baseline_also_shows_is_not_resolved(self):
        # the English page gains the room message too: compare_items drops it from the German findings, so the de
        # entry matches nothing, but the message is still on the German page (it moved to the baseline findings)
        key = ("de", "try:cancellation_task", "320x700")
        unknown, matched = split_findings(KNOWN, *key, {})
        self.assertEqual((unknown, matched), ({}, []))
        masked = masked_by_baseline(KNOWN, *key, {5: ["room-notice"]})
        self.assertEqual(masked, {1})
        self.assertEqual(resolved_entries(KNOWN, masked, {key}), [])
        # another rule or element in the baseline does not mask the entry; then it is resolved as before
        for items in ({4: ["room-notice"]}, {5: ["space-gate"]}, {}):
            self.assertEqual(masked_by_baseline(KNOWN, *key, items), set(), items)
        self.assertEqual(resolved_entries(KNOWN, masked_by_baseline(KNOWN, *key, {5: ["space-gate"]}), {key}), [ROOM])

    def test_validation_and_loading(self):
        self.assertEqual(validate([ENTRY, ROOM]), [])
        self.assertTrue(validate([dict(ENTRY, rule=9)]))
        self.assertTrue(validate([{k: v for k, v in ENTRY.items() if k != "reference"}]))
        self.assertTrue(validate([ENTRY, dict(ENTRY)]))
        self.assertTrue(validate([dict(ENTRY, extra=1)]))
        self.assertEqual(load_known(os.path.join(tempfile.gettempdir(), "no-such-known-findings.json")), [])
        with tempfile.TemporaryDirectory() as folder:
            path = os.path.join(folder, "known.json")
            with io.open(path, "w", encoding="utf-8") as handle:
                json.dump({"findings": [dict(ENTRY, rule="two")]}, handle)
            with self.assertRaises(ValueError):
                load_known(path)

    def test_summarize(self):
        self.assertEqual(summarize(["a"]), "a")
        self.assertEqual(summarize(["a", "b", "c"]), "a (+2 more)")


if __name__ == "__main__":
    unittest.main()
