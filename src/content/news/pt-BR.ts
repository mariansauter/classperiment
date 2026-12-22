import { NEWS_CONTACT_EMAIL } from "../../lib/news"

import type { NewsContent } from "./types"

export const content: NewsContent = {
    eyebrow: "Novidades",
    title: "O que há de novo no Classperiment",
    subtitle: "A cada poucas semanas algo muda por aqui: novos experimentos, novas configurações, um painel melhor. É aqui que eu anoto tudo, do mais recente para o mais antigo, para quem conduz sessões e não para desenvolvedores.",
    update: {
        eyebrow: "Novidades do semestre",
        title: "Dois e-mails por ano, nada mais",
        body: "Se você não quer ficar voltando a esta página: antes do início de cada semestre, em fevereiro ou março e em agosto ou setembro, eu mando um e-mail curto com tudo o que entrou desde o último. Sem marketing, sem lembretes, e basta responder ao e-mail para não receber mais.",
        mailLabel: "Pedir as novidades do semestre",
        feedLabel: "Feed de novidades (Atom)",
        howNote: `O botão abre seu programa de e-mail com o assunto já preenchido; não precisa escrever nada, um e-mail vazio para ${NEWS_CONTACT_EMAIL} basta.`,
        privacyNote: "Seu endereço fica na minha caixa de e-mail e em nenhum outro lugar. O Classperiment não guarda nada, e o endereço não tem relação nenhuma com suas sessões ou seus resultados."
    },
    entriesTitle: "O que chegou e quando",
    fromWishlist: "Pedidos atendidos:",
    tryLabel: "Experimentar"
}
