// A aula na tela: projeta em 16:9 e, no celular em pé, vira uma página que rola.
import {
  type CSSProperties,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'

import { ALTURA_CENA, CENAS, type CorCena, LARGURA_CENA, type NomeCena } from '../aulas/cenas'
import { ICONES_AULA, type IconeAula } from '../aulas/icones'
import { numeroDaParte } from '../aulas/roteiro'
import type { Aula as TAula, Cartao, Formula, Lado, Linha, Slide } from '../aulas/tipos'
import { casosDoNicho } from '../casos/casos'
import { BaixarPptx } from '../componentes/BaixarPptx'
import { CORES_FATIA } from '../componentes/BarraPreco'
import { Icone } from '../componentes/Icone'
import { enderecos, trocarPor } from '../lib/rota'
import { NICHOS } from '../simulacao/nichos'

const LARGURA = 1280
const ALTURA = 720
const ARRASTO = 60

export function Aula({ aula, numero }: { aula: TAula; numero: number }) {
  const total = aula.slides.length
  const n = Math.min(numero, total - 1)
  const slide = aula.slides[n]!
  const tela = useRef<HTMLDivElement>(null)
  const toque = useRef<{ x: number; y: number } | null>(null)
  const [cheia, setCheia] = useState(false)

  const ir = (alvo: number) => {
    // troca sem empilhar: o voltar do aparelho sai da aula
    if (alvo >= 0 && alvo < total && alvo !== n) trocarPor(enderecos.aula(aula.nicho, alvo))
  }

  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.altKey || e.metaKey) return
      // espaço em cima de um botão é clique nele
      if (e.key === ' ' && (e.target as HTMLElement).closest('a, button')) return
      const alvo = {
        ArrowRight: n + 1,
        PageDown: n + 1,
        ' ': n + 1,
        ArrowLeft: n - 1,
        PageUp: n - 1,
        Home: 0,
        End: total - 1,
      }[e.key]
      if (alvo === undefined) return
      e.preventDefault()
      ir(alvo)
    }
    window.addEventListener('keydown', tecla)
    return () => window.removeEventListener('keydown', tecla)
  })

  useEffect(() => {
    const mudou = () => setCheia(document.fullscreenElement !== null)
    document.addEventListener('fullscreenchange', mudou)
    return () => document.removeEventListener('fullscreenchange', mudou)
  }, [])

  const alternarCheia = () =>
    void (cheia ? document.exitFullscreen() : tela.current?.requestFullscreen())?.catch(
      () => undefined,
    )

  const botao =
    'flex min-h-11 items-center gap-2 rounded-xl px-3 font-bold hover:bg-marca disabled:opacity-40'
  return (
    <div
      ref={tela}
      data-nicho={aula.nicho}
      className="aula flex h-dvh flex-col bg-marca-escura text-white"
      onTouchStart={(e) => {
        const t = e.touches[0]
        toque.current = t && e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null
      }}
      onTouchEnd={(e) => {
        const t = e.changedTouches[0]
        if (!t || !toque.current) return
        const dx = t.clientX - toque.current.x
        const dy = t.clientY - toque.current.y
        if (Math.abs(dx) > ARRASTO && Math.abs(dx) > 2 * Math.abs(dy)) ir(n + (dx < 0 ? 1 : -1))
      }}
    >
      {!cheia && (
        <header className="flex items-center gap-1 px-2 py-1.5 sm:px-4">
          <a href={enderecos.area(aula.nicho)} className={botao}>
            <Icone nome="fechar" className="size-5" />
            Sair
          </a>
          <h1 className="mx-auto truncate px-2 font-bold max-sm:sr-only">
            {slide.parte ?? aula.titulo}
          </h1>
          <BaixarPptx aula={aula} className={`${botao} max-sm:ml-auto`}>
            PPTX
          </BaixarPptx>
          {document.fullscreenEnabled && (
            <button type="button" onClick={alternarCheia} className={`${botao} max-sm:hidden`}>
              <Icone nome="ampliar" className="size-5" />
              Tela cheia
            </button>
          )}
        </header>
      )}

      {/* o slide é o conteúdo principal: o leitor de tela pula direto para ele */}
      <main className="flex min-h-0 flex-1 flex-col">
        <p aria-live="polite" className="sr-only">
          Slide {n + 1} de {total}: {slide.titulo}
        </p>
        <Palco key={n} nome={`Slide ${n + 1}`}>
          <Desenho slide={slide} aula={aula} />
        </Palco>
      </main>

      <nav aria-label="Slides" className="flex items-center gap-2 px-2 py-1.5 sm:px-4">
        <button type="button" disabled={n === 0} onClick={() => ir(n - 1)} className={botao}>
          <Icone nome="seta" className="size-5 rotate-180" />
          <span className="max-sm:sr-only">Anterior</span>
        </button>
        <span aria-hidden className="h-2 flex-1 overflow-hidden rounded-full bg-marca">
          <span
            className="block h-full rounded-full bg-white transition-[width] motion-reduce:transition-none"
            style={{ width: `${((n + 1) / total) * 100}%` }}
          />
        </span>
        <span className="font-bold whitespace-nowrap">
          {n + 1} de {total}
        </span>
        <button
          type="button"
          disabled={n === total - 1}
          onClick={() => ir(n + 1)}
          className={botao}
        >
          <span className="max-sm:sr-only">Próximo</span>
          <Icone nome="seta" className="size-5" />
        </button>
      </nav>
    </div>
  )
}

/**
 * Desenha com 720 de altura e amplia ou reduz até caber, como um projetor. A largura
 * é no mínimo 1280 e cresce até a borda da tela: numa tela mais larga que 16:9 o
 * slide se estica para os lados, em vez de deixar faixas vazias.
 */
function Palco({ children, nome }: { children: ReactNode; nome: string }) {
  const fora = useRef<HTMLDivElement>(null)
  const [medida, setMedida] = useState({ escala: 1, largura: LARGURA })
  useLayoutEffect(() => {
    const el = fora.current!
    const medir = () => {
      const escala = Math.min(el.clientWidth / LARGURA, el.clientHeight / ALTURA)
      // tela sem tamanho ainda (aba escondida): fica no desenho padrão
      if (!(escala > 0)) return setMedida({ escala: 1, largura: LARGURA })
      // até 21:9; além disso, sobra borda (tela de cinema não estica o slide sem fim)
      const largura = Math.min(Math.max(LARGURA, el.clientWidth / escala), (ALTURA * 21) / 9)
      setMedida({ escala, largura })
    }
    medir()
    const observador = new ResizeObserver(medir)
    observador.observe(el)
    return () => observador.disconnect()
  }, [])
  return (
    <div
      ref={fora}
      // no celular o slide rola: quem usa teclado também precisa chegar nele
      role="region"
      aria-label={nome}
      tabIndex={0}
      className="relative min-h-0 flex-1 overflow-x-hidden overflow-y-auto outline-offset-[-4px] focus-visible:outline-4 focus-visible:outline-white sm:overflow-hidden"
    >
      <div
        className="flex min-h-full flex-col bg-fundo text-tinta sm:absolute sm:top-1/2 sm:left-1/2 sm:h-[720px] sm:min-h-0 sm:w-(--largura) sm:-translate-1/2 sm:scale-(--escala) sm:overflow-hidden"
        style={{ '--escala': medida.escala, '--largura': `${medida.largura}px` } as CSSProperties}
      >
        {children}
      </div>
    </div>
  )
}

const Figura = ({ nome, className }: { nome: IconeAula; className: string }) => (
  <svg viewBox="0 0 256 256" fill="currentColor" aria-hidden className={`shrink-0 ${className}`}>
    <path d={ICONES_AULA[nome]} />
  </svg>
)

const TINTA_CENA: Record<CorCena, string> = {
  marca: 'var(--color-marca)',
  escura: 'var(--color-marca-escura)',
  media: 'var(--color-marca-media)',
  suave: 'var(--color-marca-suave)',
  clara: 'var(--color-marca-clara)',
  branco: '#fff',
}

/** A loja desenhada, nas cores da área. */
const Cena = ({ nome, className }: { nome: NomeCena; className: string }) => (
  <svg viewBox={`0 0 ${LARGURA_CENA} ${ALTURA_CENA}`} aria-hidden className={className}>
    {CENAS[nome].map((f, i) =>
      'd' in f ? (
        <path key={i} d={f.d} fill={TINTA_CENA[f.cor]} />
      ) : (
        <path
          key={i}
          d={ICONES_AULA[f.icone]}
          fill={TINTA_CENA[f.cor]}
          transform={`translate(${f.x} ${f.y}) scale(${f.tam / 256})`}
        />
      ),
    )}
  </svg>
)

function Desenho({ slide: s, aula }: { slide: Slide; aula: TAula }) {
  if (s.tipo === 'capa') {
    return (
      <div className="relative flex flex-1 flex-col justify-center gap-8 overflow-hidden bg-marca p-6 text-white sm:p-20">
        <Figura
          nome={s.icone}
          className="absolute -right-16 -bottom-20 size-80 text-marca-escura sm:-right-24 sm:-bottom-40 sm:size-[640px]"
        />
        <div aria-hidden className="absolute top-[452px] right-20 max-sm:hidden">
          <p className="etiqueta flex items-center gap-12 bg-white py-9 pr-9 pl-11 text-[88px] leading-none font-extrabold text-marca">
            R$ ?
            <span className="size-11 rounded-full bg-marca ring-4 ring-marca-suave" />
          </p>
        </div>
        <div className="relative">
          <p className="text-lg font-bold sm:text-3xl">MaxPrice</p>
          <h2 className="mt-3 text-5xl leading-[1.05] font-extrabold sm:text-[104px]">
            {s.titulo}
            <span className="block text-marca-suave">{s.destaque}</span>
          </h2>
          <p className="mt-6 text-xl sm:max-w-[720px] sm:text-[34px] sm:leading-snug">{s.texto}</p>
        </div>
      </div>
    )
  }
  if (s.tipo === 'fim') return <Fim slide={s} aula={aula} />
  if (s.tipo === 'abertura') return <Abertura slide={s} aula={aula} />
  return (
    <>
      <header className="relative flex items-center gap-4 overflow-hidden bg-marca px-4 py-5 text-white sm:h-[148px] sm:shrink-0 sm:gap-7 sm:px-16 sm:py-0">
        <Figura
          nome={s.icone}
          className="absolute -right-8 -bottom-16 size-48 text-marca-escura max-sm:hidden sm:size-64"
        />
        <span className="rounded-xl bg-white p-2 text-marca sm:rounded-2xl sm:p-3.5">
          <Figura nome={s.icone} className="size-8 sm:size-14" />
        </span>
        <div className="relative">
          <h2 className="text-2xl leading-tight font-extrabold sm:text-[42px]">{s.titulo}</h2>
          {s.texto && <p className="mt-1 sm:text-[25px]">{s.texto}</p>}
        </div>
      </header>
      <div className="flex flex-1 flex-col justify-center gap-4 p-4 sm:gap-7 sm:px-16 sm:py-6">
        <Corpo slide={s} aula={aula} />
      </div>
      {s.lembre && (
        <div className="px-4 pb-5 sm:px-16 sm:pb-8">
          <div className="etiqueta-base">
            <p className="etiqueta flex items-center gap-4 bg-lucro py-4 pr-5 pl-5 text-lg leading-snug font-extrabold text-tinta [--corte:1.4rem] sm:py-5 sm:pr-8 sm:pl-8 sm:text-[28px]">
              <span className="flex-1">{s.lembre}</span>
              <span
                aria-hidden
                className="size-4 shrink-0 rounded-full bg-fundo ring-4 ring-marca-escura sm:size-6"
              />
            </p>
          </div>
        </div>
      )}
    </>
  )
}

type Conteudo = Exclude<Slide, { tipo: 'capa' | 'fim' | 'abertura' }>

function Corpo({ slide: s, aula }: { slide: Conteudo; aula: TAula }) {
  switch (s.tipo) {
    case 'roteiro':
      return (
        <ol className="grid gap-3 sm:grid-cols-3 sm:gap-6">
          {s.partes.map((p, i) => (
            <li key={p.titulo}>
              <button
                type="button"
                onClick={() =>
                  trocarPor(
                    enderecos.aula(
                      aula.nicho,
                      aula.slides.findIndex((x) => x.parte === p.titulo),
                    ),
                  )
                }
                className="relevo flex w-full items-center gap-4 rounded-2xl bg-white p-3 text-left [--relevo:var(--color-linha)] sm:h-52 sm:flex-col sm:items-start sm:gap-4 sm:p-7"
              >
                <span className="flex items-center gap-4 sm:w-full sm:justify-between">
                  <span className="rounded-xl bg-marca-clara p-2 text-marca sm:p-3">
                    <Figura nome={p.icone} className="size-8 sm:size-12" />
                  </span>
                  <span
                    aria-hidden
                    className="text-[44px] leading-none font-extrabold text-marca-suave max-sm:hidden"
                  >
                    {i + 1}
                  </span>
                </span>
                <span>
                  <span className="block text-lg leading-tight font-extrabold sm:text-[30px]">
                    {p.titulo}
                  </span>
                  <span className="block sm:mt-1 sm:text-[22px] sm:leading-snug">{p.texto}</span>
                </span>
              </button>
            </li>
          ))}
        </ol>
      )
    case 'conceito':
      return (
        <div className="grid gap-3 sm:grid-cols-[392px_1fr] sm:gap-6">
          <p className="flex items-center rounded-2xl bg-lucro p-5 text-xl leading-snug font-extrabold text-tinta [box-shadow:0_4px_0_var(--color-lucro-escuro)] sm:p-8 sm:text-[33px]">
            {s.definicao}
          </p>
          <ul className="grid gap-3 sm:gap-4">
            {s.exemplos.map((e) => (
              <li
                key={e.titulo}
                className="cartao flex items-center gap-4 rounded-2xl bg-white p-3.5 sm:min-h-[118px] sm:gap-6 sm:px-6"
              >
                <span className="rounded-xl bg-marca-clara p-2.5 text-marca sm:rounded-2xl sm:p-3.5">
                  <Figura nome={e.icone} className="size-8 sm:size-12" />
                </span>
                <span>
                  <span className="block text-lg leading-tight font-extrabold sm:text-[27px]">
                    {e.titulo}
                  </span>
                  <span className="mt-0.5 block sm:text-[23px] sm:leading-tight">{e.texto}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )
    case 'quadro':
      return <Quadro slide={s} />
    case 'desafio':
      return <Desafio slide={s} />
    case 'partes':
      return (
        <>
          <div
            aria-hidden
            className="flex h-16 gap-1 overflow-hidden rounded-2xl sm:h-32 sm:gap-1.5"
          >
            {s.partes.map((p) => (
              <span
                key={p.parte}
                className={`flex items-center justify-center font-extrabold sm:text-4xl ${CORES_FATIA[p.parte]} ${
                  p.parte === 'custo' || p.parte === 'taxas' ? 'text-white' : 'text-tinta'
                }`}
                style={{ width: `${p.percentual}%` }}
              >
                {p.percentual}%
              </span>
            ))}
          </div>
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-5">
            {s.partes.map((p) => (
              <div key={p.parte} className="cartao overflow-hidden rounded-2xl bg-white">
                <span aria-hidden className={`block h-3 ${CORES_FATIA[p.parte]}`} />
                <div className="p-3 sm:p-5">
                  <dt className="font-bold sm:text-[25px]">{p.rotulo}</dt>
                  <dd className="text-2xl font-extrabold sm:text-[42px]">{p.valor}</dd>
                </div>
              </div>
            ))}
          </dl>
        </>
      )
    case 'conta':
      // sem fórmula, o resultado vira a etiqueta grande ao lado da conta
      if (!s.formula)
        return (
          <div className="grid gap-4 sm:grid-cols-[1fr_360px] sm:items-center sm:gap-8">
            <div className="cartao rounded-2xl bg-white p-4 sm:px-10 sm:py-8">
              <Linhas linhas={s.linhas} />
            </div>
            <Placa linha={s.total} />
          </div>
        )
      return (
        <>
          <div className="cartao rounded-2xl bg-white p-4 sm:px-10 sm:py-7">
            <Linhas linhas={s.linhas} />
            <Total linha={s.total} />
          </div>
          {s.formula && <Blocos formula={s.formula} />}
        </>
      )
    case 'cartoes':
      return (
        <>
          <Cartoes cartoes={s.cartoes} grande={!s.formula} />
          {s.formula && <Blocos formula={s.formula} />}
        </>
      )
    case 'classificar':
      return <Classificar slide={s} />
    case 'passos':
      return (
        <>
          <ol className="grid gap-3 sm:gap-4">
            {s.passos.map((p, i) => (
              <li
                key={p.rotulo}
                className="cartao flex items-center gap-3 rounded-2xl bg-white p-3 sm:gap-6 sm:px-6 sm:py-4"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-marca font-extrabold text-white sm:size-14 sm:text-3xl">
                  {i + 1}
                </span>
                <span className="flex-1 sm:flex sm:items-center sm:justify-between sm:gap-6 sm:text-[28px]">
                  <span className="block font-semibold">{p.rotulo}</span>
                  <span className="block font-extrabold text-marca sm:whitespace-nowrap">
                    {p.valor}
                  </span>
                </span>
              </li>
            ))}
          </ol>
          <Blocos formula={s.formula} />
        </>
      )
    case 'comparar':
      return (
        <div className="grid gap-4 sm:grid-cols-2 sm:gap-8">
          {s.lados.map((l) => (
            <CartaoLado key={l.titulo} lado={l} />
          ))}
        </div>
      )
    case 'tabela':
      return (
        <table className="w-full border-separate border-spacing-y-2 text-left sm:border-spacing-y-3 sm:text-[30px]">
          <thead>
            <tr>
              {s.colunas.map((c) => (
                <th key={c} scope="col" className="px-3 font-bold text-marca sm:px-8">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {s.linhas.map(({ celulas: [a, b, c], situacao }) => (
              <tr key={a} className="font-extrabold">
                <th scope="row" className="rounded-l-xl bg-white px-3 py-3 sm:px-8 sm:py-3">
                  {a}
                </th>
                <td className="bg-white px-3 whitespace-nowrap sm:px-8">{b}</td>
                <td className={`rounded-r-xl px-3 sm:px-8 ${CORES_SITUACAO[situacao ?? 'zero']}`}>
                  {c}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )
  }
}

const CORES_SITUACAO = {
  lucro: 'bg-lucro',
  zero: 'bg-marca-suave',
  prejuizo: 'bg-erro text-white',
}

const Linhas = ({ linhas }: { linhas: Linha[] }) => (
  <dl className="grid gap-3 sm:gap-4 sm:text-[27px]">
    {linhas.map((l) => (
      <div key={l.rotulo} className="flex items-baseline gap-2 sm:gap-4">
        <dt>{l.rotulo}</dt>
        <span aria-hidden className="min-w-3 flex-1 border-b-3 border-dotted border-linha" />
        <dd className="text-right font-bold whitespace-nowrap">{l.valor}</dd>
      </div>
    ))}
  </dl>
)

const CORES_TOTAL: Record<string, string> = { Lucro: 'bg-lucro', Prejuízo: 'bg-erro text-white' }

const Total = ({ linha }: { linha: Linha }) => (
  <p
    className={`mt-4 flex items-center justify-between gap-3 rounded-xl px-4 py-3 font-extrabold sm:mt-6 sm:px-6 sm:py-4 sm:text-[30px] ${
      CORES_TOTAL[linha.rotulo] ?? 'bg-marca-clara'
    }`}
  >
    <span>{linha.rotulo}</span>
    <span className="text-2xl whitespace-nowrap sm:text-[42px] sm:leading-none">{linha.valor}</span>
  </p>
)

/** O resultado da conta numa etiqueta de preço pendurada, na cor da área; vermelha se é prejuízo. */
function Placa({ linha }: { linha: Linha }) {
  const cor = linha.rotulo === 'Prejuízo' ? 'bg-erro text-white' : 'bg-marca text-white'
  return (
    <div className="etiqueta-base">
      <p
        className={`placa flex flex-col items-center gap-1 px-5 pt-14 pb-6 text-center sm:gap-2 sm:pt-24 sm:pb-10 ${cor}`}
      >
        <span
          aria-hidden
          className="absolute top-5 size-5 rounded-full bg-fundo ring-4 ring-black/15 sm:top-9 sm:size-8"
        />
        <span className="text-lg font-bold sm:text-[28px] sm:leading-tight">{linha.rotulo}</span>
        <span className="text-4xl leading-none font-extrabold whitespace-nowrap sm:text-[50px]">
          {linha.valor}
        </span>
      </p>
    </div>
  )
}

function Blocos({ formula: f }: { formula: Formula }) {
  const bloco = 'rounded-2xl px-4 py-3 text-center sm:flex-1 sm:py-5'
  const sinal = 'text-center text-3xl leading-none font-extrabold text-marca sm:text-5xl'
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-5">
      {[f.a, f.b].map((t, i) => (
        <span key={t.nome} className="contents">
          {i === 1 && <span className={sinal}>{f.sinal}</span>}
          <span className={`${bloco} bg-marca-clara`}>
            <span className="block sm:text-2xl">{t.nome}</span>
            <span className="block text-2xl font-extrabold sm:text-[40px]">{t.valor}</span>
          </span>
        </span>
      ))}
      <span className={sinal}>=</span>
      <span className={`${bloco} bg-marca text-white`}>
        <span className="block sm:text-2xl">{f.resultado.nome}</span>
        <span className="block text-2xl font-extrabold sm:text-[40px]">{f.resultado.valor}</span>
      </span>
    </div>
  )
}

const Cartoes = ({ cartoes, grande }: { cartoes: Cartao[]; grande: boolean }) => (
  <ul className="grid gap-3 sm:auto-cols-fr sm:grid-flow-col sm:gap-6">
    {cartoes.map((c) => (
      <li
        key={c.titulo}
        className={`cartao flex items-center gap-4 rounded-2xl bg-white p-4 sm:items-start sm:gap-5 sm:p-6 ${
          grande ? 'sm:flex-col sm:p-9' : ''
        }`}
      >
        {c.cena ? (
          <span className="flex shrink-0 justify-center rounded-xl bg-marca-clara px-2 pt-2 sm:w-full sm:rounded-2xl sm:px-4 sm:pt-4">
            <Cena nome={c.cena} className="h-16 w-auto sm:h-[180px]" />
          </span>
        ) : (
          <span className="rounded-xl bg-marca-clara p-2.5 text-marca sm:rounded-2xl sm:p-3.5">
            <Figura nome={c.icone} className={`size-8 ${grande ? 'sm:size-20' : 'sm:size-12'}`} />
          </span>
        )}
        <span>
          <span
            className={`block text-xl font-extrabold ${grande ? 'sm:text-[38px]' : 'sm:text-[29px] sm:leading-tight'}`}
          >
            {c.titulo}
          </span>
          <span
            className={`mt-1 block sm:leading-snug ${grande ? 'sm:mt-2 sm:text-[28px]' : 'sm:text-[24px]'}`}
          >
            {c.texto}
          </span>
        </span>
      </li>
    ))}
  </ul>
)

/** as mesmas cores das partes do preço */
const CORES_RESPOSTA = [
  'bg-marca text-white',
  'bg-marca-media text-white',
  'bg-marca-suave [--relevo:var(--color-marca-media)]',
] as const

function Quadro({ slide: s }: { slide: Extract<Slide, { tipo: 'quadro' }> }) {
  const alto = s.linhas.length > 4 ? 'sm:py-1.5' : 'sm:py-3.5'
  return (
    <table className="w-full border-separate border-spacing-y-1.5 text-[12.5px] sm:border-spacing-y-2.5 sm:text-[28px] sm:leading-tight">
      <thead>
        <tr>
          <td />
          {s.colunas.map((c) => (
            <th key={c} scope="col" className="px-0.5 align-bottom font-bold text-marca sm:px-4">
              {c}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {s.linhas.map((l) => {
          const cor = l.destaque ? CORES_LINHA[l.destaque] : 'bg-white'
          return (
            <tr key={l.rotulo}>
              <th
                scope="row"
                className={`rounded-l-xl py-2.5 pr-0.5 pl-2 text-left font-semibold sm:pl-8 ${alto} ${cor}`}
              >
                {l.rotulo}
              </th>
              {l.valores.map((v, i) => (
                <td
                  key={i}
                  className={`px-0.5 text-center font-extrabold last:rounded-r-xl sm:px-4 sm:whitespace-nowrap ${cor}`}
                >
                  {v}
                </td>
              ))}
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

const CORES_LINHA = { total: 'bg-marca text-white', lucro: 'bg-lucro' }

function Desafio({ slide: s }: { slide: Extract<Slide, { tipo: 'desafio' }> }) {
  const [aberto, setAberto] = useState(false)
  return (
    <div className="grid gap-4 sm:grid-cols-2 sm:gap-8">
      <CartaoLado lado={{ titulo: 'Os dados', linhas: s.dados }} />
      <div aria-live="polite" className="grid">
        {aberto ? (
          <CartaoLado lado={{ titulo: 'A resposta', marca: 'certo', ...s.resposta }} />
        ) : (
          <div className="flex flex-col justify-center gap-5 rounded-2xl bg-marca-clara p-5 sm:min-h-[400px] sm:gap-9 sm:p-10">
            <p className="text-2xl leading-tight font-extrabold text-marca sm:text-[42px]">
              {s.pergunta}
            </p>
            <button
              type="button"
              onClick={() => setAberto(true)}
              className="relevo min-h-12 rounded-2xl bg-marca px-6 font-extrabold text-white sm:min-h-20 sm:self-start sm:px-9 sm:text-[28px]"
            >
              Ver a resposta
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

function Classificar({ slide: s }: { slide: Extract<Slide, { tipo: 'classificar' }> }) {
  const [vistos, setVistos] = useState<number[]>([])
  return (
    <ul className="grid gap-3 sm:grid-cols-3 sm:gap-6">
      {s.itens.map((item, i) => {
        const visto = vistos.includes(i)
        const cor = !visto
          ? 'bg-white [--relevo:var(--color-linha)]'
          : CORES_RESPOSTA[item.resposta]
        return (
          <li key={item.nome}>
            <button
              type="button"
              onClick={() =>
                setVistos((v) => (v.includes(i) ? v.filter((x) => x !== i) : [...v, i]))
              }
              className={`relevo grid w-full items-center gap-3 rounded-2xl p-4 text-left sm:h-48 sm:grid-cols-[1fr_auto] sm:grid-rows-[auto_1fr] sm:items-start sm:gap-x-4 sm:p-6 ${
                item.icone ? 'grid-cols-[auto_1fr_auto]' : 'grid-cols-[1fr_auto]'
              } ${cor}`}
            >
              {item.icone && (
                <span
                  className={`justify-self-start rounded-xl p-2 text-marca sm:rounded-2xl sm:p-3 ${visto ? 'bg-white' : 'bg-marca-clara'}`}
                >
                  <Figura nome={item.icone} className="size-7 sm:size-12" />
                </span>
              )}
              <span className="text-lg font-extrabold sm:col-span-2 sm:row-start-2 sm:self-end sm:text-[30px] sm:leading-tight">
                {item.nome}
              </span>
              <span
                aria-live="polite"
                className="text-right font-bold sm:col-start-2 sm:row-start-1 sm:text-[24px] sm:leading-tight"
              >
                {visto ? (
                  s.opcoes[item.resposta]
                ) : (
                  <>
                    <span className="sr-only">Ver a resposta</span>
                    <Figura nome="pergunta" className="size-7 text-marca sm:size-10" />
                  </>
                )}
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}

function CartaoLado({ lado: l }: { lado: Omit<Lado, 'total'> & { total?: Linha } }) {
  const errado = l.marca === 'errado'
  return (
    <section className="recibo-base">
      <div className="recibo overflow-hidden rounded-t-2xl bg-white pb-5 sm:pb-8">
        <h3
          className={`flex items-center gap-3 px-4 py-3 text-xl font-extrabold text-white sm:px-8 sm:py-4 sm:text-[32px] ${
            errado ? 'bg-erro' : 'bg-marca'
          }`}
        >
          {l.marca && <Icone nome={errado ? 'fechar' : 'certo'} className="size-6 sm:size-9" />}
          {l.titulo}
          {l.marca && <span className="sr-only">, {l.marca}</span>}
        </h3>
        <div className="p-4 sm:px-8 sm:pt-6 sm:pb-3">
          <Linhas linhas={l.linhas} />
          {l.total && <Total linha={l.total} />}
        </div>
      </div>
    </section>
  )
}

/** Abre uma parte da aula: cor cheia, o número da parte e o desenho dela. */
function Abertura({
  slide: s,
  aula,
}: {
  slide: Extract<Slide, { tipo: 'abertura' }>
  aula: TAula
}) {
  const { numero, total } = numeroDaParte(aula, s.parte)
  // os três ícones rodeiam o principal, como figurinhas
  const volta = [
    'top-0 right-6 sm:right-12',
    'right-0 bottom-12 sm:bottom-24',
    'bottom-0 left-10 sm:left-20',
  ]
  return (
    <div className="relative flex flex-1 flex-col justify-center gap-6 overflow-hidden bg-marca p-6 text-white sm:flex-row sm:items-center sm:justify-between sm:gap-10 sm:px-20">
      <div className="relative sm:max-w-[640px]">
        <p className="inline-block rounded-full bg-white px-4 py-1.5 font-extrabold text-marca sm:px-6 sm:py-2 sm:text-[26px]">
          Parte {numero} de {total}
        </p>
        <h2 className="mt-4 text-5xl leading-[1.05] font-extrabold sm:mt-6 sm:text-[96px]">
          {s.titulo}
        </h2>
        {s.texto && (
          <p className="mt-4 text-xl text-marca-clara sm:mt-6 sm:text-[34px] sm:leading-snug">
            {s.texto}
          </p>
        )}
      </div>
      <div
        aria-hidden
        className="relative size-[220px] shrink-0 self-center sm:size-[440px] max-sm:order-first"
      >
        <span className="absolute inset-5 flex items-center justify-center rounded-full bg-marca-escura sm:inset-10">
          <Figura nome={s.icone} className="size-24 text-white sm:size-48" />
        </span>
        <span className="absolute top-1 left-2 flex size-16 items-center justify-center rounded-full bg-marca-suave text-4xl font-extrabold text-marca-escura ring-4 ring-marca sm:top-2 sm:left-4 sm:size-32 sm:text-[72px] sm:ring-8">
          {numero}
        </span>
        {s.icones.map((icone, i) => (
          <span
            key={icone}
            className={`absolute ${volta[i]} flex size-14 items-center justify-center rounded-full bg-white text-marca ring-4 ring-marca sm:size-28 sm:ring-8`}
          >
            <Figura nome={icone} className="size-7 sm:size-14" />
          </span>
        ))}
      </div>
    </div>
  )
}

function Fim({ slide: s, aula }: { slide: Extract<Slide, { tipo: 'fim' }>; aula: TAula }) {
  const botao =
    'relevo flex min-h-14 items-center justify-center gap-3 rounded-2xl px-6 text-lg font-extrabold sm:min-h-20 sm:px-9 sm:text-[30px]'
  return (
    <div className="relative flex flex-1 flex-col justify-center gap-6 overflow-hidden bg-marca p-5 text-white sm:gap-9 sm:px-20">
      <Figura
        nome={aula.slides[0]!.icone}
        className="absolute -right-24 -bottom-40 size-[560px] text-marca-escura max-sm:hidden"
      />
      <h2 className="relative text-4xl font-extrabold sm:text-[64px]">{s.titulo}</h2>
      <ul className="relative grid gap-4 sm:gap-5">
        {s.resumo.map((r) => (
          <li
            key={r}
            className="flex items-center gap-3 text-lg font-semibold sm:gap-5 sm:text-[29px]"
          >
            <span className="rounded-full bg-white p-1.5 text-marca sm:p-2">
              <Icone nome="certo" className="size-4 sm:size-7" />
            </span>
            {r}
          </li>
        ))}
      </ul>
      <div className="relative flex flex-col gap-3 sm:mt-2 sm:flex-row sm:gap-5">
        <a
          href={enderecos.treino(casosDoNicho(aula.nicho)[0]!.id)}
          className={`${botao} bg-white text-marca [--relevo:var(--color-marca-suave)]`}
        >
          Treinar com um caso
          <Icone nome="seta" className="size-5 sm:size-7" />
        </a>
        <a
          href={enderecos.nova(aula.nicho)}
          className={`${botao} bg-marca-media text-white`}
          aria-label={`Simular um preço em ${NICHOS[aula.nicho].nome}`}
        >
          Simular um preço
        </a>
      </div>
    </div>
  )
}
