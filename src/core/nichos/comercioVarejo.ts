// Comércio: transforma a compra de mercadoria nas parcelas do motor.
// Nada de fórmula de preço aqui.
import { type Numero, UM, ZERO } from '../decimal'
import type { BasePreco, DespesaVariavel, ParcelaCusto, Rateio, Resultado } from '../tipos'
import { Leitor } from '../validacao'

export const NICHO_COMERCIO = 'comercio_varejo'

/** Campo opcional ausente = não se aplica. Campo vazio ('') é erro, não zero. */
export type EntradaComercio = {
  quantidadeComprada: Numero
  precoUnitario: Numero
  /** frete do pedido inteiro, dividido pela quantidade */
  fretePedido?: Numero
  /** parte da compra que quebra, vence ou some (fração) */
  perda?: Numero
  /** por unidade vendida */
  embalagem?: Numero
  imposto: Numero
  impostoPorFora?: Numero
  taxaCartao?: Numero
  comissaoVendedor?: Numero
  marketplace?: { comissao: Numero; taxaFixa: Numero }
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
  const perda = e.perda === undefined ? ZERO : leitor.fracao(e.perda, 'perda', 'Perdas')
  if (perda?.equals(1)) {
    leitor.erros.push({
      codigo: 'percentual_invalido',
      campo: 'perda',
      mensagem: 'Perdas: com 100% de perda não sobra nada para vender.',
    })
  }
  if (!quantidade || !unitario || !frete || !perda || leitor.erros.length > 0) {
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
  if (!perda.isZero()) {
    // As unidades vendidas pagam pelas perdidas: com 10% de perda, divide por 0,9
    // (somar 10% ao custo não cobre tudo).
    custos.push({
      id: 'perda',
      rotulo: 'Perdas',
      valor: unitario.plus(fretePorUnidade).times(perda).dividedBy(UM.minus(perda)),
      comportamento: 'variavel',
    })
  }
  if (e.embalagem !== undefined) {
    custos.push({
      id: 'embalagem',
      rotulo: 'Embalagem',
      valor: e.embalagem,
      comportamento: 'variavel',
    })
  }

  const despesasVariaveis: DespesaVariavel[] = [
    { id: 'imposto', rotulo: 'Imposto sobre a venda', fracao: e.imposto, base: 'preco' },
  ]
  if (e.taxaCartao !== undefined) {
    despesasVariaveis.push({
      id: 'cartao',
      rotulo: 'Taxa do cartão',
      fracao: e.taxaCartao,
      base: 'total',
    })
  }
  if (e.comissaoVendedor !== undefined) {
    despesasVariaveis.push({
      id: 'comissao',
      rotulo: 'Comissão do vendedor',
      fracao: e.comissaoVendedor,
      base: 'preco',
    })
  }
  if (e.marketplace) {
    despesasVariaveis.push({
      id: 'marketplace',
      rotulo: 'Comissão do marketplace',
      fracao: e.marketplace.comissao,
      base: 'total',
    })
  }

  return {
    ok: true,
    valor: {
      custos,
      taxasFixas: e.marketplace
        ? [
            {
              id: 'marketplace_fixa',
              rotulo: 'Taxa fixa do marketplace',
              valor: e.marketplace.taxaFixa,
            },
          ]
        : [],
      despesasVariaveis,
      rateio: e.rateio,
      impostoPorFora: e.impostoPorFora,
    },
  }
}
