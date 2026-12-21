// Aula da Beleza. Três atendimentos do MaxStudio: hidratação, barba e limpeza de pele.
// O custo fixo entra pela hora da estrutura, como no simulador desta área.
// Os serviços são outros nos casos de Treinar. Os números são conferidos em aulas.test.ts.
import type { Aula } from './tipos'

export const AULA_BELEZA: Aula = {
  nicho: 'beleza_estetica',
  titulo: 'Formação de preço na Beleza',
  arquivo: 'maxprice-beleza.pptx',
  slides: [
    {
      tipo: 'capa',
      icone: 'tesoura',
      titulo: 'Quanto cobrar',
      destaque: 'na Beleza',
      texto: 'Do produto ao tempo de cadeira, em três atendimentos',
      notas:
        'Abra perguntando: quem já pagou por um corte, uma escova ou uma barba? O que o preço cobria? Anote as respostas no quadro. Quase ninguém fala do tempo e do horário vazio. Volte a elas no fim da aula.',
    },
    {
      tipo: 'roteiro',
      icone: 'mapa',
      titulo: 'O caminho da aula',
      texto: 'Toque em uma parte para ir direto a ela.',
      partes: [
        { icone: 'gota', titulo: 'Custo por cliente', texto: 'Produto e tempo de trabalho' },
        { icone: 'cadeira', titulo: 'Custo fixo por hora', texto: 'Quanto custa a cadeira' },
        { icone: 'cartao', titulo: 'Impostos e taxas', texto: 'E a comissão da equipe' },
        { icone: 'moedas', titulo: 'Lucro', texto: 'O que sobra de verdade' },
        { icone: 'calculadora', titulo: 'A conta do preço', texto: 'Juntando tudo' },
        { icone: 'balanca', titulo: 'Decisões', texto: 'Desconto, pacote e atraso' },
      ],
      notas:
        'A aula rende três encontros. Sugestão: no primeiro, Custo por cliente e Custo fixo por hora; no segundo, Impostos e taxas e Lucro; no terceiro, A conta do preço e Decisões. Se houver salão-escola, cronometre um atendimento e pese o produto usado.',
    },
    {
      tipo: 'partes',
      icone: 'etiqueta',
      titulo: 'O que cabe dentro de um preço',
      texto: 'Uma hidratação no MaxStudio, vendida a R$\u00a080,00',
      partes: [
        { parte: 'custo', rotulo: 'Custo', valor: 'R$\u00a036,00', percentual: 45 },
        { parte: 'taxas', rotulo: 'Impostos e taxas', valor: 'R$\u00a08,00', percentual: 10 },
        { parte: 'custo_fixo', rotulo: 'Custo fixo', valor: 'R$\u00a020,00', percentual: 25 },
        { parte: 'lucro', rotulo: 'Lucro', valor: 'R$\u00a016,00', percentual: 20 },
      ],
      lembre: 'O cliente paga tudo isso. Só uma parte é lucro.',
      notas:
        'Este é o mapa da aula. Antes de mostrar os valores, pergunte quanto sobra de lucro em uma hidratação de R$\u00a080,00. Cada parte da barra será explicada, e o preço será calculado passo a passo.',
    },
    {
      tipo: 'cartoes',
      icone: 'tesoura',
      titulo: 'Três atendimentos, três tempos',
      texto: 'Vamos acompanhar cada um até o preço.',
      cartoes: [
        {
          icone: 'gota',
          titulo: 'Hidratação',
          cena: 'hidratacao',
          texto: '1 hora de cadeira e produto caro.',
        },
        {
          icone: 'barbearia',
          titulo: 'Barba',
          cena: 'barba',
          texto: '30 minutos e pouco produto.',
        },
        {
          icone: 'flor',
          titulo: 'Limpeza de pele',
          cena: 'limpeza_de_pele',
          texto: '1 hora e meia e muitos produtos.',
        },
      ],
      notas:
        'Pergunte qual dos três a turma acha que dá mais lucro. Guarde a resposta: na parte de Lucro, a comparação será feita por hora de cadeira, e não por atendimento.',
    },

    // ---------- custo ----------
    {
      tipo: 'conceito',
      parte: 'Custo por cliente',
      icone: 'gota',
      titulo: 'O que é custo na beleza',
      definicao: 'O produto gasto no cliente e o tempo de quem atende.',
      exemplos: [
        {
          icone: 'gota',
          titulo: 'Hidratação',
          texto: 'Máscara, xampu, touca e 1 hora da cabeleireira.',
        },
        {
          icone: 'barbearia',
          titulo: 'Barba',
          texto: 'Creme, óleo, lâmina e 30 minutos do barbeiro.',
        },
        {
          icone: 'flor',
          titulo: 'Limpeza de pele',
          texto: 'Esfoliante, máscara, luvas e 1h30 da esteticista.',
        },
      ],
      lembre: 'Algodão, lâmina e toalha descartável também são custo.',
      notas:
        'Primeira parte. Pergunte o que entra no custo de uma hidratação além da máscara de cabelo. Anote: toalha, luva, a parte do pote usada e o tempo de quem atende. Dê o contraexemplo: o secador não é custo de uma escova, porque dura anos. Ele é um investimento, e a troca dele sai do lucro ou do custo fixo. Peça que a turma liste tudo o que se gasta em uma manicure. Alguém sempre esquece o algodão, a lixa e a acetona.',
    },
    {
      tipo: 'cartoes',
      parte: 'Custo por cliente',
      icone: 'frasco',
      titulo: 'Quanto do pote vai em cada cliente',
      texto: 'A máscara de hidratação do MaxStudio',
      cartoes: [
        { icone: 'frasco', titulo: 'Pote de 500 g', texto: 'Custou R$\u00a090,00.' },
        { icone: 'balanca', titulo: 'Usa 50 g', texto: 'Medidos na balança.' },
        { icone: 'pessoas', titulo: 'Rende 10', texto: '500 g ÷ 50 g.' },
      ],
      formula: {
        a: { nome: 'Preço do pote', valor: 'R$\u00a090,00' },
        sinal: '÷',
        b: { nome: 'Atendimentos', valor: '10' },
        resultado: { nome: 'Por cliente', valor: 'R$\u00a09,00' },
      },
      lembre: 'O custo é a parte que você usou, e não o pote inteiro.',
      notas:
        'Há dois erros opostos: cobrar o pote inteiro do cliente ou esquecer o produto porque "já estava comprado". Quem usa a olho quase sempre usa mais. Se forem 60 g, o pote rende só 8 atendimentos e cada um custa R$\u00a010,80. Faça a experiência: peça que alguém separe "50 g" no olho e depois pese.',
    },
    {
      tipo: 'quadro',
      parte: 'Custo por cliente',
      icone: 'recibo',
      titulo: 'Os produtos da hidratação',
      colunas: ['Embalagem', 'Usa', 'Custo'],
      linhas: [
        { rotulo: 'Máscara', valores: ['R$\u00a090,00 / 500\u00a0g', '50\u00a0g', 'R$\u00a09,00'] },
        { rotulo: 'Xampu', valores: ['R$\u00a08,00 / 200\u00a0ml', '25\u00a0ml', 'R$\u00a01,00'] },
        {
          rotulo: 'Kit descartável',
          valores: ['R$\u00a040,00 / 20\u00a0un', '1 un', 'R$\u00a02,00'],
        },
        { rotulo: 'Produtos', valores: ['', '', 'R$\u00a012,00'], destaque: 'total' },
      ],
      lembre: 'Preço ÷ conteúdo da embalagem × quantidade usada.',
      notas:
        'Faça a linha do xampu com a turma: R$\u00a08,00 ÷ 200 ml = R$\u00a00,04 por ml; vezes 25 ml = R$\u00a01,00. Comente que a embalagem grande costuma sair mais barata por ml, desde que o produto seja usado antes de vencer.',
    },
    {
      tipo: 'conceito',
      parte: 'Custo por cliente',
      icone: 'lixo',
      titulo: 'O desperdício também custa',
      definicao: 'Produto que o salão pagou, mas não ficou em nenhum cliente.',
      exemplos: [
        {
          icone: 'gota',
          titulo: 'Sobra na cumbuca',
          texto: 'Preparou para cabelo longo, e o cabelo era curto.',
        },
        {
          icone: 'calendario',
          titulo: 'Validade vencida',
          texto: 'Comprou o pote grande e atende pouco.',
        },
        {
          icone: 'alerta',
          titulo: 'Serviço refeito',
          texto: 'Gasta produto e tempo de novo, sem receber.',
        },
      ],
      lembre: 'Meça antes de misturar e anote o que sobrou.',
      notas:
        'Se toda semana sobram 10 g de máscara em cada atendimento, o uso real é 60 g, e não 50 g: ajuste a ficha. Refazer um serviço custa duas vezes, porque ocupa a cadeira que poderia atender outra pessoa. Pergunte como evitar: teste de mecha, conversa antes, foto de referência.',
    },
    {
      tipo: 'quadro',
      parte: 'Custo por cliente',
      icone: 'relogio',
      titulo: 'O custo nos três atendimentos',
      texto: 'A hora de quem atende vale R$\u00a024,00.',
      colunas: ['Hidratação', 'Barba', 'Limpeza de pele'],
      linhas: [
        { rotulo: 'Tempo', valores: ['60 min', '30 min', '90 min'] },
        { rotulo: 'Produtos', valores: ['R$\u00a012,00', 'R$\u00a06,00', 'R$\u00a024,00'] },
        { rotulo: 'Trabalho', valores: ['R$\u00a024,00', 'R$\u00a012,00', 'R$\u00a036,00'] },
        {
          rotulo: 'Custo',
          valores: ['R$\u00a036,00', 'R$\u00a018,00', 'R$\u00a060,00'],
          destaque: 'total',
        },
      ],
      lembre: 'Nos três, o tempo custa mais que o produto.',
      notas:
        'Trabalho = R$\u00a024,00 ÷ 60 × minutos. O tempo conta da chegada do cliente até a cadeira ficar pronta para o próximo, com limpeza e higienização. Quem trabalha sozinho também precisa colocar o próprio trabalho na conta: pergunte quanto receberia se fosse contratado.',
    },
    {
      tipo: 'desafio',
      parte: 'Custo por cliente',
      icone: 'lapis',
      titulo: 'Sua vez: o custo da sobrancelha',
      texto: 'Design de sobrancelha com henna',
      dados: [
        { rotulo: 'Pote de henna', valor: 'R$\u00a036,00' },
        { rotulo: 'Rende', valor: '30 clientes' },
        { rotulo: 'Descartáveis', valor: 'R$\u00a00,80' },
        { rotulo: 'Tempo', valor: '20 minutos' },
        { rotulo: 'Hora de trabalho', valor: 'R$\u00a024,00' },
      ],
      pergunta: 'Quanto custa cada atendimento?',
      resposta: {
        linhas: [
          { rotulo: 'R$\u00a036,00 ÷ 30', valor: 'R$\u00a01,20' },
          { rotulo: 'Descartáveis', valor: 'R$\u00a00,80' },
          { rotulo: 'R$\u00a024,00 ÷ 60 × 20', valor: 'R$\u00a08,00' },
        ],
        total: { rotulo: 'Custo', valor: 'R$\u00a010,00' },
      },
      notas:
        'Dê cinco minutos, em duplas. Erros esperados: esquecer o tempo (R$\u00a02,00) ou usar a hora cheia (R$\u00a026,00). Para quem terminar antes: e se o atendimento levar 30 minutos? (R$\u00a02,00 + R$\u00a012,00 = R$\u00a014,00.)',
    },

    // ---------- custo fixo por hora ----------
    {
      tipo: 'conceito',
      parte: 'Custo fixo por hora',
      icone: 'casa',
      titulo: 'O que é custo fixo',
      definicao: 'Contas do mês que chegam mesmo com a agenda vazia.',
      exemplos: [
        {
          icone: 'tesoura',
          titulo: 'No salão',
          texto: 'Aluguel, recepcionista e sistema de agenda.',
        },
        {
          icone: 'barbearia',
          titulo: 'Na barbearia',
          texto: 'Ar-condicionado, internet e cafezinho.',
        },
        {
          icone: 'flor',
          titulo: 'Na estética',
          texto: 'Sala, licença sanitária e manutenção dos aparelhos.',
        },
      ],
      lembre: 'Na beleza, essas contas são divididas por hora de cadeira.',
      duvida: {
        pergunta: 'Qual a diferença entre custo e custo fixo?',
        resposta: [
          'Custo é o que o salão gasta por causa de cada atendimento: o produto que vai no cliente e o tempo de quem atende. Atendeu mais, gastou mais.',
          'Custo fixo é o que chega todo mês, com a agenda cheia ou vazia: aluguel, recepcionista, sistema de agenda. No MaxStudio, são R$\u00a05.280,00 por mês.',
          'Teste rápido: se a agenda ficasse vazia o mês todo, esse gasto continuaria? Se continua, é custo fixo.',
        ],
      },
      notas:
        'Segunda parte. Na beleza o atendimento é medido em tempo. Pergunte: quanto custa deixar o salão aberto por uma hora, mesmo sem cliente na cadeira? Explique por que se divide por hora: uma limpeza de pele ocupa a cadeira três vezes mais que uma barba, então deve pagar três vezes mais aluguel. Quem vende tempo divide o custo fixo pelo tempo. No comércio, a divisão costuma ser pelo faturamento.',
    },
    {
      tipo: 'conta',
      parte: 'Custo fixo por hora',
      icone: 'calendario',
      titulo: 'As contas do mês no MaxStudio',
      linhas: [
        { rotulo: 'Aluguel e condomínio', valor: 'R$\u00a02.600,00' },
        { rotulo: 'Recepcionista, meio período', valor: 'R$\u00a01.500,00' },
        { rotulo: 'Energia, água e internet', valor: 'R$\u00a0780,00' },
        { rotulo: 'Sistema e contador', valor: 'R$\u00a0400,00' },
      ],
      total: { rotulo: 'Custo fixo do mês', valor: 'R$\u00a05.280,00' },
      lembre: 'Falta saber: por quantas horas dividir?',
      notas:
        'Os valores são didáticos. Deixe a pergunta do rodapé no ar antes de avançar: o salão abre 8 horas por dia, mas a cadeira fica ocupada o tempo todo? O trabalho de quem atende não entra aqui, porque já está no custo do atendimento.',
    },
    {
      tipo: 'conceito',
      parte: 'Custo fixo por hora',
      icone: 'cadeira',
      titulo: 'Nem toda hora vira atendimento',
      definicao: 'Aproveitamento: a parte da jornada em que há cliente na cadeira.',
      exemplos: [
        { icone: 'alerta', titulo: 'Falta', texto: 'A cliente das 15 horas não veio nem avisou.' },
        {
          icone: 'frasco',
          titulo: 'Entre um e outro',
          texto: 'Lavar escovas, higienizar e arrumar a bancada.',
        },
        {
          icone: 'relogio',
          titulo: 'Horário fraco',
          texto: 'Terça de manhã, a cadeira costuma ficar vazia.',
        },
      ],
      lembre: 'De 8 horas abertas, o MaxStudio vende 6: são 75%.',
      duvida: {
        pergunta: 'Por que dividir só pelas horas vendidas?',
        resposta: [
          'As contas do mês são pagas pelos atendimentos, e só há atendimento nas horas com cliente na cadeira.',
          'O MaxStudio tem 352 horas de jornada no mês (duas profissionais), mas vende 264. R$\u00a05.280,00 ÷ 264 = R$\u00a020,00 por hora.',
          'Dividindo pelas 352 horas, daria R$\u00a015,00, e no fim do mês faltariam R$\u00a01.320,00.',
        ],
      },
      notas:
        'Pergunte à turma qual seria o aproveitamento de um salão de bairro em uma terça e em um sábado. Para descobrir o próprio, anote durante um mês as horas com cliente e divida pelas horas abertas. Confirmar o horário por mensagem no dia anterior costuma reduzir as faltas.',
    },
    {
      tipo: 'conta',
      parte: 'Custo fixo por hora',
      icone: 'relogio',
      titulo: 'Quanto custa uma hora da cadeira',
      texto: 'Duas profissionais atendendo no MaxStudio',
      linhas: [
        { rotulo: 'Jornada: 2 pessoas × 8 horas × 22 dias', valor: '352 horas' },
        { rotulo: 'Aproveitamento', valor: '75%' },
      ],
      total: { rotulo: 'Horas vendidas', valor: '264 horas' },
      formula: {
        a: { nome: 'Custo fixo do mês', valor: 'R$\u00a05.280,00' },
        sinal: '÷',
        b: { nome: 'Horas vendidas', valor: '264' },
        resultado: { nome: 'Hora da estrutura', valor: 'R$\u00a020,00' },
      },
      notas:
        'A hora da estrutura é quanto o salão gasta para manter a cadeira funcionando, sem contar quem atende. A hidratação ocupa 1 hora: paga R$\u00a020,00. A barba, 30 minutos: R$\u00a010,00. A limpeza de pele, 1 hora e meia: R$\u00a030,00.',
    },
    {
      tipo: 'comparar',
      parte: 'Custo fixo por hora',
      icone: 'alerta',
      titulo: 'O erro de usar a jornada cheia',
      lados: [
        {
          titulo: 'Horas abertas',
          marca: 'errado',
          linhas: [
            { rotulo: 'Custo fixo', valor: 'R$\u00a05.280,00' },
            { rotulo: 'Dividido por', valor: '352 horas' },
          ],
          total: { rotulo: 'Hora', valor: 'R$\u00a015,00' },
        },
        {
          titulo: 'Horas vendidas',
          marca: 'certo',
          linhas: [
            { rotulo: 'Custo fixo', valor: 'R$\u00a05.280,00' },
            { rotulo: 'Dividido por', valor: '264 horas' },
          ],
          total: { rotulo: 'Hora', valor: 'R$\u00a020,00' },
        },
      ],
      lembre: 'A R$\u00a015,00, faltariam R$\u00a01.320,00 no fim do mês.',
      notas:
        'A conta da falta: 264 horas vendidas × R$\u00a015,00 = R$\u00a03.960,00. As contas somam R$\u00a05.280,00, então faltam R$\u00a01.320,00. O salão parece cobrar certo em cada cliente e mesmo assim não fecha o mês.',
    },
    {
      tipo: 'classificar',
      parte: 'Custo fixo por hora',
      icone: 'pergunta',
      titulo: 'Onde entra cada gasto?',
      texto: 'Toque em cada um para ver a resposta.',
      opcoes: ['Custo', 'Impostos e taxas', 'Custo fixo'],
      itens: [
        { nome: 'Máscara de cabelo', resposta: 0, icone: 'frasco' },
        { nome: 'Aluguel do salão', resposta: 2, icone: 'casa' },
        { nome: 'Comissão de quem atende', resposta: 1, icone: 'porcentagem' },
        { nome: 'Lâmina da barba', resposta: 0, icone: 'barbearia' },
        { nome: 'Taxa do cartão', resposta: 1, icone: 'cartao' },
        { nome: 'Recepcionista', resposta: 2, icone: 'pessoas' },
      ],
      notas:
        'Peça que a turma responda antes de revelar. Custo: máscara e lâmina. Impostos e taxas: comissão e taxa do cartão, que são percentuais do preço. Custo fixo: aluguel e recepcionista. A comissão é assunto da próxima parte.',
    },

    // ---------- impostos e taxas ----------
    {
      tipo: 'conceito',
      parte: 'Impostos e taxas',
      icone: 'cartao',
      titulo: 'O que são impostos e taxas',
      texto: 'Exemplos em uma hidratação de R$\u00a080,00',
      definicao: 'Gastos que só existem quando a venda acontece, em percentual do preço.',
      exemplos: [
        {
          icone: 'recibo',
          titulo: 'Imposto',
          texto: 'A 6%, são R$\u00a04,80 que o salão repassa ao governo.',
        },
        {
          icone: 'cartao',
          titulo: 'Taxa do cartão',
          texto: 'A 4%, são R$\u00a03,20 que ficam com a maquininha.',
        },
        {
          icone: 'pessoas',
          titulo: 'Comissão',
          texto: 'A 30%, seriam R$\u00a024,00 para quem atendeu.',
        },
      ],
      lembre: 'Vendeu mais caro, paga mais. Não vendeu, não paga.',
      duvida: {
        pergunta: 'Por que o imposto é calculado sobre o preço, e não sobre o custo?',
        resposta: [
          'O governo e a maquininha cobram sobre o valor que o cliente paga, porque esse é o valor da venda. Ninguém pergunta quanto a hidratação custou para o salão.',
          'A R$\u00a080,00, 6% de imposto são R$\u00a04,80 e 4% de cartão são R$\u00a03,20. Cobrando R$\u00a0100,00, o salão pagaria mais: R$\u00a06,00 e R$\u00a04,00.',
          'Por isso esses percentuais entram no markup divisor, e não somados ao custo.',
        ],
      },
      notas:
        'Terceira parte. Estes gastos só existem quando o atendimento é vendido e crescem junto com o preço. A comissão da equipe entra aqui, em percentual. Os percentuais são didáticos: o imposto real depende do regime da empresa e quem confirma é o contador. No MEI, o imposto é um valor fixo por mês (DAS) e entra no custo fixo. O MaxStudio dos exemplos paga por hora, sem comissão: 6% + 4% = 10%. Há também o salão-parceiro, em que o profissional emite a própria nota.',
    },
    {
      tipo: 'comparar',
      parte: 'Impostos e taxas',
      icone: 'pessoas',
      titulo: 'Pagar por hora ou por comissão?',
      texto: 'A mesma hidratação, com lucro de 20%',
      lados: [
        {
          titulo: 'Por hora',
          linhas: [
            { rotulo: 'Produto e estrutura', valor: 'R$\u00a032,00' },
            { rotulo: 'Hora de trabalho', valor: 'R$\u00a024,00' },
            { rotulo: 'Percentuais', valor: '30%' },
          ],
          total: { rotulo: 'Preço', valor: 'R$\u00a080,00' },
        },
        {
          titulo: 'Por comissão',
          linhas: [
            { rotulo: 'Produto e estrutura', valor: 'R$\u00a032,00' },
            { rotulo: 'Comissão', valor: '30%' },
            { rotulo: 'Percentuais', valor: '60%' },
          ],
          total: { rotulo: 'Preço', valor: 'R$\u00a080,00' },
        },
      ],
      lembre: 'Hora de trabalho é custo. Comissão é percentual do preço.',
      notas:
        'Por hora: (R$\u00a032,00 + R$\u00a024,00) ÷ 0,70 = R$\u00a080,00. Por comissão: R$\u00a032,00 ÷ 0,40 = R$\u00a080,00, e 30% de R$\u00a080,00 são os mesmos R$\u00a024,00. A diferença aparece no risco: com a cadeira vazia, o salário continua; a comissão, não. E se houver desconto, a comissão cai junto. O erro é colocar os dois sem perceber.',
    },

    // ---------- lucro ----------
    {
      tipo: 'conceito',
      parte: 'Lucro',
      icone: 'moedas',
      titulo: 'O que é lucro',
      definicao: 'O que sobra depois de pagar produto, trabalho, estrutura, impostos e taxas.',
      exemplos: [
        {
          icone: 'gota',
          titulo: 'Hidratação de R$\u00a080,00',
          texto: 'Sobram R$\u00a016,00 por 1 hora de cadeira.',
        },
        {
          icone: 'barbearia',
          titulo: 'Barba de R$\u00a040,00',
          texto: 'Sobram R$\u00a08,00 em 30 minutos.',
        },
        {
          icone: 'flor',
          titulo: 'Limpeza de pele de R$\u00a0120,00',
          texto: 'Sobram R$\u00a018,00 em 1 hora e meia.',
        },
      ],
      lembre: 'Se você atende, receba pelo trabalho. O lucro vem depois.',
      notas:
        'Retome a pergunta do começo: qual dos três dá mais lucro em cada venda, e qual dá mais lucro no mês? Deixe a turma votar antes de mostrar os números. Quem trabalha por conta própria mistura as duas coisas. Faça a separação: os R$\u00a024,00 da hora pagam a profissional; os R$\u00a016,00 são do negócio. É o lucro que troca o secador, reforma a sala, paga um curso e cobre o mês fraco.',
    },
    {
      tipo: 'conta',
      parte: 'Lucro',
      icone: 'cofre',
      titulo: 'Vendeu R$\u00a021.120,00. Ganhou quanto?',
      texto: 'O mês do MaxStudio, com 264 horas de hidratação',
      linhas: [
        { rotulo: 'Vendas do mês', valor: 'R$\u00a021.120,00' },
        { rotulo: 'Produtos e trabalho', valor: '− R$\u00a09.504,00' },
        { rotulo: 'Impostos e taxas', valor: '− R$\u00a02.112,00' },
        { rotulo: 'Custo fixo', valor: '− R$\u00a05.280,00' },
      ],
      total: { rotulo: 'Lucro', valor: 'R$\u00a04.224,00' },
      lembre: 'Agenda cheia não é lucro: de cada R$\u00a0100,00, sobram R$\u00a020,00.',
      notas:
        '264 atendimentos × R$\u00a080,00 = R$\u00a021.120,00. O custo de R$\u00a036,00 por atendimento dá R$\u00a09.504,00. Repare que o custo fixo fecha exatamente em R$\u00a05.280,00, porque foi dividido pelas horas vendidas. Pergunte o que acontece se a agenda cair pela metade: o custo fixo continua inteiro.',
    },
    {
      tipo: 'quadro',
      parte: 'Lucro',
      icone: 'relogio',
      titulo: 'Compare o lucro por hora',
      texto: 'A cadeira é uma só: qual atendimento rende mais?',
      colunas: ['Hidratação', 'Barba', 'Limpeza de pele'],
      linhas: [
        { rotulo: 'Lucro', valores: ['R$\u00a016,00', 'R$\u00a08,00', 'R$\u00a018,00'] },
        { rotulo: 'Tempo', valores: ['60 min', '30 min', '90 min'] },
        {
          rotulo: 'Lucro por hora',
          valores: ['R$\u00a016,00', 'R$\u00a016,00', 'R$\u00a012,00'],
          destaque: 'lucro',
        },
      ],
      lembre: 'O serviço mais caro não é o que mais rende por hora.',
      notas:
        'Retome a pergunta do começo: qual dá mais lucro? A limpeza de pele parece vencer com R$\u00a018,00, mas ocupa 1 hora e meia. Duas barbas em uma hora deixam os mesmos R$\u00a016,00 de uma hidratação. Isso só vale se houver cliente para encher a cadeira: em horário vazio, qualquer atendimento com lucro ajuda.',
    },

    // ---------- a conta ----------
    {
      tipo: 'passos',
      parte: 'A conta do preço',
      icone: 'calculadora',
      titulo: 'O preço em três passos',
      texto: 'Hidratação: imposto 6%, cartão 4%, lucro 20%',
      passos: [
        {
          rotulo: 'Some custo e hora da estrutura',
          valor: 'R$\u00a036,00 + R$\u00a020,00 = R$\u00a056,00',
          duvida: {
            pergunta: 'Por que a estrutura entra em reais, e não em percentual?',
            resposta: [
              'Manter a cadeira funcionando (aluguel, luz, água) custa ao salão R$\u00a020,00 por hora: é a hora da estrutura. A hidratação ocupa o salão por uma hora, então usa R$\u00a020,00 de estrutura.',
              'Por isso ela se soma aos produtos e ao trabalho: R$\u00a036,00 + R$\u00a020,00 = R$\u00a056,00. Serviço mais demorado leva mais estrutura.',
            ],
          },
        },
        {
          rotulo: 'Some os percentuais e tire de 1',
          valor: '1 − 0,30 = 0,70',
          duvida: {
            pergunta: 'O que é o markup divisor? E por que 1?',
            resposta: [
              'Imposto 6%, cartão 4% e lucro 20% somam 30%: de cada atendimento, 30% já têm dono. Para fazer a conta, 30% vira 30 ÷ 100 = 0,30.',
              'O 1 é o preço inteiro, os 100%. 1 − 0,30 = 0,70: só 70% do preço sobram para pagar custo e estrutura. Esse 0,70 é o markup divisor.',
            ],
          },
        },
        {
          rotulo: 'Divida pelo markup divisor',
          valor: 'R$\u00a056,00 ÷ 0,70',
          duvida: {
            pergunta: 'Por que dividir, e não multiplicar?',
            resposta: [
              'Os R$\u00a056,00 precisam caber nos 70% que sobram. Então R$\u00a056,00 são 70% do preço.',
              'Pela regra de três: se 70% são R$\u00a056,00, 10% são R$\u00a08,00 e 100% são R$\u00a080,00. Dividir por 0,70 faz essa conta de uma vez.',
              'Na calculadora: 56 ÷ 0,7 = 80.',
            ],
          },
        },
      ],
      formula: {
        a: { nome: 'Custo com estrutura', valor: 'R$\u00a056,00' },
        sinal: '÷',
        b: { nome: 'Markup divisor', valor: '0,70' },
        resultado: { nome: 'Preço', valor: 'R$\u00a080,00' },
      },
      notas:
        'Quinta parte, o centro da aula. Até aqui a turma viu cada pedaço do preço separado. Agora eles se juntam numa conta só. Peça que tenham papel e calculadora à mão. Explique o divisor assim: se 30% do preço já tem dono, sobram 70% para pagar custo e estrutura. Então R$\u00a056,00 são 70% do preço. Se 70% são R$\u00a056,00, 10% são R$\u00a08,00 e 100% são R$\u00a080,00. Faça a conta no quadro com a turma antes de mostrar a divisão.',
    },
    {
      tipo: 'quadro',
      parte: 'A conta do preço',
      icone: 'tesoura',
      titulo: 'A mesma conta nos três serviços',
      colunas: ['Hidratação', 'Barba', 'Limpeza de pele'],
      linhas: [
        { rotulo: 'Custo', valores: ['R$\u00a036,00', 'R$\u00a018,00', 'R$\u00a060,00'] },
        { rotulo: 'Estrutura', valores: ['R$\u00a020,00', 'R$\u00a010,00', 'R$\u00a030,00'] },
        { rotulo: 'Impostos e taxas', valores: ['10%', '10%', '10%'] },
        { rotulo: 'Lucro', valores: ['20%', '20%', '15%'] },
        { rotulo: 'Divisor', valores: ['0,70', '0,70', '0,75'] },
        {
          rotulo: 'Preço',
          valores: ['R$\u00a080,00', 'R$\u00a040,00', 'R$\u00a0120,00'],
          destaque: 'total',
        },
      ],
      lembre: 'Dobrou o tempo? A estrutura dobra junto.',
      notas:
        'Divida a turma em três grupos, um por serviço. Cada grupo calcula a estrutura, o divisor e o preço antes de você mostrar. A hora da estrutura é sempre R$\u00a020,00; o que muda é quanto tempo o cliente ocupa a cadeira.',
    },
    {
      tipo: 'comparar',
      parte: 'A conta do preço',
      icone: 'alerta',
      titulo: 'O erro mais comum: somar no custo',
      lados: [
        {
          titulo: 'R$\u00a056,00 + 30%',
          marca: 'errado',
          linhas: [
            { rotulo: 'Preço', valor: 'R$\u00a072,80' },
            { rotulo: 'Custo e estrutura', valor: 'R$\u00a056,00' },
            { rotulo: 'Impostos e taxas', valor: 'R$\u00a07,28' },
          ],
          total: { rotulo: 'Lucro', valor: 'R$\u00a09,52' },
          duvida: {
            pergunta: 'Por que somar 30% ao custo dá errado?',
            resposta: [
              'R$\u00a056,00 + 30% = R$\u00a072,80. Parece certo, mas os 30% foram calculados sobre o custo, e quem paga imposto, taxa e lucro é o preço cobrado do cliente.',
              'Cobrando R$\u00a072,80, saem R$\u00a07,28 de impostos e taxas. Do lucro de R$\u00a016,00 que você queria, sobram R$\u00a09,52.',
            ],
          },
        },
        {
          titulo: 'R$\u00a056,00 ÷ 0,70',
          marca: 'certo',
          linhas: [
            { rotulo: 'Preço', valor: 'R$\u00a080,00' },
            { rotulo: 'Custo e estrutura', valor: 'R$\u00a056,00' },
            { rotulo: 'Impostos e taxas', valor: 'R$\u00a08,00' },
          ],
          total: { rotulo: 'Lucro', valor: 'R$\u00a016,00' },
          duvida: {
            pergunta: 'Como saber que R$\u00a080,00 está certo?',
            resposta: [
              'Faça a prova real, que é a conta de volta, sempre sobre o preço: 10% de R$\u00a080,00 são R$\u00a08,00 de impostos e taxas.',
              'R$\u00a080,00 − R$\u00a056,00 − R$\u00a08,00 = R$\u00a016,00 de lucro, que são exatamente os 20% de R$\u00a080,00.',
            ],
          },
        },
      ],
      lembre: 'Os percentuais são cobrados sobre o preço, não sobre o custo.',
      notas:
        'R$\u00a056,00 + 30% = R$\u00a072,80. Parece certo, mas os percentuais são calculados sobre o preço. O lucro esperado era R$\u00a016,00 e sobram R$\u00a09,52. Este é o ponto central da aula. Repita com a barba: R$\u00a028,00 + 30% = R$\u00a036,40, e o lucro cai de R$\u00a08,00 para R$\u00a04,76. O lado certo é a prova real: calculou o preço, faça o caminho de volta. Se o lucro que sobra não é o percentual escolhido, há erro na conta. Peça a prova da limpeza de pele: R$\u00a0120,00 − R$\u00a060,00 − R$\u00a030,00 − R$\u00a012,00 = R$\u00a018,00, que são 15% de R$\u00a0120,00.',
    },
    {
      tipo: 'comparar',
      parte: 'A conta do preço',
      icone: 'balanca',
      titulo: 'Margem e markup são diferentes',
      texto: 'A mesma hidratação, vista de dois lados',
      lados: [
        {
          titulo: 'Margem',
          linhas: [
            { rotulo: 'Compara', valor: 'lucro com preço' },
            { rotulo: 'Conta', valor: 'R$\u00a016,00 ÷ R$\u00a080,00' },
          ],
          total: { rotulo: 'Do preço, é lucro', valor: '20%' },
          duvida: {
            pergunta: 'O que é margem?',
            resposta: [
              'Margem é a parte do preço cobrado que fica com você como lucro. A conta é lucro ÷ preço.',
              'R$\u00a016,00 ÷ R$\u00a080,00 = 0,20, ou seja, 20%. De cada R$\u00a0100,00 que entram no caixa, R$\u00a020,00 são lucro.',
              'É a margem que responde à pergunta "quanto eu ganho?".',
            ],
          },
        },
        {
          titulo: 'Markup',
          linhas: [
            { rotulo: 'Compara', valor: 'preço com custo' },
            { rotulo: 'Conta', valor: 'R$\u00a024,00 ÷ R$\u00a056,00' },
          ],
          total: { rotulo: 'Acima do custo', valor: '42,86%' },
          duvida: {
            pergunta: 'O que é markup?',
            resposta: [
              'Markup é quanto o preço está acima do custo. A conta é (preço − custo) ÷ custo.',
              'R$\u00a080,00 − R$\u00a056,00 = R$\u00a024,00 acima do custo com estrutura, e R$\u00a024,00 ÷ R$\u00a056,00 = 42,86%. Mas desses R$\u00a024,00 ainda saem R$\u00a08,00 de impostos e taxas: não é tudo lucro.',
              'Há quem fale em markup multiplicador: 1 ÷ 0,70 ≈ 1,43. Multiplicar o custo por ele ou dividir por 0,70 leva ao mesmo preço.',
            ],
          },
        },
      ],
      lembre: 'Quem diz "ganho 42%" ganha, na verdade, 20% do preço.',
      notas:
        'R$\u00a024,00 é a diferença entre o preço e o custo com estrutura (R$\u00a080,00 − R$\u00a056,00). Dela ainda saem R$\u00a08,00 de impostos e taxas. A coincidência com os R$\u00a024,00 da hora de trabalho é só deste exemplo: avise a turma para não confundir.',
    },
    {
      tipo: 'desafio',
      parte: 'A conta do preço',
      icone: 'lapis',
      titulo: 'Sua vez: o preço da escova',
      texto: 'Impostos e taxas de 10% e lucro de 20%',
      dados: [
        { rotulo: 'Produtos', valor: 'R$\u00a09,00' },
        { rotulo: 'Tempo', valor: '45 minutos' },
        { rotulo: 'Hora de trabalho', valor: 'R$\u00a024,00' },
        { rotulo: 'Hora da estrutura', valor: 'R$\u00a020,00' },
      ],
      pergunta: 'Qual é o preço da escova?',
      resposta: {
        linhas: [
          { rotulo: '45 min de trabalho', valor: 'R$\u00a018,00' },
          { rotulo: '45 min de estrutura', valor: 'R$\u00a015,00' },
          { rotulo: 'Total com produtos', valor: 'R$\u00a042,00' },
          { rotulo: 'Divisor', valor: '0,70' },
        ],
        total: { rotulo: 'Preço', valor: 'R$\u00a060,00' },
      },
      notas:
        'Dê cinco minutos e peça a prova real: R$\u00a060,00 − R$\u00a042,00 − R$\u00a06,00 = R$\u00a012,00, que são 20% de R$\u00a060,00. Quem chegar a R$\u00a054,60 somou 30% ao custo. Quem chegar a R$\u00a075,71 usou a hora cheia em vez de 45 minutos.',
    },

    // ---------- decisões ----------
    {
      tipo: 'tabela',
      parte: 'Decisões',
      icone: 'porcentagem',
      titulo: 'Quanto custa dar desconto',
      texto: 'Na hidratação de R$\u00a080,00',
      colunas: ['Desconto', 'Preço', 'Resultado'],
      linhas: [
        { celulas: ['Sem desconto', 'R$\u00a080,00', 'Lucro de R$\u00a016,00'], situacao: 'lucro' },
        { celulas: ['10%', 'R$\u00a072,00', 'Lucro de R$\u00a08,80'], situacao: 'lucro' },
        { celulas: ['20%', 'R$\u00a064,00', 'Lucro de R$\u00a01,60'], situacao: 'lucro' },
        { celulas: ['30%', 'R$\u00a056,00', 'Prejuízo de R$\u00a05,60'], situacao: 'prejuizo' },
      ],
      lembre: 'Um desconto de 10% levou quase metade do lucro.',
      notas:
        'Última parte. Com o preço calculado, o salão precisa decidir: dar desconto, vender pacote, o que fazer com o atraso? Cada slide mostra a conta antes da decisão. Peça que a turma chute antes: quanto o lucro cai com 10% de desconto? O custo e a estrutura não mudam, então o desconto sai quase todo do lucro. O preço mínimo é R$\u00a056,00 ÷ 0,90 = R$\u00a062,22. A R$\u00a056,00 parece empatar, mas ainda faltam os impostos e as taxas.',
    },
    {
      tipo: 'cartoes',
      parte: 'Decisões',
      icone: 'relogio',
      titulo: 'Quanto custa um atraso',
      texto: 'A hidratação levou 15 minutos a mais.',
      cartoes: [
        {
          icone: 'cadeira',
          titulo: 'R$\u00a044,00',
          texto: 'Por hora, somando trabalho e estrutura.',
        },
        { icone: 'relogio', titulo: '15 minutos', texto: 'Um quarto de hora.' },
        { icone: 'alerta', titulo: 'R$\u00a05,00', texto: 'É o novo lucro. Eram R$\u00a016,00.' },
      ],
      formula: {
        a: { nome: 'Trabalho e estrutura', valor: 'R$\u00a044,00' },
        sinal: '÷',
        b: { nome: '15 min em 1 hora', valor: '4' },
        resultado: { nome: 'Custo do atraso', valor: 'R$\u00a011,00' },
      },
      lembre: 'Quem vende tempo precisa proteger a agenda.',
      notas:
        'R$\u00a024,00 de trabalho + R$\u00a020,00 de estrutura = R$\u00a044,00 por hora. O lucro cai de R$\u00a016,00 para R$\u00a05,00, e o próximo cliente ainda espera. Se a hidratação sempre leva 75 minutos, o problema é o preço: refaça a conta com o tempo real. Discuta regras de atraso e de falta, combinadas com educação e antes do atendimento.',
    },
    {
      tipo: 'comparar',
      parte: 'Decisões',
      icone: 'calendario',
      titulo: 'O pacote de 4 sessões compensa?',
      texto: 'Pacote com 10% de desconto',
      lados: [
        {
          titulo: '4 avulsas',
          linhas: [
            { rotulo: 'Preço', valor: 'R$\u00a0320,00' },
            { rotulo: 'Custo e estrutura', valor: 'R$\u00a0224,00' },
            { rotulo: 'Impostos e taxas', valor: 'R$\u00a032,00' },
          ],
          total: { rotulo: 'Lucro', valor: 'R$\u00a064,00' },
        },
        {
          titulo: 'Pacote',
          linhas: [
            { rotulo: 'Preço', valor: 'R$\u00a0288,00' },
            { rotulo: 'Custo e estrutura', valor: 'R$\u00a0224,00' },
            { rotulo: 'Impostos e taxas', valor: 'R$\u00a028,80' },
          ],
          total: { rotulo: 'Lucro', valor: 'R$\u00a035,20' },
        },
      ],
      lembre: 'Vale quando o pacote ocupa horários que ficariam vazios.',
      notas:
        'O lucro cai de R$\u00a064,00 para R$\u00a035,20. Em troca, o salão garante quatro visitas e recebe antes. Se a cliente já viria quatro vezes em horário disputado, foi só desconto. Se o pacote for válido de terça a quinta, ele enche a cadeira nos dias fracos. Lembre de guardar o dinheiro: ele ainda vai pagar as próximas sessões.',
    },
    {
      tipo: 'conta',
      parte: 'Decisões',
      icone: 'alvo',
      titulo: 'Quanto atender para não ter prejuízo',
      texto: 'O que cada hidratação deixa para pagar o custo fixo',
      linhas: [
        { rotulo: 'Preço', valor: 'R$\u00a080,00' },
        { rotulo: 'Produtos e trabalho', valor: '− R$\u00a036,00' },
        { rotulo: 'Impostos e taxas', valor: '− R$\u00a08,00' },
      ],
      total: { rotulo: 'Margem de contribuição', valor: 'R$\u00a036,00' },
      formula: {
        a: { nome: 'Custo fixo do mês', valor: 'R$\u00a05.280,00' },
        sinal: '÷',
        b: { nome: 'Cada uma deixa', valor: 'R$\u00a036,00' },
        resultado: { nome: 'Ponto de equilíbrio', valor: '147 clientes' },
      },
      duvida: {
        pergunta: 'O que é margem de contribuição?',
        resposta: [
          'É o que sobra de cada atendimento depois de pagar o custo e os impostos e taxas: R$\u00a080,00 − R$\u00a036,00 − R$\u00a08,00 = R$\u00a036,00.',
          'Esse valor ainda não é lucro: primeiro ele paga as contas do mês. Com R$\u00a05.280,00 de custo fixo, são necessários 147 atendimentos para empatar.',
          'Depois disso, cada hidratação a mais deixa R$\u00a036,00 de lucro.',
        ],
      },
      notas:
        'R$\u00a05.280,00 ÷ R$\u00a036,00 = 146,67, então são 147 atendimentos. Em 22 dias, dá quase 7 por dia para as duas profissionais. O salão tem 264 horas para vender, então é possível. A conta considera que o trabalho é pago por atendimento; se houver salário fixo, ele entra no custo fixo e o número sobe.',
    },
    {
      tipo: 'desafio',
      parte: 'Decisões',
      icone: 'lapis',
      titulo: 'Sua vez: a cliente quer por R$\u00a095,00',
      texto: 'A limpeza de pele custa R$\u00a0120,00 no MaxStudio.',
      dados: [
        { rotulo: 'Produtos e trabalho', valor: 'R$\u00a060,00' },
        { rotulo: 'Tempo', valor: '1 hora e meia' },
        { rotulo: 'Hora da estrutura', valor: 'R$\u00a020,00' },
        { rotulo: 'Impostos e taxas', valor: '10%' },
      ],
      pergunta: 'Dá para aceitar? Prove com a conta.',
      resposta: {
        linhas: [
          { rotulo: 'Preço pedido', valor: 'R$\u00a095,00' },
          { rotulo: 'Custo', valor: '− R$\u00a060,00' },
          { rotulo: 'Estrutura', valor: '− R$\u00a030,00' },
          { rotulo: 'Impostos e taxas', valor: '− R$\u00a09,50' },
        ],
        total: { rotulo: 'Prejuízo', valor: 'R$\u00a04,50' },
      },
      notas:
        'O preço mínimo é R$\u00a090,00 ÷ 0,90 = R$\u00a0100,00. Peça uma contraproposta: R$\u00a0110,00 deixa R$\u00a09,00 de lucro. Outra saída é um serviço mais curto, de 1 hora, com menos etapas. Pergunta para debate: e se a cadeira fosse ficar vazia naquele horário? Nesse caso, a estrutura já está paga de qualquer jeito, e R$\u00a095,00 ajudam.',
    },
    {
      tipo: 'fim',
      icone: 'certo',
      titulo: 'Para não esquecer',
      resumo: [
        'Custo por cliente é o produto usado e o tempo de trabalho.',
        'Divida o custo fixo pelas horas vendidas, não pelas abertas.',
        'Preço é custo com estrutura dividido pelo markup divisor.',
        'Compare os serviços pelo lucro de cada hora de cadeira.',
      ],
      notas:
        'Volte às respostas do começo da aula: o que faltou na lista da turma? Siga para os casos do MaxPrice, em Treinar, e depois peça que cada aluno cronometre um atendimento, pese os produtos e calcule o preço em Simular.',
    },
  ],
}
