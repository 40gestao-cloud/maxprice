import type { Decimal, Numero } from './decimal'
import type { Resultado } from './tipos'
import { Leitor } from './validacao'

/** Parte do faturamento que os custos fixos consomem (rateio por faturamento). */
export function percentualCustoFixo(
  custosFixosMes: Numero,
  faturamentoMes: Numero,
): Resultado<Decimal> {
  const leitor = new Leitor()
  const custos = leitor.valor(custosFixosMes, 'custos_fixos_mes', 'Custos fixos do mês')
  const faturamento = leitor.positivo(faturamentoMes, 'faturamento_mes', 'Faturamento do mês')
  if (!custos || !faturamento) return { ok: false, erros: leitor.erros }
  const fracao = custos.dividedBy(faturamento)
  if (fracao.greaterThanOrEqualTo(1)) {
    return {
      ok: false,
      erros: [
        {
          codigo: 'percentual_invalido',
          campo: 'faturamento_mes',
          mensagem:
            'Faturamento do mês: precisa ser maior que os custos fixos. Do contrário, as vendas não pagam nem os gastos do mês.',
        },
      ],
    }
  }
  return { ok: true, valor: fracao }
}
