import { type ReactNode, useSyncExternalStore } from 'react'

import type { Aula } from '../aulas/tipos'
import { Icone } from './Icone'

const assinar = (f: () => void) => {
  window.addEventListener('online', f)
  window.addEventListener('offline', f)
  return () => {
    window.removeEventListener('online', f)
    window.removeEventListener('offline', f)
  }
}

type Props = { aula: Aula; className: string; children?: ReactNode }

/** O PPTX não é guardado no aparelho: só o download precisa de internet. */
export function BaixarPptx({ aula, className, children = 'Baixar PPTX' }: Props) {
  const online = useSyncExternalStore(assinar, () => navigator.onLine)
  if (!online) {
    return (
      <p className="py-3 text-center text-sm font-semibold">
        Para baixar o PPTX, conecte à internet.
      </p>
    )
  }
  return (
    <a href={`/aulas/${aula.arquivo}`} download={`${aula.titulo}.pptx`} className={className}>
      <Icone nome="baixar" className="size-5" />
      {children}
    </a>
  )
}
