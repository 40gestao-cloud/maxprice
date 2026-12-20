// Números do jeito que se escreve no Brasil, na entrada e na tela.
import { Decimal } from '../core'

/**
 * "1.234,56" → "1234.56". Devolve null quando não dá para entender.
 * Sem vírgula, ponto seguido de 3 algarismos é milhar ("1.500" = mil e quinhentos);
 * "0.125" e "1.5" são decimais.
 */
export function lerBR(texto: string): string | null {
  const t = texto.replace(/R\$|%|\s/g, '')
  if (/^-?\d+(,\d+)?$/.test(t)) return t.replace(',', '.')
  if (/^-?[1-9]\d{0,2}(\.\d{3})+(,\d+)?$/.test(t)) return t.replaceAll('.', '').replace(',', '.')
  if (/^-?\d+\.\d+$/.test(t)) return t
  return null
}

const milhares = (inteiro: string) => inteiro.replace(/\B(?=(\d{3})+$)/g, '.')

/** Formata com casas fixas, sem passar pelo número do JavaScript. */
export function decimalBR(valor: Decimal, casas: number): string {
  const [inteiro = '0', fracao] = valor.abs().toFixed(casas).split('.')
  const negativo = valor.isNegative() && !valor.toDecimalPlaces(casas).isZero()
  return `${negativo ? '−' : ''}${milhares(inteiro)}${fracao ? `,${fracao}` : ''}`
}

export function reais(valor: Decimal, casas = 2): string {
  const t = decimalBR(valor, casas)
  return t.startsWith('−') ? `−R$ ${t.slice(1)}` : `R$ ${t}`
}

/** Até `casas` casas, sem zeros sobrando: 0,51 · 0,44272 */
export const enxuto = (valor: Decimal, casas: number): string => {
  const v = valor.toDecimalPlaces(casas)
  return decimalBR(v, v.decimalPlaces())
}

/** 0,2308 → "23,08%" */
export const porcento = (fracao: Decimal, casas = 2): string =>
  `${enxuto(fracao.times(100), casas)}%`
