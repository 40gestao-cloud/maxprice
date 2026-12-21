// Os slides são texto pronto; aqui o motor confere cada número que aparece neles.
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

import {
  analisarPreco,
  baseDoComercio,
  comCustoFixoEmReais,
  Decimal,
  type EntradaComercio,
  formarPreco,
  type Numero,
  pontoDeEquilibrio,
  precoMinimo,
  type Resultado,
} from '../core'
import { porcento, reais } from '../lib/numeros'
import { AULA_COMERCIO } from './comercio'
import { AULAS } from './index'
import { numeroDaParte } from './roteiro'

const valor = <T>(r: Resultado<T>): T => {
  if (!r.ok) throw new Error(r.erros[0]?.mensagem)
  return r.valor
}
/** o texto do slide, com espaço comum para comparar */
const slide = (titulo: string) => {
  const s = AULA_COMERCIO.slides.find((x) => x.titulo.startsWith(titulo))
  if (!s) throw new Error(titulo)
  return JSON.stringify(s).replaceAll('\u00a0', ' ')
}
const rs = (v: Numero) => reais(new Decimal(v)).replace(/\s/g, ' ')

const CAMISETA: EntradaComercio = {
  quantidadeComprada: 40,
  precoUnitario: 32,
  fretePedido: 100,
  embalagem: 1.5,
  imposto: 0.06,
  taxaCartao: 0.04,
  rateio: { metodo: 'faturamento', fracao: 0.15 },
}
const base = valor(baseDoComercio(CAMISETA))
const loja = valor(formarPreco({ ...base, lucro: 0.15 }))
const presa = comCustoFixoEmReais(base, loja.memoria)
const noPreco = (p: number) => valor(analisarPreco(presa, p)).memoria

describe('aula do Comércio', () => {
  it('a camiseta custa R$ 36,00 e sai por R$ 60,00', () => {
    expect(rs(loja.memoria.custoDireto)).toBe('R$ 36,00')
    expect(rs(loja.memoria.preco)).toBe('R$ 60,00')
    expect(rs(loja.memoria.lucro)).toBe('R$ 9,00')
    expect(loja.markupDivisor.toString()).toBe('0.6')
    expect(slide('O preço em três passos')).toContain('R$ 60,00')
  })

  it('as fatias do preço somam 100% e R$ 60,00', () => {
    const s = AULA_COMERCIO.slides.find((x) => x.tipo === 'partes')!
    expect(s.partes.reduce((t, p) => t + p.percentual, 0)).toBe(100)
    for (const p of s.partes)
      expect(p.valor.replace('\u00a0', ' ')).toBe(rs((60 * p.percentual) / 100))
  })

  it('a perda de 5% leva a peça boa a R$ 36,32', () => {
    const { custos } = valor(baseDoComercio({ ...CAMISETA, perda: 0.05 }))
    const compra = custos
      .filter((c) => c.id !== 'embalagem')
      .reduce((t, c) => t + Number(c.valor), 0)
    expect(slide('Quanto a perda')).toContain(rs(compra.toFixed(6)))
  })

  it('somar 40% ao custo deixa só R$ 0,36', () => {
    const errado = noPreco(36 * 1.4)
    expect(rs(errado.lucro)).toBe('R$ 0,36')
    for (const t of ['R$ 50,40', rs(50.4 * 0.1), 'R$ 9,00', 'R$ 0,36']) {
      expect(slide('O erro mais comum')).toContain(t)
    }
  })

  it('margem e markup do mesmo preço', () => {
    expect(porcento(loja.memoria.margemLucro)).toBe('15%')
    expect(slide('Margem e markup')).toContain(porcento(loja.memoria.preco.minus(36).dividedBy(36)))
  })

  it('cada desconto mostra o lucro que sobra', () => {
    const s = slide('Quanto custa dar desconto')
    expect(s).toContain(`Lucro de ${rs(noPreco(54).lucro)}`)
    expect(s).toContain(`Lucro de ${rs(noPreco(51).lucro)}`)
    expect(s).toContain(`Prejuízo de ${rs(noPreco(48).lucro.abs())}`)
    expect(s).toContain(`mínimo é ${rs(valor(precoMinimo(base, loja.memoria)))}`)
  })

  it('no marketplace o preço sobe para R$ 87,50', () => {
    const b = valor(
      baseDoComercio({
        ...CAMISETA,
        taxaCartao: undefined,
        marketplace: { comissao: 0.16, taxaFixa: 6 },
      }),
    )
    const r = valor(formarPreco({ ...b, lucro: 0.15 }))
    expect(r.markupDivisor.toString()).toBe('0.48')
    expect(slide('No marketplace')).toContain(rs(r.memoria.preco))
  })

  it('o ponto de equilíbrio é de 334 vendas', () => {
    const pe = valor(pontoDeEquilibrio(6000, loja.memoria))
    expect(rs(loja.memoria.margemContribuicao)).toBe('R$ 18,00')
    expect(pe.unidades.toString()).toBe('334')
    expect(slide('Quanto vender')).toContain('334 vendas')
  })
})

const caso = (e: EntradaComercio, lucro: number) => {
  const b = valor(baseDoComercio(e))
  const formado = valor(formarPreco({ ...b, lucro }))
  return { b: comCustoFixoEmReais(b, formado.memoria), ...formado }
}
const pct = (fracao: number) => ({ metodo: 'faturamento', fracao }) as const
const ARROZ: EntradaComercio = {
  quantidadeComprada: 50,
  precoUnitario: 21,
  fretePedido: 50,
  imposto: 0.06,
  taxaCartao: 0.02,
  rateio: pct(0.08),
}
const SOM: EntradaComercio = {
  quantidadeComprada: 20,
  precoUnitario: 124,
  fretePedido: 80,
  embalagem: 2,
  imposto: 0.06,
  taxaCartao: 0.04,
  rateio: pct(0.15),
}

describe('as três lojas', () => {
  const arroz = caso(ARROZ, 0.04)
  const som = caso(SOM, 0.1)

  it('custo, preço e lucro do arroz, da camiseta e da caixa de som', () => {
    const custo = slide('O custo nas três lojas')
    const conta = slide('A mesma conta')
    const giro = slide('Lucro pequeno')
    for (const r of [arroz, loja, som]) {
      expect(custo).toContain(rs(r.memoria.custoDireto))
      expect(conta).toContain(rs(r.memoria.preco))
      expect(conta).toContain(r.markupDivisor.toFixed(2).replace('.', ','))
      expect(giro).toContain(rs(r.memoria.lucro))
      expect(slide('O que é lucro')).toContain(rs(r.memoria.preco))
    }
    expect(rs(arroz.memoria.preco)).toBe('R$ 27,50')
    expect(rs(som.memoria.preco)).toBe('R$ 200,00')
    expect(giro).toContain(rs(arroz.memoria.lucro.times(2000)))
    expect(giro).toContain(rs(loja.memoria.lucro.times(150)))
    expect(giro).toContain(rs(som.memoria.lucro.times(30)))
  })

  it('esquecer o frete do arroz vira prejuízo', () => {
    const { memoria } = caso({ ...ARROZ, fretePedido: 0 }, 0.04)
    expect(rs(memoria.preco)).toBe('R$ 26,25')
    // um centavo a menos aqui é o arredondamento das parcelas
    const { lucro } = valor(analisarPreco(arroz.b, memoria.preco)).memoria
    expect(Math.abs(lucro.toNumber() + 0.05)).toBeLessThan(0.011)
  })

  it('a caixa de som com 15% de desconto dá prejuízo', () => {
    const m = valor(analisarPreco(som.b, 170)).memoria
    expect(rs(m.lucro.abs())).toBe('R$ 7,00')
    expect(m.lucro.isNegative()).toBe(true)
    expect(rs(valor(analisarPreco(som.b, 190)).memoria.lucro)).toBe('R$ 11,00')
    expect(slide('Sua vez: o cliente')).toContain('R$ 7,00')
  })

  it('exercícios do caderno e da mochila', () => {
    const caderno = caso(
      { ...ARROZ, quantidadeComprada: 100, precoUnitario: 8, fretePedido: 120, embalagem: 0.3 },
      0.04,
    )
    expect(rs(caderno.memoria.custoDireto)).toBe('R$ 9,50')
    expect(slide('Sua vez: o custo')).toContain('R$ 9,50')
    const mochila = caso(
      {
        quantidadeComprada: 1,
        precoUnitario: 84,
        imposto: 0.06,
        taxaCartao: 0.04,
        rateio: pct(0.2),
      },
      0.14,
    )
    expect(rs(mochila.memoria.preco)).toBe('R$ 150,00')
    expect(rs(mochila.memoria.lucro)).toBe('R$ 21,00')
    expect(slide('Sua vez: o preço')).toContain('R$ 21,00')
  })

  it('mês fraco, concorrente e promoção', () => {
    const fraco = valor(baseDoComercio({ ...CAMISETA, rateio: pct(6000 / 20000) }))
    expect(valor(analisarPreco(fraco, 60)).memoria.lucro.toString()).toBe('0')
    expect(rs(noPreco(52).lucro)).toBe('R$ 1,80')
    expect(slide('Quanto custa dar desconto')).toContain(
      'Igualar o vizinho","R$ 52,00","Lucro de R$ 1,80',
    )
    const deixa = noPreco(54).margemContribuicao
    expect(rs(deixa)).toBe('R$ 12,60')
    const vendas = loja.memoria.margemContribuicao.times(100).dividedBy(deixa).ceil()
    expect(slide('A promoção')).toContain(`"${vendas.toString()}"`)
    expect(slide('A promoção')).toContain(rs(deixa.times(vendas)))
  })
})

describe('todas as aulas', () => {
  it.each(Object.values(AULAS))('$titulo: PPTX em dia, com a fonte, e notas do docente', (aula) => {
    const gerados = JSON.parse(readFileSync('design/aulas/gerados.json', 'utf8'))
    const atual = createHash('sha256').update(JSON.stringify(aula.slides)).digest('hex')
    expect(gerados[aula.arquivo]).toBe(atual)
    // sem a fonte embutida, o PowerPoint troca a Montserrat por outra
    expect(readFileSync(`public/aulas/${aula.arquivo}`).includes('ppt/fonts/')).toBe(true)
    for (const s of aula.slides) {
      if (s.tipo !== 'roteiro') continue
      // cada cartão do roteiro leva a algum slide
      for (const p of s.partes) expect(aula.slides.some((x) => x.parte === p.titulo)).toBe(true)
    }
    for (const s of aula.slides) expect(s.notas.length).toBeGreaterThan(40)
  })

  it.each(Object.values(AULAS))('$titulo: markup e margem têm "Clique aqui"', (aula) => {
    const achar = (titulo: string) => aula.slides.find((s) => s.titulo === titulo)
    const passos = achar('O preço em três passos')
    const erro = achar('O erro mais comum: somar no custo')
    const margem = achar('Margem e markup são diferentes')
    if (passos?.tipo !== 'passos' || erro?.tipo !== 'comparar' || margem?.tipo !== 'comparar')
      throw new Error(aula.titulo)
    const cartoes = [...passos.passos, ...erro.lados, ...margem.lados]
    for (const c of cartoes) {
      expect(c.duvida?.pergunta).toMatch(/\?$/)
      expect(c.duvida?.resposta.length).toBeGreaterThan(0)
    }
    // na mesma aula, cada pergunta aparece uma vez
    const perguntas = cartoes.map((c) => c.duvida?.pergunta)
    expect(new Set(perguntas).size).toBe(perguntas.length)
  })

  it.each(Object.values(AULAS))('$titulo: as partes vêm na ordem do roteiro', (aula) => {
    // o selo do topo conta "Parte N de 6": a parte de cada slide está no roteiro,
    // e as partes não se misturam nem voltam
    const ordem = aula.slides
      .filter((s) => s.parte)
      .map((s) => numeroDaParte(aula, s.parte!).numero)
    expect(ordem).toEqual([...ordem].sort((x, y) => x - y))
    expect(new Set(ordem).size).toBe(
      numeroDaParte(aula, aula.slides.find((s) => s.parte)!.parte!).total,
    )
  })

  it.each(Object.values(AULAS))('$titulo: as dúvidas comuns não se repetem', (aula) => {
    const duvidas = aula.slides
      .flatMap((s) => [
        ...(s.tipo === 'passos' ? s.passos.map((p) => p.duvida) : []),
        ...(s.tipo === 'comparar' ? s.lados.map((l) => l.duvida) : []),
        ...(s.tipo === 'conta' || s.tipo === 'conceito' ? [s.duvida] : []),
      ])
      .filter((d) => d !== undefined)
    // custo fixo, impostos, margem de contribuição e as de markup e margem
    expect(duvidas.length).toBeGreaterThanOrEqual(10)
    for (const d of duvidas) {
      expect(d.pergunta).toMatch(/^[A-ZÁÉÍÓÚ].*\?$/)
      for (const r of d.resposta) expect(r).toMatch(/[.!?]$/)
    }
    const perguntas = duvidas.map((d) => d.pergunta)
    expect(new Set(perguntas).size).toBe(perguntas.length)
  })
})
