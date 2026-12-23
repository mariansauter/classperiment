import type { SupportContent } from "./types"

export const content: SupportContent = {
    title: "Support the project",
    subtitle: "Classperiment is free for lecturers and students, and it should stay that way. If it helps your teaching, you can support it voluntarily.",
    howTitle: "How to support",
    howIntro: "Any amount is welcome.",
    kofiLabel: "Support via Ko-fi",
    paypalLabel: "Support via PayPal",
    newTabNote: "Both open an external page in a new tab.",
    privacyLead: "Classperiment itself stores nothing about it.",
    privacyNote: "Supporting the project is never linked to a session or a result.",
    externalNote: "Ko-fi and PayPal are run by their own providers with their own terms and privacy policies.",
    why: {
        title: "Why it should stay free",
        paragraphs: [
            "Classperiment runs classroom experiments on the students' own phones and laptops: no accounts, no licences, no paywall. Every lecturer and every student should be able to use it, at a large university as much as in a small seminar or a school.",
            "That is why the platform should stay free for teaching, and why no feature is held back for people who pay. Support changes nothing about what you or your students can do."
        ],
        emphasis: "no feature is held back for people who pay"
    },
    what: {
        title: "What support pays for",
        intro: "Running and maintaining Classperiment costs me at least €45 a month, or €540 a year. About €20 of that is the server and the domain. About €25 is the AI tool I use to fix bugs, check the almost 90 tasks on new browsers and phones, and build the experiments people ask for. The funding ended in 2026, and I have paid for this privately since then. If 9 lecturers contribute €5 a month, it is covered.",
        items: [
            "The server and the domain",
            "Backups",
            "The upkeep of almost 90 tasks across browsers and phones",
            "The work on the new experiments that colleagues ask for"
        ],
        closing: "A voluntary contribution helps to carry those costs."
    },
    otherWays: {
        title: "Other ways to help",
        tell: {
            title: "Spread the word",
            text: "Tell colleagues who teach cognitive psychology about Classperiment.",
            action: "Copy link",
            done: "Link copied",
            failed: "Could not copy"
        },
        wishes: {
            title: "Feedback and wishes",
            text: "Send feedback and wishes: the wish list on this site collects the experiments lecturers are missing.",
            action: "Go to the wish list"
        },
        institutions: {
            title: "For institutions",
            text: "Institutions that would like to support the project in another way, for example through a teaching grant or a cooperation, can write to:"
        }
    }
}
