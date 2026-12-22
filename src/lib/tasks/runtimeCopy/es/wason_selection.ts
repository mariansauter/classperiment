import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    // the problems, the cards, the closing question, the result and the
    // panel come from the material in the device's language
    // (wasonSelectionMaterials.ts); these are the instructions and the
    // preview, verbatim from the specification (lower-case du)
    instructions: section({
        "Four cards, one rule": "Cuatro tarjetas, una regla",
        "You will see four cards and a rule, twice. Each time, think about which cards you would have to turn over to check the rule, and select exactly those. There is no time limit. Please work on your own, without searching the internet, and talk to others about it only after the shared explanation. Please stay on this page until you have finished. A short question follows at the end.": "Verás dos veces cuatro tarjetas y una regla. Cada vez, piensa a qué tarjetas tendrías que dar la vuelta para comprobar la regla y elige exactamente esas. No hay límite de tiempo. Trabaja por tu cuenta, sin buscar en internet, y no lo comentes con nadie hasta que se explique la solución en clase. Quédate en esta página hasta terminar. Al final hay una pregunta corta.",
        "How to answer": "Cómo responder",
        "Tap or click the cards you want to select, then save your selection. You can deselect a card before saving.": "Toca o haz clic en las tarjetas que quieras elegir y luego guarda la selección. Antes de guardar, puedes desmarcar una tarjeta.",
        "Problems: 2 and one short question": "Problemas: 2 y una pregunta corta"
    }),
    // the preview on the instructions page
    runner: section({
        "Two rules, four cards each": "Dos reglas, cuatro tarjetas cada una",
        // the interface texts the material module holds (wasonSelectionMaterials.ts): German from here since v0.23; the problems' texts, the faces and the last question stay material
        "Problem 1 of 2": "Problema 1 de 2",
        "Problem 2 of 2": "Problema 2 de 2",
        "Tap or click a card to select it. Tap or click it again to deselect it.": "Toca o haz clic en una tarjeta para elegirla. Si la vuelves a tocar, se desmarca.",
        "No card selected yet.": "Todavía no has elegido ninguna tarjeta.",
        "selected": "elegida",
        "Save selection": "Guardar la selección",
        "Skip this question": "Omitir esta pregunta",
        "One last question": "Una última pregunta",
        "Save answer": "Guardar la respuesta",
        "Your answers have been saved.": "Tus respuestas se han guardado."
    }, {
        "Selected: ": "Elegidas: ",
        "Card: ": "Tarjeta: ",
        "Card ": "Tarjeta "
    }),
    // the interface texts the material module holds (wasonSelectionMaterials.ts): German from here since v0.23; the problems' texts, the faces and the last question stay material
    summary: section({
        "Letter rule": "Regla de letras",
        "Drinks rule": "Regla de bebidas",
        "Problem 1: letter rule": "Problema 1: regla de letras",
        "Problem 2: drinks rule": "Problema 2: regla de bebidas",
        "Must be turned over": "Hay que darle la vuelta",
        "if there is an odd number on the back, the rule is broken.": "si detrás hay un número impar, la regla se incumple.",
        "Not needed": "No hace falta",
        "the rule says nothing about cards with a consonant.": "la regla no dice nada sobre las tarjetas con consonante.",
        "even a consonant behind the 4 does not break the rule.": "aunque detrás del 4 haya una consonante, la regla no se incumple.",
        "if there is a vowel on the back, the rule is broken.": "si detrás hay una vocal, la regla se incumple.",
        "if the person is under 18, the rule is broken.": "si la persona tiene menos de 18 años, la regla se incumple.",
        "someone who is not drinking beer cannot break this rule.": "quien no bebe cerveza no puede incumplir esta regla.",
        "at 25 the person never breaks the rule, whatever they drink.": "con 25 años, la persona nunca incumple la regla, beba lo que beba.",
        "if the person is drinking beer, the rule is broken.": "si la persona bebe cerveza, la regla se incumple.",
        "Wason selection task": "Tarea de selección de Wason",
        "You chose it.": "La has elegido.",
        "You did not choose it.": "No la has elegido.",
        "Matches the solution: yes": "Coincide con la solución: sí",
        "Matches the solution: no": "Coincide con la solución: no",
        "You skipped this question.": "Has omitido esta pregunta.",
        "This answer does not count in the class results because the page was left, or the screen was locked, for a longer time during the problem.": "Esta respuesta no cuenta para los resultados de la clase porque, durante el problema, saliste de la página o se bloqueó la pantalla durante bastante tiempo.",
        "This answer does not count in the class results because the page was left, or the screen was locked, for a longer time during problem 1.": "Esta respuesta no cuenta para los resultados de la clase porque, durante el problema 1, saliste de la página o se bloqueó la pantalla durante bastante tiempo.",
        "Your answer on prior knowledge: ": "Tu respuesta sobre el conocimiento previo: ",
        "Yes": "Sí",
        "No": "No",
        "Not sure": "No lo sé",
        "skipped": "omitida",
        "Which cards can break the rule?": "¿Qué tarjetas pueden incumplir la regla?",
        "Show solution": "Mostrar la solución",
        "Hide solution": "Ocultar la solución",
        "Both rules have the same if-then form: if p, then q. Such a rule is broken only by a card with p on one side and not-q on the other. The drinks rule is also an obligation: the search is for rule breakers.": "Las dos reglas tienen la misma forma “si…, entonces…”: si p, entonces q. Una regla así solo la incumple una tarjeta que tenga p en una cara y no-q en la otra. Además, la regla de bebidas es una obligación: se buscan infractores."
    }, {
        "Card: ": "Tarjeta: ",
        "Card ": "Tarjeta ",
        "Your selection: ": "Tu selección: ",
        " · Needed: ": " · Necesarias: "
    })
} satisfies TaskRuntimeCopyEntry
