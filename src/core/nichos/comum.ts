// O que todo nicho tem em comum na hora da venda e no tempo de trabalho.
import { type Decimal, type Numero, ZERO } from '../decimal'
import type { BasePreco, DespesaVariavel, ParcelaCusto, Rateio, TaxaFixa } from '../tipos'
import type { Leitor } from '../validacao'

/** Campo opcional ausente = não se aplica. Campo vazio ('') é erro, não zero. */
export type Venda<R = Rateio> = {
  imposto: Numero
  impostoPorFora?: Numero
  taxaCartao?: Numero
  comissao?: Numero
  /** marketplace ou aplicativo de entrega */
  canal?: { comissao: Numero; taxaFixa: Numero }
  /** entrega paga por quem vende ("frete grátis") */
  freteVenda?: Numero
  rateio: R
}

/** Nos nichos de serviço as horas vêm do atendimento, não do rateio. */
export type RateioServico =
  Exclude<Rateio, { metodo: 'hora' }> | { metodo: 'hora'; custoHoraEstrutura: Numero }

export type MaoDeObra = {
  custoHora: Numero
  /** salário mensal é fixo; pagamento por serviço feito é variável */
  comportamento: ParcelaCusto['comportamento']
}

export function vendaParaBase(
  v: Venda,
  rotulos: { comissao: string; canal: string },
): Omit<BasePreco, 'custos'> {
  const despesasVariaveis: DespesaVariavel[] = [
    { id: 'imposto', rotulo: 'Imposto sobre a venda', fracao: v.imposto, base: 'preco' },
  ]
  if (v.taxaCartao !== undefined) {
    despesasVariaveis.push({
      id: 'cartao',
      rotulo: 'Taxa do cartão',
      fracao: v.taxaCartao,
      base: 'total',
    })
  }
  if (v.comissao !== undefined) {
    despesasVariaveis.push({
      id: 'comissao',
      rotulo: rotulos.comissao,
      fracao: v.comissao,
      base: 'preco',
    })
  }
  if (v.canal) {
    despesasVariaveis.push({
      id: 'marketplace',
      rotulo: `Comissão do ${rotulos.canal}`,
      fracao: v.canal.comissao,
      base: 'total',
    })
  }
  const taxasFixas: TaxaFixa[] = []
  if (v.canal) {
    taxasFixas.push({
      id: 'marketplace_fixa',
      rotulo: `Taxa fixa do ${rotulos.canal}`,
      valor: v.canal.taxaFixa,
    })
  }
  if (v.freteVenda !== undefined) {
    taxasFixas.push({ id: 'frete_venda', rotulo: 'Frete da entrega', valor: v.freteVenda })
  }
  return {
    despesasVariaveis,
    taxasFixas,
    rateio: v.rateio,
    impostoPorFora: v.impostoPorFora,
  }
}

export const rateioComHoras = (rateio: RateioServico, horas: Decimal): Rateio =>
  rateio.metodo === 'hora' ? { ...rateio, horas } : rateio

/** Parcela de mão de obra, ou nada quando não foi informada. */
export function parcelaMaoDeObra(
  leitor: Leitor,
  mao: MaoDeObra | undefined,
  horas: Decimal | null,
): ParcelaCusto[] {
  if (!mao) return []
  const custoHora = leitor.valor(mao.custoHora, 'valor_hora', 'Hora de trabalho') ?? ZERO
  return [
    {
      id: 'mao_de_obra',
      rotulo: 'Mão de obra',
      valor: custoHora.times(horas ?? ZERO),
      comportamento: mao.comportamento,
    },
  ]
}

/** Parcela simples em R$, só quando informada. */
export const parcelaOpcional = (
  id: string,
  rotulo: string,
  valor: Numero | undefined,
): ParcelaCusto[] => (valor === undefined ? [] : [{ id, rotulo, valor, comportamento: 'variavel' }])
