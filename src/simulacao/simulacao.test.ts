import { describe, expect, it } from 'vitest'

import { formarPreco } from '../core'
import { CAMPOS_INICIAIS, type Campos } from './campos'
import { entradaDosCampos, errosDaEtapa, parcialDe, primeiraEtapaComErro } from './interpretar'

// O G1 do gabarito, digitado na tela
const g1: Campos = {
  ...CAMPOS_INICIAIS,
  quantidade_comprada: '10',
  preco_unitario: '55,00',
  frete_pedido: '50',
  custos_fixos_mes: '6.000',
  faturamento_mes: '30.000,00',
  imposto: '6',
  cartao: '3%',
  lucro: '20',
}
function preco(c: Campos) {
  const e = entradaDosCampos('comercio_varejo', c)
  if (!e.ok) throw new Error(e.erros[0]?.mensagem)
  const r = formarPreco(e.valor)
  if (!r.ok) throw new Error(r.erros[0]?.mensagem)
  return r.valor.memoria.precoAoCliente.toFixed(2)
}

describe('do formulário ao preço', () => {
  it('G1 digitado na tela dá R$ 117,65', () => {
    expect(primeiraEtapaComErro('comercio_varejo', g1)).toBe(-1)
    expect(preco(g1)).toBe('117.65')
  })
  it('MEI não leva imposto no preço, e campo escondido não entra na conta', () => {
    expect(preco({ ...g1, regime: 'mei' })).toBe('105.26') // 60 ÷ 0,57
    expect(preco({ ...g1, marketplace: '16', marketplace_fixa: '6' })).toBe('117.65')
  })
  it('Simples usa a alíquota efetiva', () => {
    const simples = {
      ...g1,
      regime: 'simples',
      rbt12: '500.000',
      aliquota_nominal: '9,5',
      parcela_a_deduzir: '13.860',
    }
    expect(preco(simples)).toBe('119.35') // 60 ÷ 0,50272 = 119,3507
  })
})

describe('erros por etapa', () => {
  it('em branco aponta só os obrigatórios', () => {
    expect(Object.keys(errosDaEtapa('comercio_varejo', 0, CAMPOS_INICIAIS))).toEqual([
      'preco_unitario',
    ])
    expect(Object.keys(errosDaEtapa('comercio_varejo', 1, CAMPOS_INICIAIS))).toEqual([
      'custos_fixos_mes',
      'faturamento_mes',
    ])
    expect(Object.keys(errosDaEtapa('comercio_varejo', 2, CAMPOS_INICIAIS))).toEqual(['imposto'])
    expect(Object.keys(errosDaEtapa('comercio_varejo', 3, CAMPOS_INICIAIS))).toEqual(['lucro'])
    expect(primeiraEtapaComErro('comercio_varejo', CAMPOS_INICIAIS)).toBe(0)
  })
  it('opcional errado também é apontado', () => {
    expect(errosDaEtapa('comercio_varejo', 0, { ...g1, frete_pedido: 'abc' }).frete_pedido).toMatch(
      /número/,
    )
    expect(errosDaEtapa('comercio_varejo', 0, { ...g1, perda: '100' }).perda).toMatch(/100%/)
    expect(errosDaEtapa('comercio_varejo', 2, { ...g1, cartao: '130' }).cartao).toMatch(
      /entre 0% e 100%/,
    )
  })
  it('custo fixo maior que o faturamento e faixa errada do Simples', () => {
    expect(
      errosDaEtapa('comercio_varejo', 1, { ...g1, faturamento_mes: '5000' }).faturamento_mes,
    ).toBeTruthy()
    const faixa = { regime: 'simples', aliquota_nominal: '9,5', parcela_a_deduzir: '13860' }
    expect(
      errosDaEtapa('comercio_varejo', 2, { ...g1, ...faixa, rbt12: '1000' }).rbt12,
    ).toBeTruthy()
  })
})

describe('parcial', () => {
  it('soma o que já existe e ignora o que falta', () => {
    const vazio = parcialDe('comercio_varejo', CAMPOS_INICIAIS)
    expect(vazio.custo).toBeNull()
    expect(vazio.percentuais.toString()).toBe('0')
    const cheio = parcialDe('comercio_varejo', g1)
    expect(cheio.custo?.toString()).toBe('60')
    expect(cheio.percentuais.toString()).toBe('0.49')
  })
})
