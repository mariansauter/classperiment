// The device class of this browser (v0.15.0), read once per page load from
// the browser's own description (deviceClass.ts) and then kept: the joined
// and started pings and the summary carry the same value, and the server
// keeps the first one it hears for the participation.

import { classifyDevice, type DeviceClass } from "@/lib/deviceClass"

let detected: DeviceClass | null = null

export function getDeviceClass(): DeviceClass {
    if (detected) return detected
    if (typeof navigator === "undefined" || typeof window === "undefined") return "unknown"
    const uaData = (navigator as Navigator & { userAgentData?: { mobile?: boolean } }).userAgentData
    const screenWidth = window.screen?.width ?? 0
    const screenHeight = window.screen?.height ?? 0
    detected = classifyDevice({
        userAgent: navigator.userAgent ?? "",
        uaMobileHint: typeof uaData?.mobile === "boolean" ? uaData.mobile : null,
        maxTouchPoints: navigator.maxTouchPoints ?? 0,
        screenShortSide: Math.min(screenWidth, screenHeight)
    })
    return detected
}
