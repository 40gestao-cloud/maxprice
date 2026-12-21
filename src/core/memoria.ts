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

/** Tira um centavo da linha que mais subiu ao arredondar (uma linha zerada nunca subiu). */
function tirarUmCentavo(linhas: LinhaMemoria[], exatos: Decimal[], preco: Decimal) {
  const subiu = linhas.map((l, i) => l.valor.minus(exatos[i]!))
  const maior = subiu.reduce((m, s, i) => (s.greaterThan(subiu[m]!) ? i : m), 0)
  const valor = linhas[maior]!.valor.minus('0.01')
  linhas[maior] = { ...linhas[maior]!, valor, fracaoDoPreco: valor.dividedBy(preco) }
}

/**
 * Divide o preço em parcelas de centavos inteiros. O lucro é o que sobra, e não
 * uma conta à parte: é isso que faz a soma das linhas bater sempre com o preço.
 *
 * Quando a conta sem arredondar empata, um prejuízo de centavo é só arredondamento:
 * ele sai da linha que mais ganhou ao arredondar.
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
  const despesasExatas = base.despesasVariaveis.map((d) =>
    (d.base === 'total' ? precoAoCliente : preco).times(d.fracao),
  )
  const despesas = base.despesasVariaveis.map((d, i) =>
    linha('despesa_variavel', d, centavos(despesasExatas[i]!)),
  )
  const fixoExato = preco.times(base.custoFixo).plus(base.custoFixoEmReais)
  const valorFixo = centavos(fixoExato)
  const fixo = valorFixo.isZero()
    ? []
    : [linha('custo_fixo', { id: 'custo_fixo', rotulo: 'Custo fixo' }, valorFixo)]

  const total = (linhas: LinhaMemoria[]) => somar(linhas.map((l) => l.valor))
  const gastos = [...custos, ...taxas, ...despesas, ...fixo]
  const exatos = [
    ...[...base.custos, ...base.taxasFixas].map((c) => c.valor),
    ...despesasExatas,
    fixoExato,
  ]
  if (centavos(preco.minus(somar(exatos))).greaterThanOrEqualTo(0)) {
    while (total(gastos).greaterThan(preco)) tirarUmCentavo(gastos, exatos, preco)
  }
  const doGrupo = (grupo: GrupoMemoria) => gastos.filter((l) => l.grupo === grupo)
  const custoDireto = total(doGrupo('custo'))
  const custosVariaveis = total(
    doGrupo('custo').filter((_, i) => base.custos[i]!.comportamento === 'variavel'),
  )
  const lucro = preco.minus(total(gastos))
  const margemContribuicao = preco
    .minus(custosVariaveis)
    .minus(total(doGrupo('taxa_fixa')))
    .minus(total(doGrupo('despesa_variavel')))

  return {
    preco,
    impostoPorFora,
    precoAoCliente,
    linhas: [...gastos, linha('lucro', { id: 'lucro', rotulo: 'Lucro' }, lucro)],
    custoDireto,
    lucro,
    margemLucro: lucro.dividedBy(preco),
    margemContribuicao,
    margemContribuicaoFracao: margemContribuicao.dividedBy(preco),
    situacao: lucro.isZero() ? 'equilibrio' : lucro.isNegative() ? 'prejuizo' : 'lucro',
  }
}
