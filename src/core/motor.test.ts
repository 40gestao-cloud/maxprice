// Invariantes, entradas ruins e bordas.
import { describe, expect, it } from 'vitest'

import {
  aliquotaEfetiva,
  analisarPreco,
  type Anexo,
  anexoPeloFatorR,
  aplicarAcrescimo,
  arredondarFechando,
  type BasePreco,
  comCustoFixoEmReais,
  custoHoraTrabalho,
  Decimal,
  formarPreco,
  ler,
  markupParaMargem,
  pontoDeEquilibrio,
  precoMinimo,
  type Resultado,
  simplesNacional,
  somar,
  tetoDoMei,
  empregadosDoMei,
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

describe('tabelas do Simples', () => {
  const efetiva = (rbt12: number, anexo: Anexo, ano = 2026) => {
    const r = simplesNacional(rbt12, anexo, ano)
    if (!r.ok) throw new Error(r.erros[0]?.mensagem)
    return `${r.valor.faixa}ª ${r.valor.efetiva.times(100).toFixed(2)}`
  }
  it('a faixa sai da receita', () => {
    expect(efetiva(100000, 'I')).toBe('1ª 4.00')
    expect(efetiva(180000, 'I')).toBe('1ª 4.00')
    expect(efetiva(300000, 'I')).toBe('2ª 5.32')
    expect(efetiva(100000, 'V')).toBe('1ª 15.50')
  })
  it('nas quatro primeiras viradas de faixa a alíquota quase não salta', () => {
    // confere a digitação: a parcela a deduzir existe para emendar as faixas
    for (const anexo of ['I', 'III', 'IV', 'V'] as const) {
      for (const limite of [180000, 360000, 720000, 1800000]) {
        const [antes, depois] = [limite, limite + 1].map((v) => {
          const r = simplesNacional(v, anexo, 2026)
          return r.ok ? r.valor.efetiva.toNumber() : NaN
        })
        expect(Math.abs(depois! - antes!), `${anexo} ${limite}`).toBeLessThan(0.0001)
      }
    }
  })
  it('em 2027 e 2028 só a 6ª faixa cai 0,1 ponto; em 2029 volta', () => {
    // R$ 4 milhões: 19% − 378.000 ÷ 4.000.000 = 9,55%, e assim nos outros anexos
    const certo = { I: ['9.55', '9.45'], III: ['16.80', '16.70'], IV: ['12.30', '12.20'] }
    for (const [anexo, [cheia, menor]] of Object.entries(certo)) {
      const porAno = [2026, 2027, 2028, 2029].map((ano) => efetiva(4000000, anexo as Anexo, ano))
      expect(porAno, anexo).toEqual([cheia, menor, menor, cheia].map((x) => `6ª ${x}`))
    }
    expect(efetiva(4000000, 'V', 2027)).toBe('6ª 16.90')
    for (const anexo of ['I', 'III', 'IV', 'V'] as const) {
      expect(efetiva(3600000, anexo, 2027)).toBe(efetiva(3600000, anexo, 2026))
    }
  })
  it('recusa receita inválida ou acima do limite', () => {
    expect(codigos(simplesNacional('', 'I', 2026))).toEqual(['valor_invalido'])
    expect(codigos(simplesNacional(4800001, 'I', 2026))).toEqual(['valor_invalido'])
  })
  it('Fator R: 28% exatos já é Anexo III', () => {
    expect(anexoPeloFatorR(28000, 100000)).toEqual({ ok: true, valor: 'III' })
    expect(anexoPeloFatorR(27999, 100000)).toEqual({ ok: true, valor: 'V' })
    expect(codigos(anexoPeloFatorR('', 0))).toEqual(['valor_invalido', 'valor_invalido'])
  })
  it('empregados do MEI por ano', () => {
    expect([2000, 2026, 2027, 2030].map(empregadosDoMei)).toEqual([1, 1, 2, 2])
  })
  it('teto do MEI por ano', () => {
    expect([2010, 2026, 2027, 2030].map((a) => tetoDoMei(a).toString())).toEqual([
      '81000',
      '81000',
      '110000',
      '110000',
    ])
  })
})

describe('testar outro preço', () => {
  const hamburguer = base(18, {
    despesasVariaveis: [{ id: 'taxas', rotulo: 'Taxas', fracao: 0.07, base: 'preco' }],
    rateio: { metodo: 'faturamento', fracao: 0.18 },
  })
  const formado = (b: BasePreco, lucro: number) => {
    const r = formarPreco({ ...b, lucro })
    if (!r.ok) throw new Error('deveria calcular')
    return r.valor.memoria
  }
  it('o custo fixo em reais não baixa com o desconto', () => {
    const presa = comCustoFixoEmReais(hamburguer, formado(hamburguer, 0.15))
    const lucro = (p: number) => {
      const r = analisarPreco(presa, p)
      return r.ok && r.valor.memoria.lucro.toFixed(2)
    }
    expect([30, 27, 24].map(lucro)).toEqual(['4.50', '1.71', '-1.08'])
    const minimo = precoMinimo(hamburguer, formado(hamburguer, 0.15))
    expect(minimo.ok && minimo.valor.toFixed(2)).toBe('25.16') // 23,40 ÷ 0,93
  })
  it('por hora ou sem custo fixo, não há o que prender', () => {
    const hora = base(10, { rateio: { metodo: 'hora', horas: 1, custoHoraEstrutura: 5 } })
    expect(comCustoFixoEmReais(hora, formado(hora, 0.1))).toBe(hora)
    const zero = base(10, { rateio: { metodo: 'faturamento', fracao: 0 } })
    const r = analisarPreco(comCustoFixoEmReais(zero, formado(zero, 0.1)), 20)
    expect(r.ok && r.valor.avisos.map((a) => a.codigo)).toEqual(['custo_fixo_ausente'])
  })
  it('no preço mínimo nunca há prejuízo', () => {
    for (let c = 1; c <= 400; c++) {
      const b = base(c * 0.37, {
        despesasVariaveis: [
          { id: 'a', rotulo: 'A', fracao: 0.0673, base: 'preco' },
          { id: 'b', rotulo: 'B', fracao: 0.0319, base: 'total' },
        ],
      })
      const m = formado(b, 0.2)
      const minimo = precoMinimo(b, m)
      if (!minimo.ok) throw new Error('deveria calcular')
      const presa = comCustoFixoEmReais(b, m)
      const r = analisarPreco(presa, minimo.valor)
      expect(r.ok && r.valor.memoria.lucro.toNumber()).toBeGreaterThanOrEqual(0)
      const exato = m.linhas[0]!.valor.plus(m.linhas.find((l) => l.id === 'custo_fixo')!.valor)
      expect(minimo.valor.minus(exato.dividedBy('0.9008')).abs().toNumber()).toBeLessThan(0.04)
    }
  })
  it('devolve o erro dos dados, e recusa custo fixo negativo', () => {
    const m = formado(hamburguer, 0.15)
    expect(codigos(precoMinimo({ ...hamburguer, custos: [] }, { ...m, linhas: [] }))).toEqual([
      'custo_zero',
    ])
    expect(
      codigos(formarPreco({ ...base(1, { rateio: { metodo: 'valor', valor: -1 } }), lucro: 0 })),
    ).toEqual(['valor_negativo'])
  })
})

describe('hora de trabalho', () => {
  it('3.520 por mês em 132 horas vendidas', () => {
    const r = custoHoraTrabalho(3520, 132)
    expect(r.ok && r.valor.toFixed(2)).toBe('26.67')
    expect(codigos(custoHoraTrabalho('', 0))).toEqual(['valor_invalido', 'valor_invalido'])
  })
})
