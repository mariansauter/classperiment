// A database error as one line for the log. The error object itself must not
// be logged: the ORM's message repeats the failed query WITH ALL ITS
// PARAMETERS ("Failed query: ... params: ..."), so a failed insert would put
// a feedback text and e-mail address, or an institution name, a session label
// and a manage token, into the system journal. Logged instead: the name and
// code of the underlying driver error and the start of its message, which
// names the cause (connection refused, relation missing, value too long)
// without the row.
export function dbErrorForLog(error: unknown): string {
    if (!(error instanceof Error)) return "unknown error"
    const cause = (error as { cause?: unknown }).cause
    const source = cause instanceof Error ? cause : error
    const code = (source as { code?: unknown }).code
    // without a driver error behind it, an ORM message is reduced to its kind
    const message = source === error && /^Failed query/i.test(error.message) ? "query failed" : source.message
    return `${source.name}${typeof code === "string" && code ? ` [${code}]` : ""}: ${message.replace(/\s+/g, " ").slice(0, 160)}`
}
