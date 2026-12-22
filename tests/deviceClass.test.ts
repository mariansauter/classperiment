import assert from "node:assert/strict"
import test from "node:test"

import { classifyDevice, isDeviceClass, type DeviceSignals } from "../src/lib/deviceClass"

// v0.15.0: the device class of a participation from the browser's own
// description. Touch alone is no smartphone criterion; tablets and devices
// that cannot be placed safely stay unknown to the comparison.

const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1"
const ANDROID_PHONE = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Mobile Safari/537.36"
const ANDROID_TABLET = "Mozilla/5.0 (Linux; Android 13; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36"
const IPAD_MOBILE = "Mozilla/5.0 (iPad; CPU OS 12_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/12.1 Mobile/15E148 Safari/604.1"
const IPADOS_DESKTOP = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15"
const WINDOWS = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36"
const MAC = "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15"
const LINUX_FIREFOX = "Mozilla/5.0 (X11; Linux x86_64; rv:126.0) Gecko/20100101 Firefox/126.0"
const CHROMEOS = "Mozilla/5.0 (X11; CrOS x86_64 14541.0.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36"
const WINDOWS_PHONE = "Mozilla/5.0 (Windows Phone 10.0; Android 6.0.1; Microsoft; Lumia 950) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/52.0.2743.116 Mobile Safari/537.36 Edge/15.14977"

function signals(userAgent: string, overrides?: Partial<DeviceSignals>): DeviceSignals {
    return { userAgent, uaMobileHint: null, maxTouchPoints: 0, screenShortSide: 1080, ...overrides }
}

test("phones: iPhone, Android with Mobile, Windows Phone, and the client hint", () => {
    assert.equal(classifyDevice(signals(IPHONE, { maxTouchPoints: 5, screenShortSide: 393 })), "phone")
    assert.equal(classifyDevice(signals(ANDROID_PHONE, { uaMobileHint: true, maxTouchPoints: 5, screenShortSide: 412 })), "phone")
    assert.equal(classifyDevice(signals(WINDOWS_PHONE, { maxTouchPoints: 5, screenShortSide: 360 })), "phone")
    // the hint alone, with a reduced user agent
    assert.equal(classifyDevice(signals("Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 Chrome/125.0.0.0 Mobile Safari/537.36", { uaMobileHint: true, maxTouchPoints: 5, screenShortSide: 412 })), "phone")
})

test("tablets: iPad in both descriptions, Android without Mobile, Kindle, and an Android tablet asking for the desktop site", () => {
    assert.equal(classifyDevice(signals(IPAD_MOBILE, { maxTouchPoints: 5, screenShortSide: 768 })), "tablet")
    // Chrome on a large Android tablet asks for the desktop site by default: a plain Linux description with a touch screen
    assert.equal(classifyDevice(signals("Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36", { uaMobileHint: false, maxTouchPoints: 10, screenShortSide: 800 })), "tablet")
    // iPadOS asks for the desktop site: a Macintosh with touch points
    assert.equal(classifyDevice(signals(IPADOS_DESKTOP, { maxTouchPoints: 5, screenShortSide: 820 })), "tablet")
    assert.equal(classifyDevice(signals(ANDROID_TABLET, { uaMobileHint: false, maxTouchPoints: 5, screenShortSide: 800 })), "tablet")
    assert.equal(classifyDevice(signals("Mozilla/5.0 (Linux; U; Android 9; KFMAWI) AppleWebKit/537.36 Silk/120.0 Safari/537.36", { maxTouchPoints: 5, screenShortSide: 800 })), "tablet")
})

test("laptops and desktops: Windows, Mac, Linux, ChromeOS; a touch screen does not make a phone", () => {
    assert.equal(classifyDevice(signals(WINDOWS)), "laptop")
    assert.equal(classifyDevice(signals(MAC)), "laptop")
    assert.equal(classifyDevice(signals(LINUX_FIREFOX)), "laptop")
    assert.equal(classifyDevice(signals(CHROMEOS, { maxTouchPoints: 10, screenShortSide: 768 })), "laptop")
    // a Windows laptop with a touch screen
    assert.equal(classifyDevice(signals(WINDOWS, { maxTouchPoints: 10, screenShortSide: 768 })), "laptop")
    // a Mac with one touch point reported (a trackpad quirk) is still a Mac
    assert.equal(classifyDevice(signals(MAC, { maxTouchPoints: 1 })), "laptop")
})

test("unknown: a desktop description on a small touch screen, an empty or odd description", () => {
    // a phone asking for the desktop site: Android, and an iPhone with Safari's "Request Desktop Website"
    assert.equal(classifyDevice(signals("Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36", { maxTouchPoints: 5, screenShortSide: 412 })), "unknown")
    assert.equal(classifyDevice(signals(MAC, { maxTouchPoints: 5, screenShortSide: 393 })), "unknown")
    assert.equal(classifyDevice(signals("")), "unknown")
    assert.equal(classifyDevice(signals("Mozilla/5.0 (PlayStation; PlayStation 5/8.00) AppleWebKit/605.1.15")), "unknown")
    assert.equal(classifyDevice({ userAgent: WINDOWS, maxTouchPoints: Number.NaN, screenShortSide: Number.NaN }), "laptop")
})

test("isDeviceClass accepts the four classes only", () => {
    assert.equal(isDeviceClass("laptop"), true)
    assert.equal(isDeviceClass("phone"), true)
    assert.equal(isDeviceClass("tablet"), true)
    assert.equal(isDeviceClass("unknown"), true)
    assert.equal(isDeviceClass("desktop"), false)
    assert.equal(isDeviceClass(""), false)
    assert.equal(isDeviceClass(null), false)
    assert.equal(isDeviceClass({ toString: () => "phone" }), false)
})
