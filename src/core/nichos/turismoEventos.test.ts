import { describe, expect, it } from 'vitest'

import {
  baseDaDiaria,
  baseDaVaga,
  type BasePreco,
  custoFixoPorDiaria,
  custoFixoPorVaga,
  Decimal,
  diariasVendidas,
  type EntradaDiaria,
  type EntradaVaga,
  formarPreco,
  type Resultado,
  vagasParaEmpatar,
} from '../index'

function formar(base: Resultado<BasePreco>, lucro: number) {
  if (!base.ok) throw new Error(base.erros.map((e) => e.mensagem).join(' '))
  const r = formarPreco({ ...base.valor, lucro })
  if (!r.ok) throw new Error(r.erros[0]?.mensagem)
  return r.valor.memoria
}
const campos = (r: Resultado<unknown>) => (r.ok ? [] : r.erros.map((e) => e.campo))

const diaria: EntradaDiaria = {
  hospedes: 3,
  porHospede: 14.5,
  doQuarto: 22,
  imposto: 0.06,
  taxaCartao: 0.03,
  rateio: { metodo: 'valor', valor: 62.5 },
}
const vaga: EntradaVaga = {
  participantes: 16,
  transporte: 720,
  equipe: 280,
  porPessoa: 18,
  imposto: 0.06,
  comissao: 0.1,
  rateio: { metodo: 'valor', valor: 12.5 },
}

// Valores calculados fora do motor.
describe('gabarito do turismo', () => {
  it('G18: diária, 3 hóspedes, 40% de ocupação', () => {
    // 15 quartos × 30 × 40% = 180 diárias; 11.250 ÷ 180 = 62,50
    const hospedagem = { quartos: 15, diasMes: 30, ocupacao: 0.4 }
    const n = diariasVendidas(hospedagem)
    expect(n.ok && n.valor.toString()).toBe('180')
    const fixo = custoFixoPorDiaria(11250, hospedagem)
    expect(fixo.ok && fixo.valor.toFixed(2)).toBe('62.50')
    // (43,50 + 22 + 62,50) ÷ (1 − 0,31) = 128 ÷ 0,69
    const m = formar(baseDaDiaria(diaria), 0.22)
    expect(m.custoDireto.toFixed(2)).toBe('65.50')
    expect(m.precoAoCliente.toFixed(2)).toBe('185.51')
  })
  it('G19: vaga, grupo de 16', () => {
    const fixo = custoFixoPorVaga(2000, 10, 16)
    expect(fixo.ok && fixo.valor.toFixed(2)).toBe('12.50')
    // (45 + 17,50 + 18 + 12,50) ÷ (1 − 0,34) = 93 ÷ 0,66
    const m = formar(baseDaVaga(vaga), 0.18)
    expect(m.linhas.map((l) => `${l.rotulo} ${l.valor.toFixed(2)}`)).toEqual([
      'Transporte do grupo 45.00',
      'Guia e equipe 17.50',
      'Gasto com cada participante 18.00',
      'Imposto sobre a venda 8.45',
      'Comissão de quem indica 14.09',
      'Custo fixo 12.50',
      'Lucro 25.37',
    ])
    expect(m.precoAoCliente.toFixed(2)).toBe('140.91')
    // o gasto do grupo não muda com uma pessoa a mais: 140,91 − 18 − 8,45 − 14,09
    expect(m.margemContribuicao.toFixed(2)).toBe('100.37')
    // 1.000 + 16 × 12,50 = 1.200 ÷ 100,37 = 11,96
    expect(vagasParaEmpatar(new Decimal(1200), m)!.toString()).toBe('12')
  })
  it('comissão e taxa fixa do site', () => {
    const m = formar(
      baseDaVaga({ ...vaga, comissao: undefined, canal: { comissao: 0.12, taxaFixa: 2 } }),
      0.18,
    )
    expect(m.precoAoCliente.toFixed(2)).toBe('148.44') // 95 ÷ 0,64
    expect(m.linhas.some((l) => l.rotulo === 'Comissão do site')).toBe(true)
  })
})

describe('o mínimo para empatar', () => {
  it('sem lucro, o mínimo é o próprio grupo, apesar do arredondamento', () => {
    for (let pessoas = 1; pessoas <= 60; pessoas++) {
      const e = { participantes: pessoas, equipe: 1000, porPessoa: 7.77, imposto: 0.07 }
      const m = formar(baseDaVaga({ ...e, rateio: { metodo: 'nenhum' } }), 0)
      const minimo = vagasParaEmpatar(new Decimal(1000), m)!
      expect(minimo.toNumber(), `${pessoas} pessoas`).toBe(pessoas)
    }
  })
  it('sem nada para empatar com o que a vaga deixa, não há número', () => {
    const m = formar(baseDaVaga(vaga), 0.18)
    expect(vagasParaEmpatar(new Decimal(900), { ...m, margemContribuicao: new Decimal(0) })).toBe(
      null,
    )
    expect(vagasParaEmpatar(new Decimal(0), m)!.toString()).toBe('0')
  })
})

describe('aponta o campo errado', () => {
  it('na diária', () => {
    expect(campos(baseDaDiaria({ ...diaria, hospedes: 0, porHospede: '' }))).toEqual([
      'hospedes',
      'por_hospede',
    ])
    expect(campos(baseDaDiaria({ ...diaria, doQuarto: undefined }))).toEqual([])
    const vazia = { quartos: '', diasMes: 0, ocupacao: 0 }
    expect(campos(custoFixoPorDiaria('', vazia))).toEqual([
      'custos_fixos_mes',
      'quartos',
      'dias_abertos',
      'ocupacao',
    ])
    expect(campos(custoFixoPorDiaria('', { quartos: 1, diasMes: 30, ocupacao: 1 }))).toEqual([
      'custos_fixos_mes',
    ])
    expect(campos(diariasVendidas({ quartos: 1, diasMes: 30, ocupacao: 1.2 }))).toEqual([
      'ocupacao',
    ])
  })
  it('na vaga', () => {
    expect(campos(baseDaVaga({ ...vaga, participantes: 0 }))).toEqual(['participantes'])
    expect(campos(baseDaVaga({ ...vaga, espaco: -1, equipe: 'x' }))).toEqual(['equipe', 'espaco'])
    expect(campos(custoFixoPorVaga('', 0, ''))).toEqual([
      'custos_fixos_mes',
      'saidas_mes',
      'participantes',
    ])
  })
})
