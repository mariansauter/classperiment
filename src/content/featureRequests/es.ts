import type { FeatureRequestOverlay } from "./types"

export const overlay: FeatureRequestOverlay = {
    areas: {
        memory: {
            label: "Memoria"
        },
        language: {
            label: "Lenguaje"
        },
        learning: {
            label: "Aprendizaje y condicionamiento"
        },
        decision: {
            label: "Juicio y toma de decisiones",
            note: "Muchos de estos efectos comparan dos grupos que ven versiones distintas de un problema; necesitan el diseño entre sujetos que figura en “Funciones de la plataforma”."
        },
        emotion: {
            label: "Emoción y motivación",
            note: "Sobre todo, paradigmas cognitivos con estímulos emocionales; las imágenes requieren un conjunto de estímulos con licencia o de elaboración propia, y hay varios conjuntos de imágenes emocionales publicados con licencias Creative Commons."
        },
        social: {
            label: "Cognición social"
        },
        attention: {
            label: "Atención y control cognitivo"
        },
        perception: {
            label: "Percepción, cognición espacial y neuropsicología"
        },
        platform: {
            label: "Funciones de la plataforma"
        }
    },
    entries: {
        serial_position: {
            title: "Curva de posición serial (recuerdo libre)",
            description: "Se muestra una lista de palabras y después se recuerda en cualquier orden; el recuerdo según la posición en la lista muestra los efectos de primacía y de recencia."
        },
        sperling_partial_report: {
            title: "Informe parcial de Sperling (memoria icónica)",
            description: "Se presenta un instante una matriz de letras y después una señal indica una fila; el informe parcial muestra que había más información disponible de la que sugiere el informe total.",
            buildNote: "Se ha implementado como comparación de dos demoras de la señal: un campo de 3 × 4 letras durante unos 50 ms, una flecha visual que señala la fila enseguida o al cabo de 1 segundo, y la clase compara las letras indicadas en la posición correcta. El informe total y las señales auditivas siguen pendientes."
        },
        drm_false_memory: {
            title: "Listas de palabras de Roediger–McDermott (falsos recuerdos)",
            description: "Se aprenden listas de palabras asociadas; en la prueba de reconocimiento, muchas personas están seguras de haber visto la palabra crítica, que nunca se mostró.",
            buildNote: "Se ha implementado con cuatro listas temáticas propias en alemán: cada persona estudia dos, y la clase compara las palabras críticas nunca mostradas cuya lista se estudió con aquellas cuya lista no se estudió."
        },
        schema_scene_memory: {
            title: "Memoria de escenas guiada por esquemas",
            description: "Tras mirar brevemente una escena (una oficina, una cocina), se recuerdan objetos que encajan con el esquema aunque no estuvieran.",
            buildNote: "Se ha implementado con dos imágenes propias de una oficina: cada persona ve una durante 30 s, y la clase compara los falsos reconocimientos de objetos ausentes típicos de una oficina y de objetos ausentes poco habituales."
        },
        emotional_memory: {
            title: "Memoria emocional (reconocimiento de listas de palabras)",
            description: "Se recuerdan palabras emocionales y neutras de una misma lista aprendida.",
            buildNote: "Se ha implementado como recuerdo libre inmediato en lugar de reconocimiento: 36 palabras (12 moderadamente relacionadas con amenazas, 12 nombres de herramientas relacionados entre sí y 12 palabras neutras sin relación), una tarea de dígitos de 30 s y 90 s para escribir las palabras; la clase compara la proporción recordada por grupo, con los dos grupos neutros como control de la relación semántica. No se garantiza una ventaja de las palabras emocionales; el reconocimiento y una demora más larga siguen pendientes."
        },
        color_continuous_report: {
            title: "Reproducción continua del color (precisión de la memoria de trabajo)",
            description: "Se retienen colores y se vuelven a elegir en una rueda de colores, como complemento de la detección de cambios.",
            buildNote: "Se ha implementado con dos o seis colores: la clase compara la desviación media en la rueda de colores con las dos cargas de memoria, con un perfil de errores en tramos de 30 grados; no se estima una tasa de adivinación ni la capacidad."
        },
        metamemory_font_size: {
            title: "Ilusión de metamemoria (efecto del tamaño de letra)",
            description: "Las palabras en letra grande suelen recibir juicios de aprendizaje más altos; no está tan claro que también se recuerden mejor.",
            buildNote: "Se ha implementado con 24 palabras en alemán, una valoración después de cada palabra y un recuerdo libre; la clase compara las dos diferencias."
        },
        proactive_retroactive_interference: {
            title: "Interferencia proactiva y retroactiva",
            description: "Dos listas de pares de palabras comparten palabras clave (A–B, después A–C).",
            buildNote: "Se ha implementado como versión corta con listas mixtas: dos listas de 15 pares que se muestran una vez (4 s cada par) y después 20 respuestas escritas a las palabras clave, primero sobre la primera lista y luego sobre la segunda; diez palabras clave aparecen en las dos listas con segundas palabras distintas, y diez solo en una lista, como comparación. La clase compara la proporción recordada: la interferencia retroactiva (primera lista) es el efecto principal esperado, pero a menudo hacen falta unas 30 personas para que se vea con claridad; la interferencia proactiva (segunda lista) suele ser pequeña con recuerdo inmediato. No se garantiza ninguno de los dos efectos."
        },
        retrieval_induced_forgetting: {
            title: "Olvido inducido por la recuperación",
            description: "Se aprenden pares categoría–palabra, se recupera tres veces la mitad de las palabras de la mitad de las categorías, y una prueba final con claves compara las palabras no practicadas de las categorías practicadas con palabras equivalentes de categorías no practicadas (según Anderson, Bjork y Bjork, 1994).",
            buildNote: "Es una versión corta para clase, con 24 pares, una pausa de 30 segundos y claves formadas por la categoría y la primera letra; a menudo, con una sola clase no se puede distinguir el efecto de cero."
        },
        semantic_priming_lexical_decision: {
            title: "Priming semántico en una tarea de decisión léxica",
            description: "¿Palabra o no palabra? Un prime relacionado (médico → enfermera) acelera la decisión (Neely, 1977). Los estímulos podrían proceder del proyecto SPAML."
        },
        color_word_contingency: {
            title: "Aprendizaje de contingencias color-palabra",
            description: "Cada estudiante clasifica el color de la tinta de palabras neutras; cada palabra aparece casi siempre en un mismo color, y las respuestas a las combinaciones frecuentes se vuelven más rápidas (Schmidt et al., 2007).",
            buildNote: "Al final, una pregunta breve comprueba si alguien se ha dado cuenta de la relación."
        },
        valence_contingency: {
            title: "Aprendizaje de contingencias de valencia",
            description: "Unas cadenas de letras sin significado anuncian casi siempre palabras agradables o casi siempre desagradables; las respuestas a las combinaciones frecuentes pueden volverse más rápidas (Schmidt y De Houwer, 2012).",
            buildNote: "Se ha implementado como tarea de tiempo de reacción con cuatro cadenas de letras propias y seis palabras propias (en alemán o en inglés, según el idioma del dispositivo): 144 ensayos en tres bloques; el valor principal es el tiempo adicional en las combinaciones poco frecuentes de los bloques 2 y 3, los errores van en un eje aparte y cuatro preguntas se codifican según la valencia que anunciaba realmente cada cadena (la corrección de 2019). No se mide un cambio en la valoración de las cadenas de letras (no se replicó en Gast, Richter y Ruszpel, 2020); el condicionamiento evaluativo es una tarea aparte."
        },
        evaluative_conditioning: {
            title: "Condicionamiento evaluativo",
            description: "Los estímulos neutros que se emparejan con otros agradables o desagradables cambian su propia valoración.",
            buildNote: "Se ha implementado con seis nombres inventados y doce palabras propias en alemán: los nombres se valoran antes y después de 48 emparejamientos visibles de nombre y palabra (dos nombres con palabras agradables, dos con desagradables y dos con neutras, equilibrados en la clase); después se valoran las palabras y hay seis preguntas sobre los emparejamientos. La clase ve el cambio de los nombres emparejados con lo agradable menos los emparejados con lo desagradable, tres relaciones antes/después y una comprobación de las palabras."
        },
        classical_conditioning: {
            title: "Condicionamiento clásico",
            description: "Una demostración de adquisición y extinción con un estímulo condicionado y uno incondicionado, en la medida en que lo permite un teléfono.",
            buildNote: "Se ha implementado solo como aprendizaje explícito de expectativas: dos formas propias anuncian una estrella dibujada con distinta frecuencia (en 12 de 16 frente a 4 de 16 ensayos) y después la estrella ya no aparece tras ninguna de las dos; en cada ensayo, cada estudiante estima la probabilidad de la estrella, y la clase ve las dos curvas de expectativa a lo largo de seis tramos y la diferencia CS+ − CS− al final de la adquisición. No se miden respuestas corporales: el condicionamiento fisiológico, la valoración del suceso, las pruebas de inhibición y un grupo con un suceso realmente no contingente siguen pendientes (el condicionamiento fisiológico no está previsto, porque necesita una medida corporal)."
        },
        operant_conditioning: {
            title: "Condicionamiento operante",
            description: "Una demostración de cómo los programas de refuerzo moldean la tasa de respuesta.",
            buildNote: "Se ha implementado como dos programas fijos con símbolos propios y puntos de juego: razón fija (un punto cada 8 pulsaciones) e intervalo fijo (un punto por la primera pulsación tras al menos 6 s), cada uno dos veces en cuatro rondas de 75 s; la clase ve las tasas de pulsación por regla, la primera y la segunda experiencia y las pulsaciones por tramo de 15 s, y cada estudiante ve sus propias curvas acumuladas. Los puntos son consecuencias programadas, no reforzadores demostrados, y no se garantizan las formas clásicas de las curvas; los programas variables (RV/IV) siguen pendientes como variante aparte."
        },
        habituation_generalisation: {
            title: "Habituación, sensibilización, discriminación y generalización",
            description: "Los fenómenos básicos de aprendizaje que se ven en la segunda asignatura introductoria.",
            buildNote: "Implementado: discriminación y generalización, con un círculo pequeño y uno grande, uno seguido siempre de una estrella y el otro nunca, y después estimaciones de expectativa para cinco tamaños nuevos intermedios; la clase ve el gradiente de generalización. La habituación y la sensibilización llegaron en la v0.19.5 como tarea propia, con una medida conductual de la respuesta y condiciones de comparación (véase la petición aparte)."
        },
        serial_reaction_time: {
            title: "Tarea de tiempo de reacción serial (aprendizaje implícito de secuencias)",
            description: "Las respuestas a una secuencia de posiciones que se repite se vuelven más rápidas que a una secuencia aleatoria: memoria de habilidades sin conciencia de la secuencia.",
            buildNote: "Está en el catálogo desde la primera versión como “Tarea de tiempo de reacción serial”, una de las tareas básicas."
        },
        weather_prediction: {
            title: "Aprendizaje probabilístico de categorías (tarea de predicción meteorológica)",
            description: "Unas tarjetas con pistas predicen lluvia o sol con cierta probabilidad; la elección de la categoría más frecuente puede aumentar con la retroalimentación.",
            buildNote: "Se ha implementado como predicción meteorológica con cuatro símbolos propios y una tabla propia de 14 combinaciones: 112 predicciones con retroalimentación en cuatro bloques; la clase ve la elección de la categoría más frecuente por bloque, con una línea por persona, y por separado los aciertos sobre el tiempo que hizo. Pueden intervenir reglas conscientes; la tarea no aísla la memoria implícita."
        },
        iowa_gambling: {
            title: "Iowa Gambling Task",
            description: "Elecciones entre mazos de cartas con distintas estructuras de ganancias y pérdidas; un cambio hacia los mazos favorables puede indicar aprendizaje a partir de la retroalimentación.",
            buildNote: "Se ha implementado como “Cuatro mazos”, una adaptación docente propia basada en puntos: 100 elecciones libres entre cuatro mazos neutros con programas propios en ciclos de diez cartas (dos tipos desfavorables y dos favorables, con pérdidas frecuentes y poco frecuentes); la clase ve la proporción de elecciones favorables por bloque de 20, con una línea por persona, y las elecciones por tipo de mazo. Sin material de la IGT2, sin baremos y sin corrección clínica; un aumento es plausible, pero no está garantizado."
        },
        risky_lotteries: {
            title: "Loterías arriesgadas: aversión al riesgo y efecto reflejo",
            description: "Elecciones entre una cantidad segura y una lotería con el mismo valor esperado (en 50, 75 o 90 de cada 100 casos), con ganancias imaginadas y con las mismas cantidades como pérdidas (según Kahneman y Tversky, 1979).",
            buildNote: "Mucha gente elige más a menudo la cantidad segura cuando se trata de ganancias y la lotería cuando se trata de pérdidas; en una sola clase esto se ve como una diferencia, no siempre como una mayoría. No se incluyen la aversión a las pérdidas, las probabilidades pequeñas ni el dinero real."
        },
        multi_attribute_mouselab: {
            title: "Decisiones multiatributo con búsqueda de información (MouseLab)",
            description: "Opciones con varios atributos ocultos tras casillas que se abren de una en una.",
            buildNote: "Se ha implementado como cuatro elecciones entre habitaciones de una vivienda compartida, cada una con cuatro datos tapados (alquiler, tiempo de trayecto, tamaño, luz) que se abren con un toque o un clic: dos veces entre dos habitaciones y dos veces entre cinco. La clase ve qué parte de la información se abrió con dos y con cinco habitaciones y en qué dirección fue la búsqueda (el índice de búsqueda de Payne junto a su valor para un orden aleatorio)."
        },
        availability: {
            title: "Heurística de disponibilidad",
            description: "Los juicios de frecuencia dependen de la facilidad con que vienen a la mente los ejemplos.",
            buildNote: "Se ha implementado como facilidad de recuperación (según Schwarz et al., 1991, en versión corta): cada estudiante recuerda tres u ocho situaciones cotidianas propias, según una asignación al azar, y después hace una autoevaluación y valora lo fácil que fue recordarlas; no es una estimación de la frecuencia con que ocurren los sucesos."
        },
        representativeness: {
            title: "Heurística de representatividad",
            description: "Los juicios de probabilidad se guían por el parecido con un estereotipo en lugar de por las tasas base (por ejemplo, el problema de Linda).",
            buildNote: "Se ha implementado con dos casos de conjunción y dos de tasas base, con asignación aleatoria a las proporciones de 30 o 70 de cada 100."
        },
        anchoring: {
            title: "Efecto de anclaje",
            description: "Un número arbitrario desplaza hacia él las estimaciones numéricas posteriores.",
            buildNote: "Se ha implementado con cuatro preguntas de estimación y asignación aleatoria a anclas bajas o altas."
        },
        illusory_truth: {
            title: "Efecto de verdad ilusoria",
            description: "Las afirmaciones que ya se han leído se consideran verdaderas con más frecuencia que las nuevas.",
            buildNote: "Se ha implementado con 24 afirmaciones sobre astronomía en alemán: primero se valora el interés de 12 y después la veracidad de las 24; la clase compara las afirmaciones falsas repetidas y las nuevas, las verdaderas por separado, y comprueba los datos después de mostrar los resultados."
        },
        mere_exposure: {
            title: "Efecto de mera exposición",
            description: "Los estímulos que se han mostrado varias veces gustan más que los nuevos.",
            buildNote: "Se ha implementado con doce formas abstractas propias: cada persona ve cuatro de ellas ocho veces, cuatro dos veces y cuatro ninguna, y después valora las doce; tres rotaciones del material equilibran qué formas reciben cada frecuencia, y la clase compara el agrado tras ocho presentaciones previas y tras ninguna."
        },
        assumed_similarity: {
            title: "Similitud supuesta",
            description: "Las personas suponen que los demás comparten sus actitudes y preferencias más de lo que realmente ocurre.",
            buildNote: "Se ha implementado como efecto de falso consenso con cuatro preguntas cotidianas sobre preferencias: después de cada elección propia entre la opción A y la opción B, cada estudiante estima la proporción de A en su curso; la clase compara, por pregunta, las estimaciones de quienes eligieron A y de quienes eligieron B, con la proporción observada como línea."
        },
        framing_loss_aversion: {
            title: "Efecto de encuadre y aversión a las pérdidas (problema de la enfermedad asiática)",
            description: "Las mismas opciones, descritas como ganancias o como pérdidas, llevan a elecciones distintas.",
            buildNote: "Se ha implementado como encuadre en una elección arriesgada, con asignación aleatoria a la formulación en ganancias o en pérdidas; la aversión a las pérdidas como tal queda para un módulo posterior."
        },
        endowment: {
            title: "Efecto dotación",
            description: "Quien posee un objeto pide por él más de lo que otras personas están dispuestas a pagar.",
            buildNote: "Se ha implementado como valoraciones hipotéticas en el navegador: cada estudiante se imagina vendiendo o comprando el mismo cuaderno, y la clase compara las medianas de los precios, contando cada tipo de respuesta por rol. El modo con objetos reales (quedarse con cuadernos y bolígrafos regalados de verdad o cambiarlos) y una medida aparte del agrado por mera propiedad quedan para módulos posteriores."
        },
        temporal_discounting: {
            title: "Descuento temporal",
            description: "Elecciones entre una recompensa menor ahora y una mayor más adelante; la curva de descuento de la clase."
        },
        expected_value_paradoxes: {
            title: "Paradojas del valor esperado y elecciones intransitivas",
            description: "Problemas de elección en los que las preferencias violan el principio de expectativa × valor o son intransitivas (por ejemplo, la paradoja de Allais).",
            buildNote: "Se ha implementado como dos tareas separadas: “Dos decisiones”, la paradoja de Allais con una pregunta de comprensión y dos elecciones hipotéticas entre loterías (la clase ve las 3 × 3 combinaciones de respuestas, el patrón clásico A y D junto al cambio inverso B y C, y una resolución sobre los mismos 100 casos antes de los valores esperados en dinero), y “Elecciones repetidas entre pares”, la variante aparte de intransitividad según Tversky (1969)."
        },
        transitive_reasoning: {
            title: "Razonamiento transitivo",
            description: "Inferencias sobre relaciones ordenadas (A es más alto que B, B es más alto que C); el efecto de distancia simbólica en los tiempos de reacción.",
            buildNote: "Se ha implementado como inferencia transitiva con seis nombres inventados: solo se aprenden con retroalimentación los pares contiguos, hasta alcanzar un criterio de aprendizaje, y después se ponen a prueba sin retroalimentación los pares internos no entrenados; la clase ve la precisión en los pares internos por grupo de criterio, la distancia de rango y una comparación de tiempos."
        },
        wason_selection: {
            title: "Tarea de selección de Wason",
            description: "Cuatro tarjetas y una regla: ¿a qué tarjetas hay que dar la vuelta para comprobar la regla?",
            buildNote: "Se ha implementado como dos problemas en orden fijo: primero la regla clásica de vocales de la tarea de selección (Wason, 1966), aquí con las tarjetas habituales de los manuales, E, K, 4 y 7, y después una regla sobre bebidas con la misma forma condicional, según Griggs y Cox (1982) (“si una persona bebe cerveza, tiene que tener al menos 18 años”). Una pregunta final recoge si ya se conocía la tarea. La clase ve la proporción de quienes eligieron exactamente las dos tarjetas necesarias, qué tarjetas se eligieron y la diferencia entre las dos reglas, también según esa respuesta. Una respuesta no cuenta para la clase si la página estuvo oculta 5 s o más durante el problema. Es fiable mientras los estudiantes no hayan visto la tarea en ninguna asignatura."
        },
        emotional_stroop: {
            title: "Tarea de Stroop emocional",
            description: "Nombrar el color de la tinta de palabras negativas y neutras.",
            buildNote: "Se ha implementado solo con palabras, como tarea de Stroop emocional con cuatro casillas de color: 96 respuestas de color en cuatro bloques; cada bloque es un conjunto de seis palabras propias sin datos normativos (dos conjuntos de palabras negativas o relacionadas con amenazas y dos de objetos neutros), en un orden de bloques equilibrado; los dispositivos en alemán reciben las palabras en alemán, y los demás, un conjunto en inglés con la misma estructura. La clase ve los tiempos de respuesta de los dos grupos de palabras, con una línea por persona, y su diferencia, que puede ser pequeña o no aparecer en una ronda corta de clase. Las versiones de cara y palabra y con imágenes siguen pendientes."
        },
        emotional_dot_probe: {
            title: "Tarea dot-probe emocional",
            description: "Aparece un estímulo de prueba donde antes había un estímulo emocional o uno neutro; la diferencia en el tiempo de reacción se interpreta como un sesgo atencional.",
            buildNote: "Se ha implementado como “Dos palabras y un punto”, una demostración metodológica con pares de palabras: una palabra negativa y una neutra de la misma longitud y después un punto en el lugar de una de ellas, 96 ensayos en dos bloques; la clase compara los tiempos de respuesta, las diferencias individuales y los valores de los dos bloques entre sí, porque se sabe que estas puntuaciones de diferencia son poco fiables. Sin diagnóstico y sin garantía de efecto; las versiones con imágenes y con caras siguen pendientes."
        },
        emotional_attentional_blink: {
            title: "Parpadeo atencional con estímulos emocionales",
            description: "Un parpadeo atencional en el que el segundo objetivo es emocional o neutro.",
            buildNote: "Se ha implementado en versión de palabras, “Dos palabras destacadas”: una secuencia rápida de 18 palabras con dos objetivos resaltados; el segundo es una palabra negativa emocional o una neutra, 3 u 8 posiciones después del primero, y después cada uno se elige entre cuatro opciones. La clase compara la segunda palabra cuando la primera se ha identificado bien, negativas menos neutras, en los dos lags. Listas de palabras propias en alemán y en inglés, sin datos normativos; está por ver si aparece una ventaja emocional y si cambia con el lag. Una versión con imágenes y un distractor emocional (ceguera inducida por la emoción) siguen pendientes."
        },
        emotional_visual_search: {
            title: "Búsqueda visual con caras emocionales",
            description: "Buscar una cara entre otras caras.",
            buildNote: "Se ha implementado como “¿Está esa cara?” con tres símbolos esquemáticos de caras dibujados para la tarea: un objetivo de aspecto amable o de aspecto enfadado entre caras neutras, 4 u 8 caras, con el objetivo presente o ausente; la clase compara los tiempos de búsqueda de los dos símbolos. Los símbolos se diferencian en la curvatura de la boca y la dirección de las cejas, así que la dirección de una diferencia es una observación sobre este dibujo, no una ventaja general de la amenaza o de la amabilidad. Una versión con fotografías de caras (con derechos aclarados, identidades y características de imagen igualadas) sigue pendiente."
        },
        approach_avoidance: {
            title: "Tarea de aproximación-evitación",
            description: "Acercar o alejar estímulos positivos y negativos.",
            buildNote: "Se ha implementado en versión de palabras con teclas o toques: las palabras positivas y negativas se acercan (se hacen más grandes) o se alejan (se hacen más pequeñas) según una regla que cambia entre dos secciones; la clase compara la rapidez con las dos reglas. Es una adaptación a la pantalla sin imágenes y sin joystick: el zoom sustituye al movimiento de tirar o empujar, y no se garantiza una diferencia entre las reglas. Una versión con imágenes o con joystick sigue pendiente."
        },
        affective_priming: {
            title: "Priming afectivo (evaluativo)",
            description: "Dos estímulos evaluativos seguidos, palabras o imágenes; el segundo se clasifica más rápido como positivo o negativo cuando el primero tenía la misma valencia.",
            buildNote: "Se ha implementado con palabras: un conjunto fijo de palabras en alemán y la asignación de teclas equilibrada en la clase."
        },
        iat: {
            title: "Test de Asociación Implícita (IAT)",
            description: "Clasificación con categorías combinadas (Greenwald et al., 1998); la diferencia de tiempo de reacción entre las dos combinaciones es el efecto IAT.",
            buildNote: "Se ha implementado con flores e insectos: el procedimiento estándar de siete bloques con un conjunto fijo de palabras en alemán, la puntuación D con corrección de errores, y el orden de inicio y los lados equilibrados en la clase."
        },
        affect_misattribution: {
            title: "Procedimiento de atribución errónea del afecto (AMP)",
            description: "Tras una imagen breve aparece un símbolo neutro que se valora como agradable o desagradable; la valencia de la imagen tiñe el juicio (Payne et al., 2005).",
            buildNote: "Se ha implementado con 24 fotos de OASIS, un cuadrado gris como prime neutro y 68 símbolos abstractos propios: 60 juicios, y las proporciones de juicios agradables de la clase tras primes positivos, grises y negativos."
        },
        oddball: {
            title: "Tarea oddball",
            description: "Un objetivo infrecuente entre estímulos estándar frecuentes; las respuestas al suceso infrecuente suelen ser más lentas y fallar más.",
            buildNote: "Se ha implementado como versión conductual de elección entre dos respuestas con dos formas, un cuadrado y un rombo, cada una con su propia tecla; en cada parte una forma es infrecuente, y en la segunda parte lo es la otra, de modo que se compara la misma forma cuando es infrecuente y cuando es frecuente. Sin EEG (sin P300); no se ha implementado el alargamiento aparente de los estímulos infrecuentes (efecto oddball temporal)."
        },
        response_priming: {
            title: "Priming de respuesta con flechas",
            description: "Una flecha pequeña aparece un instante antes de una flecha objetivo grande. Se responde más rápido a la flecha grande si la pequeña apuntaba en la misma dirección que si apuntaba en la contraria, a menudo incluso cuando un patrón de líneas hace que la flecha pequeña apenas se vea.",
            buildNote: "Se ha implementado con flechas dobles y patrones de líneas propios de Classperiment: flechas pequeñas visibles, flechas enmascaradas en las que la flecha grande aparece a la vez que el patrón y, de forma exploratoria, después de él, donde la diferencia puede invertirse (efecto de compatibilidad negativo); una breve parte de identificación muestra lo visibles que eran las flechas pequeñas."
        },
        prior_entry: {
            title: "Prior entry (juicios de orden temporal frente a juicios de simultaneidad)",
            description: "Dos formas aparecen casi a la vez, una de ellas en una casilla que se ha marcado brevemente justo antes; la forma marcada tiende a parecer que llega primero.",
            buildNote: "Se mide de dos maneras con las mismas pantallas: qué forma apareció primero (juicio de orden temporal) y si las dos aparecieron a la vez (juicio de simultaneidad); las dos medidas pueden dar estimaciones distintas del desplazamiento. Solo visual; la marca no predice el orden."
        },
        inattentional_blindness: {
            title: "Ceguera inatencional",
            description: "Mientras cuentan cuántas veces las formas en movimiento de un color tocan el borde de un recuadro, muchas personas no se dan cuenta de un objeto inesperado bien visible.",
            buildNote: "Se ha implementado con formas en movimiento propias, según la pantalla de Most et al. (2001): la mitad de la clase cuenta las formas de un color, la otra mitad las del otro color, y la clase compara cuántas personas de cada grupo vieron el objeto."
        },
        change_blindness: {
            title: "Ceguera al cambio (paradigma de parpadeo)",
            description: "Una escena se alterna con una versión modificada (un objeto desaparece y vuelve a aparecer), con o sin una breve pantalla gris entre ambas. Con la pantalla gris, encontrar el cambio suele llevar muchos segundos; sin ella, el cambio salta a la vista enseguida.",
            buildNote: "Se ha implementado con doce escenas dibujadas para la tarea; los cambios en objetos centrales y en detalles secundarios se comparan de forma descriptiva."
        },
        psychological_refractory_period: {
            title: "Periodo refractario psicológico (PRP)",
            description: "Dos tareas en rápida sucesión (una forma y después una flecha, cada una con una mano); cuanto más corto es el intervalo entre ellas, más lenta es la respuesta a la segunda: el cuello de botella central de la doble tarea.",
            buildNote: "Se ha implementado con dos tareas visuales; no hay versión con sonido."
        },
        posner_central_arrow: {
            title: "Señalización de Posner con una flecha central (atención endógena)",
            description: "La tarea de señalización de Posner con una flecha central en lugar del parpadeo periférico, para mostrar no solo los desplazamientos reflejos de la atención, sino también los voluntarios (endógenos).",
            buildNote: "Se ha implementado como un ajuste de la tarea de señalización de Posner (Tipo de señal: Central (flecha)): la cruz se convierte en una flecha que se mantiene hasta la respuesta, hay 64 ensayos, ninguno neutro, y las instrucciones indican la regla. El parpadeo periférico sigue siendo la opción por defecto; las sesiones con la flecha no entran en las clasificaciones ni se comparan con el parpadeo."
        },
        snarc: {
            title: "Efecto SNARC",
            description: "Juicios de paridad de dígitos con una tecla izquierda y una derecha: en comparación con el otro lado, los números pequeños se responden más rápido a la izquierda y los grandes, a la derecha, como si los números estuvieran en una línea numérica mental.",
            buildNote: "Se ha implementado con los dígitos del 1 al 9 (sin el 5): 160 juicios en dos mitades con los lados intercambiados (teclas F y J, o los dos pulgares en el teléfono), la pendiente SNARC por persona y como media de la clase. No se pregunta la lateralidad manual ni la dirección de lectura."
        },
        redundant_target: {
            title: "Efecto del objetivo redundante",
            description: "Reacciones simples a un punto o a dos puntos a la vez; a dos puntos se responde algo más rápido.",
            buildNote: "Está en el catálogo como “Tarea de reacción a puntos”."
        },
        gabor_psychophysics: {
            title: "Parches de Gabor (umbrales de contraste y de orientación)",
            description: "Una escalera psicofísica con parches de Gabor: el umbral de detección o de discriminación de la clase.",
            buildNote: "Se ha implementado con niveles de contraste fijos: seis contrastes nominales de imagen del 1 al 32 %, 60 patrones breves inclinados a la izquierda o a la derecha, y la curva de respuestas correctas de la clase con las líneas del 50 % y del 75 %. El umbral de orientación (ángulos pequeños con un contraste bien visible) y una escalera adaptativa siguen pendientes."
        },
        visual_masking: {
            title: "Enmascaramiento visual",
            description: "Un objetivo seguido de una máscara con demoras variables; el reconocimiento en función del intervalo.",
            buildNote: "Se ha implementado como enmascaramiento retroactivo de patrón: una T breve en cuatro orientaciones, una máscara de líneas generada por el propio programa en el mismo lugar 0, 50 o 150 ms después del final de la T, y un control sin máscara; la clase compara las identificaciones correctas. El enmascaramiento proactivo y el metacontraste siguen pendientes."
        },
        line_bisection: {
            title: "Bisección de líneas (pseudonegligencia)",
            description: "Marcar el centro de líneas horizontales en una pantalla táctil; las personas sanas se desvían un poco hacia la izquierda.",
            buildNote: "Se ha implementado como “Marcar el centro”: 24 líneas de tres longitudes en dos posiciones dentro de un área fija, marcadas con un solo clic o toque (con cualquier puntero, panel táctil, lápiz táctil o el dedo), con el botón “Listo” alternando entre izquierda y derecha; la clase ve la desviación con signo de cada persona en % de la longitud de la línea alrededor de la línea cero, la media de la clase, las tres longitudes y la imprecisión absoluta. Una versión con teclado (un control deslizante con su propio punto de partida) sigue pendiente."
        },
        cancellation_task: {
            title: "Tarea de cancelación",
            description: "Encontrar todos los objetivos entre distractores, tocándolos en lugar de tacharlos; el recorrido de búsqueda y las omisiones, como en las pruebas de negligencia.",
            buildNote: "Se ha implementado como “Tachar círculos”: dos tableros propios de 60 círculos parecidos a los anillos de Landolt (20 abiertos por arriba como objetivos); cada objetivo y cada marca se tocan o se marcan con un clic una sola vez, y las revisitas se cuentan aparte. La clase ve las proporciones de aciertos, las omisiones a la izquierda y a la derecha, el primer lado de búsqueda y un mapa de celdas, y cada estudiante ve su propio recorrido de selección numerado (no un recorrido de la mirada). Sin hoja clínica y sin baremos. El Sensitive Neglect Test (Reinhart, Leonhard y Kerkhoff, 2016), una variante más difícil que sigue siendo un reto incluso para estudiantes, no forma parte de esta versión."
        },
        rotation_error_by_angle: {
            title: "Rotación mental: tasa de errores por ángulo",
            description: "Las tareas de rotación indican la mediana del tiempo de reacción por ángulo y la pendiente; la tasa de errores también debería indicarse por ángulo.",
            buildNote: "Ahora las dos tareas de rotación muestran los errores por ángulo en la página de resultados, en un gráfico bajo la curva de TR en el panel y en el proyector, y por persona en el CSV."
        },
        between_subjects: {
            title: "Diseños entre sujetos",
            description: "Asignación aleatoria de los estudiantes de una sesión a dos o más versiones de una tarea, con la comparación de los grupos en el panel.",
            buildNote: "La primera tarea que lo usó fue la de encuadre; el servidor también equilibra las versiones del material y los órdenes de las demás tareas nuevas."
        },
        digit_span_two_per_length: {
            title: "Amplitud de dígitos: dos series por longitud",
            description: "Una opción para presentar cada longitud de serie dos veces, como en el procedimiento estándar de la prueba de amplitud de dígitos."
        },
        results_by_device: {
            title: "Resultados conjuntos o por dispositivo",
            description: "El panel muestra los resultados de la clase en conjunto o por separado para portátil/PC y teléfono, a partir de cinco participaciones analizables por grupo de dispositivos."
        },
        laptop_large_view: {
            title: "Más espacio para las tareas en portátiles",
            description: "Las instrucciones, el área de la tarea y los resultados aprovechan el ancho de la pantalla de un portátil.",
            buildNote: "Los tamaños de los estímulos, las distancias y los tiempos de una tarea no cambian: definen el experimento, así que no se escalan con la ventana."
        },
        habituation_sensitisation: {
            title: "Habituación y sensibilización",
            description: "La parte pendiente de la petición sobre los fenómenos básicos de aprendizaje, implementada como medida conductual sin aparatos: cuánto ralentiza la respuesta a una flecha pequeña en el centro una forma irrelevante para la tarea que aparece en el borde.",
            buildNote: "La parte 1 repite la misma forma (la clase ve cómo disminuye la ralentización, que también puede incluir una ventaja temporal), la parte 2 presenta una forma nueva en lugares nuevos (especificidad del estímulo) y la parte 3 compara una mancha inofensiva grande con una pequeña antes de la forma conocida (exploratoria; la tarea no puede separar la deshabituación de la sensibilización). Sin medidas fisiológicas, sin sonidos, sin estímulo de sobresalto, y sin recuperación espontánea ni habituación a largo plazo."
        }
    }
}
