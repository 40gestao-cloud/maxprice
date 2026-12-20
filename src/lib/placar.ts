// O placar do Treinar em texto, para o aluno mandar ao professor.
import { CASOS } from '../casos/casos'
import { IDS_NICHOS, NICHOS } from '../simulacao/nichos'
import type { Progresso } from './treino'

export function resumoDoPlacar(progresso: Progresso, autor = ''): string {
  const feitos = CASOS.filter((c) => progresso[c.id])
  const certas = feitos.reduce((soma, c) => soma + progresso[c.id]!.acertos, 0)
  const perguntas = feitos.reduce((soma, c) => soma + progresso[c.id]!.total, 0)
  const linhas = ['*Placar do Treinar*, no MaxPrice']
  if (autor.trim()) linhas.push(`Feito por ${autor.trim()}`)
  linhas.push(
    '',
    `${feitos.length} de ${CASOS.length} casos feitos` +
      (perguntas > 0 ? `, ${certas} de ${perguntas} respostas certas de primeira` : ''),
  )
  for (const n of IDS_NICHOS) {
    linhas.push('', `*${NICHOS[n].nome}*`)
    for (const c of CASOS.filter((caso) => caso.nicho === n)) {
      const p = progresso[c.id]
      linhas.push(`${c.titulo}: ${p ? `${p.acertos} de ${p.total} certas` : 'não feito'}`)
    }
  }
  return linhas.join('\n')
}
