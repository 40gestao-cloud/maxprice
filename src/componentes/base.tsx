import {
  type ButtonHTMLAttributes,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
  type SyntheticEvent,
  useEffect,
  useRef,
} from 'react'

import { type Nicho, NICHOS } from '../simulacao/nichos'
import { Icone, type NomeIcone } from './Icone'

const ESTILOS = {
  principal: 'relevo bg-marca text-white',
  /** os dois para fundo na cor da área */
  claro: 'relevo [--relevo:var(--color-marca-suave)] bg-white text-marca',
  contorno: 'border-2 border-marca-suave text-white hover:bg-marca-escura',
  /** claro com contorno e base na cor da área: não some no fundo cinza */
  secundario:
    'bg-marca-clara text-marca shadow-[inset_0_0_0_2px_var(--color-marca-suave),0_3px_0_var(--color-marca-media)] hover:bg-linha',
  perigoSuave:
    'bg-erro-claro text-erro shadow-[inset_0_0_0_2px_#f0b6b2,0_3px_0_var(--color-erro)] hover:bg-erro hover:text-white',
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

/**
 * Atalho: chip com seta, menor que os botões de ação, para "ver mais", "fazer",
 * "completar". Nunca texto solto: tem contorno e base, como os outros botões.
 * Contrasta com o que está atrás: azul-claro sobre o branco, branco sobre o azul-claro.
 * Sem href vira só o desenho, para ir dentro de um cartão que já é o link
 * (o cartão inteiro leva o "group" para a seta andar).
 */
export function Atalho({
  href,
  fundo = 'branco',
  children,
}: {
  href?: string
  fundo?: 'branco' | 'claro'
  children: ReactNode
}) {
  const classes = `group/atalho inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full py-1.5 pr-3 pl-4 text-sm font-extrabold whitespace-nowrap text-marca shadow-[inset_0_0_0_2px_var(--color-marca-suave),0_3px_0_var(--color-marca-media)] transition-transform motion-reduce:transition-none ${
    fundo === 'branco' ? 'bg-marca-clara' : 'bg-white'
  } ${href ? 'hover:-translate-y-0.5 active:translate-y-0.5' : ''}`
  const seta = (
    <Icone
      nome="seta"
      className="size-4 transition-transform group-hover:translate-x-0.5 group-hover/atalho:translate-x-0.5 motion-reduce:transition-none"
    />
  )
  return href ? (
    <a href={href} className={classes}>
      {children}
      {seta}
    </a>
  ) : (
    <span className={classes}>
      {children}
      {seta}
    </span>
  )
}

/** Situação, não ação: contorno tracejado e sem base, para não parecer botão. */
export const Situacao = ({ children }: { children: ReactNode }) => (
  <span className="inline-flex items-center rounded-full border-2 border-dashed border-borda px-3 py-1 text-sm font-bold text-secundario">
    {children}
  </span>
)

export function Painel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <section className={`cartao rounded-2xl bg-white p-4 sm:p-6 ${className}`}>{children}</section>
  )
}

const AVISOS = {
  aviso: {
    icone: 'atencao',
    canhoto: 'bg-lucro text-tinta',
    corpo: 'bg-aviso-claro text-tinta [--canhoto:var(--color-lucro-escuro)]',
  },
  erro: {
    icone: 'atencao',
    canhoto: 'bg-erro text-white',
    corpo: 'bg-erro-claro text-erro-escuro [--canhoto:var(--color-erro-escuro)]',
  },
  certo: {
    icone: 'certo',
    canhoto: 'bg-marca text-white',
    corpo: 'bg-marca-clara text-marca-escura [--canhoto:var(--color-marca-escura)]',
  },
} satisfies Record<string, { icone: NomeIcone; canhoto: string; corpo: string }>

/** Recado do app, como um talão: o canhoto na cor do caso, o picote e o texto. */
export function Aviso({ tipo, children }: { tipo: keyof typeof AVISOS; children: ReactNode }) {
  const { icone, canhoto, corpo } = AVISOS[tipo]
  return (
    <div
      role={tipo === 'erro' ? 'alert' : undefined}
      className={`talao flex overflow-hidden rounded-xl font-semibold ${corpo}`}
    >
      <span className={`talao-canhoto flex shrink-0 items-center pr-4 pl-3 ${canhoto}`}>
        <Icone nome={icone} className="size-7" />
      </span>
      <div className="min-w-0 flex-1 self-center py-3 pr-4 pl-2">{children}</div>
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

type PropsVazio = {
  icone: NomeIcone
  titulo?: string
  texto?: string
  /** o selo amarelo em cima do título: diz o caso em duas palavras */
  selo?: string
  children: ReactNode
}

/** Tela ou lista sem nada para mostrar: diz por quê e o que fazer. */
/**
 * Quando não há o que mostrar (link cortado, simulação apagada, faltam dados):
 * um painel na cor da área, com o desenho do caso ao fundo, em vez de um quadro
 * branco. Os botões dentro dele usam o estilo "claro".
 */
export function Vazio({ icone, titulo, texto, selo, children }: PropsVazio) {
  // a tela inteira é este aviso: o título recebe o foco, como o Titulo das outras telas
  const ref = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    window.scrollTo(0, 0)
    ref.current?.focus({ preventScroll: true })
  }, [])
  return (
    <section className="visor relative mt-5 overflow-hidden rounded-3xl bg-marca p-5 text-white sm:p-8 lg:p-10">
      <Icone
        nome={icone}
        className="absolute -right-10 -bottom-14 size-48 text-marca-escura sm:size-72"
      />
      <div className="relative flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-8">
        <span className="rounded-2xl bg-white p-4 text-marca shadow-[0_4px_0_var(--color-marca-escura)] sm:p-5">
          <Icone nome={icone} className="size-10 sm:size-14" />
        </span>
        <div className="min-w-0">
          {selo && (
            <p className="inline-flex rounded-full bg-marca-escura px-3 py-1 text-sm font-extrabold tracking-wide text-lucro uppercase">
              {selo}
            </p>
          )}
          {titulo && (
            <h1
              ref={ref}
              tabIndex={-1}
              className="mt-2 text-3xl leading-tight font-extrabold break-words sm:text-4xl"
            >
              {titulo}
            </h1>
          )}
          {texto && <p className="mt-2 max-w-2xl text-lg text-marca-clara sm:text-xl">{texto}</p>}
          <div className="mt-5 flex flex-wrap gap-3">{children}</div>
        </div>
      </div>
    </section>
  )
}

/**
 * O que toda janela (dialog) do app precisa para abrir e fechar direito:
 * - abre como modal ao montar;
 * - Esc e o fundo escuro fecham pelo React, como os botões;
 * - se o próprio navegador fechar a janela (o 2º Esc seguido no Chrome, o gesto
 *   de voltar no Android), o React também fica sabendo, senão ela não abriria
 *   mais e a página podia ficar sem rolar;
 * - ao fechar, o foco volta ao botão que abriu, para o teclado seguir dali;
 * - arrastar de dentro para fora não fecha: só um toque que começa e termina no fundo.
 */
export function useJanela(aoFechar: () => void) {
  const ref = useRef<HTMLDialogElement>(null)
  const comecouNoFundo = useRef(false)
  useEffect(() => {
    const abriu = document.activeElement
    const d = ref.current
    if (d && !d.open) d.showModal()
    return () => {
      if (abriu instanceof HTMLElement && abriu.isConnected) abriu.focus({ preventScroll: true })
    }
  }, [])
  return {
    ref,
    onCancel: (e: SyntheticEvent<HTMLDialogElement>) => {
      e.preventDefault()
      aoFechar()
    },
    onClose: aoFechar,
    onPointerDown: (e: PointerEvent<HTMLDialogElement>) => {
      comecouNoFundo.current = e.target === e.currentTarget
    },
    onClick: (e: MouseEvent<HTMLDialogElement>) => {
      if (comecouNoFundo.current && e.target === e.currentTarget) aoFechar()
      comecouNoFundo.current = false
    },
  }
}

type PropsConfirmar = {
  titulo: string
  children: ReactNode
  acao: string
  aoConfirmar: () => void
  aoFechar: () => void
  /** desenho do selo no topo; o padrão é a lixeira, porque quase sempre é para apagar */
  icone?: NomeIcone
}

/**
 * Pergunta antes de algo que não volta atrás. É do próprio app, nunca o confirm()
 * do navegador: uma nota com o topo em vermelho e picotado, o selo com o desenho
 * e os dois botões do mesmo tamanho, Cancelar primeiro.
 */
export function Confirmar({
  titulo,
  children,
  acao,
  aoConfirmar,
  aoFechar,
  icone = 'lixeira',
}: PropsConfirmar) {
  const janela = useJanela(aoFechar)
  return (
    <dialog
      {...janela}
      aria-labelledby="titulo-confirmar"
      aria-describedby="texto-confirmar"
      className="surgir m-auto w-[min(26rem,calc(100vw-2rem))] overflow-visible bg-transparent p-0 text-tinta backdrop:bg-tinta/70"
    >
      <div className="overflow-hidden rounded-3xl bg-white shadow-[0_6px_0_var(--color-erro-escuro)]">
        <div className="recibo bg-erro px-6 pt-6 pb-9 text-white">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-white text-erro shadow-[0_4px_0_var(--color-erro-escuro)]">
            <Icone nome={icone} className="size-8" />
          </span>
          <h2 id="titulo-confirmar" className="mt-4 text-2xl leading-tight font-extrabold">
            {titulo}
          </h2>
        </div>
        <div className="px-6 pt-4 pb-6">
          <p id="texto-confirmar" className="text-lg">
            {children}
          </p>
          <div className="mt-6 grid grid-cols-2 gap-3">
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
              <Icone nome={icone} className="size-5" />
              {acao}
            </Botao>
          </div>
        </div>
      </div>
    </dialog>
  )
}
