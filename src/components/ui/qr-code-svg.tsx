import { createQrMatrix } from "@/lib/qrCode"
import { cn } from "@/lib/utils"

export function QRCodeSvg({
    value,
    className,
    title = "QR code"
}: {
    value: string
    className?: string
    title?: string
}) {
    const matrix = createQrMatrix(value)
    const quietZone = 4
    const viewBoxSize = matrix.length + (quietZone * 2)
    const path = matrix.flatMap((row, rowIndex) =>
        row.flatMap((dark, columnIndex) =>
            dark
                ? [`M${columnIndex + quietZone} ${rowIndex + quietZone}h1v1H${columnIndex + quietZone}z`]
                : []
        )
    ).join("")

    return (
        <svg
            viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
            role="img"
            aria-label={title}
            shapeRendering="crispEdges"
            className={cn("aspect-square h-auto w-full text-slate-950", className)}
        >
            <rect width={viewBoxSize} height={viewBoxSize} fill="white" />
            <path d={path} fill="currentColor" />
        </svg>
    )
}
