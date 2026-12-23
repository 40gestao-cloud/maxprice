// Simulações guardadas no aparelho (IndexedDB), separadas por pessoa.
// Sem login, o dono é "visitante"; o login do portal entra na Fase 4.
import { clear, createStore, del, delMany, entries, get, getMany, set, setMany } from 'idb-keyval'

import {
  type Campos,
  camposIniciais,
  type IdCampo,
  type Item,
  ITEM_VAZIO,
} from '../simulacao/campos'
import { ehNicho, type Nicho } from '../simulacao/nichos'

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
  /** quando quem mandou fez a conta, pelo relógio do aparelho dele */
  feitaEm?: number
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

/**
 * Chegou por link, com ou sem o nome de quem mandou. O gabarito é sempre do
 * professor, mesmo quando ele partiu de uma conta recebida sem nome.
 */
export const foiRecebida = (s: Simulacao) =>
  !!s.autor || (s.id.startsWith('recebida-') && !s.gabarito)

const guarda = createStore('maxprice', 'simulacoes')

/** Conversa entre as abas do app neste navegador; navegador antigo fica sem ela. */
let canal: BroadcastChannel | null | undefined
const oCanal = () =>
  (canal ??=
    typeof BroadcastChannel === 'function' ? new BroadcastChannel('maxprice:simulacoes') : null)
const avisarAsOutras = () => oCanal()?.postMessage('mudou')

/**
 * Chama `f` quando outra aba grava ou apaga, e quando a pessoa volta para esta: sem
 * isso, a aba parada gravaria os dados velhos dela por cima dos novos.
 */
export function aoMudarEmOutraAba(f: () => void): () => void {
  const c = oCanal()
  const aoVoltar = () => {
    if (document.visibilityState === 'visible') f()
  }
  c?.addEventListener('message', f)
  document.addEventListener('visibilitychange', aoVoltar)
  return () => {
    c?.removeEventListener('message', f)
    document.removeEventListener('visibilitychange', aoVoltar)
  }
}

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
const completar = (s: Simulacao): Simulacao => {
  const campos: Campos = { ...camposIniciais(s.nicho), mao_metodo: 'hora' }
  for (const id of Object.keys(campos) as (keyof Campos)[]) {
    const valor: unknown = s.campos[id]
    if (id !== 'itens' && typeof valor === 'string') campos[id as IdCampo] = valor
  }
  if (Array.isArray(s.campos.itens)) campos.itens = s.campos.itens.map(itemInteiro)
  return { ...s, campos }
}

/** Parte que falta ou não é texto entra vazia: a tela conta com texto em tudo. */
function itemInteiro(bruto: unknown): Item {
  const item = { ...ITEM_VAZIO }
  if (typeof bruto !== 'object' || bruto === null) return item
  for (const parte of Object.keys(item) as (keyof Item)[]) {
    const valor = (bruto as Record<string, unknown>)[parte]
    if (typeof valor === 'string') item[parte] = valor
  }
  return item
}

/** Um registro estragado fica de fora, em vez de derrubar a tela inteira. */
function serve(s: unknown): s is Simulacao {
  if (typeof s !== 'object' || s === null) return false
  const { id, nicho, campos, atualizadaEm } = s as Partial<Simulacao>
  return (
    typeof id === 'string' &&
    ehNicho(nicho) &&
    typeof campos === 'object' &&
    campos !== null &&
    Number.isFinite(atualizadaEm)
  )
}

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

export const salvar = async (s: Simulacao) => {
  pedirParaGuardar()
  await set(s.id, s, guarda)
  avisarAsOutras()
}
/**
 * Nome de cada cópia, diferente dos que já existem: "Café (outro cenário)", depois
 * "Café (outro cenário 2)". A cópia de uma cópia continua a mesma contagem.
 */
export function nomeDaCopia(produto: string, usados: string[]): string {
  const nome = produto.trim().replace(/(?:^|\s*\()outro cenário(?: \d+)?\)?$/i, '')
  const ja = new Set(usados.map((u) => u.trim().toLocaleLowerCase('pt-BR')))
  for (let n = 1; ; n++) {
    const numero = n === 1 ? '' : ` ${n}`
    const novo = nome ? `${nome} (outro cenário${numero})` : `Outro cenário${numero}`
    if (!ja.has(novo.toLocaleLowerCase('pt-BR'))) return novo
  }
}

/** Copia para testar outro cenário: muda um dado e compara com a original. */
export async function duplicar(s: Simulacao): Promise<Simulacao> {
  const usados = (await listar()).map((x) => x.campos.produto)
  const agora = Date.now()
  const copia: Simulacao = {
    id: crypto.randomUUID(),
    dono: VISITANTE,
    nicho: s.nicho,
    campos: {
      ...structuredClone(s.campos),
      produto: nomeDaCopia(s.campos.produto, usados),
    },
    criadaEm: agora,
    atualizadaEm: agora,
    base: s.id,
  }
  await salvar(copia)
  return copia
}

/**
 * Guarda a simulação recebida; o mesmo link abre sempre a mesma. Se o navegador
 * não deixa guardar, ela abre do mesmo jeito, só nesta visita.
 */
export async function receber(
  id: string,
  nicho: Nicho,
  campos: Campos,
  autor: string,
  desafio?: string,
  feitaEm?: number,
): Promise<Simulacao> {
  const agora = Date.now()
  const s: Simulacao = { id, dono: VISITANTE, nicho, campos, criadaEm: agora, atualizadaEm: agora }
  if (autor) s.autor = autor
  if (desafio) s.desafio = desafio
  if (feitaEm) s.feitaEm = feitaEm
  try {
    const ja = await get<unknown>(id, guarda)
    if (serve(ja)) return completar(ja)
    await salvar(s)
  } catch {
    recemCriada = s
  }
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
    avisarAsOutras()
  }
  return { trazidas: novas.length, jaEstavam: lista.length - novas.length }
}

export const apagar = (id: string) => del(id, guarda).then(avisarAsOutras)
export const apagarVarias = (ids: string[]) => delMany(ids, guarda).then(avisarAsOutras)
export const apagarTudo = () => clear(guarda).then(avisarAsOutras)

export async function abrir(id: string): Promise<Simulacao | null> {
  if (recemCriada?.id === id) {
    const s = recemCriada
    recemCriada = null
    return s
  }
  return lerGuardada(id)
}

/** Como está gravada agora, sem contar a que só existe na tela. */
export async function lerGuardada(id: string): Promise<Simulacao | null> {
  const s = await get<unknown>(id, guarda)
  return serve(s) ? completar(s) : null
}

export async function listar(): Promise<Simulacao[]> {
  const todas = await entries<string, unknown>(guarda)
  return todas
    .map(([, s]) => s)
    .filter(serve)
    .map(completar)
    .filter((s) => s.dono === VISITANTE)
    .sort((a, b) => b.atualizadaEm - a.atualizadaEm)
}
