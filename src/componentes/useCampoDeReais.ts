// Campo de valor em reais que se arruma sozinho: o ponto de milhar aparece
// enquanto a pessoa digita e os centavos completam ao sair ("45000" → "45.000,00").
// O cursor fica no mesmo algarismo, mesmo quando um ponto entra ou sai antes dele.
import {
  type ChangeEvent,
  type ClipboardEvent,
  type RefObject,
  useLayoutEffect,
  useRef,
} from 'react'

import {
  completarReais,
  digitarReais,
  lerBR,
  marcasAntes,
  paraDigitarReais,
  posicaoDaMarca,
} from '../lib/numeros'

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
 */
export function pontoDigitado(trecho: string): string {
  if (trecho === '.') return ','
  const lido = lerBR(trecho)
  return lido === null ? trecho.replaceAll('.', ',') : lido.replace('.', ',')
}

export function useCampoDeReais(valor: string, aoMudar: (v: string) => void): PropsDeReais {
  const ref = useRef<HTMLInputElement>(null)
  const cursor = useRef<number | null>(null)

  // depois de desenhar o valor novo, devolve o cursor para o lugar certo
  useLayoutEffect(() => {
    const el = ref.current
    if (cursor.current === null || !el) return
    if (document.activeElement === el) el.setSelectionRange(cursor.current, cursor.current)
    cursor.current = null
  })

  const trocar = (bruto: string, posicao: number) => {
    const novo = digitarReais(bruto)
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
      trocar(bruto, posicao)
    },
    onPaste: (e) => {
      // colado vem escrito de qualquer jeito: "45000.50", "R$ 1.234,56"
      const colado = paraDigitarReais(e.clipboardData.getData('text').trim())
      e.preventDefault()
      const el = e.currentTarget
      const inicio = el.selectionStart ?? valor.length
      const fim = el.selectionEnd ?? inicio
      trocar(`${valor.slice(0, inicio)}${colado}${valor.slice(fim)}`, inicio + colado.length)
    },
    // valor salvo antes desta formatação ("12.5") passa a ser editado sem mudar de sentido
    onFocus: () => {
      if (lerBR(valor) === null) return
      const novo = paraDigitarReais(valor)
      if (novo !== valor) aoMudar(novo)
    },
    onBlur: () => {
      const novo = completarReais(valor)
      if (novo !== valor) aoMudar(novo)
    },
  }
}
