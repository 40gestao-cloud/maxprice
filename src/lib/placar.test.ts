import { describe, expect, it } from 'vitest'

import { resumoDoPlacar } from './placar'
import { limparProgresso } from './treino'

describe('placar para o professor', () => {
  it('conta os feitos e as certas de primeira, área por área', () => {
    const t = resumoDoPlacar(
      { cafe: { acertos: 4, total: 5 }, batata: { acertos: 5, total: 5 } },
      ' Ana ',
    )
    expect(t).toContain('Feito por Ana')
    expect(t).toContain('2 de 12 casos feitos, 9 de 10 respostas certas de primeira')
    expect(t).toContain('*Comércio*\nCafé 500 g: 4 de 5 certas')
    expect(t).toContain('Batata rústica: 5 de 5 certas')
    expect(t).toContain('Corte masculino: não feito')
  })

  it('sem nada feito e sem nome', () => {
    const t = resumoDoPlacar({})
    expect(t).not.toContain('Feito por')
    expect(t).toContain('0 de 12 casos feitos\n')
  })
})

describe('placar guardado', () => {
  it('deixa de lado o que não faz sentido', () => {
    expect(limparProgresso(null)).toEqual({})
    expect(limparProgresso('x')).toEqual({})
    expect(
      limparProgresso({
        cafe: { acertos: 3, total: 5 },
        batata: { acertos: 6, total: 5 },
        corte: { acertos: 1, total: 0 },
        vestido: null,
        inventado: { acertos: 1, total: 1 },
      }),
    ).toEqual({ cafe: { acertos: 3, total: 5 } })
  })
})
