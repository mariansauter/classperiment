"use client"
import * as React from "react"
import { cn } from "@/lib/utils"

const RadioGroupContext = React.createContext<{ value?: string; onValueChange?: (value: string) => void } | null>(null)

const RadioGroup = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement> & { value?: string; onValueChange?: (value: string) => void }>(({ className, value, onValueChange, children, ...props }, ref) => {
    // roving arrow-key navigation across the contained radios (WAI-ARIA
    // radiogroup pattern); DOM-based so items stay uncoupled
    const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
        const keys = ["ArrowDown", "ArrowRight", "ArrowUp", "ArrowLeft"]
        if (!keys.includes(event.key)) return
        const radios = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="radio"]:not(:disabled)'))
        if (radios.length === 0) return
        const currentIndex = radios.findIndex((radio) => radio === document.activeElement)
        const delta = event.key === "ArrowDown" || event.key === "ArrowRight" ? 1 : -1
        const nextIndex = (currentIndex + delta + radios.length) % radios.length
        radios[nextIndex].focus()
        radios[nextIndex].click()
        event.preventDefault()
    }

    return (
        <RadioGroupContext.Provider value={{ value, onValueChange }}>
            <div
                role="radiogroup"
                onKeyDown={handleKeyDown}
                className={cn("grid gap-2", className)}
                ref={ref}
                {...props}
            >
                {children}
            </div>
        </RadioGroupContext.Provider>
    )
})
RadioGroup.displayName = "RadioGroup"

// Mock generic circle icon
const Circle = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <circle cx="12" cy="12" r="10" />
    </svg>
)

const RadioGroupItem = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement> & { value: string }>(({ className, value, ...props }, ref) => {

    const ctx = React.useContext(RadioGroupContext)
    const checked = ctx?.value === value

    return (
        <button
            type="button"
            ref={ref}
            role="radio"
            aria-checked={checked}
            onClick={() => ctx?.onValueChange && ctx.onValueChange(value)}
            className={cn(
                "aspect-square h-4 w-4 rounded-full border border-primary text-primary ring-offset-background focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 flex items-center justify-center shrink-0",
                className
            )}
            {...props}
        >
            {checked && (
                <span className="flex items-center justify-center">
                    <Circle className="h-2.5 w-2.5 fill-current text-current" />
                </span>
            )}
        </button>
    )
})
RadioGroupItem.displayName = "RadioGroupItem"

export { RadioGroup, RadioGroupItem }
