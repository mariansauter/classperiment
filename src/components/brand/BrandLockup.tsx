import React from "react"
import { LogoMark } from "./LogoMark"
import { Wordmark } from "./Wordmark"

import { Link } from "@/lib/i18nNavigation"

export const BrandLockup = ({ href = "/" }: { href?: string }) => {
    return (
        <Link href={href} className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <LogoMark />
            <Wordmark className="text-xl" />
        </Link>
    )
}
