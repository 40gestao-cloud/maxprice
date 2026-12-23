// As simulações que a turma mandou, uma por aluno e trabalho: quem corrige e manda
// de novo aparece uma vez, com o último envio na frente e os anteriores guardados.
import type { Simulacao } from './simulacoes'

export type Envio = { ultima: Simulacao; anteriores: Simulacao[] }

/** Quando a conta foi feita; nos links antigos, que não dizem, quando foi aberta aqui. */
export const momentoDe = (s: Simulacao) => s.feitaEm ?? s.criadaEm

/** "José  da Silva" e "jose da silva" são o mesmo aluno. */
const igualar = (t: string) =>
  t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim().replace(/\s+/g, ' ')

/** Mesmo aluno, mesma área e mesmo desafio; sem desafio, o mesmo nome de produto. */
function chaveDe(s: Simulacao): string {
  // sem nome não dá para saber se é a mesma pessoa: cada uma fica na sua linha
  if (!s.autor) return s.id
  const trabalho = s.desafio ? ['desafio', s.desafio] : ['produto', igualar(s.campos.produto)]
  return JSON.stringify([igualar(s.autor), s.nicho, ...trabalho])
}

/** Em ordem de nome, como numa lista de chamada. */
export function agruparEnvios(recebidas: Simulacao[]): Envio[] {
  const grupos = new Map<string, Simulacao[]>()
  for (const s of recebidas) {
    const chave = chaveDe(s)
    grupos.set(chave, [...(grupos.get(chave) ?? []), s])
  }
  return [...grupos.values()]
    .map((g) => {
      const [ultima, ...anteriores] = g.sort((a, b) => momentoDe(b) - momentoDe(a))
      return { ultima: ultima!, anteriores }
    })
    .sort((a, b) =>
      (a.ultima.autor ?? '').localeCompare(b.ultima.autor ?? '', 'pt-BR', { sensitivity: 'base' }),
    )
}
