// Aula de Serviços. Três serviços do Max Group: instalação de ar-condicionado, aula particular e logotipo.
// O custo fixo entra pela hora da estrutura, como no simulador desta área.
// Os serviços são outros nos casos de Treinar. Os números são conferidos em aulas.test.ts.
import type { Aula } from './tipos'

export const AULA_SERVICOS: Aula = {
  nicho: 'gestao_servicos',
  titulo: 'Formação de preço em Serviços',
  arquivo: 'maxprice-servicos.pptx',
  slides: [
    {
      tipo: 'capa',
      icone: 'maleta',
      titulo: 'Quanto cobrar',
      destaque: 'em Serviços',
      texto: 'Do valor da hora ao orçamento, em três serviços',
      notas:
        'Abra perguntando: quem já fez um serviço para alguém e não soube quanto cobrar? Como decidiu? Anote as respostas no quadro. Quase sempre aparece "perguntei quanto a pessoa podia pagar". Volte a elas no fim da aula.',
    },
    {
      tipo: 'roteiro',
      icone: 'mapa',
      titulo: 'O caminho da aula',
      texto: 'Toque em uma parte para ir direto a ela.',
      partes: [
        { icone: 'relogio', titulo: 'Custo do serviço', texto: 'Tempo, material e trajeto' },
        { icone: 'casa', titulo: 'Custo fixo por hora', texto: 'Manter o negócio de pé' },
        { icone: 'cartao', titulo: 'Impostos e taxas', texto: 'O que cada venda paga' },
        { icone: 'moedas', titulo: 'Lucro', texto: 'Diferente de salário' },
        { icone: 'calculadora', titulo: 'A conta do preço', texto: 'Juntando tudo' },
        { icone: 'balanca', titulo: 'Decisões', texto: 'Orçamento e negociação' },
      ],
      notas:
        'A aula rende três encontros. Sugestão: no primeiro, Custo do serviço e Custo fixo por hora; no segundo, Impostos e taxas e Lucro; no terceiro, A conta do preço e Decisões. Termine pedindo um orçamento por escrito de um serviço que o aluno saiba fazer.',
    },
    {
      tipo: 'partes',
      icone: 'etiqueta',
      titulo: 'O que cabe dentro de um preço',
      texto: 'Instalação de ar-condicionado do Max Group, a R$\u00a0600,00',
      partes: [
        { parte: 'custo', rotulo: 'Custo', valor: 'R$\u00a0330,00', percentual: 55 },
        { parte: 'taxas', rotulo: 'Impostos e taxas', valor: 'R$\u00a060,00', percentual: 10 },
        { parte: 'custo_fixo', rotulo: 'Custo fixo', valor: 'R$\u00a0120,00', percentual: 20 },
        { parte: 'lucro', rotulo: 'Lucro', valor: 'R$\u00a090,00', percentual: 15 },
      ],
      lembre: 'O cliente paga tudo isso. Só uma parte é lucro.',
      notas:
        'Este é o mapa da aula. Muita gente olha os R$\u00a0600,00 e pensa: "ganhou R$\u00a0600,00 em uma manhã". Antes de mostrar os valores, pergunte quanto sobra de lucro. Cada parte da barra será explicada, e o preço será calculado passo a passo.',
    },
    {
      tipo: 'cartoes',
      icone: 'maleta',
      titulo: 'Três serviços, três jeitos',
      texto: 'Vamos acompanhar cada um até o preço.',
      cartoes: [
        {
          icone: 'ferramenta',
          titulo: 'Instalação',
          cena: 'instalacao',
          texto: 'Ar-condicionado na casa do cliente, em 4 horas.',
        },
        {
          icone: 'aula',
          titulo: 'Aula particular',
          cena: 'aula_particular',
          texto: '1 hora pela internet, mais o preparo.',
        },
        {
          icone: 'pincel',
          titulo: 'Logotipo',
          cena: 'logotipo',
          texto: 'Um projeto de 10 horas, com ajustes.',
        },
      ],
      notas:
        'Os três vendem tempo e conhecimento, e não um produto na prateleira. Pergunte o que a turma acha mais difícil de explicar ao cliente: por que a aula de 1 hora não custa só 1 hora? Por que o logotipo leva 10 horas?',
    },

    // ---------- custo do serviço ----------
    {
      tipo: 'conceito',
      parte: 'Custo do serviço',
      icone: 'relogio',
      titulo: 'O que é custo em serviços',
      definicao: 'O tempo de trabalho, o material e o deslocamento daquele serviço.',
      exemplos: [
        {
          icone: 'ferramenta',
          titulo: 'Instalação',
          texto: '4 horas do técnico, canos, suporte e combustível.',
        },
        {
          icone: 'aula',
          titulo: 'Aula particular',
          texto: '1 hora de aula e mais 30 minutos de preparo.',
        },
        {
          icone: 'pincel',
          titulo: 'Logotipo',
          texto: 'Conversa, desenho, ajustes e a licença da fonte.',
        },
      ],
      lembre: 'O cliente vê a hora do serviço. Você paga todas as horas.',
      notas:
        'Primeira parte. Pergunte o que entra no custo de uma instalação além do material. Anote: as horas de trabalho, o combustível, o estacionamento. Em serviço, tempo é custo. Dê o contraexemplo: a furadeira e o computador não são custo de um serviço, porque são usados em muitos. Peça que a turma liste todo o tempo gasto em uma aula particular: escolher o exercício, corrigir, responder mensagem. Tudo isso é trabalho daquele cliente.',
    },
    {
      tipo: 'conceito',
      parte: 'Custo do serviço',
      icone: 'calendario',
      titulo: 'Nem toda hora é vendida',
      definicao: 'Horas vendidas: só a parte do mês que algum cliente paga.',
      exemplos: [
        {
          icone: 'recibo',
          titulo: 'Orçamento',
          texto: 'Visitar, medir e responder, mesmo sem fechar negócio.',
        },
        {
          icone: 'carro',
          titulo: 'Trânsito',
          texto: 'Ir de um cliente ao outro e voltar para buscar peça.',
        },
        {
          icone: 'conversa',
          titulo: 'Administração',
          texto: 'Emitir nota, comprar material e cobrar quem deve.',
        },
      ],
      lembre: 'De 8 horas por dia, o Max Group vende 6: são 75%.',
      duvida: {
        pergunta: 'Por que dividir só pelas horas vendidas?',
        resposta: [
          'Orçamento, trânsito e administração também são trabalho, mas nenhum cliente paga por essas horas. Quem paga é a hora vendida.',
          'O técnico trabalha 160 horas no mês e vende 120. Para receber R$\u00a04.800,00, cada hora vendida vale R$\u00a04.800,00 ÷ 120 = R$\u00a040,00.',
          'Dividindo pelas 160 horas, daria R$\u00a030,00, e o mês fecharia em R$\u00a03.600,00.',
        ],
      },
      notas:
        'Esse percentual se chama aproveitamento. Para descobrir o próprio, anote durante um mês as horas pagas por clientes e divida pelas horas trabalhadas. Quem está começando costuma vender menos da metade. Pergunte: quem paga as horas que nenhum cliente comprou? A resposta é a conta do próximo slide.',
    },
    {
      tipo: 'conta',
      parte: 'Custo do serviço',
      icone: 'pessoas',
      titulo: 'Quanto vale a sua hora',
      texto: 'O técnico quer receber R$\u00a04.800,00 por mês.',
      linhas: [
        { rotulo: 'Jornada: 8 horas × 20 dias', valor: '160 horas' },
        { rotulo: 'Aproveitamento', valor: '75%' },
      ],
      total: { rotulo: 'Horas vendidas', valor: '120 horas' },
      formula: {
        a: { nome: 'Quanto quer receber', valor: 'R$\u00a04.800,00' },
        sinal: '÷',
        b: { nome: 'Horas vendidas', valor: '120' },
        resultado: { nome: 'Hora de trabalho', valor: 'R$\u00a040,00' },
      },
      notas:
        'Comece pelo valor que a pessoa precisa e merece receber pelo trabalho, e não pelo que o cliente quer pagar. Quem é autônomo deve lembrar de férias, 13º e previdência: ninguém paga por ele. Pergunte quanto cada aluno gostaria de receber e refaça a conta com o número da turma.',
    },
    {
      tipo: 'comparar',
      parte: 'Custo do serviço',
      icone: 'alerta',
      titulo: 'O erro de usar a jornada cheia',
      lados: [
        {
          titulo: 'Horas trabalhadas',
          marca: 'errado',
          linhas: [
            { rotulo: 'Quer receber', valor: 'R$\u00a04.800,00' },
            { rotulo: 'Dividido por', valor: '160 horas' },
          ],
          total: { rotulo: 'Hora', valor: 'R$\u00a030,00' },
        },
        {
          titulo: 'Horas vendidas',
          marca: 'certo',
          linhas: [
            { rotulo: 'Quer receber', valor: 'R$\u00a04.800,00' },
            { rotulo: 'Dividido por', valor: '120 horas' },
          ],
          total: { rotulo: 'Hora', valor: 'R$\u00a040,00' },
        },
      ],
      lembre: 'A R$\u00a030,00 a hora, o mês fecha em R$\u00a03.600,00.',
      notas:
        '120 horas vendidas × R$\u00a030,00 = R$\u00a03.600,00: faltam R$\u00a01.200,00 para o que a pessoa queria receber. É o erro de quem pega o salário de um emprego e divide por 160 ou 220 horas. No emprego, a empresa paga também as horas paradas; por conta própria, não.',
    },
    {
      tipo: 'conta',
      parte: 'Custo do serviço',
      icone: 'carro',
      titulo: 'O deslocamento entra na conta',
      texto: 'Cliente a 15 km. O carro faz 10 km por litro.',
      linhas: [
        { rotulo: 'Combustível: 30 km ÷ 10 × R$\u00a06,00', valor: 'R$\u00a018,00' },
        { rotulo: 'Estacionamento', valor: 'R$\u00a012,00' },
      ],
      total: { rotulo: 'Deslocamento', valor: 'R$\u00a030,00' },
      lembre: 'O tempo no trânsito também conta, junto com as horas.',
      notas:
        'São 30 km porque há ida e volta: o erro comum é contar só a ida. Pneu, óleo e seguro também gastam, e muita gente usa um valor por quilômetro para incluir tudo. As 4 horas da instalação já contam o trajeto. Discuta: vale atender um cliente muito longe pelo mesmo preço?',
    },
    {
      tipo: 'quadro',
      parte: 'Custo do serviço',
      icone: 'maleta',
      titulo: 'O custo nos três serviços',
      texto: 'A hora de trabalho vale R$\u00a040,00.',
      colunas: ['Instalação', 'Aula', 'Logotipo'],
      linhas: [
        { rotulo: 'Tempo', valores: ['4 horas', '1 h 30', '10 horas'] },
        { rotulo: 'Trabalho', valores: ['R$\u00a0160,00', 'R$\u00a060,00', 'R$\u00a0400,00'] },
        { rotulo: 'Material', valores: ['R$\u00a0140,00', 'não tem', 'R$\u00a020,00'] },
        { rotulo: 'Deslocamento', valores: ['R$\u00a030,00', 'não tem', 'não tem'] },
        {
          rotulo: 'Custo',
          valores: ['R$\u00a0330,00', 'R$\u00a060,00', 'R$\u00a0420,00'],
          destaque: 'total',
        },
      ],
      lembre: 'Esquecer o preparo da aula tira R$\u00a020,00 do custo.',
      notas:
        'Trabalho = horas × R$\u00a040,00. Material da instalação: canos, suporte, fios e parafusos. No logotipo, R$\u00a020,00 são a licença da fonte. A aula parece não ter custo porque é pela internet, mas o tempo é o custo. 30 minutos de preparo a R$\u00a040,00 a hora são R$\u00a020,00.',
    },
    {
      tipo: 'desafio',
      parte: 'Custo do serviço',
      icone: 'lapis',
      titulo: 'Sua vez: o custo da montagem',
      texto: 'O Max Group vai montar um guarda-roupa.',
      dados: [
        { rotulo: 'Tempo', valor: '2 horas' },
        { rotulo: 'Hora de trabalho', valor: 'R$\u00a040,00' },
        { rotulo: 'Parafusos e cola', valor: 'R$\u00a08,00' },
        { rotulo: 'Ida e volta', valor: '20 km' },
        { rotulo: 'Gasto por km', valor: 'R$\u00a00,60' },
      ],
      pergunta: 'Quanto custa este serviço?',
      resposta: {
        linhas: [
          { rotulo: '2 × R$\u00a040,00', valor: 'R$\u00a080,00' },
          { rotulo: 'Material', valor: 'R$\u00a08,00' },
          { rotulo: '20 × R$\u00a00,60', valor: 'R$\u00a012,00' },
        ],
        total: { rotulo: 'Custo', valor: 'R$\u00a0100,00' },
      },
      notas:
        'Dê cinco minutos, em duplas. Erros esperados: contar só as horas (R$\u00a080,00) ou dobrar os 20 km, que já são de ida e volta (R$\u00a0112,00). Para quem terminar antes: e se a montagem levar 3 horas? (R$\u00a0140,00.)',
    },

    // ---------- custo fixo por hora ----------
    {
      tipo: 'conceito',
      parte: 'Custo fixo por hora',
      icone: 'casa',
      titulo: 'O que é custo fixo',
      definicao: 'Contas do mês que chegam mesmo sem nenhum cliente.',
      exemplos: [
        {
          icone: 'ferramenta',
          titulo: 'Para o técnico',
          texto: 'Seguro do carro, celular e troca de ferramentas.',
        },
        {
          icone: 'aula',
          titulo: 'Para o professor',
          texto: 'Internet, aplicativo de videochamada e divulgação.',
        },
        {
          icone: 'pincel',
          titulo: 'Para o designer',
          texto: 'Programas por assinatura, sala e contador.',
        },
      ],
      lembre: 'Trabalhar em casa também tem custo fixo.',
      duvida: {
        pergunta: 'Qual a diferença entre custo e custo fixo?',
        resposta: [
          'Custo é o que você gasta por causa de cada serviço: o trabalho, o material e o deslocamento até o cliente. Fez mais serviços, gastou mais.',
          'Custo fixo é o que chega todo mês, com muito ou pouco serviço: sala, internet, programas, contador. No Max Group, são R$\u00a03.600,00 por mês.',
          'Teste rápido: se nenhum cliente chamasse no mês, esse gasto continuaria? Se continua, é custo fixo.',
        ],
      },
      notas:
        'Segunda parte. Pergunte: quais contas chegam todo mês mesmo sem nenhum serviço vendido? Internet, programas, celular, contador. Elas viram um valor por hora trabalhada. Quem trabalha em casa acha que não tem custo fixo. Pergunte: a internet, a energia, a cadeira e o computador são de graça? Uma parte deles é do negócio. Quem vende tempo divide o custo fixo pelas horas vendidas, e cada serviço paga pelo tempo que usa.',
    },
    {
      tipo: 'conta',
      parte: 'Custo fixo por hora',
      icone: 'calendario',
      titulo: 'Quanto custa manter a estrutura',
      texto: 'As contas do Max Group e as 120 horas vendidas no mês',
      linhas: [
        { rotulo: 'Sala e internet', valor: 'R$\u00a01.400,00' },
        { rotulo: 'Carro e celular', valor: 'R$\u00a0900,00' },
        { rotulo: 'Programas e contador', valor: 'R$\u00a0700,00' },
        { rotulo: 'Divulgação e seguro', valor: 'R$\u00a0600,00' },
      ],
      total: { rotulo: 'Custo fixo do mês', valor: 'R$\u00a03.600,00' },
      formula: {
        a: { nome: 'Custo fixo', valor: 'R$\u00a03.600,00' },
        sinal: '÷',
        b: { nome: 'Horas vendidas', valor: '120' },
        resultado: { nome: 'Hora da estrutura', valor: 'R$\u00a030,00' },
      },
      notas:
        'A hora da estrutura é diferente da hora de trabalho: uma mantém o negócio, a outra paga a pessoa. Juntas, são R$\u00a070,00 por hora antes de impostos e lucro. A instalação usa 4 horas, então paga R$\u00a0120,00 de estrutura. Os valores são didáticos.',
    },
    {
      tipo: 'quadro',
      parte: 'Custo fixo por hora',
      icone: 'queda',
      titulo: 'E se a agenda esvaziar?',
      texto: 'O custo fixo continua em R$\u00a03.600,00.',
      colunas: ['Vendidas', 'Cada hora', 'Na instalação'],
      linhas: [
        { rotulo: 'Agenda cheia', valores: ['144 horas', 'R$\u00a025,00', 'R$\u00a0100,00'] },
        { rotulo: 'Mês normal', valores: ['120 horas', 'R$\u00a030,00', 'R$\u00a0120,00'] },
        { rotulo: 'Mês fraco', valores: ['80 horas', 'R$\u00a045,00', 'R$\u00a0180,00'] },
      ],
      lembre: 'No mês fraco, o lucro cai de R$\u00a090,00 para R$\u00a030,00.',
      notas:
        'Faça a conta do mês fraco no quadro: a estrutura da instalação sobe de R$\u00a0120,00 para R$\u00a0180,00, e os R$\u00a060,00 a mais saem do lucro. Contratos mensais de manutenção e turmas fixas ajudam a manter a agenda. Pergunte: vale aumentar o preço no mês fraco?',
    },
    {
      tipo: 'classificar',
      parte: 'Custo fixo por hora',
      icone: 'pergunta',
      titulo: 'Onde entra cada gasto?',
      texto: 'Toque em cada um para ver a resposta.',
      opcoes: ['Custo', 'Impostos e taxas', 'Custo fixo'],
      itens: [
        { nome: 'Canos da instalação', resposta: 0, icone: 'ferramenta' },
        { nome: 'Internet do escritório', resposta: 2, icone: 'internet' },
        { nome: 'Imposto da nota fiscal', resposta: 1, icone: 'recibo' },
        { nome: 'Combustível da visita', resposta: 0, icone: 'carro' },
        { nome: 'Taxa do cartão', resposta: 1, icone: 'cartao' },
        { nome: 'Programa por assinatura', resposta: 2, icone: 'calendario' },
      ],
      notas:
        'Peça que a turma responda antes de revelar. Custo: canos e combustível da visita. Impostos e taxas: imposto da nota e taxa do cartão. Custo fixo: internet e assinatura. Discuta: um programa comprado só para um projeto vira custo daquele serviço.',
    },

    // ---------- impostos e taxas ----------
    {
      tipo: 'conceito',
      parte: 'Impostos e taxas',
      icone: 'cartao',
      titulo: 'O que são impostos e taxas',
      texto: 'Exemplos em uma instalação de R$\u00a0600,00',
      definicao: 'Gastos que só existem quando a venda acontece, em percentual do preço.',
      exemplos: [
        {
          icone: 'recibo',
          titulo: 'Imposto da nota',
          texto: 'A 6%, são R$\u00a036,00 que a empresa repassa ao governo.',
        },
        {
          icone: 'cartao',
          titulo: 'Taxa do cartão',
          texto: 'A 4%, são R$\u00a024,00 que ficam com a maquininha.',
        },
        {
          icone: 'conversa',
          titulo: 'Indicação',
          texto: 'A 10%, seriam R$\u00a060,00 para quem trouxe o cliente.',
        },
      ],
      lembre: 'Vai emitir nota? Coloque o imposto antes de dar o preço.',
      duvida: {
        pergunta: 'Por que o imposto é calculado sobre o preço, e não sobre o custo?',
        resposta: [
          'O governo e a maquininha cobram sobre o valor que o cliente paga, porque esse é o valor da venda. Ninguém pergunta quanto a instalação custou para a empresa.',
          'A R$\u00a0600,00, 6% de imposto são R$\u00a036,00 e 4% de cartão são R$\u00a024,00. Cobrando R$\u00a0800,00, a empresa pagaria mais: R$\u00a048,00 e R$\u00a032,00.',
          'Por isso esses percentuais entram no markup divisor, e não somados ao custo.',
        ],
      },
      notas:
        'Terceira parte. Estes gastos só existem quando o serviço é vendido e crescem junto com o preço: imposto da nota, cartão, comissão de quem indicou. Os percentuais são didáticos: o imposto real depende da atividade e do regime da empresa, e quem confirma é o contador. No MEI, o imposto é um valor fixo por mês (DAS) e entra no custo fixo. Os exemplos usam 6% de imposto e 4% de cartão, sem indicação: 10%. Dizer "com nota é mais caro" depois de fechar o preço passa má impressão.',
    },
    {
      tipo: 'quadro',
      parte: 'Impostos e taxas',
      icone: 'cartao',
      titulo: 'O jeito de pagar muda o que entra',
      texto: 'A mesma instalação de R$\u00a0600,00, com taxas de exemplo',
      colunas: ['Taxa', 'Maquininha', 'Ficam'],
      linhas: [
        { rotulo: 'Dinheiro', valores: ['0%', 'R$\u00a00,00', 'R$\u00a0600,00'] },
        { rotulo: 'Débito', valores: ['2%', 'R$\u00a012,00', 'R$\u00a0588,00'] },
        { rotulo: 'Crédito', valores: ['4%', 'R$\u00a024,00', 'R$\u00a0576,00'] },
        { rotulo: 'Parcelado', valores: ['10%', 'R$\u00a060,00', 'R$\u00a0540,00'] },
      ],
      lembre: 'O cliente vai parcelar? Pergunte antes do orçamento.',
      notas:
        'As taxas são didáticas: cada maquininha tem as suas. O preço de R$\u00a0600,00 foi calculado com 4%. Se o cliente parcelar a 10%, saem mais R$\u00a036,00 do lucro, que cai de R$\u00a090,00 para R$\u00a054,00. Em serviço, também é comum pedir uma entrada para comprar o material.',
    },

    // ---------- lucro ----------
    {
      tipo: 'conceito',
      parte: 'Lucro',
      icone: 'moedas',
      titulo: 'Lucro não é salário',
      definicao: 'Salário paga o seu trabalho. Lucro é o que sobra para o negócio.',
      exemplos: [
        {
          icone: 'ferramenta',
          titulo: 'Instalação de R$\u00a0600,00',
          texto: 'R$\u00a0160,00 pagam o técnico e R$\u00a090,00 são lucro.',
        },
        {
          icone: 'aula',
          titulo: 'Aula de R$\u00a0150,00',
          texto: 'R$\u00a060,00 pagam o professor e R$\u00a030,00 são lucro.',
        },
        {
          icone: 'pincel',
          titulo: 'Logotipo de R$\u00a01.000,00',
          texto: 'R$\u00a0400,00 pagam o designer e R$\u00a0180,00 são lucro.',
        },
      ],
      lembre: 'Sem separar os dois, parece que tudo é ganho.',
      notas:
        'Quarta parte. Pergunte: quem trabalha sozinho e cobra pelas horas já tem lucro? Ainda não: as horas pagam o trabalho. O lucro é o que sobra depois disso. Teste simples: se o dono ficasse doente e contratasse alguém para o serviço, ainda sobraria dinheiro? O que sobra é o lucro. Ele compra ferramenta nova, paga um curso, cobre o mês fraco e um conserto em garantia. O percentual é uma decisão: depende da experiência, da procura e do risco.',
    },
    {
      tipo: 'conta',
      parte: 'Lucro',
      icone: 'cofre',
      titulo: 'Vendeu R$\u00a018.000,00. Ganhou quanto?',
      texto: 'Um mês de 120 horas, só com instalações: são 30 serviços',
      linhas: [
        { rotulo: 'Vendas do mês', valor: 'R$\u00a018.000,00' },
        { rotulo: 'Trabalho, material e trajeto', valor: '− R$\u00a09.900,00' },
        { rotulo: 'Impostos e taxas', valor: '− R$\u00a01.800,00' },
        { rotulo: 'Custo fixo', valor: '− R$\u00a03.600,00' },
      ],
      total: { rotulo: 'Lucro', valor: 'R$\u00a02.700,00' },
      lembre: 'Faturar não é lucrar: de cada R$\u00a0100,00, sobram R$\u00a015,00.',
      notas:
        '30 instalações × R$\u00a0600,00 = R$\u00a018.000,00. Dentro dos R$\u00a09.900,00 estão os R$\u00a04.800,00 do técnico. Se ele também é o dono, recebe R$\u00a04.800,00 pelo trabalho, e a empresa lucra R$\u00a02.700,00. Repare que o custo fixo fecha exatamente em R$\u00a03.600,00, porque foi dividido pelas horas vendidas.',
    },
    {
      tipo: 'quadro',
      parte: 'Lucro',
      icone: 'relogio',
      titulo: 'Compare o lucro por hora',
      texto: 'O seu tempo é limitado: qual serviço rende mais?',
      colunas: ['Instalação', 'Aula', 'Logotipo'],
      linhas: [
        { rotulo: 'Lucro', valores: ['R$\u00a090,00', 'R$\u00a030,00', 'R$\u00a0180,00'] },
        { rotulo: 'Tempo', valores: ['4 horas', '1 h 30', '10 horas'] },
        {
          rotulo: 'Lucro por hora',
          valores: ['R$\u00a022,50', 'R$\u00a020,00', 'R$\u00a018,00'],
          destaque: 'lucro',
        },
      ],
      lembre: 'O serviço mais caro não é o que mais rende por hora.',
      notas:
        'O logotipo tem o maior lucro, mas o menor por hora. Isso não quer dizer recusar logotipos: eles enchem a agenda e trazem outros clientes. A comparação ajuda a escolher quando a agenda está cheia e a ver onde o preço pode subir.',
    },

    // ---------- a conta ----------
    {
      tipo: 'passos',
      parte: 'A conta do preço',
      icone: 'calculadora',
      titulo: 'O preço em três passos',
      texto: 'Instalação: imposto 6%, cartão 4%, lucro 15%',
      passos: [
        {
          rotulo: 'Some custo e hora da estrutura',
          valor: 'R$\u00a0330,00 + R$\u00a0120,00 = R$\u00a0450,00',
          duvida: {
            pergunta: 'Por que a estrutura entra em reais, e não em percentual?',
            resposta: [
              'As contas do mês, divididas pelas horas vendidas, dão a hora da estrutura: R$\u00a030,00. A instalação leva 4 horas, então usa R$\u00a0120,00 de estrutura.',
              'Por isso ela se soma ao trabalho e ao material: R$\u00a0330,00 + R$\u00a0120,00 = R$\u00a0450,00. Serviço mais demorado leva mais estrutura.',
            ],
          },
        },
        {
          rotulo: 'Some os percentuais e tire de 1',
          valor: '1 − 0,25 = 0,75',
          duvida: {
            pergunta: 'O que é o markup divisor? E por que 1?',
            resposta: [
              'Imposto 6%, cartão 4% e lucro 15% somam 25%: de cada serviço, 25% já têm dono. Para fazer a conta, 25% vira 25 ÷ 100 = 0,25.',
              'O 1 é o preço inteiro, os 100%. 1 − 0,25 = 0,75: só 75% do preço sobram para pagar custo e estrutura. Esse 0,75 é o markup divisor.',
            ],
          },
        },
        {
          rotulo: 'Divida pelo markup divisor',
          valor: 'R$\u00a0450,00 ÷ 0,75',
          duvida: {
            pergunta: 'Por que dividir, e não multiplicar?',
            resposta: [
              'Os R$\u00a0450,00 precisam caber nos 75% que sobram. Então R$\u00a0450,00 são 75% do preço.',
              'Pela regra de três: se 75% são R$\u00a0450,00, 25% são R$\u00a0150,00 e 100% são R$\u00a0600,00. Dividir por 0,75 faz essa conta de uma vez.',
              'Na calculadora: 450 ÷ 0,75 = 600.',
            ],
          },
        },
      ],
      formula: {
        a: { nome: 'Custo com estrutura', valor: 'R$\u00a0450,00' },
        sinal: '÷',
        b: { nome: 'Markup divisor', valor: '0,75' },
        resultado: { nome: 'Preço', valor: 'R$\u00a0600,00' },
      },
      notas:
        'Quinta parte, o centro da aula. Até aqui a turma viu cada pedaço do preço separado. Agora eles se juntam numa conta só. Peça que tenham papel e calculadora à mão. Explique o divisor assim: se 25% do preço já tem dono, sobram 75% para pagar custo e estrutura. Então R$\u00a0450,00 são 75% do preço. Se 75% são R$\u00a0450,00, 25% são R$\u00a0150,00 e 100% são R$\u00a0600,00. Faça a conta no quadro com a turma antes de mostrar a divisão.',
    },
    {
      tipo: 'quadro',
      parte: 'A conta do preço',
      icone: 'maleta',
      titulo: 'A mesma conta nos três serviços',
      colunas: ['Instalação', 'Aula', 'Logotipo'],
      linhas: [
        { rotulo: 'Custo', valores: ['R$\u00a0330,00', 'R$\u00a060,00', 'R$\u00a0420,00'] },
        { rotulo: 'Estrutura', valores: ['R$\u00a0120,00', 'R$\u00a045,00', 'R$\u00a0300,00'] },
        { rotulo: 'Impostos e taxas', valores: ['10%', '10%', '10%'] },
        { rotulo: 'Lucro', valores: ['15%', '20%', '18%'] },
        { rotulo: 'Divisor', valores: ['0,75', '0,70', '0,72'] },
        {
          rotulo: 'Preço',
          valores: ['R$\u00a0600,00', 'R$\u00a0150,00', 'R$\u00a01.000,00'],
          destaque: 'total',
        },
      ],
      lembre: 'Primeiro as horas, depois os percentuais.',
      notas:
        'Divida a turma em três grupos, um por serviço. Cada grupo calcula a estrutura, o divisor e o preço antes de você mostrar. A aula de R$\u00a0150,00 ficou cara para um aluno só? Discuta: em um grupo de 3, cada um paga R$\u00a050,00, e o professor usa o mesmo tempo.',
    },
    {
      tipo: 'comparar',
      parte: 'A conta do preço',
      icone: 'alerta',
      titulo: 'O erro mais comum: somar no custo',
      lados: [
        {
          titulo: 'R$\u00a0450,00 + 25%',
          marca: 'errado',
          linhas: [
            { rotulo: 'Preço', valor: 'R$\u00a0562,50' },
            { rotulo: 'Custo e estrutura', valor: 'R$\u00a0450,00' },
            { rotulo: 'Impostos e taxas', valor: 'R$\u00a056,25' },
          ],
          total: { rotulo: 'Lucro', valor: 'R$\u00a056,25' },
          duvida: {
            pergunta: 'Por que somar 25% ao custo dá errado?',
            resposta: [
              'R$\u00a0450,00 + 25% = R$\u00a0562,50. Parece certo, mas os 25% foram calculados sobre o custo, e quem paga imposto, taxa e lucro é o preço cobrado do cliente.',
              'Cobrando R$\u00a0562,50, saem R$\u00a056,25 de impostos e taxas. Do lucro de R$\u00a090,00 que você queria, sobram R$\u00a056,25.',
            ],
          },
        },
        {
          titulo: 'R$\u00a0450,00 ÷ 0,75',
          marca: 'certo',
          linhas: [
            { rotulo: 'Preço', valor: 'R$\u00a0600,00' },
            { rotulo: 'Custo e estrutura', valor: 'R$\u00a0450,00' },
            { rotulo: 'Impostos e taxas', valor: 'R$\u00a060,00' },
          ],
          total: { rotulo: 'Lucro', valor: 'R$\u00a090,00' },
          duvida: {
            pergunta: 'Como saber que R$\u00a0600,00 está certo?',
            resposta: [
              'Faça a prova real, que é a conta de volta, sempre sobre o preço: 10% de R$\u00a0600,00 são R$\u00a060,00 de impostos e taxas.',
              'R$\u00a0600,00 − R$\u00a0450,00 − R$\u00a060,00 = R$\u00a090,00 de lucro, que são exatamente os 15% de R$\u00a0600,00.',
            ],
          },
        },
      ],
      lembre: 'Os percentuais são cobrados sobre o preço, não sobre o custo.',
      notas:
        'R$\u00a0450,00 + 25% = R$\u00a0562,50. Parece certo, mas os percentuais são calculados sobre o preço. O lucro esperado era R$\u00a090,00 e sobram R$\u00a056,25. Este é o ponto central da aula. Repita com a aula particular: R$\u00a0105,00 + 30% = R$\u00a0136,50, e o lucro cai de R$\u00a030,00 para R$\u00a017,85. O lado certo é a prova real: calculou o preço, faça o caminho de volta. Se o lucro que sobra não é o percentual escolhido, há erro na conta. Peça a prova do logotipo: R$\u00a01.000,00 − R$\u00a0420,00 − R$\u00a0300,00 − R$\u00a0100,00 = R$\u00a0180,00, que são 18% de R$\u00a01.000,00.',
    },
    {
      tipo: 'comparar',
      parte: 'A conta do preço',
      icone: 'balanca',
      titulo: 'Margem e markup são diferentes',
      texto: 'A mesma instalação, vista de dois lados',
      lados: [
        {
          titulo: 'Margem',
          linhas: [
            { rotulo: 'Compara', valor: 'lucro com preço' },
            { rotulo: 'Conta', valor: 'R$\u00a090,00 ÷ R$\u00a0600,00' },
          ],
          total: { rotulo: 'Do preço, é lucro', valor: '15%' },
          duvida: {
            pergunta: 'O que é margem?',
            resposta: [
              'Margem é a parte do preço cobrado que fica com você como lucro. A conta é lucro ÷ preço.',
              'R$\u00a090,00 ÷ R$\u00a0600,00 = 0,15, ou seja, 15%. De cada R$\u00a0100,00 que entram no caixa, R$\u00a015,00 são lucro.',
              'É a margem que responde à pergunta "quanto eu ganho?".',
            ],
          },
        },
        {
          titulo: 'Markup',
          linhas: [
            { rotulo: 'Compara', valor: 'preço com custo' },
            { rotulo: 'Conta', valor: 'R$\u00a0150,00 ÷ R$\u00a0450,00' },
          ],
          total: { rotulo: 'Acima do custo', valor: '33,33%' },
          duvida: {
            pergunta: 'O que é markup?',
            resposta: [
              'Markup é quanto o preço está acima do custo. A conta é (preço − custo) ÷ custo.',
              'R$\u00a0600,00 − R$\u00a0450,00 = R$\u00a0150,00 acima do custo com estrutura, e R$\u00a0150,00 ÷ R$\u00a0450,00 = 33,33%. Mas desses R$\u00a0150,00 ainda saem R$\u00a060,00 de impostos e taxas: não é tudo lucro.',
              'Há quem fale em markup multiplicador: 1 ÷ 0,75 ≈ 1,33. Multiplicar o custo por ele ou dividir por 0,75 leva ao mesmo preço.',
            ],
          },
        },
      ],
      lembre: 'Quem diz "ganho 33%" ganha, na verdade, 15% do preço.',
      notas:
        'R$\u00a0150,00 é a diferença entre o preço e o custo com estrutura (R$\u00a0600,00 − R$\u00a0450,00). Dela ainda saem R$\u00a060,00 de impostos e taxas. Ao conversar com um cliente ou sócio, pergunte sempre: esse percentual é sobre o custo ou sobre o preço?',
    },
    {
      tipo: 'desafio',
      parte: 'A conta do preço',
      icone: 'lapis',
      titulo: 'Sua vez: o preço da montagem',
      texto: 'O guarda-roupa do exercício anterior, agora com o preço',
      dados: [
        { rotulo: 'Custo', valor: 'R$\u00a0100,00' },
        { rotulo: 'Tempo', valor: '2 horas' },
        { rotulo: 'Hora da estrutura', valor: 'R$\u00a030,00' },
        { rotulo: 'Impostos e taxas', valor: '10%' },
        { rotulo: 'Lucro desejado', valor: '10%' },
      ],
      pergunta: 'Qual é o preço? E quanto sobra de lucro?',
      resposta: {
        linhas: [
          { rotulo: 'Custo com estrutura', valor: 'R$\u00a0160,00' },
          { rotulo: 'Divisor', valor: '0,80' },
          { rotulo: 'Preço', valor: 'R$\u00a0200,00' },
        ],
        total: { rotulo: 'Lucro', valor: 'R$\u00a020,00' },
      },
      notas:
        'Dê cinco minutos e peça a prova real: R$\u00a0200,00 − R$\u00a0160,00 − R$\u00a020,00 = R$\u00a020,00, que são 10% de R$\u00a0200,00. Quem chegar a R$\u00a0125,00 esqueceu a estrutura. Quem chegar a R$\u00a0192,00 somou 20% ao custo.',
    },

    // ---------- decisões ----------
    {
      tipo: 'conceito',
      parte: 'Decisões',
      icone: 'recibo',
      titulo: 'Por hora, por projeto ou por mês?',
      definicao: 'O cálculo é o mesmo. Muda como o cliente paga e quem corre o risco.',
      exemplos: [
        {
          icone: 'relogio',
          titulo: 'Por hora',
          texto: 'Bom quando não dá para prever, como um conserto.',
        },
        {
          icone: 'pincel',
          titulo: 'Por projeto',
          texto: 'Bom quando a entrega é clara, como um logotipo.',
        },
        {
          icone: 'calendario',
          titulo: 'Por mês',
          texto: 'Bom para serviço que se repete, como manutenção.',
        },
      ],
      lembre: 'No preço fechado, a hora a mais sai do seu lucro.',
      notas:
        'Última parte. Com o preço calculado, é hora de decidir: como fazer o orçamento, até onde negociar, o que fazer com o pedido de ajuste? Cada slide mostra a conta antes da decisão. Por hora, o cliente assume o risco de demorar. Por projeto, quem assume é o profissional: se terminar antes, ganha mais; se atrasar, ganha menos. Por mês, o valor costuma ser um pouco menor, em troca de agenda garantida. Pergunte como a turma cobraria: edição de vídeo, faxina, aula de reforço, formatação de computador.',
    },
    {
      tipo: 'tabela',
      parte: 'Decisões',
      icone: 'porcentagem',
      titulo: 'Quanto custa dar desconto',
      texto: 'Na instalação de R$\u00a0600,00',
      colunas: ['Desconto', 'Preço', 'Resultado'],
      linhas: [
        {
          celulas: ['Sem desconto', 'R$\u00a0600,00', 'Lucro de R$\u00a090,00'],
          situacao: 'lucro',
        },
        { celulas: ['10%', 'R$\u00a0540,00', 'Lucro de R$\u00a036,00'], situacao: 'lucro' },
        { celulas: ['15%', 'R$\u00a0510,00', 'Lucro de R$\u00a09,00'], situacao: 'lucro' },
        { celulas: ['20%', 'R$\u00a0480,00', 'Prejuízo de R$\u00a018,00'], situacao: 'prejuizo' },
      ],
      lembre: 'Um desconto de 10% levou mais da metade do lucro.',
      notas:
        'Peça que a turma chute antes: quanto o lucro cai com 10% de desconto? O preço mínimo é R$\u00a0450,00 ÷ 0,90 = R$\u00a0500,00. Em vez de baixar o preço, é possível reduzir o serviço: o cliente compra o suporte, ou a instalação fica para um dia em que o técnico já estará no bairro.',
    },
    {
      tipo: 'cartoes',
      parte: 'Decisões',
      icone: 'pincel',
      titulo: '"É só mais uma alteração"',
      texto: 'O cliente do logotipo pediu ajustes que somam 2 horas.',
      cartoes: [
        {
          icone: 'relogio',
          titulo: 'R$\u00a070,00',
          texto: 'Por hora, somando trabalho e estrutura.',
        },
        { icone: 'conversa', titulo: '2 horas', texto: 'De ajustes que não estavam no preço.' },
        { icone: 'alerta', titulo: 'R$\u00a040,00', texto: 'É o novo lucro. Eram R$\u00a0180,00.' },
      ],
      formula: {
        a: { nome: 'Trabalho e estrutura', valor: 'R$\u00a070,00' },
        sinal: '×',
        b: { nome: 'Horas a mais', valor: '2' },
        resultado: { nome: 'Sai do lucro', valor: 'R$\u00a0140,00' },
      },
      lembre: 'Combine antes quantas alterações estão incluídas.',
      notas:
        'R$\u00a040,00 de trabalho + R$\u00a030,00 de estrutura = R$\u00a070,00 por hora. O lucro cai de R$\u00a0180,00 para R$\u00a040,00. Não é má vontade do cliente: ninguém combinou o limite. Encene a conversa com dois alunos: "duas rodadas de ajustes estão incluídas; a partir daí, cada hora custa tanto".',
    },
    {
      tipo: 'conceito',
      parte: 'Decisões',
      icone: 'recibo',
      titulo: 'O que escrever no orçamento',
      definicao: 'O orçamento combina tudo antes de o trabalho começar.',
      exemplos: [
        {
          icone: 'certo',
          titulo: 'O que está incluído',
          texto: 'E também o que não está: obra, pintura, peça extra.',
        },
        {
          icone: 'calendario',
          titulo: 'Prazo e validade',
          texto: 'Quando entrega e até quando vale o preço.',
        },
        {
          icone: 'cartao',
          titulo: 'Pagamento',
          texto: 'Entrada, parcelas, nota fiscal e garantia.',
        },
      ],
      lembre: 'Orçamento claro evita discussão e retrabalho.',
      notas:
        'O cliente não precisa ver o seu custo nem o seu lucro: mostre o que ele recebe. Peça que cada aluno escreva um orçamento de meia página para a instalação e troque com um colega, que faz o papel do cliente e aponta o que ficou sem resposta.',
    },
    {
      tipo: 'conta',
      parte: 'Decisões',
      icone: 'alvo',
      titulo: 'Quanto vender para não ter prejuízo',
      texto: 'O que cada instalação deixa para pagar o custo fixo',
      linhas: [
        { rotulo: 'Preço', valor: 'R$\u00a0600,00' },
        { rotulo: 'Custo', valor: '− R$\u00a0330,00' },
        { rotulo: 'Impostos e taxas', valor: '− R$\u00a060,00' },
      ],
      total: { rotulo: 'Margem de contribuição', valor: 'R$\u00a0210,00' },
      formula: {
        a: { nome: 'Custo fixo do mês', valor: 'R$\u00a03.600,00' },
        sinal: '÷',
        b: { nome: 'Cada uma deixa', valor: 'R$\u00a0210,00' },
        resultado: { nome: 'Ponto de equilíbrio', valor: '18 serviços' },
      },
      duvida: {
        pergunta: 'O que é margem de contribuição?',
        resposta: [
          'É o que sobra de cada instalação depois de pagar o custo e os impostos e taxas: R$\u00a0600,00 − R$\u00a0330,00 − R$\u00a060,00 = R$\u00a0210,00.',
          'Esse valor ainda não é lucro: primeiro ele paga as contas do mês. Com R$\u00a03.600,00 de custo fixo, são necessárias 18 instalações para empatar.',
          'Depois disso, cada instalação a mais deixa R$\u00a0210,00 de lucro.',
        ],
      },
      notas:
        'R$\u00a03.600,00 ÷ R$\u00a0210,00 = 17,14, então são 18 instalações. A 4 horas cada, ocupam 72 das 120 horas vendidas: é possível. A conta considera que o técnico recebe por serviço feito; se houver salário fixo, ele entra no custo fixo e o número sobe.',
    },
    {
      tipo: 'desafio',
      parte: 'Decisões',
      icone: 'lapis',
      titulo: 'Sua vez: o aluno oferece R$\u00a0110,00',
      texto: 'A aula particular custa R$\u00a0150,00.',
      dados: [
        { rotulo: 'Custo', valor: 'R$\u00a060,00' },
        { rotulo: 'Tempo', valor: '1 hora e meia' },
        { rotulo: 'Hora da estrutura', valor: 'R$\u00a030,00' },
        { rotulo: 'Impostos e taxas', valor: '10%' },
      ],
      pergunta: 'Dá para aceitar? Prove com a conta.',
      resposta: {
        linhas: [
          { rotulo: 'Oferta', valor: 'R$\u00a0110,00' },
          { rotulo: 'Custo', valor: '− R$\u00a060,00' },
          { rotulo: 'Estrutura', valor: '− R$\u00a045,00' },
          { rotulo: 'Impostos e taxas', valor: '− R$\u00a011,00' },
        ],
        total: { rotulo: 'Prejuízo', valor: 'R$\u00a06,00' },
      },
      notas:
        'O preço mínimo é R$\u00a0105,00 ÷ 0,90 = R$\u00a0116,67. Peça uma contraproposta: aula em dupla a R$\u00a075,00 para cada um mantém os R$\u00a0150,00. Outra saída é um pacote de aulas que aproveite o mesmo preparo. Pergunta para debate: e se for o primeiro aluno de quem está começando?',
    },
    {
      tipo: 'fim',
      icone: 'certo',
      titulo: 'Para não esquecer',
      resumo: [
        'Conte todas as horas: preparo, trajeto e ajustes.',
        'Divida pelo que você vende, não pela jornada inteira.',
        'Preço é custo com estrutura dividido pelo markup divisor.',
        'Escreva no orçamento o que está incluído.',
      ],
      notas:
        'Volte às respostas do começo da aula: perguntar quanto o cliente pode pagar garante que o serviço se pague? Siga para os casos do MaxPrice, em Treinar, e depois peça que cada aluno calcule em Simular o preço de um serviço que saiba fazer.',
    },
  ],
}
