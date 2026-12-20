import { type Decimal, ler } from './decimal'
import type { Problema } from './tipos'

/** Lê os campos e junta todos os problemas, para o aluno corrigir de uma vez. */
export class Leitor {
  readonly erros: Problema[] = []

  private numero(valor: unknown, campo: string, rotulo: string): Decimal | null {
    const d = ler(valor)
    if (!d) {
      this.erros.push({
        codigo: 'valor_invalido',
        campo,
        mensagem: `${rotulo}: preencha com um número.`,
      })
    }
    return d
  }

  /** Valor em R$, horas ou quantidade: zero vale, negativo não. */
  valor(valor: unknown, campo: string, rotulo: string): Decimal | null {
    const d = this.numero(valor, campo, rotulo)
    if (d?.isNegative() && !d.isZero()) {
      this.erros.push({
        codigo: 'valor_negativo',
        campo,
        mensagem: `${rotulo}: o valor não pode ser negativo.`,
      })
      return null
    }
    return d
  }

  /** Como `valor`, mas zero também é recusado. */
  positivo(valor: unknown, campo: string, rotulo: string): Decimal | null {
    const d = this.valor(valor, campo, rotulo)
    if (d?.isZero()) {
      this.erros.push({
        codigo: 'valor_invalido',
        campo,
        mensagem: `${rotulo}: o valor precisa ser maior que zero.`,
      })
      return null
    }
    return d
  }

  /** Percentual em fração, de 0 (0%) a 1 (100%). */
  fracao(valor: unknown, campo: string, rotulo: string): Decimal | null {
    const d = this.numero(valor, campo, rotulo)
    if (d && (d.lessThan(0) || d.greaterThan(1))) {
      this.erros.push({
        codigo: 'percentual_invalido',
        campo,
        mensagem: `${rotulo}: o percentual precisa ficar entre 0% e 100%.`,
      })
      return null
    }
    return d
  }
}
