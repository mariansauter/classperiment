import { NEWS_CONTACT_EMAIL } from "../../lib/news"

import type { NewsContent } from "./types"

export const content: NewsContent = {
    eyebrow: "Aktualności",
    title: "Co nowego w aplikacji Classperiment",
    subtitle: "Co kilka tygodni coś się tu zmienia: nowe eksperymenty, nowe ustawienia, lepszy panel sesji. Opisuję to tutaj, od najnowszych zmian, dla osób, które prowadzą sesje, a nie dla programistów.",
    update: {
        eyebrow: "Nowości na semestr",
        title: "Dwie wiadomości w roku, nic więcej",
        body: "Jeśli nie chcesz co jakiś czas tu zaglądać: przed każdym semestrem, w lutym lub marcu oraz w sierpniu lub wrześniu, wysyłam jedną krótką wiadomość o wszystkim, co doszło od poprzedniej. Bez reklam i bez przypomnień. Aby zrezygnować, wystarczy odpisać.",
        mailLabel: "Zamów „Nowości na semestr”",
        feedLabel: "Kanał aktualności (Atom)",
        howNote: `Przycisk otwiera twój program pocztowy z wypełnionym tematem. Nie musisz nic pisać, wystarczy pusta wiadomość na adres ${NEWS_CONTACT_EMAIL}.`,
        privacyNote: "Twój adres trafia do mojej skrzynki i nigdzie indziej. Classperiment niczego nie zapisuje, a adres nie ma żadnego związku z twoimi sesjami ani wynikami."
    },
    entriesTitle: "Co i kiedy doszło",
    fromWishlist: "Zrealizowane życzenie:",
    tryLabel: "Wypróbuj"
}
