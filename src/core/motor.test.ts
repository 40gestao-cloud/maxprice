// Invariantes, entradas ruins e bordas.
import { describe, expect, it } from 'vitest'

import {
  aliquotaEfetiva,
  analisarPreco,
  aplicarAcrescimo,
  arredondarFechando,
  type BasePreco,
  Decimal,
  formarPreco,
  ler,
  markupParaMargem,
  pontoDeEquilibrio,
  type Resultado,
  somar,
} from './index'

const base = (custo: number | string, extra: Partial<BasePreco> = {}): BasePreco => ({
  custos: [{ id: 'custo', rotulo: 'Custo', valor: custo, comportamento: 'variavel' }],
  taxasFixas: [],
  despesasVariaveis: [{ id: 'imposto', rotulo: 'Imposto', fracao: 0.06, base: 'preco' }],
  rateio: { metodo: 'faturamento', fracao: 0.1 },
  ...extra,
})
const codigos = (r: Resultado<unknown>) => (r.ok ? [] : r.erros.map((e) => e.codigo))

describe('leitura de números', () => {
  it('recusa o que não é número', () => {
    for (const v of [null, undefined, '', 'abc', '1,5', NaN, Infinity]) expect(ler(v)).toBeNull()
    expect(ler('1.5')?.toString()).toBe('1.5')
    expect(ler(0)?.toString()).toBe('0')
  })
  it('meio centavo sobe, mesmo onde o número do JavaScript erra', () => {
    expect(arredondarFechando([new Decimal('1.005')])[0]!.toString()).toBe('1.01')
  })
  it('centavos quebrados não somem na soma', () => {
    const partes = arredondarFechando(Array.from({ length: 10 }, () => new Decimal('0.004')))
    expect(somar(partes).toString()).toBe('0.04')
  })
})

describe('memória de cálculo', () => {
  it('as linhas somam o preço e o caminho de volta dá o mesmo lucro', () => {
    for (const custo of ['0.37', '1.999', '13.333', '89.9', '1234.56']) {
      for (const lucro of [0, 0.07, 0.333, 0.6]) {
        for (const t of [0, 0.088, 0.265]) {
          const b = base(custo, {
            taxasFixas: [{ id: 'fixa', rotulo: 'Taxa', valor: '0.755' }],
            despesasVariaveis: [
              { id: 'imposto', rotulo: 'Imposto', fracao: 0.0673, base: 'preco' },
              { id: 'cartao', rotulo: 'Cartão', fracao: 0.0319, base: 'total' },
            ],
            impostoPorFora: t,
          })
          const ida = formarPreco({ ...b, lucro })
          if (!ida.ok) throw new Error('deveria calcular')
          const m = ida.valor.memoria
          expect(somar(m.linhas.map((l) => l.valor)).toString()).toBe(m.preco.toString())
          const volta = analisarPreco(b, m.precoAoCliente)
          if (!volta.ok) throw new Error('deveria analisar')
          expect(volta.valor.memoria.lucro.toString()).toBe(m.lucro.toString())
          // quatro parcelas arredondadas e o preço: no máximo 3 centavos de diferença
          expect(m.lucro.minus(m.preco.times(lucro)).abs().toNumber()).toBeLessThanOrEqual(0.03)
        }
      }
    }
  })
  it('mão de obra fixa não reduz a margem de contribuição', () => {
    const r = analisarPreco(
      base(10, {
        custos: [
          { id: 'a', rotulo: 'Material', valor: 10, comportamento: 'variavel' },
          { id: 'b', rotulo: 'Salário', valor: 20, comportamento: 'fixo' },
        ],
      }),
      100,
    )
    expect(r.ok && r.valor.memoria.margemContribuicao.toString()).toBe('84')
    expect(r.ok && r.valor.memoria.lucro.toString()).toBe('54')
  })
  it('reconhece o equilíbrio exato', () => {
    const r = analisarPreco(base(84), 100)
    expect(r.ok && r.valor.memoria.situacao).toBe('equilibrio')
  })
})

describe('entradas recusadas', () => {
  it('junta todos os erros de uma vez', () => {
    const r = formarPreco({
      ...base(-1, {
        taxasFixas: [{ id: 'taxa', rotulo: 'Taxa', valor: '' }],
        despesasVariaveis: [{ id: 'imposto', rotulo: 'Imposto', fracao: 6, base: 'preco' }],
        rateio: { metodo: 'faturamento', fracao: 'x' },
        impostoPorFora: -0.1,
      }),
      lucro: 1.2,
    })
    expect(codigos(r)).toEqual([
      'valor_negativo',
      'valor_invalido',
      'percentual_invalido',
      'percentual_invalido',
      'valor_invalido',
      'percentual_invalido',
    ])
  })
  it('rateio por hora exige horas', () => {
    const rateio = { metodo: 'hora', horas: 0, custoHoraEstrutura: 'x' } as const
    expect(codigos(formarPreco({ ...base(10, { rateio }), lucro: 0.1 }))).toEqual([
      'valor_invalido',
      'valor_invalido',
    ])
  })
  it('custo zero e preço zero', () => {
    expect(codigos(formarPreco({ ...base(0), lucro: 0.1 }))).toEqual(['custo_zero'])
    expect(codigos(formarPreco({ ...base('0.001'), lucro: 0.1 }))).toEqual(['preco_zero'])
    expect(codigos(analisarPreco(base(1), 0))).toEqual(['valor_invalido'])
    expect(codigos(analisarPreco(base(1), '0.001'))).toEqual(['preco_zero'])
  })
})

describe('avisos', () => {
  it('avisa quando a hora da estrutura é zero', () => {
    const rateio = { metodo: 'hora', horas: 1, custoHoraEstrutura: 0 } as const
    const r = formarPreco({ ...base(10, { rateio }), lucro: 0.1 })
    expect(r.ok && r.valor.avisos.map((a) => a.codigo)).toEqual(['custo_fixo_ausente'])
  })
  it('alerta no divisor 0,20 exato e cala logo acima', () => {
    const avisos = (lucro: number) => {
      const r = formarPreco({ ...base(10), lucro })
      return r.ok && r.valor.avisos.map((a) => a.codigo)
    }
    expect(avisos(0.64)).toEqual(['divisor_perigoso'])
    expect(avisos(0.63)).toEqual([])
  })
})

describe('margem e markup', () => {
  it('30% de margem pede 42,86% sobre o custo', () => {
    const r = markupParaMargem(0.3)
    expect(r.ok && r.valor.times(100).toFixed(2)).toBe('42.86')
  })
  it('recusa dados inválidos', () => {
    expect(codigos(markupParaMargem(1))).toEqual(['divisor_impossivel'])
    expect(codigos(markupParaMargem('x'))).toEqual(['valor_invalido'])
    expect(codigos(aplicarAcrescimo(0, -1))).toEqual(['valor_invalido', 'valor_negativo'])
  })
})

describe('ponto de equilíbrio', () => {
  const mc = (v: number) => ({
    margemContribuicao: new Decimal(v),
    margemContribuicaoFracao: new Decimal(v).dividedBy(100),
  })
  it('conta exata não sobe uma unidade', () => {
    const r = pontoDeEquilibrio(6000, mc(20))
    expect(r.ok && r.valor.unidades.toString()).toBe('300')
  })
  it('sem margem de contribuição, vender mais não resolve', () => {
    expect(codigos(pontoDeEquilibrio(6000, mc(0)))).toEqual(['margem_contribuicao_insuficiente'])
    expect(codigos(pontoDeEquilibrio('', mc(20)))).toEqual(['valor_invalido'])
  })
})

describe('Simples Nacional', () => {
  it('recusa dado inválido e faixa que não combina com a receita', () => {
    const faixa = { aliquotaNominal: 0.095, parcelaADeduzir: 13860 }
    expect(codigos(aliquotaEfetiva(0, faixa))).toEqual(['valor_invalido'])
    expect(codigos(aliquotaEfetiva(1000, faixa))).toEqual(['valor_invalido'])
  })
})
