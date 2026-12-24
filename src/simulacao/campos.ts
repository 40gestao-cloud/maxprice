// Os campos de cada nicho: rótulos, ajuda, regras e em que etapa ficam.
// O formulário desenha a partir daqui e a validação também, para nunca divergirem.
import { Leitor } from '../core'
import { lerBR, passaDosCentavos } from '../lib/numeros'
import { cobraPorHora, type Nicho, temEntrega } from './nichos'

/** Linha de insumo (gastronomia) ou de produto (beleza). Tudo como foi digitado. */
export type Item = {
  nome: string
  preco: string
  /** gastronomia: em que unidade o preço foi dado */
  unidade: string
  bruto: string
  liquido: string
  /** beleza: conteúdo da embalagem e quanto se usa */
  embalagem: string
  usada: string
}
export const ITEM_VAZIO: Item = {
  nome: '',
  preco: '',
  unidade: 'kg',
  bruto: '',
  liquido: '',
  embalagem: '',
  usada: '',
}

const VALORES = {
  produto: '',
  quantidade_comprada: '1',
  preco_unitario: '',
  frete_pedido: '',
  impostos_compra: '',
  perda: '',
  embalagem: '',
  rendimento: '',
  minutos: '',
  minutos_pausa: '',
  horas: '',
  mao_metodo: 'salario',
  salario_mes: '',
  horas_vendidas: '',
  valor_hora: '',
  mao_tipo: 'fixo',
  material: '',
  deslocamento: '',
  /** turismo e eventos: 'diaria' (hospedagem) ou 'vaga' (passeio e evento) */
  reserva: 'diaria',
  hospedes: '2',
  por_hospede: '',
  do_quarto: '',
  participantes: '',
  transporte: '',
  equipe: '',
  espaco: '',
  por_pessoa: '',
  quartos: '',
  dias_abertos: '30',
  ocupacao: '',
  saidas_mes: '',
  fixo_por_venda: '',
  metodo_fixo: 'mes',
  custos_fixos_mes: '',
  faturamento_mes: '',
  custo_fixo: '',
  hora_estrutura: '',
  pessoas: '1',
  horas_dia: '8',
  dias_mes: '22',
  aproveitamento: '',
  regime: 'percentual',
  imposto: '',
  imposto_por_fora: '',
  rbt12: '',
  anexo: 'III',
  folha12: '',
  cartao: '',
  comissao: '',
  comissao_tipo: 'empregado',
  canal: 'proprio',
  marketplace: '',
  marketplace_fixa: '',
  frete_venda: '',
  lucro: '',
}
export type IdCampo = keyof typeof VALORES
export type Campos = Record<IdCampo, string> & { itens: Item[] }

export const CAMPOS_INICIAIS: Campos = { ...VALORES, itens: [] }

export const camposIniciais = (n: Nicho): Campos => ({
  ...VALORES,
  metodo_fixo: cobraPorHora(n) ? 'hora_mes' : n === 'turismo_eventos' ? 'capacidade' : 'mes',
  itens: n === 'gastronomia_alimentacao' ? [{ ...ITEM_VAZIO }] : [],
})

type Opcao = { valor: string; rotulo: string; ajuda: string }
export type DefCampo = {
  id: IdCampo
  etapa: number
  rotulo: string
  ajuda?: string
  visivel?: (c: Campos) => boolean
} & (
  | { tipo: 'texto' }
  | { tipo: 'escolha'; opcoes: Opcao[] }
  | {
      tipo: 'reais' | 'percentual' | 'quantidade'
      unidade?: string
      obrigatorio?: boolean
      positivo?: boolean
      maximo?: number
      /** meio quarto não existe */
      inteiro?: boolean
    }
)

const preenchido = (id: IdCampo) => (c: Campos) => c[id].trim() !== ''
export const ehDiaria = (c: Campos) => c.reserva === 'diaria'
const ehVaga = (c: Campos) => !ehDiaria(c)
const peloSalario = (c: Campos) => c.mao_metodo === 'salario'

const maoDeObra = (ajudaSalario: string, horas: string, ajudaHoras: string): DefCampo[] => [
  {
    id: 'mao_metodo',
    etapa: 0,
    tipo: 'escolha',
    rotulo: 'Como informar a mão de obra?',
    opcoes: [
      { valor: 'salario', rotulo: 'Pelo salário do mês', ajuda: 'O app calcula a hora.' },
      { valor: 'hora', rotulo: 'Já sei a hora', ajuda: 'Dada pelo orientador.' },
    ],
  },
  {
    id: 'salario_mes',
    etapa: 0,
    tipo: 'reais',
    rotulo: 'Salário de quem faz',
    ajuda: ajudaSalario,
    visivel: peloSalario,
  },
  {
    id: 'horas_vendidas',
    etapa: 0,
    tipo: 'quantidade',
    unidade: 'horas',
    rotulo: horas,
    ajuda: ajudaHoras,
    obrigatorio: true,
    positivo: true,
    maximo: 300,
    visivel: (c) => peloSalario(c) && preenchido('salario_mes')(c),
  },
  {
    id: 'valor_hora',
    etapa: 0,
    tipo: 'reais',
    rotulo: 'Hora de quem faz',
    ajuda: 'Salário com encargos dividido pelas horas vendidas, não pelas horas pagas.',
    visivel: (c) => !peloSalario(c),
  },
  {
    id: 'mao_tipo',
    etapa: 0,
    tipo: 'escolha',
    rotulo: 'Como essa pessoa recebe?',
    visivel: (c) => !peloSalario(c) && preenchido('valor_hora')(c),
    opcoes: [
      { valor: 'fixo', rotulo: 'Salário do mês', ajuda: 'Recebe mesmo sem venda.' },
      { valor: 'variavel', rotulo: 'Por trabalho feito', ajuda: 'Só recebe quando há venda.' },
    ],
  },
]

const PRIMEIRA_ETAPA: Record<Nicho, DefCampo[]> = {
  comercio_varejo: [
    { id: 'produto', etapa: 0, tipo: 'texto', rotulo: 'Nome do produto' },
    {
      id: 'quantidade_comprada',
      etapa: 0,
      tipo: 'quantidade',
      rotulo: 'Quantidade comprada',
      obrigatorio: true,
      positivo: true,
    },
    {
      id: 'preco_unitario',
      etapa: 0,
      tipo: 'reais',
      rotulo: 'Preço de compra de cada um',
      obrigatorio: true,
      positivo: true,
    },
    {
      id: 'frete_pedido',
      etapa: 0,
      tipo: 'reais',
      rotulo: 'Frete do pedido inteiro',
      ajuda: 'O app divide pela quantidade comprada.',
    },
    {
      id: 'impostos_compra',
      etapa: 0,
      tipo: 'reais',
      rotulo: 'Impostos da compra',
      ajuda: 'Do pedido inteiro: IPI, substituição tributária, diferencial de alíquota.',
    },
    { id: 'embalagem', etapa: 0, tipo: 'reais', rotulo: 'Embalagem de cada venda' },
    {
      id: 'perda',
      etapa: 0,
      tipo: 'percentual',
      rotulo: 'Perdas',
      ajuda: 'Parte da compra que quebra, vence ou some.',
    },
  ],
  gastronomia_alimentacao: [
    { id: 'produto', etapa: 0, tipo: 'texto', rotulo: 'Nome do prato' },
    {
      id: 'rendimento',
      etapa: 0,
      tipo: 'quantidade',
      unidade: 'porções',
      rotulo: 'A receita rende',
      obrigatorio: true,
      positivo: true,
    },
    { id: 'embalagem', etapa: 0, tipo: 'reais', rotulo: 'Embalagem de cada porção' },
    {
      id: 'minutos',
      etapa: 0,
      tipo: 'quantidade',
      unidade: 'min',
      rotulo: 'Preparo da receita inteira',
    },
    {
      id: 'perda',
      etapa: 0,
      tipo: 'percentual',
      rotulo: 'Sobras',
      ajuda: 'Parte do que é feito e não é vendido.',
    },
    ...maoDeObra(
      'Com encargos, férias e 13º.',
      'Horas de preparo no mês',
      'Só o tempo em que a pessoa está produzindo.',
    ),
  ],
  beleza_estetica: [
    { id: 'produto', etapa: 0, tipo: 'texto', rotulo: 'Nome do atendimento' },
    {
      id: 'minutos',
      etapa: 0,
      tipo: 'quantidade',
      unidade: 'min',
      rotulo: 'Tempo de cadeira',
      obrigatorio: true,
      positivo: true,
    },
    {
      id: 'minutos_pausa',
      etapa: 0,
      tipo: 'quantidade',
      unidade: 'min',
      rotulo: 'Pausa do profissional',
      ajuda: 'Tempo de ação do produto em que ele atende outra pessoa.',
    },
    ...maoDeObra(
      'Com encargos, férias e 13º. Em branco se só recebe comissão.',
      'Horas com cliente no mês',
      'De 176 horas pagas, só uma parte vira atendimento.',
    ),
  ],
  gestao_servicos: [
    { id: 'produto', etapa: 0, tipo: 'texto', rotulo: 'Nome do serviço' },
    {
      id: 'horas',
      etapa: 0,
      tipo: 'quantidade',
      unidade: 'horas',
      rotulo: 'Horas de trabalho',
      ajuda: 'Some o trajeto, as reuniões e o preparo.',
      obrigatorio: true,
      positivo: true,
    },
    ...maoDeObra(
      'Com encargos, férias e 13º. Se for você, quanto quer ganhar.',
      'Horas cobradas no mês',
      'De 176 horas pagas, só uma parte é cobrada de clientes.',
    ),
    { id: 'material', etapa: 0, tipo: 'reais', rotulo: 'Material usado' },
    { id: 'deslocamento', etapa: 0, tipo: 'reais', rotulo: 'Deslocamento' },
  ],
  turismo_eventos: [
    { id: 'produto', etapa: 0, tipo: 'texto', rotulo: 'Nome da diária ou do passeio' },
    {
      id: 'reserva',
      etapa: 0,
      tipo: 'escolha',
      rotulo: 'O que você vende?',
      opcoes: [
        { valor: 'diaria', rotulo: 'Diária', ajuda: 'Quarto de hotel, pousada ou chalé.' },
        { valor: 'vaga', rotulo: 'Vaga ou ingresso', ajuda: 'Lugar em passeio, festa ou show.' },
      ],
    },
    {
      id: 'hospedes',
      etapa: 0,
      tipo: 'quantidade',
      rotulo: 'Hóspedes no quarto',
      obrigatorio: true,
      positivo: true,
      visivel: ehDiaria,
    },
    {
      id: 'por_hospede',
      etapa: 0,
      tipo: 'reais',
      rotulo: 'Gasto com cada hóspede',
      ajuda: 'Por dia: café da manhã, sabonete, xampu.',
      obrigatorio: true,
      visivel: ehDiaria,
    },
    {
      id: 'do_quarto',
      etapa: 0,
      tipo: 'reais',
      rotulo: 'Limpeza e lavanderia',
      ajuda: 'Do quarto, por diária. Se é só na saída, divida pelas noites.',
      visivel: ehDiaria,
    },
    {
      id: 'participantes',
      etapa: 0,
      tipo: 'quantidade',
      unidade: 'pessoas',
      rotulo: 'Participantes pagantes',
      ajuda: 'Quantos você espera vender, e não quantos cabem. Convidado não conta.',
      obrigatorio: true,
      positivo: true,
      inteiro: true,
      visivel: ehVaga,
    },
    {
      id: 'por_pessoa',
      etapa: 0,
      tipo: 'reais',
      rotulo: 'Gasto com cada participante',
      ajuda: 'Lanche, entrada, seguro, brinde.',
      visivel: ehVaga,
    },
    {
      id: 'transporte',
      etapa: 0,
      tipo: 'reais',
      rotulo: 'Transporte do grupo',
      ajuda: 'Van, ônibus ou barco, ida e volta.',
      visivel: ehVaga,
    },
    {
      id: 'equipe',
      etapa: 0,
      tipo: 'reais',
      rotulo: 'Guia e equipe',
      ajuda: 'Quem trabalha naquele dia: guia, músicos, garçons.',
      visivel: ehVaga,
    },
    {
      id: 'espaco',
      etapa: 0,
      tipo: 'reais',
      rotulo: 'Espaço e estrutura',
      ajuda: 'Do dia inteiro: salão, som, palco, decoração.',
      visivel: ehVaga,
    },
  ],
}

const peloMesDoTurismo = (c: Campos) => c.metodo_fixo === 'capacidade'
/** Diária e vaga: o custo fixo do mês dividido pelo que se vende no mês. */
const custoFixoDoTurismo: DefCampo[] = [
  {
    id: 'metodo_fixo',
    etapa: 1,
    tipo: 'escolha',
    rotulo: 'Como informar o custo fixo?',
    opcoes: [
      {
        valor: 'capacidade',
        rotulo: 'Pelos gastos do mês',
        ajuda: 'O app divide pelo que você vende.',
      },
      { valor: 'valor', rotulo: 'Já sei o valor', ajuda: 'Dado pelo orientador.' },
      { valor: 'nenhum', rotulo: 'Sem custo fixo', ajuda: 'O lucro vai parecer maior.' },
    ],
  },
  {
    id: 'custos_fixos_mes',
    etapa: 1,
    tipo: 'reais',
    rotulo: 'Custos fixos do mês',
    ajuda:
      'Aluguel, energia, salários com encargos, manutenção, internet, DAS do MEI. Sem os gastos da etapa 1.',
    obrigatorio: true,
    visivel: peloMesDoTurismo,
  },
  {
    id: 'quartos',
    etapa: 1,
    tipo: 'quantidade',
    unidade: 'quartos',
    rotulo: 'Quartos para vender',
    obrigatorio: true,
    positivo: true,
    inteiro: true,
    visivel: (c) => peloMesDoTurismo(c) && ehDiaria(c),
  },
  {
    id: 'dias_abertos',
    etapa: 1,
    tipo: 'quantidade',
    unidade: 'dias',
    rotulo: 'Dias abertos no mês',
    obrigatorio: true,
    positivo: true,
    maximo: 31,
    visivel: (c) => peloMesDoTurismo(c) && ehDiaria(c),
  },
  {
    id: 'ocupacao',
    etapa: 1,
    tipo: 'percentual',
    rotulo: 'Ocupação',
    ajuda: 'De cada 100 diárias possíveis, quantas são vendidas. Use a média do ano.',
    obrigatorio: true,
    positivo: true,
    visivel: (c) => peloMesDoTurismo(c) && ehDiaria(c),
  },
  {
    id: 'saidas_mes',
    etapa: 1,
    tipo: 'quantidade',
    rotulo: 'Saídas ou eventos no mês',
    ajuda: 'Um a cada dois meses? Escreva 0,5.',
    obrigatorio: true,
    positivo: true,
    visivel: (c) => peloMesDoTurismo(c) && ehVaga(c),
  },
  {
    id: 'fixo_por_venda',
    etapa: 1,
    tipo: 'reais',
    rotulo: 'Custo fixo em cada venda',
    ajuda: 'Por diária ou por vaga.',
    obrigatorio: true,
    visivel: (c) => c.metodo_fixo === 'valor',
  },
]

const custoFixo = (n: Nicho): DefCampo[] => {
  if (n === 'turismo_eventos') return custoFixoDoTurismo
  const porHora = cobraPorHora(n)
  const peloMes: Opcao = porHora
    ? { valor: 'hora_mes', rotulo: 'Pelos gastos do mês', ajuda: 'O app calcula a hora.' }
    : { valor: 'mes', rotulo: 'Pelos gastos do mês', ajuda: 'O app calcula o percentual.' }
  return [
    {
      id: 'metodo_fixo',
      etapa: 1,
      tipo: 'escolha',
      rotulo: 'Como informar o custo fixo?',
      opcoes: [
        peloMes,
        porHora
          ? { valor: 'hora', rotulo: 'Já sei a hora', ajuda: 'Dada pelo orientador.' }
          : { valor: 'percentual', rotulo: 'Já sei o percentual', ajuda: 'Dado pelo orientador.' },
        { valor: 'nenhum', rotulo: 'Sem custo fixo', ajuda: 'O lucro vai parecer maior.' },
      ],
    },
    {
      id: 'custos_fixos_mes',
      etapa: 1,
      tipo: 'reais',
      rotulo: 'Custos fixos do mês',
      ajuda:
        n === 'comercio_varejo'
          ? 'Aluguel, energia, salários com encargos, pró-labore, troca de equipamentos, DAS do MEI.'
          : 'Aluguel, energia, pró-labore de quem não atende, troca de equipamentos, DAS do MEI. Sem a mão de obra da etapa 1.',
      obrigatorio: true,
      visivel: (c) => c.metodo_fixo === 'mes' || c.metodo_fixo === 'hora_mes',
    },
    {
      id: 'faturamento_mes',
      etapa: 1,
      tipo: 'reais',
      rotulo: 'Faturamento do mês',
      ajuda: 'Tudo o que o negócio vende em um mês.',
      obrigatorio: true,
      positivo: true,
      visivel: (c) => c.metodo_fixo === 'mes',
    },
    {
      id: 'custo_fixo',
      etapa: 1,
      tipo: 'percentual',
      rotulo: 'Custo fixo sobre o preço',
      obrigatorio: true,
      visivel: (c) => c.metodo_fixo === 'percentual',
    },
    {
      id: 'pessoas',
      etapa: 1,
      tipo: 'quantidade',
      rotulo: 'Pessoas que atendem',
      obrigatorio: true,
      positivo: true,
      visivel: (c) => c.metodo_fixo === 'hora_mes',
    },
    {
      id: 'horas_dia',
      etapa: 1,
      tipo: 'quantidade',
      unidade: 'horas',
      rotulo: 'Jornada por dia',
      obrigatorio: true,
      positivo: true,
      maximo: 24,
      visivel: (c) => c.metodo_fixo === 'hora_mes',
    },
    {
      id: 'dias_mes',
      etapa: 1,
      tipo: 'quantidade',
      unidade: 'dias',
      rotulo: 'Dias de trabalho no mês',
      obrigatorio: true,
      positivo: true,
      maximo: 31,
      visivel: (c) => c.metodo_fixo === 'hora_mes',
    },
    {
      id: 'aproveitamento',
      etapa: 1,
      tipo: 'percentual',
      rotulo: 'Aproveitamento da jornada',
      ajuda: 'Parte do tempo que vira atendimento pago.',
      obrigatorio: true,
      positivo: true,
      visivel: (c) => c.metodo_fixo === 'hora_mes',
    },
    {
      id: 'hora_estrutura',
      etapa: 1,
      tipo: 'reais',
      rotulo: 'Hora da estrutura',
      ajuda: 'Custos fixos do mês divididos pelas horas vendidas.',
      obrigatorio: true,
      visivel: (c) => c.metodo_fixo === 'hora',
    },
  ]
}

const ENTREGA: DefCampo = {
  id: 'frete_venda',
  etapa: 2,
  tipo: 'reais',
  rotulo: 'Entrega paga por você',
  ajuda: 'Quando o cliente recebe com frete grátis.',
}

const venda = (n: Nicho): DefCampo[] => {
  const turismo = n === 'turismo_eventos'
  const canal = turismo ? 'site' : n === 'comercio_varejo' ? 'marketplace' : 'aplicativo'
  const definicoes: DefCampo[] = [
    {
      id: 'regime',
      etapa: 2,
      tipo: 'escolha',
      rotulo: 'Qual é o imposto?',
      opcoes: [
        { valor: 'percentual', rotulo: 'Percentual pronto', ajuda: 'Dado pelo orientador.' },
        { valor: 'mei', rotulo: 'MEI', ajuda: 'Paga DAS fixo, já no custo do mês.' },
        { valor: 'simples', rotulo: 'Simples Nacional', ajuda: 'Calcula a alíquota efetiva.' },
      ],
    },
    {
      id: 'imposto',
      etapa: 2,
      tipo: 'percentual',
      rotulo: 'Imposto sobre a venda',
      obrigatorio: true,
      visivel: (c) => c.regime === 'percentual',
    },
    {
      id: 'imposto_por_fora',
      etapa: 2,
      tipo: 'percentual',
      rotulo: 'Imposto somado por fora',
      ajuda: 'Cobrado além do preço, como CBS e IBS fora do Simples.',
      visivel: (c) => c.regime === 'percentual',
    },
    {
      id: 'anexo',
      etapa: 2,
      tipo: 'escolha',
      rotulo: 'Que tipo de serviço é?',
      opcoes: [
        { valor: 'III', rotulo: 'Anexo III', ajuda: 'Manutenção, instalação, cursos.' },
        { valor: 'fator_r', rotulo: 'Fator R', ajuda: 'Consultoria, design, engenharia.' },
        { valor: 'IV', rotulo: 'Anexo IV', ajuda: 'Limpeza, vigilância, obras.' },
      ],
      visivel: (c) => c.regime === 'simples' && n === 'gestao_servicos',
    },
    {
      id: 'rbt12',
      etapa: 2,
      tipo: 'reais',
      rotulo: 'Receita dos últimos 12 meses',
      ajuda: 'Menos de um ano aberto? Média do mês vezes 12.',
      obrigatorio: true,
      positivo: true,
      visivel: (c) => c.regime === 'simples',
    },
    {
      id: 'folha12',
      etapa: 2,
      tipo: 'reais',
      rotulo: 'Folha dos últimos 12 meses',
      ajuda: 'Salários, pró-labore e encargos.',
      obrigatorio: true,
      visivel: (c) => c.regime === 'simples' && n === 'gestao_servicos' && c.anexo === 'fator_r',
    },
    { id: 'cartao', etapa: 2, tipo: 'percentual', rotulo: 'Taxa do cartão' },
    {
      id: 'comissao',
      etapa: 2,
      tipo: 'percentual',
      rotulo:
        n === 'beleza_estetica'
          ? 'Comissão do profissional'
          : turismo
            ? 'Comissão de quem indica'
            : 'Comissão do vendedor',
      ajuda:
        n === 'beleza_estetica'
          ? undefined
          : turismo
            ? 'Agência, guia ou vendedor que traz o cliente.'
            : 'Vendedor com carteira: some os encargos à comissão.',
    },
  ]
  if (n === 'beleza_estetica') {
    definicoes.push({
      id: 'comissao_tipo',
      etapa: 2,
      tipo: 'escolha',
      rotulo: 'Quem recebe a comissão?',
      visivel: preenchido('comissao'),
      opcoes: [
        { valor: 'empregado', rotulo: 'Funcionário', ajuda: 'Some os encargos à comissão.' },
        {
          valor: 'parceiro',
          rotulo: 'Profissional-parceiro',
          ajuda: 'Com contrato: o salão paga imposto só sobre a sua parte.',
        },
      ],
    })
  }
  // quem presta serviço raramente vende por site que cobra por pedido
  if (cobraPorHora(n)) return definicoes
  return [
    ...definicoes,
    {
      id: 'canal',
      etapa: 2,
      tipo: 'escolha',
      rotulo: 'Onde vende?',
      opcoes: [
        turismo
          ? { valor: 'proprio', rotulo: 'Direto com você', ajuda: 'Balcão, telefone, mensagem.' }
          : { valor: 'proprio', rotulo: 'Loja própria', ajuda: 'Sem comissão por pedido.' },
        {
          valor: 'marketplace',
          rotulo: turismo
            ? 'Site de reservas'
            : canal === 'marketplace'
              ? 'Marketplace'
              : 'Aplicativo de entrega',
          ajuda: turismo ? 'Ou de ingressos. Cobra por venda.' : 'Cobra por venda.',
        },
      ],
    },
    {
      id: 'marketplace',
      etapa: 2,
      tipo: 'percentual',
      rotulo: `Comissão do ${canal}`,
      // valores de dez/2026 em guias de parceiros; mudam por plano e por contrato
      ajuda:
        n === 'gastronomia_alimentacao'
          ? 'Some a taxa de pagamento pelo app. Em 2026, por exemplo, 12% com entrega própria ou 23% com o entregador do app, mais 3,2%.'
          : turismo
            ? 'Está no contrato com o site. Muda conforme o plano.'
            : undefined,
      obrigatorio: true,
      visivel: (c) => c.canal === 'marketplace',
    },
    {
      id: 'marketplace_fixa',
      etapa: 2,
      tipo: 'reais',
      rotulo: 'Taxa fixa por venda',
      ajuda:
        n === 'comercio_varejo'
          ? 'Muda com o preço e o peso: confira no site do canal.'
          : turismo
            ? 'Alguns cobram um valor por ingresso. Não tem? Escreva 0.'
            : 'Confira o seu plano no aplicativo.',
      obrigatorio: true,
      visivel: (c) => c.canal === 'marketplace',
    },
    ...(temEntrega(n) ? [ENTREGA] : []),
  ]
}

const LUCRO: DefCampo = {
  id: 'lucro',
  etapa: 3,
  tipo: 'percentual',
  rotulo: 'Lucro desejado sobre o preço',
  ajuda: 'De cada R$ 100 vendidos, quanto deve sobrar.',
  obrigatorio: true,
}

const montar = (n: Nicho) => [...PRIMEIRA_ETAPA[n], ...custoFixo(n), ...venda(n), LUCRO]
const CAMPOS: Record<Nicho, DefCampo[]> = {
  comercio_varejo: montar('comercio_varejo'),
  gastronomia_alimentacao: montar('gastronomia_alimentacao'),
  beleza_estetica: montar('beleza_estetica'),
  gestao_servicos: montar('gestao_servicos'),
  turismo_eventos: montar('turismo_eventos'),
}

/** Todos os campos da área, de todas as etapas. */
export const todosOsCampos = (n: Nicho) => CAMPOS[n]

export const camposDaEtapa = (n: Nicho, etapa: number, c: Campos) =>
  CAMPOS[n].filter((d) => d.etapa === etapa && (d.visivel?.(c) ?? true))

/** Chave = id do campo, ou `item1_preco` para as linhas da lista. */
export type Erros = Record<string, string | undefined>

/** Só chega aqui colado ou de um arquivo: teclando, a terceira casa não entra. */
export const CENTAVOS_DEMAIS = 'use no máximo dois algarismos depois da vírgula.'

/** Confere um campo sozinho. Opcional em branco está certo. */
function conferir(def: DefCampo, texto: string): string | null {
  if (def.tipo === 'texto' || def.tipo === 'escolha') return null
  if (texto.trim() === '' && !def.obrigatorio) return null
  const numero = lerBR(texto) ?? ''
  const leitor = new Leitor()
  const v = def.positivo
    ? leitor.positivo(numero, def.id, def.rotulo)
    : leitor.valor(numero, def.id, def.rotulo)
  // a tela fala em "6%", o motor em 0,06: o teste de faixa é feito aqui em %
  if (def.tipo === 'percentual' && v?.greaterThan(100)) {
    return `${def.rotulo}: o percentual precisa ficar entre 0% e 100%.`
  }
  if (def.maximo && v?.greaterThan(def.maximo)) {
    return `${def.rotulo}: o máximo é ${def.maximo}.`
  }
  if (def.tipo === 'quantidade' && def.inteiro && v && !v.isInteger()) {
    return `${def.rotulo}: use um número inteiro.`
  }
  if (leitor.erros[0]) return leitor.erros[0].mensagem
  return def.tipo === 'reais' && passaDosCentavos(texto)
    ? `${def.rotulo}: ${CENTAVOS_DEMAIS}`
    : null
}

export function errosDosCampos(n: Nicho, etapa: number, c: Campos): Erros {
  const erros: Erros = {}
  for (const def of camposDaEtapa(n, etapa, c)) {
    const erro = conferir(def, c[def.id])
    if (erro) erros[def.id] = erro
  }
  return erros
}
