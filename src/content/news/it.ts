import { NEWS_CONTACT_EMAIL } from "../../lib/news"

import type { NewsContent } from "./types"

export const content: NewsContent = {
    eyebrow: "Novità",
    title: "Cosa c’è di nuovo in Classperiment",
    subtitle: "A distanza di poche settimane qui cambia sempre qualcosa: nuovi esperimenti, nuove impostazioni, una dashboard migliore. Annoto tutto qui, con le novità più recenti in alto, per chi conduce le sessioni e non per chi sviluppa software.",
    update: {
        eyebrow: "Aggiornamento semestrale",
        title: "Due email all’anno, niente di più",
        body: "Se non vuoi tornare a controllare questa pagina: prima dell’inizio di ogni semestre, a febbraio o marzo e ad agosto o settembre, mando una breve email con tutto quello che è stato aggiunto dall’ultima. Niente pubblicità, niente promemoria, e per non riceverla più basta rispondere.",
        mailLabel: "Richiedi l’aggiornamento semestrale",
        feedLabel: "Feed delle novità (Atom)",
        howNote: `Il pulsante apre il tuo programma di posta con l’oggetto già compilato; non devi scrivere nulla, basta un’email vuota a ${NEWS_CONTACT_EMAIL}.`,
        privacyNote: "Il tuo indirizzo finisce nella mia casella di posta e da nessun’altra parte. Classperiment non salva nulla, e l’indirizzo non ha niente a che fare con le tue sessioni o i tuoi risultati."
    },
    entriesTitle: "Cosa è arrivato e quando",
    fromWishlist: "Dalla lista dei desideri:",
    tryLabel: "Apri"
}
