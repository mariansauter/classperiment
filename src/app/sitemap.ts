import type { MetadataRoute } from "next"

import { SITEMAP_PAGE_PATHS, isPreviewBuild, sitemapEntries } from "@/lib/seo"
import { taskDefinitions } from "@/lib/tasks/taskMetadata"

// /sitemap.xml (v0.22.0): the public pages (not the empty comparison page)
// and every task's try page in the live locales (en, de, fr, es, pt-BR, it, pl, tr, ja, hu), each with its
// hreflang set. Never a preview locale; no lastModified, so a build writes
// the same file every time. v0.23: a preview build lists nothing. v0.25.0:
// the codebook index (/codebook, in SITEMAP_PAGE_PATHS) but not the task's
// codebook pages (/codebook/<task>): they stay public, linked from the index
// and the dashboard, with their metadata and alternates.
export default function sitemap(): MetadataRoute.Sitemap {
    if (isPreviewBuild()) return []
    const paths = [...SITEMAP_PAGE_PATHS, ...Object.keys(taskDefinitions).map((taskId) => `/try/${taskId}`)]
    return sitemapEntries(paths)
}
