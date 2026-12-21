import { describe, expect, it } from 'vitest'

import { analisarPreco, type BasePreco, formarPreco } from '.'

const base = (custo: string): BasePreco => ({
  custos: [{ id: 'mercadoria', rotulo: 'Mercadoria', valor: custo, comportamento: 'variavel' }],
  taxasFixas: [],
  despesasVariaveis: [
    { id: 'imposto', rotulo: 'Imposto', fracao: '0.07', base: 'preco' },
    { id: 'cartao', rotulo: 'Cartão', fracao: '0.033', base: 'total' },
  ],
  rateio: { metodo: 'faturamento', fracao: '0.13' },
})

describe('centavos do arredondamento', () => {
  // 1,28 ÷ (1 − 0,233) = 1,6688 → 1,67. Partes: 1,28 + 0,12 + 0,06 + 0,22 = 1,68,
  // um centavo a mais que o preço. Sem arredondar: 0,1169, 0,0551 e 0,2171.
  // O cartão foi o que mais subiu (0,0049): fica com 0,05.
  it('quem não quer lucro não vê prejuízo de um centavo', () => {
    const r = formarPreco({ ...base('1.28'), lucro: 0 })
    if (!r.ok) throw new Error('deveria formar')
    const { memoria: m } = r.valor
    expect(m.precoAoCliente.toString()).toBe('1.67')
    expect(m.lucro.isZero()).toBe(true)
    expect(m.situacao).toBe('equilibrio')
    expect(m.linhas.find((l) => l.id === 'cartao')!.valor.toString()).toBe('0.05')
  })

  it('para todo custo, lucro zero nunca vira prejuízo e a soma fecha', () => {
    for (let c = 1; c < 1500; c += 7) {
      const r = formarPreco({ ...base((c / 100).toFixed(2)), lucro: 0 })
      if (!r.ok) throw new Error('deveria formar')
      const { memoria: m } = r.valor
      expect(m.lucro.isNegative() && !m.lucro.isZero(), String(c)).toBe(false)
      expect(
        m.linhas.reduce((s, l) => s.plus(l.valor), m.preco.minus(m.preco)).equals(m.preco),
      ).toBe(true)
    }
  })

  it('prejuízo de verdade continua aparecendo', () => {
    const r = analisarPreco(base('1.28'), '1.60')
    expect(r.ok && r.valor.memoria.situacao).toBe('prejuizo')
  })
})
