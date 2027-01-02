import { NEWS_CONTACT_EMAIL } from "../../lib/news"

import type { NewsContent } from "./types"

export const content: NewsContent = {
    eyebrow: "Újdonságok",
    title: "A Classperiment újdonságai",
    subtitle: "Néhány hetente változik itt valami: új kísérletek, új beállítások, jobb irányítópult. Itt írom le, a legújabbal kezdve, és nem fejlesztőknek, hanem azoknak, akik munkameneteket vezetnek.",
    update: {
        eyebrow: "Félévi összefoglaló",
        title: "Évente két e-mail, semmi több",
        body: "Ha nem szeretnéd újra meg újra megnézni ezt az oldalt: minden félév kezdete előtt, februárban vagy márciusban, illetve augusztusban vagy szeptemberben küldök egy rövid e-mailt mindarról, ami az előző óta elkészült. Reklám nincs benne, emlékeztetőt nem küldök, és elég egy válasz, ha többet nem kéred.",
        mailLabel: "Félévi összefoglaló kérése",
        feedLabel: "Az újdonságok hírcsatornája (Atom)",
        howNote: `A gomb megnyitja a levelezőprogramodat, a tárgy már ki van töltve. Nem kell írnod semmit, elég egy üres e-mail erre a címre: ${NEWS_CONTACT_EMAIL}.`,
        privacyNote: "A címed az én postafiókomba kerül, sehova máshova. A Classperiment semmit sem tárol, és a címednek semmi köze a munkameneteidhez vagy az eredményeidhez."
    },
    entriesTitle: "Mi mikor készült el",
    fromWishlist: "Kérték, elkészült:",
    tryLabel: "Próbáld ki"
}
