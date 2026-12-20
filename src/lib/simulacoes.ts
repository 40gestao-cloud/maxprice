// Simulações guardadas no aparelho (IndexedDB), separadas por pessoa.
// Sem login, o dono é "visitante"; o login do portal entra na Fase 4.
import { clear, createStore, del, delMany, entries, get, getMany, set, setMany } from 'idb-keyval'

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
  /** quem mandou, quando a simulação chegou por link */
  autor?: string
  /** a simulação de onde esta foi copiada, para comparar as duas */
  base?: string
  /**
   * Código do desafio. Na do professor, ela é o gabarito; na do aluno, é o
   * desafio que ela responde.
   */
  desafio?: string
  /** é a conta certa de um desafio do professor */
  gabarito?: boolean
  /** o enunciado que foi para a turma: na do professor e na resposta do aluno */
  enunciado?: string
}

const guarda = createStore('maxprice', 'simulacoes')

/** A que acabou de ser aberta: só vai para o aparelho quando a pessoa digita. */
let recemCriada: Simulacao | null = null

export function novaSimulacao(
  nicho: Nicho,
  campos = camposIniciais(nicho),
  desafio?: string,
): Simulacao {
  const agora = Date.now()
  recemCriada = {
    id: crypto.randomUUID(),
    dono: VISITANTE,
    nicho,
    campos,
    criadaEm: agora,
    atualizadaEm: agora,
    ...(desafio ? { desafio } : {}),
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

/**
 * Pede ao navegador que não apague as simulações quando faltar espaço. Chrome e
 * Edge decidem sozinhos, sem perguntar; quem recusa só deixa tudo como antes.
 */
let pediuParaGuardar = false
function pedirParaGuardar() {
  if (pediuParaGuardar) return
  pediuParaGuardar = true
  const armazenamento = navigator.storage
  if (!armazenamento?.persist) return
  // o Firefox abre uma pergunta do próprio navegador: lá só pede se já foi permitido
  const pergunta = /Firefox\//.test(navigator.userAgent)
  const permitido = async () => {
    if (!pergunta) return true
    const p = await navigator.permissions?.query({ name: 'persistent-storage' })
    return p?.state === 'granted'
  }
  void armazenamento
    .persisted()
    .then(async (ja) => ja || ((await permitido()) && armazenamento.persist()))
    .catch(() => false)
}

export const salvar = (s: Simulacao) => {
  pedirParaGuardar()
  return set(s.id, s, guarda)
}
/** Copia para testar outro cenário: muda um dado e compara com a original. */
export async function duplicar(s: Simulacao): Promise<Simulacao> {
  const agora = Date.now()
  const nome = s.campos.produto.trim()
  const copia: Simulacao = {
    id: crypto.randomUUID(),
    dono: VISITANTE,
    nicho: s.nicho,
    campos: {
      ...structuredClone(s.campos),
      produto: nome ? `${nome} (outro cenário)` : 'Outro cenário',
    },
    criadaEm: agora,
    atualizadaEm: agora,
    base: s.id,
  }
  await salvar(copia)
  return copia
}

/** Guarda a simulação recebida; o mesmo link abre sempre a mesma. */
export async function receber(
  id: string,
  nicho: Nicho,
  campos: Campos,
  autor: string,
  desafio?: string,
): Promise<Simulacao> {
  const ja = await get<Simulacao>(id, guarda)
  if (ja) return completar(ja)
  const agora = Date.now()
  const s: Simulacao = { id, dono: VISITANTE, nicho, campos, criadaEm: agora, atualizadaEm: agora }
  if (autor) s.autor = autor
  if (desafio) s.desafio = desafio
  await salvar(s)
  return s
}

/**
 * Traz as simulações de uma cópia. A que já existe aqui só é trocada pela
 * da cópia quando a da cópia é mais nova: abrir a mesma cópia duas vezes não muda nada.
 */
export async function trazer(lista: Simulacao[]): Promise<{ trazidas: number; jaEstavam: number }> {
  const aqui = await getMany<Simulacao | undefined>(
    lista.map((s) => s.id),
    guarda,
  )
  const novas = lista.filter((s, i) => !aqui[i] || aqui[i]!.atualizadaEm < s.atualizadaEm)
  if (novas.length > 0) {
    pedirParaGuardar()
    await setMany(
      novas.map((s) => [s.id, s]),
      guarda,
    )
  }
  return { trazidas: novas.length, jaEstavam: lista.length - novas.length }
}

export const apagar = (id: string) => del(id, guarda)
export const apagarVarias = (ids: string[]) => delMany(ids, guarda)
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
