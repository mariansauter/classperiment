// v0.26 (LANG-9): the texts of the last-resort error page
// (src/app/global-error.tsx). It replaces the root layout, so it has no
// messages: these are the texts of common.errorPages, copied, and
// tests/errorPages.test.ts keeps them equal to the messages. No imports.
export const GLOBAL_ERROR_TEXTS = {
    en: { title: "Something went wrong", text: "This page could not be shown. Try again, or go to the start page.", retry: "Try again", home: "Go to the start page" },
    de: { title: "Etwas ist schiefgelaufen", text: "Diese Seite konnte nicht angezeigt werden. Versuch es noch einmal oder geh zur Startseite.", retry: "Erneut versuchen", home: "Zur Startseite" },
    fr: { title: "Une erreur s’est produite", text: "Impossible d’afficher cette page. Réessayez ou revenez à la page d’accueil.", retry: "Réessayer", home: "Aller à la page d’accueil" },
    es: { title: "Algo ha fallado", text: "No se ha podido mostrar esta página. Vuelve a intentarlo o ve a la página de inicio.", retry: "Volver a intentarlo", home: "Ir a la página de inicio" },
    it: { title: "Qualcosa è andato storto", text: "Non è stato possibile mostrare questa pagina. Riprova o vai alla pagina iniziale.", retry: "Riprova", home: "Vai alla pagina iniziale" },
    "pt-BR": { title: "Algo deu errado", text: "Não foi possível mostrar esta página. Tente de novo ou vá para a página inicial.", retry: "Tentar de novo", home: "Ir para a página inicial" },
    pl: { title: "Wystąpił błąd", text: "Nie udało się wyświetlić tej strony. Spróbuj ponownie albo przejdź do strony głównej.", retry: "Spróbuj ponownie", home: "Strona główna" },
    ja: { title: "問題が発生しました", text: "このページを表示できませんでした。もう一度試すか、トップページに戻ってください。", retry: "もう一度試す", home: "トップページへ" },
    tr: { title: "Bir hata oluştu", text: "Bu sayfa gösterilemedi. Yeniden deneyin ya da ana sayfaya dönün.", retry: "Yeniden dene", home: "Ana sayfaya dön" },
    hu: { title: "Hiba történt", text: "Ezt az oldalt nem sikerült megjeleníteni. Próbáld újra, vagy menj vissza a kezdőlapra.", retry: "Próbáld újra", home: "Vissza a kezdőlapra" }
} as const

export type GlobalErrorLocale = keyof typeof GLOBAL_ERROR_TEXTS

const LOCALES = Object.keys(GLOBAL_ERROR_TEXTS) as GlobalErrorLocale[]

// the address's language segment, else the browser's language (exact, then
// its base language), else English
export function globalErrorLocale(pathname: string, browserLanguage: string | undefined): GlobalErrorLocale {
    const segment = pathname.split("/")[1] ?? ""
    const fromPath = LOCALES.find((locale) => locale === segment)
    if (fromPath) return fromPath
    const language = (browserLanguage ?? "").toLowerCase()
    return LOCALES.find((locale) => locale.toLowerCase() === language)
        ?? LOCALES.find((locale) => locale.split("-")[0].toLowerCase() === language.split("-")[0])
        ?? "en"
}
