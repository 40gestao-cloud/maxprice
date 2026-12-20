import type { ReactNode } from 'react'

import type { DefCampo } from '../simulacao/campos'

type Props = { def: DefCampo; valor: string; erro?: string; aoMudar: (v: string) => void }

export const Simbolo = ({ children }: { children: ReactNode }) => (
  <span className="flex items-center bg-marca-clara px-3 font-bold text-marca-escura">
    {children}
  </span>
)

export function Campo({ def, valor, erro, aoMudar }: Props) {
  if (def.tipo === 'escolha') {
    return (
      <fieldset className="sm:col-span-2">
        <legend className="mb-2 font-bold">{def.rotulo}</legend>
        <div className="grid gap-2 sm:auto-cols-fr sm:grid-flow-col">
          {def.opcoes.map((o) => (
            <label
              key={o.valor}
              className="flex cursor-pointer gap-3 border-2 border-linha p-3 has-checked:border-marca has-checked:bg-marca-clara"
            >
              <input
                type="radio"
                name={def.id}
                value={o.valor}
                checked={valor === o.valor}
                onChange={() => aoMudar(o.valor)}
                className="mt-1 size-4 shrink-0 accent-marca"
              />
              <span>
                <span className="block font-bold">{o.rotulo}</span>
                <span className="block text-sm">{o.ajuda}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
    )
  }

  const opcional = def.tipo === 'texto' || !def.obrigatorio
  const descricao = [def.ajuda && `${def.id}-ajuda`, erro && `${def.id}-erro`]
    .filter(Boolean)
    .join(' ')
  return (
    <div className={def.tipo === 'texto' ? 'sm:col-span-2' : ''}>
      <label htmlFor={def.id} className="mb-1 block font-bold">
        {def.rotulo}
        {opcional && <span className="font-medium text-secundario"> (opcional)</span>}
      </label>
      <div className={`flex border-2 bg-white ${erro ? 'border-erro' : 'border-linha'}`}>
        {def.tipo === 'reais' && <Simbolo>R$</Simbolo>}
        <input
          id={def.id}
          value={valor}
          onChange={(e) => aoMudar(e.target.value)}
          inputMode={def.tipo === 'texto' ? 'text' : 'decimal'}
          autoComplete="off"
          maxLength={def.tipo === 'texto' ? 60 : 20}
          aria-invalid={erro ? true : undefined}
          aria-describedby={descricao || undefined}
          className="min-h-11 w-full min-w-0 px-3 text-lg"
        />
        {def.tipo === 'percentual' && <Simbolo>%</Simbolo>}
      </div>
      {def.ajuda && (
        <p id={`${def.id}-ajuda`} className="mt-1 text-sm text-secundario">
          {def.ajuda}
        </p>
      )}
      {erro && (
        <p id={`${def.id}-erro`} className="mt-1 text-sm font-bold text-erro">
          {erro}
        </p>
      )}
    </div>
  )
}
