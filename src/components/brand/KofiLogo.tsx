// The Ko-fi cup on the Ko-fi button of the support page.
//
// INTERIM ARTWORK: redrawn from the open Simple Icons shape for the design
// mock, with a white sticker edge for the orange button. Replace this SVG with
// the file from Ko-fi's official brand kit (more.ko-fi.com/brand-assets); keep
// the export name and the props so the page needs no change. The Ko-fi name
// and mark are trademarks of their owner (see NOTICE).
//
// Decorative: the button's visible label names the provider.

const CUP = "M11.351 2.715c-2.7 0-4.986.025-6.83.26C2.078 3.285 0 5.154 0 8.61c0 3.506.182 6.13 1.585 8.493 1.584 2.701 4.233 4.182 7.662 4.182h.83c4.209 0 6.494-2.234 7.637-4a9.5 9.5 0 0 0 1.091-2.338C21.792 14.688 24 12.22 24 9.208v-.415c0-3.247-2.13-5.507-5.792-5.87-1.558-.156-2.65-.208-6.857-.208z"

export function KofiLogo({ className = "" }: { className?: string }) {
    return (
        <svg viewBox="-1.5 1.2 27 21.6" aria-hidden="true" focusable="false" className={className}>
            {/* the white sticker edge around the cup */}
            <path d={CUP} fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="2.6" strokeLinejoin="round" />
            <path d={CUP} fill="#202020" />
            <path
                d="M11.351 4.662c4.105 0 5.143.052 6.598.208 2.936.312 4.104 1.87 4.104 3.923v.415c0 2.182-1.584 3.74-3.324 3.87h-.209c-.39 1.325-.675 2.079-1.35 3.066-.909 1.324-2.52 3.142-6.08 3.142h-.83c-2.702 0-4.72-1.142-5.976-3.22-1.142-1.922-1.324-4.156-1.324-7.48 0-2.39 1.142-3.767 2.857-3.975 1.714-.208 3.767-.26 5.534-.26z"
                fill="#FFFFFF"
            />
            <path d="M17.898 6.949c-.416 0-.65.234-.65.546v2.935c0 .312.234.546.65.546 1.324 0 2.051-.754 2.051-2s-.727-2.027-2.051-2.027z" fill="#202020" />
            <path
                d="M7.508 7.131c-1.818 0-3.013 1.48-3.013 3.142 0 1.533.858 2.857 1.949 3.897.727.701 1.87 1.429 2.649 1.896a1.47 1.47 0 0 0 1.507 0c.78-.467 1.922-1.195 2.623-1.896 1.117-1.039 1.974-2.364 1.974-3.897 0-1.662-1.247-3.142-3.039-3.142-1.065 0-1.792.545-2.338 1.298-.493-.753-1.246-1.298-2.312-1.298z"
                fill="#FF6433"
            />
        </svg>
    )
}
