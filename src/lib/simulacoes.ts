// Simulações guardadas no aparelho (IndexedDB), separadas por pessoa.
// Sem login, o dono é "visitante"; o login do portal entra na Fase 4.
import { clear, createStore, del, entries, get, set } from 'idb-keyval'

import { type Campos, camposIniciais } from '../simulacao/campos'
import type { Nicho } from '../simulacao/nichos'

export const VISITANTE = 'visitante'

export type Simulacao = {
  id: string
  dono: string
  nicho: Nicho
  campos: Campos
  criadaEm: number
  atualizadaEm: number
}

const guarda = createStore('maxprice', 'simulacoes')

/** A que acabou de ser aberta: só vai para o aparelho quando a pessoa digita. */
let recemCriada: Simulacao | null = null

export function novaSimulacao(nicho: Nicho, campos = camposIniciais(nicho)): Simulacao {
  const agora = Date.now()
  recemCriada = {
    id: crypto.randomUUID(),
    dono: VISITANTE,
    nicho,
    campos,
    criadaEm: agora,
    atualizadaEm: agora,
  }
  return recemCriada
}

/**
 * Campo criado numa versão nova do app entra com o valor inicial. As simulações
 * antigas só tinham a mão de obra por hora, e continuam assim.
 */
const completar = (s: Simulacao): Simulacao => ({
  ...s,
  campos: Object.assign(camposIniciais(s.nicho), { mao_metodo: 'hora' }, s.campos),
})

export const salvar = (s: Simulacao) => set(s.id, s, guarda)
export const apagar = (id: string) => del(id, guarda)
export const apagarTudo = () => clear(guarda)

export async function abrir(id: string): Promise<Simulacao | null> {
  if (recemCriada?.id === id) {
    const s = recemCriada
    recemCriada = null
    return s
  }
  const s = await get<Simulacao>(id, guarda)
  return s ? completar(s) : null
}

export async function listar(): Promise<Simulacao[]> {
  const todas = await entries<string, Simulacao>(guarda)
  return todas
    .map(([, s]) => completar(s))
    .filter((s) => s.dono === VISITANTE)
    .sort((a, b) => b.atualizadaEm - a.atualizadaEm)
}
