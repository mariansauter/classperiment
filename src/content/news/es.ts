import { NEWS_CONTACT_EMAIL } from "../../lib/news"

import type { NewsContent } from "./types"

export const content: NewsContent = {
    eyebrow: "Novedades",
    title: "Qué hay de nuevo en Classperiment",
    subtitle: "Cada pocas semanas cambia algo: experimentos nuevos, opciones de configuración nuevas, un panel mejor. Aquí lo voy anotando, empezando por lo más reciente, para quienes dirigen sesiones y no para desarrolladores.",
    update: {
        eyebrow: "Actualización del semestre",
        title: "Dos correos al año, nada más",
        body: "Si prefiere no tener que volver a mirar esta página: antes de que empiece cada semestre, en febrero o marzo y en agosto o septiembre, envío un correo breve con todo lo que se ha añadido desde el anterior. Sin publicidad ni recordatorios, y basta con responder para dejar de recibirlo.",
        mailLabel: "Pedir la actualización del semestre",
        feedLabel: "Canal de novedades (Atom)",
        howNote: `El botón abre su programa de correo con el asunto ya puesto; no hace falta escribir nada, basta con un correo vacío a ${NEWS_CONTACT_EMAIL}.`,
        privacyNote: "Su dirección llega a mi buzón y a ningún otro sitio. Classperiment no guarda nada, y esto no tiene ninguna relación con sus sesiones ni con sus resultados."
    },
    entriesTitle: "Qué se añadió y cuándo",
    fromWishlist: "Implementado a petición de docentes:",
    tryLabel: "Probar"
}
