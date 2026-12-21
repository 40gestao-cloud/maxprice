// O desafio do professor: o botão que manda a conta dele como gabarito e o
// enunciado que acompanha a resposta do aluno enquanto ele preenche.
import { useState } from 'react'

import { LIMITE_DO_ENUNCIADO, linkDoDesafio, novoCodigo } from '../lib/compartilhar'
import { foiRecebida, type Simulacao } from '../lib/simulacoes'
import { MandarAoProfessor } from './Compartilhar'
import { Icone } from './Icone'

/** Só nas do professor: as respostas dos alunos e as recebidas não viram desafio. */
export const podeVirarDesafio = (s: Simulacao) =>
  !foiRecebida(s) && (!s.desafio || s.gabarito === true)

type Props = { sim: Simulacao; aoMudar: (s: Simulacao) => void }

export function MandarDesafio({ sim, aoMudar }: Props) {
  // um código por desafio: mandar de novo a mesma conta mantém as respostas juntas
  const [codigo] = useState(() => (sim.gabarito && sim.desafio ? sim.desafio : novoCodigo()))
  const [enunciado, setEnunciado] = useState(sim.enunciado ?? '')
  const produto = sim.campos.produto.trim() || 'Desafio de preço'

  return (
    <MandarAoProfessor
      estilo="secundario"
      rotulo={sim.gabarito ? 'Mandar o desafio de novo' : 'Mandar como desafio'}
      titulo="Mandar como desafio"
      explicacao="A turma recebe o enunciado e um link. Os seus dados ficam só aqui, como gabarito."
      extra={
        <div>
          <label htmlFor="enunciado" className="mb-1 block font-bold">
            Enunciado <span className="font-medium text-secundario">(opcional)</span>
          </label>
          <textarea
            id="enunciado"
            value={enunciado}
            onChange={(e) => setEnunciado(e.target.value)}
            maxLength={LIMITE_DO_ENUNCIADO}
            rows={4}
            placeholder="Os dados que a turma vai usar: custo, impostos, quanto quer ganhar..."
            className="caixa w-full rounded-xl border-2 border-borda px-3 py-2 text-base outline-none"
          />
        </div>
      }
      montar={(professor) => {
        const texto = enunciado.trim()
        const link = linkDoDesafio(sim.nicho, { codigo, produto, enunciado: texto, professor })
        return {
          previa: `Desafio: ${produto}${texto ? `\n${texto}` : ''}\n\n+ link para responder`,
          mensagem: `*Desafio de preço*, no MaxPrice\n${produto}${professor.trim() ? `\nDe ${professor.trim()}` : ''}${texto ? `\n\n${texto}` : ''}\n\nResponda pelo link:\n${link}`,
        }
      }}
      aoMandar={() =>
        aoMudar({
          ...sim,
          desafio: codigo,
          gabarito: true,
          enunciado: enunciado.trim() || undefined,
        })
      }
    />
  )
}

/** O enunciado à vista enquanto o aluno responde; no professor, o aviso do gabarito. */
export function Enunciado({ sim }: { sim: Simulacao }) {
  if (!sim.desafio) return null
  if (sim.gabarito) {
    return (
      <p className="mt-3 flex items-start gap-2 rounded-2xl bg-lucro/30 px-4 py-3 text-sm font-bold text-tinta print:hidden">
        <Icone nome="corrigir" className="size-5 shrink-0" />
        Esta conta é o gabarito de um desafio. Mudar os dados muda a correção das respostas.
      </p>
    )
  }
  return (
    <div className="mt-3 rounded-2xl border-2 border-marca bg-white px-4 py-3">
      <p className="flex items-center gap-2 font-extrabold text-marca">
        <Icone nome="corrigir" className="size-5" />
        Desafio do professor
      </p>
      {sim.enunciado ? (
        <p className="mt-1 whitespace-pre-line">{sim.enunciado}</p>
      ) : (
        <p className="mt-1 text-secundario">Use os dados que o professor passou.</p>
      )}
    </div>
  )
}
