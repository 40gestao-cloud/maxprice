// Aula do Comércio. Três lojas do começo ao fim: arroz (SuperMax), camiseta (MaxLook)
// e caixa de som (TechMax). Os produtos são outros nos casos de Treinar, para a aula não dar a resposta.
// Os números são conferidos pelo motor em aulas.test.ts. Mudou um, rode o teste
// e gere o PPTX de novo (design/aulas/LEIAME.md).
import type { Aula } from './tipos'

export const AULA_COMERCIO: Aula = {
  nicho: 'comercio_varejo',
  titulo: 'Formação de preço no Comércio',
  arquivo: 'maxprice-comercio.pptx',
  slides: [
    {
      tipo: 'capa',
      icone: 'loja',
      titulo: 'Quanto cobrar',
      destaque: 'no Comércio',
      texto: 'Do custo ao lucro, em três lojas de exemplo',
      notas:
        'Abra perguntando: quem já vendeu alguma coisa? Como escolheu o preço? Anote as respostas no quadro. Quase sempre aparece "dobrei o que paguei" ou "olhei o concorrente". Volte a elas no fim da aula.',
    },
    {
      tipo: 'roteiro',
      icone: 'mapa',
      titulo: 'O caminho da aula',
      texto: 'Toque em uma parte para ir direto a ela.',
      partes: [
        { icone: 'caixa', titulo: 'Custo', texto: 'A mercadoria pronta' },
        { icone: 'cartao', titulo: 'Impostos e taxas', texto: 'O que cada venda paga' },
        { icone: 'casa', titulo: 'Custo fixo', texto: 'As contas do mês' },
        { icone: 'moedas', titulo: 'Lucro', texto: 'O que sobra de verdade' },
        { icone: 'calculadora', titulo: 'A conta do preço', texto: 'Juntando tudo' },
        { icone: 'balanca', titulo: 'Decisões', texto: 'Desconto e concorrência' },
      ],
      notas:
        'A aula rende dois ou três encontros. Sugestão: no primeiro, Custo e Impostos e taxas; no segundo, Custo fixo e Lucro; no terceiro, A conta do preço e Decisões. Cada encontro tem um exercício para a turma resolver antes de ver a resposta.',
    },
    {
      tipo: 'partes',
      icone: 'etiqueta',
      titulo: 'O que cabe dentro de um preço',
      texto: 'Uma camiseta da MaxLook, vendida a R$\u00a060,00',
      partes: [
        { parte: 'custo', rotulo: 'Custo', valor: 'R$\u00a036,00', percentual: 60 },
        { parte: 'taxas', rotulo: 'Impostos e taxas', valor: 'R$\u00a06,00', percentual: 10 },
        { parte: 'custo_fixo', rotulo: 'Custo fixo', valor: 'R$\u00a09,00', percentual: 15 },
        { parte: 'lucro', rotulo: 'Lucro', valor: 'R$\u00a09,00', percentual: 15 },
      ],
      lembre: 'O cliente paga tudo isso. Só uma parte é lucro.',
      notas:
        'Este é o mapa da aula. Antes de mostrar os valores, pergunte quanto a turma acha que sobra de lucro em uma camiseta de R$\u00a060,00. Cada parte da barra será explicada, e o preço será calculado passo a passo.',
    },
    {
      tipo: 'cartoes',
      icone: 'loja',
      titulo: 'Três lojas, três jeitos de ganhar',
      texto: 'Vamos acompanhar um produto de cada uma.',
      cartoes: [
        {
          icone: 'cesta',
          titulo: 'SuperMax',
          cena: 'supermax',
          texto: 'Arroz 5 kg. Vende muito e ganha pouco em cada pacote.',
        },
        {
          icone: 'camiseta',
          titulo: 'MaxLook',
          cena: 'maxlook',
          texto: 'Camiseta. Precisa vender antes que a moda passe.',
        },
        {
          icone: 'som',
          titulo: 'TechMax',
          cena: 'techmax',
          texto: 'Caixa de som. Produto caro, que dá garantia.',
        },
      ],
      notas:
        'As lojas são fictícias, do ecossistema PortalMax. Pergunte em qual delas a turma acha que se ganha mais por unidade vendida e em qual se ganha mais no mês. A resposta aparece na parte de Lucro.',
    },

    // ---------- custo ----------
    {
      tipo: 'conceito',
      parte: 'Custo',
      icone: 'caixa',
      titulo: 'O que é custo',
      definicao: 'Tudo o que a loja gasta para ter a mercadoria pronta para vender.',
      exemplos: [
        {
          icone: 'cesta',
          titulo: 'Arroz',
          texto: 'O pacote e o frete do fornecedor até o mercado.',
        },
        {
          icone: 'camiseta',
          titulo: 'Camiseta',
          texto: 'A peça, o frete, a etiqueta e a sacola que vai com o cliente.',
        },
        {
          icone: 'som',
          titulo: 'Caixa de som',
          texto: 'O aparelho, o frete e a caixa reforçada para não quebrar.',
        },
      ],
      lembre: 'Gastou por causa daquela mercadoria? É custo.',
      notas:
        'Começa a primeira parte. Pergunte o que a turma acha que entra no custo de uma camiseta além do preço que a loja pagou ao fornecedor. Anote as respostas: frete, etiqueta, sacola e peças perdidas vão aparecer nos próximos slides. Dê o contraexemplo: o aluguel da loja não é custo da camiseta, porque a loja paga o aluguel mesmo que não compre nenhuma camiseta. Na contabilidade, esse custo aparece como CMV, custo da mercadoria vendida. Peça que cada aluno escolha um objeto da mochila e liste o que entrou no custo dele.',
    },
    {
      tipo: 'conta',
      parte: 'Custo',
      icone: 'camiseta',
      titulo: 'O custo de uma camiseta',
      texto: 'A MaxLook comprou 40 camisetas. O frete do pedido foi R$\u00a0100,00.',
      linhas: [
        { rotulo: 'Preço de compra', valor: 'R$\u00a032,00' },
        { rotulo: 'Frete: R$\u00a0100,00 ÷ 40', valor: 'R$\u00a02,50' },
        { rotulo: 'Embalagem', valor: 'R$\u00a01,50' },
      ],
      total: { rotulo: 'Custo de cada camiseta', valor: 'R$\u00a036,00' },
      lembre: 'O frete é do pedido inteiro: divida pelas peças.',
      notas:
        'O erro comum é parar nos R$\u00a032,00 da nota. Pergunte: se a loja comprasse só 10 camisetas com o mesmo frete, quanto custaria cada uma? O frete iria a R$\u00a010,00 por peça e o custo a R$\u00a043,50. Por isso comprar pouco sai caro.',
    },
    {
      tipo: 'quadro',
      parte: 'Custo',
      icone: 'loja',
      titulo: 'O custo nas três lojas',
      texto: 'Valores de cada unidade',
      colunas: ['Arroz', 'Camiseta', 'Caixa de som'],
      linhas: [
        { rotulo: 'Compra', valores: ['R$\u00a021,00', 'R$\u00a032,00', 'R$\u00a0124,00'] },
        { rotulo: 'Frete', valores: ['R$\u00a01,00', 'R$\u00a02,50', 'R$\u00a04,00'] },
        { rotulo: 'Embalagem', valores: ['não tem', 'R$\u00a01,50', 'R$\u00a02,00'] },
        {
          rotulo: 'Custo',
          valores: ['R$\u00a022,00', 'R$\u00a036,00', 'R$\u00a0130,00'],
          destaque: 'total',
        },
      ],
      lembre: 'Esquecer o frete do arroz leva quase todo o lucro.',
      notas:
        'Pedidos: 50 pacotes de arroz com frete de R$\u00a050,00; 40 camisetas com frete de R$\u00a0100,00; 20 caixas de som com frete de R$\u00a080,00. No arroz, o preço certo será R$\u00a027,50, com lucro de R$\u00a01,10. Quem esquece o frete calcula R$\u00a026,25 e perde R$\u00a00,05 em cada pacote. R$\u00a01,00 parece pouco, mas no mercado é quase o lucro todo.',
    },
    {
      tipo: 'conceito',
      parte: 'Custo',
      icone: 'alerta',
      titulo: 'Perdas também são custo',
      definicao: 'Mercadoria que a loja pagou, mas não vai conseguir vender.',
      exemplos: [
        {
          icone: 'cesta',
          titulo: 'No mercado',
          texto: 'Iogurte vencido, fruta estragada, pacote de arroz rasgado.',
        },
        {
          icone: 'camiseta',
          titulo: 'Na loja de roupas',
          texto: 'Peça com defeito, manchada no provador ou furtada.',
        },
        {
          icone: 'som',
          titulo: 'Na loja de eletrônicos',
          texto: 'Aparelho que caiu no estoque ou voltou sem conserto.',
        },
      ],
      lembre: 'Quem paga a peça perdida são as peças vendidas.',
      notas:
        'Pergunte onde a turma já viu produto sendo jogado fora. Comente que a loja pode reduzir a perda: conferir a entrega, vender primeiro o que vence antes, cuidar do estoque. Mercadoria parada não é perda ainda, mas costuma virar quando precisa ser vendida abaixo do custo.',
    },
    {
      tipo: 'cartoes',
      parte: 'Custo',
      icone: 'caixa',
      titulo: 'Quanto a perda aumenta o custo',
      texto: 'E se 2 das 40 camisetas chegarem com defeito?',
      cartoes: [
        { icone: 'caminhao', titulo: '40 compradas', texto: 'Compra e frete: R$\u00a034,50 cada.' },
        { icone: 'alerta', titulo: '2 com defeito', texto: 'São 5% do pedido.' },
        { icone: 'camiseta', titulo: '38 peças boas', texto: 'Elas pagam pelas 40.' },
      ],
      formula: {
        a: { nome: 'Compra e frete', valor: 'R$\u00a034,50' },
        sinal: '÷',
        b: { nome: '1 − 0,05', valor: '0,95' },
        resultado: { nome: 'Por peça boa', valor: 'R$\u00a036,32' },
      },
      lembre: 'Perda se divide. Somar 5% daria R$\u00a036,23, e faltaria.',
      notas:
        'Confira com a turma: 40 × R$\u00a034,50 = R$\u00a01.380,00; dividido por 38 peças dá R$\u00a036,32. A embalagem fica de fora porque só é usada na venda. Nos próximos slides o exemplo segue sem perdas, com custo de R$\u00a036,00.',
    },
    {
      tipo: 'desafio',
      parte: 'Custo',
      icone: 'lapis',
      titulo: 'Sua vez: o custo do caderno',
      texto: 'Uma papelaria comprou cadernos para a volta às aulas.',
      dados: [
        { rotulo: 'Cadernos', valor: '100' },
        { rotulo: 'Preço de cada um', valor: 'R$\u00a08,00' },
        { rotulo: 'Frete do pedido', valor: 'R$\u00a0120,00' },
        { rotulo: 'Sacola', valor: 'R$\u00a00,30' },
      ],
      pergunta: 'Quanto custa cada caderno?',
      resposta: {
        linhas: [
          { rotulo: 'Compra', valor: 'R$\u00a08,00' },
          { rotulo: 'R$\u00a0120,00 ÷ 100', valor: 'R$\u00a01,20' },
          { rotulo: 'Sacola', valor: 'R$\u00a00,30' },
        ],
        total: { rotulo: 'Custo', valor: 'R$\u00a09,50' },
      },
      notas:
        'Dê três minutos, em duplas. Erros esperados: somar os R$\u00a0120,00 inteiros (R$\u00a0128,30) ou esquecer a sacola (R$\u00a09,20). Para quem terminar antes: e se 4 cadernos vierem molhados? (R$\u00a09,20 ÷ 0,96 = R$\u00a09,58; com a sacola, R$\u00a09,88.)',
    },

    // ---------- impostos e taxas ----------
    {
      tipo: 'conceito',
      parte: 'Impostos e taxas',
      icone: 'cartao',
      titulo: 'O que são impostos e taxas',
      texto: 'Exemplos em uma camiseta de R$\u00a060,00',
      definicao: 'Gastos que só existem quando a venda acontece, em percentual do preço.',
      exemplos: [
        {
          icone: 'recibo',
          titulo: 'Imposto',
          texto: 'A 6%, são R$\u00a03,60 que a loja repassa ao governo.',
        },
        {
          icone: 'cartao',
          titulo: 'Taxa do cartão',
          texto: 'A 4%, são R$\u00a02,40 que ficam com a maquininha.',
        },
        {
          icone: 'pessoas',
          titulo: 'Comissão',
          texto: 'A 5%, seriam R$\u00a03,00 para quem fez a venda.',
        },
      ],
      lembre: 'Vendeu mais caro, paga mais. Não vendeu, não paga.',
      duvida: {
        pergunta: 'Por que o imposto é calculado sobre o preço, e não sobre o custo?',
        resposta: [
          'O governo e a maquininha cobram sobre o valor que o cliente paga, porque esse é o valor da venda. Ninguém pergunta quanto a camiseta custou para a loja.',
          'A R$\u00a060,00, 6% de imposto são R$\u00a03,60 e 4% de cartão são R$\u00a02,40. Cobrando R$\u00a080,00, a loja pagaria mais: R$\u00a04,80 e R$\u00a03,20.',
          'Por isso esses percentuais entram no markup divisor, e não somados ao custo.',
        ],
      },
      notas:
        'Segunda parte. Pergunte quem já viu a loja cobrar mais caro no cartão parcelado e por quê. A ideia central: estes gastos só existem quando a venda acontece e crescem junto com o preço. Também se chamam despesas variáveis. Os percentuais são didáticos: o imposto real depende do regime da empresa e quem confirma é o contador. No MEI, o imposto é um valor fixo por mês (DAS) e entra no custo fixo. A MaxLook não paga comissão nos próximos exemplos: imposto de 6% e cartão de 4%, 10% no total.',
    },
    {
      tipo: 'quadro',
      parte: 'Impostos e taxas',
      icone: 'cartao',
      titulo: 'O jeito de pagar muda o que entra',
      texto: 'A mesma camiseta de R$\u00a060,00, com taxas de exemplo',
      colunas: ['Taxa', 'Maquininha', 'A loja recebe'],
      linhas: [
        { rotulo: 'Dinheiro', valores: ['0%', 'R$\u00a00,00', 'R$\u00a060,00'] },
        { rotulo: 'Débito', valores: ['2%', 'R$\u00a01,20', 'R$\u00a058,80'] },
        { rotulo: 'Crédito', valores: ['4%', 'R$\u00a02,40', 'R$\u00a057,60'] },
        { rotulo: 'Parcelado', valores: ['10%', 'R$\u00a06,00', 'R$\u00a054,00'] },
      ],
      lembre: 'Parcelar "sem juros" custa para a loja.',
      notas:
        'As taxas são didáticas: cada maquininha tem as suas. Pergunte por que algumas lojas dão desconto para quem paga em dinheiro ou Pix. No preço, a loja pode usar a taxa da forma de pagamento mais comum ou uma média. Se quase todos parcelam e ela calculou com 2%, o lucro some.',
    },

    // ---------- custo fixo ----------
    {
      tipo: 'conceito',
      parte: 'Custo fixo',
      icone: 'casa',
      titulo: 'O que é custo fixo',
      definicao: 'Contas do mês que chegam mesmo que a loja não venda nada.',
      exemplos: [
        {
          icone: 'cesta',
          titulo: 'No mercado',
          texto: 'Geladeiras ligadas dia e noite, caixas e repositores.',
        },
        {
          icone: 'camiseta',
          titulo: 'Na loja de roupas',
          texto: 'Aluguel do ponto, vendedores e sistema do caixa.',
        },
        {
          icone: 'som',
          titulo: 'Na loja de eletrônicos',
          texto: 'Seguro do estoque, alarme, internet e contador.',
        },
      ],
      lembre: 'R$\u00a06.000,00 por mês são R$\u00a0200,00 por dia, até no domingo.',
      duvida: {
        pergunta: 'Qual a diferença entre custo e custo fixo?',
        resposta: [
          'Custo é o que a loja gasta por causa de cada mercadoria: a camiseta, o frete dela, a embalagem. Vendeu mais camisetas, gastou mais.',
          'Custo fixo é o que chega todo mês, venda a loja muito ou pouco: aluguel, salários, sistema. Na MaxLook, são R$\u00a06.000,00 por mês, com ou sem cliente.',
          'Teste rápido: se a loja não vendesse nada no mês, esse gasto continuaria? Se continua, é custo fixo.',
        ],
      },
      notas:
        'Terceira parte. Peça que a turma liste as contas de uma loja que chegam mesmo num mês sem vendas: aluguel, salários, energia, internet, sistema, contador. Guarde a lista para comparar com o próximo slide. Fixo não quer dizer que o valor nunca muda: a energia varia um pouco. Quer dizer que a conta não depende de cada venda. O salário do dono (pró-labore) também entra aqui. Quem não coloca trabalha de graça e acha que teve lucro.',
    },
    {
      tipo: 'conta',
      parte: 'Custo fixo',
      icone: 'calendario',
      titulo: 'Das contas do mês ao percentual',
      texto: 'A MaxLook vende R$\u00a040.000,00 em um mês normal.',
      linhas: [
        { rotulo: 'Aluguel', valor: 'R$\u00a02.500,00' },
        { rotulo: 'Salários, com o do dono', valor: 'R$\u00a02.800,00' },
        { rotulo: 'Energia, água e internet', valor: 'R$\u00a0450,00' },
        { rotulo: 'Sistema e contador', valor: 'R$\u00a0250,00' },
      ],
      total: { rotulo: 'Custo fixo do mês', valor: 'R$\u00a06.000,00' },
      formula: {
        a: { nome: 'Custo fixo', valor: 'R$\u00a06.000,00' },
        sinal: '÷',
        b: { nome: 'Vendas do mês', valor: 'R$\u00a040.000,00' },
        resultado: { nome: 'De cada venda', valor: '15%' },
      },
      notas:
        'R$\u00a06.000,00 ÷ R$\u00a040.000,00 = 0,15, ou 15%. De cada R$\u00a060,00 vendidos, R$\u00a09,00 vão para essas contas. Use o faturamento de um mês normal, não o de dezembro. Os valores são didáticos; peça que a turma diga o que falta na lista (limpeza, seguro, divulgação).',
    },
    {
      tipo: 'quadro',
      parte: 'Custo fixo',
      icone: 'queda',
      titulo: 'E se a loja vender menos?',
      texto: 'O custo fixo continua em R$\u00a06.000,00.',
      colunas: ['Vendas do mês', 'Peso do fixo', 'Em R$\u00a060,00'],
      linhas: [
        { rotulo: 'Mês forte', valores: ['R$\u00a060.000,00', '10%', 'R$\u00a06,00'] },
        { rotulo: 'Mês normal', valores: ['R$\u00a040.000,00', '15%', 'R$\u00a09,00'] },
        { rotulo: 'Mês fraco', valores: ['R$\u00a020.000,00', '30%', 'R$\u00a018,00'] },
      ],
      lembre: 'No mês fraco, a camiseta de R$\u00a060,00 fica sem lucro.',
      notas:
        'Faça a conta do mês fraco no quadro: R$\u00a060,00 − R$\u00a036,00 de custo − R$\u00a06,00 de impostos e taxas − R$\u00a018,00 de custo fixo = zero. O aluguel não mudou; mudou a quantidade de vendas que ajuda a pagá-lo. Pergunte: a loja deve aumentar o preço no mês fraco? Discuta o risco de vender menos ainda.',
    },
    {
      tipo: 'classificar',
      parte: 'Custo fixo',
      icone: 'pergunta',
      titulo: 'Onde entra cada gasto?',
      texto: 'Toque em cada um para ver a resposta.',
      opcoes: ['Custo', 'Impostos e taxas', 'Custo fixo'],
      itens: [
        { nome: 'Frete do fornecedor', resposta: 0, icone: 'caminhao' },
        { nome: 'Salário do caixa', resposta: 2, icone: 'pessoas' },
        { nome: 'Comissão do vendedor', resposta: 1, icone: 'porcentagem' },
        { nome: 'Sacola da loja', resposta: 0, icone: 'cesta' },
        { nome: 'Taxa do cartão', resposta: 1, icone: 'cartao' },
        { nome: 'Internet', resposta: 2, icone: 'internet' },
      ],
      notas:
        'Peça que a turma responda antes de revelar: custo, imposto e taxa ou custo fixo? Custo: frete do fornecedor e sacola. Impostos e taxas: comissão e taxa do cartão. Custo fixo: salário do caixa e internet. Vale discutir salário × comissão: os dois vão para o vendedor, mas o salário é pago mesmo sem vendas.',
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
          icone: 'cesta',
          titulo: 'Arroz de R$\u00a027,50',
          texto: 'Sobra R$\u00a01,10. O mercado ganha na quantidade.',
        },
        {
          icone: 'camiseta',
          titulo: 'Camiseta de R$\u00a060,00',
          texto: 'Sobram R$\u00a09,00. Ajudam a cobrir o que encalhar.',
        },
        {
          icone: 'som',
          titulo: 'Caixa de som de R$\u00a0200,00',
          texto: 'Sobram R$\u00a020,00. Vende pouco, mas cada venda pesa.',
        },
      ],
      lembre: 'Lucro não é o salário do dono nem o dinheiro do caixa.',
      notas:
        'Quarta parte. Retome a pergunta do começo: em qual das três lojas se ganha mais por unidade, e em qual se ganha mais no mês? Deixe a turma votar antes de mostrar os números. O salário do dono já entrou no custo fixo. O dinheiro do caixa ainda vai pagar fornecedor, imposto e aluguel. O lucro serve para três coisas: reserva para meses fracos, crescimento (mais estoque, reforma) e retorno de quem investiu. O percentual é uma decisão: depende do produto, da concorrência e da velocidade de venda.',
    },
    {
      tipo: 'conta',
      parte: 'Lucro',
      icone: 'cofre',
      titulo: 'Vendeu R$\u00a040.000,00. Ganhou quanto?',
      texto: 'O mês da MaxLook, se tudo fosse vendido como a camiseta',
      linhas: [
        { rotulo: 'Vendas do mês', valor: 'R$\u00a040.000,00' },
        { rotulo: 'Custo das mercadorias', valor: '− R$\u00a024.000,00' },
        { rotulo: 'Impostos e taxas', valor: '− R$\u00a04.000,00' },
        { rotulo: 'Custo fixo', valor: '− R$\u00a06.000,00' },
      ],
      total: { rotulo: 'Lucro', valor: 'R$\u00a06.000,00' },
      lembre: 'Faturar não é lucrar: de cada R$\u00a0100,00, sobram R$\u00a015,00.',
      notas:
        'Conte a história do dono que viu R$\u00a040.000,00 entrarem na conta, comprou uma moto e não conseguiu pagar o fornecedor. Faturamento é tudo o que entrou pelas vendas. Lucro é o que restou: 15% de R$\u00a040.000,00 = R$\u00a06.000,00. É coincidência o lucro ser igual ao custo fixo: os dois são 15% neste exemplo.',
    },
    {
      tipo: 'quadro',
      parte: 'Lucro',
      icone: 'crescer',
      titulo: 'Lucro pequeno pode render mais',
      texto: 'Quantidades de exemplo, em um mês',
      colunas: ['Arroz', 'Camiseta', 'Caixa de som'],
      linhas: [
        { rotulo: 'Lucro em cada um', valores: ['R$\u00a01,10', 'R$\u00a09,00', 'R$\u00a020,00'] },
        { rotulo: 'Vendas no mês', valores: ['2.000', '150', '30'] },
        {
          rotulo: 'Lucro do mês',
          valores: ['R$\u00a02.200,00', 'R$\u00a01.350,00', 'R$\u00a0600,00'],
          destaque: 'lucro',
        },
      ],
      lembre: 'Olhe o lucro de cada unidade e quantas saem por mês.',
      notas:
        'Retome a pergunta do começo: em qual loja se ganha mais por unidade? Na de eletrônicos. E no mês? No mercado, com o arroz. A velocidade com que o produto sai da prateleira se chama giro. Produto de giro alto aceita margem menor; produto que demora precisa de margem maior.',
    },

    // ---------- a conta ----------
    {
      tipo: 'passos',
      parte: 'A conta do preço',
      icone: 'calculadora',
      titulo: 'O preço em três passos',
      texto: 'Camiseta: imposto 6%, cartão 4%, custo fixo 15%, lucro 15%',
      passos: [
        {
          rotulo: 'Some os percentuais',
          valor: '6% + 4% + 15% + 15% = 40%',
          duvida: {
            pergunta: 'Por que somar os percentuais?',
            resposta: [
              'Cada percentual é uma fatia do preço de venda que já tem dono: 6% vão para o imposto, 4% para a maquininha, 15% pagam as contas do mês e 15% são o seu lucro.',
              'Somando, 40% de cada venda já estão comprometidos antes de pagar a mercadoria. De cada R$\u00a0100,00 vendidos, R$\u00a040,00 têm destino certo.',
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
              '1 − 0,40 = 0,60. Ou seja, só 60% do preço sobram para pagar a camiseta. Esse 0,60 é o markup divisor.',
            ],
          },
        },
        {
          rotulo: 'Divida o custo pelo divisor',
          valor: 'R$\u00a036,00 ÷ 0,60',
          duvida: {
            pergunta: 'Por que dividir, e não multiplicar?',
            resposta: [
              'Os R$\u00a036,00 da camiseta precisam caber nos 60% que sobram. Então R$\u00a036,00 são 60% do preço.',
              'Pela regra de três: se 60% são R$\u00a036,00, 10% são R$\u00a06,00 e 100% são R$\u00a060,00. Dividir por 0,60 faz essa conta de uma vez.',
              'Na calculadora: 36 ÷ 0,6 = 60.',
            ],
          },
        },
      ],
      formula: {
        a: { nome: 'Custo', valor: 'R$\u00a036,00' },
        sinal: '÷',
        b: { nome: 'Markup divisor', valor: '0,60' },
        resultado: { nome: 'Preço', valor: 'R$\u00a060,00' },
      },
      notas:
        'Quinta parte, o centro da aula. Até aqui a turma viu cada pedaço do preço separado. Agora eles se juntam numa conta só. Peça que tenham papel e calculadora à mão. Explique o divisor assim: se 40% do preço já tem dono, sobram 60% para pagar o custo. Então R$\u00a036,00 são 60% do preço. Se 60% são R$\u00a036,00, 10% são R$\u00a06,00 e 100% são R$\u00a060,00. Faça a conta no quadro com a turma antes de mostrar a divisão.',
    },
    {
      tipo: 'quadro',
      parte: 'A conta do preço',
      icone: 'loja',
      titulo: 'A mesma conta nas três lojas',
      colunas: ['Arroz', 'Camiseta', 'Caixa de som'],
      linhas: [
        { rotulo: 'Custo', valores: ['R$\u00a022,00', 'R$\u00a036,00', 'R$\u00a0130,00'] },
        { rotulo: 'Impostos e taxas', valores: ['8%', '10%', '10%'] },
        { rotulo: 'Custo fixo', valores: ['8%', '15%', '15%'] },
        { rotulo: 'Lucro', valores: ['4%', '15%', '10%'] },
        { rotulo: 'Divisor', valores: ['0,80', '0,60', '0,65'] },
        {
          rotulo: 'Preço',
          valores: ['R$\u00a027,50', 'R$\u00a060,00', 'R$\u00a0200,00'],
          destaque: 'total',
        },
      ],
      lembre: 'A conta é a mesma. O que muda são os percentuais.',
      notas:
        'Divida a turma em três grupos, um por loja. Cada grupo calcula o divisor e o preço antes de você mostrar. Arroz: 8% + 8% + 4% = 20%, divisor 0,80. Camiseta: 40%, divisor 0,60. Caixa de som: 35%, divisor 0,65. Pergunte por que o mercado usa custo fixo e lucro menores: vende muito, então dilui as contas.',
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
            { rotulo: 'Preço', valor: 'R$\u00a050,40' },
            { rotulo: 'Impostos e taxas', valor: 'R$\u00a05,04' },
            { rotulo: 'Custo fixo', valor: 'R$\u00a09,00' },
          ],
          total: { rotulo: 'Lucro', valor: 'R$\u00a00,36' },
          duvida: {
            pergunta: 'Por que somar 40% ao custo dá errado?',
            resposta: [
              'R$\u00a036,00 + 40% = R$\u00a050,40. Parece certo, mas os 40% foram calculados sobre o custo, e quem paga imposto, taxa e lucro é o preço de venda.',
              'Vendendo a R$\u00a050,40, saem R$\u00a05,04 de impostos e taxas e os mesmos R$\u00a09,00 de custo fixo (as contas do mês não diminuem porque o preço caiu). Do lucro de R$\u00a09,00 que você queria, sobram R$\u00a00,36.',
            ],
          },
        },
        {
          titulo: 'Custo ÷ 0,60',
          marca: 'certo',
          linhas: [
            { rotulo: 'Preço', valor: 'R$\u00a060,00' },
            { rotulo: 'Impostos e taxas', valor: 'R$\u00a06,00' },
            { rotulo: 'Custo fixo', valor: 'R$\u00a09,00' },
          ],
          total: { rotulo: 'Lucro', valor: 'R$\u00a09,00' },
          duvida: {
            pergunta: 'Como saber que R$\u00a060,00 está certo?',
            resposta: [
              'Faça a prova real, que é a conta de volta, sempre sobre o preço: 10% de R$\u00a060,00 são R$\u00a06,00 de impostos e taxas, e 15% são R$\u00a09,00 de custo fixo.',
              'R$\u00a060,00 − R$\u00a036,00 − R$\u00a06,00 − R$\u00a09,00 = R$\u00a09,00 de lucro, que são exatamente os 15% de R$\u00a060,00.',
            ],
          },
        },
      ],
      lembre: 'Os percentuais são cobrados sobre o preço, não sobre o custo.',
      notas:
        'R$\u00a036,00 + 40% = R$\u00a050,40. Parece certo, mas os 40% são cobrados sobre R$\u00a050,40, e não sobre R$\u00a036,00. O aluguel continua o mesmo: R$\u00a09,00 por camiseta. O lucro esperado era R$\u00a09,00 e sobra R$\u00a00,36. Este é o ponto central da aula. Repita com o arroz: R$\u00a022,00 + 20% = R$\u00a026,40, e o lucro cai de R$\u00a01,10 para R$\u00a00,09. O lado certo é a prova real: calculou o preço, faça o caminho de volta. Se o lucro que sobra não é o percentual escolhido, há erro na conta. Peça a prova da caixa de som: R$\u00a0200,00 − R$\u00a0130,00 − R$\u00a020,00 − R$\u00a030,00 = R$\u00a020,00, que são 10% de R$\u00a0200,00.',
    },
    {
      tipo: 'comparar',
      parte: 'A conta do preço',
      icone: 'balanca',
      titulo: 'Margem e markup são diferentes',
      texto: 'A mesma camiseta, vista de dois lados',
      lados: [
        {
          titulo: 'Margem',
          linhas: [
            { rotulo: 'Compara', valor: 'lucro com preço' },
            { rotulo: 'Conta', valor: 'R$\u00a09,00 ÷ R$\u00a060,00' },
          ],
          total: { rotulo: 'Do preço, é lucro', valor: '15%' },
          duvida: {
            pergunta: 'O que é margem?',
            resposta: [
              'Margem é a parte do preço de venda que fica com você como lucro. A conta é lucro ÷ preço.',
              'R$\u00a09,00 ÷ R$\u00a060,00 = 0,15, ou seja, 15%. De cada R$\u00a0100,00 que entram no caixa, R$\u00a015,00 são lucro.',
              'É a margem que responde à pergunta "quanto eu ganho?".',
            ],
          },
        },
        {
          titulo: 'Markup',
          linhas: [
            { rotulo: 'Compara', valor: 'preço com custo' },
            { rotulo: 'Conta', valor: 'R$\u00a024,00 ÷ R$\u00a036,00' },
          ],
          total: { rotulo: 'Acima do custo', valor: '66,67%' },
          duvida: {
            pergunta: 'O que é markup?',
            resposta: [
              'Markup é quanto o preço está acima do custo. A conta é (preço − custo) ÷ custo.',
              'R$\u00a060,00 − R$\u00a036,00 = R$\u00a024,00 acima do custo, e R$\u00a024,00 ÷ R$\u00a036,00 = 66,67%. Mas desses R$\u00a024,00 ainda saem R$\u00a06,00 de impostos e taxas e R$\u00a09,00 de custo fixo: não é tudo lucro.',
              'Há quem fale em markup multiplicador: 1 ÷ 0,60 ≈ 1,67. Multiplicar o custo por ele ou dividir por 0,60 leva ao mesmo preço.',
            ],
          },
        },
      ],
      lembre: 'Quem diz "ganho 66%" ganha, na verdade, 15% do preço.',
      notas:
        'R$\u00a024,00 é a diferença entre o preço e o custo (R$\u00a060,00 − R$\u00a036,00). Desse valor ainda saem impostos, taxas e custo fixo. Por isso, quem diz "ganho 66% em cima" ganha, na verdade, 15% do preço. No arroz, o markup é 25% e a margem, 4%.',
    },
    {
      tipo: 'desafio',
      parte: 'A conta do preço',
      icone: 'lapis',
      titulo: 'Sua vez: o preço da mochila',
      texto: 'A MaxLook vai vender mochilas. Ajude a colocar o preço.',
      dados: [
        { rotulo: 'Custo', valor: 'R$\u00a084,00' },
        { rotulo: 'Impostos e taxas', valor: '10%' },
        { rotulo: 'Custo fixo', valor: '20%' },
        { rotulo: 'Lucro desejado', valor: '14%' },
      ],
      pergunta: 'Qual é o preço? E quanto sobra de lucro?',
      resposta: {
        linhas: [
          { rotulo: 'Percentuais', valor: '44%' },
          { rotulo: 'Divisor', valor: '0,56' },
          { rotulo: 'Preço', valor: 'R$\u00a0150,00' },
        ],
        total: { rotulo: 'Lucro', valor: 'R$\u00a021,00' },
      },
      notas:
        'Dê cinco minutos e peça a prova real: R$\u00a0150,00 − R$\u00a084,00 − R$\u00a015,00 − R$\u00a030,00 = R$\u00a021,00, que são 14% de R$\u00a0150,00. Quem chegar a R$\u00a0120,96 somou 44% ao custo: volte ao slide do erro mais comum.',
    },

    // ---------- decisões ----------
    {
      tipo: 'tabela',
      parte: 'Decisões',
      icone: 'porcentagem',
      titulo: 'Quanto custa dar desconto',
      texto: 'Na camiseta de R$\u00a060,00. O vizinho vende por R$\u00a052,00.',
      colunas: ['Desconto', 'Preço', 'Resultado'],
      linhas: [
        { celulas: ['Sem desconto', 'R$\u00a060,00', 'Lucro de R$\u00a09,00'], situacao: 'lucro' },
        { celulas: ['10%', 'R$\u00a054,00', 'Lucro de R$\u00a03,60'], situacao: 'lucro' },
        {
          celulas: ['Igualar o vizinho', 'R$\u00a052,00', 'Lucro de R$\u00a01,80'],
          situacao: 'lucro',
        },
        { celulas: ['15%', 'R$\u00a051,00', 'Lucro de R$\u00a00,90'], situacao: 'lucro' },
        { celulas: ['20%', 'R$\u00a048,00', 'Prejuízo de R$\u00a01,80'], situacao: 'prejuizo' },
      ],
      lembre: 'Um desconto de 10% levou mais da metade do lucro.',
      notas:
        'Última parte. Com o preço calculado, a loja precisa decidir: dar desconto, fazer promoção, copiar o vizinho, vender no marketplace? Cada slide mostra a conta antes da decisão. Peça que a turma chute antes: quanto o lucro cai com 10% de desconto? O custo de R$\u00a036,00 e o custo fixo de R$\u00a09,00 não mudam, então o desconto sai quase todo do lucro. O preço mínimo é R$\u00a050,00: (R$\u00a036,00 + R$\u00a09,00) ÷ 0,90. Os 15% de custo fixo valem para o preço de R$\u00a060,00: com desconto, o aluguel não fica mais barato. A conta supõe vender a mesma quantidade; o próximo slide mostra o que muda quando se vende mais. Sobre o vizinho: ele pode ter outro custo, porque comprou mais peças, paga menos aluguel ou está queimando estoque. Copiar o preço sem fazer a conta é copiar o problema dele. Peça alternativas à turma: negociar com o fornecedor, vender um kit, oferecer troca fácil ou mostrar que a malha é melhor.',
    },
    {
      tipo: 'comparar',
      parte: 'Decisões',
      icone: 'porcentagem',
      titulo: 'A promoção compensa?',
      texto: 'Quantas camisetas é preciso vender para empatar',
      lados: [
        {
          titulo: 'A R$\u00a060,00',
          linhas: [
            { rotulo: 'Custo e taxas', valor: 'R$\u00a042,00' },
            { rotulo: 'Cada venda deixa', valor: 'R$\u00a018,00' },
            { rotulo: 'Vendas', valor: '100' },
          ],
          total: { rotulo: 'Total', valor: 'R$\u00a01.800,00' },
        },
        {
          titulo: 'A R$\u00a054,00',
          linhas: [
            { rotulo: 'Custo e taxas', valor: 'R$\u00a041,40' },
            { rotulo: 'Cada venda deixa', valor: 'R$\u00a012,60' },
            { rotulo: 'Vendas', valor: '143' },
          ],
          total: { rotulo: 'Total', valor: 'R$\u00a01.801,80' },
        },
      ],
      lembre: 'Com 10% de desconto, só empata se vender 43% a mais.',
      notas:
        'O que cada venda deixa para pagar o custo fixo e formar o lucro se chama margem de contribuição: preço menos custo, impostos e taxas. R$\u00a01.800,00 ÷ R$\u00a012,60 = 142,86, então são 143 camisetas. Discuta quando a promoção vale: para girar estoque parado, trazer cliente novo ou liberar espaço para a próxima coleção.',
    },
    {
      tipo: 'comparar',
      parte: 'Decisões',
      icone: 'carrinho',
      titulo: 'No marketplace, o preço é outro',
      texto: 'O site cobra 16% de comissão e R$\u00a06,00 por venda.',
      lados: [
        {
          titulo: 'Loja própria',
          linhas: [
            { rotulo: 'Custo', valor: 'R$\u00a036,00' },
            { rotulo: 'Percentuais', valor: '40%' },
            { rotulo: 'Divisor', valor: '0,60' },
          ],
          total: { rotulo: 'Preço', valor: 'R$\u00a060,00' },
        },
        {
          titulo: 'Marketplace',
          linhas: [
            { rotulo: 'Custo + taxa fixa', valor: 'R$\u00a042,00' },
            { rotulo: 'Percentuais', valor: '52%' },
            { rotulo: 'Divisor', valor: '0,48' },
          ],
          total: { rotulo: 'Preço', valor: 'R$\u00a087,50' },
        },
      ],
      lembre: 'Mesmo produto, mesmo lucro de 15%, preços diferentes.',
      notas:
        'No marketplace a comissão de 16% entra no lugar da taxa do cartão de 4%: 6% + 16% + 15% + 15% = 52%. A taxa de R$\u00a06,00 é em reais, então soma no custo. As taxas são didáticas: cada site tem as suas. Discuta: vale a pena vender pelo mesmo preço nos dois lugares?',
    },
    {
      tipo: 'conta',
      parte: 'Decisões',
      icone: 'alvo',
      titulo: 'Quanto vender para não ter prejuízo',
      texto: 'O que cada camiseta deixa para pagar o custo fixo',
      linhas: [
        { rotulo: 'Preço', valor: 'R$\u00a060,00' },
        { rotulo: 'Custo', valor: '− R$\u00a036,00' },
        { rotulo: 'Impostos e taxas', valor: '− R$\u00a06,00' },
      ],
      total: { rotulo: 'Margem de contribuição', valor: 'R$\u00a018,00' },
      formula: {
        a: { nome: 'Custo fixo do mês', valor: 'R$\u00a06.000,00' },
        sinal: '÷',
        b: { nome: 'Cada venda deixa', valor: 'R$\u00a018,00' },
        resultado: { nome: 'Ponto de equilíbrio', valor: '334 vendas' },
      },
      duvida: {
        pergunta: 'O que é margem de contribuição?',
        resposta: [
          'É o que sobra de cada venda depois de pagar o custo e os impostos e taxas: R$\u00a060,00 − R$\u00a036,00 − R$\u00a06,00 = R$\u00a018,00.',
          'Esse valor ainda não é lucro: primeiro ele paga as contas do mês. Com R$\u00a06.000,00 de custo fixo, são necessárias 334 vendas para empatar.',
          'Depois disso, cada camiseta a mais deixa R$\u00a018,00 de lucro.',
        ],
      },
      notas:
        'R$\u00a06.000,00 ÷ R$\u00a018,00 = 333,33. Como não se vende um terço de camiseta, arredonda-se para cima: 334. São cerca de 13 por dia em 26 dias de loja aberta. A conta supõe que a loja só venda essa camiseta. A partir daí, os R$\u00a018,00 de cada venda viram lucro.',
    },
    {
      tipo: 'desafio',
      parte: 'Decisões',
      icone: 'lapis',
      titulo: 'Sua vez: o cliente pede 15%',
      texto: 'Ele quer levar a caixa de som da TechMax hoje.',
      dados: [
        { rotulo: 'Preço', valor: 'R$\u00a0200,00' },
        { rotulo: 'Custo', valor: 'R$\u00a0130,00' },
        { rotulo: 'Impostos e taxas', valor: '10%' },
        { rotulo: 'Custo fixo', valor: '15%' },
      ],
      pergunta: 'Dá para aceitar? Prove com a conta.',
      resposta: {
        linhas: [
          { rotulo: 'Novo preço', valor: 'R$\u00a0170,00' },
          { rotulo: 'Custo', valor: '− R$\u00a0130,00' },
          { rotulo: 'Impostos e taxas', valor: '− R$\u00a017,00' },
          { rotulo: 'Custo fixo', valor: '− R$\u00a030,00' },
        ],
        total: { rotulo: 'Prejuízo', valor: 'R$\u00a07,00' },
      },
      notas:
        'O custo fixo é 15% do preço normal: R$\u00a030,00, e não baixa com o desconto. O preço mínimo é (R$\u00a0130,00 + R$\u00a030,00) ÷ 0,90 = R$\u00a0177,78: até 11% de desconto ainda não dá prejuízo. Peça uma contraproposta: 5% de desconto (R$\u00a0190,00) deixa R$\u00a011,00 de lucro. Outra saída é oferecer um brinde barato no lugar do desconto. Pergunta para debate: e se for a última peça do mostruário?',
    },
    {
      tipo: 'fim',
      icone: 'certo',
      titulo: 'Para não esquecer',
      resumo: [
        'Custo é a mercadoria pronta: compra, frete, embalagem e perdas.',
        'Impostos, taxas, custo fixo e lucro são percentuais do preço.',
        'Preço é o custo dividido pelo markup divisor. Faça a prova real.',
        'Antes do desconto, descubra o preço mínimo.',
      ],
      notas:
        'Volte às respostas do começo da aula: "dobrar o que paguei" funcionaria aqui? (R$\u00a072,00: daria lucro, mas poderia ficar caro.) Siga para os casos do MaxPrice, em Treinar, e depois peça que cada aluno precifique um produto em Simular.',
    },
  ],
}
