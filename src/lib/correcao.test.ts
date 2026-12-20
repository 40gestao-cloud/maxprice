import { describe, expect, it } from 'vitest'

import { CASOS, casoPorId } from '../casos/casos'
import { corrigir } from './correcao'
import { novaSimulacao } from './simulacoes'

const cafe = casoPorId('cafe')!
const batata = casoPorId('batata')!

describe('correção pelo gabarito', () => {
  it('todos os casos têm gabarito e conferem consigo mesmos', () => {
    for (const caso of CASOS) {
      const c = corrigir(novaSimulacao(caso.nicho, caso.campos))
      expect(c, caso.id).not.toBeNull()
      expect(c!.confere, caso.id).toBe(true)
      expect(c!.diferencas, caso.id).toEqual([])
    }
  })

  it('acha o caso pelo nome, sem ligar para maiúsculas e espaços', () => {
    const s = novaSimulacao(cafe.nicho, { ...cafe.campos, produto: '  café 500 G ' })
    expect(corrigir(s)?.caso.id).toBe('cafe')
  })

  it('o mesmo número escrito de outro jeito confere', () => {
    const s = novaSimulacao(cafe.nicho, { ...cafe.campos, preco_unitario: '12', lucro: '15,0' })
    expect(corrigir(s)).toMatchObject({ confere: true, diferencas: [] })
  })

  it('valor que não é número, escrito igual dos dois lados, confere', () => {
    const errado = { ...cafe.campos, frete_pedido: 'oitenta' }
    const c = corrigir(novaSimulacao(cafe.nicho, errado))!
    expect(c.diferencas).toEqual(['Frete do pedido inteiro'])
  })

  it('aponta os dados que não batem', () => {
    const s = novaSimulacao(cafe.nicho, { ...cafe.campos, frete_pedido: '', lucro: '20' })
    const c = corrigir(s)!
    expect(c.confere).toBe(false)
    expect(c.diferencas).toEqual(['Frete do pedido inteiro', 'Lucro desejado sobre o preço'])
    expect(c.preco!.greaterThan(0)).toBe(true)
  })

  it('aponta os ingredientes da ficha técnica', () => {
    const itens = batata.campos.itens.map((i, n) => (n === 0 ? { ...i, preco: '99' } : i))
    const c = corrigir(novaSimulacao(batata.nicho, { ...batata.campos, itens }))!
    expect(c.diferencas[0]).toBe('Ingredientes')
  })

  it('sem preço, diz o gabarito e não confere', () => {
    const c = corrigir(novaSimulacao(cafe.nicho, { ...cafe.campos, preco_unitario: '' }))!
    expect(c).toMatchObject({ preco: null, confere: false })
  })

  it('simulação que não é de um caso não tem gabarito', () => {
    expect(corrigir(novaSimulacao(cafe.nicho, { ...cafe.campos, produto: 'Outro' }))).toBeNull()
    // mesmo nome, outra área
    expect(corrigir(novaSimulacao('gestao_servicos', { ...cafe.campos }))).toBeNull()
  })
})
