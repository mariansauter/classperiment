import { serverStore } from "../serverStore"
import { encodePongFrame, readClientFrame, WS_CLOSE_FRAME, WS_OPCODE_CLOSE, WS_OPCODE_PING, WS_OPCODE_TEXT } from "./wsFrame"

// What this module needs of an upgraded connection (net.Socket)
export type DashboardSocket = {
    write: (frame: Buffer | string | Uint8Array) => void
    end: (frame?: Buffer) => void
    destroy: () => void
    on: (event: "data" | "end" | "error" | "close", listener: (chunk: Buffer) => void) => void
    writableLength?: number
}

// One dashboard connection after the WebSocket handshake (pages/api/socket.ts):
// its subscriptions, the frames it sends, and its teardown. A module of its
// own with relative imports, so that a test can drive it with a stand-in
// socket. head: the bytes the client sent right behind its upgrade request.
export function attachDashboardConnection(socket: DashboardSocket, head?: Buffer) {
    // Track EVERY accepted subscription so all are torn down on close —
    // a single connection may re-subscribe, and cleaning up only the last
    // one would leak the earlier socketsMap entries.
    const subscriptions = new Map<string, string>()

    const cleanup = () => {
        for (const [sessionCode, clientId] of subscriptions) {
            serverStore.removeSocket(sessionCode, clientId)
        }
        subscriptions.clear()
    }

    const handleMessage = (text: string) => {
        const msg = JSON.parse(text)

        if (msg.type === "subscribe" && typeof msg.sessionCode === "string" && typeof msg.clientId === "string") {
            const subscribedSessionCode = msg.sessionCode.toUpperCase()
            const subscribedClientId = msg.clientId

            // Anyone who knows the session code can subscribe, but only a
            // subscription carrying the instructor token receives class
            // results; all others get session state and counters.
            const authorized = serverStore.verifyInstructorToken(subscribedSessionCode, msg.instructorToken)

            // addSocket rejects unknown sessions and enforces the
            // per-session cap; only track what it actually accepted
            if (!serverStore.addSocket(subscribedSessionCode, subscribedClientId, socket, authorized)) return
            subscriptions.set(subscribedSessionCode, subscribedClientId)

            // Push initial state immediately upon subscription
            serverStore.broadcastMetaUpdate(subscribedSessionCode)
        }
    }

    // Incoming raw frames (no 'ws' library). The network delivers a
    // frame in whatever pieces it likes, and several frames in one
    // piece: the bytes are collected until a whole frame is there, and
    // every whole frame is handled (review of 2026-12, finding 12; until
    // v0.35.1 each piece was taken for one frame). What waits here is
    // never more than one unfinished frame, a few kilobytes, because
    // readClientFrame refuses a longer one.
    let pending: Buffer = Buffer.alloc(0)
    let closed = false

    const drop = () => {
        closed = true
        pending = Buffer.alloc(0)
        cleanup()
        socket.destroy()
    }

    const handleData = (chunk: Buffer) => {
        if (closed) return
        pending = pending.length === 0 ? chunk : Buffer.concat([pending, chunk])
        while (pending.length > 0) {
            const frame = readClientFrame(pending)
            if (frame.kind === "incomplete") return
            if (frame.kind === "invalid") {
                drop()
                return
            }
            pending = pending.subarray(frame.frameLength)

            // the dashboard closes: answer the close and let go
            if (frame.opcode === WS_OPCODE_CLOSE) {
                closed = true
                pending = Buffer.alloc(0)
                cleanup()
                try {
                    socket.end(WS_CLOSE_FRAME)
                } catch {
                    // already gone
                }
                return
            }
            if (frame.opcode === WS_OPCODE_PING) {
                socket.write(encodePongFrame(frame.payload))
                continue
            }
            // a pong, a binary frame or a piece of a split message:
            // nothing the dashboard sends
            if (frame.opcode !== WS_OPCODE_TEXT || !frame.fin) continue
            try {
                handleMessage(frame.payload.toString("utf8"))
            } catch {
                // malformed JSON
            }
        }
    }

    socket.on("data", handleData)
    // bytes the client sent right behind its upgrade request arrive here
    // and not as a "data" event
    if (head && head.length > 0) handleData(head)

    socket.on("end", cleanup)
    socket.on("error", cleanup)
    socket.on("close", cleanup)
}
