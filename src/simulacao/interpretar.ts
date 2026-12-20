// Liga o formulário ao motor. Nenhuma fórmula de preço mora aqui.
import {
  aliquotaEfetiva,
  baseDaBeleza,
  baseDaGastronomia,
  baseDoComercio,
  baseDoServico,
  type BasePreco,
  custoDoInsumo,
  custoHoraEstrutura,
  Decimal,
  type EntradaPreco,
  formarPreco,
  horasProdutivas,
  type Insumo,
  ler,
  type MaoDeObra,
  percentualCustoFixo,
  type PrecoFormado,
  type ProdutoUsado,
  type RateioServico,
  type Resultado,
  somar,
} from '../core'
import { lerBR } from '../lib/numeros'
import { type Campos, type Erros, errosDosCampos, type Item } from './campos'
import { cobraPorHora, type Nicho, NICHOS } from './nichos'

const numero = (t: string) => lerBR(t) ?? ''
const fracao = (t: string) => {
  const n = lerBR(t)
  return n === null ? '' : new Decimal(n).dividedBy(100)
}
const vazio = (t: string) => t.trim() === ''
const opcional = <T>(t: string, f: (t: string) => T) => (vazio(t) ? undefined : f(t))

// ---- itens da receita e do atendimento ----

/** kg e litro: o aluno digita em g e ml, o preço é por kg e litro. */
export const emGramas = (i: Item) => i.unidade !== 'un'
const naUnidadeDoPreco = (i: Item, t: string) => {
  const n = lerBR(t)
  if (n === null) return ''
  return emGramas(i) ? new Decimal(n).dividedBy(1000) : n
}
const emBranco = (i: Item) =>
  [i.nome, i.preco, i.bruto, i.liquido, i.embalagem, i.usada].every(vazio)
const nomeDoItem = (i: Item, indice: number) => i.nome.trim() || `Item ${indice + 1}`

export const insumoDe = (i: Item, indice: number): Insumo => ({
  id: `item${indice}`,
  nome: nomeDoItem(i, indice),
  precoUnitario: numero(i.preco),
  pesoBruto: naUnidadeDoPreco(i, i.bruto),
  pesoLiquido: opcional(i.liquido, (t) => naUnidadeDoPreco(i, t)),
})
const produtoDe = (i: Item, indice: number): ProdutoUsado => ({
  id: `item${indice}`,
  nome: nomeDoItem(i, indice),
  precoEmbalagem: numero(i.preco),
  quantidadeEmbalagem: numero(i.embalagem),
  quantidadeUsada: numero(i.usada),
})
/** Linha em branco é ignorada, mas o índice das outras não muda. */
const preenchidos = <T>(c: Campos, f: (i: Item, indice: number) => T): T[] =>
  c.itens.flatMap((i, indice) => (emBranco(i) ? [] : [f(i, indice)]))

/** Fator de correção da linha, para mostrar ao lado dela. */
export function correcaoDoItem(i: Item, indice: number) {
  const r = emBranco(i) ? null : custoDoInsumo(insumoDe(i, indice))
  return r?.ok ? r.valor : null
}

// ---- custo fixo, imposto e mão de obra ----

const jornadaDe = (c: Campos) => ({
  pessoas: numero(c.pessoas),
  horasDia: numero(c.horas_dia),
  diasMes: numero(c.dias_mes),
  aproveitamento: fracao(c.aproveitamento),
})

export function rateioDe(c: Campos): Resultado<RateioServico> {
  switch (c.metodo_fixo) {
    case 'nenhum':
      return { ok: true, valor: { metodo: 'nenhum' } }
    case 'percentual':
      return { ok: true, valor: { metodo: 'faturamento', fracao: fracao(c.custo_fixo) } }
    case 'hora':
      return { ok: true, valor: { metodo: 'hora', custoHoraEstrutura: numero(c.hora_estrutura) } }
    case 'hora_mes': {
      const r = custoHoraEstrutura(numero(c.custos_fixos_mes), jornadaDe(c))
      return r.ok ? { ok: true, valor: { metodo: 'hora', custoHoraEstrutura: r.valor } } : r
    }
    default: {
      const r = percentualCustoFixo(numero(c.custos_fixos_mes), numero(c.faturamento_mes))
      return r.ok ? { ok: true, valor: { metodo: 'faturamento', fracao: r.valor } } : r
    }
  }
}

export function impostoDe(c: Campos): Resultado<Decimal | ''> {
  if (c.regime === 'mei') return { ok: true, valor: new Decimal(0) }
  if (c.regime === 'percentual') return { ok: true, valor: fracao(c.imposto) }
  return aliquotaEfetiva(numero(c.rbt12), {
    aliquotaNominal: fracao(c.aliquota_nominal),
    parcelaADeduzir: numero(c.parcela_a_deduzir),
  })
}

const maoDeObraDe = (c: Campos): MaoDeObra | undefined =>
  opcional(c.valor_hora, (t) => ({
    custoHora: numero(t),
    comportamento: c.mao_tipo === 'variavel' ? 'variavel' : 'fixo',
  }))

// ---- do formulário ao motor ----

type Pronto = { rateio: RateioServico; imposto: Decimal | '' }

function montarBase(n: Nicho, c: Campos, { rateio, imposto }: Pronto): Resultado<BasePreco> {
  const venda = {
    imposto,
    taxaCartao: opcional(c.cartao, fracao),
    comissao: opcional(c.comissao, fracao),
    canal:
      c.canal === 'marketplace'
        ? { comissao: fracao(c.marketplace), taxaFixa: numero(c.marketplace_fixa) }
        : undefined,
  }
  const maoDeObra = maoDeObraDe(c)
  if (n === 'beleza_estetica') {
    return baseDaBeleza({
      ...venda,
      rateio,
      maoDeObra,
      produtos: preenchidos(c, produtoDe),
      minutos: numero(c.minutos),
    })
  }
  if (n === 'gestao_servicos') {
    return baseDoServico({
      ...venda,
      rateio,
      maoDeObra,
      horas: numero(c.horas),
      material: opcional(c.material, numero),
      deslocamento: opcional(c.deslocamento, numero),
    })
  }
  // estes dois não têm hora da estrutura na tela
  const doMes = rateio.metodo === 'hora' ? { metodo: 'nenhum' as const } : rateio
  if (n === 'gastronomia_alimentacao') {
    return baseDaGastronomia({
      ...venda,
      rateio: doMes,
      maoDeObra,
      insumos: preenchidos(c, insumoDe),
      rendimento: numero(c.rendimento),
      minutos: numero(c.minutos),
      embalagem: opcional(c.embalagem, numero),
    })
  }
  return baseDoComercio({
    ...venda,
    comissaoVendedor: venda.comissao,
    marketplace: venda.canal,
    rateio: doMes,
    quantidadeComprada: numero(c.quantidade_comprada),
    precoUnitario: numero(c.preco_unitario),
    fretePedido: opcional(c.frete_pedido, numero),
    perda: opcional(c.perda, fracao),
    embalagem: opcional(c.embalagem, numero),
  })
}

export function entradaDosCampos(n: Nicho, c: Campos): Resultado<EntradaPreco> {
  const rateio = rateioDe(c)
  if (!rateio.ok) return rateio
  const imposto = impostoDe(c)
  if (!imposto.ok) return imposto
  const base = montarBase(n, c, { rateio: rateio.valor, imposto: imposto.valor })
  return base.ok ? { ok: true, valor: { ...base.valor, lucro: fracao(c.lucro) } } : base
}

export function precoDosCampos(n: Nicho, c: Campos): Resultado<PrecoFormado> {
  const entrada = entradaDosCampos(n, c)
  return entrada.ok ? formarPreco(entrada.valor) : entrada
}

const SEM_VENDA: Pronto = { rateio: { metodo: 'nenhum' }, imposto: new Decimal(0) }
/** Só a etapa 1 pesa: o resto do formulário pode estar pela metade. */
const soOCusto = (c: Campos): Campos => ({ ...c, cartao: '', comissao: '', canal: 'proprio' })

/** Erros de uma etapa: campo a campo e, se tudo leu, os que dependem de mais de um. */
export function errosDaEtapa(n: Nicho, etapa: number, c: Campos): Erros {
  const erros = errosDosCampos(n, etapa, c)
  const r = [() => montarBase(n, soOCusto(c), SEM_VENDA), () => rateioDe(c), () => impostoDe(c)][
    etapa
  ]?.()
  if (r && !r.ok) for (const p of r.erros) if (p.campo) erros[p.campo] ??= p.mensagem
  if (etapa === 0 && n === 'gastronomia_alimentacao' && c.itens.every(emBranco)) {
    erros.itens = 'Coloque pelo menos um ingrediente.'
  }
  if (etapa === 0 && n === 'gastronomia_alimentacao' && !vazio(c.minutos) && vazio(c.valor_hora)) {
    erros.valor_hora = 'Hora de quem faz: preencha, ou apague o tempo de preparo.'
  }
  return erros
}

/** Primeira etapa que ainda tem erro, ou -1 se está tudo preenchido. */
export const primeiraEtapaComErro = (n: Nicho, c: Campos): number =>
  NICHOS[n].etapas.findIndex((_, i) => Object.keys(errosDaEtapa(n, i, c)).length > 0)

export type Parcial = { custo: Decimal | null; percentuais: Decimal }

/** O que já dá para somar com o formulário pela metade. */
export function parcialDe(n: Nicho, c: Campos): Parcial {
  const rateio = rateioDe(c)
  const validos = (valores: unknown[]) =>
    valores.map(ler).filter((v): v is Decimal => v !== null && !v.isNegative())

  const base = montarBase(n, soOCusto(c), {
    ...SEM_VENDA,
    rateio: rateio.ok ? rateio.valor : SEM_VENDA.rateio,
  })
  let custos: Decimal[] = []
  if (base.ok) {
    custos = validos(base.valor.custos.map((x) => x.valor))
    const r = base.valor.rateio
    const estrutura = r.metodo === 'hora' ? ler(r.custoHoraEstrutura) : null
    if (r.metodo === 'hora' && estrutura) custos.push(estrutura.times(r.horas))
    if (c.canal === 'marketplace') custos.push(...validos([numero(c.marketplace_fixa)]))
  }

  const imposto = impostoDe(c)
  const percentuais = validos([
    rateio.ok && rateio.valor.metodo === 'faturamento' ? rateio.valor.fracao : 0,
    imposto.ok ? imposto.valor : 0,
    fracao(c.cartao),
    fracao(c.comissao),
    c.canal === 'marketplace' ? fracao(c.marketplace) : 0,
    fracao(c.lucro),
  ])
  return { custo: custos.length > 0 ? somar(custos) : null, percentuais: somar(percentuais) }
}

/**
 * Custos fixos do mês para o ponto de equilíbrio, ou null quando não dá para saber.
 * Salário é custo fixo: se a mão de obra é mensal, a folha entra junto. Sem isso o
 * ponto de equilíbrio sairia baixo demais.
 */
export function custosFixosDoMes(n: Nicho, c: Campos): Decimal | null {
  const custos = ler(numero(c.custos_fixos_mes))
  if (!custos || (c.metodo_fixo !== 'mes' && c.metodo_fixo !== 'hora_mes')) return null
  const hora = n === 'comercio_varejo' ? null : ler(numero(c.valor_hora))
  if (!hora || hora.isZero() || c.mao_tipo === 'variavel') return custos
  if (!cobraPorHora(n)) return null // na cozinha a folha do mês não foi informada
  const horas = horasProdutivas(jornadaDe(c))
  return horas.ok ? custos.plus(hora.times(horas.valor)) : null
}
