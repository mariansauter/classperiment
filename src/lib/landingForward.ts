// The start page forwards /?code=… to the consent page (the join band does it
// once it has mounted). Whether and where to forward depends on the session
// saved in this browser, so it is decided in the browser and the server does
// not read the query string; without help, a visitor with a code would see the
// start page's sections for a moment before the forward. An inline script in the
// page, run while the HTML is parsed and before anything below it is painted,
// adds one style element that hides the page's content and shows the loading
// line instead. The join band removes the style when there is nothing to
// forward and when the page goes away.
//
// The rule which code is forwarded is the join band's: the `code` parameter,
// trimmed (normalizeSessionCode); any non-empty value is forwarded.

export const LANDING_FORWARD_STYLE_ID = "landing-forward-style"

// [data-landing-content] wraps the page's sections, [data-landing-forwarding]
// is the loading line (hidden until this style shows it)
const LANDING_FORWARD_CSS = "[data-landing-content]{display:none!important}[data-landing-forwarding]{display:flex!important}"

// the code the start page forwards for this query string ("" = none)
export function landingForwardCode(search: string): string {
    return (new URLSearchParams(search).get("code") ?? "").trim().toUpperCase()
}

// Runs inline in the page before the content is parsed. Plain ES5 without
// imports; it decides exactly as landingForwardCode (tests/landingPage.test.ts).
export const LANDING_FORWARD_SCRIPT = `(function(){try{var c=new URLSearchParams(location.search).get("code");if(c&&c.trim()&&!document.getElementById(${JSON.stringify(LANDING_FORWARD_STYLE_ID)})){var s=document.createElement("style");s.id=${JSON.stringify(LANDING_FORWARD_STYLE_ID)};s.textContent=${JSON.stringify(LANDING_FORWARD_CSS)};document.head.appendChild(s)}}catch(e){}})()`

// for a client-side navigation to /?code=… (no inline script runs then)
export function showLandingForwarding(doc: Document = document): void {
    if (doc.getElementById(LANDING_FORWARD_STYLE_ID)) return
    const style = doc.createElement("style")
    style.id = LANDING_FORWARD_STYLE_ID
    style.textContent = LANDING_FORWARD_CSS
    doc.head.appendChild(style)
}

export function hideLandingForwarding(doc: Document = document): void {
    doc.getElementById(LANDING_FORWARD_STYLE_ID)?.remove()
}
