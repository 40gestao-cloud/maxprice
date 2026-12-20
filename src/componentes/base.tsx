import { type ButtonHTMLAttributes, type ReactNode, useEffect, useRef } from 'react'

import { type Nicho, NICHOS } from '../simulacao/nichos'
import { Icone, type NomeIcone } from './Icone'

const ESTILOS = {
  principal: 'relevo bg-marca text-white',
  /** os dois para fundo na cor da área */
  claro: 'relevo [--relevo:var(--color-marca-suave)] bg-white text-marca',
  contorno: 'border-2 border-marca-suave text-white hover:bg-marca-escura',
  secundario: 'bg-marca-clara text-marca hover:bg-linha',
  perigoSuave: 'bg-erro-claro text-erro hover:bg-erro hover:text-white',
  perigo: 'relevo relevo-erro bg-erro text-white',
}

export const classesBotao = (estilo: keyof typeof ESTILOS = 'principal') =>
  `inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-5 py-2 text-center font-bold ${ESTILOS[estilo]}`

export function Botao({
  estilo = 'principal',
  className = '',
  ...resto
}: ButtonHTMLAttributes<HTMLButtonElement> & { estilo?: keyof typeof ESTILOS }) {
  return <button type="button" className={`${classesBotao(estilo)} ${className}`} {...resto} />
}

export function Painel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <section className={`cartao rounded-2xl bg-white p-4 sm:p-6 ${className}`}>{children}</section>
  )
}

export function Aviso({ tipo, children }: { tipo: 'aviso' | 'erro'; children: ReactNode }) {
  const cor = tipo === 'erro' ? 'border-erro bg-erro-claro' : 'border-lucro bg-aviso-claro'
  return (
    <div
      role={tipo === 'erro' ? 'alert' : undefined}
      className={`rounded-xl border-2 p-4 font-semibold ${cor}`}
    >
      {children}
    </div>
  )
}

/** Título que recebe o foco ao trocar de tela, para o leitor de tela anunciar. */
export function Titulo({ children, nicho }: { children: ReactNode; nicho?: Nicho }) {
  const ref = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    window.scrollTo(0, 0)
    ref.current?.focus({ preventScroll: true })
  }, [])
  return (
    <div className="flex items-center gap-3">
      {nicho && (
        <span className="rounded-xl bg-marca p-2.5 text-white">
          <Icone nome={nicho} className="size-7" />
        </span>
      )}
      <div className="min-w-0">
        {nicho && <p className="text-sm font-bold text-marca">{NICHOS[nicho].nome}</p>}
        <h1
          ref={ref}
          tabIndex={-1}
          className="text-2xl leading-tight font-extrabold break-words text-marca sm:text-3xl"
        >
          {children}
        </h1>
      </div>
    </div>
  )
}

export const SubTitulo = ({ children }: { children: ReactNode }) => (
  <h2 className="text-lg font-extrabold">{children}</h2>
)

type PropsVazio = { icone: NomeIcone; titulo?: string; texto?: string; children: ReactNode }

/** Tela ou lista sem nada para mostrar: diz por quê e o que fazer. */
export const Vazio = ({ icone, titulo, texto, children }: PropsVazio) => (
  <Painel className="mt-5 grid justify-items-center gap-4 text-center sm:py-12">
    <span className="rounded-2xl bg-marca-clara p-4 text-marca">
      <Icone nome={icone} className="size-10" />
    </span>
    {titulo && <Titulo>{titulo}</Titulo>}
    {texto && <p className="text-lg font-semibold">{texto}</p>}
    {children}
  </Painel>
)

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
      className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-2xl bg-white p-6 text-tinta backdrop:bg-black/60"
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
