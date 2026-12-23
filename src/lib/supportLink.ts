// Voluntary support for the project. The footer and the header menu link to
// the /support page (SUPPORT_PAGE_PATH), since v1.0.1 the dashboard's support
// card and the note above the Create page as well; that page holds the only outgoing links: Ko-fi
// (SUPPORT_URL) and PayPal (PAYPAL_URL; null until the owner sets the
// address, which hides the button). One place for each, so a later mention
// points at the same page.
export const SUPPORT_PAGE_PATH = "support"
export const SUPPORT_URL = "https://ko-fi.com/mariansauter"
export const PAYPAL_URL: string | null = "https://paypal.me/cognimize"
// The address institutions write to (the card "For institutions" on the
// support page); the same contact as the news page, the wishlist and the
// legal notice. Kept out of the translated texts so no language can lose it.
export const SUPPORT_CONTACT_EMAIL = "marian.sauter@uni-ulm.de"
// Who says "I" in the texts about the running costs (the support page, the
// dashboard's support card, the note above the Create page): the operator's
// name, shown small under such a text. Not a translated text, so every
// language shows the same name.
export const SUPPORT_SIGNATURE = "Marian Sauter"
