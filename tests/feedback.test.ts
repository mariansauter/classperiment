import assert from "node:assert/strict"
import test from "node:test"
import { ENABLED_LOCALES } from "../src/lib/locale/enabled"
import { LOCALE_REGISTRY } from "../src/lib/locale/registry"
import { isValidFeedbackId, scrubPagePath, validateFeedbackInput } from "../src/lib/server/feedbackValidation"

const valid = {
    type: "bug",
    message: "The Stroop task froze after the practice block.",
    email: "someone@example.org",
    page: "/de/result",
    locale: "de",
    viewport: "390x844",
    touch: true
}

test("accepts a well-formed submission and trims the message", () => {
    const input = validateFeedbackInput({ ...valid, message: `  ${valid.message}  ` })
    assert.ok(input)
    assert.equal(input.message, valid.message)
    assert.equal(input.email, valid.email)
})

test("email is optional: absent, null or blank become null; malformed is rejected", () => {
    assert.equal(validateFeedbackInput({ ...valid, email: undefined })?.email, null)
    assert.equal(validateFeedbackInput({ ...valid, email: null })?.email, null)
    assert.equal(validateFeedbackInput({ ...valid, email: "   " })?.email, null)
    assert.equal(validateFeedbackInput({ ...valid, email: "not-an-address" }), null)
    assert.ok(validateFeedbackInput({ ...valid, email: `${"a".repeat(195)}@x.de` }), "200 characters are still allowed")
    assert.equal(validateFeedbackInput({ ...valid, email: `${"a".repeat(196)}@x.de` }), null, "201 characters are rejected")
})

test("message length bounds are 10..2000 characters after trimming", () => {
    assert.equal(validateFeedbackInput({ ...valid, message: "short one" }), null)
    assert.ok(validateFeedbackInput({ ...valid, message: "0123456789" }))
    assert.ok(validateFeedbackInput({ ...valid, message: "x".repeat(2000) }))
    assert.equal(validateFeedbackInput({ ...valid, message: "x".repeat(2001) }), null)
})

test("rejects wrong type, locale, viewport, touch and page shapes", () => {
    assert.equal(validateFeedbackInput({ ...valid, type: "praise" }), null)
    // a locale that is not enabled in this build is rejected (production: the preview rows and the
    // pseudo locale fr-XA are registered and not routed, and a tag that falls back to a routed language counts as that language)
    assert.ok(!(ENABLED_LOCALES as readonly string[]).includes("fr-XA"))
    assert.equal(validateFeedbackInput({ ...valid, locale: "xx" }), null)
    assert.equal(validateFeedbackInput({ ...valid, locale: "zz" }), null)
    assert.equal(validateFeedbackInput({ ...valid, locale: "el" }), null)
    // v0.23: the live languages are routed in production, so their pages' feedback is accepted
    for (const code of ["fr", "es", "it", "pt-BR", "pl", "tr", "ja", "hu"]) assert.equal(validateFeedbackInput({ ...valid, locale: code })?.locale, code, code)
    assert.equal(validateFeedbackInput({ ...valid, locale: "" }), null)
    assert.equal(validateFeedbackInput({ ...valid, locale: 7 }), null)
    assert.equal(validateFeedbackInput({ ...valid, locale: undefined }), null)
    assert.equal(validateFeedbackInput({ ...valid, viewport: "x".repeat(21) }), null)
    assert.equal(validateFeedbackInput({ ...valid, touch: "yes" }), null)
    assert.equal(validateFeedbackInput({ ...valid, page: "de/result" }), null)
    assert.equal(validateFeedbackInput({ ...valid, page: "/de/consent?code=ABC123" }), null)
    assert.equal(validateFeedbackInput({ ...valid, page: "/" + "p".repeat(200) }), null)
    assert.equal(validateFeedbackInput(null), null)
    assert.equal(validateFeedbackInput("string"), null)
})

test("session codes are scrubbed from the page path regardless of case or shape", () => {
    assert.equal(scrubPagePath("/de/instructor/session/ABC123"), "/de/instructor/session/_code_")
    assert.equal(scrubPagePath("/de/instructor/session/abc123"), "/de/instructor/session/_code_")
    assert.equal(scrubPagePath("/en/instructor/session/AB12/"), "/en/instructor/session/_code_/")
    assert.equal(scrubPagePath("/en/instructor"), "/en/instructor")
    assert.equal(validateFeedbackInput({ ...valid, page: "/en/instructor/session/xyz789" })?.page, "/en/instructor/session/_code_")
})

test("feedback ids must be uuids", () => {
    assert.ok(isValidFeedbackId("3892bbc9-fb34-4c06-b3d4-30b459f779af"))
    assert.equal(isValidFeedbackId("3892bbc9"), false)
    assert.equal(isValidFeedbackId(42), false)
})

test("every locale this build routes is accepted and stored as its registry code (v0.22.0)", () => {
    for (const locale of ENABLED_LOCALES) assert.equal(validateFeedbackInput({ ...valid, locale })?.locale, locale)
    // the dialog sends useLocale(); a regional spelling is stored as the code
    assert.equal(validateFeedbackInput({ ...valid, locale: "DE" })?.locale, "de")
    assert.equal(validateFeedbackInput({ ...valid, locale: "en-GB" })?.locale, "en")
})

test("guard: every registry code fits feedback.locale varchar(5)", () => {
    for (const info of Object.values(LOCALE_REGISTRY)) assert.ok(info.code.length <= 5, `${info.code} is longer than 5 characters (feedback.locale is varchar(5))`)
    for (const code of Object.keys(LOCALE_REGISTRY)) assert.ok(code.length <= 5, code)
})
