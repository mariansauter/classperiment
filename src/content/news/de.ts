import { NEWS_CONTACT_EMAIL } from "../../lib/news"

import type { NewsContent } from "./types"

export const content: NewsContent = {
    eyebrow: "Neuigkeiten",
    title: "Was ist neu in Classperiment",
    subtitle: "Alle paar Wochen ändert sich hier etwas: neue Experimente, neue Einstellungen, ein besseres Dashboard. Hier schreibe ich es auf, neueste zuerst, für die, die Sitzungen leiten, nicht für Entwickler.",
    update: {
        eyebrow: "Semester-Update",
        title: "Zwei Mails im Jahr, mehr nicht",
        body: "Wenn du nicht immer wieder hier nachsehen willst: Vor jedem Semesterstart, im Februar oder März und im August oder September, schicke ich eine kurze Mail mit allem, was seit der letzten dazugekommen ist. Kein Marketing, keine Erinnerungen, und eine Antwort genügt, um es zu beenden.",
        mailLabel: "Semester-Update anfordern",
        feedLabel: "Neuigkeiten-Feed (Atom)",
        howNote: `Der Knopf öffnet dein Mailprogramm mit ausgefülltem Betreff; du musst nichts schreiben, eine leere Mail an ${NEWS_CONTACT_EMAIL} genügt.`,
        privacyNote: "Deine Adresse landet in meinem Postfach und sonst nirgends. Classperiment speichert nichts, und mit deinen Sitzungen oder Ergebnissen hat sie nichts zu tun."
    },
    entriesTitle: "Was wann kam",
    fromWishlist: "Gewünscht und gebaut:",
    tryLabel: "Ausprobieren"
}
