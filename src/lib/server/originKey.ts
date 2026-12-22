import { createHash, randomBytes } from "node:crypto"

// The origin of a session-creating request, for the per-origin brake on
// never-started sessions (serverStore.reserveCreation, SEC-1).
//
// PRIVACY CONTRACT (the feedback limiter's pattern, feedback.ts): the address
// is reduced to a salted sha256 at once; the salt is random per process and
// never leaves memory, the key is held only in memory (never in the state
// snapshot) and never logged. A restart makes every old key meaningless.
//
// Behind nginx the address arrives in X-Real-IP, which nginx sets from the
// socket (a client cannot forge it once the app listens on 127.0.0.1 only,
// docs/DEPLOY-SPRINT1.md Part 6). The last X-Forwarded-For entry (the one
// nginx appended) is the fallback; the first one is the client's word and is
// never used. A request with neither header did not come through the proxy:
// local development gets no key and is never braked. In production such a
// request reached the port directly (the app bound to every address, or a
// firewall gap): all of them share one origin, so a flood that bypasses
// nginx is braked as one network and cannot evict prepared sessions beyond
// that origin's limit.

type GlobalWithOriginSalt = typeof globalThis & {
    cogclassOriginKeySalt?: string
}

const globalWithOriginSalt = globalThis as GlobalWithOriginSalt

function salt(): string {
    if (!globalWithOriginSalt.cogclassOriginKeySalt) {
        globalWithOriginSalt.cogclassOriginKeySalt = randomBytes(16).toString("hex")
    }
    return globalWithOriginSalt.cogclassOriginKeySalt
}

// The IPv6 /56 prefix: one connection (a home router, a campus subnet) owns
// at least a /64 and is usually given a /56 or a /48, so a key per /64 would
// let one machine rotate through 256 keys or more (v0.25, decision 19; a key
// per full address, billions). IPv4 and IPv4-mapped addresses stay whole: a
// campus NAT shares one of them, which is why the brake is generous.
export function originNetwork(address: string): string {
    const plain = address.trim().replace(/^\[|\]$/g, "").split("%")[0].toLowerCase()
    const mapped = /^::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/.exec(plain)
    if (mapped) return mapped[1]
    if (!plain.includes(":")) return plain

    const [head, tail = ""] = plain.split("::")
    const headGroups = head ? head.split(":") : []
    const tailGroups = plain.includes("::") && tail ? tail.split(":") : []
    // an embedded IPv4 tail (::ffff:1.2.3.4 handled above) counts as two groups
    const groupCount = (groups: string[]) => groups.reduce((sum, group) => sum + (group.includes(".") ? 2 : 1), 0)
    const missing = plain.includes("::") ? Math.max(0, 8 - groupCount(headGroups) - groupCount(tailGroups)) : 0
    const groups = [...headGroups, ...Array<string>(missing).fill("0"), ...tailGroups]
    // the first three groups whole and the top byte of the fourth: 56 bits
    const prefix = [0, 1, 2, 3].map((index) => parseInt(groups[index] || "0", 16) || 0)
    prefix[3] = prefix[3] & 0xff00
    return prefix.map((group) => group.toString(16)).join(":") + "::/56"
}

// the one origin of every production request without the proxy's headers
export const NO_PROXY_ORIGIN_KEY = "no-proxy"

export function creationOriginKey(headers: Headers, production: boolean = process.env.NODE_ENV === "production"): string | null {
    const realIp = headers.get("x-real-ip")?.trim()
    const forwarded = (headers.get("x-forwarded-for") ?? "").split(",").map((part) => part.trim()).filter(Boolean)
    const address = realIp || forwarded[forwarded.length - 1]
    if (!address) return production ? NO_PROXY_ORIGIN_KEY : null
    return createHash("sha256").update(salt()).update(originNetwork(address)).digest("hex")
}
