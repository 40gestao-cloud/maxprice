import { describe, expect, it } from 'vitest'

import { CASOS, casoPorId } from '../casos/casos'
import { casoDoTreino } from '../casos/variar'
import { corrigir } from './correcao'
import { novaSimulacao, type Simulacao } from './simulacoes'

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
    expect(corrigir(s)?.fonte).toEqual({ tipo: 'caso', id: 'cafe' })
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

  it('zero no campo opcional e nome de ingrediente não são diferença', () => {
    const s = novaSimulacao(cafe.nicho, {
      ...cafe.campos,
      perda: '0',
      comissao: '0,0',
      lucro: '16',
    })
    expect(corrigir(s)!.diferencas).toEqual(['Lucro desejado sobre o preço'])
    const itens = batata.campos.itens.map((i) => ({
      ...i,
      nome: `${i.nome} da feira`,
      liquido: i.liquido || i.bruto,
    }))
    expect(corrigir(novaSimulacao(batata.nicho, { ...batata.campos, itens }))!.diferencas).toEqual(
      [],
    )
  })

  it('caso com números sorteados é corrigido pelos números daquele sorteio', () => {
    const { campos } = casoDoTreino('cafe', 4821)!
    expect(corrigir(novaSimulacao(cafe.nicho, campos))).toMatchObject({
      confere: true,
      diferencas: [],
    })
    const errada = corrigir(novaSimulacao(cafe.nicho, { ...campos, frete_pedido: '' }))!
    expect(errada.diferencas).toEqual(['Frete do pedido inteiro'])
    // número que não é de sorteio
    const outra = { ...campos, produto: 'Café 500 g nº 0' }
    expect(corrigir(novaSimulacao(cafe.nicho, outra))).toBeNull()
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

describe('correção pelo gabarito do professor', () => {
  const comLucro = (lucro: string, extra: Partial<Simulacao> = {}): Simulacao => ({
    ...novaSimulacao(cafe.nicho, { ...cafe.campos, lucro }),
    ...extra,
  })
  const gabarito = comLucro('20', { desafio: 'd1', gabarito: true })

  it('usa a conta do professor, não a do Treinar', () => {
    const c = corrigir(comLucro('20', { desafio: 'd1', autor: 'Bia' }), [gabarito])!
    expect(c.fonte).toEqual({ tipo: 'desafio', id: gabarito.id })
    expect(c.confere).toBe(true)
    const errada = corrigir(comLucro('15', { desafio: 'd1', autor: 'Bia' }), [gabarito])!
    expect(errada.confere).toBe(false)
    expect(errada.diferencas).toEqual(['Lucro desejado sobre o preço'])
  })

  it('sem o gabarito aqui, não corrige: nem pelo caso do Treinar de mesmo nome', () => {
    const resposta = comLucro('15', { desafio: 'd1', autor: 'Bia' })
    expect(corrigir(resposta, [])).toBeNull()
    // outra resposta de aluno com o mesmo código não é gabarito
    expect(corrigir(resposta, [comLucro('20', { desafio: 'd1' })])).toBeNull()
    // gabarito de outro desafio também não
    expect(corrigir(resposta, [{ ...gabarito, desafio: 'd2' }])).toBeNull()
  })
})
