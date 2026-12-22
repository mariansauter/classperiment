import { section, type TaskRuntimeCopyEntry } from "../types"

// The card descriptions for screen readers (aria-labels of the key cards,
// the card to sort and the preview) are English sentences assembled in
// cardSortingLogic.ts; since v0.23 their German comes from the substring
// pairs of the runner below (cardSortingLogic.ts applies them for German, the
// DOM rewrite for a further language): one pair per description, because
// gender and plural depend on the whole phrase, and one per frame
export default {
    instructions: section({
        "Card Sorting": "Clasificación de tarjetas",
        "Four key cards lie in a row. Below them, one new card appears at a time.": "Hay cuatro tarjetas clave en fila. Debajo aparece cada vez una tarjeta nueva.",
        "Put each new card on the key card where you think it belongs.": "Coloca cada tarjeta nueva sobre la tarjeta clave con la que creas que va.",
        "We cannot tell you how to match the cards. After each card you only see whether you were right or wrong. Use that to get as many cards right as possible.": "No podemos decirte cómo emparejar las tarjetas. Después de cada tarjeta solo verás si has acertado o no. Guíate por eso para colocar bien todas las tarjetas que puedas.",
        "Tap the key card.": "Toca la tarjeta clave.",
        "Click the key card or press 1–4.": "Haz clic en la tarjeta clave o presiona una tecla del 1 al 4.",
        "Take your time: only correct sorting counts, not speed.": "Tómate tu tiempo: solo cuenta clasificar bien, no la rapidez.",
        "If you do not answer for ": "Si no respondes en ",
        " seconds, the next card appears.": " segundos, aparece la siguiente tarjeta.",
        "In the practice round every card is identical to one key card. Put it on its twin.": "En la ronda de práctica, cada tarjeta es igual a una de las tarjetas clave. Colócala sobre su gemela.",
        "At most ": "Como máximo, ",
        " cards. The task ends on its own.": " tarjetas. La tarea termina sola."
    }),
    runner: section(
        {
            "Key cards": "Tarjetas clave",
            // the instructions say "richtig oder falsch"; the shared entry
            // (practice feedback of other tasks) says "Korrekt"
            "Correct": "Correcto",
            "Wrong": "Incorrecto",
            "No response": "Sin respuesta"
        },
        {
            // the frames: "Key card 2: two green stars", "Card to sort: one
            // red triangle", "Example: key cards one red triangle, two green
            // stars, three yellow crosses, four blue circles; card to sort:
            // two red circles" (the list joined with ", ")
            "Key card ": "Tarjeta clave ",
            "Card to sort: ": "Tarjeta para clasificar: ",
            "Example: key cards ": "Ejemplo: tarjetas clave ",
            "; card to sort: ": "; tarjeta para clasificar: ",
            // every card: number, colour and shape
            "one red triangle": "un triángulo rojo",
            "two red triangles": "dos triángulos rojos",
            "three red triangles": "tres triángulos rojos",
            "four red triangles": "cuatro triángulos rojos",
            "one green triangle": "un triángulo verde",
            "two green triangles": "dos triángulos verdes",
            "three green triangles": "tres triángulos verdes",
            "four green triangles": "cuatro triángulos verdes",
            "one yellow triangle": "un triángulo amarillo",
            "two yellow triangles": "dos triángulos amarillos",
            "three yellow triangles": "tres triángulos amarillos",
            "four yellow triangles": "cuatro triángulos amarillos",
            "one blue triangle": "un triángulo azul",
            "two blue triangles": "dos triángulos azules",
            "three blue triangles": "tres triángulos azules",
            "four blue triangles": "cuatro triángulos azules",
            "one red star": "una estrella roja",
            "two red stars": "dos estrellas rojas",
            "three red stars": "tres estrellas rojas",
            "four red stars": "cuatro estrellas rojas",
            "one green star": "una estrella verde",
            "two green stars": "dos estrellas verdes",
            "three green stars": "tres estrellas verdes",
            "four green stars": "cuatro estrellas verdes",
            "one yellow star": "una estrella amarilla",
            "two yellow stars": "dos estrellas amarillas",
            "three yellow stars": "tres estrellas amarillas",
            "four yellow stars": "cuatro estrellas amarillas",
            "one blue star": "una estrella azul",
            "two blue stars": "dos estrellas azules",
            "three blue stars": "tres estrellas azules",
            "four blue stars": "cuatro estrellas azules",
            "one red cross": "una cruz roja",
            "two red crosses": "dos cruces rojas",
            "three red crosses": "tres cruces rojas",
            "four red crosses": "cuatro cruces rojas",
            "one green cross": "una cruz verde",
            "two green crosses": "dos cruces verdes",
            "three green crosses": "tres cruces verdes",
            "four green crosses": "cuatro cruces verdes",
            "one yellow cross": "una cruz amarilla",
            "two yellow crosses": "dos cruces amarillas",
            "three yellow crosses": "tres cruces amarillas",
            "four yellow crosses": "cuatro cruces amarillas",
            "one blue cross": "una cruz azul",
            "two blue crosses": "dos cruces azules",
            "three blue crosses": "tres cruces azules",
            "four blue crosses": "cuatro cruces azules",
            "one red circle": "un círculo rojo",
            "two red circles": "dos círculos rojos",
            "three red circles": "tres círculos rojos",
            "four red circles": "cuatro círculos rojos",
            "one green circle": "un círculo verde",
            "two green circles": "dos círculos verdes",
            "three green circles": "tres círculos verdes",
            "four green circles": "cuatro círculos verdes",
            "one yellow circle": "un círculo amarillo",
            "two yellow circles": "dos círculos amarillos",
            "three yellow circles": "tres círculos amarillos",
            "four yellow circles": "cuatro círculos amarillos",
            "one blue circle": "un círculo azul",
            "two blue circles": "dos círculos azules",
            "three blue circles": "tres círculos azules",
            "four blue circles": "cuatro círculos azules"
        }
    ),
    summary: section({
        "Total Errors": "Errores en total",
        // the label before the count ("No response: 3"; the colon is part of the text)
        "No response: ": "Sin respuesta: ",
        "Perseverative Errors": "Errores perseverativos",
        "kept to a wrong rule": "se mantuvo una regla incorrecta",
        "Categories Completed": "Categorías completadas",
        "Cards to 1st Category": "Tarjetas hasta la 1.ª categoría",
        "Lost the Rule": "Regla perdida",
        "error after a correct run": "error tras una racha correcta",
        "Cards Shown": "Tarjetas mostradas",
        "Errors per Category": "Errores por categoría",
        "Color": "Color",
        "Shape": "Forma",
        "Number": "Número",
        "Completed categories only.": "Solo categorías completadas.",
        // results of version 1.0
        "Perseverative": "Perseverativos"
    })
} satisfies TaskRuntimeCopyEntry
