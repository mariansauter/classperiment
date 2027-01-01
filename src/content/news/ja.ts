import { NEWS_CONTACT_EMAIL } from "../../lib/news"

import type { NewsContent } from "./types"

export const content: NewsContent = {
    eyebrow: "更新情報",
    title: "Classperiment の更新情報",
    subtitle: "新しい実験、新しい設定、ダッシュボードの改良など、数週間ごとに何かが変わります。このページでは、開発者ではなくセッションを行う教員に向けて、変更点を新しい順に紹介しています。",
    update: {
        eyebrow: "学期ごとのお知らせ",
        title: "年に 2 通だけ",
        body: "このページを何度も見に来る代わりに、メールで受け取ることもできます。学期が始まる前の 2月か3月と、8月か9月に、前回から追加されたものをまとめた短いメールを送ります。宣伝や催促のメールは送りません。やめたいときは、返信するだけで止まります。",
        mailLabel: "学期ごとのお知らせを申し込む",
        feedLabel: "更新情報のフィード（Atom）",
        howNote: `ボタンを押すと、件名の入ったメールの作成画面が開きます。本文を書く必要はありません。${NEWS_CONTACT_EMAIL} に空のメールを送るだけで申し込めます。`,
        privacyNote: "メールアドレスは私のメールボックスに届くだけで、ほかの場所には保存されません。Classperiment には何も保存されず、セッションや結果とも関係ありません。"
    },
    entriesTitle: "これまでの更新",
    fromWishlist: "要望から実現したもの：",
    tryLabel: "試してみる"
}
