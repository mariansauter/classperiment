import { NEWS_CONTACT_EMAIL } from "../../lib/news"

import type { NewsContent } from "./types"

export const content: NewsContent = {
    eyebrow: "Nouveautés",
    title: "Les nouveautés de Classperiment",
    subtitle: "Toutes les quelques semaines, quelque chose change ici : de nouvelles expériences, de nouveaux réglages, un meilleur tableau de bord. Je le note sur cette page, du plus récent au plus ancien, pour les personnes qui mènent des séances plutôt que pour les développeurs.",
    update: {
        eyebrow: "Nouvelles du semestre",
        title: "Deux courriels par an, pas plus",
        body: "Si vous ne voulez pas revenir sans cesse sur cette page : avant chaque début de semestre, en février ou mars et en août ou septembre, j’envoie un court courriel avec tout ce qui a été ajouté depuis le précédent. Pas de marketing, pas de relances, et une simple réponse suffit pour ne plus le recevoir.",
        mailLabel: "Recevoir les nouvelles du semestre",
        feedLabel: "Flux des nouveautés (Atom)",
        howNote: `Le bouton ouvre votre messagerie avec l’objet déjà rempli ; vous n’avez rien à écrire, un courriel vide à ${NEWS_CONTACT_EMAIL} suffit.`,
        privacyNote: "Votre adresse arrive dans ma boîte de réception, et nulle part ailleurs. Classperiment n’enregistre rien, et votre adresse n’a aucun lien avec vos séances ni avec vos résultats."
    },
    entriesTitle: "Ce qui est arrivé, et quand",
    fromWishlist: "Souhaité et réalisé :",
    tryLabel: "Essayer"
}
