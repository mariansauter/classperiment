import { NEWS_CONTACT_EMAIL } from "../../lib/news"

import type { NewsContent } from "./types"

export const content: NewsContent = {
    eyebrow: "News",
    title: "What is new in Classperiment",
    subtitle: "Every few weeks something changes here: new experiments, new settings, a better dashboard. This is where I write it down, newest first, for the people who run sessions rather than for developers.",
    update: {
        eyebrow: "Semester update",
        title: "Two mails a year, nothing more",
        body: "If you would rather not keep checking this page: before each semester starts, in February or March and in August or September, I send one short mail with everything that has been added since the last one. No marketing, no reminders, and a reply is enough to stop it.",
        mailLabel: "Request the semester update",
        feedLabel: "News feed (Atom)",
        howNote: `The button opens your mail program with the subject filled in; you do not need to write anything, an empty mail to ${NEWS_CONTACT_EMAIL} is enough.`,
        privacyNote: "Your address ends up in my mailbox and nowhere else. Classperiment stores nothing, and it has nothing to do with your sessions or results."
    },
    entriesTitle: "What came when",
    fromWishlist: "Wished for and built:",
    tryLabel: "Try it"
}
