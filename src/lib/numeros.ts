// Números do jeito que se escreve no Brasil, na entrada e na tela.
import { Decimal } from '../core'

/**
 * "1.234,56" → "1234.56". Devolve null quando não dá para entender.
 * Sem vírgula, ponto seguido de 3 algarismos é milhar ("1.500" = mil e quinhentos);
 * "0.125" e "1.5" são decimais. Sem nada antes da vírgula ou do ponto, é zero: ",5" = 0,5.
 */
export function lerBR(texto: string): string | null {
  const t = texto.replace(/R\$|%|\s/g, '')
  if (/^-?\d+(,\d+)?$/.test(t)) return t.replace(',', '.')
  if (/^-?[1-9]\d{0,2}(\.\d{3})+(,\d+)?$/.test(t)) return t.replaceAll('.', '').replace(',', '.')
  if (/^-?\d+\.\d+$/.test(t)) return t
  if (/^[.,]\d+$/.test(t)) return `0.${t.slice(1)}`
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

/** De um milhão para cima: no celular, as tabelas usam letra menor para caber na tela. */
export const ehValorLongo = (valor: Decimal) => valor.abs().greaterThanOrEqualTo(1_000_000)

/**
 * O custo com as casas que bastam para "custo ÷ divisor" dar o preço na calculadora
 * do aluno: em centavos quando ele é exato, mais casas só quando fazem falta.
 */
export function custoDaConta(custo: Decimal, divisor: Decimal): string {
  const visto = divisor.toDecimalPlaces(6)
  const preco = custo.dividedBy(divisor).toFixed(2)
  const casas = [2, 4, 6].find(
    (n) =>
      (n > 2 || custo.equals(custo.toDecimalPlaces(2))) &&
      custo.toDecimalPlaces(n).dividedBy(visto).toFixed(2) === preco,
  )
  return reais(custo, casas ?? 6)
}

/** Até `casas` casas, sem zeros sobrando: 0,51 · 0,44272 */
export const enxuto = (valor: Decimal, casas: number): string => {
  const v = valor.toDecimalPlaces(casas)
  return decimalBR(v, v.decimalPlaces())
}

/**
 * Enquanto a pessoa digita um valor em reais: só algarismos e uma vírgula,
 * com o ponto de milhar posto pelo app e no máximo dois centavos.
 * "45000" → "45.000" · "45000,5" → "45.000,5" · ",5" → "0,5"
 * Os pontos que chegam aqui são os de milhar já postos, por isso saem:
 * o ponto que a pessoa digita vira vírgula antes (ver useCampoDeReais).
 */
export function digitarReais(texto: string): string {
  const limpo = texto.replace(/[^\d,]/g, '')
  const virgula = limpo.indexOf(',')
  let inteiro = (virgula < 0 ? limpo : limpo.slice(0, virgula)).replace(/^0+(?=\d)/, '')
  const centavos =
    virgula < 0
      ? null
      : limpo
          .slice(virgula + 1)
          .replaceAll(',', '')
          .slice(0, 2)
  if (centavos !== null && inteiro === '') inteiro = '0'
  return `${milhares(inteiro)}${centavos === null ? '' : `,${centavos}`}`
}

/** Até R$ 999.999.999,99: mais que isso é engano de digitação, e não cabe na tela. */
const MAXIMO_DE_ALGARISMOS = 9
export const algarismosInteiros = (texto: string) =>
  (texto.split(',')[0] ?? '').replace(/\D/g, '').length
export const cabeEmReais = (texto: string) => algarismosInteiros(texto) <= MAXIMO_DE_ALGARISMOS

/** Ao sair do campo: "45.000" → "45.000,00". Texto que não é número fica como está, para o erro aparecer. */
export function completarReais(texto: string): string {
  // "12," é quem parou de digitar depois da vírgula
  const lido = lerBR(texto.replace(/,$/, ''))
  if (texto.trim() === '' || lido === null || lido.startsWith('-')) return texto
  return decimalBR(new Decimal(lido), 2)
}

/**
 * Valor salvo antes desta formatação, como "12.5",
 * no jeito de digitar: lido como o app lê, e não com os pontos jogados fora.
 */
export function paraDigitarReais(texto: string): string {
  const lido = lerBR(texto)
  if (lido === null || lido.startsWith('-')) return digitarReais(texto)
  return digitarReais(lido.replace('.', ','))
}

/**
 * O valor que a pessoa colou, no jeito de digitar. Vem escrito de qualquer jeito:
 * "45000.50", "R$ 1.234,56", "12,50/kg" ou "1,234.56", como nas planilhas em inglês.
 * null quando não é um valor que o campo aceite ("-50", "1e3"): jogar fora o que
 * sobra daria outro número sem a pessoa perceber.
 */
export function lerColado(texto: string): string | null {
  // dois números, como duas células da planilha, não são um só; "1 234,56" é
  if (/\d\s+\d/.test(texto) && !/^\D*\d{1,3}([^\S\t\r\n]\d{3})+(,\d+)?\D*$/.test(texto)) return null
  const t = texto.replace(/R\$|\s/g, '').replace(/\D+$/, '')
  const emIngles = /^[1-9]\d{0,2}((,\d{3})+\.\d+|(,\d{3}){2,})$/.test(t)
  const lido = lerBR(emIngles ? t.replaceAll(',', '') : t)
  if (lido === null || lido.startsWith('-')) return null
  return digitarReais(lido.replace('.', ','))
}

/** Quantos algarismos e vírgulas há antes da posição: é isso que o cursor guarda. */
export const marcasAntes = (texto: string, posicao: number) =>
  texto.slice(0, posicao).replace(/[^\d,]/g, '').length

/** A posição logo depois da n-ésima marca (algarismo ou vírgula). */
export function posicaoDaMarca(texto: string, marcas: number): number {
  if (marcas <= 0) return 0
  let vistas = 0
  for (let i = 0; i < texto.length; i++) {
    if (/[\d,]/.test(texto[i]!) && ++vistas === marcas) return i + 1
  }
  return texto.length
}

/** 0,2308 → "23,08%" */
export const porcento = (fracao: Decimal, casas = 2): string =>
  `${enxuto(fracao.times(100), casas)}%`
