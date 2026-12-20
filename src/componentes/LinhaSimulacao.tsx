// Uma simulação salva, na tela inicial e em "Minhas simulações".
import type { ReactNode } from 'react'

import { reais } from '../lib/numeros'
import { enderecos } from '../lib/rota'
import type { Simulacao } from '../lib/simulacoes'
import { precoDosCampos } from '../simulacao/interpretar'
import { NICHOS } from '../simulacao/nichos'
import { BarraPreco } from './BarraPreco'
import { EtiquetaMini } from './Etiqueta'
import { partesDe } from './partesDoPreco'

const data = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit' })

export const nomeDe = (s: Simulacao) => s.campos.produto.trim() || 'Sem nome'

type Props = { simulacao: Simulacao; children?: ReactNode }

export function LinhaSimulacao({ simulacao: s, children }: Props) {
  const r = precoDosCampos(s.nicho, s.campos)
  return (
    <li data-nicho={s.nicho} className="flex items-center gap-1 py-2 sm:gap-4">
      <a
        href={r.ok ? enderecos.resultado(s.id) : enderecos.dados(s.id)}
        className="flex min-w-0 flex-1 items-center gap-3 rounded-xl py-2 hover:bg-marca-clara sm:-mx-2 sm:px-2"
      >
        <span className="min-w-0 flex-1">
          <span className="block leading-snug font-extrabold sm:text-lg break-words">
            {nomeDe(s)}
          </span>
          <span className="block text-sm text-secundario">
            {NICHOS[s.nicho].nome}, {data.format(s.atualizadaEm)}
          </span>
          {r.ok && (
            <span className="mt-2 block max-w-56">
              <BarraPreco fatias={partesDe(r.valor.memoria)} tamanho="mini" />
            </span>
          )}
        </span>
        {r.ok ? (
          <EtiquetaMini>{reais(r.valor.memoria.precoAoCliente)}</EtiquetaMini>
        ) : (
          <span className="rounded-full bg-aviso-claro px-3 py-1 text-sm font-bold">
            Incompleta
          </span>
        )}
      </a>
      {children}
    </li>
  )
}
