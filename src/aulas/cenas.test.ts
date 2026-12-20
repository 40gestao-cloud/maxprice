import { describe, expect, it } from 'vitest'

import { CENAS } from './cenas'
import { ICONES_AULA } from './icones'
import { numeroDaParte } from './roteiro'
import { AULA_COMERCIO } from './comercio'

describe('cenas e partes da aula', () => {
  it('as lojas usam só ícones que existem e ficam dentro da caixa de 400 × 300', () => {
    for (const formas of Object.values(CENAS)) {
      for (const f of formas) {
        if ('d' in f) {
          const numeros = f.d.match(/-?\d+(\.\d+)?/g)!.map(Number)
          expect(Math.min(...numeros)).toBeGreaterThanOrEqual(0)
          expect(Math.max(...numeros)).toBeLessThanOrEqual(400)
        } else {
          expect(ICONES_AULA[f.icone]).toBeDefined()
          expect(f.x + f.tam).toBeLessThanOrEqual(400)
          expect(f.y + f.tam).toBeLessThanOrEqual(300)
        }
      }
    }
  })

  it('o número da parte segue o roteiro', () => {
    expect(numeroDaParte(AULA_COMERCIO, 'Custo')).toEqual({ numero: 1, total: 6 })
    expect(numeroDaParte(AULA_COMERCIO, 'Decisões')).toEqual({ numero: 6, total: 6 })
    expect(() => numeroDaParte(AULA_COMERCIO, 'Parte que não existe')).toThrow(
      /não está no roteiro/,
    )
  })
})
