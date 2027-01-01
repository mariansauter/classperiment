import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Mueller-Lyer Illusion": "Złudzenie Müllera-Lyera",
        "You will see two horizontal lines with different arrowhead patterns.": "Na ekranie pojawiają się dwie poziome linie z różnymi skrzydełkami na końcach.",
        "Your task is to decide which ": "Zdecyduj, która ",
        "central line looks longer": "pozioma linia wydaje się dłuższa",
        ", even when they are physically similar.": ", nawet jeśli w rzeczywistości mają podobną długość."
    }),
    runner: section({
        "Left": "Lewa",
        "Right": "Prawa"
    }),
    summary: section({
        "Illusion Strength": "Siła złudzenia",
        "Chose the wings-out line as longer when both were equal": "Wybór linii ze skrzydełkami na zewnątrz jako dłuższej, gdy obie były równe",
        "Illusion vs. Reality": "Złudzenie a rzeczywistość",
        "Chose wings-out even when the wings-in line was truly longer": "Wybór linii ze skrzydełkami na zewnątrz, choć dłuższa była linia ze skrzydełkami do środka"
    })
} satisfies TaskRuntimeCopyEntry
