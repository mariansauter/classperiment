const withNextIntl = require("next-intl/plugin")("./src/lib/i18nRequest.ts")
const { isPreviewBuild } = require("./scripts/i18n/previewBuild.cjs")

// v0.23: a preview build (preview locales named in the build-time variable,
// e.g. the proof-readers' host) is never indexed: every response carries
// X-Robots-Tag (robots.txt and the sitemap close themselves, src/lib/seo.ts).
// A production build does not set the variable and keeps its headers as they were.
const PREVIEW_HEADERS = isPreviewBuild(process.env.NEXT_PUBLIC_PREVIEW_LOCALES)
    ? [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }]
    : []

// v0.24 (SEC-3): hardening headers on every response the app sends. No page
// of the app is meant to be framed by another site (the projector view and
// the QR code are full pages, videos play in the page's own player), so only
// the site itself may frame its pages: this stops a foreign page from laying
// the instructor dashboard's buttons under its own (clickjacking). The
// Content-Security-Policy carries no script or style directive on purpose: a
// policy that restricts scripts needs hashes for the inline scripts
// (UmamiScript, the locale layout) and testing in browsers first. v0.26: it
// also forbids plugin content (<object>/<embed>, which the app never uses) and
// a <base> element pointing elsewhere, and Permissions-Policy switches off the
// camera, the microphone and geolocation, which no page or task asks for.
const SECURITY_HEADERS = [{
    source: "/:path*",
    headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "X-Frame-Options", value: "SAMEORIGIN" },
        { key: "Content-Security-Policy", value: "frame-ancestors 'self'; object-src 'none'; base-uri 'self'" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" }
    ]
}]

/** @type {import('next').NextConfig} */
const nextConfig = {
    reactStrictMode: true,
    // no "X-Powered-By: Next.js" on responses
    poweredByHeader: false,
    // The app never uses next/image; switching the optimizer off removes the
    // public /_next/image endpoint and its image-decoding attack surface.
    images: { unoptimized: true },
    // the stimulus files of a task live in versioned folders
    // (public/tasks/<task>/v<n>/, v0.16.6: the AMP's photos); a new material
    // version gets a new folder, so a file never changes and may be cached
    async headers() {
        return [
            {
                source: "/tasks/:path*",
                headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }]
            },
            ...SECURITY_HEADERS,
            ...PREVIEW_HEADERS
        ]
    }
}

module.exports = withNextIntl(nextConfig)
