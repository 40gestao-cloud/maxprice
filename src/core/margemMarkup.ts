// Margem é sobre o PREÇO; markup é sobre o CUSTO.
import { type Decimal, type Numero, UM } from './decimal'
import type { Resultado } from './tipos'
import { Leitor } from './validacao'

export type Acrescimo = { preco: Decimal; margem: Decimal }

/** "Custo + 30%": o preço que sai e a margem que ele dá de verdade. */
export function aplicarAcrescimo(custo: Numero, acrescimo: Numero): Resultado<Acrescimo> {
  const leitor = new Leitor()
  const c = leitor.positivo(custo, 'custo', 'Custo')
  const a = leitor.valor(acrescimo, 'acrescimo', 'Acréscimo') // markup pode passar de 100%
  if (!c || !a) return { ok: false, erros: leitor.erros }
  return {
    ok: true,
    valor: { preco: c.times(UM.plus(a)), margem: a.dividedBy(UM.plus(a)) },
  }
}

/** Quanto somar ao custo para chegar a esta margem (30% de margem = 42,86% de markup). */
export function markupParaMargem(margem: Numero): Resultado<Decimal> {
  const leitor = new Leitor()
  const m = leitor.fracao(margem, 'margem', 'Margem')
  if (!m) return { ok: false, erros: leitor.erros }
  if (m.equals(1)) {
    return {
      ok: false,
      erros: [
        {
          codigo: 'divisor_impossivel',
          campo: 'margem',
          mensagem: 'Margem de 100% só existiria se o custo fosse zero.',
        },
      ],
    }
  }
  return { ok: true, valor: m.dividedBy(UM.minus(m)) }
}
