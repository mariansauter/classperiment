// The texts of the support page, one module per language (en.ts, de.ts; v0.22.0, moved
// verbatim out of the page component). v0.27: the page is laid out around the
// two support buttons, so the long texts are split into the pieces the layout
// shows (list rows, cards). The contact address is not a text: the page
// reads it from SUPPORT_CONTACT_EMAIL (src/lib/supportLink.ts).

export type SupportContent = {
    title: string
    subtitle: string
    howTitle: string
    howIntro: string
    kofiLabel: string
    paypalLabel: string
    // below the two buttons; both buttons point at it with aria-describedby
    newTabNote: string
    privacyLead: string
    privacyNote: string
    externalNote: string
    // emphasis: an exact substring of one paragraph, shown in bold; when no
    // paragraph contains it, every paragraph is shown plain
    why: { title: string; paragraphs: string[]; emphasis: string }
    what: { title: string; intro: string; items: [string, string, string, string]; closing: string }
    otherWays: {
        title: string
        // the copy button copies the address of the lecturers' page (/<locale>/teach)
        tell: { title: string; text: string; action: string; done: string; failed: string }
        wishes: { title: string; text: string; action: string }
        // followed by the contact address
        institutions: { title: string; text: string }
    }
}
