// Os campos do simulador de comércio: rótulos, ajuda, regras e em que etapa ficam.
// O formulário desenha a partir daqui e a validação também, para nunca divergirem.
import { Leitor } from '../core'
import { lerBR } from '../lib/numeros'

export const CAMPOS_INICIAIS = {
  produto: '',
  quantidade_comprada: '1',
  preco_unitario: '',
  frete_pedido: '',
  perda: '',
  embalagem: '',
  metodo_fixo: 'mes',
  custos_fixos_mes: '',
  faturamento_mes: '',
  custo_fixo: '',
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
export type Campos = typeof CAMPOS_INICIAIS
export type IdCampo = keyof Campos

export const ETAPAS = ['Compra', 'Custo fixo', 'Venda', 'Lucro'] as const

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
  | { tipo: 'reais' | 'percentual' | 'quantidade'; obrigatorio?: boolean; positivo?: boolean }
)

export const CAMPOS: DefCampo[] = [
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
    id: 'embalagem',
    etapa: 0,
    tipo: 'reais',
    rotulo: 'Embalagem de cada venda',
  },
  {
    id: 'perda',
    etapa: 0,
    tipo: 'percentual',
    rotulo: 'Perdas',
    ajuda: 'Parte da compra que quebra, vence ou some.',
  },
  {
    id: 'metodo_fixo',
    etapa: 1,
    tipo: 'escolha',
    rotulo: 'Como informar o custo fixo?',
    opcoes: [
      { valor: 'mes', rotulo: 'Pelos gastos do mês', ajuda: 'O app calcula o percentual.' },
      { valor: 'percentual', rotulo: 'Já sei o percentual', ajuda: 'Dado pelo professor.' },
      { valor: 'nenhum', rotulo: 'Sem custo fixo', ajuda: 'O lucro vai parecer maior.' },
    ],
  },
  {
    id: 'custos_fixos_mes',
    etapa: 1,
    tipo: 'reais',
    rotulo: 'Custos fixos do mês',
    ajuda: 'Aluguel, energia, salários, DAS do MEI.',
    obrigatorio: true,
    visivel: (c) => c.metodo_fixo === 'mes',
  },
  {
    id: 'faturamento_mes',
    etapa: 1,
    tipo: 'reais',
    rotulo: 'Faturamento do mês',
    ajuda: 'Tudo o que a loja vende em um mês.',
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
  { id: 'comissao', etapa: 2, tipo: 'percentual', rotulo: 'Comissão do vendedor' },
  {
    id: 'canal',
    etapa: 2,
    tipo: 'escolha',
    rotulo: 'Onde vende?',
    opcoes: [
      { valor: 'proprio', rotulo: 'Loja própria', ajuda: 'Sem comissão de site.' },
      { valor: 'marketplace', rotulo: 'Marketplace', ajuda: 'Site que cobra por venda.' },
    ],
  },
  {
    id: 'marketplace',
    etapa: 2,
    tipo: 'percentual',
    rotulo: 'Comissão do marketplace',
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
  {
    id: 'lucro',
    etapa: 3,
    tipo: 'percentual',
    rotulo: 'Lucro desejado sobre o preço',
    ajuda: 'De cada R$ 100 vendidos, quanto deve sobrar.',
    obrigatorio: true,
  },
]

export const camposDaEtapa = (etapa: number, c: Campos) =>
  CAMPOS.filter((d) => d.etapa === etapa && (d.visivel?.(c) ?? true))

export type Erros = Partial<Record<IdCampo, string>>

/** Confere um campo sozinho. Opcional em branco está certo. */
function conferir(def: DefCampo, texto: string): string | null {
  if (def.tipo === 'texto' || def.tipo === 'escolha') return null
  if (texto.trim() === '' && !def.obrigatorio) return null
  const numero = lerBR(texto) ?? ''
  const leitor = new Leitor()
  if (def.tipo === 'percentual') {
    // a tela fala em "6%", o motor em 0,06: o teste de faixa é feito aqui em %
    const v = leitor.valor(numero, def.id, def.rotulo)
    if (v?.greaterThan(100)) return `${def.rotulo}: o percentual precisa ficar entre 0% e 100%.`
  } else if (def.positivo) {
    leitor.positivo(numero, def.id, def.rotulo)
  } else {
    leitor.valor(numero, def.id, def.rotulo)
  }
  return leitor.erros[0]?.mensagem ?? null
}

export function errosDosCampos(etapa: number, c: Campos): Erros {
  const erros: Erros = {}
  for (const def of camposDaEtapa(etapa, c)) {
    const erro = conferir(def, c[def.id])
    if (erro) erros[def.id] = erro
  }
  return erros
}
