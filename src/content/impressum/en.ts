import type { ImpressumContent } from "./types"

export const content: ImpressumContent = {
    eyebrow: "Legal",
    title: "Legal Notice",
    subtitle: "Provider identification for Classperiment pursuant to Section 5 of the German Digital Services Act (DDG).",
    updatedLabel: "Last updated",
    updatedValue: "September 9, 2026",
    providerLabel: "Provider",
    providerLines: [
        "Dr. Marian Sauter",
        "Albert-Einstein-Allee 43",
        "89081 Ulm",
        "Germany"
    ],
    contactLabel: "Contact",
    contactLines: [
        "marian.sauter@uni-ulm.de",
        "+49 (0)731 50 31155"
    ],
    sections: [
        {
            title: "1. Information pursuant to Section 5 DDG",
            paragraphs: [
                "This website, Classperiment, is provided by:"
            ],
            bullets: [
                "Dr. Marian Sauter",
                "Albert-Einstein-Allee 43",
                "89081 Ulm",
                "Germany"
            ]
        },
        {
            title: "2. Contact",
            bullets: [
                "Email: marian.sauter@uni-ulm.de",
                "Phone: +49 (0)731 50 31155"
            ]
        },
        {
            title: "3. Responsible for content pursuant to Section 18 (2) MStV",
            paragraphs: [
                "Responsible for journalistic-editorial content within the meaning of Section 18 (2) of the German State Media Treaty (Medienstaatsvertrag, MStV):",
                "Dr. Marian Sauter, Albert-Einstein-Allee 43, 89081 Ulm, Germany."
            ]
        },
        {
            title: "4. EU dispute resolution and consumer arbitration",
            paragraphs: [
                "The European Commission's platform for online dispute resolution (ODR) under Regulation (EU) No 524/2013 was discontinued on July 20, 2025, and is no longer available.",
                "The provider is neither obliged nor willing to participate in dispute resolution proceedings before a consumer arbitration board within the meaning of the German Consumer Dispute Resolution Act (Section 36 VSBG). This service is a non-commercial teaching and research tool."
            ]
        },
        {
            title: "5. Liability note",
            paragraphs: [
                "The provider is responsible for the site's own content under general law. The content of this teaching application is created with care; nevertheless, no guarantee is given that all information is complete, correct, and up to date at all times.",
                "Where this site links to external websites (for example an instructor-provided feedback link), the respective operators are responsible for the content of those sites. Links that the operator sets himself are checked for obvious legal violations when they are set. Links that instructors set for their session (feedback link, completion link) are checked by the application for their form only; the respective instructor is responsible for their destination. A permanent review of linked content without concrete indications of an infringement is not carried out. Known infringing links will be removed promptly.",
                "Information on how this application processes data can be found in the privacy policy."
            ]
        },
        {
            title: "6. Attributions",
            paragraphs: [
                "IP geolocation for anonymous usage statistics: DB-IP.com Country Lite database, licensed under CC BY 4.0."
            ]
        }
    ]
}
