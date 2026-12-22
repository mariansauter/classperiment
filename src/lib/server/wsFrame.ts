// RFC 6455 text-frame codec shared by the Pages Router upgrade handler
// (src/pages/api/socket.ts) and serverStore.pushToSockets. Lives in a plain
// module with no imports so neither side needs a runtime require() of the
// other (the old circular-dependency hack broke under bundler changes).

// The dashboard sends one kind of message, a subscription of a few hundred
// bytes. A frame that claims more than this is not from the dashboard.
export const MAX_CLIENT_FRAME_PAYLOAD_BYTES = 4096

export const WS_OPCODE_TEXT = 0x1
export const WS_OPCODE_CLOSE = 0x8
export const WS_OPCODE_PING = 0x9

export type ClientFrame =
    // the bytes so far do not hold the whole frame: wait for more
    | { kind: "incomplete" }
    // unmasked, or longer than the dashboard ever sends: drop the connection
    | { kind: "invalid" }
    | { kind: "frame"; opcode: number; fin: boolean; payload: Buffer; frameLength: number }

// Reads the first client frame of a buffer. The length a frame claims is
// checked BEFORE anything is allocated, and nothing is read past the bytes
// that have arrived (review of 2026-12, finding 12). Until v0.35.1 the
// decoder allocated whatever the header claimed: fourteen bytes that claimed
// 200 MB held the single process for about a second and took 400 MB, with
// every running session waiting.
export function readClientFrame(buffer: Buffer): ClientFrame {
    if (buffer.length < 2) return { kind: "incomplete" }
    const fin = (buffer[0] & 0x80) !== 0
    const opcode = buffer[0] & 0x0f
    // client frames must be masked (RFC 6455, 5.1)
    if ((buffer[1] & 0x80) === 0) return { kind: "invalid" }
    let payloadLength = buffer[1] & 0x7f
    let offset = 2
    if (payloadLength === 126) {
        if (buffer.length < 4) return { kind: "incomplete" }
        payloadLength = buffer.readUInt16BE(2)
        offset = 4
    } else if (payloadLength === 127) {
        // a 64-bit length stands for more than 65535 bytes
        return { kind: "invalid" }
    }
    if (payloadLength > MAX_CLIENT_FRAME_PAYLOAD_BYTES) return { kind: "invalid" }
    const frameLength = offset + 4 + payloadLength
    if (buffer.length < frameLength) return { kind: "incomplete" }

    const maskingKey = buffer.subarray(offset, offset + 4)
    const payload = Buffer.alloc(payloadLength)
    for (let i = 0; i < payloadLength; i++) {
        payload[i] = buffer[offset + 4 + i] ^ maskingKey[i % 4]
    }
    return { kind: "frame", opcode, fin, payload, frameLength }
}

// The text of a buffer that holds one whole text frame, else null
export function decodeWebSocketFrame(buffer: Buffer): string | null {
    const frame = readClientFrame(buffer)
    return frame.kind === "frame" && frame.opcode === WS_OPCODE_TEXT && frame.fin ? frame.payload.toString("utf8") : null
}

// server frames are not masked; a control frame carries at most 125 bytes
export const WS_CLOSE_FRAME = Buffer.from([0x88, 0x00])

export function encodePongFrame(payload: Buffer): Buffer {
    const body = payload.subarray(0, 125)
    return Buffer.concat([Buffer.from([0x8a, body.length]), body])
}

export const encodeWebSocketFrame = (text: string): Buffer => {
    const payload = Buffer.from(text, "utf8")
    const length = payload.length

    // 1000 0001 (0x81) = FIN bit set, Opcode 1 (text frame)
    let headerSize = 2
    if (length > 65535) {
        headerSize += 8
    } else if (length > 125) {
        headerSize += 2
    }

    const frame = Buffer.alloc(headerSize + length)
    frame[0] = 0x81

    let offset = 2
    if (length <= 125) {
        frame[1] = length
    } else if (length <= 65535) {
        frame[1] = 126
        frame.writeUInt16BE(length, 2)
        offset = 4
    } else {
        frame[1] = 127
        frame.writeBigUInt64BE(BigInt(length), 2)
        offset = 10
    }

    payload.copy(frame, offset)
    return frame
}
