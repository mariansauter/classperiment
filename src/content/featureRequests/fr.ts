import type { FeatureRequestOverlay } from "./types"

export const overlay: FeatureRequestOverlay = {
    areas: {
        memory: {
            label: "Mémoire"
        },
        language: {
            label: "Langage"
        },
        learning: {
            label: "Apprentissage et conditionnement"
        },
        decision: {
            label: "Jugement et prise de décision",
            note: "Beaucoup de ces effets comparent deux groupes qui voient des versions différentes d’un même problème ; ils ont besoin du plan inter-sujets indiqué sous « Plateforme »."
        },
        emotion: {
            label: "Émotion et motivation",
            note: "Il s’agit surtout de paradigmes cognitifs avec des stimuli émotionnels ; les images demandent un jeu de stimuli sous licence ou créé soi-même, et plusieurs banques d’images émotionnelles sont publiées sous licence Creative Commons."
        },
        social: {
            label: "Cognition sociale"
        },
        attention: {
            label: "Attention et contrôle cognitif"
        },
        perception: {
            label: "Perception, cognition spatiale et neuropsychologie"
        },
        platform: {
            label: "Plateforme"
        }
    },
    entries: {
        serial_position: {
            title: "Courbe de position sérielle (rappel libre)",
            description: "Une liste de mots est présentée, puis rappelée dans n’importe quel ordre ; le rappel selon la position dans la liste montre les effets de primauté et de récence."
        },
        sperling_partial_report: {
            title: "Rapport partiel de Sperling (mémoire iconique)",
            description: "Une grille de lettres apparaît brièvement, puis un indice désigne une ligne ; le rapport partiel montre que plus d’information était disponible que ne le laisse penser le rapport global.",
            buildNote: "Réalisé sous forme de comparaison entre deux délais de l’indice : une grille de 3 × 4 lettres pendant environ 50 ms, une flèche visuelle qui désigne la ligne, tout de suite ou après 1 seconde, et le groupe compare les lettres rapportées à la bonne position. Le rapport global et les indices sonores restent à réaliser."
        },
        drm_false_memory: {
            title: "Listes de mots de Roediger–McDermott (faux souvenirs)",
            description: "On apprend des listes de mots associés ; au test de reconnaissance, de nombreuses personnes sont certaines d’avoir vu le mot critique, qui n’a pourtant jamais été présenté.",
            buildNote: "Réalisé avec quatre listes thématiques en allemand, conçues par nos soins : chaque personne en apprend deux, et le groupe compare les mots thématiques jamais présentés selon que leur liste a été apprise ou non."
        },
        schema_scene_memory: {
            title: "Mémoire de scène guidée par les schémas",
            description: "Après un bref coup d’œil sur une scène (un bureau, une cuisine), on se souvient d’objets qui correspondent au schéma, même s’ils n’y étaient pas.",
            buildNote: "Réalisé avec deux images de bureau conçues par nos soins : chaque personne en voit une pendant 30 s, et le groupe compare les fausses reconnaissances d’objets absents typiques d’un bureau et d’objets absents inhabituels."
        },
        emotional_memory: {
            title: "Mémoire émotionnelle (reconnaissance d’une liste de mots)",
            description: "On compare le souvenir des mots émotionnels et des mots neutres d’une même liste apprise.",
            buildNote: "Réalisé en rappel libre immédiat plutôt qu’en reconnaissance : 36 mots (12 modérément liés à la menace, 12 noms d’outils liés entre eux, 12 mots neutres sans lien), une tâche de chiffres de 30 s et 90 s pour saisir les mots ; le groupe compare la proportion rappelée par catégorie de mots, les deux catégories neutres servant de contrôle pour le lien sémantique. Un avantage des mots émotionnels n’est pas garanti ; la reconnaissance et un délai plus long restent à réaliser."
        },
        color_continuous_report: {
            title: "Reproduction continue de couleur (précision de la mémoire de travail)",
            description: "Des couleurs sont gardées en mémoire puis choisies à nouveau sur un cercle chromatique, en complément de la détection de changement.",
            buildNote: "Réalisé avec deux ou six couleurs : le groupe compare l’écart moyen sur le cercle chromatique pour les deux charges mnésiques, avec un profil d’erreurs par tranches de 30 degrés ; ni taux de réponses au hasard ni capacité ne sont estimés."
        },
        metamemory_font_size: {
            title: "Illusion de métamémoire (effet de la taille des caractères)",
            description: "Les mots imprimés en grands caractères reçoivent souvent des jugements d’apprentissage plus élevés ; il est moins sûr qu’ils soient aussi mieux retenus.",
            buildNote: "Réalisé avec 24 mots allemands, une estimation après chaque mot et un seul rappel libre ; le groupe compare les deux différences."
        },
        proactive_retroactive_interference: {
            title: "Interférence proactive et rétroactive",
            description: "Deux listes de paires de mots partagent les mêmes mots indices (A–B, puis A–C).",
            buildNote: "Réalisé en version courte avec des listes mixtes : deux listes de 15 paires présentées une seule fois (4 s chacune), puis 20 réponses à saisir pour des mots indices, d’abord sur la première liste, puis sur la deuxième ; dix mots indices figurent dans les deux listes avec des seconds mots différents, dix dans une seule liste, pour la comparaison. Le groupe compare la proportion de mots rappelés : l’interférence rétroactive (première liste) est l’effet principal attendu, mais il faut souvent une trentaine de personnes pour qu’elle ressorte clairement ; l’interférence proactive (deuxième liste) est souvent faible en rappel immédiat. Aucun des deux effets n’est garanti."
        },
        retrieval_induced_forgetting: {
            title: "Oubli induit par la récupération",
            description: "On apprend des paires catégorie–mot, la moitié des mots de la moitié des catégories est récupérée trois fois, puis un test final indicé compare les mots non pratiqués des catégories pratiquées avec des mots équivalents des catégories non pratiquées (d’après Anderson, Bjork et Bjork, 1994).",
            buildNote: "Il s’agit d’une version courte pour le cours, avec 24 paires, un délai de 30 secondes et des indices formés de la catégorie et de la première lettre ; un seul groupe ne permet souvent pas de distinguer l’effet de zéro."
        },
        semantic_priming_lexical_decision: {
            title: "Amorçage sémantique dans une tâche de décision lexicale",
            description: "Mot ou non-mot ? Une amorce liée (médecin → infirmier) accélère la décision (Neely, 1977). Les stimuli pourraient venir du projet SPAML."
        },
        color_word_contingency: {
            title: "Apprentissage de contingences couleur-mot",
            description: "Chaque personne classe des mots neutres selon la couleur de l’encre ; chaque mot apparaît le plus souvent dans une même couleur, et les réponses aux associations fréquentes deviennent plus rapides (Schmidt et al., 2007).",
            buildNote: "Une courte question finale demande si l’on a remarqué quelque chose."
        },
        valence_contingency: {
            title: "Apprentissage de contingences de valence",
            description: "Des suites de lettres sans signification annoncent le plus souvent des mots agréables ou le plus souvent des mots désagréables ; les réponses aux combinaisons fréquentes peuvent devenir plus rapides (Schmidt et De Houwer, 2012).",
            buildNote: "Réalisé sous forme de tâche de temps de réaction avec quatre suites de lettres et six mots conçus par nos soins (en allemand ou en anglais selon la langue de l’appareil) : 144 essais en trois blocs ; la valeur principale est le temps supplémentaire dans les combinaisons rares des blocs 2 et 3, les erreurs ont leur propre axe, et quatre questions sont codées selon la valence que chaque suite annonçait réellement (la correction de 2019). Un changement dans l’évaluation des suites de lettres n’est pas mesuré (il n’a pas été répliqué par Gast, Richter et Ruszpel, 2020) ; le conditionnement évaluatif fait l’objet de sa propre tâche."
        },
        evaluative_conditioning: {
            title: "Conditionnement évaluatif",
            description: "Des stimuli neutres associés à des stimuli appréciés ou désagréables voient leur propre évaluation changer.",
            buildNote: "Réalisé avec six noms inventés et douze mots allemands conçus par nos soins : les noms sont évalués avant et après 48 associations visibles nom-mot (deux noms avec des mots agréables, deux avec des mots désagréables, deux avec des mots neutres, équilibrés sur le groupe), puis viennent les mots et six questions sur les associations ; le groupe voit l’évolution des noms associés à des mots agréables moins celle des noms associés à des mots désagréables, trois liens avant/après et une vérification des mots."
        },
        classical_conditioning: {
            title: "Conditionnement classique",
            description: "Une démonstration de l’acquisition et de l’extinction avec un stimulus conditionnel et un stimulus inconditionnel, dans la mesure où un téléphone le permet.",
            buildNote: "Réalisé uniquement comme apprentissage explicite des attentes : deux formes conçues par nos soins annoncent une étoile dessinée à des fréquences différentes (12 essais sur 16 contre 4 sur 16), puis l’étoile n’apparaît plus après aucune des deux ; à chaque essai, chaque personne évalue la probabilité de l’étoile, et le groupe voit les deux courbes d’attente sur six sections ainsi que la différence tardive SC+ − SC−. Les réponses corporelles ne sont pas mesurées : le conditionnement physiologique, l’évaluation du résultat, les tests d’inhibition et un groupe dont le résultat est vraiment indépendant des formes restent à réaliser (le conditionnement physiologique n’est pas prévu : il demande une mesure corporelle)."
        },
        operant_conditioning: {
            title: "Conditionnement opérant",
            description: "Une démonstration de l’effet des programmes de renforcement sur le rythme des réponses.",
            buildNote: "Réalisé avec deux programmes fixes, des symboles conçus par nos soins et des points de jeu : un ratio fixe (un point tous les 8 appuis) et un intervalle fixe (un point pour le premier appui après au moins 6 s), chacun deux fois au cours de quatre manches de 75 s ; le groupe voit le rythme des appuis par règle, la première et la deuxième expérience et les appuis par segment de 15 s, et chaque personne voit ses propres courbes cumulées. Les points sont des conséquences programmées, pas des renforçateurs avérés, et les formes de courbe classiques ne sont pas garanties ; les programmes variables (RV/IV) restent à réaliser dans une variante à part."
        },
        habituation_generalisation: {
            title: "Habituation, sensibilisation, discrimination et généralisation",
            description: "Il s’agit des phénomènes d’apprentissage de base vus dans le deuxième cours d’introduction.",
            buildNote: "Réalisé : discrimination et généralisation, avec un petit et un grand cercle, l’un toujours suivi d’une étoile et l’autre jamais, puis des évaluations d’attente pour cinq nouvelles tailles intermédiaires ; le groupe voit le gradient de généralisation. L’habituation et la sensibilisation ont suivi dans la v0.19.5, sous forme de tâche à part avec une mesure comportementale de la réponse et des conditions de comparaison (voir le souhait séparé)."
        },
        serial_reaction_time: {
            title: "Tâche de temps de réaction sériel (apprentissage implicite de séquences)",
            description: "Les réponses à une suite de positions qui se répète deviennent plus rapides qu’à une suite aléatoire : c’est une mémoire procédurale, sans conscience de la séquence.",
            buildNote: "La tâche figure dans le catalogue depuis la première version sous le nom « Tâche de temps de réaction sériel » ; elle fait partie des tâches de base."
        },
        weather_prediction: {
            title: "Apprentissage probabiliste de catégories (tâche de prédiction météo)",
            description: "Des cartes indices prédisent la pluie ou le soleil avec une certaine probabilité ; le choix de la catégorie la plus fréquente peut augmenter grâce au retour sur les réponses.",
            buildNote: "Réalisé sous forme de prédiction météo avec quatre symboles et une table de 14 combinaisons conçus par nos soins : 112 prédictions avec retour en quatre blocs ; le groupe voit le choix de la catégorie la plus fréquente par bloc, avec une ligne par personne, et, à part, les prédictions justes par rapport à la météo effective. Des règles conscientes peuvent y contribuer ; la tâche n’isole pas la mémoire implicite."
        },
        iowa_gambling: {
            title: "Iowa Gambling Task",
            description: "On choisit entre des paquets de cartes aux structures de gains et de pertes différentes ; un déplacement vers les paquets favorables peut montrer un apprentissage par le retour sur les réponses.",
            buildNote: "Réalisé sous le nom « Quatre paquets », notre propre adaptation pédagogique à base de points : 100 choix libres entre quatre paquets neutres, avec des programmes conçus par nos soins, par cycles de dix tirages (deux types défavorables et deux favorables, à pertes fréquentes ou rares) ; le groupe voit la proportion de choix favorables par bloc de 20, avec une ligne par personne, et les choix par type de paquet. Il n’y a ni matériel IGT2, ni normes, ni cotation clinique ; une hausse est plausible mais pas garantie."
        },
        risky_lotteries: {
            title: "Loteries risquées : aversion au risque et effet de réflexion",
            description: "On choisit entre un montant certain et un pari de même valeur espérée (dans 50, 75 ou 90 cas sur 100), pour des gains imaginaires et pour les mêmes montants présentés comme des pertes (d’après Kahneman et Tversky, 1979).",
            buildNote: "Beaucoup de personnes choisissent plus souvent le montant certain pour les gains et plus souvent le pari pour les pertes ; dans un seul groupe, cela apparaît comme une différence, pas toujours comme une majorité. L’aversion aux pertes, les faibles probabilités et l’argent réel ne sont pas inclus."
        },
        multi_attribute_mouselab: {
            title: "Décisions multi-attributs avec recherche d’information (Mouselab)",
            description: "Les options ont plusieurs attributs, cachés derrière des cases qu’on ouvre une à une.",
            buildNote: "Réalisé sous forme de quatre choix entre des chambres en colocation, chacune avec quatre informations masquées (loyer, temps de trajet, surface, luminosité), qu’on ouvre d’un appui ou d’un clic : deux fois entre deux chambres et deux fois entre cinq. Le groupe voit quelle part de l’information a été ouverte avec deux et avec cinq chambres, et dans quel sens la recherche s’est faite (l’indice de recherche de Payne, à côté de sa valeur pour un ordre aléatoire)."
        },
        availability: {
            title: "Heuristique de disponibilité",
            description: "Les jugements de fréquence dépendent de la facilité avec laquelle des exemples viennent à l’esprit.",
            buildNote: "Réalisé sous forme de facilité de rappel (d’après Schwarz et al., 1991, en version courte) : chaque personne se rappelle trois ou huit situations vécues au quotidien (le nombre est tiré au sort), puis s’évalue elle-même et juge la facilité du rappel ; il ne s’agit pas d’estimer la fréquence d’événements."
        },
        representativeness: {
            title: "Heuristique de représentativité",
            description: "Les jugements de probabilité suivent la ressemblance avec un stéréotype plutôt que les taux de base (par exemple le problème de Linda).",
            buildNote: "Réalisé avec deux cas de conjonction et deux cas de taux de base, avec affectation aléatoire aux proportions 30 ou 70 sur 100."
        },
        anchoring: {
            title: "Ancrage",
            description: "Un nombre arbitraire attire vers lui les estimations chiffrées qui suivent.",
            buildNote: "Réalisé avec quatre questions d’estimation et une affectation aléatoire à des ancres basses ou hautes."
        },
        illusory_truth: {
            title: "Effet de vérité illusoire",
            description: "Les affirmations déjà vues sont plus souvent jugées vraies que les nouvelles.",
            buildNote: "Réalisé avec 24 affirmations d’astronomie en allemand : 12 sont d’abord évaluées pour leur intérêt, puis les 24 pour leur véracité ; le groupe compare les affirmations fausses répétées et nouvelles, les vraies à part, et vérifie les faits après l’affichage des résultats."
        },
        mere_exposure: {
            title: "Effet de simple exposition",
            description: "Les stimuli présentés à plusieurs reprises sont plus appréciés que les nouveaux.",
            buildNote: "Réalisé avec douze formes abstraites conçues par nos soins : chaque personne en voit quatre huit fois, quatre deux fois et quatre jamais, puis les évalue toutes les douze ; trois rotations du matériel équilibrent l’attribution des fréquences aux formes, et le groupe compare l’appréciation après huit présentations et sans présentation préalable."
        },
        assumed_similarity: {
            title: "Similarité présumée",
            description: "On suppose que les autres partagent nos attitudes et nos préférences plus qu’ils ne le font en réalité.",
            buildNote: "Réalisé comme effet de faux consensus avec quatre questions de préférence tirées de la vie quotidienne : après chacun de ses propres choix entre l’option A et l’option B, chaque personne estime la part de A dans le groupe ; pour chaque question, le groupe compare les estimations des personnes qui ont choisi A et de celles qui ont choisi B, avec la part observée sous forme de ligne."
        },
        framing_loss_aversion: {
            title: "Cadrage et aversion aux pertes (problème de la maladie asiatique)",
            description: "Les mêmes options, décrites en gains ou en pertes, conduisent à des choix différents.",
            buildNote: "Réalisé comme effet de cadrage dans un choix risqué, avec affectation aléatoire à la formulation en gains ou en pertes ; l’aversion aux pertes elle-même fera l’objet d’un module ultérieur."
        },
        endowment: {
            title: "Effet de dotation",
            description: "Les propriétaires demandent plus pour un objet que ce que d’autres sont prêts à payer.",
            buildNote: "Réalisé sous forme d’évaluations hypothétiques dans le navigateur : chaque personne s’imagine soit vendre, soit acheter le même carnet, et le groupe compare les prix médians, chaque type de réponse étant compté par rôle. Le mode avec de vrais objets (garder ou échanger des carnets et des stylos réellement offerts) et une mesure séparée de l’appréciation liée à la simple possession restent à réaliser dans des modules ultérieurs."
        },
        temporal_discounting: {
            title: "Dépréciation temporelle",
            description: "On choisit entre une petite récompense immédiate et une plus grande plus tard ; le groupe voit sa courbe de dépréciation."
        },
        expected_value_paradoxes: {
            title: "Paradoxes de la valeur espérée et choix intransitifs",
            description: "Il s’agit de problèmes de choix où les préférences violent le principe « espérance × valeur » ou sont intransitives (par exemple le paradoxe d’Allais).",
            buildNote: "Réalisé sous forme de deux tâches séparées : « Deux choix », le paradoxe d’Allais avec une question de compréhension et deux choix hypothétiques entre loteries (le groupe voit les 3 × 3 combinaisons de réponses, le schéma classique A et D à côté du basculement inverse B et C, et une explication sur les mêmes 100 cas avant les valeurs monétaires espérées), et « Choix répétés par paires », la variante séparée sur l’intransitivité d’après Tversky (1969)."
        },
        transitive_reasoning: {
            title: "Raisonnement transitif",
            description: "On fait des inférences sur des relations ordonnées (A est plus grand que B, B est plus grand que C) ; l’effet de distance symbolique apparaît dans les temps de réaction.",
            buildNote: "Réalisé comme inférence transitive avec six noms inventés : seules les paires voisines sont apprises, avec retour, jusqu’à atteindre un critère d’apprentissage, puis des paires intérieures non entraînées sont testées sans retour ; le groupe voit la précision sur les paires intérieures selon l’atteinte du critère, la distance de rang et une comparaison des temps."
        },
        wason_selection: {
            title: "Tâche de sélection de Wason",
            description: "Quatre cartes et une règle : quelles cartes faut-il retourner pour tester la règle ?",
            buildNote: "Réalisé avec deux problèmes dans un ordre fixe : d’abord la règle classique des voyelles de la tâche de sélection (Wason, 1966), ici avec les cartes courantes des manuels E, K, 4 et 7, puis une règle sur les boissons, de même forme « si… alors », d’après Griggs et Cox (1982) (« si une personne boit de la bière, elle doit avoir au moins 18 ans »). Une dernière question demande si la tâche était déjà connue. Le groupe voit la proportion de personnes ayant choisi exactement les deux cartes nécessaires, quelles cartes ont été choisies et la différence entre les deux règles, également selon cette réponse. Une réponse n’est pas comptée pour le groupe si la page a été masquée 5 s ou plus au cours du problème. Le résultat est fiable tant que le groupe n’a pas encore rencontré la tâche en cours."
        },
        emotional_stroop: {
            title: "Tâche de Stroop émotionnel",
            description: "Il faut nommer la couleur de l’encre de mots négatifs et neutres.",
            buildNote: "Réalisé uniquement avec des mots, comme Stroop émotionnel à quatre cases de couleur : 96 réponses de couleur en quatre blocs, chaque bloc avec une série de six mots non normés conçus par nos soins (deux séries de mots négatifs ou liés à la menace, deux d’objets neutres), dans un ordre de blocs équilibré ; les appareils en allemand reçoivent les mots allemands, les autres une liste anglaise de même structure. Le groupe voit les temps de réponse pour les deux catégories de mots, avec une ligne par personne, et leur différence, qui peut être faible ou absente lors d’une courte passation en cours. Les versions avec visages et mots et avec images restent à réaliser."
        },
        emotional_dot_probe: {
            title: "Tâche de dot-probe émotionnel",
            description: "Une sonde apparaît à la place d’un stimulus émotionnel ou neutre ; la différence de temps de réaction est interprétée comme un biais attentionnel.",
            buildNote: "Réalisé sous le nom « Deux mots et un point », une démonstration de méthode avec des paires de mots : un mot négatif et un mot neutre de même longueur, puis un point à la place de l’un des deux, 96 essais en deux blocs ; le groupe compare les temps de réponse, les différences individuelles et les valeurs des deux blocs entre elles, car ces scores de différence sont connus pour leur faible fidélité. Il n’y a ni diagnostic ni effet garanti ; les versions avec images et avec visages restent à réaliser."
        },
        emotional_attentional_blink: {
            title: "Clignement attentionnel avec des stimuli émotionnels",
            description: "Il s’agit d’un clignement attentionnel où la deuxième cible est émotionnelle ou neutre.",
            buildNote: "Réalisé en version avec des mots, « Deux mots mis en évidence » : un flux rapide de 18 mots avec deux cibles en surbrillance, la deuxième étant un mot négatif émotionnel ou un mot neutre, 3 ou 8 positions après la première, chacune étant ensuite choisie parmi quatre options ; le groupe compare la réussite pour le deuxième mot quand le premier est correct, négatif moins neutre, aux deux décalages. Les listes de mots, en allemand et en anglais, sont conçues par nos soins et non normées ; on ne sait pas si un avantage émotionnel apparaîtra, ni s’il change avec le décalage. Une version avec images et un distracteur émotionnel (emotion-induced blindness) restent à réaliser."
        },
        emotional_visual_search: {
            title: "Recherche visuelle avec des visages émotionnels",
            description: "Il faut chercher un visage parmi d’autres visages.",
            buildNote: "Réalisé sous le nom « Le visage est-il là ? », avec trois symboles schématiques de visage dessinés par nos soins : une cible d’apparence aimable ou en colère parmi des visages neutres, 4 ou 8 visages, cible présente ou absente ; le groupe compare les temps de recherche des deux symboles. Les symboles diffèrent par la courbure de la bouche et l’orientation des sourcils : le sens d’une différence est donc une observation propre à ce dessin, pas un avantage général de la menace ou de l’amabilité. Une version avec des photographies de visages (droits réglés, identités et caractéristiques d’image appariées) reste à réaliser."
        },
        approach_avoidance: {
            title: "Tâche d’approche-évitement",
            description: "La tâche consiste à rapprocher ou à éloigner des stimuli positifs et négatifs.",
            buildNote: "Réalisé en version avec des mots, au clavier ou par appui : des mots positifs et négatifs sont rapprochés (ils grossissent) ou éloignés (ils rétrécissent) selon une règle qui change entre deux sections ; le groupe compare la vitesse sous les deux règles. Il s’agit d’une adaptation à l’écran sans images ni joystick : le zoom remplace le mouvement de tirer ou de pousser, et une différence entre les règles n’est pas garantie. Une version avec images ou avec joystick reste à réaliser."
        },
        affective_priming: {
            title: "Amorçage affectif (évaluatif)",
            description: "Deux stimuli évaluatifs se suivent, mots ou images ; le second est classé plus vite comme positif ou négatif quand le premier a la même valence.",
            buildNote: "Réalisé avec des mots : une série fixe de mots allemands, l’attribution des touches étant équilibrée sur le groupe."
        },
        iat: {
            title: "Test d’association implicite",
            description: "On trie des mots avec des catégories combinées (Greenwald et al., 1998) ; la différence de temps de réaction entre les deux associations est l’effet IAT.",
            buildNote: "Réalisé avec des fleurs et des insectes : la procédure standard en sept sections avec une série fixe de mots allemands, le score D avec correction des erreurs, l’ordre de départ et les côtés étant équilibrés sur le groupe."
        },
        affect_misattribution: {
            title: "Affect Misattribution Procedure",
            description: "Une image brièvement présentée est suivie d’un symbole neutre, jugé agréable ou désagréable ; la valence de l’image déteint sur le jugement (Payne et al., 2005).",
            buildNote: "Réalisé avec 24 photos OASIS, un carré gris comme amorce neutre et 68 symboles abstraits conçus par nos soins : 60 jugements, et le groupe voit la proportion de jugements « agréable » après les amorces positives, grises et négatives."
        },
        oddball: {
            title: "Tâche oddball",
            description: "Une cible rare apparaît parmi des stimuli standard fréquents ; les réponses à l’événement rare sont en général plus lentes et plus souvent fausses.",
            buildNote: "Réalisé en version comportementale à deux choix avec deux formes, un carré et un losange, chacune associée à sa propre touche ; dans chaque partie, une forme est rare, et dans la deuxième partie c’est l’autre : on compare ainsi la même forme quand elle est rare et quand elle est fréquente. Il n’y a pas d’EEG (donc pas de P300) ; l’allongement apparent des stimuli rares (l’effet oddball temporel) n’est pas réalisé."
        },
        response_priming: {
            title: "Amorçage de la réponse avec des flèches",
            description: "Une petite flèche apparaît brièvement avant une grande flèche cible. On répond plus vite à la grande flèche quand la petite pointe dans le même sens que quand elle pointe dans l’autre, souvent même quand un motif de lignes rend la petite flèche difficile à voir.",
            buildNote: "Réalisé avec des doubles flèches et des motifs de lignes propres à Classperiment : des petites flèches visibles, des petites flèches masquées, la grande flèche apparaissant en même temps que le motif et, à titre exploratoire, après lui, où la différence peut s’inverser (effet de compatibilité négative) ; une courte partie d’identification montre dans quelle mesure les petites flèches étaient visibles."
        },
        prior_entry: {
            title: "Entrée prioritaire (jugements d’ordre temporel ou de simultanéité)",
            description: "Deux formes apparaissent presque en même temps, l’une dans un cadre brièvement signalé juste avant ; la forme signalée semble souvent arriver en premier.",
            buildNote: "La mesure se fait avec les mêmes affichages, de deux façons : quelle forme est apparue en premier (jugement d’ordre temporel) et si les deux sont apparues en même temps (jugement de simultanéité) ; les deux mesures peuvent donner des estimations différentes du décalage. La tâche est uniquement visuelle ; le signal ne prédit pas l’ordre."
        },
        inattentional_blindness: {
            title: "Cécité inattentionnelle",
            description: "Pendant qu’on compte combien de fois des formes en mouvement d’une couleur touchent le bord d’un cadre, beaucoup de personnes ne remarquent pas un objet inattendu pourtant bien visible.",
            buildNote: "Réalisé avec nos propres formes en mouvement, d’après le dispositif de Most et al. (2001) : la moitié du groupe compte les formes d’une couleur, l’autre moitié celles de l’autre couleur, et le groupe compare combien de personnes dans chaque moitié ont remarqué l’objet."
        },
        change_blindness: {
            title: "Cécité au changement (paradigme flicker)",
            description: "Une scène alterne avec une version modifiée (un objet disparaît et réapparaît), avec ou sans un bref écran gris entre les deux ; avec l’écran gris, trouver le changement prend en général de nombreuses secondes, sans lui, le changement saute aux yeux tout de suite.",
            buildNote: "Réalisé avec douze scènes dessinées par nos soins ; les changements d’objets centraux et de détails périphériques sont comparés de façon descriptive."
        },
        psychological_refractory_period: {
            title: "Période réfractaire psychologique (PRP)",
            description: "Deux tâches se suivent de près (une forme, puis une flèche, chacune avec sa propre main) ; plus l’intervalle entre elles est court, plus la réponse à la seconde est lente : c’est le goulot d’étranglement central de la double tâche.",
            buildNote: "Réalisé avec deux tâches visuelles ; il n’y a pas de version sonore."
        },
        posner_central_arrow: {
            title: "Indiçage de Posner avec une flèche centrale (attention endogène)",
            description: "La tâche d’indiçage de Posner avec une flèche centrale à la place du flash périphérique, pour montrer les déplacements volontaires (endogènes) de l’attention à côté des déplacements réflexes.",
            buildNote: "Réalisé sous forme de réglage de la tâche d’indiçage de Posner (« Type d’indice » : « Central (flèche) ») : la croix se transforme en une flèche qui reste affichée jusqu’à la réponse, la tâche compte 64 essais, sans essai neutre, et les consignes énoncent la règle. Le flash périphérique reste le réglage par défaut ; les séances avec la flèche ne figurent pas dans les classements et ne sont pas comparées avec celles du flash."
        },
        snarc: {
            title: "Effet SNARC",
            description: "On juge la parité de chiffres avec une touche gauche et une touche droite : par rapport à l’autre côté, on répond plus vite à gauche aux petits nombres et plus vite à droite aux grands, comme si les nombres étaient disposés sur une ligne mentale.",
            buildNote: "Réalisé avec les chiffres 1 à 9 (sans le 5) : 160 jugements en deux moitiés avec inversion des côtés (touches F et J, ou deux pouces sur téléphone), la pente SNARC par personne et en moyenne du groupe. La latéralité manuelle et le sens de lecture ne sont pas demandés."
        },
        redundant_target: {
            title: "Effet de cible redondante",
            description: "On réagit simplement à un point ou à deux points à la fois ; on répond un peu plus vite à deux points.",
            buildNote: "La tâche figure dans le catalogue sous le nom « Tâche de réaction aux points »."
        },
        gabor_psychophysics: {
            title: "Patchs de Gabor (seuils de contraste et d’orientation)",
            description: "Une méthode de l’escalier avec des patchs de Gabor permet d’estimer le seuil de détection ou de discrimination du groupe.",
            buildNote: "Réalisé avec des niveaux de contraste fixes : six contrastes d’image nominaux de 1 à 32 %, 60 motifs brefs inclinés à gauche ou à droite, et la courbe des bonnes réponses du groupe avec les lignes à 50 % et à 75 %. Le seuil d’orientation (petits angles à un contraste bien visible) et une procédure en escalier adaptative restent à réaliser."
        },
        visual_masking: {
            title: "Masquage visuel",
            description: "Une cible est suivie d’un masque après un délai variable ; on mesure la reconnaissance en fonction de l’intervalle.",
            buildNote: "Réalisé en masquage rétrograde par un motif : un T présenté brièvement dans quatre orientations, un masque de lignes généré par le programme au même endroit 0, 50 ou 150 ms après la fin du T, et une condition contrôle sans masque ; le groupe compare les identifications correctes. Le masquage antérograde et le métacontraste restent à réaliser."
        },
        line_bisection: {
            title: "Bissection de lignes (pseudo-négligence)",
            description: "Il faut marquer le milieu de lignes horizontales sur un écran tactile ; les personnes en bonne santé se trompent légèrement vers la gauche.",
            buildNote: "Réalisé sous le nom « Marquer le milieu » : 24 lignes de trois longueurs à deux positions sur une zone fixe, marquées d’un clic ou d’un appui (souris, pavé tactile, stylet ou doigt), le bouton « Afficher » alternant entre la gauche et la droite ; le groupe voit l’écart signé de chaque personne, en pourcentage de la longueur de la ligne, autour de la ligne zéro, la moyenne du groupe, les trois longueurs et l’imprécision absolue. Une version au clavier (un curseur avec son propre point de départ) reste à réaliser."
        },
        cancellation_task: {
            title: "Tâche de barrage",
            description: "Il faut trouver toutes les cibles parmi des distracteurs, en les touchant au lieu de les barrer ; on observe le parcours de recherche et les omissions, comme dans les tests de négligence.",
            buildNote: "Réalisé sous le nom « Barrer les cercles » : deux grilles de 60 cercles de type Landolt conçues par nos soins (20 ouverts en haut, qui sont les cibles), chaque cible et chaque marque étant touchée ou cliquée une seule fois, les retours étant comptés à part ; le groupe voit les proportions de cibles trouvées, les omissions à gauche et à droite, le premier côté exploré et une carte des cases, et chaque personne voit son propre parcours de sélection numéroté (pas un parcours du regard). Il n’y a ni feuille clinique ni normes. Le Sensitive Neglect Test (Reinhart, Leonhard et Kerkhoff, 2016), une variante plus difficile qui reste exigeante pour un public étudiant, n’en fait pas partie."
        },
        rotation_error_by_angle: {
            title: "Rotation mentale : taux d’erreur par angle",
            description: "Les tâches de rotation indiquent le temps de réaction médian par angle et la pente ; le taux d’erreur devrait lui aussi être indiqué par angle.",
            buildNote: "Les deux tâches de rotation montrent désormais les erreurs par angle sur la page de résultats, sous forme de graphique sous la courbe des TR dans le tableau de bord et sur le projecteur, et par personne dans le fichier CSV."
        },
        between_subjects: {
            title: "Plans inter-sujets",
            description: "Les personnes d’une même séance sont réparties au hasard entre deux versions ou plus d’une tâche, et le tableau de bord compare les sous-groupes.",
            buildNote: "La tâche de cadrage a été la première à l’utiliser ; le serveur équilibre aussi les versions du matériel et les ordres des autres nouvelles tâches."
        },
        digit_span_two_per_length: {
            title: "Empan de chiffres : deux séries par longueur",
            description: "Une option permet de présenter chaque longueur de série deux fois, comme dans la procédure standard du test d’empan de chiffres."
        },
        results_by_device: {
            title: "Résultats regroupés ou par appareil",
            description: "Le tableau de bord montre les résultats du groupe tous appareils confondus ou séparément pour les ordinateurs et les téléphones, à partir de cinq participations exploitables par type d’appareil."
        },
        laptop_large_view: {
            title: "Affichage plus spacieux des tâches sur ordinateur portable",
            description: "Les consignes, la zone de la tâche et les résultats utilisent la largeur d’un écran d’ordinateur portable.",
            buildNote: "La taille des stimuli, les distances et les durées d’une tâche restent fixes : elles définissent l’expérience et ne sont donc pas adaptées à la taille de la fenêtre."
        },
        habituation_sensitisation: {
            title: "Habituation et sensibilisation",
            description: "Il s’agit de la partie restée ouverte du souhait sur les phénomènes d’apprentissage de base, réalisée comme mesure comportementale sans appareil : à quel point une forme sans rapport avec la tâche, sur le bord, ralentit la réponse à une petite flèche au centre.",
            buildNote: "La partie 1 répète la même forme (le groupe voit la diminution du ralentissement, qui peut aussi contenir un gain dû à la prévisibilité du moment), la partie 2 présente une nouvelle forme à de nouveaux endroits (spécificité du stimulus), la partie 3 compare une grande et une petite tache inoffensive avant la forme familière (exploratoire ; la tâche ne peut pas séparer la déshabituation de la sensibilisation). Il n’y a ni mesure physiologique, ni son, ni stimulus de sursaut ; la récupération spontanée et l’habituation à long terme ne sont pas étudiées."
        }
    }
}
