// Aula da Gastronomia. Três produtos do MaxChef: hambúrguer, brigadeiro e lasanha.
// Os produtos são outros nos casos de Treinar. Os números são conferidos em aulas.test.ts.
import type { Aula } from './tipos'

export const AULA_GASTRONOMIA: Aula = {
  nicho: 'gastronomia_alimentacao',
  titulo: 'Formação de preço na Gastronomia',
  arquivo: 'maxprice-gastronomia.pptx',
  slides: [
    {
      tipo: 'capa',
      icone: 'chapeu',
      titulo: 'Quanto cobrar',
      destaque: 'na Gastronomia',
      texto: 'Da ficha técnica ao lucro, em três receitas de exemplo',
      notas:
        'Abra perguntando: quanto a turma acha que custa fazer um hambúrguer vendido a R$\u00a030,00? Anote os palpites no quadro. Quase todos vão pensar só na carne e no pão. Volte a eles no fim da aula.',
    },
    {
      tipo: 'roteiro',
      icone: 'mapa',
      titulo: 'O caminho da aula',
      texto: 'Toque em uma parte para ir direto a ela.',
      partes: [
        { icone: 'panela', titulo: 'Custo da porção', texto: 'Ficha técnica e rendimento' },
        { icone: 'cartao', titulo: 'Impostos e taxas', texto: 'O que cada venda paga' },
        { icone: 'casa', titulo: 'Custo fixo', texto: 'As contas do mês' },
        { icone: 'moedas', titulo: 'Lucro', texto: 'O que sobra de verdade' },
        { icone: 'calculadora', titulo: 'A conta do preço', texto: 'Juntando tudo' },
        { icone: 'balanca', titulo: 'Decisões', texto: 'Desconto, porção e entrega' },
      ],
      notas:
        'A aula rende três encontros. Sugestão: no primeiro, Custo da porção, que é a parte mais longa; no segundo, Impostos e taxas, Custo fixo e Lucro; no terceiro, A conta do preço e Decisões. Se houver cozinha, leve uma balança e faça a ficha de uma receita de verdade.',
    },
    {
      tipo: 'partes',
      icone: 'etiqueta',
      titulo: 'O que cabe dentro de um preço',
      texto: 'Um hambúrguer do MaxChef, vendido a R$\u00a030,00',
      partes: [
        { parte: 'custo', rotulo: 'Custo', valor: 'R$\u00a018,00', percentual: 60 },
        { parte: 'taxas', rotulo: 'Impostos e taxas', valor: 'R$\u00a02,10', percentual: 7 },
        { parte: 'custo_fixo', rotulo: 'Custo fixo', valor: 'R$\u00a05,40', percentual: 18 },
        { parte: 'lucro', rotulo: 'Lucro', valor: 'R$\u00a04,50', percentual: 15 },
      ],
      lembre: 'O cliente paga tudo isso. Só uma parte é lucro.',
      notas:
        'Este é o mapa da aula. Antes de mostrar os valores, pergunte quanto sobra de lucro em um hambúrguer de R$\u00a030,00. Cada parte da barra será explicada, e o preço será calculado passo a passo.',
    },
    {
      tipo: 'cartoes',
      icone: 'talheres',
      titulo: 'Três receitas, três jeitos de vender',
      texto: 'Vamos acompanhar cada uma até o preço.',
      cartoes: [
        {
          icone: 'hamburguer',
          titulo: 'Hambúrguer',
          cena: 'hamburguer',
          texto: 'Feito na hora, um de cada vez.',
        },
        {
          icone: 'doce',
          titulo: 'Brigadeiro',
          cena: 'brigadeiro',
          texto: 'Uma panela rende 30 unidades.',
        },
        {
          icone: 'panela',
          titulo: 'Lasanha',
          cena: 'lasanha',
          texto: 'Uma travessa vira 8 porções.',
        },
      ],
      notas:
        'Pergunte qual das três a turma acha mais difícil de calcular. No hambúrguer, tudo é por unidade. No brigadeiro e na lasanha, primeiro se calcula a receita inteira e depois se divide pelo rendimento.',
    },

    // ---------- custo da porção ----------
    {
      tipo: 'conceito',
      parte: 'Custo da porção',
      icone: 'panela',
      titulo: 'O que é custo na cozinha',
      definicao: 'Os ingredientes, o trabalho de preparar e a embalagem.',
      exemplos: [
        {
          icone: 'hamburguer',
          titulo: 'Hambúrguer',
          texto: 'Pão, carne, queijo, salada, preparo e caixinha.',
        },
        {
          icone: 'doce',
          titulo: 'Brigadeiro',
          texto: 'Leite condensado, chocolate, granulado, preparo e forminha.',
        },
        {
          icone: 'panela',
          titulo: 'Lasanha',
          texto: 'Massa, carne, queijo, molho e o tempo de montar.',
        },
      ],
      lembre: 'Óleo, tempero e guardanapo também são custo.',
      notas:
        'Primeira parte. Pergunte o que entra no custo de um hambúrguer além da carne e do pão. Anote: molho, embalagem, o que se perde ao limpar. A ficha técnica organiza tudo isso. Dê o contraexemplo: o aluguel da cozinha não é custo do hambúrguer, porque é pago mesmo que nenhum seja vendido. Aqui, o preparo é o tempo de quem cozinha aquele prato. Peça que a turma liste tudo o que entra em um cachorro-quente: alguém sempre esquece o gás, o molho ou o saquinho.',
    },
    {
      tipo: 'conceito',
      parte: 'Custo da porção',
      icone: 'recibo',
      titulo: 'O que é ficha técnica',
      definicao: 'A receita escrita com medidas, preços e rendimento.',
      exemplos: [
        {
          icone: 'balanca',
          titulo: 'Quantidade',
          texto: 'Carne: 150 g por hambúrguer, pesados na balança.',
        },
        {
          icone: 'etiqueta',
          titulo: 'Preço',
          texto: 'Carne a R$\u00a040,00 o quilo: R$\u00a06,00 por hambúrguer.',
        },
        {
          icone: 'doce',
          titulo: 'Rendimento',
          texto: 'Uma panela de brigadeiro rende 30 unidades.',
        },
      ],
      lembre: 'Sem ficha, cada cozinheiro faz um prato com outro custo.',
      notas:
        'Compare com a receita da avó: "um punhado", "até dar o ponto". Fica gostoso, mas não dá para calcular. A ficha serve para o preço, para a compra e para o prato sair sempre igual. Conta da carne: 150 g são 0,150 kg; 0,150 × R$\u00a040,00 = R$\u00a06,00.',
    },
    {
      tipo: 'quadro',
      parte: 'Custo da porção',
      icone: 'hamburguer',
      titulo: 'A ficha do hambúrguer',
      colunas: ['Usa', 'Preço', 'Custo'],
      linhas: [
        { rotulo: 'Pão', valores: ['1', 'R$\u00a02,00 cada', 'R$\u00a02,00'] },
        { rotulo: 'Carne', valores: ['150 g', 'R$\u00a040,00 o kg', 'R$\u00a06,00'] },
        { rotulo: 'Queijo', valores: ['30 g', 'R$\u00a050,00 o kg', 'R$\u00a01,50'] },
        { rotulo: 'Tomate', valores: ['75 g', 'R$\u00a08,00 o kg', 'R$\u00a00,60'] },
        { rotulo: 'Alface', valores: ['20 g', 'R$\u00a020,00 o kg', 'R$\u00a00,40'] },
        { rotulo: 'Ingredientes', valores: ['', '', 'R$\u00a010,50'], destaque: 'total' },
      ],
      lembre: 'Transforme gramas em quilos antes de multiplicar.',
      notas:
        'Faça a linha do queijo com a turma: 30 g = 0,030 kg; 0,030 × R$\u00a050,00 = R$\u00a01,50. O erro comum é multiplicar 30 por 50 e assustar com R$\u00a01.500,00. As quantidades são as de compra, antes de limpar: é o assunto dos próximos slides. Somando preparo (15 minutos, R$\u00a06,00) e caixinha (R$\u00a01,50), o custo chega a R$\u00a018,00.',
    },
    {
      tipo: 'conceito',
      parte: 'Custo da porção',
      icone: 'lixo',
      titulo: 'O que vai para o lixo também custa',
      definicao: 'Fator de correção: quanto se perde ao limpar o alimento.',
      exemplos: [
        {
          icone: 'fruta',
          titulo: 'Tomate',
          texto: '1 kg vira 800 g sem miolo e pontas: fator 1,25.',
        },
        {
          icone: 'folha',
          titulo: 'Abacaxi',
          texto: '2 kg viram 1 kg sem casca e coroa: fator 2,00.',
        },
        { icone: 'peixe', titulo: 'Peixe inteiro', texto: '1 kg vira 400 g de filé: fator 2,50.' },
      ],
      lembre: 'Fator = peso comprado ÷ peso limpo.',
      duvida: {
        pergunta: 'Como o fator de correção entra na conta?',
        resposta: [
          'O fator diz quanto é preciso comprar para ter 1 kg limpo. Tomate com fator 1,25: para ter 1 kg sem miolo e pontas, compra-se 1,25 kg.',
          'Na ficha técnica, multiplique o preço do quilo pelo fator. Tomate a R$\u00a08,00 o quilo: R$\u00a08,00 × 1,25 = R$\u00a010,00 o quilo limpo.',
          'Sem o fator, você paga pelo que vai para o lixo e não cobra do cliente.',
        ],
      },
      notas:
        'Os fatores são exemplos: cada cozinha mede o seu, porque depende do fornecedor e de quem corta. Alimento que não perde nada tem fator 1,00. Se houver cozinha, pese um abacaxi inteiro e depois limpo. Pergunte: vale a pena comprar o filé já limpo? Depende do preço por quilo limpo.',
    },
    {
      tipo: 'cartoes',
      parte: 'Custo da porção',
      icone: 'fruta',
      titulo: 'Quanto custa o tomate limpo',
      cartoes: [
        { icone: 'etiqueta', titulo: 'Comprou 1 kg', texto: 'Pagou R$\u00a08,00.' },
        { icone: 'lixo', titulo: 'Perdeu 200 g', texto: 'Miolo e pontas.' },
        { icone: 'talheres', titulo: 'Usou 800 g', texto: 'Só o que vai ao prato.' },
      ],
      formula: {
        a: { nome: 'Preço do quilo', valor: 'R$\u00a08,00' },
        sinal: '×',
        b: { nome: 'Fator de correção', valor: '1,25' },
        resultado: { nome: 'Quilo limpo', valor: 'R$\u00a010,00' },
      },
      lembre: 'Os R$\u00a08,00 compraram 800 g úteis, e não 1 kg.',
      notas:
        'Confira no hambúrguer: ele leva 60 g de tomate limpo. 0,060 × R$\u00a010,00 = R$\u00a00,60. Pelo peso comprado dá o mesmo: 60 g × 1,25 = 75 g, e 0,075 × R$\u00a08,00 = R$\u00a00,60. Quem calcula 60 g a R$\u00a08,00 acha R$\u00a00,48 e perde R$\u00a00,12 em cada lanche.',
    },
    {
      tipo: 'conta',
      parte: 'Custo da porção',
      icone: 'doce',
      titulo: 'Rendimento: da panela ao docinho',
      texto: 'Uma receita rende 30 brigadeiros.',
      linhas: [
        { rotulo: 'Ingredientes da receita', valor: 'R$\u00a018,00' },
        { rotulo: 'Preparo: 1 hora de trabalho', valor: 'R$\u00a024,00' },
      ],
      total: { rotulo: 'Custo da receita', valor: 'R$\u00a042,00' },
      formula: {
        a: { nome: 'Custo da receita', valor: 'R$\u00a042,00' },
        sinal: '÷',
        b: { nome: 'Rendimento', valor: '30' },
        resultado: { nome: 'Cada brigadeiro', valor: 'R$\u00a01,40' },
      },
      notas:
        'Com a forminha de R$\u00a00,10, cada brigadeiro custa R$\u00a01,50. Ingredientes: 2 latas de leite condensado (R$\u00a012,00), 60 g de chocolate (R$\u00a03,00), 30 g de manteiga (R$\u00a01,20) e 90 g de granulado (R$\u00a01,80). Pergunte: e se a pessoa enrolar maior e render só 24? R$\u00a042,00 ÷ 24 = R$\u00a01,75. O tamanho muda o custo.',
    },
    {
      tipo: 'quadro',
      parte: 'Custo da porção',
      icone: 'talheres',
      titulo: 'O custo nas três receitas',
      texto: 'Valores de cada porção',
      colunas: ['Hambúrguer', 'Brigadeiro', 'Lasanha'],
      linhas: [
        { rotulo: 'Ingredientes', valores: ['R$\u00a010,50', 'R$\u00a00,60', 'R$\u00a09,00'] },
        { rotulo: 'Preparo', valores: ['R$\u00a06,00', 'R$\u00a00,80', 'R$\u00a04,00'] },
        { rotulo: 'Embalagem', valores: ['R$\u00a01,50', 'R$\u00a00,10', 'não tem'] },
        {
          rotulo: 'Custo',
          valores: ['R$\u00a018,00', 'R$\u00a01,50', 'R$\u00a013,00'],
          destaque: 'total',
        },
      ],
      lembre: 'No brigadeiro, o trabalho custa mais que o ingrediente.',
      notas:
        'A hora de trabalho é de R$\u00a024,00 nos três. Hambúrguer: 15 minutos. Brigadeiro: 60 minutos ÷ 30. Lasanha: ingredientes de R$\u00a072,00 e 80 minutos (R$\u00a032,00) para 8 porções. Quem faz doce em casa costuma esquecer o próprio trabalho e vender quase de graça.',
    },
    {
      tipo: 'desafio',
      parte: 'Custo da porção',
      icone: 'lapis',
      titulo: 'Sua vez: o custo do suco',
      texto: 'Um copo de suco de laranja feito na hora',
      dados: [
        { rotulo: 'Laranja', valor: 'R$\u00a04,00 o kg' },
        { rotulo: 'Usa por copo', valor: '600 g' },
        { rotulo: 'Copo com tampa', valor: 'R$\u00a00,60' },
        { rotulo: 'Preparo', valor: '5 minutos' },
        { rotulo: 'Hora de trabalho', valor: 'R$\u00a024,00' },
      ],
      pergunta: 'Quanto custa cada copo de suco?',
      resposta: {
        linhas: [
          { rotulo: '0,600 × R$\u00a04,00', valor: 'R$\u00a02,40' },
          { rotulo: 'R$\u00a024,00 ÷ 60 × 5', valor: 'R$\u00a02,00' },
          { rotulo: 'Copo com tampa', valor: 'R$\u00a00,60' },
        ],
        total: { rotulo: 'Custo', valor: 'R$\u00a05,00' },
      },
      notas:
        'Dê cinco minutos, em duplas. Erros esperados: esquecer o trabalho (R$\u00a03,00) ou não converter gramas em quilos. Para quem terminar antes: e se a laranja subir para R$\u00a06,00 o quilo? (R$\u00a03,60 + R$\u00a02,00 + R$\u00a00,60 = R$\u00a06,20.)',
    },

    // ---------- impostos e taxas ----------
    {
      tipo: 'conceito',
      parte: 'Impostos e taxas',
      icone: 'cartao',
      titulo: 'O que são impostos e taxas',
      texto: 'Exemplos em um hambúrguer de R$\u00a030,00',
      definicao: 'Gastos que só existem quando a venda acontece, em percentual do preço.',
      exemplos: [
        {
          icone: 'recibo',
          titulo: 'Imposto',
          texto: 'A 4%, são R$\u00a01,20 que a casa repassa ao governo.',
        },
        {
          icone: 'cartao',
          titulo: 'Taxa do cartão',
          texto: 'A 3%, são R$\u00a00,90 que ficam com a maquininha.',
        },
        {
          icone: 'moto',
          titulo: 'Aplicativo de entrega',
          texto: 'A 25%, seriam R$\u00a07,50 só de comissão.',
        },
      ],
      lembre: 'Vendeu mais caro, paga mais. Não vendeu, não paga.',
      duvida: {
        pergunta: 'Por que o imposto é calculado sobre o preço, e não sobre o custo?',
        resposta: [
          'O governo e a maquininha cobram sobre o valor que o cliente paga, porque esse é o valor da venda. Ninguém pergunta quanto o hambúrguer custou para a casa.',
          'A R$\u00a030,00, 4% de imposto são R$\u00a01,20 e 3% de cartão são R$\u00a00,90. Cobrando R$\u00a040,00, a casa pagaria mais: R$\u00a01,60 e R$\u00a01,20.',
          'Por isso esses percentuais entram no markup divisor, e não somados ao custo.',
        ],
      },
      notas:
        'Segunda parte. Pergunte quem já pediu comida pelo aplicativo e se o preço era o mesmo do balcão. Estes gastos só existem quando a venda acontece e crescem junto com o preço. Os percentuais são didáticos: o imposto real depende do regime da empresa e quem confirma é o contador. No MEI, o imposto é um valor fixo por mês (DAS) e entra no custo fixo. No balcão, os exemplos usam 4% de imposto e 3% de cartão: 7% no total.',
    },
    {
      tipo: 'quadro',
      parte: 'Impostos e taxas',
      icone: 'moto',
      titulo: 'O mesmo lanche, três vendas',
      texto: 'Hambúrguer de R$\u00a030,00, com taxas de exemplo',
      colunas: ['Descontam', 'Em reais', 'Ficam'],
      linhas: [
        { rotulo: 'Dinheiro', valores: ['4%', 'R$\u00a01,20', 'R$\u00a028,80'] },
        { rotulo: 'Cartão', valores: ['7%', 'R$\u00a02,10', 'R$\u00a027,90'] },
        { rotulo: 'Aplicativo', valores: ['29%', 'R$\u00a08,70', 'R$\u00a021,30'] },
      ],
      lembre: 'No aplicativo, os R$\u00a021,30 nem cobrem os custos.',
      notas:
        'O imposto de 4% está nos três. No cartão somam-se 3%; no aplicativo, 25% de comissão. O hambúrguer custa R$\u00a018,00 e carrega R$\u00a05,40 de custo fixo: são R$\u00a023,40. Com R$\u00a021,30, cada lanche vendido pelo aplicativo a R$\u00a030,00 dá prejuízo de R$\u00a02,10. A solução aparece na parte de Decisões.',
    },

    // ---------- custo fixo ----------
    {
      tipo: 'conceito',
      parte: 'Custo fixo',
      icone: 'casa',
      titulo: 'O que é custo fixo',
      definicao: 'Contas do mês que chegam mesmo que ninguém faça um pedido.',
      exemplos: [
        {
          icone: 'hamburguer',
          titulo: 'Na lanchonete',
          texto: 'Aluguel do ponto, atendente e sistema de pedidos.',
        },
        {
          icone: 'doce',
          titulo: 'Na confeitaria',
          texto: 'Freezer ligado dia e noite e aluguel da cozinha.',
        },
        {
          icone: 'panela',
          titulo: 'No restaurante',
          texto: 'Limpeza, exaustor, contador e música ambiente.',
        },
      ],
      lembre: 'R$\u00a05.400,00 por mês são R$\u00a0180,00 por dia, até fechado.',
      duvida: {
        pergunta: 'Qual a diferença entre custo e custo fixo?',
        resposta: [
          'Custo é o que a cozinha gasta por causa de cada prato: os ingredientes, o preparo e a embalagem. Vendeu mais hambúrgueres, gastou mais.',
          'Custo fixo é o que chega todo mês, com muito ou pouco movimento: aluguel, atendente, sistema de pedidos. No MaxChef, são R$\u00a05.400,00 por mês, com ou sem pedido.',
          'Teste rápido: se a cozinha não vendesse nenhum prato no mês, esse gasto continuaria? Se continua, é custo fixo.',
        ],
      },
      notas:
        'Terceira parte. Peça que a turma liste as contas de uma cozinha que chegam mesmo num mês sem pedidos: aluguel, gás, energia do freezer, salários, contador. Cuidado para não contar duas vezes: o tempo de quem cozinha o prato já entrou no custo da porção. No custo fixo ficam as pessoas que não preparam o prato, como o atendente e a limpeza. O gás pode entrar aqui, porque é difícil medir por prato.',
    },
    {
      tipo: 'conta',
      parte: 'Custo fixo',
      icone: 'calendario',
      titulo: 'Das contas do mês ao percentual',
      texto: 'O MaxChef vende R$\u00a030.000,00 em um mês normal.',
      linhas: [
        { rotulo: 'Aluguel', valor: 'R$\u00a02.200,00' },
        { rotulo: 'Atendente do balcão', valor: 'R$\u00a01.500,00' },
        { rotulo: 'Gás, energia e água', valor: 'R$\u00a01.400,00' },
        { rotulo: 'Sistema e contador', valor: 'R$\u00a0300,00' },
      ],
      total: { rotulo: 'Custo fixo do mês', valor: 'R$\u00a05.400,00' },
      formula: {
        a: { nome: 'Custo fixo', valor: 'R$\u00a05.400,00' },
        sinal: '÷',
        b: { nome: 'Vendas do mês', valor: 'R$\u00a030.000,00' },
        resultado: { nome: 'De cada venda', valor: '18%' },
      },
      notas:
        'R$\u00a05.400,00 ÷ R$\u00a030.000,00 = 0,18, ou 18%. De cada R$\u00a030,00 vendidos, R$\u00a05,40 vão para essas contas. Use o faturamento de um mês normal, não o da alta temporada. Os valores são didáticos. Pergunte o que falta na lista: manutenção, dedetização, uniforme, divulgação.',
    },
    {
      tipo: 'quadro',
      parte: 'Custo fixo',
      icone: 'queda',
      titulo: 'E se o movimento cair?',
      texto: 'O custo fixo continua em R$\u00a05.400,00.',
      colunas: ['Vendas do mês', 'Peso do fixo', 'Em R$\u00a030,00'],
      linhas: [
        { rotulo: 'Mês forte', valores: ['R$\u00a045.000,00', '12%', 'R$\u00a03,60'] },
        { rotulo: 'Mês normal', valores: ['R$\u00a030.000,00', '18%', 'R$\u00a05,40'] },
        { rotulo: 'Mês fraco', valores: ['R$\u00a018.000,00', '30%', 'R$\u00a09,00'] },
      ],
      lembre: 'No mês fraco, o lucro cai de R$\u00a04,50 para R$\u00a00,90.',
      notas:
        'Faça a conta do mês fraco no quadro: R$\u00a030,00 − R$\u00a018,00 de custo − R$\u00a02,10 de impostos e taxas − R$\u00a09,00 de custo fixo = R$\u00a00,90. O aluguel não mudou; mudou a quantidade de pedidos que ajuda a pagá-lo. Discuta saídas: marmita no almoço, encomendas, horário reduzido.',
    },
    {
      tipo: 'classificar',
      parte: 'Custo fixo',
      icone: 'pergunta',
      titulo: 'Onde entra cada gasto?',
      texto: 'Toque em cada um para ver a resposta.',
      opcoes: ['Custo', 'Impostos e taxas', 'Custo fixo'],
      itens: [
        { nome: 'Carne do hambúrguer', resposta: 0, icone: 'hamburguer' },
        { nome: 'Aluguel da cozinha', resposta: 2, icone: 'casa' },
        { nome: 'Comissão do aplicativo', resposta: 1, icone: 'moto' },
        { nome: 'Caixinha para viagem', resposta: 0, icone: 'caixa' },
        { nome: 'Taxa do cartão', resposta: 1, icone: 'cartao' },
        { nome: 'Energia do freezer', resposta: 2, icone: 'energia' },
      ],
      notas:
        'Peça que a turma responda antes de revelar. Custo: carne e caixinha. Impostos e taxas: comissão do aplicativo e taxa do cartão. Custo fixo: aluguel e energia do freezer, que fica ligado mesmo sem vendas.',
    },

    // ---------- lucro ----------
    {
      tipo: 'conceito',
      parte: 'Lucro',
      icone: 'moedas',
      titulo: 'O que é lucro',
      definicao: 'O que sobra do preço depois de pagar custo, impostos, taxas e custo fixo.',
      exemplos: [
        {
          icone: 'hamburguer',
          titulo: 'Hambúrguer de R$\u00a030,00',
          texto: 'Sobram R$\u00a04,50. Sai bastante no jantar.',
        },
        {
          icone: 'doce',
          titulo: 'Brigadeiro de R$\u00a03,00',
          texto: 'Sobram R$\u00a00,75. Ganha nas encomendas.',
        },
        {
          icone: 'panela',
          titulo: 'Lasanha de R$\u00a020,00',
          texto: 'Sobram R$\u00a02,00. Traz o cliente do almoço.',
        },
      ],
      lembre: 'Lucro não é o salário do dono nem o dinheiro do caixa.',
      notas:
        'Retome a pergunta do começo: qual dos três dá mais lucro em cada venda, e qual dá mais lucro no mês? Deixe a turma votar antes de mostrar os números. Se o dono cozinha, o trabalho dele está no preparo; se administra, o pró-labore entra no custo fixo. O lucro vem depois. Ele serve para trocar a geladeira que quebrou, atravessar o mês fraco e pagar quem investiu. O percentual é uma decisão: a lasanha usa 10% porque o almoço tem muita concorrência.',
    },
    {
      tipo: 'conta',
      parte: 'Lucro',
      icone: 'cofre',
      titulo: 'Vendeu R$\u00a030.000,00. Ganhou quanto?',
      texto: 'O mês do MaxChef, se tudo fosse vendido como o hambúrguer',
      linhas: [
        { rotulo: 'Vendas do mês', valor: 'R$\u00a030.000,00' },
        { rotulo: 'Custo das porções', valor: '− R$\u00a018.000,00' },
        { rotulo: 'Impostos e taxas', valor: '− R$\u00a02.100,00' },
        { rotulo: 'Custo fixo', valor: '− R$\u00a05.400,00' },
      ],
      total: { rotulo: 'Lucro', valor: 'R$\u00a04.500,00' },
      lembre: 'Casa cheia não é lucro: de cada R$\u00a0100,00, sobram R$\u00a015,00.',
      notas:
        'Conte a história do restaurante sempre lotado que fechou. Faturamento é tudo o que entrou pelas vendas. Lucro é o que restou: 15% de R$\u00a030.000,00 = R$\u00a04.500,00. Pergunte: se o dono tirar R$\u00a08.000,00 do caixa neste mês, quem fica sem receber?',
    },
    {
      tipo: 'quadro',
      parte: 'Lucro',
      icone: 'crescer',
      titulo: 'Lucro pequeno também soma',
      texto: 'Quantidades de exemplo, em um mês',
      colunas: ['Hambúrguer', 'Brigadeiro', 'Lasanha'],
      linhas: [
        { rotulo: 'Lucro em cada um', valores: ['R$\u00a04,50', 'R$\u00a00,75', 'R$\u00a02,00'] },
        { rotulo: 'Vendas no mês', valores: ['400', '2.000', '300'] },
        {
          rotulo: 'Lucro do mês',
          valores: ['R$\u00a01.800,00', 'R$\u00a01.500,00', 'R$\u00a0600,00'],
          destaque: 'lucro',
        },
      ],
      lembre: 'Olhe o lucro de cada porção e quantas saem por mês.',
      notas:
        'O brigadeiro deixa só R$\u00a00,75, mas 20 festas de 100 docinhos dão R$\u00a01.500,00 no mês. Pergunte o que vale mais divulgar e por quê. Lembre que vender mais também exige mais trabalho: 2.000 brigadeiros são cerca de 67 horas de preparo.',
    },

    // ---------- a conta ----------
    {
      tipo: 'passos',
      parte: 'A conta do preço',
      icone: 'calculadora',
      titulo: 'O preço em três passos',
      texto: 'Hambúrguer: imposto 4%, cartão 3%, custo fixo 18%, lucro 15%',
      passos: [
        {
          rotulo: 'Some os percentuais',
          valor: '4% + 3% + 18% + 15% = 40%',
          duvida: {
            pergunta: 'Por que somar os percentuais?',
            resposta: [
              'Cada percentual é uma fatia do preço de venda que já tem dono: 4% vão para o imposto, 3% para a maquininha, 18% pagam as contas do mês e 15% são o seu lucro.',
              'Somando, 40% de cada venda já estão comprometidos antes de pagar o lanche. De cada R$\u00a0100,00 vendidos, R$\u00a040,00 têm destino certo.',
            ],
          },
        },
        {
          rotulo: 'Tire de 1: é o markup divisor',
          valor: '1 − 0,40 = 0,60',
          duvida: {
            pergunta: 'O que é o markup divisor? E por que 1?',
            resposta: [
              'O 1 é o preço inteiro, os 100%. Para fazer a conta, o percentual vira número com vírgula: 40% é 40 ÷ 100 = 0,40.',
              '1 − 0,40 = 0,60. Ou seja, só 60% do preço sobram para pagar o hambúrguer. Esse 0,60 é o markup divisor.',
            ],
          },
        },
        {
          rotulo: 'Divida o custo pelo divisor',
          valor: 'R$\u00a018,00 ÷ 0,60',
          duvida: {
            pergunta: 'Por que dividir, e não multiplicar?',
            resposta: [
              'Os R$\u00a018,00 do hambúrguer precisam caber nos 60% que sobram. Então R$\u00a018,00 são 60% do preço.',
              'Pela regra de três: se 60% são R$\u00a018,00, 10% são R$\u00a03,00 e 100% são R$\u00a030,00. Dividir por 0,60 faz essa conta de uma vez.',
              'Na calculadora: 18 ÷ 0,6 = 30.',
            ],
          },
        },
      ],
      formula: {
        a: { nome: 'Custo', valor: 'R$\u00a018,00' },
        sinal: '÷',
        b: { nome: 'Markup divisor', valor: '0,60' },
        resultado: { nome: 'Preço', valor: 'R$\u00a030,00' },
      },
      notas:
        'Quinta parte, o centro da aula. Até aqui a turma viu cada pedaço do preço separado. Agora eles se juntam numa conta só. Peça que tenham papel e calculadora à mão. Explique o divisor assim: se 40% do preço já tem dono, sobram 60% para pagar o custo. Então R$\u00a018,00 são 60% do preço. Se 60% são R$\u00a018,00, 10% são R$\u00a03,00 e 100% são R$\u00a030,00. Faça a conta no quadro com a turma antes de mostrar a divisão.',
    },
    {
      tipo: 'quadro',
      parte: 'A conta do preço',
      icone: 'talheres',
      titulo: 'A mesma conta nas três receitas',
      colunas: ['Hambúrguer', 'Brigadeiro', 'Lasanha'],
      linhas: [
        { rotulo: 'Custo', valores: ['R$\u00a018,00', 'R$\u00a01,50', 'R$\u00a013,00'] },
        { rotulo: 'Impostos e taxas', valores: ['7%', '7%', '7%'] },
        { rotulo: 'Custo fixo', valores: ['18%', '18%', '18%'] },
        { rotulo: 'Lucro', valores: ['15%', '25%', '10%'] },
        { rotulo: 'Divisor', valores: ['0,60', '0,50', '0,65'] },
        {
          rotulo: 'Preço',
          valores: ['R$\u00a030,00', 'R$\u00a03,00', 'R$\u00a020,00'],
          destaque: 'total',
        },
      ],
      lembre: 'A conta é a mesma. O que muda é o custo e o lucro.',
      notas:
        'Divida a turma em três grupos, um por receita. Cada grupo calcula o divisor e o preço antes de você mostrar. Os impostos, as taxas e o custo fixo são iguais porque é a mesma cozinha. O lucro muda porque o dono decide onde dá para ganhar mais.',
    },
    {
      tipo: 'comparar',
      parte: 'A conta do preço',
      icone: 'alerta',
      titulo: 'O erro mais comum: somar no custo',
      lados: [
        {
          titulo: 'Custo + 40%',
          marca: 'errado',
          linhas: [
            { rotulo: 'Preço', valor: 'R$\u00a025,20' },
            { rotulo: 'Impostos e taxas', valor: 'R$\u00a01,76' },
            { rotulo: 'Custo fixo', valor: 'R$\u00a05,40' },
          ],
          total: { rotulo: 'Lucro', valor: 'R$\u00a00,04' },
          duvida: {
            pergunta: 'Por que somar 40% ao custo dá errado?',
            resposta: [
              'R$\u00a018,00 + 40% = R$\u00a025,20. Parece certo, mas os 40% foram calculados sobre o custo, e quem paga imposto, taxa e lucro é o preço de venda.',
              'Vendendo a R$\u00a025,20, saem R$\u00a01,76 de impostos e taxas e os mesmos R$\u00a05,40 de custo fixo (as contas do mês não diminuem porque o preço caiu). Do lucro de R$\u00a04,50 que você queria, sobram R$\u00a00,04.',
            ],
          },
        },
        {
          titulo: 'Custo ÷ 0,60',
          marca: 'certo',
          linhas: [
            { rotulo: 'Preço', valor: 'R$\u00a030,00' },
            { rotulo: 'Impostos e taxas', valor: 'R$\u00a02,10' },
            { rotulo: 'Custo fixo', valor: 'R$\u00a05,40' },
          ],
          total: { rotulo: 'Lucro', valor: 'R$\u00a04,50' },
          duvida: {
            pergunta: 'Como saber que R$\u00a030,00 está certo?',
            resposta: [
              'Faça a prova real, que é a conta de volta, sempre sobre o preço: 7% de R$\u00a030,00 são R$\u00a02,10 de impostos e taxas, e 18% são R$\u00a05,40 de custo fixo.',
              'R$\u00a030,00 − R$\u00a018,00 − R$\u00a02,10 − R$\u00a05,40 = R$\u00a04,50 de lucro, que são exatamente os 15% de R$\u00a030,00.',
            ],
          },
        },
      ],
      lembre: 'Os percentuais são cobrados sobre o preço, não sobre o custo.',
      notas:
        'R$\u00a018,00 + 40% = R$\u00a025,20. Parece certo, mas os percentuais são cobrados sobre R$\u00a025,20, e não sobre R$\u00a018,00. O custo fixo continua o mesmo: R$\u00a05,40 por lanche. O lucro esperado era R$\u00a04,50 e sobram R$\u00a00,04. Este é o ponto central da aula. Repita com outra receita. O lado certo é a prova real: calculou o preço, faça o caminho de volta. Se o lucro que sobra não é o percentual escolhido, há erro na conta. Peça a prova da lasanha: R$\u00a020,00 − R$\u00a013,00 − R$\u00a01,40 − R$\u00a03,60 = R$\u00a02,00, que são 10% de R$\u00a020,00.',
    },
    {
      tipo: 'comparar',
      parte: 'A conta do preço',
      icone: 'balanca',
      titulo: 'Margem e markup são diferentes',
      texto: 'O mesmo hambúrguer, visto de dois lados',
      lados: [
        {
          titulo: 'Margem',
          linhas: [
            { rotulo: 'Compara', valor: 'lucro com preço' },
            { rotulo: 'Conta', valor: 'R$\u00a04,50 ÷ R$\u00a030,00' },
          ],
          total: { rotulo: 'Do preço, é lucro', valor: '15%' },
          duvida: {
            pergunta: 'O que é margem?',
            resposta: [
              'Margem é a parte do preço de venda que fica com você como lucro. A conta é lucro ÷ preço.',
              'R$\u00a04,50 ÷ R$\u00a030,00 = 0,15, ou seja, 15%. De cada R$\u00a0100,00 que entram no caixa, R$\u00a015,00 são lucro.',
              'É a margem que responde à pergunta "quanto eu ganho?".',
            ],
          },
        },
        {
          titulo: 'Markup',
          linhas: [
            { rotulo: 'Compara', valor: 'preço com custo' },
            { rotulo: 'Conta', valor: 'R$\u00a012,00 ÷ R$\u00a018,00' },
          ],
          total: { rotulo: 'Acima do custo', valor: '66,67%' },
          duvida: {
            pergunta: 'O que é markup?',
            resposta: [
              'Markup é quanto o preço está acima do custo. A conta é (preço − custo) ÷ custo.',
              'R$\u00a030,00 − R$\u00a018,00 = R$\u00a012,00 acima do custo, e R$\u00a012,00 ÷ R$\u00a018,00 = 66,67%. Mas desses R$\u00a012,00 ainda saem R$\u00a02,10 de impostos e taxas e R$\u00a05,40 de custo fixo: não é tudo lucro.',
              'Há quem fale em markup multiplicador: 1 ÷ 0,60 ≈ 1,67. Multiplicar o custo por ele ou dividir por 0,60 leva ao mesmo preço.',
            ],
          },
        },
      ],
      lembre: 'Quem diz "ganho 66%" ganha, na verdade, 15% do preço.',
      notas:
        'R$\u00a012,00 é a diferença entre o preço e o custo (R$\u00a030,00 − R$\u00a018,00). Dela ainda saem R$\u00a02,10 de impostos e taxas e R$\u00a05,40 de custo fixo. Na cozinha, muita gente chama de margem o que é markup: pergunte sempre se o percentual é sobre o custo ou sobre o preço.',
    },
    {
      tipo: 'quadro',
      parte: 'A conta do preço',
      icone: 'pergunta',
      titulo: 'Ingrediente vezes 3 funciona?',
      texto: 'Uma regra muito usada, testada nas três receitas',
      colunas: ['Hambúrguer', 'Brigadeiro', 'Lasanha'],
      linhas: [
        { rotulo: 'Ingredientes', valores: ['R$\u00a010,50', 'R$\u00a00,60', 'R$\u00a09,00'] },
        { rotulo: 'Vezes 3', valores: ['R$\u00a031,50', 'R$\u00a01,80', 'R$\u00a027,00'] },
        {
          rotulo: 'Preço calculado',
          valores: ['R$\u00a030,00', 'R$\u00a03,00', 'R$\u00a020,00'],
          destaque: 'total',
        },
      ],
      lembre: 'A R$\u00a01,80, o brigadeiro daria prejuízo.',
      notas:
        'No hambúrguer, a regra chega perto por coincidência. No brigadeiro, ignora o trabalho: R$\u00a01,80 − R$\u00a01,50 de custo − R$\u00a00,13 de impostos e taxas − R$\u00a00,54 de custo fixo = prejuízo de R$\u00a00,37 por docinho. Na lasanha, deixa o prato caro para o almoço. Regra pronta não conhece a sua cozinha.',
    },
    {
      tipo: 'quadro',
      parte: 'A conta do preço',
      icone: 'porcentagem',
      titulo: 'CMV: o peso dos ingredientes',
      texto: 'Custo da mercadoria vendida, em percentual do preço',
      colunas: ['Hambúrguer', 'Brigadeiro', 'Lasanha'],
      linhas: [
        { rotulo: 'Ingredientes', valores: ['R$\u00a010,50', 'R$\u00a00,60', 'R$\u00a09,00'] },
        { rotulo: 'Preço', valores: ['R$\u00a030,00', 'R$\u00a03,00', 'R$\u00a020,00'] },
        { rotulo: 'CMV', valores: ['35%', '20%', '45%'], destaque: 'total' },
      ],
      lembre: 'CMV subiu? Olhe a compra, a porção e o desperdício.',
      notas:
        'CMV = ingredientes ÷ preço. É o número que os donos de restaurante mais acompanham. Não existe um CMV certo para todos: o brigadeiro tem CMV baixo e muito trabalho; a lasanha, o contrário. O valor serve para comparar a cozinha com ela mesma, mês a mês. Se a carne subir e o preço ficar igual, o CMV denuncia.',
    },
    {
      tipo: 'desafio',
      parte: 'A conta do preço',
      icone: 'lapis',
      titulo: 'Sua vez: o preço da coxinha',
      texto: 'O MaxChef vai vender coxinha grande no balcão.',
      dados: [
        { rotulo: 'Custo', valor: 'R$\u00a03,30' },
        { rotulo: 'Impostos e taxas', valor: '7%' },
        { rotulo: 'Custo fixo', valor: '18%' },
        { rotulo: 'Lucro desejado', valor: '20%' },
      ],
      pergunta: 'Qual é o preço? E quanto sobra de lucro?',
      resposta: {
        linhas: [
          { rotulo: 'Percentuais', valor: '45%' },
          { rotulo: 'Divisor', valor: '0,55' },
          { rotulo: 'Preço', valor: 'R$\u00a06,00' },
        ],
        total: { rotulo: 'Lucro', valor: 'R$\u00a01,20' },
      },
      notas:
        'Dê cinco minutos e peça a prova real: R$\u00a06,00 − R$\u00a03,30 − R$\u00a00,42 − R$\u00a01,08 = R$\u00a01,20, que são 20% de R$\u00a06,00. Quem chegar a R$\u00a04,79 somou 45% ao custo: volte ao slide do erro mais comum.',
    },

    // ---------- decisões ----------
    {
      tipo: 'tabela',
      parte: 'Decisões',
      icone: 'porcentagem',
      titulo: 'Quanto custa dar desconto',
      texto: 'No hambúrguer de R$\u00a030,00',
      colunas: ['Desconto', 'Preço', 'Resultado'],
      linhas: [
        { celulas: ['Sem desconto', 'R$\u00a030,00', 'Lucro de R$\u00a04,50'], situacao: 'lucro' },
        { celulas: ['10%', 'R$\u00a027,00', 'Lucro de R$\u00a01,71'], situacao: 'lucro' },
        { celulas: ['20%', 'R$\u00a024,00', 'Prejuízo de R$\u00a01,08'], situacao: 'prejuizo' },
        { celulas: ['30%', 'R$\u00a021,00', 'Prejuízo de R$\u00a03,87'], situacao: 'prejuizo' },
      ],
      lembre: 'Um desconto de 10% levou mais da metade do lucro.',
      notas:
        'Última parte. Com o preço calculado, a cozinha precisa decidir: dar desconto, mudar a porção, vender no aplicativo? Cada slide mostra a conta antes da decisão. Peça que a turma chute antes: quanto o lucro cai com 10% de desconto? O custo de R$\u00a018,00 e o custo fixo de R$\u00a05,40 não mudam, então o desconto sai quase todo do lucro. O preço mínimo é R$\u00a025,16: (R$\u00a018,00 + R$\u00a05,40) ÷ 0,93. Os 18% de custo fixo valem para o preço de R$\u00a030,00: com desconto, o aluguel não fica mais barato. Cite o "dia do hambúrguer" e o "compre 1, leve 2".',
    },
    {
      tipo: 'cartoes',
      parte: 'Decisões',
      icone: 'balanca',
      titulo: 'A mão pesada come o lucro',
      texto: 'O cozinheiro não pesa a carne.',
      cartoes: [
        { icone: 'recibo', titulo: 'Ficha: 150 g', texto: 'R$\u00a06,00 de carne.' },
        { icone: 'hamburguer', titulo: 'Prato: 180 g', texto: 'R$\u00a07,20 de carne.' },
        { icone: 'alerta', titulo: '30 g a mais', texto: 'Lucro cai para R$\u00a03,30.' },
      ],
      formula: {
        a: { nome: 'A mais por lanche', valor: 'R$\u00a01,20' },
        sinal: '×',
        b: { nome: 'Lanches no mês', valor: '400' },
        resultado: { nome: 'Perde no mês', valor: 'R$\u00a0480,00' },
      },
      lembre: 'Uma balança na cozinha protege o lucro.',
      notas:
        '30 g a R$\u00a040,00 o quilo são R$\u00a01,20. O lucro de cada lanche cai de R$\u00a04,50 para R$\u00a03,30, e ninguém percebe, porque a venda continua igual. Pergunte onde mais isso acontece: queijo, molho, batata, dose de bebida. Se a casa quer servir 180 g, tudo bem: muda a ficha e muda o preço.',
    },
    {
      tipo: 'comparar',
      parte: 'Decisões',
      icone: 'porcentagem',
      titulo: 'A promoção compensa?',
      texto: 'Quantos hambúrgueres é preciso vender para empatar',
      lados: [
        {
          titulo: 'A R$\u00a030,00',
          linhas: [
            { rotulo: 'Custo e taxas', valor: 'R$\u00a020,10' },
            { rotulo: 'Cada venda deixa', valor: 'R$\u00a09,90' },
            { rotulo: 'Vendas', valor: '100' },
          ],
          total: { rotulo: 'Total', valor: 'R$\u00a0990,00' },
        },
        {
          titulo: 'A R$\u00a027,00',
          linhas: [
            { rotulo: 'Custo e taxas', valor: 'R$\u00a019,89' },
            { rotulo: 'Cada venda deixa', valor: 'R$\u00a07,11' },
            { rotulo: 'Vendas', valor: '140' },
          ],
          total: { rotulo: 'Total', valor: 'R$\u00a0995,40' },
        },
      ],
      lembre: 'Com 10% de desconto, só empata se vender 40% a mais.',
      notas:
        'O que cada venda deixa para pagar o custo fixo e formar o lucro se chama margem de contribuição: preço menos custo, impostos e taxas. R$\u00a0990,00 ÷ R$\u00a07,11 = 139,24, então são 140 lanches. Pergunte se a chapa e a equipe dão conta de 40% a mais. Promoção ajuda em dia fraco, não no sábado lotado.',
    },
    {
      tipo: 'comparar',
      parte: 'Decisões',
      icone: 'moto',
      titulo: 'No aplicativo, o preço é outro',
      texto: 'Comissão de 25% e mais R$\u00a01,00 por pedido',
      lados: [
        {
          titulo: 'Balcão',
          linhas: [
            { rotulo: 'Custo', valor: 'R$\u00a018,00' },
            { rotulo: 'Percentuais', valor: '40%' },
            { rotulo: 'Divisor', valor: '0,60' },
          ],
          total: { rotulo: 'Preço', valor: 'R$\u00a030,00' },
        },
        {
          titulo: 'Aplicativo',
          linhas: [
            { rotulo: 'Custo + taxa fixa', valor: 'R$\u00a019,00' },
            { rotulo: 'Percentuais', valor: '62%' },
            { rotulo: 'Divisor', valor: '0,38' },
          ],
          total: { rotulo: 'Preço', valor: 'R$\u00a050,00' },
        },
      ],
      lembre: 'Mesmo lanche, mesmo lucro de 15%, preços diferentes.',
      notas:
        'No aplicativo, a comissão de 25% entra no lugar do cartão de 3%: 4% + 25% + 18% + 15% = 62%. A taxa de R$\u00a01,00 é em reais, então soma no custo. As taxas são didáticas: cada aplicativo e plano tem as suas. Discuta: o cliente paga R$\u00a050,00? Alternativas são aceitar lucro menor, montar combos ou atender pedidos pelo WhatsApp da casa.',
    },
    {
      tipo: 'conta',
      parte: 'Decisões',
      icone: 'alvo',
      titulo: 'Quanto vender para não ter prejuízo',
      texto: 'O que cada hambúrguer deixa para pagar o custo fixo',
      linhas: [
        { rotulo: 'Preço', valor: 'R$\u00a030,00' },
        { rotulo: 'Custo', valor: '− R$\u00a018,00' },
        { rotulo: 'Impostos e taxas', valor: '− R$\u00a02,10' },
      ],
      total: { rotulo: 'Margem de contribuição', valor: 'R$\u00a09,90' },
      formula: {
        a: { nome: 'Custo fixo do mês', valor: 'R$\u00a05.400,00' },
        sinal: '÷',
        b: { nome: 'Cada venda deixa', valor: 'R$\u00a09,90' },
        resultado: { nome: 'Ponto de equilíbrio', valor: '546 vendas' },
      },
      duvida: {
        pergunta: 'O que é margem de contribuição?',
        resposta: [
          'É o que sobra de cada venda depois de pagar o custo e os impostos e taxas: R$\u00a030,00 − R$\u00a018,00 − R$\u00a02,10 = R$\u00a09,90.',
          'Esse valor ainda não é lucro: primeiro ele paga as contas do mês. Com R$\u00a05.400,00 de custo fixo, são necessárias 546 vendas para empatar.',
          'Depois disso, cada hambúrguer a mais deixa R$\u00a09,90 de lucro.',
        ],
      },
      notas:
        'R$\u00a05.400,00 ÷ R$\u00a09,90 = 545,45. Como não se vende meio hambúrguer, arredonda-se para cima: 546. São 21 por dia em 26 dias de casa aberta. A conta supõe que a casa só venda esse lanche e que o preparo seja pago por lanche feito; com cozinheiro de salário fixo, o salário entra no custo fixo e o número sobe. A partir daí, os R$\u00a09,90 de cada venda viram lucro.',
    },
    {
      tipo: 'desafio',
      parte: 'Decisões',
      icone: 'lapis',
      titulo: 'Sua vez: a encomenda da festa',
      texto: 'A cliente quer 100 brigadeiros e oferece R$\u00a0220,00.',
      dados: [
        { rotulo: 'Preço normal', valor: 'R$\u00a0300,00' },
        { rotulo: 'Custo de cada um', valor: 'R$\u00a01,50' },
        { rotulo: 'Impostos e taxas', valor: '7%' },
        { rotulo: 'Custo fixo', valor: '18%' },
      ],
      pergunta: 'Dá para aceitar? Prove com a conta.',
      resposta: {
        linhas: [
          { rotulo: 'Oferta', valor: 'R$\u00a0220,00' },
          { rotulo: 'Custo dos 100', valor: '− R$\u00a0150,00' },
          { rotulo: 'Impostos e taxas', valor: '− R$\u00a015,40' },
          { rotulo: 'Custo fixo', valor: '− R$\u00a054,00' },
        ],
        total: { rotulo: 'Lucro', valor: 'R$\u00a00,60' },
      },
      notas:
        'Dá para aceitar sem prejuízo, mas o lucro cai de R$\u00a075,00 para R$\u00a00,60. O custo fixo é 18% do preço normal: R$\u00a054,00, e não baixa com o desconto. O preço mínimo é R$\u00a0219,36: (R$\u00a0150,00 + R$\u00a054,00) ÷ 0,93, arredondado para cima. Peça uma contraproposta: R$\u00a0260,00 deixa R$\u00a037,80. Discuta: vale ocupar mais de três horas de cozinha por R$\u00a00,60? E se for o primeiro pedido de uma cliente que faz festas todo mês?',
    },
    {
      tipo: 'fim',
      icone: 'certo',
      titulo: 'Para não esquecer',
      resumo: [
        'Custo da porção é ingrediente, preparo e embalagem.',
        'Use o peso comprado e divida pelo rendimento.',
        'Preço é o custo dividido pelo markup divisor. Faça a prova real.',
        'No aplicativo, refaça a conta com a comissão.',
      ],
      notas:
        'Volte aos palpites do começo da aula: alguém chegou perto dos R$\u00a018,00 de custo? Siga para os casos do MaxPrice, em Treinar, e depois peça que cada aluno monte a ficha técnica de uma receita de casa em Simular.',
    },
  ],
}
