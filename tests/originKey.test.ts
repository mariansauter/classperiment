import assert from "node:assert/strict"
import test from "node:test"

import { NO_PROXY_ORIGIN_KEY, creationOriginKey, originNetwork } from "../src/lib/server/originKey"

// SEC-1: the origin of a session-creating request is a salted hash of the
// address nginx forwards (an IPv6 address counts by its /56), never the
// address itself; a request without the proxy's headers has no origin.

function headers(values: Record<string, string>): Headers {
    return new Headers(values)
}

test("origin key: no proxy header means no origin (local, never braked)", () => {
    assert.equal(creationOriginKey(headers({}), false), null)
    assert.equal(creationOriginKey(headers({ "x-real-ip": "  " }), false), null)
})

test("origin key: in production every request without the proxy's headers shares one origin", () => {
    assert.equal(creationOriginKey(headers({}), true), NO_PROXY_ORIGIN_KEY)
    assert.equal(creationOriginKey(headers({ "x-real-ip": "  " }), true), NO_PROXY_ORIGIN_KEY)
    // a request through the proxy keeps its own origin
    assert.notEqual(creationOriginKey(headers({ "x-real-ip": "134.60.1.1" }), true), NO_PROXY_ORIGIN_KEY)
})

test("origin key: the same address gives the same key, another address another key", () => {
    const a = creationOriginKey(headers({ "x-real-ip": "134.60.1.1" }))
    const again = creationOriginKey(headers({ "x-real-ip": "134.60.1.1" }))
    const b = creationOriginKey(headers({ "x-real-ip": "134.60.1.2" }))
    assert.ok(a)
    assert.equal(a, again)
    assert.notEqual(a, b)
})

test("origin key: a salted hash, the address never appears in it", () => {
    const key = creationOriginKey(headers({ "x-real-ip": "134.60.1.1" }))
    assert.match(key ?? "", /^[0-9a-f]{64}$/)
    // the whole address, not a part of it: three digits can occur in a hash by chance
    assert.equal((key ?? "").includes("134.60.1.1"), false)
})

test("origin key: X-Real-IP first, else the LAST X-Forwarded-For entry (the one nginx appended)", () => {
    const viaRealIp = creationOriginKey(headers({ "x-real-ip": "10.0.0.7", "x-forwarded-for": "1.1.1.1, 10.0.0.9" }))
    assert.equal(viaRealIp, creationOriginKey(headers({ "x-real-ip": "10.0.0.7" })))
    // the client's own first entry is never used: changing it keeps the key
    const forged = creationOriginKey(headers({ "x-forwarded-for": "6.6.6.6, 10.0.0.9" }))
    const plain = creationOriginKey(headers({ "x-forwarded-for": "7.7.7.7, 10.0.0.9" }))
    assert.equal(forged, plain)
    assert.equal(forged, creationOriginKey(headers({ "x-real-ip": "10.0.0.9" })))
})

test("origin key: IPv6 addresses of one /56 share an origin, another /56 does not", () => {
    // v0.25 (decision 19): an ordinary IPv6 connection is given a /56 or a
    // /48, so a /64 per origin let one machine create from 256 origins
    assert.equal(originNetwork("2001:db8:1:2::1"), "2001:db8:1:0::/56")
    assert.equal(originNetwork("2001:0db8:0001:0002:aaaa:bbbb:cccc:dddd"), "2001:db8:1:0::/56")
    assert.equal(originNetwork("2001:db8:1:ab12::1"), "2001:db8:1:ab00::/56")
    assert.equal(originNetwork("2001:db8:1:ff::1"), "2001:db8:1:0::/56")
    assert.equal(originNetwork("2001:db8::1"), "2001:db8:0:0::/56")
    assert.equal(originNetwork("[2001:db8:1:2::5]"), "2001:db8:1:0::/56")
    assert.equal(originNetwork("fe80::1%eth0"), "fe80:0:0:0::/56")
    assert.equal(originNetwork("::ffff:134.60.1.1"), "134.60.1.1")
    assert.equal(originNetwork("134.60.1.1"), "134.60.1.1")

    const one = creationOriginKey(headers({ "x-real-ip": "2001:db8:1:2::1" }))
    // another /64 inside the same /56: the same origin now
    const sameNetwork = creationOriginKey(headers({ "x-real-ip": "2001:db8:1:3::1" }))
    const sameNetworkTop = creationOriginKey(headers({ "x-real-ip": "2001:db8:1:ff:ffff::9" }))
    const otherNetwork = creationOriginKey(headers({ "x-real-ip": "2001:db8:1:100::1" }))
    assert.equal(one, sameNetwork)
    assert.equal(one, sameNetworkTop)
    assert.notEqual(one, otherNetwork)
})
