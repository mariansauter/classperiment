import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Dot Reaction Task": "Pontreakció-feladat",
        "Keep your eyes on the cross in the center of the screen.": "Végig a képernyő közepén lévő keresztre nézz.",
        "After a short wait of varying length a dot flashes up on the left or on the right, or two dots flash up at once, one on each side.": "Rövid, változó hosszúságú várakozás után a bal vagy a jobb oldalon felvillan egy pont, vagy egyszerre két pont villan fel, mindkét oldalon egy.",
        "Tap a side button as quickly as you can as soon as you see a dot, no matter where it is or how many there are.": "Amint pontot látsz, koppints minél gyorsabban egy oldalsó gombra. Az nem számít, hol van a pont, és hány pontot látsz.",
        "Press the key as quickly as you can as soon as you see a dot, no matter where it is or how many there are.": "Amint pontot látsz, nyomd meg minél gyorsabban a billentyűt. Az nem számít, hol van a pont, és hány pontot látsz.",
        "Use your dominant hand: always the same thumb on the same side button.": "A domináns kezedet használd: mindig ugyanazzal a hüvelykujjal koppints ugyanarra az oldalsó gombra.",
        "Use your dominant hand, always with the same finger.": "A domináns kezedet használd, és mindig ugyanazt az ujjadat.",
        "Sometimes no dot appears. Then do not respond.": "Néha nem jelenik meg pont. Ilyenkor ne reagálj.",
        "Response Key": "Válaszbillentyű",
        "[J] or space bar": "[J] vagy szóköz",
        "Tap one side button": "Koppints egy oldalsó gombra"
    }),
    runner: section({
        "Please press only when one or two dots appear.": "Csak akkor reagálj, ha megjelenik egy vagy két pont.",
        "Respond as soon as a dot appears": "Reagálj, amint megjelenik egy pont"
    }),
    summary: section({
        "Redundancy Gain": "Redundancianyereség",
        "One dot minus two dots": "Egy pont mínusz két pont",
        "One Dot": "Egy pont",
        "Two Dots": "Két pont",
        "Both sides at once": "Mindkét oldalon egyszerre",
        "Left:": "Bal:",
        "Right:": "Jobb:",
        "mean": "átlag",
        "Too many responses without a dot or too many missed dots for a reliable result": "Túl sok reakció pont nélkül vagy túl sok elmaradt válasz a megbízható eredményhez"
    }, {
        "Missed: ": "Elmaradt válasz: ",
        "False alarms: ": "Téves riasztás: ",
        "Too early: ": "Túl korai: "
    })
} satisfies TaskRuntimeCopyEntry
