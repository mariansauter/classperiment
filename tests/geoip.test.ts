import assert from "node:assert/strict"
import test from "node:test"
import { extractClientIp } from "../src/lib/server/geoip"

test("the proxy-set X-Real-IP wins over a client-supplied X-Forwarded-For", () => {
    // nginx appends the real address, so a forged first entry survives in the header
    const headers = new Headers({ "x-forwarded-for": "198.51.100.66, 203.0.113.10", "x-real-ip": "203.0.113.10" })
    assert.equal(extractClientIp(headers), "203.0.113.10")
})

test("without X-Real-IP only the last forwarded entry (the proxy's own) is used", () => {
    assert.equal(extractClientIp(new Headers({ "x-forwarded-for": "198.51.100.66, 203.0.113.10" })), "203.0.113.10")
    assert.equal(extractClientIp(new Headers({ "x-forwarded-for": "203.0.113.10" })), "203.0.113.10")
})

test("junk and missing headers resolve to null", () => {
    assert.equal(extractClientIp(new Headers()), null)
    assert.equal(extractClientIp(new Headers({ "x-forwarded-for": "198.51.100.66, not-an-address" })), null)
    assert.equal(extractClientIp(new Headers({ "x-real-ip": "999.1.1.1" })), null)
})

test("IPv4-mapped and bracketed IPv6 forms are normalised", () => {
    assert.equal(extractClientIp(new Headers({ "x-real-ip": "::ffff:203.0.113.10" })), "203.0.113.10")
    assert.equal(extractClientIp(new Headers({ "x-real-ip": "[2001:db8::1]" })), "2001:db8::1")
})
