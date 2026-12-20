import { describe, expect, it } from 'vitest'

import { casoPorId } from '../casos/casos'
import { custosFixosDoMes, precoDosCampos } from '../simulacao/interpretar'
import { compararLados, conclusao, type Lado } from './comparar'

const cafe = casoPorId('cafe')!

const ladoCom = (mudanca: Partial<typeof cafe.campos>): Lado => {
  const campos = { ...cafe.campos, ...mudanca }
  const r = precoDosCampos(cafe.nicho, campos)
  if (!r.ok) throw new Error('o café deveria ter preço')
  return { memoria: r.valor.memoria, custosFixos: custosFixosDoMes(cafe.nicho, campos) }
}

describe('comparar cenários', () => {
  const a = ladoCom({})
  const b = ladoCom({ lucro: '20' })

  it('mostra a diferença e quem está melhor em cada linha', () => {
    const linhas = compararLados(a, b)
    const por = (rotulo: string) => linhas.find((l) => l.rotulo === rotulo)!
    expect(por('Preço ao cliente').melhor).toBeNull()
    expect(por('Preço ao cliente').diferenca).toMatch(/^\+R\$/)
    expect(por('Lucro por venda').melhor).toBe('b')
    expect(por('Margem de lucro')).toMatchObject({ a: '15%', b: '20%', diferenca: '+5%' })
    // mais imposto e taxa em reais com o preço maior: pior para o negócio
    expect(por('Impostos e taxas').melhor).toBe('a')
    // o custo da mercadoria não muda com o lucro
    expect(por('Custo')).toMatchObject({ diferenca: null, melhor: null })
  })

  it('com custo fixo do mês, compara as vendas para empatar', () => {
    const linha = compararLados(a, b).find((l) => l.rotulo === 'Vendas no mês para empatar')
    expect(linha).toBeDefined()
    expect(linha!.melhor).toBe('b')
  })

  it('sem custo fixo do mês, não inventa o empate', () => {
    const semFixo = { ...a, custosFixos: null }
    expect(compararLados(semFixo, b).map((l) => l.rotulo)).not.toContain(
      'Vendas no mês para empatar',
    )
  })

  it('resume em uma frase', () => {
    expect(conclusao(a.memoria, b.memoria)).toMatch(
      /^No segundo cenário, o preço sobe R\$\s[\d,]+ e o lucro de cada venda aumenta R\$\s[\d,]+\.$/,
    )
    expect(conclusao(b.memoria, a.memoria)).toMatch(/o preço cai .* diminui/)
    expect(conclusao(a.memoria, a.memoria)).toBe(
      'O preço é o mesmo e o lucro de cada venda não muda.',
    )
  })
})
