// Liga o formulário ao motor. Nenhuma fórmula de preço mora aqui.
import {
  type Anexo,
  anexoPeloFatorR,
  baseDaBeleza,
  baseDaGastronomia,
  baseDoComercio,
  baseDoServico,
  baseDaDiaria,
  baseDaVaga,
  type BasePreco,
  custoDoInsumo,
  custoDoProduto,
  custoFixoPorDiaria,
  custoFixoPorVaga,
  custoHoraEstrutura,
  custoHoraTrabalho,
  Decimal,
  diariasVendidas,
  type EntradaPreco,
  formarPreco,
  horasProdutivas,
  type Insumo,
  ler,
  type MaoDeObra,
  type Memoria,
  percentualCustoFixo,
  type PrecoFormado,
  type ProdutoUsado,
  type RateioServico,
  type RateioTurismo,
  type Resultado,
  type SimplesCalculado,
  simplesNacional,
  somar,
  UM,
  vagasParaEmpatar,
  ZERO,
} from '../core'
import { lerBR, passaDosCentavos } from '../lib/numeros'
import {
  type Campos,
  CENTAVOS_DEMAIS,
  ehDiaria,
  type Erros,
  errosDosCampos,
  type Item,
  todosOsCampos,
} from './campos'
import { cobraPorHora, type Nicho, NICHOS, temEntrega, temItens } from './nichos'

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

/** Quanto a linha custa, para mostrar ao lado dela. O fator só existe na receita. */
export function custoDoItem(n: Nicho, i: Item, indice: number) {
  if (emBranco(i)) return null
  if (n === 'gastronomia_alimentacao') {
    const r = custoDoInsumo(insumoDe(i, indice))
    return r.ok ? { custo: r.valor.custo, fator: r.valor.fatorCorrecao } : null
  }
  const r = custoDoProduto(produtoDe(i, indice))
  return r.ok ? { custo: r.valor, fator: null } : null
}

// ---- custo fixo, imposto e mão de obra ----

export const jornadaDe = (c: Campos) => ({
  pessoas: numero(c.pessoas),
  horasDia: numero(c.horas_dia),
  diasMes: numero(c.dias_mes),
  aproveitamento: fracao(c.aproveitamento),
})

export const hospedagemDe = (c: Campos) => ({
  quartos: numero(c.quartos),
  diasMes: numero(c.dias_abertos),
  ocupacao: fracao(c.ocupacao),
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
    case 'valor':
      return { ok: true, valor: { metodo: 'valor', valor: numero(c.fixo_por_venda) } }
    case 'capacidade': {
      const mes = numero(c.custos_fixos_mes)
      const r = ehDiaria(c)
        ? custoFixoPorDiaria(mes, hospedagemDe(c))
        : custoFixoPorVaga(mes, numero(c.saidas_mes), numero(c.participantes))
      return r.ok ? { ok: true, valor: { metodo: 'valor', valor: r.valor } } : r
    }
    default: {
      const r = percentualCustoFixo(numero(c.custos_fixos_mes), numero(c.faturamento_mes))
      return r.ok ? { ok: true, valor: { metodo: 'faturamento', fracao: r.valor } } : r
    }
  }
}

const ANEXO: Record<Nicho, Anexo> = {
  comercio_varejo: 'I',
  gastronomia_alimentacao: 'I',
  beleza_estetica: 'III',
  gestao_servicos: 'III',
  turismo_eventos: 'III',
}

/** Anexo, faixa e alíquota do Simples, achados pela receita, com a tabela deste ano. */
export function simplesDe(
  n: Nicho,
  c: Campos,
  ano = new Date().getFullYear(),
): Resultado<SimplesCalculado> {
  const rbt12 = numero(c.rbt12)
  let anexo = ANEXO[n]
  if (n === 'gestao_servicos' && c.anexo === 'IV') anexo = 'IV'
  if (n === 'gestao_servicos' && c.anexo === 'fator_r') {
    const r = anexoPeloFatorR(numero(c.folha12), rbt12)
    if (!r.ok) return r
    anexo = r.valor
  }
  return simplesNacional(rbt12, anexo, ano)
}

export function impostoDe(n: Nicho, c: Campos): Resultado<Decimal | ''> {
  if (c.regime === 'mei') return { ok: true, valor: new Decimal(0) }
  if (c.regime === 'percentual') return { ok: true, valor: fracao(c.imposto) }
  const r = simplesDe(n, c)
  return r.ok ? { ok: true, valor: r.valor.efetiva } : r
}
const porForaDe = (c: Campos) =>
  c.regime === 'percentual' ? opcional(c.imposto_por_fora, fracao) : undefined
const ehParceiro = (n: Nicho, c: Campos) =>
  n === 'beleza_estetica' && c.comissao_tipo === 'parceiro'

const peloSalario = (c: Campos) => c.mao_metodo === 'salario'
const semMaoDeObra = (c: Campos) => vazio(peloSalario(c) ? c.salario_mes : c.valor_hora)

function maoDeObraDe(c: Campos): Resultado<MaoDeObra | undefined> {
  if (semMaoDeObra(c)) return { ok: true, valor: undefined }
  if (!peloSalario(c)) {
    const comportamento = c.mao_tipo === 'variavel' ? 'variavel' : 'fixo'
    return { ok: true, valor: { custoHora: numero(c.valor_hora), comportamento } }
  }
  const r = custoHoraTrabalho(numero(c.salario_mes), numero(c.horas_vendidas))
  return r.ok ? { ok: true, valor: { custoHora: r.valor, comportamento: 'fixo' } } : r
}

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
    impostoPorFora: porForaDe(c),
  }
  const mao = maoDeObraDe(c)
  if (!mao.ok) return mao
  const maoDeObra = mao.valor
  if (n === 'beleza_estetica') {
    return baseDaBeleza({
      ...venda,
      rateio,
      maoDeObra,
      produtos: preenchidos(c, produtoDe),
      minutos: numero(c.minutos),
      minutosDePausa: opcional(c.minutos_pausa, numero),
      parceiro: ehParceiro(n, c),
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
  if (n === 'turismo_eventos') {
    // só estes dois jeitos existem na tela da área
    const porVenda: RateioTurismo = rateio.metodo === 'valor' ? rateio : { metodo: 'nenhum' }
    return ehDiaria(c)
      ? baseDaDiaria({
          ...venda,
          rateio: porVenda,
          hospedes: numero(c.hospedes),
          porHospede: numero(c.por_hospede),
          doQuarto: opcional(c.do_quarto, numero),
        })
      : baseDaVaga({
          ...venda,
          rateio: porVenda,
          participantes: numero(c.participantes),
          transporte: opcional(c.transporte, numero),
          equipe: opcional(c.equipe, numero),
          espaco: opcional(c.espaco, numero),
          porPessoa: opcional(c.por_pessoa, numero),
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
      perda: opcional(c.perda, fracao),
      embalagem: opcional(c.embalagem, numero),
      freteVenda: opcional(c.frete_venda, numero),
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
    impostosCompra: opcional(c.impostos_compra, numero),
    freteVenda: opcional(c.frete_venda, numero),
    perda: opcional(c.perda, fracao),
    embalagem: opcional(c.embalagem, numero),
  })
}

export function entradaDosCampos(n: Nicho, c: Campos): Resultado<EntradaPreco> {
  const rateio = rateioDe(c)
  if (!rateio.ok) return rateio
  const imposto = impostoDe(n, c)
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
const soOCusto = (c: Campos): Campos => ({
  ...c,
  cartao: '',
  comissao: '',
  canal: 'proprio',
  frete_venda: '',
  imposto_por_fora: '',
})

const gastosDoGrupo = (c: Campos) => [c.transporte, c.equipe, c.espaco]

/** Erros de uma etapa: campo a campo e, se tudo leu, os que dependem de mais de um. */
export function errosDaEtapa(n: Nicho, etapa: number, c: Campos): Erros {
  const erros = errosDosCampos(n, etapa, c)
  const r = [() => montarBase(n, soOCusto(c), SEM_VENDA), () => rateioDe(c), () => impostoDe(n, c)][
    etapa
  ]?.()
  // erro de campo de outra etapa aparece lá: aqui a pessoa não teria onde corrigir
  const deOutra = (id: string) => todosOsCampos(n).some((d) => d.id === id && d.etapa !== etapa)
  if (r && !r.ok) {
    for (const p of r.erros) if (p.campo && !deOutra(p.campo)) erros[p.campo] ??= p.mensagem
  }
  if (etapa === 0 && temItens(n)) {
    c.itens.forEach((i, k) => {
      if (passaDosCentavos(i.preco)) {
        erros[`item${k}_preco`] ??= `${nomeDoItem(i, k)}, preço: ${CENTAVOS_DEMAIS}`
      }
    })
  }
  if (etapa === 0 && n === 'gastronomia_alimentacao' && c.itens.every(emBranco)) {
    erros.itens = 'Coloque pelo menos um ingrediente.'
  }
  if (
    etapa === 0 &&
    n === 'turismo_eventos' &&
    !ehDiaria(c) &&
    [c.por_pessoa, ...gastosDoGrupo(c)].every(vazio)
  ) {
    erros.por_pessoa = 'Coloque pelo menos um gasto, do grupo ou de cada participante.'
  }
  if (etapa === 0 && n === 'gastronomia_alimentacao' && !vazio(c.minutos) && semMaoDeObra(c)) {
    const [campo, rotulo] = peloSalario(c)
      ? ['salario_mes', 'Salário de quem faz']
      : ['valor_hora', 'Hora de quem faz']
    erros[campo] = `${rotulo}: preencha, ou apague o tempo de preparo.`
  }
  return erros
}

/** Primeira etapa que ainda tem erro, ou -1 se está tudo preenchido. */
export const primeiraEtapaComErro = (n: Nicho, c: Campos): number =>
  NICHOS[n].etapas.findIndex((_, i) => Object.keys(errosDaEtapa(n, i, c)).length > 0)

export type Parcial = {
  custo: Decimal | null
  percentuais: Decimal
  /** partes dos percentuais, para a barra do preço */
  custoFixo: Decimal
  lucro: Decimal
}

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
    if (r.metodo === 'valor') custos.push(...validos([r.valor]))
    if (c.canal === 'marketplace') custos.push(...validos([numero(c.marketplace_fixa)]))
    if (temEntrega(n)) custos.push(...validos([numero(c.frete_venda)]))
  }

  const imposto = impostoDe(n, c)
  const comissao = ler(fracao(c.comissao))
  // com parceiro, o imposto do salão cai só sobre o que resta da comissão
  const doSalao = ehParceiro(n, c) && comissao ? UM.minus(comissao) : UM
  // cartão e aplicativo cobram sobre o total pago, com o imposto por fora
  const total = UM.plus(ler(porForaDe(c)) ?? 0)
  const percentuais = validos([
    rateio.ok && rateio.valor.metodo === 'faturamento' ? rateio.valor.fracao : 0,
    imposto.ok && imposto.valor !== '' ? imposto.valor.times(doSalao) : 0,
    ler(fracao(c.cartao))?.times(total),
    comissao,
    c.canal === 'marketplace' ? ler(fracao(c.marketplace))?.times(total) : 0,
    fracao(c.lucro),
  ])
  const fixo = rateio.ok && rateio.valor.metodo === 'faturamento' ? rateio.valor.fracao : 0
  return {
    custo: custos.length > 0 ? somar(custos) : null,
    percentuais: somar(percentuais),
    custoFixo: somar(validos([fixo])),
    lucro: somar(validos([fracao(c.lucro)])),
  }
}

/**
 * Custos fixos do mês para o ponto de equilíbrio, ou null quando não dá para saber.
 * Salário é custo fixo: se a mão de obra é mensal, a folha entra junto. Sem isso o
 * ponto de equilíbrio sairia baixo demais.
 */
export function custosFixosDoMes(n: Nicho, c: Campos): Decimal | null {
  const custos = ler(numero(c.custos_fixos_mes))
  if (n === 'turismo_eventos') {
    if (!custos || c.metodo_fixo !== 'capacidade') return null
    if (ehDiaria(c)) return custos
    const saidas = ler(numero(c.saidas_mes))
    return saidas && custos.plus(totalDoGrupo(c).times(saidas))
  }
  if (!custos || (c.metodo_fixo !== 'mes' && c.metodo_fixo !== 'hora_mes')) return null
  if (n === 'comercio_varejo' || semMaoDeObra(c)) return custos
  if (peloSalario(c)) {
    // na jornada, o salário informado é o de cada pessoa
    const pessoas = c.metodo_fixo === 'hora_mes' ? ler(numero(c.pessoas)) : UM
    const salario = ler(numero(c.salario_mes))
    return salario && pessoas ? custos.plus(salario.times(pessoas)) : null
  }
  const hora = ler(numero(c.valor_hora))
  if (!hora || hora.isZero() || c.mao_tipo === 'variavel') return custos
  if (!cobraPorHora(n)) return null // na cozinha, a hora sozinha não diz a folha do mês
  const horas = horasProdutivas(jornadaDe(c))
  return horas.ok ? custos.plus(hora.times(horas.valor)) : null
}

const totalDoGrupo = (c: Campos) =>
  gastosDoGrupo(c).reduce((t, g) => t.plus(ler(numero(g)) ?? 0), ZERO)

/** A lotação que a pessoa espera e a que paga as contas, em diárias do mês ou vagas da saída. */
export type Lotacao = {
  tipo: 'diaria' | 'vaga'
  /** o que precisa ser pago antes do lucro: no mês, ou em cada saída */
  contas: Decimal
  esperado: Decimal
  /** diárias que cabem no mês; na vaga, ninguém perguntou quantas cabem */
  capacidade: Decimal | null
  /** null quando nem vendendo tudo a conta fecha */
  empata: Decimal | null
}

/** Null quando a área não vende lotação ou falta dado. */
export function lotacaoDe(n: Nicho, c: Campos, memoria: Memoria): Lotacao | null {
  if (n !== 'turismo_eventos') return null
  if (ehDiaria(c)) {
    const contas = custosFixosDoMes(n, c)
    const esperado = diariasVendidas(hospedagemDe(c))
    const capacidade = diariasVendidas({ ...hospedagemDe(c), ocupacao: UM })
    if (!contas || !esperado.ok || !capacidade.ok) return null
    return {
      tipo: 'diaria',
      contas,
      esperado: esperado.valor,
      capacidade: capacidade.valor,
      empata: vagasParaEmpatar(contas, memoria),
    }
  }
  const esperado = ler(numero(c.participantes))
  const rateio = rateioDe(c)
  if (!esperado || esperado.isZero() || !rateio.ok) return null
  const fixo = rateio.valor.metodo === 'valor' ? ler(rateio.valor.valor) : ZERO
  if (!fixo) return null
  // o custo fixo da saída não muda com o tamanho do grupo
  const contas = totalDoGrupo(c).plus(fixo.times(esperado))
  return {
    tipo: 'vaga',
    contas,
    esperado,
    capacidade: null,
    empata: vagasParaEmpatar(contas, memoria),
  }
}

/** O que falta informar para o ponto de equilíbrio aparecer. */
export function faltaParaOEquilibrio(n: Nicho, c: Campos): string | null {
  if (custosFixosDoMes(n, c) || c.metodo_fixo === 'nenhum') return null
  // a vaga se paga dentro da própria saída: não depende dos gastos do mês
  if (n === 'turismo_eventos' && !ehDiaria(c)) return null
  return c.metodo_fixo === 'mes' || c.metodo_fixo === 'hora_mes'
    ? 'Para calcular, informe a mão de obra pelo salário do mês.'
    : 'Para calcular, informe o custo fixo pelos gastos do mês.'
}
