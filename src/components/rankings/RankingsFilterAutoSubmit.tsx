"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

// v0.29 (rankings redesign, owner decision 7): the filters of the rankings
// list apply without a button. The form stays a plain GET form that works
// without JavaScript (its submit button sits in a <noscript>); with
// JavaScript this part submits it: the country select and the switch at
// once, the institution search after a pause in typing and on Enter. It
// navigates in place (router.replace), so the search field keeps its focus
// and what was typed while the list reloads.
const SEARCH_PAUSE_MS = 400

export function RankingsFilterAutoSubmit({ formId }: { formId: string }) {
    const router = useRouter()

    useEffect(() => {
        const form = document.getElementById(formId)
        if (!(form instanceof HTMLFormElement)) return

        let timer: number | undefined
        const submit = () => {
            window.clearTimeout(timer)
            const params = new URLSearchParams()
            new FormData(form).forEach((value, key) => {
                // an empty field leaves no "&country=" behind
                if (typeof value === "string" && value.trim() !== "") params.append(key, value.trim())
            })
            router.replace(`${window.location.pathname}?${params.toString()}`, { scroll: false })
        }
        const isSearch = (target: EventTarget | null) => target instanceof HTMLInputElement && target.type === "search"

        const onChange = (event: Event) => {
            // the search field fires "change" when it loses focus; it has its own timer
            if (!isSearch(event.target)) submit()
        }
        const onInput = (event: Event) => {
            if (!isSearch(event.target)) return
            window.clearTimeout(timer)
            timer = window.setTimeout(submit, SEARCH_PAUSE_MS)
        }
        const onSubmit = (event: Event) => {
            event.preventDefault()
            submit()
        }

        form.addEventListener("change", onChange)
        form.addEventListener("input", onInput)
        form.addEventListener("submit", onSubmit)
        return () => {
            window.clearTimeout(timer)
            form.removeEventListener("change", onChange)
            form.removeEventListener("input", onInput)
            form.removeEventListener("submit", onSubmit)
        }
    }, [formId, router])

    return null
}
