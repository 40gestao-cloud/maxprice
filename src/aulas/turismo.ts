// Aula de Turismo e Eventos. Três vendas do MaxTour: a diária da pousada, a trilha com guia e o jantar com show.
// O custo fixo entra em reais, dividido pelo que se vende no mês, como no simulador desta área.
// Os exemplos são outros nos casos de Treinar. Os números são conferidos em nichos.test.ts.
import type { Aula } from './tipos'

export const AULA_TURISMO: Aula = {
  nicho: 'turismo_eventos',
  titulo: 'Formação de preço em Turismo e Eventos',
  arquivo: 'maxprice-turismo.pptx',
  slides: [
    {
      tipo: 'capa',
      icone: 'mala',
      titulo: 'Quanto cobrar',
      destaque: 'em Turismo e Eventos',
      texto: 'Da diária ao ingresso, em três vendas',
      notas:
        'Abra perguntando: por que o mesmo quarto custa um preço em janeiro e outro em maio? E por que a van da excursão custa o mesmo com 5 ou com 15 pessoas? Anote as respostas no quadro e volte a elas no fim da aula.',
    },
    {
      tipo: 'roteiro',
      icone: 'mapa',
      titulo: 'O caminho da aula',
      texto: 'Toque em uma parte para ir direto a ela.',
      partes: [
        { icone: 'cafe', titulo: 'Custo da venda', texto: 'Do hóspede e do grupo' },
        { icone: 'casa', titulo: 'Custo fixo', texto: 'Quem paga o quarto vazio' },
        { icone: 'cartao', titulo: 'Impostos e taxas', texto: 'Cartão, site e indicação' },
        { icone: 'moedas', titulo: 'Lucro', texto: 'O que sobra no fim' },
        { icone: 'calculadora', titulo: 'A conta do preço', texto: 'Juntando tudo' },
        { icone: 'balanca', titulo: 'Decisões', texto: 'Desconto e grupo mínimo' },
      ],
      notas:
        'A aula rende três encontros. Sugestão: no primeiro, Custo da venda e Custo fixo; no segundo, Impostos e taxas e Lucro; no terceiro, A conta do preço e Decisões. Termine pedindo o preço de um passeio pela cidade, com roteiro e grupo mínimo.',
    },
    {
      tipo: 'partes',
      icone: 'etiqueta',
      titulo: 'O que cabe dentro de um preço',
      texto: 'Diária de casal na pousada do MaxTour, a R$\u00a0200,00',
      partes: [
        { parte: 'custo', rotulo: 'Custo', valor: 'R$\u00a060,00', percentual: 30 },
        { parte: 'taxas', rotulo: 'Impostos e taxas', valor: 'R$\u00a020,00', percentual: 10 },
        { parte: 'custo_fixo', rotulo: 'Custo fixo', valor: 'R$\u00a080,00', percentual: 40 },
        { parte: 'lucro', rotulo: 'Lucro', valor: 'R$\u00a040,00', percentual: 20 },
      ],
      lembre: 'Na hospedagem, o maior gasto é manter a casa aberta.',
      notas:
        'Este é o mapa da aula. Antes de mostrar os valores, pergunte: o que pesa mais na diária, o café da manhã ou o aluguel do prédio? A turma costuma apostar no café. Cada parte da barra será explicada, e o preço será calculado passo a passo.',
    },
    {
      tipo: 'cartoes',
      icone: 'mala',
      titulo: 'Três vendas, três jeitos',
      texto: 'Vamos acompanhar cada uma até o preço.',
      cartoes: [
        {
          icone: 'cama',
          titulo: 'Diária',
          cena: 'diaria',
          texto: 'Quarto de casal, com café da manhã.',
        },
        {
          icone: 'trilha',
          titulo: 'Trilha',
          cena: 'trilha',
          texto: 'Um dia na serra, com van, guia e lanche.',
        },
        {
          icone: 'microfone',
          titulo: 'Jantar com show',
          cena: 'jantar',
          texto: 'Ingresso para uma noite, com 100 lugares vendidos.',
        },
      ],
      notas:
        'As três vendem lugar com data marcada. Compare com a loja: a camiseta que não saiu hoje sai amanhã; o quarto vazio desta noite não se vende nunca mais. Pergunte à turma outros exemplos: poltrona de avião, cadeira de cinema, vaga em curso.',
    },

    // ---------- custo da venda ----------
    {
      tipo: 'conceito',
      parte: 'Custo da venda',
      icone: 'cafe',
      titulo: 'O que é custo nesta área',
      definicao: 'O que você gasta para receber aquele hóspede ou aquele grupo.',
      exemplos: [
        {
          icone: 'cama',
          titulo: 'Diária',
          texto: 'Café da manhã, sabonete, limpeza e lavanderia.',
        },
        {
          icone: 'trilha',
          titulo: 'Trilha',
          texto: 'Van, guia, lanche e seguro de cada pessoa.',
        },
        {
          icone: 'microfone',
          titulo: 'Jantar com show',
          texto: 'Salão, músicos, som e a comida de cada um.',
        },
      ],
      lembre: 'Sem hóspede e sem grupo, este gasto não existe.',
      notas:
        'Primeira parte. Pergunte o que a pousada gasta a mais quando chega um casal. Anote: café, sabonete, água quente, lavagem do lençol. O aluguel e o salário da recepção ficam de fora: eles existem com a pousada vazia e entram na próxima parte.',
    },
    {
      tipo: 'conta',
      parte: 'Custo da venda',
      icone: 'cama',
      titulo: 'Quanto custa receber o casal',
      texto: 'Por diária, com dois hóspedes no quarto',
      linhas: [
        { rotulo: 'Café e sabonete: 2 × R$\u00a015,00', valor: 'R$\u00a030,00' },
        { rotulo: 'Limpeza e lavanderia', valor: 'R$\u00a030,00' },
      ],
      total: { rotulo: 'Custo da diária', valor: 'R$\u00a060,00' },
      lembre: 'O café é por pessoa. A limpeza é por quarto.',
      notas:
        'Dois tipos de gasto na mesma diária: um cresce com o número de hóspedes, o outro não. Com três pessoas, o café vai a R$\u00a045,00 e a limpeza continua em R$\u00a030,00. Se a pousada troca a roupa de cama só na saída, divida essa lavagem pelas noites da reserva.',
    },
    {
      tipo: 'quadro',
      parte: 'Custo da venda',
      icone: 'pessoas',
      titulo: 'Gasto do grupo e gasto de cada um',
      texto: 'Na trilha, a van e o guia custam o mesmo com qualquer grupo.',
      colunas: ['5 pessoas', '10 pessoas', '15 pessoas'],
      linhas: [
        { rotulo: 'Van e guia', valores: ['R$\u00a0600,00', 'R$\u00a0600,00', 'R$\u00a0600,00'] },
        {
          rotulo: 'Parte de cada um',
          valores: ['R$\u00a0120,00', 'R$\u00a060,00', 'R$\u00a040,00'],
        },
        { rotulo: 'Lanche e seguro', valores: ['R$\u00a015,00', 'R$\u00a015,00', 'R$\u00a015,00'] },
        {
          rotulo: 'Custo por pessoa',
          valores: ['R$\u00a0135,00', 'R$\u00a075,00', 'R$\u00a055,00'],
          destaque: 'total',
        },
      ],
      lembre: 'Grupo menor, custo maior para cada pessoa.',
      notas:
        'Van R$\u00a0360,00 e guia R$\u00a0240,00: R$\u00a0600,00 por saída. Peça que a turma calcule a coluna de 20 pessoas: R$\u00a030,00 + R$\u00a015,00 = R$\u00a045,00. Pergunte: o preço deve ser calculado com quantas pessoas? A resposta vem na próxima parte: com as que você espera vender.',
    },
    {
      tipo: 'quadro',
      parte: 'Custo da venda',
      icone: 'mala',
      titulo: 'O custo nas três vendas',
      texto: 'Trilha com 15 pagantes e jantar com 100',
      colunas: ['Diária', 'Trilha', 'Jantar'],
      linhas: [
        {
          rotulo: 'Do quarto ou grupo',
          valores: ['R$\u00a030,00', 'R$\u00a0600,00', 'R$\u00a04.000,00'],
        },
        { rotulo: 'Dividido', valores: ['R$\u00a030,00', 'R$\u00a040,00', 'R$\u00a040,00'] },
        { rotulo: 'De cada pessoa', valores: ['R$\u00a030,00', 'R$\u00a015,00', 'R$\u00a060,00'] },
        {
          rotulo: 'Custo',
          valores: ['R$\u00a060,00', 'R$\u00a055,00', 'R$\u00a0100,00'],
          destaque: 'total',
        },
      ],
      lembre: 'Convidado não paga: divida só pelos pagantes.',
      notas:
        'Jantar: salão, músicos e som somam R$\u00a04.000,00, divididos por 100 ingressos. A comida custa R$\u00a060,00 por pessoa. Na diária, os R$\u00a030,00 de cada pessoa são os dois cafés da manhã do casal. Discuta o caso do convidado: ele come, então o prato dele é pago pelos outros ingressos.',
    },
    {
      tipo: 'desafio',
      parte: 'Custo da venda',
      icone: 'lapis',
      titulo: 'Sua vez: o custo do city tour',
      texto: 'Uma tarde no centro histórico, com van e guia.',
      dados: [
        { rotulo: 'Pagantes', valor: '20 pessoas' },
        { rotulo: 'Van', valor: 'R$\u00a0400,00' },
        { rotulo: 'Guia', valor: 'R$\u00a0200,00' },
        { rotulo: 'Entrada do museu', valor: 'R$\u00a015,00' },
      ],
      pergunta: 'Quanto custa cada vaga?',
      resposta: {
        linhas: [
          { rotulo: 'R$\u00a0600,00 ÷ 20', valor: 'R$\u00a030,00' },
          { rotulo: 'Entrada do museu', valor: 'R$\u00a015,00' },
        ],
        total: { rotulo: 'Custo', valor: 'R$\u00a045,00' },
      },
      notas:
        'Dê cinco minutos, em duplas. Erros esperados: somar tudo sem dividir (R$\u00a0615,00) ou dividir também a entrada do museu (R$\u00a030,75). Para quem terminar antes: e se só 12 pessoas comprarem? (R$\u00a065,00.)',
    },

    // ---------- custo fixo e lotação ----------
    {
      tipo: 'conceito',
      parte: 'Custo fixo',
      icone: 'casa',
      titulo: 'O que é custo fixo',
      definicao: 'Contas do mês que chegam mesmo sem nenhuma reserva.',
      exemplos: [
        {
          icone: 'cama',
          titulo: 'Na pousada',
          texto: 'Aluguel, recepção, internet e manutenção.',
        },
        {
          icone: 'van',
          titulo: 'Na agência de passeios',
          texto: 'Sala, site, divulgação e contador.',
        },
        {
          icone: 'microfone',
          titulo: 'Na produtora',
          texto: 'Escritório, salários e celular da equipe.',
        },
      ],
      lembre: 'O quarto fica vazio, mas a conta de luz chega.',
      duvida: {
        pergunta: 'A van da trilha é custo fixo?',
        resposta: [
          'Não é custo fixo do mês: sem trilha marcada, ninguém aluga a van. Ela é um gasto daquela saída.',
          'Mas, dentro da saída, a van custa o mesmo com 5 ou com 15 pessoas. Por isso dividimos os R$\u00a0600,00 da van e do guia pelos pagantes.',
          'Teste rápido: se nenhum cliente aparecesse no mês, esse gasto continuaria? Se continua, é custo fixo do mês.',
        ],
      },
      notas:
        'Segunda parte. Pergunte: quais contas a pousada paga em maio, com metade dos quartos vazios? Aluguel, recepção, internet, jardim, piscina. Os músicos do show são outro caso: só recebem se houver show. Quem tem banda contratada por mês coloca esse salário no custo fixo.',
    },
    {
      tipo: 'conceito',
      parte: 'Custo fixo',
      icone: 'calendario',
      titulo: 'O que é ocupação',
      definicao: 'De cada 100 diárias possíveis, quantas foram vendidas.',
      exemplos: [
        {
          icone: 'casa',
          titulo: 'O que cabe',
          texto: '8 quartos × 30 dias = 240 diárias possíveis no mês.',
        },
        {
          icone: 'cama',
          titulo: 'O que se vende',
          texto: 'Na média do ano, a pousada vende 120 delas.',
        },
        {
          icone: 'porcentagem',
          titulo: 'A ocupação',
          texto: '120 ÷ 240 = 0,50, ou 50% de ocupação.',
        },
      ],
      lembre: 'Diária que não foi vendida hoje não volta amanhã.',
      duvida: {
        pergunta: 'Por que usar a média do ano, e não o mês cheio?',
        resposta: [
          'O preço precisa pagar as contas do ano inteiro. Quem calcula com o mês de férias, a 80%, não cobre os meses parados.',
          'Some as diárias vendidas nos 12 meses e divida pelas possíveis. Pousada nova pode pesquisar a média da cidade.',
        ],
      },
      notas:
        'No passeio e no evento, a ideia é a mesma: pagantes esperados, e não lugares que cabem. A van leva 18, mas a trilha costuma sair com 15. O salão comporta 130, mas a venda esperada é de 100. Peça que a turma estime a ocupação de uma pousada conhecida em julho e em maio.',
    },
    {
      tipo: 'conta',
      parte: 'Custo fixo',
      icone: 'casa',
      titulo: 'Quanto custa manter a pousada',
      texto: 'As contas do mês e as 120 diárias vendidas',
      linhas: [
        { rotulo: 'Aluguel', valor: 'R$\u00a03.600,00' },
        { rotulo: 'Recepção, com encargos', valor: 'R$\u00a03.400,00' },
        { rotulo: 'Energia, água e internet', valor: 'R$\u00a01.400,00' },
        { rotulo: 'Manutenção e contador', valor: 'R$\u00a01.200,00' },
      ],
      total: { rotulo: 'Custo fixo do mês', valor: 'R$\u00a09.600,00' },
      formula: {
        a: { nome: 'Custo fixo', valor: 'R$\u00a09.600,00' },
        sinal: '÷',
        b: { nome: 'Diárias vendidas', valor: '120' },
        resultado: { nome: 'Em cada diária', valor: 'R$\u00a080,00' },
      },
      notas:
        'Os valores são didáticos. Repare: cada diária leva R$\u00a080,00 de custo fixo e R$\u00a060,00 de custo. É o contrário da loja, em que a mercadoria pesa mais. Pergunte o que acontece com os R$\u00a080,00 se a pousada vender mais diárias: é o assunto dos próximos slides.',
    },
    {
      tipo: 'comparar',
      parte: 'Custo fixo',
      icone: 'alerta',
      titulo: 'O erro de contar a casa cheia',
      lados: [
        {
          titulo: 'Diárias possíveis',
          marca: 'errado',
          linhas: [
            { rotulo: 'Custo fixo', valor: 'R$\u00a09.600,00' },
            { rotulo: 'Dividido por', valor: '240 diárias' },
          ],
          total: { rotulo: 'Em cada uma', valor: 'R$\u00a040,00' },
        },
        {
          titulo: 'Diárias vendidas',
          marca: 'certo',
          linhas: [
            { rotulo: 'Custo fixo', valor: 'R$\u00a09.600,00' },
            { rotulo: 'Dividido por', valor: '120 diárias' },
          ],
          total: { rotulo: 'Em cada uma', valor: 'R$\u00a080,00' },
        },
      ],
      lembre: 'Com R$\u00a040,00 em cada diária, faltariam R$\u00a04.800,00 no mês.',
      notas:
        '120 diárias vendidas × R$\u00a040,00 = R$\u00a04.800,00, e as contas somam R$\u00a09.600,00. Este é o erro mais caro da área, porque o preço parece ótimo e a pousada fecha no vermelho. No evento, é dividir o salão pelos lugares, e não pelos ingressos que se espera vender.',
    },
    {
      tipo: 'quadro',
      parte: 'Custo fixo',
      icone: 'queda',
      titulo: 'Alta e baixa temporada',
      texto: 'O custo fixo continua em R$\u00a09.600,00.',
      colunas: ['Ocupação', 'Diárias', 'Cada uma'],
      linhas: [
        { rotulo: 'Férias', valores: ['80%', '192', 'R$\u00a050,00'] },
        { rotulo: 'Média do ano', valores: ['50%', '120', 'R$\u00a080,00'] },
        { rotulo: 'Mês parado', valores: ['40%', '96', 'R$\u00a0100,00'] },
      ],
      lembre: 'No mês parado, o lucro da diária cai de R$\u00a040,00 para R$\u00a020,00.',
      notas:
        'Com o preço de R$\u00a0200,00, os R$\u00a020,00 a mais de custo fixo saem do lucro. Nas férias, sobram R$\u00a030,00 a mais. É por isso que os preços mudam com a temporada. Pergunte: o que atrai hóspede no mês parado? Grupos, empresas, cursos, festa da cidade, pacote com passeio.',
    },
    {
      tipo: 'quadro',
      parte: 'Custo fixo',
      icone: 'mala',
      titulo: 'O custo fixo nas três vendas',
      texto: 'O que cada negócio paga no mês, dividido pelo que vende',
      colunas: ['Diária', 'Trilha', 'Jantar'],
      linhas: [
        {
          rotulo: 'Contas do mês',
          valores: ['R$\u00a09.600,00', 'R$\u00a02.400,00', 'R$\u00a01.600,00'],
        },
        { rotulo: 'Vendas no mês', valores: ['120 diárias', '8 × 15 vagas', '2 × 100'] },
        { rotulo: 'Total vendido', valores: ['120', '120', '200'] },
        {
          rotulo: 'Em cada venda',
          valores: ['R$\u00a080,00', 'R$\u00a020,00', 'R$\u00a08,00'],
          destaque: 'total',
        },
      ],
      lembre: 'Conte as saídas do mês e os pagantes de cada uma.',
      notas:
        'A agência de passeios faz 8 trilhas por mês, com 15 pagantes: R$\u00a02.400,00 ÷ 120 = R$\u00a020,00. A produtora faz 2 jantares, com 100 ingressos: R$\u00a01.600,00 ÷ 200 = R$\u00a08,00. Peça que a turma refaça a trilha com 4 saídas no mês: R$\u00a040,00 por pessoa.',
    },
    {
      tipo: 'classificar',
      parte: 'Custo fixo',
      icone: 'pergunta',
      titulo: 'Onde entra cada gasto?',
      texto: 'Toque em cada um para ver a resposta.',
      opcoes: ['Custo', 'Impostos e taxas', 'Custo fixo'],
      itens: [
        { nome: 'Café da manhã', resposta: 0, icone: 'cafe' },
        { nome: 'Aluguel da pousada', resposta: 2, icone: 'casa' },
        { nome: 'Comissão do site', resposta: 1, icone: 'internet' },
        { nome: 'Van da trilha', resposta: 0, icone: 'van' },
        { nome: 'Taxa do cartão', resposta: 1, icone: 'cartao' },
        { nome: 'Salário da recepção', resposta: 2, icone: 'pessoas' },
      ],
      notas:
        'Peça que a turma responda antes de revelar. Custo: café e van. Impostos e taxas: comissão do site e cartão. Custo fixo: aluguel e recepção. Discuta: se a agência compra a própria van, o seguro e a parcela viram custo fixo, e o combustível continua sendo custo da saída.',
    },

    // ---------- impostos e taxas ----------
    {
      tipo: 'conceito',
      parte: 'Impostos e taxas',
      icone: 'cartao',
      titulo: 'O que são impostos e taxas',
      texto: 'Exemplos em uma diária de R$\u00a0200,00',
      definicao: 'Gastos que só existem quando a venda acontece, em percentual do preço.',
      exemplos: [
        {
          icone: 'recibo',
          titulo: 'Imposto da nota',
          texto: 'A 6%, são R$\u00a012,00 que a pousada repassa ao governo.',
        },
        {
          icone: 'cartao',
          titulo: 'Taxa do cartão',
          texto: 'A 4%, são R$\u00a08,00 que ficam com a maquininha.',
        },
        {
          icone: 'conversa',
          titulo: 'Indicação',
          texto: 'A 10%, seriam R$\u00a020,00 para a agência que trouxe o casal.',
        },
      ],
      lembre: 'Sem reserva, nada disso é cobrado.',
      duvida: {
        pergunta: 'Por que o imposto é calculado sobre o preço, e não sobre o custo?',
        resposta: [
          'O governo e a maquininha cobram sobre o valor que o hóspede paga, porque esse é o valor da venda. Ninguém pergunta quanto o quarto custou para a pousada.',
          'A R$\u00a0200,00, 6% de imposto são R$\u00a012,00 e 4% de cartão são R$\u00a08,00. Nas férias, a R$\u00a0300,00, a pousada pagaria mais: R$\u00a018,00 e R$\u00a012,00.',
          'Por isso esses percentuais entram no markup divisor, e não somados ao custo.',
        ],
      },
      notas:
        'Terceira parte. Os percentuais são didáticos: o imposto real depende da atividade e do regime da empresa, e quem confirma é o contador. No MEI, o imposto é um valor fixo por mês (DAS) e entra no custo fixo. Os exemplos usam 6% de imposto e 4% de cartão, sem indicação: 10%.',
    },
    {
      tipo: 'comparar',
      parte: 'Impostos e taxas',
      icone: 'internet',
      titulo: 'A mesma diária, direto e pelo site',
      texto: 'O site cobra 18% e já cuida do cartão.',
      lados: [
        {
          titulo: 'Reserva direta',
          linhas: [
            { rotulo: 'Preço', valor: 'R$\u00a0200,00' },
            { rotulo: 'Imposto e cartão', valor: 'R$\u00a020,00' },
            { rotulo: 'Custo com fixo', valor: 'R$\u00a0140,00' },
          ],
          total: { rotulo: 'Lucro', valor: 'R$\u00a040,00' },
        },
        {
          titulo: 'Pelo site',
          linhas: [
            { rotulo: 'Preço', valor: 'R$\u00a0200,00' },
            { rotulo: 'Imposto e site', valor: 'R$\u00a048,00' },
            { rotulo: 'Custo com fixo', valor: 'R$\u00a0140,00' },
          ],
          total: { rotulo: 'Lucro', valor: 'R$\u00a012,00' },
        },
      ],
      lembre: 'Para manter 20% de lucro no site, a diária sobe para R$\u00a0250,00.',
      notas:
        'Pelo site, saem 6% de imposto e 18% de comissão: R$\u00a048,00. Para manter 20% de lucro: 1 − 0,44 = 0,56, e R$\u00a0140,00 ÷ 0,56 = R$\u00a0250,00. A comissão é um exemplo: cada site tem a sua, no contrato. O site também traz hóspede que não viria sozinho. Discuta: que vantagem oferecer a quem volta e reserva direto?',
    },

    // ---------- lucro ----------
    {
      tipo: 'conceito',
      parte: 'Lucro',
      icone: 'moedas',
      titulo: 'O que é lucro',
      definicao: 'O que sobra da venda depois de pagar todo o resto.',
      exemplos: [
        {
          icone: 'cama',
          titulo: 'Diária de R$\u00a0200,00',
          texto: 'Sobram R$\u00a040,00: 20% do preço.',
        },
        {
          icone: 'trilha',
          titulo: 'Trilha de R$\u00a0100,00',
          texto: 'Sobram R$\u00a015,00: 15% do preço.',
        },
        {
          icone: 'microfone',
          titulo: 'Jantar de R$\u00a0150,00',
          texto: 'Sobram R$\u00a027,00: 18% do preço.',
        },
      ],
      lembre: 'O salário do dono não é lucro: entra no custo fixo.',
      notas:
        'Quarta parte. O lucro reforma os quartos, troca o colchão, guarda dinheiro para o mês parado e cobre o passeio cancelado pela chuva. O percentual é uma decisão: depende da procura, da experiência e do risco. Pergunte: evento ao ar livre pede lucro maior ou menor? O risco de chuva costuma pedir uma reserva maior.',
    },
    {
      tipo: 'conta',
      parte: 'Lucro',
      icone: 'cofre',
      titulo: 'Vendeu R$\u00a024.000,00. Ganhou quanto?',
      texto: 'Um mês da pousada, com 120 diárias de R$\u00a0200,00',
      linhas: [
        { rotulo: 'Vendas do mês', valor: 'R$\u00a024.000,00' },
        { rotulo: 'Café, limpeza e lavanderia', valor: '− R$\u00a07.200,00' },
        { rotulo: 'Impostos e taxas', valor: '− R$\u00a02.400,00' },
        { rotulo: 'Custo fixo', valor: '− R$\u00a09.600,00' },
      ],
      total: { rotulo: 'Lucro', valor: 'R$\u00a04.800,00' },
      lembre: 'Faturar não é lucrar: de cada R$\u00a0100,00, sobram R$\u00a020,00.',
      notas:
        '120 × R$\u00a060,00 = R$\u00a07.200,00 de custo. O custo fixo fecha exatamente em R$\u00a09.600,00 porque foi dividido pelas diárias vendidas. Se fosse dividido pelas 240 possíveis, o preço seria menor, e o mês não fecharia.',
    },
    {
      tipo: 'quadro',
      parte: 'Lucro',
      icone: 'crescer',
      titulo: 'Lucro da venda e lucro do mês',
      texto: 'Quem ganha mais em cada venda não é quem ganha mais no mês.',
      colunas: ['Diária', 'Trilha', 'Jantar'],
      linhas: [
        { rotulo: 'Lucro da venda', valores: ['R$\u00a040,00', 'R$\u00a015,00', 'R$\u00a027,00'] },
        { rotulo: 'Vendas no mês', valores: ['120', '120', '200'] },
        {
          rotulo: 'Lucro no mês',
          valores: ['R$\u00a04.800,00', 'R$\u00a01.800,00', 'R$\u00a05.400,00'],
          destaque: 'lucro',
        },
      ],
      lembre: 'Olhe sempre os dois: o ganho e quantas vezes ele se repete.',
      notas:
        'O jantar lucra menos que a diária em cada venda, mas vende 200 ingressos. Também é o de maior risco: são só duas noites no mês, e uma chuva pode levar metade do resultado. Pergunte: o que a pousada e a trilha podem vender juntas? Um pacote de fim de semana enche as duas.',
    },

    // ---------- a conta ----------
    {
      tipo: 'passos',
      parte: 'A conta do preço',
      icone: 'calculadora',
      titulo: 'O preço em três passos',
      texto: 'Diária: imposto 6%, cartão 4%, lucro 20%',
      passos: [
        {
          rotulo: 'Some custo e custo fixo',
          valor: 'R$\u00a060,00 + R$\u00a080,00 = R$\u00a0140,00',
          duvida: {
            pergunta: 'Por que o custo fixo entra em reais, e não em percentual?',
            resposta: [
              'As contas do mês, divididas pelas diárias vendidas, já dão um valor em reais: R$\u00a080,00 em cada diária.',
              'Esse valor não muda com o preço: nas férias ou no mês parado, o aluguel é o mesmo. Por isso ele se soma ao custo: R$\u00a060,00 + R$\u00a080,00 = R$\u00a0140,00.',
            ],
          },
        },
        {
          rotulo: 'Some os percentuais e tire de 1',
          valor: '1 − 0,30 = 0,70',
          duvida: {
            pergunta: 'O que é o markup divisor? E por que 1?',
            resposta: [
              'Imposto 6%, cartão 4% e lucro 20% somam 30%: de cada diária, 30% já têm dono. Para fazer a conta, 30% vira 30 ÷ 100 = 0,30.',
              'O 1 é o preço inteiro, os 100%. 1 − 0,30 = 0,70: só 70% do preço sobram para pagar o custo e o custo fixo. Esse 0,70 é o markup divisor.',
            ],
          },
        },
        {
          rotulo: 'Divida pelo markup divisor',
          valor: 'R$\u00a0140,00 ÷ 0,70',
          duvida: {
            pergunta: 'Por que dividir, e não multiplicar?',
            resposta: [
              'Os R$\u00a0140,00 precisam caber nos 70% que sobram. Então R$\u00a0140,00 são 70% do preço.',
              'Pela regra de três: se 70% são R$\u00a0140,00, 10% são R$\u00a020,00 e 100% são R$\u00a0200,00. Dividir por 0,70 faz essa conta de uma vez.',
              'Na calculadora: 140 ÷ 0,7 = 200.',
            ],
          },
        },
      ],
      formula: {
        a: { nome: 'Custo com fixo', valor: 'R$\u00a0140,00' },
        sinal: '÷',
        b: { nome: 'Markup divisor', valor: '0,70' },
        resultado: { nome: 'Preço', valor: 'R$\u00a0200,00' },
      },
      notas:
        'Quinta parte, o centro da aula. Até aqui a turma viu cada pedaço do preço separado. Agora eles se juntam numa conta só. Peça que tenham papel e calculadora à mão. Se 70% do preço são R$\u00a0140,00, 10% são R$\u00a020,00 e 100% são R$\u00a0200,00. Faça a conta no quadro com a turma antes de mostrar a divisão.',
    },
    {
      tipo: 'quadro',
      parte: 'A conta do preço',
      icone: 'mala',
      titulo: 'A mesma conta nas três vendas',
      colunas: ['Diária', 'Trilha', 'Jantar'],
      linhas: [
        { rotulo: 'Custo', valores: ['R$\u00a060,00', 'R$\u00a055,00', 'R$\u00a0100,00'] },
        { rotulo: 'Custo fixo', valores: ['R$\u00a080,00', 'R$\u00a020,00', 'R$\u00a08,00'] },
        { rotulo: 'Impostos e taxas', valores: ['10%', '10%', '10%'] },
        { rotulo: 'Lucro', valores: ['20%', '15%', '18%'] },
        { rotulo: 'Divisor', valores: ['0,70', '0,75', '0,72'] },
        {
          rotulo: 'Preço',
          valores: ['R$\u00a0200,00', 'R$\u00a0100,00', 'R$\u00a0150,00'],
          destaque: 'total',
        },
      ],
      lembre: 'Primeiro a lotação, depois os percentuais.',
      notas:
        'Divida a turma em três grupos, um por venda. Cada grupo calcula a soma dos custos, o divisor e o preço antes de você mostrar. Trilha: R$\u00a075,00 ÷ 0,75. Jantar: R$\u00a0108,00 ÷ 0,72. Depois troquem: um grupo confere o do outro com a prova real.',
    },
    {
      tipo: 'comparar',
      parte: 'A conta do preço',
      icone: 'alerta',
      titulo: 'O erro mais comum: somar no custo',
      lados: [
        {
          titulo: 'Custo + 30%',
          marca: 'errado',
          linhas: [
            { rotulo: 'Preço', valor: 'R$\u00a0182,00' },
            { rotulo: 'Custo com fixo', valor: 'R$\u00a0140,00' },
            { rotulo: 'Impostos e taxas', valor: 'R$\u00a018,20' },
          ],
          total: { rotulo: 'Lucro', valor: 'R$\u00a023,80' },
          duvida: {
            pergunta: 'Por que somar 30% ao custo dá errado?',
            resposta: [
              'R$\u00a0140,00 + 30% = R$\u00a0182,00. Parece certo, mas os 30% foram calculados sobre o custo, e quem paga imposto, taxa e lucro é o preço cobrado do hóspede.',
              'Cobrando R$\u00a0182,00, saem R$\u00a018,20 de impostos e taxas. Do lucro de R$\u00a040,00 que você queria, sobram R$\u00a023,80.',
            ],
          },
        },
        {
          titulo: 'Custo ÷ 0,70',
          marca: 'certo',
          linhas: [
            { rotulo: 'Preço', valor: 'R$\u00a0200,00' },
            { rotulo: 'Custo com fixo', valor: 'R$\u00a0140,00' },
            { rotulo: 'Impostos e taxas', valor: 'R$\u00a020,00' },
          ],
          total: { rotulo: 'Lucro', valor: 'R$\u00a040,00' },
          duvida: {
            pergunta: 'Como saber que R$\u00a0200,00 está certo?',
            resposta: [
              'Faça a prova real, que é a conta de volta, sempre sobre o preço: 10% de R$\u00a0200,00 são R$\u00a020,00 de impostos e taxas.',
              'R$\u00a0200,00 − R$\u00a0140,00 − R$\u00a020,00 = R$\u00a040,00 de lucro, que são exatamente os 20% de R$\u00a0200,00.',
            ],
          },
        },
      ],
      lembre: 'Os percentuais são cobrados sobre o preço, não sobre o custo.',
      notas:
        'Este é o ponto central da aula. O lucro esperado era R$\u00a040,00 e sobram R$\u00a023,80. Em 120 diárias, a diferença passa de R$\u00a01.900,00 no mês. Repita com a trilha: R$\u00a075,00 + 25% = R$\u00a093,75, e o lucro cai de R$\u00a015,00 para R$\u00a09,37. Peça a prova do jantar: R$\u00a0150,00 − R$\u00a0108,00 − R$\u00a015,00 = R$\u00a027,00, que são 18% de R$\u00a0150,00.',
    },
    {
      tipo: 'comparar',
      parte: 'A conta do preço',
      icone: 'balanca',
      titulo: 'Margem e markup são diferentes',
      texto: 'A mesma diária, vista de dois lados',
      lados: [
        {
          titulo: 'Margem',
          linhas: [
            { rotulo: 'Compara', valor: 'lucro com preço' },
            { rotulo: 'Conta', valor: 'R$\u00a040,00 ÷ R$\u00a0200,00' },
          ],
          total: { rotulo: 'Do preço, é lucro', valor: '20%' },
          duvida: {
            pergunta: 'O que é margem?',
            resposta: [
              'Margem é a parte do preço cobrado que fica com você como lucro. A conta é lucro ÷ preço.',
              'R$\u00a040,00 ÷ R$\u00a0200,00 = 0,20, ou seja, 20%. De cada R$\u00a0100,00 que entram no caixa, R$\u00a020,00 são lucro.',
              'É a margem que responde à pergunta "quanto eu ganho?".',
            ],
          },
        },
        {
          titulo: 'Markup',
          linhas: [
            { rotulo: 'Compara', valor: 'preço com custo' },
            { rotulo: 'Conta', valor: 'R$\u00a060,00 ÷ R$\u00a0140,00' },
          ],
          total: { rotulo: 'Acima do custo', valor: '42,86%' },
          duvida: {
            pergunta: 'O que é markup?',
            resposta: [
              'Markup é quanto o preço está acima do custo. A conta é (preço − custo) ÷ custo.',
              'R$\u00a0200,00 − R$\u00a0140,00 = R$\u00a060,00 acima do custo com fixo, e R$\u00a060,00 ÷ R$\u00a0140,00 = 42,86%. Mas desses R$\u00a060,00 ainda saem R$\u00a020,00 de impostos e taxas: não é tudo lucro.',
              'Há quem fale em markup multiplicador: 1 ÷ 0,70 ≈ 1,43. Multiplicar o custo por ele ou dividir por 0,70 leva ao mesmo preço, a não ser pelo arredondamento.',
            ],
          },
        },
      ],
      lembre: 'Quem diz "ganho 43%" ganha, na verdade, 20% do preço.',
      notas:
        'R$\u00a060,00 é a diferença entre o preço e o custo com o custo fixo. Dela ainda saem R$\u00a020,00 de impostos e taxas. Ao conversar com um sócio ou com uma agência, pergunte sempre: esse percentual é sobre o custo ou sobre o preço?',
    },
    {
      tipo: 'desafio',
      parte: 'A conta do preço',
      icone: 'lapis',
      titulo: 'Sua vez: o preço do city tour',
      texto: 'O passeio do exercício anterior, agora com o preço',
      dados: [
        { rotulo: 'Custo por vaga', valor: 'R$\u00a045,00' },
        { rotulo: 'Custo fixo da saída', valor: 'R$\u00a0300,00' },
        { rotulo: 'Pagantes', valor: '20 pessoas' },
        { rotulo: 'Impostos e taxas', valor: '10%' },
        { rotulo: 'Lucro desejado', valor: '15%' },
      ],
      pergunta: 'Qual é o preço? E quanto sobra de lucro?',
      resposta: {
        linhas: [
          { rotulo: 'Custo com fixo', valor: 'R$\u00a060,00' },
          { rotulo: 'Divisor', valor: '0,75' },
          { rotulo: 'Preço', valor: 'R$\u00a080,00' },
        ],
        total: { rotulo: 'Lucro', valor: 'R$\u00a012,00' },
      },
      notas:
        'R$\u00a0300,00 ÷ 20 = R$\u00a015,00 de custo fixo por vaga. Peça a prova real: R$\u00a080,00 − R$\u00a060,00 − R$\u00a08,00 = R$\u00a012,00, que são 15% de R$\u00a080,00. Quem chegar a R$\u00a0460,00 esqueceu de dividir o custo fixo da saída. Quem chegar a R$\u00a075,00 somou 25% ao custo.',
    },

    // ---------- decisões ----------
    {
      tipo: 'tabela',
      parte: 'Decisões',
      icone: 'porcentagem',
      titulo: 'Quanto custa dar desconto',
      texto: 'Na diária de R$\u00a0200,00, com a mesma ocupação',
      colunas: ['Desconto', 'Preço', 'Resultado'],
      linhas: [
        {
          celulas: ['Sem desconto', 'R$\u00a0200,00', 'Lucro de R$\u00a040,00'],
          situacao: 'lucro',
        },
        { celulas: ['10%', 'R$\u00a0180,00', 'Lucro de R$\u00a022,00'], situacao: 'lucro' },
        { celulas: ['20%', 'R$\u00a0160,00', 'Lucro de R$\u00a04,00'], situacao: 'lucro' },
        { celulas: ['25%', 'R$\u00a0150,00', 'Prejuízo de R$\u00a05,00'], situacao: 'prejuizo' },
      ],
      lembre: 'Um desconto de 10% levou quase metade do lucro.',
      notas:
        'Última parte: com o preço calculado, é hora de decidir. Peça que a turma chute antes: quanto o lucro cai com 10% de desconto? O preço mínimo é R$\u00a0140,00 ÷ 0,90 = R$\u00a0155,56. Em vez de baixar o preço, dá para somar algo que custa pouco: sair mais tarde do quarto, um passeio pela cidade, a terceira noite com desconto.',
    },
    {
      tipo: 'conta',
      parte: 'Decisões',
      icone: 'alvo',
      titulo: 'Quanto encher para não ter prejuízo',
      texto: 'O que cada diária deixa para pagar o custo fixo',
      linhas: [
        { rotulo: 'Preço', valor: 'R$\u00a0200,00' },
        { rotulo: 'Custo', valor: '− R$\u00a060,00' },
        { rotulo: 'Impostos e taxas', valor: '− R$\u00a020,00' },
      ],
      total: { rotulo: 'Margem de contribuição', valor: 'R$\u00a0120,00' },
      formula: {
        a: { nome: 'Custo fixo do mês', valor: 'R$\u00a09.600,00' },
        sinal: '÷',
        b: { nome: 'Cada uma deixa', valor: 'R$\u00a0120,00' },
        resultado: { nome: 'Ponto de equilíbrio', valor: '80 diárias' },
      },
      duvida: {
        pergunta: 'O que é margem de contribuição?',
        resposta: [
          'É o que sobra de cada diária depois de pagar o custo e os impostos e taxas: R$\u00a0200,00 − R$\u00a060,00 − R$\u00a020,00 = R$\u00a0120,00.',
          'Esse valor ainda não é lucro: primeiro ele paga as contas do mês. Com R$\u00a09.600,00 de custo fixo, são necessárias 80 diárias para empatar.',
          'Depois disso, cada diária a mais deixa R$\u00a0120,00 de lucro.',
        ],
      },
      notas:
        '80 diárias em 240 possíveis são 33% de ocupação: abaixo disso, a pousada perde dinheiro. Com a média de 50%, sobram 40 diárias depois do empate, e 40 × R$\u00a0120,00 = R$\u00a04.800,00, o lucro do mês. É a mesma resposta por outro caminho.',
    },
    {
      tipo: 'cartoes',
      parte: 'Decisões',
      icone: 'pessoas',
      titulo: 'Sair ou cancelar? O grupo mínimo',
      texto: 'Cada pessoa da trilha deixa R$\u00a075,00 depois do lanche e das taxas.',
      cartoes: [
        {
          icone: 'crescer',
          titulo: '15 pessoas',
          texto: 'Como esperado: R$\u00a0225,00 de lucro.',
        },
        { icone: 'balanca', titulo: '12 pessoas', texto: 'Paga a van, o guia e o custo fixo.' },
        { icone: 'alerta', titulo: '10 pessoas', texto: 'Prejuízo de R$\u00a0150,00 na saída.' },
      ],
      formula: {
        a: { nome: 'Van, guia e fixo', valor: 'R$\u00a0900,00' },
        sinal: '÷',
        b: { nome: 'Cada uma deixa', valor: 'R$\u00a075,00' },
        resultado: { nome: 'Grupo mínimo', valor: '12 pessoas' },
      },
      lembre: 'Escreva o grupo mínimo na divulgação do passeio.',
      notas:
        'R$\u00a0100,00 − R$\u00a015,00 de lanche e seguro − R$\u00a010,00 de taxas = R$\u00a075,00. Contas da saída: R$\u00a0600,00 da van e do guia mais R$\u00a0300,00 de custo fixo. No jantar, são R$\u00a04.800,00 ÷ R$\u00a075,00 = 64 ingressos. Encene a conversa: faltam dois dias, 10 pessoas pagaram. Cancelar, juntar com outro grupo ou sair com uma van menor?',
    },
    {
      tipo: 'conceito',
      parte: 'Decisões',
      icone: 'recibo',
      titulo: 'O que escrever na reserva',
      definicao: 'A reserva combina tudo antes de a viagem começar.',
      exemplos: [
        {
          icone: 'certo',
          titulo: 'O que está incluído',
          texto: 'E o que não está: almoço, entrada, transporte até a pousada.',
        },
        {
          icone: 'calendario',
          titulo: 'Cancelamento',
          texto: 'Até quando devolve, quanto devolve e o que fazer se chover.',
        },
        {
          icone: 'pessoas',
          titulo: 'Grupo mínimo',
          texto: 'Com quantos pagantes sai e quando você confirma.',
        },
      ],
      lembre: 'Regra escrita antes evita discussão na chegada.',
      notas:
        'O cliente não precisa ver o seu custo nem o seu lucro: mostre o que ele recebe. As regras de cancelamento precisam respeitar o Código de Defesa do Consumidor; na compra pela internet, há prazo de arrependimento. Peça que cada aluno escreva meia página para a trilha e troque com um colega, que faz o papel do cliente.',
    },
    {
      tipo: 'desafio',
      parte: 'Decisões',
      icone: 'lapis',
      titulo: 'Sua vez: o casal oferece R$\u00a0130,00',
      texto: 'É terça-feira, já é noite, e o quarto vai ficar vazio.',
      dados: [
        { rotulo: 'Preço da diária', valor: 'R$\u00a0200,00' },
        { rotulo: 'Custo', valor: 'R$\u00a060,00' },
        { rotulo: 'Custo fixo', valor: 'R$\u00a080,00' },
        { rotulo: 'Impostos e taxas', valor: '10%' },
      ],
      pergunta: 'Quanto essa diária deixa para pagar as contas?',
      resposta: {
        linhas: [
          { rotulo: 'Oferta', valor: 'R$\u00a0130,00' },
          { rotulo: 'Custo', valor: '− R$\u00a060,00' },
          { rotulo: 'Impostos e taxas', valor: '− R$\u00a013,00' },
        ],
        total: { rotulo: 'Para as contas', valor: 'R$\u00a057,00' },
      },
      notas:
        'O quarto vazio deixa R$\u00a00,00, e o aluguel vem do mesmo jeito: aceitar ajuda com R$\u00a057,00. Mas isso só vale para o quarto que ficaria vazio. Como regra, R$\u00a0130,00 não paga os R$\u00a080,00 de custo fixo: seria um prejuízo de R$\u00a023,00 por diária. Debate: e se os outros hóspedes, que pagaram R$\u00a0200,00, ficarem sabendo?',
    },
    {
      tipo: 'fim',
      icone: 'certo',
      titulo: 'Para não esquecer',
      resumo: [
        'Separe o gasto do grupo e o gasto de cada pessoa.',
        'Divida pelo que você vende, não pelo que cabe.',
        'Preço é custo com custo fixo dividido pelo markup divisor.',
        'Saiba o mínimo: a ocupação ou o grupo que paga as contas.',
      ],
      notas:
        'Volte às perguntas do começo: por que o quarto muda de preço com a época e a van custa o mesmo com qualquer grupo? Siga para os casos do MaxPrice, em Treinar, e depois peça que cada aluno calcule em Simular o preço de um passeio pela própria cidade.',
    },
  ],
}
