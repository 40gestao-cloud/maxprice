// Casos do Treinar já feitos neste aparelho. Sem dado pessoal: só o placar.
import { casoPorId } from '../casos/casos'

const CHAVE = 'maxprice:treino'
/** O caso pela metade: some ao fechar a aba. */
const CHAVE_ANDAMENTO = 'maxprice:andamento'

/** Conversa entre as abas: cada uma guarda o próprio caso pela metade, que só ela apaga. */
let canal: BroadcastChannel | null | undefined
const oCanal = () =>
  (canal ??=
    typeof BroadcastChannel === 'function' ? new BroadcastChannel('maxprice:treino') : null)

/** Chama `f` quando o progresso é apagado em outra aba, ou ao limpar o aparelho nela. */
export function aoApagarEmOutraAba(f: () => void): () => void {
  const c = oCanal()
  c?.addEventListener('message', f)
  return () => c?.removeEventListener('message', f)
}

/** Ligado ao abrir o app: vale para a aba em qualquer tela, e não só no Treinar. */
export const vigiarProgressoApagado = () => aoApagarEmOutraAba(apagarAndamento)

function apagarAndamento() {
  try {
    sessionStorage.removeItem(CHAVE_ANDAMENTO)
  } catch {
    // nada guardado
  }
}

/** Melhor placar de cada caso: respostas certas de primeira, de quantas. */
export type Placar = { acertos: number; total: number }
export type Progresso = Record<string, Placar>

const placar = (v: unknown) =>
  typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= 100 ? v : undefined

/** Só casos que existem e placares que fazem sentido: dado estragado é deixado de lado. */
export function limparProgresso(bruto: unknown): Progresso {
  const progresso: Progresso = {}
  if (typeof bruto !== 'object' || bruto === null) return progresso
  for (const [id, p] of Object.entries(bruto)) {
    if (!casoPorId(id) || typeof p !== 'object' || p === null) continue
    const acertos = placar((p as Placar).acertos)
    const total = placar((p as Placar).total)
    if (acertos === undefined || !total || acertos > total) continue
    progresso[id] = { acertos, total }
  }
  return progresso
}

export function lerProgresso(): Progresso {
  try {
    return limparProgresso(JSON.parse(localStorage.getItem(CHAVE) ?? '{}'))
  } catch {
    // navegador sem armazenamento ou dado estragado: começa do zero
    return {}
  }
}

/** Guarda o placar, sem apagar um melhor que já estava lá. Diz como terminou. */
export function guardarPlacar(id: string, placar: Placar): 'guardou' | 'jaEstava' | 'falhou' {
  const progresso = lerProgresso()
  const antes = progresso[id]
  if (antes && antes.acertos >= placar.acertos) return 'jaEstava'
  try {
    localStorage.setItem(CHAVE, JSON.stringify({ ...progresso, [id]: placar }))
    return 'guardou'
  } catch {
    // sem armazenamento, o treino funciona do mesmo jeito
    return 'falhou'
  }
}

export function apagarProgresso() {
  try {
    localStorage.removeItem(CHAVE)
  } catch {
    // nada guardado
  }
  apagarAndamento()
  oCanal()?.postMessage('apagou')
}

/** Como o passo terminou: de primeira, depois de errar, ou vendo a resposta. */
export type Fim = 'primeira' | 'depois' | 'resposta'
const FINS: unknown[] = ['primeira', 'depois', 'resposta'] satisfies Fim[]

/** O caso pela metade, para a página recarregada não voltar ao primeiro passo. */
export type Andamento = {
  fins: Fim[]
  /** erros já cometidos no passo aberto */
  tentativas: number
  /** o que rever, mostrado no fim */
  rever: string[]
}
export const SEM_ANDAMENTO: Andamento = { fins: [], tentativas: 0, rever: [] }

/** `caso`: o id e a semente. Dado de outro caso, estragado ou já no fim vale como nada feito. */
export function lerAndamento(caso: string, passos: number): Andamento {
  try {
    const a = JSON.parse(sessionStorage.getItem(CHAVE_ANDAMENTO) ?? 'null')
    if (a?.caso !== caso || !Array.isArray(a.fins) || !Array.isArray(a.rever)) return SEM_ANDAMENTO
    if (a.fins.length >= passos || !a.fins.every((f: unknown) => FINS.includes(f))) {
      return SEM_ANDAMENTO
    }
    return {
      fins: a.fins,
      tentativas: placar(a.tentativas) ?? 0,
      rever: a.rever.filter((r: unknown) => typeof r === 'string'),
    }
  } catch {
    return SEM_ANDAMENTO
  }
}

/** Guarda o caso pela metade. Terminado, ou sem nada feito, apaga só o deste caso. */
export function guardarAndamento(caso: string, passos: number, a: Andamento) {
  try {
    if (a.fins.length < passos && (a.fins.length > 0 || a.tentativas > 0)) {
      sessionStorage.setItem(CHAVE_ANDAMENTO, JSON.stringify({ caso, ...a }))
    } else if (JSON.parse(sessionStorage.getItem(CHAVE_ANDAMENTO) ?? 'null')?.caso === caso) {
      sessionStorage.removeItem(CHAVE_ANDAMENTO)
    }
  } catch {
    // sem armazenamento, o treino funciona do mesmo jeito
  }
}
