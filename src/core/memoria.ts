import { arredondarFechando, centavos, type Decimal, somar } from './decimal'
import type {
  DespesaVariavel,
  GrupoMemoria,
  LinhaMemoria,
  Memoria,
  ParcelaCusto,
  TaxaFixa,
} from './tipos'

/** A entrada já conferida, com números do motor. */
export type BaseLida = {
  custos: (Omit<ParcelaCusto, 'valor'> & { valor: Decimal })[]
  taxasFixas: (Omit<TaxaFixa, 'valor'> & { valor: Decimal })[]
  despesasVariaveis: (Omit<DespesaVariavel, 'fracao'> & { fracao: Decimal })[]
  /** fração do preço; zero no rateio por hora */
  custoFixo: Decimal
  /** custo fixo já em R$ por venda; zero nos outros rateios */
  custoFixoEmReais: Decimal
  impostoPorFora: Decimal
}

/**
 * Divide o preço em parcelas de centavos inteiros. O lucro é o que sobra, e não
 * uma conta à parte: é isso que faz a soma das linhas bater sempre com o preço.
 */
export function montarMemoria(base: BaseLida, preco: Decimal, impostoPorFora: Decimal): Memoria {
  const precoAoCliente = preco.plus(impostoPorFora)
  const linha = (
    grupo: GrupoMemoria,
    { id, rotulo }: { id: string; rotulo: string },
    valor: Decimal,
  ): LinhaMemoria => ({ grupo, id, rotulo, valor, fracaoDoPreco: valor.dividedBy(preco) })

  const valoresCusto = arredondarFechando(base.custos.map((c) => c.valor))
  const custos = base.custos.map((c, i) => linha('custo', c, valoresCusto[i]!))
  const valoresTaxa = arredondarFechando(base.taxasFixas.map((t) => t.valor))
  const taxas = base.taxasFixas.map((t, i) => linha('taxa_fixa', t, valoresTaxa[i]!))
  const despesas = base.despesasVariaveis.map((d) =>
    linha(
      'despesa_variavel',
      d,
      centavos((d.base === 'total' ? precoAoCliente : preco).times(d.fracao)),
    ),
  )
  const valorFixo = centavos(preco.times(base.custoFixo).plus(base.custoFixoEmReais))
  const fixo = valorFixo.isZero()
    ? []
    : [linha('custo_fixo', { id: 'custo_fixo', rotulo: 'Custo fixo' }, valorFixo)]

  const total = (linhas: LinhaMemoria[]) => somar(linhas.map((l) => l.valor))
  const custoDireto = total(custos)
  const custosVariaveis = total(
    custos.filter((_, i) => base.custos[i]!.comportamento === 'variavel'),
  )
  const lucro = preco.minus(total([...custos, ...taxas, ...despesas, ...fixo]))
  const margemContribuicao = preco.minus(custosVariaveis).minus(total(taxas)).minus(total(despesas))

  return {
    preco,
    impostoPorFora,
    precoAoCliente,
    linhas: [
      ...custos,
      ...taxas,
      ...despesas,
      ...fixo,
      linha('lucro', { id: 'lucro', rotulo: 'Lucro' }, lucro),
    ],
    custoDireto,
    lucro,
    margemLucro: lucro.dividedBy(preco),
    margemContribuicao,
    margemContribuicaoFracao: margemContribuicao.dividedBy(preco),
    situacao: lucro.isZero() ? 'equilibrio' : lucro.isNegative() ? 'prejuizo' : 'lucro',
  }
}
