// Campo de valor em reais que se arruma sozinho: o ponto de milhar aparece
// enquanto a pessoa digita e os centavos completam ao sair ("45000" → "45.000,00").
// O cursor fica no mesmo algarismo, mesmo quando um ponto entra ou sai antes dele.
import {
  type ChangeEvent,
  type ClipboardEvent,
  type RefObject,
  useLayoutEffect,
  useReducer,
  useRef,
} from 'react'

import {
  algarismosInteiros,
  cabeEmReais,
  completarReais,
  digitarReais,
  lerBR,
  lerColado,
  marcasAntes,
  paraDigitarReais,
  passaDosCentavos,
  posicaoDaMarca,
  saoDoisNumeros,
  separarNumeros,
} from '../lib/numeros'

/** O mesmo limite de quem digita nestes campos. */
const MAXIMO_COLADO = 20

const comOColado = (valor: string, inicio: number, fim: number, colado: string) =>
  `${valor.slice(0, inicio)}${colado}${valor.slice(fim)}`.slice(0, MAXIMO_COLADO)

/**
 * Colar num campo de quantidade ou percentual. O navegador tira a quebra de linha,
 * e duas células da planilha ("10" e "20") virariam 1020.
 */
export const aoColarNumero =
  (valor: string, aoMudar: (v: string) => void) => (e: ClipboardEvent<HTMLInputElement>) => {
    const texto = e.clipboardData.getData('text').trim()
    if (!saoDoisNumeros(texto)) return
    e.preventDefault()
    const inicio = e.currentTarget.selectionStart ?? valor.length
    const fim = e.currentTarget.selectionEnd ?? inicio
    aoMudar(comOColado(valor, inicio, fim, separarNumeros(texto)))
  }

export type PropsDeReais = {
  ref: RefObject<HTMLInputElement | null>
  onChange: (e: ChangeEvent<HTMLInputElement>) => void
  onPaste: (e: ClipboardEvent<HTMLInputElement>) => void
  onFocus: () => void
  onBlur: () => void
}

/**
 * O trecho digitado com ponto, no jeito de digitar: um ponto sozinho é a vírgula;
 * um valor inteiro ("45.000", "12.5") é lido como o app lê; o resto (".5") vira vírgula.
 * Teclando um a um, o terceiro algarismo depois do ponto mostra que ele era de milhar.
 */
export function pontoDigitado(trecho: string): string {
  if (trecho.startsWith('.')) return trecho.replaceAll('.', ',')
  const lido = lerBR(trecho)
  return lido === null ? trecho.replaceAll('.', ',') : lido.replace('.', ',')
}

export function useCampoDeReais(valor: string, aoMudar: (v: string) => void): PropsDeReais {
  const ref = useRef<HTMLInputElement>(null)
  const cursor = useRef<number | null>(null)
  const [, redesenhar] = useReducer((n: number) => n + 1, 0)
  // a vírgula à vista veio de um ponto teclado onde caberia um ponto de milhar
  const talvezMilhar = useRef(false)
  // até quantos algarismos a pessoa já separou com ponto: "1.500." continua em "1.500.000"
  const separados = useRef(0)

  // depois de desenhar o valor novo, devolve o cursor para o lugar certo
  useLayoutEffect(() => {
    const el = ref.current
    if (cursor.current === null || !el) return
    if (document.activeElement === el) el.setSelectionRange(cursor.current, cursor.current)
    cursor.current = null
  })

  const esquecerPonto = () => {
    talvezMilhar.current = false
    separados.current = 0
  }

  const trocar = (bruto: string, posicao: number) => {
    const novo = digitarReais(bruto)
    // passou do tamanho: a tecla não entra, como num campo cheio
    if (!cabeEmReais(novo) && novo.length >= valor.length) {
      cursor.current = Math.max(0, posicao - (bruto.length - valor.length))
      return redesenhar()
    }
    cursor.current = posicaoDaMarca(novo, marcasAntes(bruto, posicao))
    aoMudar(novo)
  }

  return {
    ref,
    onChange: (e) => {
      let bruto = e.target.value
      let posicao = e.target.selectionStart ?? bruto.length
      const ev = e.nativeEvent as InputEvent
      // teclado sem vírgula, como o de alguns celulares: o ponto digitado é a vírgula.
      // O trecho pode chegar inteiro num evento só (".5"), pelo corretor ou pelo autocompletar.
      const digitado = ev.inputType?.startsWith('insert') ? (ev.data ?? '') : ''
      const inicio = posicao - digitado.length
      if (digitado.includes('.') && bruto.slice(inicio, posicao) === digitado) {
        const trocado = pontoDigitado(digitado)
        bruto = `${bruto.slice(0, inicio)}${trocado}${bruto.slice(posicao)}`
        // "45.000" vira "45000": o cursor acompanha o trecho, que mudou de tamanho
        posicao = inicio + trocado.length
      }
      if (/[.,]/.test(digitado)) {
        const antes = algarismosInteiros(valor)
        talvezMilhar.current =
          digitado === '.' &&
          bruto === `${valor},` &&
          /^[1-9]/.test(valor) &&
          (antes <= 3 || antes === separados.current)
      } else if (
        talvezMilhar.current &&
        /^\d$/.test(digitado) &&
        bruto === valor + digitado &&
        /,\d{2}$/.test(valor)
      ) {
        // "1.500" teclado: até aqui a tela mostrava "1,50"
        bruto = bruto.replace(/\D/g, '')
        posicao = bruto.length
        talvezMilhar.current = false
        separados.current = bruto.length
      }
      trocar(bruto, posicao)
    },
    onPaste: (e) => {
      const texto = e.clipboardData.getData('text').trim()
      const colado = lerColado(texto)
      e.preventDefault()
      esquecerPonto()
      const el = e.currentTarget
      const inicio = el.selectionStart ?? valor.length
      const fim = el.selectionEnd ?? inicio
      if (colado === null) {
        // não dá para usar: fica à vista como veio, e a conta aponta o erro
        if (texto !== '') aoMudar(comOColado(valor, inicio, fim, separarNumeros(texto)))
        return
      }
      if (passaDosCentavos(colado) && cabeEmReais(colado)) {
        // "5,899": cortar a terceira casa daria outro preço; fica inteiro, e a conta aponta o erro
        return aoMudar(comOColado(valor, inicio, fim, colado))
      }
      trocar(`${valor.slice(0, inicio)}${colado}${valor.slice(fim)}`, inicio + colado.length)
    },
    // valor salvo antes desta formatação ("12.5") passa a ser editado sem mudar de sentido
    onFocus: () => {
      const lido = lerBR(valor)
      if (lido === null || lido.startsWith('-')) return
      const novo = paraDigitarReais(valor)
      if (novo !== valor) aoMudar(novo)
    },
    onBlur: () => {
      esquecerPonto()
      const novo = completarReais(valor)
      if (novo !== valor) aoMudar(novo)
    },
  }
}
