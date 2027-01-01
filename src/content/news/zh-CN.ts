import { NEWS_CONTACT_EMAIL } from "../../lib/news"

import type { NewsContent } from "./types"

export const content: NewsContent = {
    eyebrow: "最新动态",
    title: "Classperiment 有哪些更新",
    subtitle: "每隔几周，这里就会有一些变化：新的实验、新的设置、更好用的教师控制台。我把这些变化记录在本页，最新的在前，写给主持场次的教师，而不是开发人员。",
    update: {
        eyebrow: "学期更新",
        title: "每年两封邮件，仅此而已",
        body: "如果不想经常来查看本页：每学期开始前，即 2 月或 3 月以及 8 月或 9 月，我会发送一封简短的邮件，列出上一封邮件之后新增的全部内容。没有营销内容，也没有提醒邮件；不想再收到时，回复一声即可。",
        mailLabel: "索取学期更新",
        feedLabel: "最新动态 Feed（Atom）",
        howNote: `点击按钮会打开您的邮件程序，主题已经填好；无需写任何内容，向 ${NEWS_CONTACT_EMAIL} 发送一封空白邮件即可。`,
        privacyNote: "您的邮箱地址只留在我的收件箱里，不会出现在其他任何地方。Classperiment 不保存任何信息，这个地址也与场次和结果无关。"
    },
    entriesTitle: "更新记录",
    fromWishlist: "根据建议制作：",
    tryLabel: "体验一下"
}
