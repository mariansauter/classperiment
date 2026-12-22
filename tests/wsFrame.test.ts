import assert from "node:assert/strict"
import test from "node:test"

import {
    decodeWebSocketFrame,
    encodePongFrame,
    encodeWebSocketFrame,
    MAX_CLIENT_FRAME_PAYLOAD_BYTES,
    readClientFrame,
    WS_CLOSE_FRAME,
    WS_OPCODE_CLOSE,
    WS_OPCODE_TEXT
} from "../src/lib/server/wsFrame"

// v0.36.0, finding 12 of the code review of 2026-12: the decoder allocated
// whatever length a frame's header claimed and read past the bytes that had
// arrived. Measured on v0.35.1: fourteen bytes claiming 200 MB held the
// process for about 940 ms and took 398 MB.

function clientFrame(text: string, opcode = WS_OPCODE_TEXT, fin = true): Buffer {
    const payload = Buffer.from(text, "utf8")
    const mask = Buffer.from([0xa1, 0xb2, 0xc3, 0xd4])
    const first = (fin ? 0x80 : 0x00) | opcode
    const header = payload.length <= 125
        ? Buffer.from([first, 0x80 | payload.length])
        : Buffer.from([first, 0x80 | 126, payload.length >> 8, payload.length & 0xff])
    const masked = Buffer.alloc(payload.length)
    for (let index = 0; index < payload.length; index++) masked[index] = payload[index] ^ mask[index % 4]
    return Buffer.concat([header, mask, masked])
}

test("a whole client frame is read with its length, a short and a longer one", () => {
    const short = clientFrame("{\"type\":\"subscribe\"}")
    const read = readClientFrame(short)
    assert.equal(read.kind, "frame")
    if (read.kind !== "frame") return
    assert.equal(read.opcode, WS_OPCODE_TEXT)
    assert.equal(read.fin, true)
    assert.equal(read.payload.toString("utf8"), "{\"type\":\"subscribe\"}")
    assert.equal(read.frameLength, short.length)
    assert.equal(decodeWebSocketFrame(short), "{\"type\":\"subscribe\"}")

    // 126..4096 bytes: the 16-bit length
    const text = "ä".repeat(300)
    const longer = clientFrame(text)
    const readLonger = readClientFrame(longer)
    assert.equal(readLonger.kind === "frame" && readLonger.payload.toString("utf8"), text)
    assert.equal(readLonger.kind === "frame" && readLonger.frameLength, longer.length)
    const atLimit = clientFrame("x".repeat(MAX_CLIENT_FRAME_PAYLOAD_BYTES))
    assert.equal(readClientFrame(atLimit).kind, "frame")
})

test("the first of two frames is read, and the rest starts at its length", () => {
    const first = clientFrame("one")
    const second = clientFrame("two")
    const both = Buffer.concat([first, second])
    const read = readClientFrame(both)
    assert.equal(read.kind === "frame" && read.payload.toString("utf8"), "one")
    const rest = read.kind === "frame" ? both.subarray(read.frameLength) : both
    const next = readClientFrame(rest)
    assert.equal(next.kind === "frame" && next.payload.toString("utf8"), "two")
})

test("bytes that do not hold the whole frame yet wait for more, at every cut", () => {
    const frame = clientFrame("x".repeat(200))
    for (let cut = 0; cut < frame.length; cut++) {
        assert.equal(readClientFrame(frame.subarray(0, cut)).kind, "incomplete", `cut at ${cut}`)
        assert.equal(decodeWebSocketFrame(frame.subarray(0, cut)), null)
    }
    assert.equal(readClientFrame(frame).kind, "frame")
})

test("a claimed length beyond the limit is refused before anything is allocated", () => {
    // 64-bit length of 200 MB, 14 bytes in all
    const huge = Buffer.from([0x81, 0xff, 0, 0, 0, 0, 0x0b, 0xeb, 0xc2, 0x00, 1, 2, 3, 4])
    const before = process.memoryUsage().arrayBuffers
    const startedAt = process.hrtime.bigint()
    assert.equal(readClientFrame(huge).kind, "invalid")
    assert.equal(decodeWebSocketFrame(huge), null)
    const elapsedMs = Number(process.hrtime.bigint() - startedAt) / 1e6
    assert.ok(elapsedMs < 50, `refused in ${elapsedMs} ms`)
    assert.ok(process.memoryUsage().arrayBuffers - before < 1024 * 1024)

    // a 64-bit length is refused whatever it says, a 16-bit one above the limit
    assert.equal(readClientFrame(Buffer.from([0x81, 0xff, 0, 0, 0, 0, 0, 0, 0, 5, 1, 2, 3, 4, 9, 9, 9, 9, 9])).kind, "invalid")
    const justOver = MAX_CLIENT_FRAME_PAYLOAD_BYTES + 1
    assert.equal(readClientFrame(Buffer.from([0x81, 0xfe, justOver >> 8, justOver & 0xff, 1, 2, 3, 4])).kind, "invalid")
    assert.equal(MAX_CLIENT_FRAME_PAYLOAD_BYTES, 4096)
})

test("a frame without a mask is not from a browser", () => {
    assert.equal(readClientFrame(Buffer.from([0x81, 0x02, 0x68, 0x69])).kind, "invalid")
    // the server's own frames are unmasked, which is right for that direction
    assert.equal(readClientFrame(encodeWebSocketFrame("hi")).kind, "invalid")
})

test("only a whole text frame decodes to text; close and pong frames have their fixed form", () => {
    assert.equal(decodeWebSocketFrame(clientFrame("bye", WS_OPCODE_CLOSE)), null)
    assert.equal(decodeWebSocketFrame(clientFrame("part", WS_OPCODE_TEXT, false)), null)
    assert.deepEqual(Array.from(WS_CLOSE_FRAME), [0x88, 0x00])
    assert.deepEqual(Array.from(encodePongFrame(Buffer.from("hi"))), [0x8a, 2, 0x68, 0x69])
    // a control frame carries 125 bytes at most
    assert.equal(encodePongFrame(Buffer.alloc(300)).length, 127)
})
