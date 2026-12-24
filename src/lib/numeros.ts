// Números do jeito que se escreve no Brasil, na entrada e na tela.
import { Decimal } from '../core'

/** Espaço no lugar do ponto de milhar: "1 234,56". Quebra de linha e tabulação não valem. */
const MILHAR_COM_ESPACO = /^\D*\d{1,3}([^\S\t\r\n]\d{3})+([.,]\d+)?\D*$/

/** "10 20", ou duas células da planilha: são dois números, e não 1020. */
export const saoDoisNumeros = (texto: string) =>
  /\d\s+\d/.test(texto) && !MILHAR_COM_ESPACO.test(texto)

/**
 * Dois números colados num campo só: ficam à vista como vieram, com "; " entre
 * eles, e a conta aponta o erro.
 */
export const separarNumeros = (texto: string) =>
  texto.replace(/(\d)\s+(?=\d)/g, '$1; ').replace(/\s+/g, ' ')

/**
 * "1.234,56" → "1234.56". Devolve null quando não dá para entender.
 * Sem vírgula, ponto seguido de 3 algarismos é milhar ("1.500" = mil e quinhentos);
 * "0.125" e "1.5" são decimais. Sem nada antes da vírgula ou do ponto, é zero: ",5" = 0,5.
 */
export function lerBR(texto: string): string | null {
  if (saoDoisNumeros(texto)) return null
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
 * As casas que bastam para "custo ÷ divisor" dar o preço na calculadora do aluno:
 * o custo em centavos quando ele é exato e o divisor com até 6 casas; mais só
 * quando fazem falta, como num preço de muitos milhares de reais.
 */
export function contaDaCalculadora(
  custo: Decimal,
  divisor: Decimal,
): { custo: string; casas: number } {
  const preco = custo.dividedBy(divisor).toFixed(2)
  for (const casas of [6, 8, 10, 12]) {
    const visto = divisor.toDecimalPlaces(casas)
    const doCusto = [2, 4, 6, 8].find(
      (n) =>
        (n > 2 || custo.equals(custo.toDecimalPlaces(2))) &&
        custo.toDecimalPlaces(n).dividedBy(visto).toFixed(2) === preco,
    )
    if (doCusto) return { custo: reais(custo, doCusto), casas }
  }
  return { custo: reais(custo, 8), casas: 12 }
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
 * `casas`: um valor colado com casas demais é editado sem perder nenhuma.
 */
export function digitarReais(texto: string, casas = 2): string {
  const limpo = texto.replace(/[^\d,]/g, '')
  const virgula = limpo.indexOf(',')
  let inteiro = (virgula < 0 ? limpo : limpo.slice(0, virgula)).replace(/^0+(?=\d)/, '')
  const centavos =
    virgula < 0
      ? null
      : limpo
          .slice(virgula + 1)
          .replaceAll(',', '')
          .slice(0, casas)
  if (centavos !== null && inteiro === '') inteiro = '0'
  return `${milhares(inteiro)}${centavos === null ? '' : `,${centavos}`}`
}

/** Até R$ 999.999.999,99: mais que isso é engano de digitação, e não cabe na tela. */
const MAXIMO_DE_ALGARISMOS = 9
export const algarismosInteiros = (texto: string) =>
  (texto.split(',')[0] ?? '').replace(/\D/g, '').length
export const cabeEmReais = (texto: string) => algarismosInteiros(texto) <= MAXIMO_DE_ALGARISMOS

/** "5,899": dinheiro só vai até o centavo. "45,500" é 45,50 e serve. */
export function passaDosCentavos(texto: string): boolean {
  const lido = lerBR(texto)
  return lido !== null && new Decimal(lido).decimalPlaces() > 2
}

/** Ao sair do campo: "45.000" → "45.000,00". O que não é número, ou passa dos centavos, fica como está, para o erro aparecer. */
export function completarReais(texto: string): string {
  // "12," é quem parou de digitar depois da vírgula
  const lido = lerBR(texto.replace(/,$/, ''))
  if (texto.trim() === '' || lido === null || lido.startsWith('-')) return texto
  if (passaDosCentavos(texto)) return texto
  return decimalBR(new Decimal(lido), 2)
}

/**
 * Valor salvo antes desta formatação, como "12.5",
 * no jeito de digitar: lido como o app lê, e não com os pontos jogados fora.
 * O que passa dos centavos fica como está: cortar daria outro número.
 */
export function paraDigitarReais(texto: string): string {
  const lido = lerBR(texto)
  if (lido === null || lido.startsWith('-')) return digitarReais(texto)
  return passaDosCentavos(texto) ? texto : digitarReais(lido.replace('.', ','))
}

/**
 * O valor que a pessoa colou, no jeito de digitar. Vem escrito de qualquer jeito:
 * "45000.50", "R$ 1.234,56", "12,50/kg" ou "1,234.56", como nas planilhas em inglês.
 * null quando não é um valor que o campo aceite ("-50", "1e3"): jogar fora o que
 * sobra daria outro número sem a pessoa perceber. Pelo mesmo motivo, "5,899" volta
 * com as três casas, para a conta apontar o erro.
 */
export function lerColado(texto: string): string | null {
  if (saoDoisNumeros(texto)) return null
  const t = texto.replace(/R\$|\s/g, '').replace(/\D+$/, '')
  const emIngles = /^[1-9]\d{0,2}((,\d{3})+\.\d+|(,\d{3}){2,})$/.test(t)
  const lido = lerBR(emIngles ? t.replaceAll(',', '') : t)
  if (lido === null || lido.startsWith('-')) return null
  const comVirgula = lido.replace('.', ',')
  return digitarReais(comVirgula, passaDosCentavos(comVirgula) ? Infinity : 2)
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
