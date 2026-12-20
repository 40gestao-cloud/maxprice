// Casos do Treinar já feitos neste aparelho. Sem dado pessoal: só o placar.
const CHAVE = 'maxprice:treino'

/** Melhor placar de cada caso: respostas certas de primeira, de quantas. */
export type Placar = { acertos: number; total: number }
export type Progresso = Record<string, Placar>

export function lerProgresso(): Progresso {
  try {
    const salvo: unknown = JSON.parse(localStorage.getItem(CHAVE) ?? '{}')
    return salvo && typeof salvo === 'object' ? (salvo as Progresso) : {}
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
