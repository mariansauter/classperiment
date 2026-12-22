// The PayPal monogram on the PayPal button of the support page.
//
// INTERIM ARTWORK: redrawn in one colour from the open Simple Icons shape for
// the design mock (the real monogram is two-tone). Replace this SVG with the
// file from PayPal's official brand centre; keep the export name and the props
// so the page needs no change. The PayPal name and mark are trademarks of
// their owner (see NOTICE).
//
// Decorative: the button's visible label names the provider.

export function PayPalLogo({ className = "" }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className={className}>
            <path
                fill="#003087"
                d="M7.016 19.198h-4.2a.562.562 0 0 1-.555-.65L5.093.584A.692.692 0 0 1 5.776 0h7.222c3.417 0 5.904 2.488 5.846 5.5-.006.25-.027.5-.066.747A6.794 6.794 0 0 1 12.071 12H8.743a.69.69 0 0 0-.682.583l-.325 2.056-.013.083-.692 4.39-.015.087zM19.79 6.142c-.01.087-.01.175-.023.261a7.76 7.76 0 0 1-7.695 6.598H9.007l-.283 1.795-.013.083-.692 4.39-.134.843-.014.088H6.86l-.497 3.15a.562.562 0 0 0 .555.65h3.612c.34 0 .63-.249.683-.585l.952-6.031a.692.692 0 0 1 .683-.584h2.126a6.793 6.793 0 0 0 6.707-5.752c.306-1.95-.466-3.744-1.89-4.906z"
            />
        </svg>
    )
}
