import { describe, expect, it } from 'vitest'

import { Decimal } from '../core'
import { lerBR } from '../lib/numeros'
import { CASOS, casoPorId } from './casos'
import { passosDoCaso } from './diagnostico'
import { casoDoTreino, casoSorteado, lerSemente, novaSemente, servePraTreino } from './variar'

const SEMENTES = Array.from({ length: 150 }, (_, i) => 1000 + i * 59)

describe('explicação do preço', () => {
  // no 2652, o custo do vestido precisa de mais de quatro casas
  const amostra = [undefined, 2652, ...SEMENTES.filter((_, i) => i % 6 === 0)]
  // um teste por caso: num só, a lista grande estoura o tempo com a cobertura ligada
  it.each(CASOS)('$id: a divisão escrita na tela bate com o preço', (caso) => {
    for (const semente of amostra) {
      const c = casoSorteado(caso, semente)
      const preco = passosDoCaso(c.nicho, c.campos)[3]!
      const [, custo, divisor] = /^R\$\s([\d.,]+) ÷ ([\d,]+) = /.exec(preco.explicacao)!
      const conta = new Decimal(lerBR(custo!)!).dividedBy(lerBR(divisor!)!)
      expect(conta.toFixed(2), `semente ${semente}`).toBe(preco.certo.toFixed(2))
    }
  })
})

/** O que define o tema do caso e não pode mudar no sorteio. */
const ESTRUTURA = [
  'quantidade_comprada',
  'rendimento',
  'minutos',
  'minutos_pausa',
  'horas',
  'mao_metodo',
  'mao_tipo',
  'metodo_fixo',
  'pessoas',
  'horas_dia',
  'dias_mes',
  'aproveitamento',
  'regime',
  'canal',
  'imposto_por_fora',
  'reserva',
  'hospedes',
  'participantes',
  'quartos',
  'dias_abertos',
  'ocupacao',
  'saidas_mes',
] as const

/** Os campos que o sorteio muda. */
const SORTEADOS = [
  'preco_unitario',
  'frete_pedido',
  'impostos_compra',
  'embalagem',
  'material',
  'deslocamento',
  'marketplace_fixa',
  'frete_venda',
  'por_hospede',
  'do_quarto',
  'por_pessoa',
  'transporte',
  'equipe',
  'espaco',
  'fixo_por_venda',
  'valor_hora',
  'hora_estrutura',
  'custos_fixos_mes',
  'faturamento_mes',
  'perda',
  'custo_fixo',
  'imposto',
  'cartao',
  'comissao',
  'marketplace',
  'lucro',
] as const

describe('semente no endereço', () => {
  it('aceita só números de 1 a 999.999', () => {
    expect(lerSemente('4821')).toBe(4821)
    expect(lerSemente('1')).toBe(1)
    expect(lerSemente('999999')).toBe(999999)
    for (const t of [undefined, '', '0', '000', '1000000', '12a', '-5', '4,5', ' 12']) {
      expect(lerSemente(t)).toBeUndefined()
    }
  })
  it('a nova é de quatro algarismos e nunca repete a atual', () => {
    const sempreIgual = () => 0.5
    expect(novaSemente(undefined, sempreIgual)).toBe(5500)
    let vez = 0
    const repeteUmaVez = () => (vez++ === 0 ? 0.5 : 0)
    expect(novaSemente(5500, repeteUmaVez)).toBe(1000)
    for (let i = 0; i < 200; i++) {
      const s = novaSemente()
      expect(s).toBeGreaterThanOrEqual(1000)
      expect(s).toBeLessThanOrEqual(9999)
    }
  })
})

describe('casos sorteados', () => {
  it('sem semente, é o caso da lista', () => {
    expect(casoDoTreino('cafe')).toBe(casoPorId('cafe'))
    expect(casoDoTreino('nao-existe', 1234)).toBeUndefined()
  })

  it('os casos da lista também servem para o treino', () => {
    for (const c of CASOS) expect(servePraTreino(c), c.id).toBe(true)
  })

  it.each(CASOS)('$id: a mesma semente dá sempre os mesmos números', (caso) => {
    expect(casoSorteado(caso, 4821)).toEqual(casoSorteado(caso, 4821))
  })

  it.each(CASOS)('$id: todo sorteio serve e muda os números, não o tema', (caso) => {
    const vistos = new Set<string>()
    for (const s of SEMENTES) {
      const sorteado = casoSorteado(caso, s)
      // um sorteio que não serviu volta ao caso, sem semente
      expect(sorteado.semente, `semente ${s}`).toBe(s)
      expect(servePraTreino(sorteado)).toBe(true)
      for (const id of ESTRUTURA) expect(sorteado.campos[id]).toBe(caso.campos[id])
      expect(sorteado.campos.itens.map((i) => [i.nome, i.bruto, i.liquido, i.usada])).toEqual(
        caso.campos.itens.map((i) => [i.nome, i.bruto, i.liquido, i.usada]),
      )
      vistos.add(JSON.stringify(sorteado.campos))
    }
    // praticamente cada aluno com uma conta diferente
    expect(vistos.size).toBeGreaterThan(SEMENTES.length * 0.9)
  })

  it.each(CASOS)('$id: números de enunciado, fáceis de ler', (caso) => {
    for (const s of SEMENTES) {
      const { campos } = casoSorteado(caso, s)
      const valores = [
        ...SORTEADOS.map((id) => [id, campos[id]] as const),
        ...campos.itens.map((i) => [`preço de ${i.nome}`, i.preco] as const),
      ]
      for (const [id, v] of valores) {
        if (v === '') continue
        // tudo continua legível pelo app, com no máximo dois centavos de casa
        const lido = lerBR(v)
        expect(lido, `${id} = ${v}`).not.toBeNull()
        expect((lido!.split('.')[1] ?? '').length).toBeLessThanOrEqual(2)
      }
      for (const id of ['valor_hora', 'hora_estrutura'] as const) {
        if (campos[id]) expect(campos[id]).toMatch(/,00$/)
      }
      if (campos.metodo_fixo === 'mes' && campos.faturamento_mes) {
        // 45.000 ÷ 180.000 = 25%: o percentual do custo fixo sai inteiro
        const pct =
          (Number(lerBR(campos.custos_fixos_mes)) * 100) / Number(lerBR(campos.faturamento_mes))
        expect(Number.isInteger(Math.round(pct * 1e6) / 1e6)).toBe(true)
      }
    }
  })
})

describe('um sorteio conferido à mão', () => {
  it('café: custo, percentuais e preço fecham com os dados sorteados', () => {
    const { campos } = casoSorteado(casoPorId('cafe')!, 4821)
    const v = (t: string) => Number(lerBR(t))
    // fora do motor, só com as fórmulas do plano
    const custo = v(campos.preco_unitario) + v(campos.frete_pedido) / v(campos.quantidade_comprada)
    const fixo = (v(campos.custos_fixos_mes) / v(campos.faturamento_mes)) * 100
    const pct = v(campos.imposto) + v(campos.cartao) + fixo + v(campos.lucro)
    const preco = Math.round((custo / (1 - pct / 100)) * 100) / 100
    const [passoCusto, passoPct, , passoPreco] = passosDoCaso('comercio_varejo', campos)
    expect(passoCusto!.certo.toNumber()).toBeCloseTo(custo, 2)
    expect(passoPct!.certo.toNumber()).toBeCloseTo(pct, 6)
    expect(passoPreco!.certo.toNumber()).toBeCloseTo(preco, 2)
  })
})
