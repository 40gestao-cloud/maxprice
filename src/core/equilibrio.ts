import { centavos, type Decimal, type Numero } from './decimal'
import type { Memoria, Resultado } from './tipos'
import { Leitor } from './validacao'

export type PontoDeEquilibrio = {
  /** vendas no mês, em R$ sem imposto por fora */
  faturamento: Decimal
  /** sempre para cima: não se vende meia unidade */
  unidades: Decimal
}

/** Quanto vender no mês só para pagar os custos fixos. */
export function pontoDeEquilibrio(
  custosFixosMes: Numero,
  memoria: Pick<Memoria, 'margemContribuicao' | 'margemContribuicaoFracao'>,
): Resultado<PontoDeEquilibrio> {
  const leitor = new Leitor()
  const fixos = leitor.valor(custosFixosMes, 'custos_fixos_mes', 'Custos fixos do mês')
  if (!fixos) return { ok: false, erros: leitor.erros }
  const { margemContribuicao, margemContribuicaoFracao } = memoria
  if (margemContribuicao.lessThanOrEqualTo(0)) {
    return {
      ok: false,
      erros: [
        {
          codigo: 'margem_contribuicao_insuficiente',
          mensagem:
            'Cada venda não deixa nada para pagar os custos fixos. Vender mais não resolve: é preciso mudar o preço ou o custo.',
        },
      ],
    }
  }
  return {
    ok: true,
    valor: {
      faturamento: centavos(fixos.dividedBy(margemContribuicaoFracao)),
      unidades: fixos.dividedBy(margemContribuicao).ceil(),
    },
  }
}
