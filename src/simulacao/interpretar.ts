// Liga o formulário ao motor. Nenhuma fórmula de preço mora aqui.
import {
  aliquotaEfetiva,
  type BasePreco,
  baseDoComercio,
  Decimal,
  type EntradaPreco,
  ler,
  percentualCustoFixo,
  type Problema,
  type Rateio,
  type Resultado,
  somar,
} from '../core'
import { lerBR } from '../lib/numeros'
import { type Campos, type Erros, errosDosCampos, ETAPAS, type IdCampo } from './campos'

const numero = (t: string) => lerBR(t) ?? ''
const fracao = (t: string) => {
  const n = lerBR(t)
  return n === null ? '' : new Decimal(n).dividedBy(100)
}
const opcional = <T>(t: string, f: (t: string) => T) => (t.trim() === '' ? undefined : f(t))

function rateioDe(c: Campos): Resultado<Rateio> {
  if (c.metodo_fixo === 'nenhum') return { ok: true, valor: { metodo: 'nenhum' } }
  if (c.metodo_fixo === 'percentual') {
    return { ok: true, valor: { metodo: 'faturamento', fracao: fracao(c.custo_fixo) } }
  }
  const r = percentualCustoFixo(numero(c.custos_fixos_mes), numero(c.faturamento_mes))
  return r.ok ? { ok: true, valor: { metodo: 'faturamento', fracao: r.valor } } : r
}

export function impostoDe(c: Campos): Resultado<Decimal | ''> {
  if (c.regime === 'mei') return { ok: true, valor: new Decimal(0) }
  if (c.regime === 'percentual') return { ok: true, valor: fracao(c.imposto) }
  return aliquotaEfetiva(numero(c.rbt12), {
    aliquotaNominal: fracao(c.aliquota_nominal),
    parcelaADeduzir: numero(c.parcela_a_deduzir),
  })
}

export function baseDosCampos(c: Campos): Resultado<BasePreco> {
  const rateio = rateioDe(c)
  const imposto = impostoDe(c)
  if (!rateio.ok) return rateio
  if (!imposto.ok) return imposto
  return baseDoComercio({
    quantidadeComprada: numero(c.quantidade_comprada),
    precoUnitario: numero(c.preco_unitario),
    fretePedido: opcional(c.frete_pedido, numero),
    perda: opcional(c.perda, fracao),
    embalagem: opcional(c.embalagem, numero),
    imposto: imposto.valor,
    taxaCartao: opcional(c.cartao, fracao),
    comissaoVendedor: opcional(c.comissao, fracao),
    marketplace:
      c.canal === 'marketplace'
        ? { comissao: fracao(c.marketplace), taxaFixa: numero(c.marketplace_fixa) }
        : undefined,
    rateio: rateio.valor,
  })
}

export function entradaDosCampos(c: Campos): Resultado<EntradaPreco> {
  const base = baseDosCampos(c)
  return base.ok ? { ok: true, valor: { ...base.valor, lucro: fracao(c.lucro) } } : base
}

/** Erros de uma etapa: campo a campo e, se tudo leu, os que dependem de mais de um. */
export function errosDaEtapa(etapa: number, c: Campos): Erros {
  const erros = errosDosCampos(etapa, c)
  if (Object.keys(erros).length > 0) return erros
  const juntar = (problemas: Problema[]) => {
    for (const p of problemas) if (p.campo) erros[p.campo as IdCampo] = p.mensagem
  }
  if (etapa === 0 && lerBR(c.perda) !== null && new Decimal(lerBR(c.perda)!).equals(100)) {
    erros.perda = 'Perdas: com 100% de perda não sobra nada para vender.'
  }
  if (etapa === 1) {
    const r = rateioDe(c)
    if (!r.ok) juntar(r.erros)
  }
  if (etapa === 2) {
    const r = impostoDe(c)
    if (!r.ok) juntar(r.erros)
  }
  return erros
}

/** Primeira etapa que ainda tem erro, ou -1 se está tudo preenchido. */
export const primeiraEtapaComErro = (c: Campos): number =>
  ETAPAS.findIndex((_, i) => Object.keys(errosDaEtapa(i, c)).length > 0)

export type Parcial = { custo: Decimal | null; percentuais: Decimal }

/** O que já dá para somar com o formulário pela metade. */
export function parcialDe(c: Campos): Parcial {
  const compra = baseDoComercio({
    quantidadeComprada: numero(c.quantidade_comprada),
    precoUnitario: numero(c.preco_unitario),
    fretePedido: opcional(c.frete_pedido, numero),
    perda: opcional(c.perda, fracao),
    embalagem: opcional(c.embalagem, numero),
    imposto: 0,
    rateio: { metodo: 'nenhum' },
  })
  const custos = compra.ok ? compra.valor.custos.map((x) => ler(x.valor)) : []
  const taxa = c.canal === 'marketplace' ? ler(numero(c.marketplace_fixa)) : null
  const validos = custos.filter((x) => x !== null)

  const rateio = rateioDe(c)
  const imposto = impostoDe(c)
  const percentuais = [
    rateio.ok && rateio.valor.metodo === 'faturamento' ? rateio.valor.fracao : 0,
    imposto.ok ? imposto.valor : 0,
    fracao(c.cartao),
    fracao(c.comissao),
    c.canal === 'marketplace' ? fracao(c.marketplace) : 0,
    fracao(c.lucro),
  ]
    .map((x) => ler(x))
    .filter((x) => x !== null && !x.isNegative())
  return {
    custo: validos.length > 0 ? somar(taxa ? [...validos, taxa] : validos) : null,
    percentuais: somar(percentuais as Decimal[]),
  }
}
