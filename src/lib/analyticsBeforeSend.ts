// The tracker's before-send hook, as the text of a plain script (rendered by
// components/analytics/UmamiScript.tsx; a module of its own so that a test
// can run it). It rewrites live session codes out of tracked page URLs,
// referrers and titles so no session identifier reaches Umami:
// /instructor/session/ABC123 becomes /instructor/session/_code_ and any query
// string (?code=...) is dropped even if data-exclude-search were ever
// disabled.
export const BEFORE_SEND_SCRIPT = `
window.classperimentBeforeSend = function (type, payload) {
    try {
        if (!payload || typeof payload !== "object") return payload
        // Query strings: keep only campaign tags from our own announcements
        // (utm_*, ref) so the UTM report can attribute visits to a mailing;
        // code=, preset=, a=/b= never leave the browser. Referrers lose their
        // query entirely. (data-exclude-search would strip the query BEFORE
        // this hook runs, which is why the filtering lives here.)
        var KEEP = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "ref"]
        var scrubCode = function (value) {
            return value.replace(/\\/instructor\\/session\\/[^\\/?#]+/g, "/instructor/session/_code_")
        }
        var normalizeUrl = function (value) {
            if (typeof value !== "string") return value
            var parts = value.split("?")
            var path = scrubCode(parts[0])
            if (parts.length < 2) return path
            var kept = []
            var pairs = parts.slice(1).join("?").split("#")[0].split("&")
            for (var i = 0; i < pairs.length; i++) {
                if (KEEP.indexOf(pairs[i].split("=")[0]) !== -1) kept.push(pairs[i])
            }
            return kept.length ? path + "?" + kept.join("&") : path
        }
        var normalizeReferrer = function (value) {
            if (typeof value !== "string") return value
            return scrubCode(value).replace(/\\?.*$/, "")
        }
        // The code this very page stands for, read before the URL loses it:
        // the session page's path and a code= in the query. A lecturer's own
        // code has 4 to 12 characters (v0.36.0, review of 2026-12, finding
        // 19: until v0.35.1 only tokens of exactly 6 characters left the
        // title, so "PSYCH2026" stayed in it).
        var pageCodes = []
        if (typeof payload.url === "string") {
            var inPath = payload.url.match(/\\/instructor\\/session\\/([^\\/?#]+)/)
            var inQuery = payload.url.match(/[?&]code=([^&#]+)/)
            var found = [inPath && inPath[1], inQuery && inQuery[1]]
            for (var f = 0; f < found.length; f++) {
                if (!found[f]) continue
                var pageCode = found[f]
                try { pageCode = decodeURIComponent(pageCode) } catch (decodeError) {}
                if (/^[A-Za-z0-9]{4,12}$/.test(pageCode)) pageCodes.push(pageCode)
            }
        }
        var onSessionPage = typeof payload.url === "string" && payload.url.indexOf("/instructor/session/") !== -1
        if (typeof payload.url === "string") payload.url = normalizeUrl(payload.url)
        if (typeof payload.referrer === "string") payload.referrer = normalizeReferrer(payload.referrer)
        // Page titles carry the code too ("Live session ABC123 | ..."): the
        // page's own code goes first, whatever its length; then every
        // 6-character code on session pages, and elsewhere any 6-character
        // uppercase token that contains a digit (real words never do).
        if (typeof payload.title === "string") {
            var title = payload.title
            for (var c = 0; c < pageCodes.length; c++) {
                title = title.split(pageCodes[c].toUpperCase()).join("_code_").split(pageCodes[c]).join("_code_")
            }
            payload.title = onSessionPage
                ? title.replace(/\\b[A-Z0-9]{6}\\b/g, "_code_")
                : title.replace(/\\b(?=[A-Z]*[0-9])[A-Z0-9]{6}\\b/g, "_code_")
        }
    } catch (error) {
        // never block the tracker over a normalization error
    }
    return payload
}
`.trim()
