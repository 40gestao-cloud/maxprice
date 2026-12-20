import { describe, expect, it } from 'vitest'

import {
  baseDaBeleza,
  baseDaGastronomia,
  baseDoServico,
  type BasePreco,
  custoDoInsumo,
  custoHoraEstrutura,
  type EntradaBeleza,
  type EntradaGastronomia,
  type EntradaServico,
  formarPreco,
  horasProdutivas,
  type Resultado,
} from '../index'

function formar(base: Resultado<BasePreco>, lucro: number) {
  if (!base.ok) throw new Error(base.erros.map((e) => e.mensagem).join(' '))
  const r = formarPreco({ ...base.valor, lucro })
  if (!r.ok) throw new Error(r.erros[0]?.mensagem)
  return r.valor.memoria
}
const campos = (r: Resultado<unknown>) => (r.ok ? [] : r.erros.map((e) => e.campo))

const beleza: EntradaBeleza = {
  produtos: [
    { id: 'p1', nome: 'Creme', precoEmbalagem: 60, quantidadeEmbalagem: 500, quantidadeUsada: 100 },
  ],
  minutos: 45,
  maoDeObra: { custoHora: 28, comportamento: 'fixo' },
  imposto: 0.06,
  comissao: 0.15,
  taxaCartao: 0.03,
  rateio: { metodo: 'hora', custoHoraEstrutura: 16 },
}
const batata = { id: 'i1', nome: 'Batata', precoUnitario: 6, pesoBruto: 1.25, pesoLiquido: 1 }
const gastronomia: EntradaGastronomia = {
  insumos: [batata],
  rendimento: 5,
  imposto: 0.04,
  rateio: { metodo: 'faturamento', fracao: 0.2 },
}
const servico: EntradaServico = {
  horas: 2,
  maoDeObra: { custoHora: 30, comportamento: 'fixo' },
  material: 15,
  imposto: 0.06,
  taxaCartao: 0.03,
  rateio: { metodo: 'hora', custoHoraEstrutura: 20 },
}

describe('gabarito dos nichos', () => {
  it('G4: serviço, 2 h a 30 e 20, material 15', () => {
    const m = formar(baseDoServico(servico), 0.2)
    expect(m.custoDireto.toFixed(2)).toBe('115.00')
    expect(m.precoAoCliente.toFixed(2)).toBe('161.97')
  })
  it('G6: beleza, 45 min com produto de R$ 12', () => {
    const m = formar(baseDaBeleza(beleza), 0.2)
    expect(m.custoDireto.toFixed(2)).toBe('45.00')
    expect(m.precoAoCliente.toFixed(2)).toBe('80.36')
  })
  it('G7: fator de correção 1,25 e custo de R$ 7,50', () => {
    const r = custoDoInsumo(batata)
    expect(r.ok && r.valor.fatorCorrecao.toString()).toBe('1.25')
    expect(r.ok && r.valor.custo.toFixed(2)).toBe('7.50')
  })
})

describe('gastronomia', () => {
  it('divide a receita pelo rendimento, mas não a embalagem', () => {
    const r = baseDaGastronomia({
      ...gastronomia,
      minutos: 30,
      maoDeObra: { custoHora: 20, comportamento: 'fixo' },
      embalagem: 1,
    })
    // 7,50 ÷ 5 + 10,00 ÷ 5 + 1,00
    expect(
      formar(r, 0.2)
        .linhas.slice(0, 3)
        .map((l) => l.valor.toFixed(2)),
    ).toEqual(['1.50', '2.00', '1.00'])
  })
  it('as porções vendidas pagam pelas que sobram, com o trabalho junto', () => {
    const receita: EntradaGastronomia = {
      ...gastronomia,
      insumos: [{ ...batata, precoUnitario: 9, pesoBruto: 1 }],
      rendimento: 1,
      minutos: 30,
      maoDeObra: { custoHora: 18, comportamento: 'fixo' },
      embalagem: 1,
      perda: 0.1,
    }
    const m = formar(baseDaGastronomia(receita), 0.2)
    // 9 ÷ 0,9 + 9 ÷ 0,9 + 1
    expect(m.linhas.slice(0, 5).map((l) => `${l.rotulo} ${l.valor.toFixed(2)}`)).toEqual([
      'Batata 9.00',
      'Mão de obra 9.00',
      'Sobras 1.00',
      'Trabalho nas sobras 1.00',
      'Embalagem 1.00',
    ])
    expect(campos(baseDaGastronomia({ ...receita, perda: 1 }))).toEqual(['perda'])
    expect(campos(baseDaGastronomia({ ...receita, perda: 2 }))).toEqual(['perda'])
  })
  it('sem peso líquido não há perda', () => {
    const r = custoDoInsumo({ ...batata, pesoLiquido: undefined })
    expect(r.ok && r.valor.fatorCorrecao.toString()).toBe('1')
  })
  it('aponta o campo errado', () => {
    expect(campos(custoDoInsumo({ ...batata, pesoLiquido: 2 }))).toEqual(['i1_liquido'])
    expect(campos(custoDoInsumo({ ...batata, pesoLiquido: 0 }))).toEqual(['i1_liquido'])
    expect(
      campos(
        baseDaGastronomia({
          ...gastronomia,
          insumos: [{ ...batata, precoUnitario: '', pesoBruto: 0 }],
          rendimento: 0,
          maoDeObra: { custoHora: -1, comportamento: 'fixo' },
        }),
      ),
    ).toEqual(['rendimento', 'i1_preco', 'i1_bruto', 'minutos', 'valor_hora'])
  })
})

describe('beleza e serviços', () => {
  it('aponta o campo errado', () => {
    const produto = { ...beleza.produtos[0]!, quantidadeEmbalagem: 0, quantidadeUsada: '' }
    expect(campos(baseDaBeleza({ ...beleza, produtos: [produto], minutos: 0 }))).toEqual([
      'minutos',
      'p1_embalagem',
      'p1_usada',
    ])
    expect(campos(baseDoServico({ ...servico, horas: '' }))).toEqual(['horas'])
  })
  it('na pausa a cadeira custa, o profissional não', () => {
    const r = baseDaBeleza({ ...beleza, produtos: [], minutos: 120, minutosDePausa: 40 })
    // 80 min a 28/h e 120 min a 16/h
    expect(
      formar(r, 0.2)
        .linhas.slice(0, 2)
        .map((l) => l.valor.toFixed(2)),
    ).toEqual(['37.33', '32.00'])
    expect(campos(baseDaBeleza({ ...beleza, minutosDePausa: 45 }))).toEqual(['minutos_pausa'])
    expect(campos(baseDaBeleza({ ...beleza, minutosDePausa: '' }))).toEqual(['minutos_pausa'])
  })
  it('parceiro: a parte dele não paga imposto do salão', () => {
    const e = { ...beleza, parceiro: true, comissao: 0.4 }
    const m = formar(baseDaBeleza(e), 0.2)
    // imposto de 6% × 60% = 3,6%
    expect(m.linhas.find((l) => l.id === 'imposto')?.valor.toString()).toBe(
      m.preco.times(0.036).toDecimalPlaces(2).toString(),
    )
    expect(m.linhas.find((l) => l.id === 'comissao')?.rotulo).toBe('Parte do parceiro')
    expect(campos(baseDaBeleza({ ...e, imposto: 2, comissao: 2 }))).toEqual(['imposto', 'comissao'])
    expect(campos(baseDaBeleza({ ...e, comissao: undefined }))).toEqual([])
  })
  it('sem mão de obra informada e com rateio por faturamento', () => {
    const r = baseDoServico({
      horas: 1,
      deslocamento: 50,
      imposto: 0.1,
      rateio: { metodo: 'faturamento', fracao: 0.2 },
    })
    expect(formar(r, 0.2).precoAoCliente.toFixed(2)).toBe('100.00') // 50 ÷ 0,5
  })
})

describe('horas produtivas', () => {
  const jornada = { pessoas: 2, horasDia: 8, diasMes: 22, aproveitamento: 0.625 }
  it('352 h de jornada viram 220 h vendidas, e a hora custa R$ 20', () => {
    const h = horasProdutivas(jornada)
    expect(h.ok && h.valor.toString()).toBe('220')
    const c = custoHoraEstrutura(4400, jornada)
    expect(c.ok && c.valor.toString()).toBe('20')
  })
  it('recusa jornada zerada ou incompleta', () => {
    expect(campos(horasProdutivas({ ...jornada, aproveitamento: 0 }))).toEqual(['aproveitamento'])
    expect(campos(custoHoraEstrutura('', { ...jornada, pessoas: '' }))).toEqual([
      'custos_fixos_mes',
      'pessoas',
    ])
    expect(campos(custoHoraEstrutura('', jornada))).toEqual(['custos_fixos_mes'])
  })
})
