import type { ReactNode } from 'react'

import type { DefCampo } from '../simulacao/campos'
import { aoColarNumero, aoComecarComposicao, lerMudanca, useCampoDeReais } from './useCampoDeReais'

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
              className="flex cursor-pointer gap-3 rounded-xl border-2 border-borda p-3 hover:border-marca has-checked:border-marca has-checked:bg-marca-clara"
            >
              <input
                type="radio"
                name={def.id}
                value={o.valor}
                checked={valor === o.valor}
                onChange={() => aoMudar(o.valor)}
                className="mt-0.5 size-5 shrink-0 accent-marca"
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

  return (
    <div className={def.tipo === 'texto' ? 'sm:col-span-2' : ''}>
      <Entrada
        id={def.id}
        rotulo={def.rotulo}
        valor={valor}
        erro={erro}
        aoMudar={aoMudar}
        ajuda={def.ajuda}
        texto={def.tipo === 'texto'}
        opcional={def.tipo === 'texto' || !def.obrigatorio}
        antes={def.tipo === 'reais' ? 'R$' : undefined}
        reais={def.tipo === 'reais'}
        depois={
          def.tipo === 'percentual' ? '%' : def.tipo === 'quantidade' ? def.unidade : undefined
        }
      />
    </div>
  )
}

type PropsEntrada = {
  id: string
  rotulo: string
  valor: string
  aoMudar: (v: string) => void
  erro?: string
  ajuda?: string
  antes?: string
  depois?: string
  opcional?: boolean
  /** texto livre; sem isto, abre o teclado numérico */
  texto?: boolean
  /** valor em reais: ponto de milhar enquanto digita e centavos ao sair */
  reais?: boolean
}

/** O rótulo já está em cima do campo: "Preço: preencha…" vira "Preencha…". */
const semRotulo = (erro: string) => {
  const t = erro.replace(/^[^.:]+: /, '')
  return t.charAt(0).toUpperCase() + t.slice(1)
}

export function Entrada({ id, rotulo, valor, aoMudar, erro, ajuda, ...p }: PropsEntrada) {
  const descricao = [ajuda && `${id}-ajuda`, erro && `${id}-erro`].filter(Boolean).join(' ')
  const deReais = useCampoDeReais(valor, aoMudar)
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1 block font-bold">
        {rotulo}
        {p.opcional && <span className="font-medium text-secundario"> (opcional)</span>}
      </label>
      <div
        className={`caixa flex overflow-hidden rounded-xl border-2 bg-white ${erro ? 'border-erro' : 'border-borda'}`}
      >
        {p.antes && <Simbolo>{p.antes}</Simbolo>}
        <input
          id={id}
          value={valor}
          onChange={(e) => aoMudar(p.texto ? e.target.value : lerMudanca(e))}
          onPaste={p.texto ? undefined : aoColarNumero(valor, aoMudar)}
          onCompositionStart={aoComecarComposicao}
          inputMode={p.texto ? 'text' : 'decimal'}
          autoComplete="off"
          maxLength={p.texto ? 60 : 20}
          aria-invalid={erro ? true : undefined}
          aria-describedby={descricao || undefined}
          className="min-h-11 w-full min-w-0 px-3 text-lg outline-none"
          {...(p.reais ? deReais : {})}
        />
        {p.depois && <Simbolo>{p.depois}</Simbolo>}
      </div>
      {ajuda && (
        <p id={`${id}-ajuda`} className="mt-1 text-sm text-secundario">
          {ajuda}
        </p>
      )}
      {erro && (
        <p id={`${id}-erro`} className="mt-1 text-sm font-bold text-erro">
          {semRotulo(erro)}
        </p>
      )}
    </div>
  )
}
