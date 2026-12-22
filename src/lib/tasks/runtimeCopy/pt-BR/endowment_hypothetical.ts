import { section, type TaskRuntimeCopyEntry } from "../types"

// Since v0.23 the interface texts of endowmentHypotheticalMaterials.ts come
// from here (the English variant's texts are the keys); the introduction, the
// object, the roles, the price prompt and the answers to choose from, the
// role question and the awareness question stay material
export default {
    instructions: section({
        "An object and its price": "Um objeto e seu preço"
    }),
    runner: section({
        "Drawing: an upright dark grey A5 notebook with a darker spine on the left and a light grey page edge on the right": "Desenho: um caderno A5 cinza-escuro, em pé, com a lombada mais escura à esquerda e a borda das páginas cinza-clara à direita",
        "Amount in euros": "Valor em euros",
        "Or choose an alternative answer:": "Ou escolha uma resposta alternativa:",
        "Please enter 0 to 1000 € or choose the matching alternative answer.": "Digite um valor de 0 a 1000 € ou escolha a resposta alternativa correspondente.",
        "Please enter a number with at most two decimal places and without a thousands separator.": "Digite um número com no máximo duas casas decimais e sem separador de milhar.",
        "After you press “Continue”, the answer can no longer be changed.": "Depois que você escolher “Continuar”, não dá mais para mudar a resposta.",
        "Your role": "Seu papel",
        "Thank you. This run ends here; no price is recorded.": "Agradecemos a sua participação. Esta rodada termina aqui; nenhum preço foi registrado.",
        "The object and your role": "O objeto e o seu papel",
        "A question about your role": "Uma pergunta sobre o seu papel",
        "Your price": "Seu preço",
        "One last question": "Uma última pergunta",
        "Continue": "Continuar",
        "Thank you. Your answers are saved.": "Agradecemos a sua participação. Suas respostas foram salvas."
    }),
    summary: section({
        "Drawing: an upright dark grey A5 notebook with a darker spine on the left and a light grey page edge on the right": "Desenho: um caderno A5 cinza-escuro, em pé, com a lombada mais escura à esquerda e a borda das páginas cinza-clara à direita",
        "Endowment effect: hypothetical valuations": "Efeito dotação: avaliações hipotéticas",
        "“My amount is above 1000 €”": "“Meu valor passa de 1000 €”",
        "“I would not give it up for any amount of money”": "“Eu não abriria mão dele por dinheiro nenhum”",
        "“I do not want to give an amount”": "“Não quero informar um valor”",
        "“I would not buy it” (a highest buying price of 0 €)": "“Eu não compraria” (maior preço de compra: 0 €)",
        "Your imagined role": "Seu papel imaginado",
        "Selling role: the lowest price at which you would give up the notebook (WTA, willingness to accept)": "Papel de quem vende: o menor preço pelo qual você abriria mão do caderno (WTA, disposição a aceitar)",
        "Buying role: the highest price you would pay for the notebook (WTP, willingness to pay)": "Papel de quem compra: o maior preço que você pagaria pelo caderno (WTP, disposição a pagar)",
        "Was it clear to you that the situation was only imagined?": "Ficou claro para você que a situação era só imaginada?",
        "not asked": "pergunta não feita",
        "This run follows an earlier run on this device. It is counted apart and is not part of the class results.": "Já houve uma rodada anterior neste aparelho. Esta rodada é contada à parte e não entra nos resultados da turma.",
        "The object": "O objeto",
        "You answered in the imagined selling role: ": "Você respondeu no papel imaginado de quem vende: ",
        "You answered in the imagined buying role: ": "Você respondeu no papel imaginado de quem compra: ",
        ". Neither your personal endowment effect nor a measure of your loss aversion can be determined from this.": ". Isso não permite determinar nem o seu efeito dotação pessoal nem uma medida da sua aversão à perda.",
        "Your imagined role was the selling role. The role question was answered differently twice, so this run contains no price. Neither your personal endowment effect nor a measure of your loss aversion can be determined from this.": "Seu papel imaginado era o de quem vende. A pergunta sobre o papel foi respondida duas vezes de forma diferente; por isso, esta rodada não tem preço. Isso não permite determinar nem o seu efeito dotação pessoal nem uma medida da sua aversão à perda.",
        "Your imagined role was the buying role. The role question was answered differently twice, so this run contains no price. Neither your personal endowment effect nor a measure of your loss aversion can be determined from this.": "Seu papel imaginado era o de quem compra. A pergunta sobre o papel foi respondida duas vezes de forma diferente; por isso, esta rodada não tem preço. Isso não permite determinar nem o seu efeito dotação pessoal nem uma medida da sua aversão à perda."
    })
} satisfies TaskRuntimeCopyEntry
