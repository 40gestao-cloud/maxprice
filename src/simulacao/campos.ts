// Os campos de cada nicho: rótulos, ajuda, regras e em que etapa ficam.
// O formulário desenha a partir daqui e a validação também, para nunca divergirem.
import { Leitor } from '../core'
import { lerBR } from '../lib/numeros'
import { cobraPorHora, type Nicho } from './nichos'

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
  perda: '',
  embalagem: '',
  rendimento: '',
  minutos: '',
  horas: '',
  valor_hora: '',
  mao_tipo: 'fixo',
  material: '',
  deslocamento: '',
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
  rbt12: '',
  aliquota_nominal: '',
  parcela_a_deduzir: '',
  cartao: '',
  comissao: '',
  canal: 'proprio',
  marketplace: '',
  marketplace_fixa: '',
  lucro: '',
}
export type IdCampo = keyof typeof VALORES
export type Campos = Record<IdCampo, string> & { itens: Item[] }

export const CAMPOS_INICIAIS: Campos = { ...VALORES, itens: [] }

export const camposIniciais = (n: Nicho): Campos => ({
  ...VALORES,
  metodo_fixo: cobraPorHora(n) ? 'hora_mes' : 'mes',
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
    }
)

const temMaoDeObra = (c: Campos) => c.valor_hora.trim() !== ''

const maoDeObra = (ajuda: string): DefCampo[] => [
  { id: 'valor_hora', etapa: 0, tipo: 'reais', rotulo: 'Hora de quem faz', ajuda },
  {
    id: 'mao_tipo',
    etapa: 0,
    tipo: 'escolha',
    rotulo: 'Como essa pessoa recebe?',
    visivel: temMaoDeObra,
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
    ...maoDeObra('Salário com encargos dividido pelas horas.'),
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
    ...maoDeObra('Deixe em branco se só recebe comissão.'),
  ],
  gestao_servicos: [
    { id: 'produto', etapa: 0, tipo: 'texto', rotulo: 'Nome do serviço' },
    {
      id: 'horas',
      etapa: 0,
      tipo: 'quantidade',
      unidade: 'horas',
      rotulo: 'Horas de trabalho',
      obrigatorio: true,
      positivo: true,
    },
    ...maoDeObra('Salário com encargos dividido pelas horas.'),
    { id: 'material', etapa: 0, tipo: 'reais', rotulo: 'Material usado' },
    { id: 'deslocamento', etapa: 0, tipo: 'reais', rotulo: 'Deslocamento' },
  ],
}

const custoFixo = (n: Nicho): DefCampo[] => {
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
          ? { valor: 'hora', rotulo: 'Já sei a hora', ajuda: 'Dada pelo professor.' }
          : { valor: 'percentual', rotulo: 'Já sei o percentual', ajuda: 'Dado pelo professor.' },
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
          ? 'Aluguel, energia, salários, DAS do MEI.'
          : 'Aluguel, energia, DAS do MEI. Sem a mão de obra da etapa 1.',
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

const venda = (n: Nicho): DefCampo[] => {
  const canal = n === 'comercio_varejo' ? 'marketplace' : 'aplicativo'
  const definicoes: DefCampo[] = [
    {
      id: 'regime',
      etapa: 2,
      tipo: 'escolha',
      rotulo: 'Qual é o imposto?',
      opcoes: [
        { valor: 'percentual', rotulo: 'Percentual pronto', ajuda: 'Dado pelo professor.' },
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
      id: 'rbt12',
      etapa: 2,
      tipo: 'reais',
      rotulo: 'Receita dos últimos 12 meses',
      obrigatorio: true,
      positivo: true,
      visivel: (c) => c.regime === 'simples',
    },
    {
      id: 'aliquota_nominal',
      etapa: 2,
      tipo: 'percentual',
      rotulo: 'Alíquota nominal da faixa',
      obrigatorio: true,
      visivel: (c) => c.regime === 'simples',
    },
    {
      id: 'parcela_a_deduzir',
      etapa: 2,
      tipo: 'reais',
      rotulo: 'Parcela a deduzir da faixa',
      obrigatorio: true,
      visivel: (c) => c.regime === 'simples',
    },
    { id: 'cartao', etapa: 2, tipo: 'percentual', rotulo: 'Taxa do cartão' },
    {
      id: 'comissao',
      etapa: 2,
      tipo: 'percentual',
      rotulo: n === 'beleza_estetica' ? 'Comissão do profissional' : 'Comissão do vendedor',
    },
  ]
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
        { valor: 'proprio', rotulo: 'Loja própria', ajuda: 'Sem comissão por pedido.' },
        {
          valor: 'marketplace',
          rotulo: canal === 'marketplace' ? 'Marketplace' : 'Aplicativo de entrega',
          ajuda: 'Cobra por venda.',
        },
      ],
    },
    {
      id: 'marketplace',
      etapa: 2,
      tipo: 'percentual',
      rotulo: `Comissão do ${canal}`,
      obrigatorio: true,
      visivel: (c) => c.canal === 'marketplace',
    },
    {
      id: 'marketplace_fixa',
      etapa: 2,
      tipo: 'reais',
      rotulo: 'Taxa fixa por venda',
      obrigatorio: true,
      visivel: (c) => c.canal === 'marketplace',
    },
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
}

export const camposDaEtapa = (n: Nicho, etapa: number, c: Campos) =>
  CAMPOS[n].filter((d) => d.etapa === etapa && (d.visivel?.(c) ?? true))

/** Chave = id do campo, ou `item1_preco` para as linhas da lista. */
export type Erros = Record<string, string | undefined>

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
  return leitor.erros[0]?.mensagem ?? null
}

export function errosDosCampos(n: Nicho, etapa: number, c: Campos): Erros {
  const erros: Erros = {}
  for (const def of camposDaEtapa(n, etapa, c)) {
    const erro = conferir(def, c[def.id])
    if (erro) erros[def.id] = erro
  }
  return erros
}
