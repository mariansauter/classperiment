import type { MetadataRoute } from "next"

import { PREVIEW_ROBOTS, ROBOTS_DISALLOW, SITEMAP_URL, isPreviewBuild } from "@/lib/seo"

// /robots.txt (v0.22.0): everything public may be indexed; the API, the
// operator pages and the session-bound pages may not. v0.23: a preview build
// disallows everything and names no sitemap.
export default function robots(): MetadataRoute.Robots {
    if (isPreviewBuild()) return { rules: { ...PREVIEW_ROBOTS.rules } }
    return {
        rules: { userAgent: "*", allow: "/", disallow: [...ROBOTS_DISALLOW] },
        sitemap: SITEMAP_URL
    }
}
