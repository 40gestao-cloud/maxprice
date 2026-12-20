// Gabarito da seção 4 do PLANO_DE_IMPLEMENTACAO.md.
// Os valores esperados foram calculados FORA do motor. Se um teste falhar,
// o errado é o motor: não ajustar o esperado para passar.
import { describe, expect, it } from 'vitest'

import {
  aliquotaEfetiva,
  analisarPreco,
  aplicarAcrescimo,
  comCustoFixoEmReais,
  type BasePreco,
  type EntradaPreco,
  formarPreco,
  type Memoria,
  pontoDeEquilibrio,
  precoMinimo,
  type Resultado,
} from './index'

function valorDe<T>(r: Resultado<T>): T {
  if (!r.ok) throw new Error(r.erros.map((e) => e.mensagem).join(' | '))
  return r.valor
}
const linha = (m: Memoria, id: string) => m.linhas.find((l) => l.id === id)?.valor.toFixed(2)

const baseG1: BasePreco = {
  custos: [{ id: 'mercadoria', rotulo: 'Mercadoria', valor: 60, comportamento: 'variavel' }],
  taxasFixas: [],
  despesasVariaveis: [
    { id: 'imposto', rotulo: 'Imposto', fracao: 0.06, base: 'preco' },
    { id: 'cartao', rotulo: 'Cartão', fracao: 0.03, base: 'total' },
  ],
  rateio: { metodo: 'faturamento', fracao: 0.2 },
}
const g1: EntradaPreco = { ...baseG1, lucro: 0.2 }
/** G1 com o custo fixo em reais, para testar outro preço */
const presoG1 = () => comCustoFixoEmReais(baseG1, valorDe(formarPreco(g1)).memoria)

// G4: serviço de 2 h, mão de obra 30/h, estrutura 20/h, material 15
const g4: EntradaPreco = {
  custos: [
    { id: 'material', rotulo: 'Material', valor: 15, comportamento: 'variavel' },
    { id: 'mao_de_obra', rotulo: 'Mão de obra', valor: 60, comportamento: 'fixo' },
  ],
  taxasFixas: [],
  despesasVariaveis: baseG1.despesasVariaveis,
  rateio: { metodo: 'hora', horas: 2, custoHoraEstrutura: 20 },
  lucro: 0.2,
}

describe('gabarito do plano', () => {
  it('G1: comércio', () => {
    const p = valorDe(formarPreco(g1))
    expect(p.markupDivisor.toString()).toBe('0.51')
    expect(p.memoria.precoAoCliente.toFixed(2)).toBe('117.65')
    expect(p.avisos).toEqual([])
  })

  it('G2: a memória do G1 fecha nos centavos', () => {
    const { memoria: m } = valorDe(formarPreco(g1))
    expect(linha(m, 'mercadoria')).toBe('60.00')
    expect(linha(m, 'imposto')).toBe('7.06')
    expect(linha(m, 'cartao')).toBe('3.53')
    expect(linha(m, 'custo_fixo')).toBe('23.53')
    expect(linha(m, 'lucro')).toBe('23.53')
    expect(m.margemLucro.times(100).toFixed(2)).toBe('20.00')
  })

  it('G3: somar os 49% sobre o custo dá prejuízo', () => {
    // 89,40 − 60,00 − 5,36 − 2,68 − 23,53: o custo fixo em reais é o do G2
    const errado = valorDe(aplicarAcrescimo(60, 0.49))
    expect(errado.preco.toFixed(2)).toBe('89.40')
    const real = valorDe(analisarPreco(presoG1(), errado.preco)).memoria
    expect(real.lucro.toFixed(2)).toBe('-2.17')
  })

  it('G4: serviço com rateio por hora', () => {
    const { memoria: m } = valorDe(formarPreco(g4))
    expect(m.custoDireto.toFixed(2)).toBe('115.00')
    expect(m.precoAoCliente.toFixed(2)).toBe('161.97')
    expect(linha(m, 'custo_fixo')).toBeUndefined() // não conta duas vezes
  })

  it('G5: esquecer a estrutura dá prejuízo, e o app avisa', () => {
    const furado = valorDe(formarPreco({ ...g4, rateio: { metodo: 'nenhum' } }))
    expect(furado.memoria.precoAoCliente.toFixed(2)).toBe('105.63')
    expect(furado.avisos.map((a) => a.codigo)).toEqual(['custo_fixo_ausente'])
    const real = valorDe(analisarPreco(g4, furado.memoria.precoAoCliente)).memoria
    expect(real.situacao).toBe('prejuizo')
    // 105,63 − 115,00 − 6,34 − 3,17
    expect(real.lucro.toFixed(2)).toBe('-18.88')
  })

  it('G8: canal com taxa fixa, igual ao teste do MaxChef', () => {
    const p = valorDe(
      formarPreco({
        custos: [
          { id: 'insumos', rotulo: 'Insumos', valor: 1.48, comportamento: 'variavel' },
          { id: 'embalagem', rotulo: 'Embalagem', valor: 0.8, comportamento: 'variavel' },
          { id: 'mao_de_obra', rotulo: 'Mão de obra', valor: 1, comportamento: 'fixo' },
        ],
        taxasFixas: [{ id: 'canal', rotulo: 'Taxa do canal', valor: 1 }],
        despesasVariaveis: [
          { id: 'imposto', rotulo: 'Imposto', fracao: 0.06, base: 'preco' },
          { id: 'canal_pct', rotulo: 'Comissão', fracao: 0.23, base: 'total' },
          { id: 'cartao', rotulo: 'Cartão', fracao: 0.032, base: 'total' },
        ],
        rateio: { metodo: 'faturamento', fracao: 0.1 },
        lucro: 0.15,
      }),
    )
    expect(p.markupDivisor.toString()).toBe('0.428')
    expect(p.memoria.precoAoCliente.toFixed(2)).toBe('10.00')
  })

  it('G9: do preço ao lucro', () => {
    const base = { ...baseG1, custos: [{ ...baseG1.custos[0]!, valor: 30 }] }
    const { memoria: m } = valorDe(analisarPreco(base, 50))
    expect(m.lucro.toFixed(2)).toBe('5.50')
    expect(m.margemLucro.toString()).toBe('0.11')
  })

  it('G10: desconto de 10% no G1', () => {
    // 105,89 − 60,00 − 6,35 − 3,18 − 23,53: o aluguel não baixa com o desconto
    const { memoria: m } = valorDe(analisarPreco(presoG1(), '105.89'))
    expect(m.lucro.toFixed(2)).toBe('12.83')
  })

  it('G17: preço mínimo do G1', () => {
    // (60,00 + 23,53) ÷ 0,91
    expect(valorDe(precoMinimo(baseG1, valorDe(formarPreco(g1)).memoria)).toFixed(2)).toBe('91.79')
  })

  it('G11: ponto de equilíbrio do G1', () => {
    const { memoria } = valorDe(formarPreco(g1))
    expect(memoria.margemContribuicao.toFixed(2)).toBe('47.06')
    const pe = valorDe(pontoDeEquilibrio(6000, memoria))
    expect(pe.faturamento.toFixed(2)).toBe('15000.00')
    expect(pe.unidades.toString()).toBe('128')
  })

  it('G12: imposto por fora, com cartão sobre o total', () => {
    const { memoria: m } = valorDe(
      formarPreco({
        ...g1,
        despesasVariaveis: [baseG1.despesasVariaveis[1]!],
        impostoPorFora: 0.1,
      }),
    )
    expect(m.preco.toFixed(2)).toBe('105.82')
    expect(m.precoAoCliente.toFixed(2)).toBe('116.40')
  })

  it('G13: alíquota efetiva do Simples', () => {
    const a = valorDe(aliquotaEfetiva(500000, { aliquotaNominal: 0.095, parcelaADeduzir: 13860 }))
    expect(a.toString()).toBe('0.06728')
  })

  it('G14: 30% sobre o custo não é 30% de margem', () => {
    const a = valorDe(aplicarAcrescimo(100, 0.3))
    expect(a.preco.toFixed(2)).toBe('130.00')
    expect(a.margem.times(100).toFixed(2)).toBe('23.08')
  })

  it('G15: percentuais de 99,5% calculam com alerta', () => {
    const p = valorDe(
      formarPreco({
        ...baseG1,
        custos: [{ ...baseG1.custos[0]!, valor: 10 }],
        lucro: 0.705,
      }),
    )
    expect(p.memoria.precoAoCliente.toFixed(2)).toBe('2000.00')
    expect(p.avisos.map((a) => a.codigo)).toEqual(['divisor_perigoso'])
  })

  it('G16: 100% ou mais não tem preço', () => {
    for (const lucro of [0.71, 0.9]) {
      const r = formarPreco({ ...baseG1, lucro })
      expect(r.ok || r.erros.map((e) => e.codigo)).toEqual(['divisor_impossivel'])
    }
  })
})
