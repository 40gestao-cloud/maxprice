// O nome de quem usa, para assinar o que vai ao professor. Fica só no aparelho.
const CHAVE = 'maxprice:nome'

export const nomeGuardado = () => {
  try {
    return localStorage.getItem(CHAVE) ?? ''
  } catch {
    return ''
  }
}

export function guardarNome(nome: string) {
  try {
    localStorage.setItem(CHAVE, nome.trim())
  } catch {
    // sem espaço ou bloqueado: o nome vale só para esta mensagem
  }
}

export function apagarNome() {
  try {
    localStorage.removeItem(CHAVE)
  } catch {
    // nada guardado
  }
}
