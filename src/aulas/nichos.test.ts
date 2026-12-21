// O motor confere os números das aulas de Gastronomia, Beleza e Serviços.
import { describe, expect, it } from 'vitest'

import {
  analisarPreco,
  baseDaBeleza,
  baseDaGastronomia,
  type BasePreco,
  baseDoServico,
  comCustoFixoEmReais,
  custoDoInsumo,
  custoHoraEstrutura,
  Decimal,
  type EntradaBeleza,
  type EntradaGastronomia,
  type EntradaServico,
  formarPreco,
  horasProdutivas,
  type Numero,
  pontoDeEquilibrio,
  type Resultado,
} from '../core'
import { porcento, reais } from '../lib/numeros'
import { AULA_BELEZA } from './beleza'
import { AULA_GASTRONOMIA } from './gastronomia'
import { AULAS } from './index'
import { AULA_SERVICOS } from './servicos'
import type { Aula, Linha } from './tipos'

const valor = <T>(r: Resultado<T>): T => {
  if (!r.ok) throw new Error(r.erros[0]?.mensagem)
  return r.valor
}
const leitorDe = (aula: Aula) => (titulo: string) => {
  const s = aula.slides.find((x) => x.titulo.startsWith(titulo))
  if (!s) throw new Error(titulo)
  return JSON.stringify(s).replaceAll('\u00a0', ' ')
}
const rs = (v: Numero) => reais(new Decimal(v)).replace(/\s/g, ' ')
const divisor = (d: Decimal) => d.toFixed(2).replace('.', ',')
const formar = (b: BasePreco, lucro: number) => {
  const formado = valor(formarPreco({ ...b, lucro }))
  return { b: comCustoFixoEmReais(b, formado.memoria), ...formado }
}
const noPreco = (b: BasePreco, p: number) => valor(analisarPreco(b, p)).memoria

/** produto, trabalho e material, sem a hora da estrutura que o motor soma ao custo direto */
const custo = (b: BasePreco) => rs(b.custos.reduce((t, c) => t.plus(c.valor), new Decimal(0)))

/** a tabela de desconto mostra o preço e o lucro de cada linha */
function conferirDescontos(texto: string, b: BasePreco, precos: number[]) {
  for (const p of precos) {
    const { lucro } = noPreco(b, p)
    expect(texto).toContain(rs(p))
    expect(texto).toContain(
      lucro.isZero()
        ? 'Sem lucro'
        : `${lucro.isNegative() ? 'Prejuízo' : 'Lucro'} de ${rs(lucro.abs())}`,
    )
  }
}

describe('aula da Gastronomia', () => {
  const slide = leitorDe(AULA_GASTRONOMIA)
  const item = (nome: string, precoUnitario: number, pesoBruto: number) => ({
    id: nome,
    nome,
    precoUnitario,
    pesoBruto,
  })
  const comum = {
    maoDeObra: { custoHora: 24, comportamento: 'variavel' },
    imposto: 0.04,
    taxaCartao: 0.03,
    rateio: { metodo: 'faturamento', fracao: 5400 / 30000 },
  } as const
  const HAMBURGUER: EntradaGastronomia = {
    ...comum,
    insumos: [
      item('pão', 2, 1),
      item('carne', 40, 0.15),
      item('queijo', 50, 0.03),
      { ...item('tomate', 8, 0.075), pesoLiquido: 0.06 },
      item('alface', 20, 0.02),
    ],
    rendimento: 1,
    minutos: 15,
    embalagem: 1.5,
  }
  const hamburguer = formar(valor(baseDaGastronomia(HAMBURGUER)), 0.15)
  const brigadeiro = formar(
    valor(
      baseDaGastronomia({
        ...comum,
        insumos: [item('receita', 18, 1)],
        rendimento: 30,
        minutos: 60,
        embalagem: 0.1,
      }),
    ),
    0.25,
  )
  const lasanha = formar(
    valor(
      baseDaGastronomia({
        ...comum,
        insumos: [item('travessa', 72, 1)],
        rendimento: 8,
        minutos: 80,
      }),
    ),
    0.1,
  )

  it('as três receitas', () => {
    const precos = [hamburguer, brigadeiro, lasanha].map((r) => {
      for (const t of ['O custo nas três', 'A mesma conta']) expect(slide(t)).toContain(custo(r.b))
      expect(slide('A mesma conta')).toContain(divisor(r.markupDivisor))
      expect(slide('A mesma conta')).toContain(rs(r.memoria.preco))
      expect(slide('O que é lucro')).toContain(rs(r.memoria.lucro))
      expect(slide('Lucro pequeno')).toContain(rs(r.memoria.lucro))
      return rs(r.memoria.preco)
    })
    expect(precos).toEqual(['R$ 30,00', 'R$ 3,00', 'R$ 20,00'])
  })

  it('margem e markup do hambúrguer', () => {
    const { preco, lucro } = hamburguer.memoria
    const texto = slide('Margem e markup')
    expect(texto).toContain(`${rs(lucro)} ÷ ${rs(preco)}`)
    expect(texto).toContain(porcento(lucro.dividedBy(preco)))
    expect(texto).toContain(porcento(preco.minus(18).dividedBy(18)))
  })

  it('o tomate tem fator 1,25', () => {
    const t = valor(custoDoInsumo({ ...item('tomate', 8, 1), pesoLiquido: 0.8 }))
    expect(t.fatorCorrecao.toString()).toBe('1.25')
    expect(slide('Quanto custa o tomate')).toContain(rs(t.fatorCorrecao.times(8)))
  })

  it('erro de somar, vezes 3, mão pesada e descontos', () => {
    // o app separa imposto e cartão, e o arredondamento mostra um centavo a menos
    expect(noPreco(hamburguer.b, 18 * 1.4).lucro.toNumber()).toBeCloseTo(0.03, 2)
    expect(slide('O erro mais comum')).toContain('R$ 0,04')
    expect(noPreco(brigadeiro.b, 1.8).lucro.toNumber()).toBeCloseTo(-0.36, 2)
    expect(slide('Ingrediente vezes 3')).toContain('prejuízo de R$ 0,37')
    const pesado = valor(
      baseDaGastronomia({
        ...HAMBURGUER,
        insumos: HAMBURGUER.insumos.map((i) => (i.id === 'carne' ? { ...i, pesoBruto: 0.18 } : i)),
      }),
    )
    expect(slide('A mão pesada')).toContain(`Lucro cai para ${rs(noPreco(pesado, 30).lucro)}`)
    conferirDescontos(slide('Quanto custa dar desconto'), hamburguer.b, [30, 27, 24, 21])
  })

  it('mês fraco, promoção e ponto de equilíbrio', () => {
    const fraco = valor(
      baseDaGastronomia({ ...HAMBURGUER, rateio: { metodo: 'faturamento', fracao: 5400 / 18000 } }),
    )
    expect(slide('E se o movimento')).toContain(`para ${rs(noPreco(fraco, 30).lucro)}`)
    const cheia = hamburguer.memoria.margemContribuicao
    const deixa = noPreco(hamburguer.b, 27).margemContribuicao
    const vendas = cheia.times(100).dividedBy(deixa).ceil()
    for (const t of [rs(cheia), rs(deixa), `"${vendas}"`, rs(deixa.times(vendas))])
      expect(slide('A promoção')).toContain(t)
    const pe = valor(pontoDeEquilibrio(5400, hamburguer.memoria))
    expect(slide('Quanto vender')).toContain(`${pe.unidades} vendas`)
  })

  it('o aplicativo pede outro preço', () => {
    const { taxaCartao: _, ...semCartao } = HAMBURGUER
    const app = formar(
      valor(baseDaGastronomia({ ...semCartao, canal: { comissao: 0.25, taxaFixa: 1 } })),
      0.15,
    )
    expect(slide('No aplicativo')).toContain(rs(app.memoria.preco))
    expect(slide('No aplicativo')).toContain(divisor(app.markupDivisor))
    const semTaxa = valor(
      baseDaGastronomia({ ...semCartao, canal: { comissao: 0.25, taxaFixa: 0 } }),
    )
    expect(slide('O mesmo lanche')).toContain(`prejuízo de ${rs(noPreco(semTaxa, 30).lucro.abs())}`)
  })

  it('exercícios do suco, da coxinha e da festa', () => {
    const suco = valor(
      baseDaGastronomia({
        ...comum,
        insumos: [item('laranja', 4, 0.6)],
        rendimento: 1,
        minutos: 5,
        embalagem: 0.6,
      }),
    )
    expect(slide('Sua vez: o custo')).toContain(custo(suco))
    const pronto = (custo: number) =>
      valor(
        baseDaGastronomia({
          ...comum,
          maoDeObra: undefined,
          insumos: [item('tudo', custo, 1)],
          rendimento: 1,
        }),
      )
    const coxinha = formar(pronto(3.3), 0.2)
    expect(slide('Sua vez: o preço')).toContain(rs(coxinha.memoria.preco))
    expect(slide('Sua vez: o preço')).toContain(rs(coxinha.memoria.lucro))
    expect(slide('Sua vez: a encomenda')).toContain(
      rs(noPreco(formar(pronto(150), 0.25).b, 220).lucro),
    )
  })
})

describe('aula da Beleza', () => {
  const slide = leitorDe(AULA_BELEZA)
  const jornada = { pessoas: 2, horasDia: 8, diasMes: 22, aproveitamento: 0.75 }
  const hora = valor(custoHoraEstrutura(5280, jornada))
  const produto = (
    nome: string,
    precoEmbalagem: number,
    quantidadeEmbalagem = 1,
    quantidadeUsada = 1,
  ) => ({ id: nome, nome, precoEmbalagem, quantidadeEmbalagem, quantidadeUsada })
  const atender = (minutos: number, ...produtos: EntradaBeleza['produtos']) =>
    valor(
      baseDaBeleza({
        produtos,
        minutos,
        maoDeObra: { custoHora: 24, comportamento: 'variavel' },
        imposto: 0.06,
        taxaCartao: 0.04,
        rateio: { metodo: 'hora', custoHoraEstrutura: hora },
      }),
    )
  const PRODUTOS = [
    produto('máscara', 90, 500, 50),
    produto('xampu', 8, 200, 25),
    produto('descartáveis', 40, 20, 1),
  ]
  const hidratacao = formar(atender(60, ...PRODUTOS), 0.2)
  const barba = formar(atender(30, produto('produtos', 6)), 0.2)
  const pele = formar(atender(90, produto('produtos', 24)), 0.15)

  it('a hora da estrutura usa as horas vendidas', () => {
    expect(slide('Quanto custa uma hora')).toContain(`${valor(horasProdutivas(jornada))} horas`)
    expect(slide('Quanto custa uma hora')).toContain(rs(hora))
    const cheia = valor(custoHoraEstrutura(5280, { ...jornada, aproveitamento: 1 }))
    expect(slide('O erro de usar')).toContain(rs(cheia))
    expect(slide('O erro de usar')).toContain(`faltariam ${rs(hora.minus(cheia).times(264))}`)
  })

  it('os três atendimentos', () => {
    const precos = [hidratacao, barba, pele].map((r) => {
      expect(slide('O custo nos três')).toContain(custo(r.b))
      expect(slide('A mesma conta')).toContain(divisor(r.markupDivisor))
      expect(slide('A mesma conta')).toContain(rs(r.memoria.preco))
      expect(slide('O que é lucro')).toContain(rs(r.memoria.lucro))
      expect(slide('Compare o lucro')).toContain(rs(r.memoria.lucro))
      return rs(r.memoria.preco)
    })
    expect(precos).toEqual(['R$ 80,00', 'R$ 40,00', 'R$ 120,00'])
    expect(slide('Compare o lucro')).toContain(rs(pele.memoria.lucro.dividedBy(1.5)))
  })

  it('por comissão, o preço é o mesmo', () => {
    const r = formar(
      valor(
        baseDaBeleza({
          produtos: PRODUTOS,
          minutos: 60,
          imposto: 0.06,
          taxaCartao: 0.04,
          comissao: 0.3,
          rateio: { metodo: 'hora', custoHoraEstrutura: hora },
        }),
      ),
      0.2,
    )
    expect(rs(r.memoria.preco)).toBe('R$ 80,00')
  })

  it('erro de somar, descontos, atraso, pacote e equilíbrio', () => {
    expect(slide('O erro mais comum')).toContain(rs(noPreco(hidratacao.b, 72.8).lucro))
    expect(slide('Margem e markup')).toContain('42,86%')
    expect(((24 / 56) * 100).toFixed(2)).toBe('42.86')
    conferirDescontos(slide('Quanto custa dar desconto'), hidratacao.b, [80, 72, 64, 56])
    const atraso = noPreco(atender(75, ...PRODUTOS), 80)
    expect(slide('Quanto custa um atraso')).toContain(rs(atraso.lucro))
    expect(slide('O pacote')).toContain(rs(noPreco(hidratacao.b, 72).lucro.times(4)))
    const pe = valor(pontoDeEquilibrio(5280, hidratacao.memoria))
    expect(slide('Quanto atender')).toContain(`${pe.unidades} clientes`)
  })

  it('exercícios da sobrancelha, da escova e da oferta', () => {
    const sobrancelha = atender(20, produto('henna', 36, 30), produto('descartáveis', 0.8))
    expect(slide('Sua vez: o custo')).toContain(custo(sobrancelha))
    const escova = formar(atender(45, produto('produtos', 9)), 0.2)
    expect(slide('Sua vez: o preço')).toContain(rs(escova.memoria.preco))
    expect(rs(noPreco(pele.b, 95).lucro)).toBe('−R$ 4,50')
    expect(slide('Sua vez: a cliente')).toContain('R$ 4,50')
  })
})

describe('aula de Serviços', () => {
  const slide = leitorDe(AULA_SERVICOS)
  const jornada = { pessoas: 1, horasDia: 8, diasMes: 20, aproveitamento: 0.75 }
  const hora = valor(custoHoraEstrutura(3600, jornada))
  const servico = (e: Partial<EntradaServico> & { horas: number }) =>
    valor(
      baseDoServico({
        maoDeObra: { custoHora: 40, comportamento: 'variavel' },
        imposto: 0.06,
        taxaCartao: 0.04,
        rateio: { metodo: 'hora', custoHoraEstrutura: hora },
        ...e,
      }),
    )
  const INSTALACAO = { horas: 4, material: 140, deslocamento: 30 }
  const instalacao = formar(servico(INSTALACAO), 0.15)
  const particular = formar(servico({ horas: 1.5 }), 0.2)
  const logotipo = formar(servico({ horas: 10, material: 20 }), 0.18)

  it('a hora de trabalho e a hora da estrutura', () => {
    const horas = valor(horasProdutivas(jornada))
    expect(slide('Quanto vale a sua hora')).toContain(`${horas} horas`)
    expect(slide('Quanto vale a sua hora')).toContain(rs(valor(custoHoraEstrutura(4800, jornada))))
    expect(slide('Quanto custa manter')).toContain(rs(hora))
  })

  it('os três serviços', () => {
    const precos = [instalacao, particular, logotipo].map((r, i) => {
      expect(slide('O custo nos três')).toContain(custo(r.b))
      expect(slide('A mesma conta')).toContain(divisor(r.markupDivisor))
      expect(slide('A mesma conta')).toContain(rs(r.memoria.preco))
      expect(slide('Lucro não é')).toContain(rs(r.memoria.lucro))
      expect(slide('Compare o lucro')).toContain(rs(r.memoria.lucro.dividedBy([4, 1.5, 10][i]!)))
      return rs(r.memoria.preco)
    })
    expect(precos).toEqual(['R$ 600,00', 'R$ 150,00', 'R$ 1.000,00'])
  })

  it('agenda vazia, erro de somar, descontos, alterações e equilíbrio', () => {
    const fraco = servico({
      ...INSTALACAO,
      rateio: { metodo: 'hora', custoHoraEstrutura: 3600 / 80 },
    })
    expect(slide('E se a agenda')).toContain(`para ${rs(noPreco(fraco, 600).lucro)}`)
    expect(slide('O erro mais comum')).toContain(rs(noPreco(instalacao.b, 562.5).lucro))
    conferirDescontos(slide('Quanto custa dar desconto'), instalacao.b, [600, 540, 510, 480])
    const ajustes = noPreco(servico({ horas: 12, material: 20 }), 1000)
    expect(slide('"É só mais')).toContain(rs(ajustes.lucro))
    const pe = valor(pontoDeEquilibrio(3600, instalacao.memoria))
    expect(slide('Quanto vender')).toContain(`${pe.unidades} serviços`)
  })

  it('exercícios da montagem e da oferta', () => {
    const montagem = formar(servico({ horas: 2, material: 8, deslocamento: 12 }), 0.1)
    expect(slide('Sua vez: o custo')).toContain(custo(montagem.b))
    expect(slide('Sua vez: o preço')).toContain(rs(montagem.memoria.preco))
    expect(slide('Sua vez: o preço')).toContain(rs(montagem.memoria.lucro))
    expect(rs(noPreco(particular.b, 110).lucro)).toBe('−R$ 6,00')
    expect(slide('Sua vez: o aluno')).toContain('R$ 6,00')
  })
})

/** "− R$ 1.800,00" vira -1800; textos sem conta viram NaN */
const numero = (t: string) => {
  const limpo = t
    .replace(/R\$|\s|\u00a0|horas|vendas|clientes|serviços/g, '')
    .replaceAll('.', '')
    .replace(',', '.')
    .replace('−', '-')
  return limpo.endsWith('%') ? Number(limpo.slice(0, -1)) / 100 : Number(limpo)
}
const soma = (linhas: Linha[]) => linhas.reduce((t, l) => t + numero(l.valor), 0)

describe('as contas escritas em todas as aulas', () => {
  it.each(Object.values(AULAS))('$titulo: somas e fórmulas fecham', (aula) => {
    for (const s of aula.slides) {
      if (s.tipo === 'conta' && s.linhas.every((l) => l.valor.includes('R$')))
        expect(soma(s.linhas), s.titulo).toBeCloseTo(numero(s.total.valor), 2)
      if (s.tipo === 'partes') {
        const preco = s.partes.reduce((t, p) => t + numero(p.valor), 0)
        expect(s.partes.reduce((t, p) => t + p.percentual, 0)).toBe(100)
        for (const p of s.partes)
          expect(numero(p.valor), p.rotulo).toBeCloseTo((preco * p.percentual) / 100, 2)
      }
      const f = 'formula' in s ? s.formula : undefined
      if (!f) continue
      const [a, b, r] = [f.a, f.b, f.resultado].map((x) => numero(x.valor)) as [
        number,
        number,
        number,
      ]
      const conta = f.sinal === '÷' ? a / b : f.sinal === '×' ? a * b : a + b
      // unidades vendidas arredondam para cima
      const certo = /vendas|clientes|serviços/.test(f.resultado.valor) ? Math.ceil(conta) : conta
      expect(certo, s.titulo).toBeCloseTo(r, 2)
    }
  })
})
