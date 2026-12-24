import { describe, expect, it } from 'vitest'

import { ITEM_VAZIO } from '../simulacao/campos'
import { limparCampos } from './limpar'

describe('dados vindos de fora', () => {
  it('ignora campo desconhecido, valor que não é texto e texto comprido demais', () => {
    const c = { produto: 'Cafe', lucro: 15, imposto: 'x'.repeat(500), __proto__x: '1', hack: '1' }
    const lido = limparCampos('comercio_varejo', c, [
      null,
      { nome: 'Batata', preco: 3, extra: '1' },
    ])
    expect(lido).toMatchObject({ produto: 'Cafe', lucro: '', imposto: '' })
    expect(lido).not.toHaveProperty('hack')
    expect(lido.itens).toEqual([ITEM_VAZIO, { ...ITEM_VAZIO, nome: 'Batata' }])
  })

  it('leva todos os ingredientes de uma receita comprida', () => {
    const itens = Array.from({ length: 120 }, (_, i) => ({ ...ITEM_VAZIO, nome: `Item ${i}` }))
    expect(limparCampos('gastronomia_alimentacao', {}, itens).itens).toHaveLength(120)
    expect(limparCampos('gastronomia_alimentacao', null, null).itens).toEqual([ITEM_VAZIO])
  })
})

describe('escolhas vindas de fora', () => {
  it('opção que não existe, ou canal onde a área não pergunta, é deixada de lado', () => {
    const beleza = limparCampos('beleza_estetica', { regime: 'xyz', canal: 'marketplace' }, null)
    expect(beleza).toMatchObject({ regime: 'percentual', canal: 'proprio' })
    const comercio = limparCampos('comercio_varejo', { regime: 'mei', canal: 'marketplace' }, null)
    expect(comercio).toMatchObject({ regime: 'mei', canal: 'marketplace' })
  })
})
