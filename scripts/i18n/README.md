# Translating the task runtime copy

Classperiment shows a task's texts in two ways. The pages around a task (the
catalogue, the join and consent screens, the dashboard) use next-intl messages
in `messages/<locale>.json`. The task itself (its instructions, the runner and
the result view) is written in English JSX, and a small DOM rewrite
(`src/lib/tasks/runtimeLocalization.tsx`) replaces English text nodes with the
text of the page's language while the task runs. This file is about that
second part, the **runtime copy**.

English is the key. Nothing here is a message ID: a key is the exact English
text the browser shows.

## The files

```
src/lib/tasks/runtimeCopy/
  types.ts            shapes and the section() helper
  apply.ts            the replacement rule (exact first, then substrings)
  index.ts            the lookup: getRuntimeReplacementTable(locale, task, section)
  coverage.ts         when a block counts as complete (manifest and report)
  dom.ts              the DOM side of the rewrite
  neutral.ts          texts that need no translation (units, letters, numbers)
  locales.ts          GENERATED index and manifest - never edit
  all.ts              GENERATED test-only entry - never edit, never import in app code
  _template/en.json   GENERATED English template - never edit
  de/_shared.ts       the German shared table (keys several tasks use)
  de/<task>.ts        one German block per task
  <locale>/...        the same for every further language
```

A block has three sections: `instructions`, `runner` (also used by the
task's preview) and `summary` (the result view, the held view and the
projector panel). Each section has `exact` pairs and `substring` pairs:

```ts
import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section(
        { "Flanker Task": "Tâche de Flanker" },        // exact
        { "Trial ": "Essai " }                           // substring
    ),
    runner: section({ "← Left": "← Gauche", "Right →": "Droite →" })
} satisfies TaskRuntimeCopyEntry
```

Keep a translator comment next to the pair it explains, as the German files
do.

## What a key is

- **The whole raw value of one text node** (or of an `aria-label`, `title` or
  `placeholder`). It is untrimmed and whitespace-sensitive: `" of 40"` with
  its leading space is a different key from `"of 40"`.
- **No placeholders.** Numbers are written out (`"Trial 3 of 12"` is not a
  key; `"Trial "` and `" of 12"` are, because code splits the sentence around
  the numbers). A number that comes from a task's settings appears in the key
  exactly as the default settings render it.
- **Fragments.** 593 German keys (567 in task blocks, 26 in the shared table) are parts of a sentence that JSX splits
  around a value (`"Your task is to identify the direction of the "` +
  `"CENTER arrow"` + `" as quickly ..."`). Translate each piece so the
  pieces read as one sentence in their fixed order; the German files show
  how (imperatives instead of verb-final clauses). If your language cannot
  keep the English order, the task's code needs a change: report it, do not
  force it.
- **Substring pairs** are applied inside every text of the section, after the
  exact pair, longest first. Use them only for short labels that are glued to
  a number (`"Trial "`, `"Errors: "`), never for a word that could occur in a
  stimulus.

## What must never be translated

- **Stimulus words and sentences.** The word lists, the letter strings, the
  statements of the truth effect, the names of evaluative conditioning: they
  are material and come from the material modules (`*Materials.ts`), not from
  here. No key may equal a stimulus, and no substring key may occur inside
  one (`tests/runtimeCopyStimulusProtection.test.ts` checks every locale).
  Note that previews use the runner table, so a preview's example word is a
  stimulus too.
- **Which stimuli a locale is checked against** comes from the material
  registry: the locale's own material variant when the task has one (exact
  code or base language), else the task's fallback material (English for most
  tasks, German for the seven tasks without English material, which since
  v0.23 have French, Spanish, Italian and Portuguese variants, since December 2026 Greek, Polish, Turkish, Chinese and Japanese, since January 2027 Arabic, Persian, Hebrew and Hungarian ones). So a further language is
  checked against the English stimuli until it gets a variant, and against
  its own variant as soon as the spec has one (the per-language lists of the
  test run over every material language of the generated index).
- **What counts as a stimulus:** the items a task presents as material to be
  judged, remembered, compared or answered: word lists, sentences, scenarios,
  names, and the questions of a measurement with their answer options. The UI
  labels a material module also carries are not stimuli and may be
  translated by the shared table: buttons, headings, hints, status lines,
  table captions and headers (counting_bounces' "Correct"), round labels and
  the explanations of the result view.
- **Key letters and digits** (F, J, R, B, 1 to 9, the space bar label where
  the task names a key). Stroop's R and B stay R and B.
- **Numbers and units** (`ms`, `%`, `px`); see `neutral.ts`.

## Adding a language

1. The language must be in `src/lib/locale/registry.ts` with status
   `preview` (or `live`: fr, es, it and pt-BR since v0.23, pl and ja since v1.1, tr since v1.2, hu since v1.3). The pseudo
   locale `fr-XA` never has files. Only en and de are bundled with every
   page; every other language, live or preview, is loaded on demand, file
   by file: a task page fetches the shared table and its task's block and
   waits at most a few seconds for them before it shows the task in English
   (`loadRuntimeCopy` in `index.ts`).
2. Create `src/lib/tasks/runtimeCopy/<locale>/`, start with `_shared.ts`,
   then one file per task. A task you have not started has no file.
3. Regenerate the index and manifest:
   `node scripts/i18n/generateRuntimeCopyIndex.cjs`
4. Check your progress:
   `npx tsx scripts/i18n/runtimeCopyReport.ts <locale>` (add `--all` for full
   lists). Per task it prints the missing keys, stale keys (your key no longer
   exists in English), values identical to English, values whose digits
   differ from the key's, the fragment keys, and whether the block is complete.
   It writes nothing.
5. Look at it: build with
   `ALLOW_PREVIEW_LOCALES=1 NEXT_PUBLIC_PREVIEW_LOCALES=<locale> npm run build`
   (a local build only; the prebuild guard refuses the variable without the
   opt-in) and open `/<locale>/try/<task>`.
6. When the owner switches it to `live` in the registry, run
   `node scripts/i18n/messagesDrift.cjs --write` once: it creates the source
   record `scripts/i18n/status/<locale>.source.json`, without which
   `tests/messagesDrift.test.ts` fails (see "Message files" below).

### Complete, all or nothing

The English template (`_template/en.json`) lists, per task and section, every
English text a block has to cover: what the static extractor
(`scripts/i18n/runtimeStrings.ts`) finds in the task's module plus every key
of the German dictionary (which adds texts assembled at runtime). Each entry
carries the German text as a reference and its kind (`fragment`,
`has-digits`, `attribute`, `summary`, `substring`).

A block is **complete** when the language's shared table is complete and
every template key of the task is covered: as an exact or substring key of
its own, or by substring keys inside it that leave none of its English
letters, or by the same substring keys German uses for it (when German has
no entry of its own for it either). A shared `"Trial "` alone therefore
never makes `"Trial 3 of 40 complete"` count as covered, because German has
that sentence as an exact entry. (German itself, the reference, counts any
substring key inside a text, as the smoke gate does.) A task without a file is complete as soon as
the shared table covers its keys.

**Tasks whose copy is in code.** stroop_short, left_right and
hearts_and_flowers keep their copy in code and have intentionally empty
blocks. They have no key in the English template and their material carries
no version: their runner picks its texts from its own copy table by material
language. For German nothing changes (the German copy is in the code, the
shared table adds the rest). For every other language such a task counts as
complete only when its code copy has that language, i.e. its material spec
has a variant for it (the generated material index); otherwise the manifest
leaves it out, the task gets the empty table and stays wholly English
instead of showing the shared table's strings next to its English code copy
(before v0.22.0's X2 a complete Italian shared table made `/it/try/left_right`
show Italian "Tasti di risposta" under an English title). The report prints
"copy in code without <locale>: stays English" for them. Such texts can also
escape the rewrite on their own: left_right renders
`{copy.totalTrials}: {config.trialsCount}`, three text nodes ("Total trials",
": ", "40"), so the shared substring key `"Total trials: "` never matches
there, while simon's JSX literal `Total trials: {n}` gives the node
"Total trials: " that it does match. endowment_hypothetical has no template
key either, but its texts are versioned material (its own `*Materials.ts`
module): like every material task without a variant for the language it
keeps the shared table around the English material and the "Material in
English" badge, so the rule leaves it out.

A production build uses a language's block **only when it is complete**;
otherwise the whole task stays English, so no screen mixes two languages
(within what the template can see; see "Seeing what is still English").
This holds for every language except German, also once a language goes live.
For review, a local build with `NEXT_PUBLIC_RUNTIME_COPY_PARTIAL=1` uses
every pair a block has (per string), the code-copy tasks included (so they
may mix languages there). The switch never affects a live language.

German is complete for all 88 tasks; `tests/smoke.ts` fails the build when a
rendered English string has no German entry. Any other language is checked
the same way once its manifest finds every block complete; until then the
smoke run prints one report line.

### When English changes

English keys are the identity: change an English sentence in a task and its
pair in every language goes stale. After any change to rendered English text:

```
npx tsx scripts/i18n/runtimeCopyTemplate.ts
node scripts/i18n/generateRuntimeCopyIndex.cjs
```

Both are checked by tests (`tests/runtimeCopyTemplate.test.ts`,
`tests/runtimeCopyIndex.test.ts`); the report then shows the stale key in each
language and the task falls back to English there until it is updated.

### Seeing what is still English

In a development build (`npm run dev`), a text node that stays English under
a language that has a dictionary (German aside) is recorded once in
`window.__cpRuntimeMisses` (task, section, text) and logged with
`console.debug`. Only English source texts count: texts the German table
would translate. Texts that next-intl or a task's own copy table already
rendered in the page language, and stimulus words, never appear. This also
finds texts the static template cannot see (texts held in variables or
assembled from constants), as long as German has an entry for them.

If a dictionary cannot be loaded (offline, or an old page after a new
build), the task page opens anyway and shows the tasks in English; a reload
tries again.

## Known code work per language

The rewrite cannot choose a form by number or reorder a sentence. These
places need code, not data, when a language demands it:

- **Singular and plural chosen in code** (English picks the form): the shared
  `" step back"` / `" steps back"`; delay_discounting `hour(s)`, `day(s)`,
  `week(s)`, `month(s)`, `year(s)`; emotional_word_memory `" second(s)"`;
  four_deck_learning `" draw(s)"`, `" decision(s)"`; repeated_pair_choices
  `"Pair direction(s)"`, `" checked triad(s)"`; weather_prediction's screen-reader line
  in the projector panel `"Cue "` / `"Cues "`. Languages with more than two
  forms (Russian, Polish) or none (Chinese) need the count in the code.
- **Fragments** (593 German keys, 397 distinct in the task blocks) where a language needs another word order.
- **card_sorting's screen-reader descriptions** come from a grammar table in
  `cardSortingLogic.ts` (gender and plural), not from this copy.
- **Texts in code tables**, outside this copy: stroop_short, left_right,
  hearts_and_flowers, counting_bounces and the decision tasks keep runner text
  in their material or copy tables; they are translated with the task
  material, not here.

## Message files: keeping the live languages in step

`messages/<code>.json` of a further language is sparse: a key it lacks shows
in English. Next to `scripts/i18n/status/<code>.status.json` (machine-draft or
reviewed) each live further language has a source record,
`scripts/i18n/status/<code>.source.json`: per translated key a hash of the
English text the translation was made from and one of the translation. The
import writes it for every text it brings in (new or changed texts only, so
importing a whole export again hides nothing).

```
node scripts/i18n/messagesDrift.cjs [--locale fr] [--all]       # the report
node scripts/i18n/messagesDrift.cjs --write                       # record hand edits and merged texts
node scripts/i18n/messagesDrift.cjs --locale fr --confirm <key>   # the old text still fits the new English
node scripts/i18n/messagesDrift.cjs --write --baseline            # accept what is open now
```

Per language the report lists the English keys the file lacks (texts with a
letter), the keys whose English changed after the translation, and
translations the record does not know yet. `tests/messagesDrift.test.ts`
fails for all of these except what the record's baseline accepts (in v0.26
the 18 texts per language whose English changed with the English material of
v0.23). After merging branches that add or edit translations, run `--write`,
then the report: a key still listed as new is a text that changed in English
only. The page texts held in code (below) and the runtime copy are not part
of this record.

## Page texts held in code

Some pages keep their texts in code instead of messages: the support page
and the news page's own texts (`src/content/<page>/<code>.ts`), the news
feed's own texts (`src/content/news/overlays/<code>.ts`, field `feed`) and
the wishlist (`src/content/featureRequests/<code>.ts`). They have their own
export and import, the siblings of `export.cjs` / `import.cjs` (messages and
task texts), with the same row shape and conventions:

```
node scripts/i18n/contentExport.cjs --locale fr [--csv] [--out <file>]
node scripts/i18n/contentImport.cjs --locale fr <file> [--status machine-draft|reviewed] [--dry-run]
node scripts/i18n/contentReport.cjs [--locale fr]
```

- **Rows:** `key`, `namespace`, `en`, `de` (reference), `target` (the
  language's current text, empty when there is none), `args` (placeholders),
  `status`, `notes`, `file` (where the text goes). Keys: `support.<path>`
  (`support.why.paragraphs.0`), `news.<path>`, `newsFeed.title` /
  `subtitle` / `fromWishlist`, `wishlist.area.<id>.label` / `note`,
  `wishlist.entry.<id>.title` / `description` / `reason`. The default
  output is `<temp>/classperiment-i18n/content.<code>.json`; a path in a
  `messages/` folder is refused.
- **Never exported:** the legal pages (privacy, impressum, accessibility)
  stay English for a further language until a reviewed translation exists
  (they show the fallback notice), and the import refuses any row of them.
  The news entries (the release notes in `src/lib/news.ts`) stay English
  too: the page marks each with `lang="en"` and says once, in the page's
  language, that entries without a translation are shown in English
  (`pages.news.entriesInEnglish`, a message).
- **Checks on import** (any error: nothing is written): the key exists in
  English; the placeholders (`{email}`, the contact address of the news
  page) and tags are English's; an e-mail address or link of the English
  text is kept as it is; a page group (`support`, `news`) gets every one of
  its texts or none, because the page module replaces the whole page.
  Warnings: French typography (a narrow no-break space before `; : ! ? %`)
  and a length far from English. en and de (edited by hand) and the
  pseudo locale are refused; the further languages are accepted, live ones
  (fr, es, it, pt-BR, proof-read live since v0.23; pl and ja since v1.1; tr since v1.2; hu since v1.3) as well as previews.
- **What the import writes:** the page modules in English's shape, the feed
  overlay, the wishlist overlay (merged into the existing one, so a file with
  a few wishes keeps the others), the registration in `src/content/index.ts`
  or the overlay's `index.ts` (an import line and an entry, the only change
  `checkLanguageDiff.cjs` allows there), and the status of each text in
  `scripts/i18n/status/<code>.status.json` under `content:<key>`. Files are
  written with CRLF like the hand-written modules.
- **Round trip:** export, fill the `target` column, import with `--dry-run`
  (it names the files it would write), then without. Exporting again shows
  the imported texts in `target`.

`node scripts/updateTaskMessages.cjs --locale <code>` (the messages
generator) prints one line per file it wrote: the file and how many
`tasks.*` keys it added, changed or removed.
