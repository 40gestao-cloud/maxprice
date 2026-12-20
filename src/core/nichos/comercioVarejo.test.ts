import { describe, expect, it } from 'vitest'

import { baseDoComercio, type EntradaComercio } from './comercioVarejo'
import { formarPreco } from '../preco'

const compra: EntradaComercio = {
  quantidadeComprada: 10,
  precoUnitario: 55,
  fretePedido: 50,
  imposto: 0.06,
  taxaCartao: 0.03,
  rateio: { metodo: 'faturamento', fracao: 0.2 },
}
function formar(e: EntradaComercio, lucro: number) {
  const base = baseDoComercio(e)
  if (!base.ok) throw new Error('base inválida')
  const r = formarPreco({ ...base.valor, lucro })
  if (!r.ok) throw new Error('preço inválido')
  return r.valor.memoria
}
const campos = (e: EntradaComercio) => {
  const r = baseDoComercio(e)
  return r.ok ? [] : r.erros.map((x) => x.campo)
}

describe('comércio varejista', () => {
  it('55 + 5 de frete por unidade chega ao G1 do gabarito', () => {
    const m = formar(compra, 0.2)
    expect(m.custoDireto.toFixed(2)).toBe('60.00')
    expect(m.precoAoCliente.toFixed(2)).toBe('117.65')
  })

  it('perda de 10%: 60 ÷ 0,9, e não 60 + 10%', () => {
    const m = formar({ ...compra, perda: 0.1 }, 0.2)
    expect(m.custoDireto.toFixed(2)).toBe('66.67')
    expect(m.precoAoCliente.toFixed(2)).toBe('130.72') // 66,6667 ÷ 0,51
  })

  it('marketplace, comissão e embalagem', () => {
    const m = formar(
      {
        quantidadeComprada: 1,
        precoUnitario: 40,
        embalagem: 2,
        imposto: 0.04,
        comissaoVendedor: 0.05,
        marketplace: { comissao: 0.16, taxaFixa: 6 },
        rateio: { metodo: 'faturamento', fracao: 0.15 },
      },
      0.1,
    )
    // (40 + 2 + 6) ÷ (1 − 4% − 5% − 16% − 15% − 10%) = 48 ÷ 0,50
    expect(m.precoAoCliente.toFixed(2)).toBe('96.00')
    expect(m.linhas.map((l) => `${l.id} ${l.valor.toFixed(2)}`)).toEqual([
      'mercadoria 40.00',
      'embalagem 2.00',
      'marketplace_fixa 6.00',
      'imposto 3.84',
      'comissao 4.80',
      'marketplace 15.36',
      'custo_fixo 14.40',
      'lucro 9.60',
    ])
  })

  it('impostos da compra entram antes da perda, e o frete da entrega é por venda', () => {
    const m = formar({ ...compra, impostosCompra: 100, perda: 0.1, freteVenda: 12 }, 0.2)
    // (55 + 5 + 10) ÷ 0,9 = 77,78
    expect(m.custoDireto.toFixed(2)).toBe('77.78')
    expect(m.linhas.find((l) => l.id === 'frete_venda')?.valor.toFixed(2)).toBe('12.00')
    expect(m.precoAoCliente.toFixed(2)).toBe('176.03') // 89,7778 ÷ 0,51
    expect(campos({ ...compra, impostosCompra: -1 })).toEqual(['impostos_compra'])
  })

  it('aponta o campo errado, e vazio não vira zero', () => {
    expect(
      campos({ ...compra, quantidadeComprada: 0, precoUnitario: '', fretePedido: -1, perda: 2 }),
    ).toEqual(['quantidade_comprada', 'preco_unitario', 'frete_pedido', 'perda'])
    expect(campos({ ...compra, perda: 1 })).toEqual(['perda'])
  })
})
