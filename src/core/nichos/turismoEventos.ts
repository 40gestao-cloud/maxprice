// Turismo e eventos: a diária de um quarto e a vaga de um passeio ou evento.
//
// As duas vendem lugar com data marcada: quarto vazio ou cadeira vazia não se vende
// depois. Por isso o custo fixo é dividido pelo que se espera VENDER, e não pelo que cabe.
import { type Decimal, type Numero, ZERO } from '../decimal'
import type { BasePreco, Memoria, ParcelaCusto, Rateio, Resultado } from '../tipos'
import { Leitor } from '../validacao'
import { parcelaOpcional, type Venda, vendaParaBase } from './comum'
import { pontoDeEquilibrio } from '../equilibrio'

/** Em R$ por diária ou por vaga: não depende do preço. */
export type RateioTurismo = Extract<Rateio, { metodo: 'valor' | 'nenhum' }>
const ROTULOS = { comissao: 'Comissão de quem indica', canal: 'site' }

// ---- diária ----

export type Hospedagem = {
  quartos: Numero
  diasMes: Numero
  /** parte das diárias possíveis que é vendida, em fração */
  ocupacao: Numero
}

/** Diárias vendidas no mês: quartos × dias × ocupação. */
export function diariasVendidas(h: Hospedagem): Resultado<Decimal> {
  const leitor = new Leitor()
  const quartos = leitor.positivo(h.quartos, 'quartos', 'Quartos')
  const dias = leitor.positivo(h.diasMes, 'dias_abertos', 'Dias abertos no mês')
  const ocupacao = leitor.fracao(h.ocupacao, 'ocupacao', 'Ocupação')
  if (ocupacao?.isZero()) {
    leitor.erros.push({
      codigo: 'valor_invalido',
      campo: 'ocupacao',
      mensagem: 'Ocupação: o valor precisa ser maior que zero.',
    })
  }
  if (!quartos || !dias || !ocupacao || leitor.erros.length > 0) {
    return { ok: false, erros: leitor.erros }
  }
  return { ok: true, valor: quartos.times(dias).times(ocupacao) }
}

/** Quanto do custo fixo do mês cada diária vendida precisa pagar. */
export function custoFixoPorDiaria(custosFixosMes: Numero, h: Hospedagem): Resultado<Decimal> {
  const leitor = new Leitor()
  const custos = leitor.valor(custosFixosMes, 'custos_fixos_mes', 'Custos fixos do mês')
  const diarias = diariasVendidas(h)
  if (!custos || !diarias.ok) {
    return { ok: false, erros: [...leitor.erros, ...(diarias.ok ? [] : diarias.erros)] }
  }
  return { ok: true, valor: custos.dividedBy(diarias.valor) }
}

export type EntradaDiaria = Venda<RateioTurismo> & {
  hospedes: Numero
  /** por hóspede e por dia: café da manhã, itens de banho */
  porHospede: Numero
  /** do quarto, por dia: limpeza e lavanderia */
  doQuarto?: Numero
}

export function baseDaDiaria(e: EntradaDiaria): Resultado<BasePreco> {
  const leitor = new Leitor()
  const hospedes = leitor.positivo(e.hospedes, 'hospedes', 'Hóspedes no quarto')
  const porHospede = leitor.valor(e.porHospede, 'por_hospede', 'Gasto com cada hóspede')
  if (!hospedes || !porHospede) return { ok: false, erros: leitor.erros }
  return {
    ok: true,
    valor: {
      ...vendaParaBase(e, ROTULOS),
      custos: [
        {
          id: 'por_hospede',
          rotulo: 'Gasto com os hóspedes',
          valor: porHospede.times(hospedes),
          comportamento: 'variavel',
        },
        ...parcelaOpcional('do_quarto', 'Limpeza e lavanderia', e.doQuarto),
      ],
    },
  }
}

// ---- vaga ----

/** Quanto do custo fixo do mês cabe a cada vaga vendida. */
export function custoFixoPorVaga(
  custosFixosMes: Numero,
  saidasMes: Numero,
  participantes: Numero,
): Resultado<Decimal> {
  const leitor = new Leitor()
  const custos = leitor.valor(custosFixosMes, 'custos_fixos_mes', 'Custos fixos do mês')
  const saidas = leitor.positivo(saidasMes, 'saidas_mes', 'Saídas ou eventos no mês')
  const pessoas = leitor.positivo(participantes, 'participantes', 'Participantes pagantes')
  if (!custos || !saidas || !pessoas) return { ok: false, erros: leitor.erros }
  return { ok: true, valor: custos.dividedBy(saidas).dividedBy(pessoas) }
}

export type EntradaVaga = Venda<RateioTurismo> & {
  participantes: Numero
  /** do grupo inteiro: custam o mesmo com o grupo cheio ou vazio */
  transporte?: Numero
  equipe?: Numero
  espaco?: Numero
  /** de cada participante: lanche, ingresso, seguro */
  porPessoa?: Numero
}

/** Gastos do grupo inteiro, em R$, na ordem da tela. */
const doGrupo = (e: Pick<EntradaVaga, 'transporte' | 'equipe' | 'espaco'>) =>
  [
    ['transporte', 'Transporte do grupo', e.transporte],
    ['equipe', 'Guia e equipe', e.equipe],
    ['espaco', 'Espaço e estrutura', e.espaco],
  ] as const

export function baseDaVaga(e: EntradaVaga): Resultado<BasePreco> {
  const leitor = new Leitor()
  const pessoas = leitor.positivo(e.participantes, 'participantes', 'Participantes pagantes')
  const grupo = doGrupo(e).flatMap(([id, rotulo, bruto]): ParcelaCusto[] => {
    if (bruto === undefined) return []
    const valor = leitor.valor(bruto, id, rotulo) ?? ZERO
    // fixo: a van sai pelo mesmo valor com um passageiro a menos
    return [{ id, rotulo, valor: pessoas ? valor.dividedBy(pessoas) : ZERO, comportamento: 'fixo' }]
  })
  if (!pessoas || leitor.erros.length > 0) return { ok: false, erros: leitor.erros }
  return {
    ok: true,
    valor: {
      ...vendaParaBase(e, ROTULOS),
      custos: [
        ...grupo,
        ...parcelaOpcional('por_pessoa', 'Gasto com cada participante', e.porPessoa),
      ],
    },
  }
}

/**
 * Quantas vagas pagam a saída, ou null quando nenhuma quantidade paga. A margem de
 * contribuição vem em centavos: a falta de até um centavo por vaga é só arredondamento.
 */
export function vagasParaEmpatar(custosDaSaida: Decimal, memoria: Memoria): Decimal | null {
  const pe = pontoDeEquilibrio(custosDaSaida, memoria)
  if (!pe.ok) return null
  const antes = pe.valor.unidades.minus(1)
  const falta = custosDaSaida.minus(antes.times(memoria.margemContribuicao))
  return antes.greaterThan(0) && falta.lessThanOrEqualTo(antes.times('0.01'))
    ? antes
    : pe.valor.unidades
}
