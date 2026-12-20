// Comércio: transforma a compra de mercadoria nas parcelas do motor.
// Nada de fórmula de preço aqui.
import { type Numero, UM, ZERO } from '../decimal'
import type { BasePreco, ParcelaCusto, Rateio, Resultado } from '../tipos'
import { Leitor } from '../validacao'
import { parcelaOpcional, vendaParaBase } from './comum'

/** Campo opcional ausente = não se aplica. Campo vazio ('') é erro, não zero. */
export type EntradaComercio = {
  quantidadeComprada: Numero
  precoUnitario: Numero
  /** frete do pedido inteiro, dividido pela quantidade */
  fretePedido?: Numero
  /** IPI, substituição tributária e diferencial de alíquota do pedido inteiro */
  impostosCompra?: Numero
  /** parte da compra que quebra, vence ou some (fração) */
  perda?: Numero
  /** por unidade vendida */
  embalagem?: Numero
  imposto: Numero
  impostoPorFora?: Numero
  taxaCartao?: Numero
  comissaoVendedor?: Numero
  marketplace?: { comissao: Numero; taxaFixa: Numero }
  /** entrega paga pela loja */
  freteVenda?: Numero
  rateio: Rateio
}

export function baseDoComercio(e: EntradaComercio): Resultado<BasePreco> {
  const leitor = new Leitor()
  const quantidade = leitor.positivo(
    e.quantidadeComprada,
    'quantidade_comprada',
    'Quantidade comprada',
  )
  const unitario = leitor.valor(e.precoUnitario, 'preco_unitario', 'Preço de compra')
  const frete =
    e.fretePedido === undefined ? ZERO : leitor.valor(e.fretePedido, 'frete_pedido', 'Frete')
  const impostos =
    e.impostosCompra === undefined
      ? ZERO
      : leitor.valor(e.impostosCompra, 'impostos_compra', 'Impostos da compra')
  const perda = e.perda === undefined ? ZERO : leitor.fracao(e.perda, 'perda', 'Perdas')
  if (perda?.equals(1)) {
    leitor.erros.push({
      codigo: 'percentual_invalido',
      campo: 'perda',
      mensagem: 'Perdas: com 100% de perda não sobra nada para vender.',
    })
  }
  if (!quantidade || !unitario || !frete || !impostos || !perda || leitor.erros.length > 0) {
    return { ok: false, erros: leitor.erros }
  }

  const custos: ParcelaCusto[] = [
    { id: 'mercadoria', rotulo: 'Mercadoria', valor: unitario, comportamento: 'variavel' },
  ]
  const fretePorUnidade = frete.dividedBy(quantidade)
  if (!frete.isZero()) {
    custos.push({
      id: 'frete',
      rotulo: 'Frete da compra',
      valor: fretePorUnidade,
      comportamento: 'variavel',
    })
  }
  const impostosPorUnidade = impostos.dividedBy(quantidade)
  if (!impostos.isZero()) {
    custos.push({
      id: 'impostos_compra',
      rotulo: 'Impostos da compra',
      valor: impostosPorUnidade,
      comportamento: 'variavel',
    })
  }
  if (!perda.isZero()) {
    // As unidades vendidas pagam pelas perdidas: com 10% de perda, divide por 0,9
    // (somar 10% ao custo não cobre tudo).
    custos.push({
      id: 'perda',
      rotulo: 'Perdas',
      valor: unitario
        .plus(fretePorUnidade)
        .plus(impostosPorUnidade)
        .times(perda)
        .dividedBy(UM.minus(perda)),
      comportamento: 'variavel',
    })
  }
  custos.push(...parcelaOpcional('embalagem', 'Embalagem', e.embalagem))

  return {
    ok: true,
    valor: {
      ...vendaParaBase(
        { ...e, comissao: e.comissaoVendedor, canal: e.marketplace },
        { comissao: 'Comissão do vendedor', canal: 'marketplace' },
      ),
      custos,
    },
  }
}
