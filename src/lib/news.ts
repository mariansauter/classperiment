import { NEWS_OVERLAYS, type NewsOverlay } from "../content/news/overlays"
import { FEATURE_REQUESTS, type FeatureRequestEntry } from "./featureRequests"
import { intlTag, numberTag } from "./locale/format"
import { isBaseLocale, localeInfo } from "./locale/info"
import { pickLocalized, pickText, type Localized } from "./locale/content"
import type { AppLocale } from "./locale/registry"
import { SITE_ORIGIN } from "./seo"

// The news page (/news, "Neuigkeiten"): what arrived with each release, written
// for the people who run sessions, newest first, in the operator's own voice
// (v0.21.2: warmer texts, less changelog). One entry per deployment day (an
// entry may bundle several versions); `version` is the one the footer showed
// after that deployment. A wish from the list (featureRequests.ts) that was
// built in the entry's version range is listed under the entry with its
// "Try it" link, so the page never retypes task names the wishlist maintains.
// No names of colleagues: the page is public, like the wishlist.
//
// The "Semester update" block is the page's one ask: two mails a year, before
// the semesters start, requested by an ordinary mail (the request is the
// consent and the mail client keeps the record), ended by a reply. Classperiment
// stores no address. A sending tool with double opt-in may replace the mailto
// later (decision open, 2026-11); the texts never say "newsletter".
//
// Texts live here in both languages (like the wishlist and the support page);
// the footer label, the dashboard card and the what's-new link are in
// messages/*.json. A further language comes as an overlay keyed by the
// entry's id and the field (src/content/news/overlays/, v0.22.0); a missing
// entry or field shows the English text.

type LocalizedText = Localized<string>

export interface NewsEntry {
    id: string
    // the day the release went live on classperiment.com (YYYY-MM-DD)
    date: string
    // the version the footer showed after that day's deployment
    version: string
    title: LocalizedText
    summary: LocalizedText
    items?: LocalizedText[]
    // wishes with `builtIn` in this inclusive range are listed under the entry
    builtRange?: readonly [string, string]
}

export const NEWS_PAGE_PATH = "news"
export const NEWS_FEED_FILE = "feed.xml"
// the same contact as the wishlist, the accessibility statement and the legal notice
export const NEWS_CONTACT_EMAIL = "marian.sauter@uni-ulm.de"
// one subject in both languages, so one mail filter collects the requests
export const SEMESTER_UPDATE_SUBJECT = "Semester-Update"
// the dashboard card's "Hide" (NewsCard.tsx), kept per browser
export const NEWS_CARD_STORAGE_KEY = "classperiment.newsCard.dismissed"

// `locale` is a string here: useLocale() returns one, and the page paths exist for every locale
export function newsPagePath(locale: string): string {
    return `/${locale}/${NEWS_PAGE_PATH}`
}

export function newsFeedPath(locale: string): string {
    return `/${locale}/${NEWS_PAGE_PATH}/${NEWS_FEED_FILE}`
}

export function semesterUpdateMailto(): string {
    return `mailto:${NEWS_CONTACT_EMAIL}?subject=${encodeURIComponent(SEMESTER_UPDATE_SUBJECT)}`
}

export function parseVersion(version: string): [number, number, number] | null {
    const match = /^v(\d+)\.(\d+)\.(\d+)$/.exec(version)
    if (!match) return null
    return [Number(match[1]), Number(match[2]), Number(match[3])]
}

// negative when a < b, 0 when equal, positive when a > b; throws on a non-version
export function compareVersions(a: string, b: string): number {
    const pa = parseVersion(a)
    const pb = parseVersion(b)
    if (!pa) throw new Error(`not a version: ${a}`)
    if (!pb) throw new Error(`not a version: ${b}`)
    for (let index = 0; index < 3; index += 1) {
        if (pa[index] !== pb[index]) return pa[index] - pb[index]
    }
    return 0
}

type BuiltWish = FeatureRequestEntry & { builtIn: string }

function isBuilt(wish: FeatureRequestEntry): wish is BuiltWish {
    return wish.status === "built" && typeof wish.builtIn === "string"
}

// The wishes built in the entry's range, by release and then by English
// title, so every language lists them in the same order. The titles compare
// in the page language's collation (v0.22.0; the en and de order of every
// entry is pinned by tests/news.test.ts).
export function builtWishesFor(entry: NewsEntry, wishes: readonly FeatureRequestEntry[] = FEATURE_REQUESTS, locale: string): BuiltWish[] {
    if (!entry.builtRange) return []
    const [from, to] = entry.builtRange
    const collation = intlTag(locale)
    return wishes
        .filter(isBuilt)
        .filter((wish) => compareVersions(wish.builtIn, from) >= 0 && compareVersions(wish.builtIn, to) <= 0)
        .sort((a, b) => compareVersions(a.builtIn, b.builtIn) || a.title.en.localeCompare(b.title.en, collation))
}

// "7 November 2026" / "7. November 2026"; the date is a calendar day, so UTC.
// The registry's tag for numbers and dates (en-GB, de-DE), as before v0.22.0.
export function formatNewsDate(date: string, locale: AppLocale): string {
    return new Intl.DateTimeFormat(numberTag(locale), {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "UTC"
    }).format(new Date(`${date}T00:00:00Z`))
}

export const NEWS_ENTRIES: readonly NewsEntry[] = [
    {
        id: "2027-01-02-hungarian",
        date: "2027-01-02",
        version: "v1.3.0",
        title: {
            en: "New language: Hungarian",
            de: "Neue Sprache: Ungarisch"
        },
        summary: {
            en: "Classperiment now also runs in Hungarian. The pages, the texts inside all 89 tasks and the word material are translated. As with the other new languages, the translation was made by machine and has not been proof-read by a native speaker yet; each of these pages says so. If you teach in Hungarian and trip over an odd phrase, a short mail helps me a lot.",
            de: "Classperiment gibt es jetzt auch auf Ungarisch. Übersetzt sind die Seiten, die Texte in allen 89 Aufgaben und das Wortmaterial. Wie bei den anderen neuen Sprachen ist die Übersetzung maschinell entstanden und noch nicht von Muttersprachlern gegengelesen, das steht auch auf jeder dieser Seiten. Wer auf Ungarisch lehrt und über eine schiefe Formulierung stolpert: Eine kurze Mail hilft mir sehr."
        }
    },
    {
        id: "2027-01-01-polish-and-japanese",
        date: "2027-01-01",
        version: "v1.2.0",
        title: {
            en: "Three new languages: Polish, Japanese and Turkish",
            de: "Drei neue Sprachen: Polnisch, Japanisch und Türkisch"
        },
        summary: {
            en: "Classperiment now also runs in Polish, Japanese and Turkish. The pages, the texts inside all 89 tasks and the word material are translated. As with the four languages from November, the translations were made by machine and have not been proof-read by native speakers yet; each of these pages says so. If you teach in Polish, Japanese or Turkish and trip over an odd phrase, a short mail helps me a lot.",
            de: "Classperiment gibt es jetzt auch auf Polnisch, Japanisch und Türkisch. Übersetzt sind die Seiten, die Texte in allen 89 Aufgaben und das Wortmaterial. Wie bei den vier Sprachen aus dem November sind die Übersetzungen maschinell entstanden und noch nicht von Muttersprachlern gegengelesen, das steht auch auf jeder dieser Seiten. Wer auf Polnisch, Japanisch oder Türkisch lehrt und über eine schiefe Formulierung stolpert: Eine kurze Mail hilft mir sehr."
        }
    },
    {
        id: "2026-12-23-classperiment-1-0",
        date: "2026-12-23",
        version: "v1.0.3",
        title: {
            en: "Classperiment 1.0 is here",
            de: "Classperiment 1.0 ist da"
        },
        summary: {
            en: "Since 22 December Classperiment carries the version number 1.0, and the open beta is complete. The number changes nothing in the app itself: it is the same 89 tasks in six languages as the day before. What is new is that the source code is public on GitHub. If you want to know how a task shows its stimuli or computes a value, you can look it up there. The newest tasks stay \"In testing\" until they have proven themselves in class, and the four further languages keep their notice that the translation is not verified yet. Thank you to everyone who tried Classperiment during the beta and gave me feedback. Much of what is in the app today goes back to your comments. A lot has also happened since the last entry in November; the most important points are below.",
            de: "Seit dem 22. Dezember trägt Classperiment die Versionsnummer 1.0, die offene Beta ist abgeschlossen. An der App selbst ändert die Nummer nichts: Es sind dieselben 89 Aufgaben in sechs Sprachen wie am Tag davor. Neu ist, dass der Quellcode öffentlich auf GitHub liegt. Wer wissen will, wie eine Aufgabe ihre Reize zeigt oder einen Wert berechnet, kann dort nachsehen. Die neuesten Aufgaben bleiben „In Erprobung“, bis sie sich in Lehrveranstaltungen bewährt haben, und die vier weiteren Sprachen behalten ihren Hinweis, dass die Übersetzung noch nicht geprüft ist. Danke an alle, die Classperiment in der Beta ausprobiert und mir Rückmeldung gegeben haben. Vieles, was heute in der App steckt, geht auf eure Hinweise zurück. Seit der letzten Meldung im November hat sich außerdem einiges getan, das Wichtigste steht unten."
        },
        items: [
            {
                en: "The funding ended in 2026, and I have paid for the server and running costs privately since then. The page \"Support the project\" says what that costs. It is now in the menu as well, and the dashboard points to it after a session has ended. \"Not now\" keeps it quiet for 90 days.",
                de: "Die Förderung ist Ende 2026 ausgelaufen, seitdem zahle ich Server und Betrieb privat. Was das kostet, steht auf der Seite „Projekt unterstützen“. Sie ist jetzt auch im Menü zu finden, und das Dashboard weist nach einer beendeten Sitzung darauf hin. Mit „Nicht jetzt“ ist für 90 Tage Ruhe."
            },
            {
                en: "The header now reads \"Join · Tasks · Create session\". In interviews with seven lecturers, almost everyone clicked \"Try\" when they wanted to set up a session.",
                de: "Die Kopfzeile heißt jetzt „Beitreten · Aufgaben · Sitzung erstellen“. In Gesprächen mit sieben Lehrenden hatten fast alle auf „Ausprobieren“ geklickt, als sie eine Sitzung anlegen wollten."
            },
            {
                en: "In projector mode you start the task right next to the large QR code. \"Back to the dashboard\" takes you back.",
                de: "Im Projektormodus startest du die Aufgabe direkt neben dem großen QR-Code. Zurück geht es über „Zurück zum Dashboard“."
            },
            {
                en: "When you create a session, \"Publish the class result anonymously\" is pre-selected. If it stays ticked, the result appears in the rankings as \"Anonymous class\" once ten students have an evaluable result. You can switch it off when creating the session or in the dashboard.",
                de: "Beim Erstellen einer Sitzung ist „Klassenergebnis anonym veröffentlichen“ vorausgewählt. Bleibt das Häkchen gesetzt, erscheint das Ergebnis ab zehn auswertbaren Studierenden als „Anonyme Klasse“ in den Rankings. Abschalten kannst du das beim Erstellen oder im Dashboard."
            },
            {
                en: "Students can end the sharing of their result on the result page.",
                de: "Studierende können das Teilen ihres Ergebnisses auf der Ergebnisseite wieder beenden."
            },
            {
                en: "New in testing is \"Collect the Targets\", a foraging task in which students tap target shapes as fast as they can. \"Remembering Words\" has left the status \"In testing\".",
                de: "Neu in Erprobung ist „Ziele einsammeln“, eine Foraging-Aufgabe, bei der Studierende Zielformen so schnell wie möglich antippen. „Wörter merken“ hat den Status „In Erprobung“ verlassen."
            },
            {
                en: "Some wishes from teaching are built: visual search shows the response time over the number of items, \"Global vs Local\" compares congruent and incongruent trials in a figure of its own, and the Müller-Lyer figure has arrowheads.",
                de: "Einige Wünsche aus der Lehre sind eingebaut: Die visuelle Suche zeigt die Reaktionszeit über die Zahl der Elemente, „Global vs. Lokal“ vergleicht kongruente und inkongruente Durchgänge in einer eigenen Abbildung, und die Müller-Lyer-Figur hat Pfeilspitzen."
            }
        ]
    },
    {
        id: "2026-11-18-three-pages-and-posner-arrow",
        date: "2026-11-18",
        version: "v0.29.0",
        title: {
            en: "Catalogue, wishlist and rankings rebuilt, and an arrow for Posner cueing",
            de: "Katalog, Wunschliste und Rankings neu aufgebaut, dazu ein Pfeil für das Posner-Cueing"
        },
        summary: {
            en: "The task catalogue, the wishlist and the rankings grew longer with every new task. The catalogue now has a search, and its sections open and close. The twelve core tasks sit at the very top, in case you are just starting. On the wishlist, submitting a wish is now a button, and the wishes that are built are folded away so the open ones do not get lost. In the rankings you choose the task with tabs, and the filters apply at once.",
            de: "Der Aufgabenkatalog, die Wunschliste und die Rankings sind mit jeder neuen Aufgabe länger geworden. Im Katalog gibt es jetzt eine Suche, und die Bereiche lassen sich auf- und zuklappen. Ganz oben stehen die zwölf Kernaufgaben, falls du gerade erst anfängst. Auf der Wunschliste ist das Einreichen ein Knopf geworden, und die umgesetzten Wünsche sind eingeklappt, damit die offenen nicht untergehen. In den Rankings wählst du die Aufgabe über Reiter, und die Filter wirken sofort."
        },
        items: [
            {
                en: "Posner cueing has the new setting \"Cue Type\". Next to the peripheral flash there is a central arrow, which shows voluntary shifts of attention. This was a wish from teaching.",
                de: "Das Posner-Cueing hat die neue Einstellung „Hinweisreiz“. Neben dem peripheren Aufblinken gibt es einen zentralen Pfeil, mit dem sich die willentliche Verlagerung der Aufmerksamkeit zeigen lässt. Das war ein Wunsch aus der Lehre."
            },
            {
                en: "With the arrow the task runs 64 trials without neutral ones, and the instructions name the rule (\"in 3 out of 4 trials\"). Such sessions are not listed in the rankings.",
                de: "Mit dem Pfeil läuft die Aufgabe über 64 Durchgänge ohne neutrale, und die Instruktion nennt die Regel („in 3 von 4 Fällen“). Solche Sitzungen erscheinen nicht im Ranking."
            },
            {
                en: "The search in the catalogue and on the Create page now copes without umlauts and accents.",
                de: "Die Suche im Katalog und auf der Seite „Erstellen“ kommt jetzt auch ohne Umlaute und Akzente zurecht."
            },
            {
                en: "In the rankings a dot plot shows where the classes lie, as soon as a task has at least two entries.",
                de: "In den Rankings zeigt ein Punktdiagramm, wo die Klassen liegen, sobald es zu einer Aufgabe mindestens zwei Einträge gibt."
            },
            {
                en: "Below the rankings you can read how your class gets on the list.",
                de: "Unter den Rankings steht, wie deine Klasse auf die Liste kommt."
            }
        ]
    },
    {
        id: "2026-11-17-start-and-create-page",
        date: "2026-11-17",
        version: "v0.28.2",
        title: {
            en: "A new start page and a tidier Create page",
            de: "Neue Startseite und eine aufgeräumte Seite „Erstellen“"
        },
        summary: {
            en: "Until now the start page was only the field for the session code. Anyone who arrived without a code, through a link or a flyer, did not learn there what this is about. The code field now sits in a band at the very top, so students in the lecture hall find it at once. Below it, two sentences say what Classperiment is, next to the short video, and three steps show how a session runs. The Create page is tidier, too. To set up a session you now click a task and have everything in one view: the description, the settings, the preview and the button \"Create session\". The button stays in sight the whole time. The preview that used to follow the mouse is gone.",
            de: "Bisher bestand die Startseite nur aus dem Feld für den Sitzungscode. Wer ohne Code kam, etwa über einen Link oder einen Flyer, erfuhr dort nicht, worum es geht. Das Code-Feld steht jetzt in einem Band ganz oben, damit Studierende im Hörsaal es sofort finden. Darunter steht in zwei Sätzen, was Classperiment ist, daneben das kurze Video, und in drei Schritten, wie eine Sitzung abläuft. Auch die Seite „Erstellen“ ist aufgeräumt. Wer eine Sitzung anlegt, klickt jetzt eine Aufgabe an und hat alles in einer Ansicht: Beschreibung, Einstellungen, Vorschau und den Knopf „Sitzung erstellen“. Der Knopf bleibt dabei immer im Blick. Die Vorschau, die bisher der Maus hinterherlief, gibt es nicht mehr."
        },
        items: [
            {
                en: "New tasks are now marked \"In testing\" instead of \"Experimental\". Every task here is an experiment, so the old word did not say what it meant. The switch \"Tested tasks only\" hides them.",
                de: "Neue Aufgaben heißen jetzt „In Erprobung“ statt „Experimentell“. Hier ist ja jede Aufgabe ein Experiment, das Wort hat also nicht gesagt, was gemeint war. Mit dem Schalter „Nur erprobte Aufgaben“ blendest du sie aus."
            },
            {
                en: "A task keeps its settings for as long as the page is open, so you can look at other tasks and come back.",
                de: "Die Einstellungen einer Aufgabe bleiben erhalten, solange die Seite offen ist. Du kannst dir also andere Aufgaben ansehen und zurückkommen."
            },
            {
                en: "The two voluntary demographic questions are now on by default. If you do not want to ask them, untick the box under \"Options\".",
                de: "Die zwei freiwilligen demografischen Fragen sind jetzt voreingestellt an. Wer sie nicht stellen will, nimmt das Häkchen unter „Optionen“ heraus."
            },
            {
                en: "Sessions you created on this device are listed right under the heading.",
                de: "Sitzungen, die du auf diesem Gerät angelegt hast, stehen direkt unter der Überschrift."
            },
            {
                en: "The page \"Support the project\" has a new layout. The two ways to support are now at the top, next to a note that Classperiment stores nothing about it.",
                de: "Die Seite „Projekt unterstützen“ ist neu aufgebaut. Die beiden Wege zur Unterstützung stehen jetzt oben, daneben steht, dass Classperiment dazu nichts speichert."
            },
            {
                en: "It also has a button that copies the link to the page for lecturers, in case you want to tell colleagues about it.",
                de: "Dort gibt es auch einen Knopf, der den Link zur Seite für Lehrende kopiert, falls du Kolleginnen und Kollegen davon erzählen möchtest."
            }
        ]
    },
    {
        id: "2026-11-16-codebook-complete",
        date: "2026-11-16",
        version: "v0.26.0",
        title: {
            en: "The codebook now covers all 88 tasks",
            de: "Das Codebuch ist jetzt für alle 88 Aufgaben vollständig"
        },
        summary: {
            en: "Next to the download of the class export there is \"What the columns mean\". Until now it was really filled in for 31 tasks only; the other 57 showed just the column names. Now every column of every task is described, in English and German. The descriptions were written from the code that computes the value, so you can look up which trials go into a number, what is excluded and what an empty cell means.",
            de: "Neben dem Download des Klassen-Exports steht seit Kurzem „Was die Spalten bedeuten“. Bisher war das nur für 31 Aufgaben wirklich ausgefüllt, bei den anderen 57 standen dort nur die Spaltennamen. Jetzt ist jede Spalte jeder Aufgabe beschrieben, auf Deutsch und Englisch. Die Beschreibungen sind aus dem Code entstanden, der den Wert berechnet. Du liest also nach, über welche Durchgänge gerechnet wird, was ausgeschlossen ist und was eine leere Zelle bedeutet."
        },
        items: [
            {
                en: "Under \"Resume a session\" there is now a list \"Sessions on this device\". You no longer need to remember the six-character code.",
                de: "Unter „Sitzung fortsetzen“ steht jetzt eine Liste „Sitzungen auf diesem Gerät“. Den sechsstelligen Code musst du dir dafür nicht mehr merken."
            },
            {
                en: "The dashboard's utilities have \"Forget the key on this device\". It is meant for the lecture-hall PC that someone else uses after you.",
                de: "Im Dashboard gibt es bei den Werkzeugen „Schlüssel auf diesem Gerät vergessen“. Das ist für den Hörsaal-PC gedacht, den nach dir jemand anderes benutzt."
            },
            {
                en: "A mistyped address leads to a page in your language with a link to the start page.",
                de: "Eine falsch getippte Adresse führt auf eine Seite in deiner Sprache mit einem Link zur Startseite."
            },
            {
                en: "For screen readers the results plot on the dashboard is now one named image with the means.",
                de: "Das Ergebnisdiagramm im Dashboard ist für Screenreader jetzt ein benanntes Bild mit den Mittelwerten."
            }
        ]
    },
    {
        id: "2026-11-15-practice-and-pause",
        date: "2026-11-15",
        version: "v0.25.0",
        title: {
            en: "Practice blocks for every speeded task, and the phone may turn",
            de: "Übungsblöcke für alle schnellen Aufgaben, und das Handy darf sich drehen"
        },
        summary: {
            en: "Two things kept getting in the way in lectures. Anyone who held the phone upright for a moment during a landscape task had to start again from the beginning. And about twenty tasks went straight into scored trials without any practice. Both are different now: the task waits until the phone is back in landscape and then carries on where it was. And every speeded task begins with a few practice trials that do not count. The practice can be switched off in the settings.",
            de: "Zwei Dinge haben in Vorlesungen immer wieder gestört. Wer bei einer Aufgabe im Querformat das Handy kurz hochkant hielt, musste von vorn anfangen. Und bei rund zwanzig Aufgaben ging es ohne Übung direkt in die gewerteten Durchgänge. Beides ist jetzt anders: Die Aufgabe wartet, bis das Handy wieder quer liegt, und macht dann dort weiter. Und jede schnelle Aufgabe beginnt mit ein paar Übungsdurchgängen, die nicht zählen. In den Einstellungen lässt sich die Übung abschalten."
        },
        items: [
            {
                en: "The class export now names the task, its version, the settings and the material language, and one column says whether a row counts in the class result. Next to the download there is \"What the columns mean\".",
                de: "Der Klassen-Export nennt jetzt Aufgabe, Version, Einstellungen und Materialsprache, und eine Spalte sagt, ob eine Zeile im Klassenergebnis zählt. Neben dem Download steht „Was die Spalten bedeuten“."
            },
            {
                en: "For tasks with words you choose the material language when you create the session. The whole class then sees the same words, even if some phones are set to English.",
                de: "Bei Aufgaben mit Wörtern legst du beim Anlegen die Materialsprache fest. Dann sieht die ganze Klasse dieselben Wörter, auch wenn einzelne Handys auf Englisch stehen."
            },
            {
                en: "A session you created now waits 36 hours for its start instead of 12. The dashboard shows when it will be deleted.",
                de: "Eine angelegte Sitzung wartet jetzt 36 statt 12 Stunden auf den Start. Das Dashboard zeigt, wann sie gelöscht wird."
            },
            {
                en: "In the rankings every entry shows the settings its session ran with. A checkbox shows only entries with standard settings.",
                de: "In den Ranglisten steht bei jedem Eintrag, mit welchen Einstellungen die Sitzung lief. Ein Häkchen zeigt nur Einträge mit Standardeinstellungen."
            },
            {
                en: "N-Back, Signal Detection and RVP now compute d′ with the usual correction for flawless runs. Values at the top come out lower, so the rankings of these three tasks start again.",
                de: "N-Back, Signalentdeckung und RVP berechnen d′ jetzt mit der üblichen Korrektur für fehlerfreie Durchgänge. Die Werte am oberen Rand fallen niedriger aus, deshalb beginnen die Ranglisten dieser drei Aufgaben neu."
            }
        ]
    },
    {
        id: "2026-11-13-four-languages",
        date: "2026-11-13",
        version: "v0.23.0",
        title: {
            en: "Four new languages: French, Spanish, Italian and Portuguese",
            de: "Vier neue Sprachen: Französisch, Spanisch, Italienisch und Portugiesisch"
        },
        summary: {
            en: "Classperiment now also runs in French, Spanish, Italian and Brazilian Portuguese. The pages, the texts inside all 88 tasks and the word material are translated. The translations were made by machine and have not been proof-read by native speakers yet; each of these pages says so. If you speak one of the languages and trip over an odd phrase, a short mail helps me a lot.",
            de: "Classperiment gibt es jetzt auch auf Französisch, Spanisch, Italienisch und brasilianischem Portugiesisch. Übersetzt sind die Seiten, die Texte in allen 88 Aufgaben und das Wortmaterial. Die Übersetzungen sind maschinell entstanden und noch nicht von Muttersprachlern gegengelesen, das steht auch auf jeder dieser Seiten. Wer eine der Sprachen spricht und über eine schiefe Formulierung stolpert: Eine kurze Mail hilft mir sehr."
        },
        items: [
            {
                en: "Seven tasks that used to show German words on English pages now have English material.",
                de: "Sieben Aufgaben, die auf englischen Seiten bisher deutsche Wörter zeigten, haben jetzt englisches Material."
            }
        ]
    },
    {
        id: "2026-11-07-feedback-round",
        date: "2026-11-07",
        version: "v0.21.1",
        title: {
            en: "A long day: feedback from the lecture halls, the platform round and this page",
            de: "Ein langer Tag: Rückmeldungen aus der Lehre, die Plattform-Runde und diese Seite"
        },
        summary: {
            en: "Two releases in one day. In the morning I built what colleagues had written to me after the November release, and four tasks learned something from it. In the evening came a round that brings no new experiment but makes the everyday work smoother. And then this page.",
            de: "Zwei Releases an einem Tag. Vormittags habe ich umgesetzt, was Kolleginnen und Kollegen mir nach dem November-Release geschrieben hatten, vier Aufgaben haben dabei dazugelernt. Abends kam eine Runde, die kein neues Experiment bringt, aber den Alltag glatter macht. Und dann diese Seite."
        },
        items: [
            {
                en: "Line bisection: on a phone the thumb covered the line, so the first tap now places a marker you can move before you confirm. The old first-tap protocol stays available as a setting, for comparisons with earlier rounds.",
                de: "Linienhalbierung: Auf dem Handy verdeckte der Daumen die Linie, deshalb setzt der erste Tipp jetzt einen Marker, den du verschieben kannst, bevor du bestätigst. Das alte Protokoll bleibt als Einstellung erhalten, für Vergleiche mit früheren Durchgängen."
            },
            {
                en: "The cancellation task has two new settings: a wide field, which asks phones for landscape, and a variant with closed circles as targets, after the Broken Hearts test.",
                de: "Die Durchstreichaufgabe hat zwei neue Einstellungen: ein breites Feld, das auf dem Handy Querformat verlangt, und eine Variante mit geschlossenen Kreisen als Zielen, nach dem Broken-Hearts-Test."
            },
            {
                en: "Serial position curve: you can add a filler task, 30 seconds of counting backwards before recall, for everyone or for half of the class. With half the class, the dashboard lays both curves over each other and the recency effect disappears in front of everyone.",
                de: "Serielle Positionskurve: Du kannst eine Ablenkaufgabe dazuschalten, 30 Sekunden Rückwärtszählen vor dem Abruf, für alle oder für die halbe Klasse. Bei der halben Klasse legt das Dashboard beide Kurven übereinander, und der Recency-Effekt verschwindet vor aller Augen."
            },
            {
                en: "Sperling's partial report: after a colleague's question I measured the timing again, and it is right. New settings for the field duration, the answer time and the letters per row help a class that finds it too tight.",
                de: "Sperlings Teilbericht: Nach der Frage eines Kollegen habe ich die Zeiten nachgemessen, sie stimmen. Neue Einstellungen für Felddauer, Antwortzeit und Buchstaben pro Zeile helfen einer Klasse, der es zu knapp ist."
            },
            {
                en: "On the dashboard, \"View as a participant\" opens the running task in a new tab without counting as a participation. Handy on the lecture-hall PC.",
                de: "Im Dashboard öffnet „Aus Sicht der Teilnehmenden ansehen“ die laufende Aufgabe in einem neuen Tab, ohne als Teilnahme zu zählen. Praktisch am Hörsaal-PC."
            },
            {
                en: "The word lists of Categories and examples now follow the published norms.",
                de: "Die Wortlisten von „Kategorien und Beispiele“ folgen jetzt den veröffentlichten Normen."
            },
            {
                en: "Settings with choices are real drop-downs now instead of number fields where you had to know that 1 means on. The number is still what gets stored, so your lesson links keep working.",
                de: "Einstellungen mit Auswahl sind jetzt echte Auswahlmenüs statt Zahlenfelder, bei denen man wissen musste, dass 1 „an“ heißt. Gespeichert wird weiter die Zahl, deine Lektionslinks funktionieren weiter."
            },
            {
                en: "While you set up a session, a preview follows your settings, so you see beforehand what the class will see.",
                de: "Beim Einrichten folgt eine Vorschau deinen Einstellungen, du siehst also vorher, was die Klasse sehen wird."
            },
            {
                en: "German dashboards finally write decimal commas and a proper minus sign. Mental rotation and the SNARC task draw a fitted line through the class means.",
                de: "Deutsche Dashboards schreiben endlich Dezimalkommas und ein richtiges Minuszeichen. Mentale Rotation und die SNARC-Aufgabe legen eine Ausgleichsgerade durch die Klassenmittel."
            },
            {
                en: "I ran all 88 tasks on very narrow phones. 23 of them reached a few pixels past the edge; now they fit exactly, and a phone narrower than 352 px gets a note before the start instead of a cut-off field.",
                de: "Ich habe alle 88 Aufgaben auf sehr schmalen Handys durchlaufen lassen. 23 ragten ein paar Pixel über den Rand, jetzt passen sie genau, und ein Handy unter 352 px bekommt vor dem Start einen Hinweis statt eines angeschnittenen Felds."
            },
            {
                en: "Simulate class now mixes devices like a real lecture hall: about 70 % phones, 25 % laptops, 5 % tablets.",
                de: "„Klasse simulieren“ mischt die Geräte jetzt wie ein echter Hörsaal: etwa 70 % Handys, 25 % Laptops, 5 % Tablets."
            },
            {
                en: "And this page. I wanted one place where you can read what has changed without digging through a changelog, plus the semester update by mail, see above.",
                de: "Und diese Seite. Ich wollte einen Ort, an dem du nachlesen kannst, was sich getan hat, ohne ein Changelog zu durchsuchen, dazu das Semester-Update per Mail, siehe oben."
            }
        ]
    },
    {
        id: "2026-11-06-eight-tasks",
        date: "2026-11-06",
        version: "v0.20.8",
        title: {
            en: "Eight new tasks at once",
            de: "Acht neue Aufgaben auf einen Schlag"
        },
        summary: {
            en: "The catalogue reaches 88 experiments. This batch is about perception and decision making: risky lotteries, the MouseLab room choice, the oddball task, inattentional blindness with the bouncing balls, prior entry, response priming, the SNARC effect and change blindness. All of them are marked Experimental, which means the paradigm is established but the classroom version has not been tried in a lecture yet. If you run one, I would love to hear how it went.",
            de: "Der Katalog ist bei 88 Experimenten angekommen. Diesmal geht es um Wahrnehmung und Entscheiden: riskante Lotterien, die Zimmerwahl nach MouseLab, die Oddball-Aufgabe, Unaufmerksamkeitsblindheit mit den springenden Bällen, Prior Entry, Response Priming, der SNARC-Effekt und Veränderungsblindheit. Alle sind als experimentell markiert, das Paradigma ist etabliert, aber die Hörsaal-Fassung noch nicht erprobt. Wenn du eine davon laufen lässt, freue ich mich über einen Bericht."
        },
        items: [
            {
                en: "As with every new task, students see their own result only after you reveal the class result, so nobody spoils the effect for the neighbour.",
                de: "Wie bei jeder neuen Aufgabe sehen Studierende ihr eigenes Ergebnis erst nach deiner Freigabe, damit niemand dem Nachbarn den Effekt verrät."
            }
        ],
        builtRange: ["v0.20.0", "v0.20.8"]
    },
    {
        id: "2026-10-31-five-tasks",
        date: "2026-10-31",
        version: "v0.19.5",
        title: {
            en: "Five new tasks, and the first changes that came straight from the lecture halls",
            de: "Fünf neue Aufgaben und die ersten Umbauten direkt aus dem Hörsaal"
        },
        summary: {
            en: "Interference, retrieval-induced forgetting, the Wason selection task, the psychological refractory period and habituation join the catalogue, 80 experiments now. The more important part: colleagues wrote to me after their lectures about what had not worked in the room, and four tasks changed because of it.",
            de: "Interferenz, abrufinduziertes Vergessen, die Wason-Wahlaufgabe, die psychologische Refraktärperiode und Habituation kommen dazu, jetzt 80 Experimente. Der wichtigere Teil: Kolleginnen und Kollegen haben mir nach ihren Vorlesungen geschrieben, was im Raum nicht gepasst hat, und vier Aufgaben haben sich deshalb geändert."
        },
        items: [
            {
                en: "Posner cueing and inhibition of return now show a triangle pointing up or down as the target, and you can set the interval between cue and target (and the cue's validity) yourself.",
                de: "Posner-Cueing und Inhibition of Return zeigen jetzt ein Dreieck mit Spitze oben oder unten als Ziel, und du kannst den Abstand zwischen Hinweis und Ziel (und die Validität) selbst einstellen."
            },
            {
                en: "Anchoring lost its middle option \"about the same\"; now every comparison commits to a direction, as in the original.",
                de: "Der Ankereffekt hat seine mittlere Option „etwa gleich“ verloren; jetzt legt sich jeder Vergleich auf eine Richtung fest, wie im Original."
            },
            {
                en: "Mental rotation shows the error rate per angle on the dashboard, not only the response times.",
                de: "Die Mentale Rotation zeigt im Dashboard die Fehlerrate pro Winkel, nicht nur die Reaktionszeiten."
            },
            {
                en: "There is now a page that explains how you can support the project if you want to. Nothing is locked behind it, Classperiment stays free.",
                de: "Es gibt jetzt eine Seite, die erklärt, wie du das Projekt unterstützen kannst, wenn du magst. Dahinter ist nichts verschlossen, Classperiment bleibt kostenlos."
            }
        ],
        builtRange: ["v0.18.17", "v0.19.9"]
    },
    {
        id: "2026-10-24-forty-tasks",
        date: "2026-10-24",
        version: "v0.18.15",
        title: {
            en: "Forty new tasks in two weeks",
            de: "Vierzig neue Aufgaben in zwei Wochen"
        },
        summary: {
            en: "This was the big leap. In October I had asked what was missing in the lectures, and the answer was 51 experiments. Forty of them went live with this release, from memory and learning to judgement, evaluation and emotion, three of them whole new categories in the library. Alongside came things I had wanted for a long time: random assignment of students to versions of a task for between-subjects designs, results combined or by device, a roomier task display on laptops, and an Experimental label for everything that has not been tried in a lecture yet.",
            de: "Das war der große Sprung. Im Oktober hatte ich gefragt, was in der Lehre fehlt, und die Antwort waren 51 Experimente. Vierzig davon gingen mit diesem Release live, von Gedächtnis und Lernen bis zu Urteilen, Bewertung und Emotion, drei davon ganz neue Kategorien in der Bibliothek. Dazu kamen Dinge, die ich mir lange gewünscht hatte: die zufällige Zuteilung von Studierenden zu Fassungen einer Aufgabe für Between-Subjects-Designs, Ergebnisse gesamt oder nach Gerät, eine größere Darstellung auf Laptops und die Markierung „experimentell“ für alles, was noch nicht im Hörsaal gelaufen ist."
        },
        items: [
            {
                en: "The task library has a category rail, a filter for core and experimental tasks and a preview of each task.",
                de: "Die Aufgabenbibliothek hat eine Kategorienleiste, einen Filter für Kern- und experimentelle Aufgaben und eine Vorschau jeder Aufgabe."
            },
            {
                en: "In every new task, students see their own result only after your reveal.",
                de: "In jeder neuen Aufgabe sehen Studierende ihr Ergebnis erst nach deiner Freigabe."
            }
        ],
        builtRange: ["v0.12.8", "v0.18.16"]
    },
    {
        id: "2026-10-06-wish-list",
        date: "2026-10-06",
        version: "v0.12.7",
        title: {
            en: "A wish list, and the first wish built",
            de: "Eine Wunschliste, und der erste erfüllte Wunsch"
        },
        summary: {
            en: "Colleagues had started sending me the paradigms they were missing, so the wish list now collects them by area, with their state: requested, planned, built. The first one built is the redundant target effect, which a colleague teaches in her research practical. And the texts of Posner cueing, inhibition of return and visual search now say more exactly what they measure, after another colleague's remarks.",
            de: "Kolleginnen und Kollegen hatten angefangen, mir die Paradigmen zu schicken, die ihnen fehlen, also sammelt die Wunschliste sie jetzt nach Bereich, mit Stand: gewünscht, geplant, gebaut. Der erste gebaute Wunsch ist der Redundant-Target-Effekt, den eine Kollegin in ihrem Forschungspraktikum lehrt. Und die Texte zu Posner-Cueing, Inhibition of Return und visueller Suche sagen jetzt genauer, was sie messen, nach den Anmerkungen eines Kollegen."
        },
        builtRange: ["v0.12.3", "v0.12.7"]
    },
    {
        id: "2026-10-04-letter-search-menu",
        date: "2026-10-04",
        version: "v0.12.6",
        title: {
            en: "Letter Search, two rebuilt tasks and a menu",
            de: "Buchstabensuche, zwei umgebaute Aufgaben und ein Menü"
        },
        summary: {
            en: "Letter Search is a new task on location probability learning, and the first whose students see their own result only after your reveal. Card sorting was rebuilt closer to the classic sorting test, and the letter-match task along with it, after a colleague noticed that his class landed at chance. The header has a menu now, online samples can end with a completion link, and the tutorials page holds short videos for single steps.",
            de: "Die Buchstabensuche ist eine neue Aufgabe zum Lernen von Ortswahrscheinlichkeiten, und die erste, bei der Studierende ihr Ergebnis erst nach deiner Freigabe sehen. Das Kartensortieren ist näher am klassischen Sortiertest neu gebaut, die Buchstabenvergleichsaufgabe gleich mit, nachdem einem Kollegen aufgefallen war, dass seine Klasse auf Zufallsniveau landete. Der Seitenkopf hat jetzt ein Menü, Online-Stichproben können mit einem Abschluss-Link enden, und die Tutorial-Seite hat kurze Videos zu einzelnen Schritten."
        }
    },
    {
        id: "2026-09-30-security-review",
        date: "2026-09-30",
        version: "v0.12.2",
        title: {
            en: "A security review, task times and two data fixes",
            de: "Eine Sicherheitsprüfung, Aufgabenzeiten und zwei Datenkorrekturen"
        },
        summary: {
            en: "Before the code goes public I had it reviewed from the outside. The findings are fixed: class results now require the instructor key, publications contain class-level statistics only, and every submission is checked. More visible for you: every task shows how long it will take with the settings you chose. And two data fixes: the Flanker arrows no longer wrap on phones, and a condition without a single valid trial stays empty instead of reading 0 ms.",
            de: "Bevor der Code öffentlich wird, habe ich ihn von außen prüfen lassen. Die Befunde sind behoben: Klassenergebnisse brauchen jetzt den Schlüssel der Lehrperson, Veröffentlichungen enthalten nur noch Klassenstatistiken, und jede Übermittlung wird geprüft. Sichtbarer für dich: Jede Aufgabe zeigt, wie lange sie mit deinen Einstellungen dauert. Und zwei Datenkorrekturen: Die Flanker-Pfeile brechen auf Handys nicht mehr um, und eine Bedingung ohne einen einzigen gültigen Durchgang bleibt leer, statt 0 ms zu zeigen."
        }
    },
    {
        id: "2026-09-28-teach-page",
        date: "2026-09-28",
        version: "v0.11.0",
        title: {
            en: "A page for instructors, with videos",
            de: "Eine Seite für Lehrende, mit Videos"
        },
        summary: {
            en: "If you want to show a colleague in five minutes what Classperiment does in a lecture: the new page for instructors has an overview video, the tutorial with chapters and transcript, and three cards on joining, the catalogue and the class result. The videos come from the project's own server, no third-party player, no tracking.",
            de: "Wenn du einer Kollegin in fünf Minuten zeigen willst, was Classperiment in der Vorlesung macht: Die neue Seite für Lehrende hat ein Überblicksvideo, das Tutorial mit Kapiteln und Transkript und drei Karten zu Beitritt, Katalog und Klassenergebnis. Die Videos kommen vom eigenen Server, ohne fremden Player, ohne Tracking."
        }
    },
    {
        id: "2026-09-24-feedback-form",
        date: "2026-09-24",
        version: "v0.10.0",
        title: {
            en: "A feedback form on every page",
            de: "Ein Feedback-Formular auf jeder Seite"
        },
        summary: {
            en: "Bug, idea or anything else: there is a small form in the footer, under the download row of the result page and in the dashboard's utilities. An email address is optional and only there so I can answer. The form never appears on a screen where a measurement is running.",
            de: "Fehler, Idee oder sonst etwas: Im Fußbereich, unter der Download-Zeile der Ergebnisseite und in den Werkzeugen des Dashboards gibt es ein kleines Formular. Eine Mailadresse ist freiwillig und nur dafür da, dass ich antworten kann. Auf Bildschirmen, auf denen gerade gemessen wird, taucht es nie auf."
        }
    },
    {
        id: "2026-09-09-classperiment",
        date: "2026-09-09",
        version: "v0.9.1",
        title: {
            en: "New name: Classperiment",
            de: "Neuer Name: Classperiment"
        },
        summary: {
            en: "Cognimize Classroom became Classperiment, at classperiment.com. The old address keeps redirecting, so printed QR codes and the links in your slides still work. At the same time I started counting visits with a self-hosted analytics tool, without cookies, session codes or results, simply to know whether anyone is out there.",
            de: "Aus Cognimize Classroom wurde Classperiment, unter classperiment.com. Die alte Adresse leitet weiter, gedruckte QR-Codes und die Links in deinen Folien funktionieren also weiter. Gleichzeitig habe ich angefangen, Besuche mit einem selbst gehosteten Analysewerkzeug zu zählen, ohne Cookies, Sitzungscodes oder Ergebnisse, einfach um zu wissen, ob da draußen jemand ist."
        }
    },
    {
        id: "2026-08-03-focus-groups",
        date: "2026-08-03",
        version: "v0.8.0",
        title: {
            en: "What the focus groups taught us",
            de: "Was die Fokusgruppen uns beigebracht haben"
        },
        summary: {
            en: "Students sat down with us and tried the tasks on their own phones. The result: every task now explains the touch controls they actually use, the practice round ends with a button instead of a timer, the result page explains its terms, and a class can compare itself with another class or with a benchmark. The catalogue can be tried without a session.",
            de: "Studierende haben sich mit uns hingesetzt und die Aufgaben auf ihren eigenen Handys ausprobiert. Das Ergebnis: Jede Aufgabe erklärt jetzt die Touch-Bedienung, die sie wirklich nutzen, die Übungsrunde endet mit einem Knopf statt eines Timers, die Ergebnisseite erklärt ihre Begriffe, und eine Klasse kann sich mit einer anderen Klasse oder einem Vergleichswert vergleichen. Den Katalog kannst du ohne Sitzung ausprobieren."
        }
    }
]

function escapeXml(text: string): string {
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&apos;")
}

interface FeedText {
    title: string
    subtitle: string
    fromWishlist: string
}

const FEED_TEXT: Localized<FeedText> = {
    en: {
        title: "Classperiment news",
        subtitle: "What is new in Classperiment, newest first.",
        fromWishlist: "Wished for and built:"
    },
    de: {
        title: "Classperiment Neuigkeiten",
        subtitle: "Was ist neu in Classperiment, neueste zuerst.",
        fromWishlist: "Gewünscht und gebaut:"
    }
}

// The news in a further language (v0.22.0): per locale, the texts of an
// entry by its id and field (items by position) and the feed's own texts,
// from src/content/news/overlays/<locale>.ts (registered in its index.ts;
// none yet, nothing is translated in v0.22). English and German stay inline
// above; en and de are never overwritten; a missing entry, field or item
// shows the English text; an id the list does not have is ignored.
export { NEWS_OVERLAYS }
export type { NewsEntryOverlay, NewsFeedTextOverlay, NewsOverlay } from "../content/news/overlays"

// entries and the feed texts are always passed explicitly, so a test works
// on its own copies and never changes the shared list
export function applyNewsOverlays(overlays: Partial<Record<AppLocale, NewsOverlay>>, entries: readonly NewsEntry[], feedText: Localized<FeedText> = FEED_TEXT): void {
    const set = (text: LocalizedText | undefined, locale: AppLocale, value: string | undefined) => {
        if (!text || isBaseLocale(locale) || typeof value !== "string" || value.trim() === "") return
        const target: Partial<Record<AppLocale, string>> = text
        target[locale] = value
    }
    for (const [locale, overlay] of Object.entries(overlays) as [AppLocale, NewsOverlay | undefined][]) {
        if (!overlay || isBaseLocale(locale)) continue
        for (const entry of entries) {
            const own = overlay.entries?.[entry.id]
            if (!own) continue
            set(entry.title, locale, own.title)
            set(entry.summary, locale, own.summary)
            ;(entry.items ?? []).forEach((item, index) => set(item, locale, own.items?.[index]))
        }
        const feed = overlay.feed
        if (feed) {
            const english = feedText.en
            const pick = (value: string | undefined, fallback: string) => (typeof value === "string" && value.trim() !== "" ? value : fallback)
            const target: Partial<Record<AppLocale, FeedText>> = feedText
            target[locale] = { title: pick(feed.title, english.title), subtitle: pick(feed.subtitle, english.subtitle), fromWishlist: pick(feed.fromWishlist, english.fromWishlist) }
        }
    }
}

applyNewsOverlays(NEWS_OVERLAYS, NEWS_ENTRIES)

// The language a text actually shows in on a page or feed of `locale`: the
// locale when the text has its own wording there (en and de always, a
// further language through its overlay), else English, as pickText falls back.
export function newsTextLocale(text: Partial<Record<string, unknown>>, locale: string): string {
    const own = (key: string) => Object.prototype.hasOwnProperty.call(text, key) && text[key] !== undefined
    if (own(locale)) return locale
    const code = localeInfo(locale).code
    return own(code) ? code : "en"
}

// the plain-text body of a feed entry: summary, items, the wishes built
export function newsEntryText(entry: NewsEntry, locale: AppLocale): string {
    const parts = [pickText(entry.summary, locale)]
    for (const item of entry.items ?? []) parts.push(`– ${pickText(item, locale)}`)
    const wishes = builtWishesFor(entry, FEATURE_REQUESTS, locale)
    if (wishes.length > 0) parts.push(`${pickLocalized(FEED_TEXT, locale).fromWishlist} ${wishes.map((wish) => pickText(wish.title, locale)).join(", ")}.`)
    return parts.join("\n")
}

// Atom feed of the entries (newest first), one per language. xml:lang is the
// language the feed's texts are in (English on a further locale without a
// translation); an entry whose text is in another language says so itself.
export function buildNewsFeed(locale: AppLocale, entries: readonly NewsEntry[] = NEWS_ENTRIES): string {
    const pageUrl = `${SITE_ORIGIN}${newsPagePath(locale)}`
    const feedUrl = `${SITE_ORIGIN}${newsFeedPath(locale)}`
    const updated = entries.length > 0 ? `${entries[0].date}T12:00:00Z` : "2026-01-01T00:00:00Z"
    const feedLang = localeInfo(newsTextLocale(FEED_TEXT, locale)).bcp47
    const items = entries.map((entry) => {
        const entryLang = localeInfo(newsTextLocale(entry.title, locale)).bcp47
        return [
            entryLang === feedLang ? "  <entry>" : `  <entry xml:lang="${entryLang}">`,
            `    <title>${escapeXml(pickText(entry.title, locale))}</title>`,
            `    <link rel="alternate" type="text/html" href="${escapeXml(`${pageUrl}#${entry.id}`)}"/>`,
            `    <id>tag:classperiment.com,${entry.date}:${entry.id}</id>`,
            `    <updated>${entry.date}T12:00:00Z</updated>`,
            `    <summary type="text">${escapeXml(newsEntryText(entry, locale))}</summary>`,
            "  </entry>"
        ].join("\n")
    })
    return [
        '<?xml version="1.0" encoding="utf-8"?>',
        `<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="${feedLang}">`,
        `  <title>${escapeXml(pickLocalized(FEED_TEXT, locale).title)}</title>`,
        `  <subtitle>${escapeXml(pickLocalized(FEED_TEXT, locale).subtitle)}</subtitle>`,
        `  <link rel="alternate" type="text/html" href="${escapeXml(pageUrl)}"/>`,
        `  <link rel="self" type="application/atom+xml" href="${escapeXml(feedUrl)}"/>`,
        `  <id>${escapeXml(pageUrl)}</id>`,
        `  <updated>${updated}</updated>`,
        ...items,
        "</feed>",
        ""
    ].join("\n")
}
