// Casos do Treinar já feitos neste aparelho. Sem dado pessoal: só o placar.
import { casoPorId } from '../casos/casos'

const CHAVE = 'maxprice:treino'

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

/** Guarda o placar, sem apagar um melhor que já estava lá. */
export function guardarPlacar(id: string, placar: Placar) {
  const progresso = lerProgresso()
  const antes = progresso[id]
  if (antes && antes.acertos >= placar.acertos) return
  try {
    localStorage.setItem(CHAVE, JSON.stringify({ ...progresso, [id]: placar }))
  } catch {
    // sem armazenamento, o treino funciona do mesmo jeito
  }
}

export function apagarProgresso() {
  try {
    localStorage.removeItem(CHAVE)
  } catch {
    // nada guardado
  }
}
