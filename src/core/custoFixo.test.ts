import { describe, expect, it } from 'vitest'

import { percentualCustoFixo } from './custoFixo'

describe('custo fixo por faturamento', () => {
  it('6.000 de custo em 30.000 de faturamento = 20%', () => {
    const r = percentualCustoFixo(6000, 30000)
    expect(r.ok && r.valor.toString()).toBe('0.2')
  })
  it('recusa faturamento vazio, zero ou menor que o custo', () => {
    for (const [custo, fat] of [
      [6000, ''],
      [6000, 0],
      [6000, 6000],
    ] as const) {
      const r = percentualCustoFixo(custo, fat)
      expect(r.ok || r.erros.map((e) => e.campo)).toEqual(['faturamento_mes'])
    }
  })
})
