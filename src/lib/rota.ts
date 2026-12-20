// Rotas no #: o botão voltar funciona e nenhum endereço depende do servidor.
import { useSyncExternalStore } from 'react'

export type Rota =
  | { tela: 'inicio' }
  | { tela: 'simulacoes' }
  | { tela: 'dados'; id: string; etapa: number }
  | { tela: 'resultado'; id: string }

export function lerRota(hash: string): Rota {
  const [, tela, id, etapa] = hash.replace(/^#/, '').split('/')
  if (tela === 'simulacoes') return { tela }
  if (tela === 'dados' && id) {
    const n = Number(etapa)
    return { tela, id, etapa: n >= 1 && n <= 4 ? Math.floor(n) - 1 : 0 }
  }
  if (tela === 'resultado' && id) return { tela, id }
  return { tela: 'inicio' }
}

export const NOVA = 'nova'
export const enderecos = {
  inicio: '#/',
  simulacoes: '#/simulacoes',
  dados: (id: string, etapa = 0) => `#/dados/${id}/${etapa + 1}`,
  resultado: (id: string) => `#/resultado/${id}`,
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
