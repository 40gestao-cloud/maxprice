// Contratos do motor. Todo percentual é FRAÇÃO (0,15 = 15%).
import type { Decimal, Numero } from './decimal'

export type CodigoProblema =
  | 'valor_invalido'
  | 'valor_negativo'
  | 'percentual_invalido'
  | 'custo_zero'
  | 'preco_zero'
  | 'divisor_impossivel'
  | 'divisor_perigoso'
  | 'custo_fixo_ausente'
  | 'margem_contribuicao_insuficiente'

export type Problema = {
  codigo: CodigoProblema
  /** campo que precisa de correção, quando há um só */
  campo?: string
  /** texto pronto para o aluno */
  mensagem: string
}

/** O motor nunca lança erro por causa de dado digitado: devolve o que corrigir. */
export type Resultado<T> = { ok: true; valor: T } | { ok: false; erros: Problema[] }

export type ParcelaCusto = {
  id: string
  rotulo: string
  valor: Numero
  /** fixo = existe com ou sem venda (ex.: salário mensal rateado na unidade) */
  comportamento: 'variavel' | 'fixo'
}

export type TaxaFixa = { id: string; rotulo: string; valor: Numero }

export type DespesaVariavel = {
  id: string
  rotulo: string
  fracao: Numero
  /**
   * Base da cobrança. Só faz diferença com imposto por fora: a maquininha cobra
   * sobre o total pago pelo cliente ('total'), e não sobre o preço sem imposto.
   */
  base: 'preco' | 'total'
}

/** O custo fixo entra uma vez só, pelo método escolhido. */
export type Rateio =
  | { metodo: 'faturamento'; fracao: Numero }
  | { metodo: 'hora'; horas: Numero; custoHoraEstrutura: Numero }
  /** já em R$ por venda: não muda quando o preço muda */
  | { metodo: 'valor'; valor: Numero }
  | { metodo: 'nenhum' }

/** Tudo o que se sabe da venda antes de definir o preço ou o lucro. */
export type BasePreco = {
  custos: ParcelaCusto[]
  taxasFixas: TaxaFixa[]
  despesasVariaveis: DespesaVariavel[]
  rateio: Rateio
  /** imposto somado ao preço, fora dele */
  impostoPorFora?: Numero
}

export type EntradaPreco = BasePreco & { lucro: Numero }

export type GrupoMemoria = 'custo' | 'taxa_fixa' | 'despesa_variavel' | 'custo_fixo' | 'lucro'

export type LinhaMemoria = {
  grupo: GrupoMemoria
  id: string
  rotulo: string
  valor: Decimal
  /** parte do preço sem imposto por fora */
  fracaoDoPreco: Decimal
}

export type Situacao = 'lucro' | 'equilibrio' | 'prejuizo'

/** Para onde vai cada centavo do preço. As linhas sempre somam `preco`. */
export type Memoria = {
  /** preço sem o imposto por fora */
  preco: Decimal
  impostoPorFora: Decimal
  /** o que o cliente paga */
  precoAoCliente: Decimal
  linhas: LinhaMemoria[]
  custoDireto: Decimal
  lucro: Decimal
  margemLucro: Decimal
  margemContribuicao: Decimal
  margemContribuicaoFracao: Decimal
  situacao: Situacao
}

export type Analise = { memoria: Memoria; avisos: Problema[] }

export type PrecoFormado = Analise & {
  /** custo direto + taxas fixas, sem arredondar: é o que a fórmula divide */
  custoTotal: Decimal
  markupDivisor: Decimal
  markupMultiplicador: Decimal
}
