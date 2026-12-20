import { type ButtonHTMLAttributes, type ReactNode, useEffect, useRef } from 'react'

import { enderecos } from '../lib/rota'

const ESTILOS = {
  principal: 'bg-marca text-white border-marca hover:bg-marca-escura',
  secundario: 'bg-white text-marca border-marca hover:bg-marca-clara',
  perigo: 'bg-erro text-white border-erro hover:bg-erro-escuro',
}

export const classesBotao = (estilo: keyof typeof ESTILOS = 'principal') =>
  `inline-flex min-h-12 items-center justify-center border-2 px-5 py-2 text-center font-bold ${ESTILOS[estilo]}`

export function Botao({
  estilo = 'principal',
  className = '',
  ...resto
}: ButtonHTMLAttributes<HTMLButtonElement> & { estilo?: keyof typeof ESTILOS }) {
  return <button type="button" className={`${classesBotao(estilo)} ${className}`} {...resto} />
}

export function Cabecalho() {
  return (
    <header className="bg-marca text-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <a
          href={enderecos.inicio}
          className="flex items-center gap-2 text-xl font-extrabold sm:text-2xl"
        >
          <img src="/simbolo.png" alt="" width="62" height="36" className="h-7 w-auto sm:h-9" />
          <span className="tracking-tight">
            Max<span className="text-lucro">Price</span>
          </span>
        </a>
        <a
          href={enderecos.simulacoes}
          className="py-2 font-semibold whitespace-nowrap underline underline-offset-4"
        >
          Minhas simulações
        </a>
      </div>
    </header>
  )
}

export function Painel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <section className={`border border-linha bg-white p-4 sm:p-6 ${className}`}>{children}</section>
  )
}

export function Aviso({ tipo, children }: { tipo: 'aviso' | 'erro'; children: ReactNode }) {
  const cor = tipo === 'erro' ? 'border-erro bg-erro-claro' : 'border-lucro bg-aviso-claro'
  return (
    <div role={tipo === 'erro' ? 'alert' : undefined} className={`border-l-8 p-4 ${cor}`}>
      {children}
    </div>
  )
}

/** Título que recebe o foco ao trocar de tela, para o leitor de tela anunciar. */
export function Titulo({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    window.scrollTo(0, 0)
    ref.current?.focus({ preventScroll: true })
  }, [])
  return (
    <h1 ref={ref} tabIndex={-1} className="text-2xl font-extrabold break-words sm:text-3xl">
      {children}
    </h1>
  )
}

type PropsConfirmar = {
  titulo: string
  children: ReactNode
  acao: string
  aoConfirmar: () => void
  aoFechar: () => void
}

export function Confirmar({ titulo, children, acao, aoConfirmar, aoFechar }: PropsConfirmar) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current
    if (d && !d.open) d.showModal()
  }, [])
  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        // Esc: quem fecha é o React, igual aos botões
        e.preventDefault()
        aoFechar()
      }}
      aria-labelledby="titulo-confirmar"
      className="m-auto w-[min(28rem,calc(100vw-2rem))] border-2 border-marca bg-white p-6 text-tinta backdrop:bg-black/60"
    >
      <h2 id="titulo-confirmar" className="text-xl font-extrabold">
        {titulo}
      </h2>
      <p className="mt-2">{children}</p>
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <Botao estilo="secundario" onClick={aoFechar}>
          Cancelar
        </Botao>
        <Botao
          estilo="perigo"
          onClick={() => {
            aoConfirmar()
            aoFechar()
          }}
        >
          {acao}
        </Botao>
      </div>
    </dialog>
  )
}
