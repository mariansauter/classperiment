import crypto from "crypto"
import { attachDashboardConnection } from "@/lib/server/dashboardConnection"

// Define shape of the Next.js API route request with raw socket socket
export default function handler(req: any, res: any) {
    if (res.socket.server.wsInitialized) {
        res.end()
        return
    }

    res.socket.server.wsInitialized = true

    res.socket.server.on("upgrade", (request: any, socket: any, head: any) => {
        // ONLY claim the app's own dashboard socket path (/api/ws). Anything
        // else — above all Next's dev HMR socket at /_next/webpack-hmr — must
        // fall through to its own upgrade handler: answering it here feeds
        // foreign clients our frame codec and corrupts hot reload for every
        // open tab ("Invalid frame header", blank pages) once a dashboard
        // has initialized this handler.
        const requestPath = (request.url || "").split("?")[0]
        if (requestPath !== "/api/ws") return

        // Basic RFC 6455 WebSocket Handshake
        const key = request.headers["sec-websocket-key"]
        if (!key) {
            socket.destroy()
            return
        }

        // This accepts the connection and switches protocols
        const acceptKey = crypto
            .createHash("sha1")
            .update(key + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11")
            .digest("base64")

        const headers = [
            "HTTP/1.1 101 Switching Protocols",
            "Upgrade: websocket",
            "Connection: Upgrade",
            `Sec-WebSocket-Accept: ${acceptKey}`
        ]

        socket.write(headers.join("\r\n") + "\r\n\r\n")

        // subscriptions, incoming frames and the teardown of this connection
        attachDashboardConnection(socket, head)
    })

    res.end()
}
