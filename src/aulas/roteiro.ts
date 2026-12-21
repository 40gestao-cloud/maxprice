// Em que parte do roteiro um slide está: o selo no topo do slide mostra o número dela.
import type { Aula } from './tipos'

/** Posição da parte no roteiro da aula, contando de 1, e quantas partes há. */
export function numeroDaParte(aula: Aula, parte: string): { numero: number; total: number } {
  const roteiro = aula.slides.find((s) => s.tipo === 'roteiro')
  const partes = roteiro?.tipo === 'roteiro' ? roteiro.partes : []
  const i = partes.findIndex((p) => p.titulo === parte)
  if (i < 0) throw new Error(`A parte "${parte}" não está no roteiro de ${aula.titulo}`)
  return { numero: i + 1, total: partes.length }
}
