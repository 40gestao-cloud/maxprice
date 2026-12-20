import { describe, expect, it } from 'vitest'

import { Decimal } from '../core'
import { enxuto, lerBR, porcento, reais } from './numeros'

describe('leitura', () => {
  it.each([
    ['117,65', '117.65'],
    ['1.234,56', '1234.56'],
    ['1.500', '1500'],
    ['1.234.567', '1234567'],
    ['1.5', '1.5'],
    ['0.125', '0.125'],
    ['R$ 60', '60'],
    ['6,73%', '6.73'],
    ['-5', '-5'],
  ])('%s → %s', (entrada, saida) => expect(lerBR(entrada)).toBe(saida))
  it.each(['', 'abc', '1,2,3', '12.34,5', '1e5', ',5', '--1'])('recusa %j', (t) =>
    expect(lerBR(t)).toBeNull(),
  )
})

describe('exibição', () => {
  it('reais', () => {
    expect(reais(new Decimal('1234567.5'))).toBe('R$ 1.234.567,50')
    expect(reais(new Decimal('-18.88'))).toBe('−R$ 18,88')
    expect(reais(new Decimal('-0.001'))).toBe('R$ 0,00')
  })
  it('percentual e divisor sem zeros sobrando', () => {
    expect(porcento(new Decimal('0.2'))).toBe('20%')
    expect(porcento(new Decimal('0.230769'))).toBe('23,08%')
    expect(enxuto(new Decimal('0.442720'), 6)).toBe('0,44272')
  })
})
