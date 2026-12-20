// Uma simulação salva, na tela inicial e em "Minhas simulações".
import type { ReactNode } from 'react'

import { reais } from '../lib/numeros'
import { enderecos } from '../lib/rota'
import type { Simulacao } from '../lib/simulacoes'
import { precoDosCampos } from '../simulacao/interpretar'
import { NICHOS } from '../simulacao/nichos'
import { BarraPreco } from './BarraPreco'
import { EtiquetaMini } from './Etiqueta'
import { Icone } from './Icone'
import { partesDe } from './partesDoPreco'

const data = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit' })

export const nomeDe = (s: Simulacao) => s.campos.produto.trim() || 'Sem nome'

type Props = { simulacao: Simulacao; children?: ReactNode }

/** Um cartão da simulação no Continuar: o desenho da área, o nome e o próximo passo. */
export function LinhaSimulacao({ simulacao: s, children }: Props) {
  const r = precoDosCampos(s.nicho, s.campos)
  return (
    <li data-nicho={s.nicho} className="flex items-center gap-1">
      <a
        href={r.ok ? enderecos.resultado(s.id) : enderecos.dados(s.id)}
        className="group flex min-w-0 flex-1 items-center gap-3 rounded-xl bg-white p-2.5 text-tinta shadow-[0_3px_0_var(--color-marca-escura)] transition-transform hover:-translate-y-0.5 active:translate-y-0.5 motion-reduce:transition-none sm:gap-4 sm:p-3"
      >
        <span className="self-start rounded-xl bg-marca p-2 text-white max-[359px]:hidden sm:self-center sm:p-2.5">
          <Icone nome={s.nicho} className="size-6 sm:size-7" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block leading-snug font-extrabold break-words sm:text-lg">
            {nomeDe(s)}
          </span>
          <span className="block text-sm text-secundario">
            {NICHOS[s.nicho].nome} · {data.format(s.atualizadaEm)}
          </span>
          {r.ok ? (
            <span className="mt-2 block max-w-56">
              <BarraPreco fatias={partesDe(r.valor.memoria)} tamanho="mini" />
            </span>
          ) : (
            // incompleta: o aviso diz o que falta, e o botão leva de volta aos dados
            <span className="mt-2 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-aviso-claro px-2.5 py-0.5 text-xs font-bold whitespace-nowrap">
                <span aria-hidden className="size-2 rounded-full bg-lucro-escuro" />
                Faltam dados
              </span>
            </span>
          )}
        </span>
        {r.ok ? (
          <EtiquetaMini>{reais(r.valor.memoria.precoAoCliente)}</EtiquetaMini>
        ) : (
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-marca p-2.5 text-sm font-extrabold text-white shadow-[0_3px_0_var(--color-marca-escura)] sm:py-2 sm:pr-3 sm:pl-4">
            {/* no celular só a seta: o nome da simulação precisa do espaço */}
            <span className="max-sm:sr-only">Continuar</span>
            <Icone
              nome="seta"
              className="size-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
            />
          </span>
        )}
      </a>
      {children}
    </li>
  )
}
