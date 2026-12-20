import { describe, expect, it } from 'vitest'

import { casoPorId } from '../casos/casos'
import { precoDosCampos } from '../simulacao/interpretar'
import { desempacotar, empacotar, idDoPacote, resumoDaSimulacao } from './compartilhar'

const cafe = casoPorId('cafe')!
const batata = casoPorId('batata')!

describe('link da simulação', () => {
  it('volta com os mesmos dados e o nome de quem mandou', () => {
    const pacote = empacotar(cafe.nicho, cafe.campos, '  Ana Souza ')
    expect(pacote).toMatch(/^[\w-]+$/)
    expect(desempacotar(cafe.nicho, pacote)).toEqual({ campos: cafe.campos, autor: 'Ana Souza' })
  })

  it('leva os insumos da ficha técnica, com acento e tudo', () => {
    const campos = { ...batata.campos, produto: 'Purê de maçã' }
    const lido = desempacotar(batata.nicho, empacotar(batata.nicho, campos))
    expect(lido?.campos).toEqual(campos)
    expect(lido?.autor).toBe('')
  })

  it('dá o mesmo preço do outro lado', () => {
    const lido = desempacotar(cafe.nicho, empacotar(cafe.nicho, cafe.campos))!
    const antes = precoDosCampos(cafe.nicho, cafe.campos)
    const depois = precoDosCampos(cafe.nicho, lido.campos)
    expect(antes.ok && depois.ok).toBe(true)
    if (antes.ok && depois.ok) {
      expect(depois.valor.memoria.precoAoCliente.toString()).toBe(
        antes.valor.memoria.precoAoCliente.toString(),
      )
    }
  })

  it('recusa link cortado ou que não é do app', () => {
    const pacote = empacotar(cafe.nicho, cafe.campos)
    expect(desempacotar(cafe.nicho, pacote.slice(0, 20))).toBeNull()
    expect(desempacotar(cafe.nicho, 'nada')).toBeNull()
    const outro = (o: unknown) => btoa(JSON.stringify(o))
    expect(desempacotar(cafe.nicho, outro([1, 2]))).toBeNull()
    expect(desempacotar(cafe.nicho, outro({ v: 2, c: {} }))).toBeNull()
  })

  it('ignora campo desconhecido, valor que não é texto e texto comprido demais', () => {
    const pacote = btoa(
      JSON.stringify({
        v: 1,
        c: { produto: 'Cafe', lucro: 15, imposto: 'x'.repeat(500), __proto__x: '1', hack: '1' },
        i: [null, { nome: 'Batata', preco: 3, extra: '1' }],
        n: 42,
      }),
    )
    const lido = desempacotar(cafe.nicho, pacote)!
    expect(lido.campos.produto).toBe('Cafe')
    expect(lido.campos.lucro).toBe('')
    expect(lido.campos.imposto).toBe('')
    expect(lido.campos).not.toHaveProperty('hack')
    expect(lido.campos.itens.map((i) => [i.nome, i.preco])).toEqual([
      ['', ''],
      ['Batata', ''],
    ])
    expect(lido.autor).toBe('')
  })

  it('o mesmo link abre sempre a mesma simulação', () => {
    const p = empacotar(cafe.nicho, cafe.campos)
    expect(idDoPacote(cafe.nicho, p)).toBe(idDoPacote(cafe.nicho, p))
    expect(idDoPacote(cafe.nicho, p)).not.toBe(idDoPacote(cafe.nicho, `${p}x`))
    expect(idDoPacote(cafe.nicho, p)).toMatch(/^recebida-[0-9a-f]{16}$/)
  })
})

describe('resumo para o professor', () => {
  it('traz o preço, as partes e quem fez', () => {
    const r = precoDosCampos(cafe.nicho, cafe.campos)
    if (!r.ok) throw new Error('o caso do café deveria ter preço')
    const texto = resumoDaSimulacao(cafe.nicho, cafe.campos, r.valor.memoria, 'Ana')
    expect(texto).toContain('*Café 500 g* (Comércio)')
    expect(texto).toContain('Feita por Ana')
    expect(texto).toMatch(/Preço de venda: \*R\$\s26,92\*/)
    expect(texto).toContain('Lucro:')
    expect(texto).toContain('Margem de lucro: 15% sobre o preço')
  })

  it('sem nome, não tem a linha de autor', () => {
    const r = precoDosCampos(cafe.nicho, cafe.campos)
    if (!r.ok) throw new Error('o caso do café deveria ter preço')
    expect(resumoDaSimulacao(cafe.nicho, cafe.campos, r.valor.memoria)).not.toContain('Feita por')
  })
})
