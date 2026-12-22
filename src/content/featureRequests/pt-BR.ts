import type { FeatureRequestOverlay } from "./types"

export const overlay: FeatureRequestOverlay = {
    areas: {
        memory: {
            label: "Memória"
        },
        language: {
            label: "Linguagem"
        },
        learning: {
            label: "Aprendizagem e condicionamento"
        },
        decision: {
            label: "Julgamento e tomada de decisão",
            note: "Muitos desses efeitos comparam dois grupos que veem versões diferentes de um problema; eles precisam do delineamento entre sujeitos, listado em “Recursos da plataforma”."
        },
        emotion: {
            label: "Emoção e motivação",
            note: "Na maioria, paradigmas cognitivos com estímulos emocionais; imagens exigem um conjunto de estímulos licenciado ou feito por conta própria, e vários conjuntos de imagens emocionais estão publicados sob licenças Creative Commons."
        },
        social: {
            label: "Cognição social"
        },
        attention: {
            label: "Atenção e controle cognitivo"
        },
        perception: {
            label: "Percepção, cognição espacial e neuropsicologia"
        },
        platform: {
            label: "Recursos da plataforma"
        }
    },
    entries: {
        serial_position: {
            title: "Curva de posição serial (recordação livre)",
            description: "Uma lista de palavras é apresentada e depois recordada em qualquer ordem; a recordação por posição na lista mostra os efeitos de primazia e de recência."
        },
        sperling_partial_report: {
            title: "Relato parcial de Sperling (memória icônica)",
            description: "Uma matriz de letras aparece por um instante e depois uma pista indica uma linha; o relato parcial mostra que havia mais informação disponível do que o relato total sugere.",
            buildNote: "Implementado como comparação de dois atrasos da pista: um campo de 3 × 4 letras por cerca de 50 ms, uma seta visual que indica a linha imediatamente ou após 1 segundo, e a turma compara as letras relatadas na posição certa. O relato total e as pistas sonoras continuam em aberto."
        },
        drm_false_memory: {
            title: "Listas de palavras de Roediger–McDermott (falsas memórias)",
            description: "Listas de palavras associadas são aprendidas; no teste de reconhecimento, muitas pessoas têm certeza de ter visto a palavra crítica, que nunca foi mostrada.",
            buildNote: "Implementado com quatro listas temáticas próprias, em alemão: cada pessoa estuda duas, e a turma compara as palavras-tema nunca mostradas quando a lista correspondente foi estudada e quando não foi."
        },
        schema_scene_memory: {
            title: "Memória de cenas guiada por esquemas",
            description: "Depois de uma olhada rápida numa cena (um escritório, uma cozinha), objetos que combinam com o esquema são lembrados mesmo quando não estavam lá.",
            buildNote: "Implementado com duas imagens próprias de escritório: cada pessoa vê uma delas por 30 s, e a turma compara os falsos reconhecimentos de objetos ausentes típicos de escritório e de objetos ausentes incomuns."
        },
        emotional_memory: {
            title: "Memória emocional (reconhecimento de listas de palavras)",
            description: "Palavras emocionais e neutras de uma lista aprendida são lembradas.",
            buildNote: "Implementado como recordação livre imediata em vez de reconhecimento: 36 palavras (12 moderadamente ligadas a ameaça, 12 nomes de ferramentas relacionados entre si, 12 palavras neutras sem relação entre si), uma tarefa de dígitos de 30 s e 90 s para digitar as palavras; a turma compara a proporção recordada por grupo, com os dois grupos neutros como controle da relação entre as palavras. Uma vantagem das palavras emocionais não é garantida; o reconhecimento e um intervalo de retenção maior continuam em aberto."
        },
        color_continuous_report: {
            title: "Relato contínuo de cores (precisão da memória de trabalho)",
            description: "Cores são mantidas na memória e escolhidas de novo num círculo de cores, como complemento à detecção de mudança.",
            buildNote: "Implementado com duas ou seis cores: a turma compara o desvio médio no círculo de cores nas duas cargas de memória, com um perfil de erros em faixas de 30 graus; não se estima taxa de adivinhação nem capacidade."
        },
        metamemory_font_size: {
            title: "Ilusão de metamemória (efeito do tamanho da fonte)",
            description: "Palavras em letras grandes costumam receber julgamentos de aprendizagem mais altos; se elas também são mais bem lembradas é menos claro.",
            buildNote: "Implementado com 24 palavras em alemão, uma avaliação depois de cada palavra e uma recordação livre; a turma compara as duas diferenças."
        },
        proactive_retroactive_interference: {
            title: "Interferência proativa e retroativa",
            description: "Duas listas de pares de palavras compartilham as palavras-pista (A–B, depois A–C).",
            buildNote: "Implementado como versão curta com listas mistas: duas listas de 15 pares, mostradas uma vez (4 s cada par), depois 20 respostas digitadas para palavras-pista, primeiro sobre a primeira lista, depois sobre a segunda; dez palavras-pista aparecem nas duas listas com segundas palavras diferentes, e dez em só uma lista, como comparação. A turma compara a proporção lembrada: a interferência retroativa (primeira lista) é o efeito principal esperado, mas muitas vezes precisa de cerca de 30 pessoas para aparecer com clareza; a interferência proativa (segunda lista) costuma ser pequena na recordação imediata. Nenhum dos dois efeitos é garantido."
        },
        retrieval_induced_forgetting: {
            title: "Esquecimento induzido pela recuperação",
            description: "Pares categoria–palavra são aprendidos, metade das palavras de metade das categorias é recuperada três vezes, e um teste final com pistas compara as palavras não praticadas de categorias praticadas com palavras equivalentes de categorias não praticadas (com base em Anderson, Bjork & Bjork, 1994).",
            buildNote: "Uma versão curta para uso em aula, com 24 pares, um intervalo de 30 segundos e pistas de categoria e primeira letra; muitas vezes uma única turma não consegue distinguir o efeito de zero."
        },
        semantic_priming_lexical_decision: {
            title: "Priming semântico numa tarefa de decisão lexical",
            description: "Palavra ou não palavra? Um prime relacionado (médico → enfermeira) acelera a decisão (Neely, 1977). Os estímulos poderiam vir do projeto SPAML."
        },
        color_word_contingency: {
            title: "Aprendizagem de contingência cor-palavra",
            description: "Estudantes classificam a cor em que palavras neutras estão escritas; cada palavra aparece na maioria das vezes numa mesma cor, e as respostas aos pares frequentes ficam mais rápidas (Schmidt et al., 2007).",
            buildNote: "Uma pergunta curta no fim verifica se alguém percebeu a relação."
        },
        valence_contingency: {
            title: "Aprendizagem de contingência de valência",
            description: "Sequências de letras sem significado anunciam palavras na maioria agradáveis ou na maioria desagradáveis; as respostas a combinações frequentes podem ficar mais rápidas (Schmidt & De Houwer, 2012).",
            buildNote: "Implementado como tarefa de tempo de reação com quatro sequências de letras e seis palavras próprias (em alemão ou inglês, conforme o idioma do aparelho): 144 tentativas em três blocos; o valor principal é o tempo a mais nas combinações raras dos blocos 2 e 3, os erros ficam num eixo próprio, e quatro perguntas são codificadas pela valência que cada sequência de fato anunciava (a correção de 2019). Uma mudança na avaliação das sequências de letras não é medida (ela não se replicou em Gast, Richter & Ruszpel, 2020); o condicionamento avaliativo é uma tarefa à parte."
        },
        evaluative_conditioning: {
            title: "Condicionamento avaliativo",
            description: "Estímulos neutros pareados com estímulos agradáveis ou desagradáveis mudam a própria avaliação.",
            buildNote: "Implementado com seis nomes inventados e doze palavras próprias em alemão: os nomes são avaliados antes e depois de 48 pareamentos visíveis de nome e palavra (dois nomes com palavras agradáveis, dois com desagradáveis, dois com neutras, balanceados na turma); depois vêm as palavras e seis perguntas sobre os pareamentos. A turma vê a mudança dos nomes pareados com palavras agradáveis menos a dos pareados com desagradáveis, três relações antes/depois e uma checagem das palavras."
        },
        classical_conditioning: {
            title: "Condicionamento clássico",
            description: "Uma demonstração de aquisição e extinção com um estímulo condicionado e um incondicionado, na medida em que um celular permite.",
            buildNote: "Implementado só como aprendizagem explícita de expectativa: duas formas próprias anunciam uma estrela desenhada com frequências diferentes (12 de 16 contra 4 de 16 tentativas), depois a estrela deixa de aparecer após as duas; em cada tentativa, os estudantes avaliam a probabilidade da estrela, e a turma vê as duas curvas de expectativa ao longo de seis trechos e a diferença no final, CS+ − CS−. Respostas corporais não são medidas: o condicionamento fisiológico, a avaliação do desfecho, testes de inibição e um grupo com desfecho realmente não contingente continuam em aberto (o condicionamento fisiológico não está previsto: ele exige uma medida corporal)."
        },
        operant_conditioning: {
            title: "Condicionamento operante",
            description: "Uma demonstração de como os esquemas de reforçamento moldam a taxa de respostas.",
            buildNote: "Implementado como dois esquemas fixos, com símbolos próprios e pontos de jogo: razão fixa (um ponto a cada 8 respostas) e intervalo fixo (um ponto pela primeira resposta depois de pelo menos 6 s), cada um duas vezes em quatro rodadas de 75 s; a turma vê as taxas de resposta por regra, a primeira e a segunda vez com cada regra e as respostas por segmento de 15 s, e cada estudante vê as próprias curvas cumulativas. Os pontos são consequências programadas, não reforçadores comprovados, e as formas clássicas das curvas não são garantidas; os esquemas variáveis (VR/VI) continuam em aberto como variante separada."
        },
        habituation_generalisation: {
            title: "Habituação, sensibilização, discriminação e generalização",
            description: "Os fenômenos básicos de aprendizagem vistos na segunda disciplina introdutória.",
            buildNote: "Implementado: discriminação e generalização, com um círculo pequeno e um grande, um sempre seguido de uma estrela e o outro nunca, depois avaliações de expectativa para cinco tamanhos novos intermediários; a turma vê o gradiente de generalização. A habituação e a sensibilização vieram na v0.19.5 como tarefa própria, com uma medida comportamental de resposta e condições de comparação (ver o pedido separado)."
        },
        serial_reaction_time: {
            title: "Tarefa de tempo de reação serial (aprendizagem implícita de sequências)",
            description: "As respostas a uma sequência de posições que se repete ficam mais rápidas do que a uma sequência aleatória: memória de habilidades sem consciência da sequência.",
            buildNote: "No catálogo desde a primeira versão como “Tarefa de tempo de reação serial (SRT)”, uma tarefa central."
        },
        weather_prediction: {
            title: "Aprendizagem probabilística de categorias (tarefa de previsão do tempo)",
            description: "Cartões-pista preveem chuva ou sol com certa probabilidade; a escolha da categoria mais frequente pode aumentar com o feedback.",
            buildNote: "Implementado como previsão do tempo com quatro símbolos próprios e uma tabela própria de 14 combinações: 112 previsões com feedback em quatro blocos; a turma vê a escolha da categoria mais frequente por bloco, com uma linha por pessoa, e, separadamente, os acertos quanto ao tempo que de fato ocorreu. Regras conscientes podem contribuir; a tarefa não isola a memória implícita."
        },
        iowa_gambling: {
            title: "Iowa Gambling Task",
            description: "Escolhas entre baralhos com estruturas diferentes de ganhos e perdas; uma mudança em direção aos baralhos vantajosos pode mostrar aprendizagem pelo feedback.",
            buildNote: "Implementado como “Quatro baralhos”, uma adaptação didática própria baseada em pontos: 100 escolhas livres entre quatro baralhos neutros, com esquemas próprios em ciclos de dez cartas (dois tipos desvantajosos e dois vantajosos, com perdas frequentes e raras); a turma vê a proporção de escolhas vantajosas por bloco de 20, com uma linha por pessoa, e as escolhas por tipo de baralho. Sem material do IGT2, sem normas e sem pontuação clínica; um aumento é plausível, mas não garantido."
        },
        risky_lotteries: {
            title: "Loterias arriscadas: aversão ao risco e efeito reflexo",
            description: "Escolhas entre um valor garantido e uma loteria com o mesmo valor esperado (em 50, 75 ou 90 de 100 casos), para ganhos imaginados e para os mesmos valores como perdas (com base em Kahneman & Tversky, 1979).",
            buildNote: "Muitas pessoas escolhem o valor garantido com mais frequência nos ganhos e a loteria com mais frequência nas perdas; uma única turma mostra isso como diferença, nem sempre como maioria. Aversão à perda, probabilidades pequenas e dinheiro de verdade não estão incluídos."
        },
        multi_attribute_mouselab: {
            title: "Decisões multiatributo com busca de informação (MouseLab)",
            description: "Opções com vários atributos escondidos atrás de campos que se abrem um por vez.",
            buildNote: "Implementado como quatro escolhas entre quartos numa república, cada um com quatro informações cobertas (aluguel, tempo de deslocamento, tamanho, iluminação), abertas com um toque ou clique: duas vezes entre dois e duas vezes entre cinco quartos. A turma vê quanto da informação foi aberto com dois e com cinco quartos e em que direção a busca correu (o índice de busca de Payne ao lado do seu valor para uma ordem aleatória)."
        },
        availability: {
            title: "Heurística da disponibilidade",
            description: "Julgamentos de frequência seguem a facilidade com que exemplos vêm à mente.",
            buildNote: "Implementado como facilidade de recordação (com base em Schwarz et al., 1991, numa versão curta): estudantes lembram três ou oito situações próprias do dia a dia, por sorteio, e depois fazem uma autoavaliação e dizem quão fácil foi lembrar; não é uma estimativa de com que frequência os eventos ocorrem."
        },
        representativeness: {
            title: "Heurística da representatividade",
            description: "Julgamentos de probabilidade seguem a semelhança com um estereótipo em vez das taxas de base (por exemplo, o problema da Linda).",
            buildNote: "Implementado como dois casos de conjunção e dois casos de taxa de base, com atribuição aleatória às proporções 30 ou 70 de 100."
        },
        anchoring: {
            title: "Ancoragem",
            description: "Um número arbitrário puxa estimativas numéricas posteriores na sua direção.",
            buildNote: "Implementado como quatro perguntas de estimativa, com atribuição aleatória a âncoras baixas ou altas."
        },
        illusory_truth: {
            title: "Efeito de verdade ilusória",
            description: "Afirmações já vistas antes são consideradas verdadeiras com mais frequência do que as novas.",
            buildNote: "Implementado com 24 afirmações sobre astronomia, em alemão: primeiro 12 são avaliadas quanto ao interesse, depois todas as 24 quanto à veracidade; a turma compara afirmações falsas repetidas e novas, as verdadeiras em separado, e confere os fatos depois que os resultados são mostrados."
        },
        mere_exposure: {
            title: "Efeito de mera exposição",
            description: "Estímulos mostrados várias vezes agradam mais do que estímulos novos.",
            buildNote: "Implementado com doze formas abstratas próprias: cada pessoa vê quatro delas oito vezes, quatro duas vezes e quatro nenhuma vez, e depois avalia as doze; três rotações do material equilibram quais formas recebem qual frequência, e a turma compara o quanto as formas agradam depois de oito apresentações e de nenhuma apresentação anterior."
        },
        assumed_similarity: {
            title: "Semelhança presumida",
            description: "As pessoas supõem que os outros compartilham suas atitudes e preferências mais do que de fato compartilham.",
            buildNote: "Implementado como efeito do falso consenso, com quatro perguntas sobre preferências do dia a dia: depois de cada escolha própria entre a opção A e a opção B, estudantes estimam a proporção de A entre colegas da turma; a turma compara, por pergunta, as estimativas de quem escolheu A e de quem escolheu B, com a proporção observada como linha."
        },
        framing_loss_aversion: {
            title: "Enquadramento e aversão à perda (problema da doença asiática)",
            description: "As mesmas opções, descritas como ganhos ou como perdas, levam a escolhas diferentes.",
            buildNote: "Implementado como enquadramento numa escolha arriscada, com atribuição aleatória à formulação de ganho ou de perda; a aversão à perda em si fica para um módulo posterior."
        },
        endowment: {
            title: "Efeito dotação",
            description: "Quem possui um objeto pede mais por ele do que outras pessoas estão dispostas a pagar.",
            buildNote: "Implementado como avaliações hipotéticas no navegador: cada estudante imagina vender ou comprar o mesmo caderno, e a turma compara os preços medianos, com cada tipo de resposta contado separadamente para quem vende e quem compra. O modo com objetos reais (ficar com ou trocar cadernos e canetas dados de verdade como presente) e uma medida separada de quanto o objeto agrada pela mera posse ficam para módulos posteriores."
        },
        temporal_discounting: {
            title: "Desconto temporal",
            description: "Escolhas entre uma recompensa menor agora e uma maior depois; a curva de desconto da turma."
        },
        expected_value_paradoxes: {
            title: "Paradoxos do valor esperado e escolhas intransitivas",
            description: "Problemas de escolha em que as preferências violam o princípio expectativa × valor ou são intransitivas (por exemplo, o paradoxo de Allais).",
            buildNote: "Implementado como duas tarefas separadas: “Duas escolhas”, o paradoxo de Allais com uma pergunta de compreensão e duas escolhas hipotéticas entre loterias (a turma vê as 3 × 3 combinações de resposta, o padrão clássico A e D ao lado da troca inversa B e C, e uma resolução com os mesmos 100 casos antes dos valores esperados em dinheiro), e “Escolhas repetidas entre pares”, a variante separada de intransitividade com base em Tversky (1969)."
        },
        transitive_reasoning: {
            title: "Raciocínio transitivo",
            description: "Inferências sobre relações ordenadas (A é mais alto que B, B é mais alto que C); o efeito de distância simbólica nos tempos de reação.",
            buildNote: "Implementado como inferência transitiva com seis nomes inventados: só os pares vizinhos são aprendidos com feedback até atingir um critério de aprendizagem, depois pares internos não treinados são testados sem feedback; a turma vê a taxa de acertos nos pares internos por grupo de critério, a distância na ordem e uma comparação de tempos."
        },
        wason_selection: {
            title: "Tarefa de seleção de Wason",
            description: "Quatro cartas e uma regra: quais cartas é preciso virar para testar a regra?",
            buildNote: "Implementado como dois problemas em ordem fixa: primeiro a regra clássica das vogais da tarefa de seleção (Wason, 1966), aqui com as cartas usuais dos livros-texto E, K, 4 e 7, depois uma regra sobre bebidas com a mesma forma se-então, com base em Griggs e Cox (1982) (“se uma pessoa está bebendo cerveja, ela precisa ter pelo menos 18 anos”). Uma pergunta final verifica se a tarefa já era conhecida. A turma vê a proporção de quem escolheu exatamente as duas cartas necessárias, quais cartas foram escolhidas e a diferença entre as duas regras, também separada por essa resposta. Uma resposta não conta para a turma quando a página ficou oculta por 5 s ou mais durante o problema. Confiável enquanto os estudantes ainda não tiverem visto a tarefa em alguma disciplina."
        },
        emotional_stroop: {
            title: "Tarefa de Stroop emocional",
            description: "Nomear a cor da fonte de palavras negativas e neutras.",
            buildNote: "Implementado só com palavras, como tarefa de Stroop emocional com quatro campos de cor: 96 respostas de cor em quatro blocos, cada bloco com um conjunto de seis palavras próprias, não normatizadas (dois conjuntos de palavras negativas ou ligadas a ameaça, dois de objetos neutros), em ordem de blocos balanceada; aparelhos em alemão recebem as palavras em alemão, os demais um conjunto em inglês com a mesma estrutura. A turma vê os tempos de resposta dos dois grupos de palavras, com uma linha por pessoa, e a diferença entre eles, que pode ser pequena ou nem aparecer numa rodada curta em aula. As versões com rosto e palavra e com imagens continuam em aberto."
        },
        emotional_dot_probe: {
            title: "Tarefa de dot-probe emocional",
            description: "Um alvo aparece onde antes havia um estímulo emocional ou neutro; a diferença no tempo de reação é interpretada como viés atencional.",
            buildNote: "Implementado como “Duas palavras e um ponto”, uma demonstração de método com pares de palavras: uma palavra negativa e uma neutra de mesmo comprimento, depois um ponto no lugar de uma delas, 96 tentativas em dois blocos; a turma compara os tempos de resposta, as diferenças individuais e os valores dos dois blocos entre si, porque se sabe que esses escores de diferença são pouco confiáveis. Sem diagnóstico e sem promessa de efeito; as versões com imagens e com rostos continuam em aberto."
        },
        emotional_attentional_blink: {
            title: "Piscar atencional com estímulos emocionais",
            description: "Um piscar atencional em que o segundo alvo é emocional ou neutro.",
            buildNote: "Implementado como versão com palavras, “Duas palavras destacadas”: uma sequência rápida de 18 palavras com dois alvos em destaque, sendo o segundo uma palavra negativa (emocional) ou neutra, 3 ou 8 posições depois do primeiro; no fim, cada alvo é escolhido entre quatro opções. A turma compara o acerto da segunda palavra quando a primeira foi acertada, negativa menos neutra, nos dois intervalos. Listas de palavras próprias, não normatizadas, em alemão e inglês; se aparece uma vantagem emocional, e se ela muda com o intervalo, está em aberto. Uma versão com imagens e um distrator emocional (emotion-induced blindness) continuam em aberto."
        },
        emotional_visual_search: {
            title: "Busca visual com rostos emocionais",
            description: "Procurar um rosto entre outros rostos.",
            buildNote: "Implementado como “O rosto está aí?”, com três símbolos esquemáticos de rosto desenhados por nós: um alvo de aparência amigável ou de aparência zangada entre rostos neutros, 4 ou 8 rostos, com o alvo presente ou ausente; a turma compara os tempos de busca dos dois símbolos. Os símbolos diferem na curvatura da boca e na direção das sobrancelhas, então a direção de uma diferença é uma observação sobre esse desenho, não uma vantagem geral da ameaça ou da simpatia. Uma versão com fotos de rostos (direitos liberados, identidades e características de imagem equiparadas) continua em aberto."
        },
        approach_avoidance: {
            title: "Tarefa de aproximação-evitação",
            description: "Aproximar ou afastar estímulos positivos e negativos.",
            buildNote: "Implementado como versão com palavras, com teclas ou toques: palavras positivas e negativas são aproximadas (crescem) ou afastadas (diminuem) segundo uma regra que muda entre duas partes; a turma compara a rapidez das duas regras. Uma adaptação para tela, sem imagens e sem joystick: o zoom substitui o movimento de puxar ou empurrar, e uma diferença entre as regras não é garantida. Uma versão com imagens ou com joystick continua em aberto."
        },
        affective_priming: {
            title: "Priming afetivo (avaliativo)",
            description: "Dois estímulos avaliativos em sequência, palavras ou imagens; o segundo é classificado mais depressa como positivo ou negativo quando o primeiro tinha a mesma valência.",
            buildNote: "Implementado com palavras: um conjunto fixo de palavras em alemão, com a atribuição das teclas balanceada na turma."
        },
        iat: {
            title: "Teste de Associação Implícita (TAI)",
            description: "Classificação com categorias combinadas (Greenwald et al., 1998); a diferença de tempo de reação entre as duas combinações é o efeito do TAI.",
            buildNote: "Implementado com flores e insetos: o procedimento padrão de sete etapas com um conjunto fixo de palavras em alemão, o escore D com correção de erros, e a ordem inicial e os lados balanceados na turma."
        },
        affect_misattribution: {
            title: "Procedimento de atribuição errônea de afeto (AMP)",
            description: "Uma imagem mostrada brevemente é seguida de um símbolo neutro, que é avaliado como agradável ou desagradável; a valência da imagem influencia o julgamento (Payne et al., 2005).",
            buildNote: "Implementado com 24 fotos do OASIS, um quadrado cinza como prime neutro e 68 símbolos abstratos próprios: 60 julgamentos, e as proporções de julgamentos agradáveis da turma depois de primes positivos, cinza e negativos."
        },
        oddball: {
            title: "Tarefa oddball",
            description: "Um alvo raro entre estímulos padrão frequentes; as respostas ao evento raro costumam ser mais lentas e erradas com mais frequência.",
            buildNote: "Implementado como versão comportamental de escolha entre duas opções, com duas formas, um quadrado e um losango, cada uma respondida com a sua própria tecla; em cada parte uma forma é rara, e na segunda parte é a outra, de modo que a mesma forma é comparada quando rara e quando frequente. Sem EEG (sem P300); o alongamento aparente de estímulos raros (o efeito oddball temporal) não foi implementado."
        },
        response_priming: {
            title: "Priming de resposta com setas",
            description: "Uma seta pequena aparece rapidamente antes de uma seta-alvo grande. A resposta à seta grande é mais rápida depois de uma seta pequena que aponta para o mesmo lado do que depois de uma que aponta para o lado oposto, muitas vezes mesmo quando um padrão de linhas torna a seta pequena difícil de ver.",
            buildNote: "Implementado com setas duplas e padrões de linhas próprios do Classperiment: setas pequenas visíveis, setas mascaradas com a seta grande aparecendo junto com o padrão e, de forma exploratória, depois dele, quando a diferença pode se inverter (efeito de compatibilidade negativa); uma parte curta de identificação mostra o quanto as setas pequenas estavam visíveis."
        },
        prior_entry: {
            title: "Prior entry (julgamentos de ordem temporal vs. de simultaneidade)",
            description: "Duas formas aparecem quase ao mesmo tempo, uma delas numa caixa que foi marcada brevemente pouco antes; a marcada tende a parecer vir primeiro.",
            buildNote: "A medida é feita com as mesmas apresentações de duas maneiras: qual forma veio primeiro (julgamento de ordem temporal) e se as duas vieram ao mesmo tempo (julgamento de simultaneidade); as duas medidas podem dar estimativas diferentes do deslocamento. Só visual; a marcação não prevê a ordem."
        },
        inattentional_blindness: {
            title: "Cegueira por desatenção",
            description: "Enquanto contam quantas vezes formas em movimento de uma cor tocam a borda de um campo, muitas pessoas não percebem um objeto inesperado bem à vista.",
            buildNote: "Implementado com formas em movimento próprias, com base na apresentação de Most et al. (2001): metade da turma conta as formas de uma cor, a outra metade as da outra cor, e a turma compara quantas pessoas de cada grupo perceberam o objeto."
        },
        change_blindness: {
            title: "Cegueira para mudanças (paradigma flicker)",
            description: "Uma cena se alterna com uma versão modificada (um objeto desaparece e reaparece), com ou sem uma breve tela cinza vazia entre elas; com a tela vazia, encontrar a mudança costuma levar muitos segundos, sem ela a mudança salta aos olhos na hora.",
            buildNote: "Implementado com doze cenas desenhadas por nós; mudanças em objetos centrais e em detalhes marginais são comparadas de forma descritiva."
        },
        psychological_refractory_period: {
            title: "Período refratário psicológico (PRP)",
            description: "Duas tarefas em rápida sucessão (uma forma, depois uma seta, cada uma respondida com uma das mãos); quanto menor o intervalo entre elas, mais lenta a resposta à segunda: o gargalo central do desempenho em dupla tarefa.",
            buildNote: "Implementado com duas tarefas visuais; uma versão com som não foi implementada."
        },
        posner_central_arrow: {
            title: "Pistas de Posner com seta central (atenção endógena)",
            description: "A tarefa de pistas de Posner com uma seta central no lugar da piscada periférica, para mostrar deslocamentos voluntários (endógenos) da atenção ao lado dos reflexos.",
            buildNote: "Implementado como configuração da tarefa de pistas de Posner (Tipo de pista: Central (seta)): a cruz vira uma seta que fica na tela até a resposta, há 64 tentativas e nenhuma neutra, e as instruções explicitam a regra. A piscada periférica continua sendo o padrão; sessões com a seta não entram nos rankings nem são comparadas com a piscada."
        },
        snarc: {
            title: "Efeito SNARC",
            description: "Julgamentos de paridade de dígitos com uma tecla à esquerda e outra à direita: em comparação com o outro lado, as respostas a números pequenos são mais rápidas à esquerda e as respostas a números grandes, à direita, como se os números estivessem numa linha mental.",
            buildNote: "Implementado com os dígitos 1–9 (sem o 5): 160 julgamentos em duas metades com os lados trocados (teclas F e J, ou dois polegares no celular), a inclinação SNARC por pessoa e como média da turma. Não se pergunta a mão dominante nem a direção de leitura."
        },
        redundant_target: {
            title: "Efeito do alvo redundante",
            description: "Reações simples a um ponto ou a dois pontos ao mesmo tempo; a resposta a dois pontos é um pouco mais rápida.",
            buildNote: "No catálogo como “Reação ao ponto”."
        },
        gabor_psychophysics: {
            title: "Padrões de Gabor (limiares de contraste e de orientação)",
            description: "Um procedimento psicofísico em escada com padrões de Gabor: o limiar de detecção ou de discriminação da turma.",
            buildNote: "Implementado com níveis fixos de contraste: seis contrastes nominais de imagem de 1 a 32%, 60 padrões breves inclinados para a esquerda ou para a direita, e a curva da turma de respostas certas com as linhas de 50% e de 75%. O limiar de orientação (ângulos pequenos com contraste bem visível) e uma escada adaptativa continuam em aberto."
        },
        visual_masking: {
            title: "Mascaramento visual",
            description: "Um alvo seguido de uma máscara com intervalos variados; o reconhecimento em função do intervalo.",
            buildNote: "Implementado como mascaramento retroativo por padrão: um T mostrado brevemente em quatro direções, uma máscara de linhas gerada pelo próprio programa no mesmo lugar, 0, 50 ou 150 ms depois do fim do T, e uma condição de controle sem máscara; a turma compara as identificações corretas. O mascaramento proativo e o metacontraste continuam em aberto."
        },
        line_bisection: {
            title: "Bissecção de linhas (pseudonegligência)",
            description: "Marcar o meio de linhas horizontais numa tela sensível ao toque; pessoas saudáveis erram um pouco para a esquerda.",
            buildNote: "Implementado como “Marcar o meio”: 24 linhas de três comprimentos em duas posições num campo fixo, marcadas com um clique ou toque (mouse, touchpad, caneta ou dedo), com o botão de início de cada linha alternando entre a esquerda e a direita; a turma vê o desvio com sinal de cada pessoa, em % do comprimento da linha, em torno da linha zero, a média da turma, os três comprimentos e a imprecisão absoluta. Uma versão para teclado (um controle deslizante com ponto de partida próprio) continua em aberto."
        },
        cancellation_task: {
            title: "Tarefa de cancelamento",
            description: "Encontrar todos os alvos entre distratores, tocando neles em vez de riscá-los; trajeto de busca e omissões como nos testes de negligência.",
            buildNote: "Implementado como “Riscar os círculos”: dois campos próprios, cada um com 60 círculos parecidos com anéis de Landolt (20 abertos em cima, como alvos), cada alvo e cada marcação tocados ou clicados uma vez, com as revisitas contadas à parte; a turma vê as proporções de alvos encontrados, as omissões à esquerda e à direita, o lado em que a busca começou e um mapa das células, e cada estudante vê o próprio trajeto de seleção numerado (não um trajeto do olhar). Sem folha clínica e sem normas. O Sensitive Neglect Test (Reinhart, Leonhard & Kerkhoff, 2016), uma variante mais difícil que ainda desafia estudantes, não está incluído."
        },
        rotation_error_by_angle: {
            title: "Rotação mental: taxa de erros por ângulo",
            description: "As tarefas de rotação informam o tempo de reação mediano por ângulo e a inclinação; a taxa de erros também deveria ser informada por ângulo.",
            buildNote: "As duas tarefas de rotação agora mostram os erros por ângulo na página de resultados, como gráfico abaixo da curva de TR no painel e no projetor, e por pessoa no CSV."
        },
        between_subjects: {
            title: "Delineamentos entre sujeitos",
            description: "Distribuição aleatória dos estudantes de uma sessão entre duas ou mais versões de uma tarefa, com a comparação dos grupos no painel.",
            buildNote: "A primeira tarefa a usar isso foi a de enquadramento (framing); o servidor também balanceia as versões do material e as ordens das outras tarefas novas."
        },
        digit_span_two_per_length: {
            title: "Span de dígitos: duas sequências por tamanho",
            description: "Uma opção para apresentar cada tamanho de sequência duas vezes, como no procedimento padrão do teste de span de dígitos."
        },
        results_by_device: {
            title: "Resultados juntos ou por aparelho",
            description: "O painel mostra os resultados da turma juntos ou separados para notebook/computador e celular, a partir de cinco participações válidas por grupo de aparelhos."
        },
        laptop_large_view: {
            title: "Mais espaço para as tarefas no notebook",
            description: "Instruções, área da tarefa e resultados usam a largura da tela do notebook.",
            buildNote: "Os tamanhos dos estímulos, as distâncias e os tempos de uma tarefa continuam fixos: eles definem o experimento, por isso não mudam de escala com a janela."
        },
        habituation_sensitisation: {
            title: "Habituação e sensibilização",
            description: "A parte em aberto do pedido sobre os fenômenos básicos de aprendizagem, implementada como medida comportamental sem aparelhos: o quanto uma forma irrelevante para a tarefa, na borda, torna mais lenta a resposta a uma pequena seta no meio.",
            buildNote: "A parte 1 repete a mesma forma (a turma vê a redução da lentificação, que também pode conter um ganho de antecipação temporal), a parte 2 traz uma forma nova em lugares novos (especificidade do estímulo), a parte 3 compara uma área grande com uma pequena, ambas inofensivas, antes da forma conhecida (exploratório; a tarefa não consegue separar desabituação de sensibilização). Sem medidas fisiológicas, sem sons, sem estímulo de sobressalto, e sem recuperação espontânea nem habituação de longo prazo."
        }
    }
}
