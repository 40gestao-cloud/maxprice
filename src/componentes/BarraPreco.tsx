// O preço inteiro em uma barra: cada fatia é uma parte do que o cliente paga.
import type { ReactNode } from 'react'

import type { Decimal } from '../core'

/** A mesma cor para a mesma parte, em todas as telas. */
export const CORES_FATIA = {
  // o que sai do preço é vermelho, do mais forte ao mais claro
  custo: 'bg-custo',
  taxas: 'bg-custo-medio',
  custo_fixo: 'bg-custo-suave',
  // contorno de amarelo escuro: o lucro não se perde no branco
  lucro: 'bg-lucro shadow-[inset_0_0_0_1.5px_#a88600]',
}
export type ParteDoPreco = keyof typeof CORES_FATIA
export type Fatia = { parte: ParteDoPreco; fracao: Decimal }

/** Decorativa: os números estão sempre escritos ao lado. */
const ALTURAS = {
  normal: 'h-12 gap-1 rounded-xl',
  fina: 'h-6 gap-1 rounded-xl',
  mini: 'h-2 gap-0.5 rounded-full',
}
type Props = { fatias: Fatia[]; tamanho?: keyof typeof ALTURAS }

export function BarraPreco({ fatias, tamanho = 'normal' }: Props) {
  return (
    <span aria-hidden className={`flex overflow-hidden bg-fundo ${ALTURAS[tamanho]}`}>
      {fatias
        .filter((f) => f.fracao.greaterThan(0))
        .map((f) => (
          <span
            key={f.parte}
            className={`min-w-1 transition-[flex-grow] duration-300 motion-reduce:transition-none ${CORES_FATIA[f.parte]}`}
            style={{ flexGrow: f.fracao.times(1000).toNumber(), flexBasis: 0 }}
          />
        ))}
    </span>
  )
}

export const Legenda = ({ parte, children }: { parte: ParteDoPreco; children: ReactNode }) => (
  <span className="inline-flex items-center gap-2.5">
    <span aria-hidden className={`size-4 shrink-0 rounded-md ${CORES_FATIA[parte]}`} />
    {children}
  </span>
)
