// Só a fórmula. As tabelas entram na Fase 3, com vigência, fonte e data de conferência.
import { type Decimal, type Numero } from '../decimal'
import type { Resultado } from '../tipos'
import { Leitor } from '../validacao'

export type FaixaSimples = { aliquotaNominal: Numero; parcelaADeduzir: Numero }

/**
 * Alíquota efetiva = (RBT12 × nominal − parcela a deduzir) ÷ RBT12.
 * É ela que vai no preço, nunca a nominal da tabela.
 * RBT12 = receita bruta dos últimos 12 meses.
 */
export function aliquotaEfetiva(rbt12: Numero, faixa: FaixaSimples): Resultado<Decimal> {
  const leitor = new Leitor()
  const receita = leitor.positivo(rbt12, 'rbt12', 'Receita dos últimos 12 meses')
  const nominal = leitor.fracao(faixa.aliquotaNominal, 'aliquota_nominal', 'Alíquota nominal')
  const deduzir = leitor.valor(faixa.parcelaADeduzir, 'parcela_a_deduzir', 'Parcela a deduzir')
  if (!receita || !nominal || !deduzir) return { ok: false, erros: leitor.erros }

  const efetiva = receita.times(nominal).minus(deduzir).dividedBy(receita)
  if (efetiva.isNegative()) {
    return {
      ok: false,
      erros: [
        {
          codigo: 'valor_invalido',
          campo: 'rbt12',
          mensagem:
            'A receita dos últimos 12 meses não combina com esta faixa: a parcela a deduzir ficou maior que o imposto.',
        },
      ],
    }
  }
  return { ok: true, valor: efetiva }
}
