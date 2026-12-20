// Rotas no #: o botão voltar funciona e nenhum endereço depende do servidor.
import { useSyncExternalStore } from 'react'

import { lerSemente } from '../casos/variar'
import { ehNicho, type Nicho } from '../simulacao/nichos'

export type Rota =
  | { tela: 'inicio' }
  | { tela: 'simulacoes' }
  | { tela: 'casos' }
  /** com `semente`, o mesmo caso com outros números */
  | { tela: 'treino'; id: string; semente?: number }
  | { tela: 'area'; nicho: Nicho }
  | { tela: 'aula'; nicho: Nicho; slide: number }
  /** cria a simulação e vai para ela; com `caso`, já preenchida */
  | { tela: 'nova'; nicho: Nicho; caso?: string; semente?: number }
  | { tela: 'dados'; id: string; etapa: number }
  | { tela: 'resultado'; id: string }
  /** simulação recebida por link: guarda no aparelho e mostra o preço */
  | { tela: 'abrir'; nicho: Nicho; pacote: string }
  /** duas simulações lado a lado; sem `b`, escolhe com qual comparar */
  | { tela: 'comparar'; a: string; b?: string }
  /** desafio que o professor mandou para a turma */
  | { tela: 'desafio'; nicho: Nicho; pacote: string }

export function lerRota(hash: string): Rota {
  const [, tela, id, etapa, extra] = hash.replace(/^#/, '').split('/')
  if (tela === 'simulacoes') return { tela }
  if (tela === 'treino') {
    if (!id) return { tela: 'casos' }
    const semente = lerSemente(etapa)
    return semente === undefined ? { tela, id } : { tela, id, semente }
  }
  if (tela === 'area' && ehNicho(id)) return { tela, nicho: id }
  if (tela === 'aula' && ehNicho(id)) {
    const n = Number(etapa)
    return { tela, nicho: id, slide: n >= 1 ? Math.floor(n) - 1 : 0 }
  }
  if (tela === 'nova' && ehNicho(id)) {
    const semente = lerSemente(extra)
    return semente === undefined || !etapa
      ? { tela, nicho: id, caso: etapa }
      : { tela, nicho: id, caso: etapa, semente }
  }
  if (tela === 'dados' && id) {
    const n = Number(etapa)
    return { tela, id, etapa: n >= 1 && n <= 4 ? Math.floor(n) - 1 : 0 }
  }
  if (tela === 'resultado' && id) return { tela, id }
  if (tela === 'abrir' && ehNicho(id) && etapa) return { tela, nicho: id, pacote: etapa }
  if (tela === 'desafio' && ehNicho(id) && etapa) return { tela, nicho: id, pacote: etapa }
  if (tela === 'comparar' && id) return etapa ? { tela, a: id, b: etapa } : { tela, a: id }
  return { tela: 'inicio' }
}

export const enderecos = {
  inicio: '#/',
  simulacoes: '#/simulacoes',
  casos: '#/treino',
  treino: (id: string, semente?: number) => `#/treino/${id}${semente ? `/${semente}` : ''}`,
  area: (nicho: Nicho) => `#/area/${nicho}`,
  aula: (nicho: Nicho, slide = 0) => `#/aula/${nicho}/${slide + 1}`,
  nova: (nicho: Nicho, caso?: string, semente?: number) =>
    `#/nova/${nicho}${caso ? `/${caso}${semente ? `/${semente}` : ''}` : ''}`,
  dados: (id: string, etapa = 0) => `#/dados/${id}/${etapa + 1}`,
  resultado: (id: string) => `#/resultado/${id}`,
  comparar: (a: string, b?: string) => `#/comparar/${a}${b ? `/${b}` : ''}`,
}

export const irPara = (endereco: string) => {
  window.location.hash = endereco
}
/** Troca o endereço sem deixar o atual no histórico. */
export const trocarPor = (endereco: string) => {
  window.location.replace(endereco)
}

const assinar = (f: () => void) => {
  window.addEventListener('hashchange', f)
  return () => window.removeEventListener('hashchange', f)
}
export const useHash = () => useSyncExternalStore(assinar, () => window.location.hash)
