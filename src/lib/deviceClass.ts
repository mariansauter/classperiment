// The device class of a participation (v0.15.0): laptop and desktop PC
// together, smartphone, tablet, or unknown. Recorded once at the start of a
// participation (with the joined ping) and kept for its result; a changed
// window width or a switch between mouse and touch never moves it. Touch
// alone is no smartphone criterion: laptops have touch screens and phones
// can use a keyboard, so the browser's description of the operating system
// decides and the input method stays a separate matter.

export type DeviceClass = "laptop" | "phone" | "tablet" | "unknown"

export const DEVICE_CLASSES: readonly DeviceClass[] = ["laptop", "phone", "tablet", "unknown"]

// the two groups the dashboard compares; tablets and unknown devices stay
// in the combined view only
export const COMPARED_DEVICE_CLASSES: readonly ["laptop", "phone"] = ["laptop", "phone"]

export function isDeviceClass(value: unknown): value is DeviceClass {
    return typeof value === "string" && (DEVICE_CLASSES as readonly string[]).includes(value)
}

export interface DeviceSignals {
    userAgent: string
    // navigator.userAgentData.mobile where the browser offers it (Chromium):
    // true on phones, false on tablets and desktops, null elsewhere
    uaMobileHint?: boolean | null
    maxTouchPoints: number
    // the shorter side of the screen in CSS pixels (screen.width/height, not
    // the window): a phone in "desktop site" mode keeps its small screen
    screenShortSide: number
}

const DESKTOP_OS = /windows nt|macintosh|mac os x|x11|linux|cros/

// Classifies the device from the browser's own description. Order matters:
// tablet signs first (an iPad in mobile mode also says "Mobile"), then
// phones, then a desktop operating system. A desktop description on a
// small touch screen is most likely a phone asking for the desktop site:
// that stays unknown rather than counting as a laptop.
export function classifyDevice(signals: DeviceSignals): DeviceClass {
    const ua = (signals.userAgent ?? "").toLowerCase()
    const touchPoints = Number.isFinite(signals.maxTouchPoints) ? signals.maxTouchPoints : 0
    const shortSide = Number.isFinite(signals.screenShortSide) ? signals.screenShortSide : 0

    if (ua.includes("ipad") || ua.includes("tablet") || ua.includes("kindle") || ua.includes("silk")) return "tablet"
    // Android tablets carry "Android" without "Mobile"
    if (ua.includes("android") && !ua.includes("mobile")) return "tablet"
    // iPadOS 13+ describes itself as a Macintosh; a Mac has no touch points
    // ("Macintosh" only: an iPhone says "like Mac OS X" as well). On a small
    // screen it is an iPhone asking for the desktop site: unknown
    if (ua.includes("macintosh") && touchPoints > 1) return shortSide > 0 && shortSide < 600 ? "unknown" : "tablet"

    if (signals.uaMobileHint === true) return "phone"
    if (ua.includes("iphone") || ua.includes("ipod") || ua.includes("windows phone")) return "phone"
    if (ua.includes("android") && ua.includes("mobile")) return "phone"
    if (ua.includes("mobi")) return "phone"

    if (DESKTOP_OS.test(ua)) {
        // a touch screen on a plain Linux description: an Android tablet
        // asking for the desktop site (Chrome does so by default on large
        // tablets), or on a small screen a phone doing the same. ChromeOS
        // and Windows keep their touch laptops
        if (touchPoints > 1 && /x11|linux/.test(ua) && !ua.includes("cros")) return shortSide > 0 && shortSide < 600 ? "unknown" : "tablet"
        if (touchPoints > 0 && shortSide > 0 && shortSide < 600) return "unknown"
        return "laptop"
    }
    return "unknown"
}
