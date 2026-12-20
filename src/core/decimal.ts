import DecimalBase from 'decimal.js'

/** Decimal só do motor: 20 dígitos significativos, meio centavo arredonda para cima. */
export const Decimal = DecimalBase.clone({
  precision: 20,
  rounding: DecimalBase.ROUND_HALF_UP,
})
export type Decimal = DecimalBase

/** O que a tela pode mandar para o motor. Textos usam ponto decimal ("117.65"). */
export type Numero = DecimalBase.Value

export const ZERO = new Decimal(0)
export const UM = new Decimal(1)

/** Converte sem lançar erro: vazio, texto inválido, NaN e infinito viram null. */
export function ler(valor: unknown): Decimal | null {
  if (valor === null || valor === undefined || valor === '') return null
  try {
    const d = new Decimal(valor as Numero)
    return d.isFinite() ? d : null
  } catch {
    return null
  }
}

export const centavos = (valor: Decimal): Decimal => valor.toDecimalPlaces(2)

export const somar = (valores: Decimal[]): Decimal => valores.reduce((s, v) => s.plus(v), ZERO)

/**
 * Arredonda cada valor para centavos de modo que a soma das partes seja igual
 * ao total arredondado. Sem isso, dez insumos de R$ 0,004 somariam zero.
 */
export function arredondarFechando(valores: Decimal[]): Decimal[] {
  let acumulado = ZERO
  return valores.map((v) => {
    const antes = centavos(acumulado)
    acumulado = acumulado.plus(v)
    return centavos(acumulado).minus(antes)
  })
}
