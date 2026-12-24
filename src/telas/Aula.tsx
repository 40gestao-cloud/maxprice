// A aula na tela: projeta em 16:9 e, no celular em pé, vira uma página que rola.
import {
  type CSSProperties,
  type ReactNode,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'

import { ALTURA_CENA, CENAS, type CorCena, LARGURA_CENA, type NomeCena } from '../aulas/cenas'
import { ICONES_AULA, type IconeAula } from '../aulas/icones'
import { numeroDaParte } from '../aulas/roteiro'
import type { Aula as TAula, Cartao, Duvida, Formula, Lado, Linha, Slide } from '../aulas/tipos'
import { casosDoNicho } from '../casos/casos'
import { BaixarPptx } from '../componentes/BaixarPptx'
import { useJanela } from '../componentes/base'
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
      // com uma explicação aberta, as setas não trocam o slide por trás dela
      if (document.querySelector('dialog[open]')) return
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
        // arrastar dentro de uma explicação aberta rola o texto, não troca o slide
        const naJanela = (e.target as HTMLElement).closest('dialog') !== null
        toque.current =
          t && e.touches.length === 1 && !naJanela ? { x: t.clientX, y: t.clientY } : null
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
        {/* lousa e tablet não têm a tecla Esc */}
        {cheia && (
          <button
            type="button"
            onClick={alternarCheia}
            aria-label="Sair da tela cheia"
            className={`${botao} order-last min-w-11 justify-center`}
          >
            <Icone nome="fechar" className="size-5" />
          </button>
        )}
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
 * slide se estica para os lados, em vez de deixar faixas vazias. No celular, em pé
 * ou deitado, é uma folha que rola (variantes `palco` e `folha`, no index.css):
 * reduzido para a altura do aparelho deitado, o texto ficaria ilegível.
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
      className="relative min-h-0 flex-1 overflow-x-hidden overflow-y-auto outline-offset-[-4px] focus-visible:outline-4 focus-visible:outline-white palco:overflow-hidden"
    >
      <div
        className="flex min-h-full flex-col bg-fundo text-tinta palco:absolute palco:top-1/2 palco:left-1/2 palco:h-[720px] palco:min-h-0 palco:w-(--largura) palco:-translate-1/2 palco:scale-(--escala) palco:overflow-hidden"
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
      <div className="relative flex flex-1 flex-col justify-center gap-8 overflow-hidden bg-marca p-6 text-white palco:p-20">
        <Figura
          nome={s.icone}
          className="absolute -right-16 -bottom-20 size-80 text-marca-escura palco:-right-24 palco:-bottom-40 palco:size-[640px]"
        />
        <div aria-hidden className="absolute top-[452px] right-20 folha:hidden">
          <p className="etiqueta flex items-center gap-12 bg-white py-9 pr-9 pl-11 text-[88px] leading-none font-extrabold text-marca">
            R$ ?
            <span className="size-11 rounded-full bg-marca ring-4 ring-marca-suave" />
          </p>
        </div>
        <div className="relative">
          <p className="text-lg font-bold palco:text-3xl">MaxPrice</p>
          <h2 className="mt-3 text-5xl leading-[1.05] font-extrabold palco:text-[104px]">
            {s.titulo}
            <span className="block text-marca-suave">{s.destaque}</span>
          </h2>
          <p className="mt-6 text-xl palco:max-w-[720px] palco:text-[34px] palco:leading-snug">
            {s.texto}
          </p>
        </div>
      </div>
    )
  }
  if (s.tipo === 'fim') return <Fim slide={s} aula={aula} />
  return (
    <>
      <header className="relative flex items-center gap-4 overflow-hidden bg-marca px-4 py-5 text-white palco:h-[148px] palco:shrink-0 palco:gap-7 palco:px-16 palco:py-0">
        <Figura
          nome={s.icone}
          className="absolute -right-8 -bottom-16 size-48 text-marca-escura folha:hidden palco:size-64"
        />
        <span className="rounded-xl bg-white p-2 text-marca palco:rounded-2xl palco:p-3.5">
          <Figura nome={s.icone} className="size-8 palco:size-14" />
        </span>
        <div className="relative min-w-0 flex-1">
          {s.parte && <SeloDaParte aula={aula} parte={s.parte} />}
          <h2 className="text-2xl leading-tight font-extrabold palco:text-[42px]">{s.titulo}</h2>
          {s.texto && <p className="mt-1 palco:text-[25px]">{s.texto}</p>}
        </div>
      </header>
      <div className="flex flex-1 flex-col justify-center gap-4 p-4 palco:gap-7 palco:px-16 palco:py-6">
        <Corpo slide={s} aula={aula} />
      </div>
      {s.lembre && (
        <div className="px-4 pb-5 palco:px-16 palco:pb-8">
          <div className="etiqueta-base">
            <p className="etiqueta flex items-center gap-4 bg-lucro py-4 pr-5 pl-5 text-lg leading-snug font-extrabold text-tinta [--corte:1.4rem] palco:py-5 palco:pr-8 palco:pl-8 palco:text-[28px]">
              <span className="flex-1">{s.lembre}</span>
              <span
                aria-hidden
                className="size-4 shrink-0 rounded-full bg-fundo ring-4 ring-marca-escura palco:size-6"
              />
            </p>
          </div>
        </div>
      )}
    </>
  )
}

/** Em que parte da aula o slide está: faz o papel dos antigos slides de abertura, sem gastar páginas. */
function SeloDaParte({ aula, parte }: { aula: TAula; parte: string }) {
  const { numero, total } = numeroDaParte(aula, parte)
  return (
    <p className="text-xs font-extrabold tracking-wide text-marca-clara uppercase palco:text-[19px]">
      Parte {numero} de {total} · {parte}
    </p>
  )
}

type Conteudo = Exclude<Slide, { tipo: 'capa' | 'fim' }>

function Corpo({ slide: s, aula }: { slide: Conteudo; aula: TAula }) {
  switch (s.tipo) {
    case 'roteiro':
      return (
        <ol className="grid gap-3 palco:grid-cols-3 palco:gap-6">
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
                className="relevo flex w-full items-center gap-4 rounded-2xl bg-white p-3 text-left [--relevo:var(--color-linha)] palco:h-full palco:min-h-52 palco:flex-col palco:items-start palco:gap-4 palco:p-7"
              >
                <span className="flex items-center gap-4 palco:w-full palco:justify-between">
                  <span className="rounded-xl bg-marca-clara p-2 text-marca palco:p-3">
                    <Figura nome={p.icone} className="size-8 palco:size-12" />
                  </span>
                  <span
                    aria-hidden
                    className="text-[44px] leading-none font-extrabold text-marca-suave folha:hidden"
                  >
                    {i + 1}
                  </span>
                </span>
                <span>
                  <span className="block text-lg leading-tight font-extrabold palco:text-[30px]">
                    {p.titulo}
                  </span>
                  <span className="block palco:mt-1 palco:text-[22px] palco:leading-snug">
                    {p.texto}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ol>
      )
    case 'conceito':
      return (
        <div className="grid gap-3 palco:grid-cols-[392px_1fr] palco:gap-6">
          <div className="relative flex flex-col items-start justify-center gap-4 rounded-2xl bg-lucro p-5 text-tinta [box-shadow:0_4px_0_var(--color-lucro-escuro)] palco:gap-6 palco:p-8">
            <p className="text-xl leading-snug font-extrabold palco:text-[33px]">{s.definicao}</p>
            {s.duvida && <CliqueAqui duvida={s.duvida} icone={s.icone} tom="branco" />}
          </div>
          <ul className="grid gap-3 palco:gap-4">
            {s.exemplos.map((e) => (
              <li
                key={e.titulo}
                className="cartao flex items-center gap-4 rounded-2xl bg-white p-3.5 palco:min-h-[118px] palco:gap-6 palco:px-6"
              >
                <span className="rounded-xl bg-marca-clara p-2.5 text-marca palco:rounded-2xl palco:p-3.5">
                  <Figura nome={e.icone} className="size-8 palco:size-12" />
                </span>
                <span>
                  <span className="block text-lg leading-tight font-extrabold palco:text-[27px]">
                    {e.titulo}
                  </span>
                  <span className="mt-0.5 block palco:text-[23px] palco:leading-tight">
                    {e.texto}
                  </span>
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
            className="flex h-16 gap-1 overflow-hidden rounded-2xl palco:h-32 palco:gap-1.5"
          >
            {s.partes.map((p) => (
              <span
                key={p.parte}
                className={`flex items-center justify-center font-extrabold palco:text-4xl ${CORES_FATIA[p.parte]} ${
                  p.parte === 'custo' ? 'text-white' : 'text-tinta'
                }`}
                style={{ width: `${p.percentual}%` }}
              >
                {p.percentual}%
              </span>
            ))}
          </div>
          <dl className="grid grid-cols-2 gap-3 palco:grid-cols-4 palco:gap-5">
            {s.partes.map((p) => (
              <div key={p.parte} className="cartao overflow-hidden rounded-2xl bg-white">
                <span aria-hidden className={`block h-3 ${CORES_FATIA[p.parte]}`} />
                <div className="p-3 palco:p-5">
                  <dt className="font-bold palco:text-[25px]">{p.rotulo}</dt>
                  <dd className="text-2xl font-extrabold palco:text-[42px]">{p.valor}</dd>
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
          <div className="grid gap-4 palco:grid-cols-[1fr_360px] palco:items-center palco:gap-8">
            <div className="cartao rounded-2xl bg-white p-4 palco:px-10 palco:py-8">
              <Linhas linhas={s.linhas} />
            </div>
            <Placa linha={s.total} />
          </div>
        )
      return (
        <>
          <div className="cartao rounded-2xl bg-white p-4 palco:px-10 palco:py-7">
            <Linhas linhas={s.linhas} />
            <Total linha={s.total} duvida={s.duvida} icone={s.icone} />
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
          <ol className="grid gap-3 palco:gap-4">
            {s.passos.map((p, i) => (
              <li
                key={p.rotulo}
                className="cartao relative grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-2 rounded-2xl bg-white p-3 palco:grid-cols-[auto_1fr_auto] palco:gap-x-6 palco:px-6 palco:py-4"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-marca font-extrabold text-white palco:size-14 palco:text-3xl">
                  {i + 1}
                </span>
                <span className="palco:flex palco:items-center palco:justify-between palco:gap-6 palco:text-[28px]">
                  <span className="block font-semibold">{p.rotulo}</span>
                  <span className="block font-extrabold text-marca palco:whitespace-nowrap">
                    {p.valor}
                  </span>
                </span>
                {p.duvida && (
                  <CliqueAqui
                    duvida={p.duvida}
                    icone={s.icone}
                    className="col-start-2 justify-self-start palco:col-start-3"
                  />
                )}
              </li>
            ))}
          </ol>
          <Blocos formula={s.formula} />
        </>
      )
    case 'comparar':
      return (
        <div className="grid gap-4 palco:grid-cols-2 palco:gap-8">
          {s.lados.map((l) => (
            <CartaoLado key={l.titulo} lado={l} icone={s.icone} />
          ))}
        </div>
      )
    case 'tabela': {
      // mais de quatro linhas: mais justas, para a frase de baixo caber no slide
      const justa = s.linhas.length > 4
      return (
        <table
          className={`w-full border-separate border-spacing-y-2 text-left palco:text-[30px] ${justa ? 'palco:border-spacing-y-2' : 'palco:border-spacing-y-3'}`}
        >
          <thead>
            <tr>
              {s.colunas.map((c) => (
                <th key={c} scope="col" className="px-3 font-bold text-marca palco:px-8">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {s.linhas.map(({ celulas: [a, b, c], situacao }) => (
              <tr key={a} className="font-extrabold">
                <th
                  scope="row"
                  className={`rounded-l-xl bg-white px-3 py-3 palco:px-8 ${justa ? 'palco:py-2' : 'palco:py-3'}`}
                >
                  {a}
                </th>
                <td className="bg-white px-3 whitespace-nowrap palco:px-8">{b}</td>
                <td
                  className={`rounded-r-xl px-3 palco:px-8 ${CORES_SITUACAO[situacao ?? 'zero']}`}
                >
                  {c}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )
    }
  }
}

const CORES_SITUACAO = {
  lucro: 'bg-lucro',
  zero: 'bg-marca-suave',
  prejuizo: 'bg-erro text-white',
}

const Linhas = ({ linhas }: { linhas: Linha[] }) => (
  <dl className="grid gap-3 palco:gap-4 palco:text-[27px]">
    {linhas.map((l) => (
      <div key={l.rotulo} className="flex items-baseline gap-2 palco:gap-4">
        <dt>{l.rotulo}</dt>
        <span aria-hidden className="min-w-3 flex-1 border-b-3 border-dotted border-linha" />
        {/* o que se tira do preço sai em vermelho, como o custo */}
        <dd
          className={`text-right font-bold whitespace-nowrap ${l.valor.startsWith('−') ? 'text-custo' : ''}`}
        >
          {l.valor}
        </dd>
      </div>
    ))}
  </dl>
)

// Mesma regra em toda a aula: custo e prejuízo em vermelho, lucro em amarelo, o resto na cor da área.
const ehCusto = (rotulo: string) => rotulo.startsWith('Custo')
const CORES_TOTAL: Record<string, string> = { Lucro: 'bg-lucro', Prejuízo: 'bg-erro text-white' }
const corDoTotal = (rotulo: string) =>
  CORES_TOTAL[rotulo] ?? (ehCusto(rotulo) ? 'bg-erro-claro text-custo' : 'bg-marca-clara')
const CORES_PLACA: Record<string, string> = {
  Lucro: 'bg-lucro text-tinta',
  Prejuízo: 'bg-erro text-white',
}

const Total = ({ linha, duvida, icone }: { linha: Linha; duvida?: Duvida; icone?: IconeAula }) => (
  <div
    className={`relative mt-4 flex items-center justify-between rounded-xl py-3 font-extrabold palco:mt-6 palco:gap-3 palco:px-6 palco:text-[30px] ${duvida ? 'gap-2 px-3 palco:py-2' : 'gap-3 px-4 palco:py-4'} ${corDoTotal(
      linha.rotulo,
    )}`}
  >
    {/* o nome do total é o termo novo da conta: a dúvida fica ao lado dele */}
    <span className="flex flex-wrap items-center gap-x-4 gap-y-2">
      {linha.rotulo}
      {duvida && icone && <CliqueAqui duvida={duvida} icone={icone} tom="branco" />}
    </span>
    <span
      className={`${duvida ? 'text-xl' : 'text-2xl'} whitespace-nowrap palco:text-[42px] palco:leading-none`}
    >
      {linha.valor}
    </span>
  </div>
)

/**
 * O resultado da conta numa etiqueta de preço pendurada: amarela se é lucro, vermelha se é
 * custo ou prejuízo e, no resto (o preço), na cor da área.
 */
function Placa({ linha }: { linha: Linha }) {
  const cor =
    CORES_PLACA[linha.rotulo] ??
    (ehCusto(linha.rotulo) ? 'bg-custo text-white' : 'bg-marca text-white')
  return (
    <div className="etiqueta-base">
      <p
        className={`placa flex flex-col items-center gap-1 px-5 pt-14 pb-6 text-center palco:gap-2 palco:pt-24 palco:pb-10 ${cor}`}
      >
        <span
          aria-hidden
          className="absolute top-5 size-5 rounded-full bg-fundo ring-4 ring-black/15 palco:top-9 palco:size-8"
        />
        <span className="text-lg font-bold palco:text-[28px] palco:leading-tight">
          {linha.rotulo}
        </span>
        <span className="text-4xl leading-none font-extrabold whitespace-nowrap palco:text-[50px]">
          {linha.valor}
        </span>
      </p>
    </div>
  )
}

function Blocos({ formula: f }: { formula: Formula }) {
  const bloco = 'rounded-2xl px-4 py-3 text-center palco:flex-1 palco:py-5'
  const sinal = 'text-center text-3xl leading-none font-extrabold text-marca palco:text-5xl'
  return (
    <div className="flex flex-col gap-2 palco:flex-row palco:items-center palco:gap-5">
      {[f.a, f.b].map((t, i) => (
        <span key={t.nome} className="contents">
          {i === 1 && <span className={sinal}>{f.sinal}</span>}
          <span
            className={`${bloco} ${t.nome.startsWith('Custo') ? 'bg-erro-claro text-custo' : 'bg-marca-clara'}`}
          >
            <span className="block palco:text-2xl">{t.nome}</span>
            <span className="block text-2xl font-extrabold palco:text-[40px]">{t.valor}</span>
          </span>
        </span>
      ))}
      <span className={sinal}>=</span>
      <span className={`${bloco} bg-marca text-white`}>
        <span className="block palco:text-2xl">{f.resultado.nome}</span>
        <span className="block text-2xl font-extrabold palco:text-[40px]">{f.resultado.valor}</span>
      </span>
    </div>
  )
}

const Cartoes = ({ cartoes, grande }: { cartoes: Cartao[]; grande: boolean }) => (
  <ul className="grid gap-3 palco:auto-cols-fr palco:grid-flow-col palco:gap-6">
    {cartoes.map((c) => (
      <li
        key={c.titulo}
        className={`cartao flex items-center gap-4 rounded-2xl bg-white p-4 palco:items-start palco:gap-5 palco:p-6 ${
          grande ? 'palco:flex-col palco:p-9' : ''
        }`}
      >
        {c.cena ? (
          <span className="flex shrink-0 justify-center rounded-xl bg-marca-clara px-2 pt-2 palco:w-full palco:rounded-2xl palco:px-4 palco:pt-4">
            <Cena nome={c.cena} className="h-16 w-auto palco:h-[180px]" />
          </span>
        ) : (
          <span className="rounded-xl bg-marca-clara p-2.5 text-marca palco:rounded-2xl palco:p-3.5">
            <Figura
              nome={c.icone}
              className={`size-8 ${grande ? 'palco:size-20' : 'palco:size-12'}`}
            />
          </span>
        )}
        <span>
          <span
            className={`block text-xl font-extrabold ${grande ? 'palco:text-[38px]' : 'palco:text-[29px] palco:leading-tight'}`}
          >
            {c.titulo}
          </span>
          <span
            className={`mt-1 block palco:leading-snug ${grande ? 'palco:mt-2 palco:text-[28px]' : 'palco:text-[24px]'}`}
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
  const alto = s.linhas.length > 4 ? 'palco:py-1.5' : 'palco:py-3.5'
  return (
    <table className="w-full border-separate border-spacing-y-1.5 text-[12.5px] palco:border-spacing-y-2.5 palco:text-[28px] palco:leading-tight">
      <thead>
        <tr>
          <td />
          {s.colunas.map((c) => (
            <th key={c} scope="col" className="px-0.5 align-bottom font-bold text-marca palco:px-4">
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
                className={`w-[58px] rounded-l-xl py-2.5 pr-0.5 pl-2 text-left font-semibold palco:w-auto palco:pl-8 ${alto} ${cor}`}
              >
                {l.rotulo}
              </th>
              {l.valores.map((v, i) => (
                <td
                  key={i}
                  className={`px-0.5 text-center font-extrabold tracking-tight last:rounded-r-xl palco:px-4 palco:tracking-normal palco:whitespace-nowrap ${cor}`}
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
    <div className="grid gap-4 palco:grid-cols-2 palco:gap-8">
      <CartaoLado lado={{ titulo: 'Os dados', linhas: s.dados }} />
      <div aria-live="polite" className="grid">
        {aberto ? (
          <CartaoLado lado={{ titulo: 'A resposta', marca: 'certo', ...s.resposta }} />
        ) : (
          <div className="flex flex-col justify-center gap-5 rounded-2xl bg-marca-clara p-5 palco:min-h-[400px] palco:gap-9 palco:p-10">
            <p className="text-2xl leading-tight font-extrabold text-marca palco:text-[42px]">
              {s.pergunta}
            </p>
            <button
              type="button"
              onClick={() => setAberto(true)}
              className="relevo min-h-12 rounded-2xl bg-marca px-6 font-extrabold text-white palco:min-h-20 palco:self-start palco:px-9 palco:text-[28px]"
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
    <ul className="grid gap-3 palco:grid-cols-3 palco:gap-6">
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
              className={`relevo grid w-full items-center gap-3 rounded-2xl p-4 text-left palco:h-48 palco:grid-cols-[1fr_auto] palco:grid-rows-[auto_1fr] palco:items-start palco:gap-x-4 palco:p-6 ${
                item.icone ? 'grid-cols-[auto_1fr_auto]' : 'grid-cols-[1fr_auto]'
              } ${cor}`}
            >
              {item.icone && (
                <span
                  className={`justify-self-start rounded-xl p-2 text-marca palco:rounded-2xl palco:p-3 ${visto ? 'bg-white' : 'bg-marca-clara'}`}
                >
                  <Figura nome={item.icone} className="size-7 palco:size-12" />
                </span>
              )}
              <span className="text-lg font-extrabold palco:col-span-2 palco:row-start-2 palco:self-end palco:text-[30px] palco:leading-tight">
                {item.nome}
              </span>
              <span
                aria-live="polite"
                className="text-right font-bold palco:col-start-2 palco:row-start-1 palco:text-[24px] palco:leading-tight"
              >
                {visto ? (
                  s.opcoes[item.resposta]
                ) : (
                  <>
                    <span className="sr-only">Ver a resposta</span>
                    <Figura nome="pergunta" className="size-7 text-marca palco:size-10" />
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

function CartaoLado({
  lado: l,
  icone = 'pergunta',
}: {
  lado: Omit<Lado, 'total'> & { total?: Linha }
  /** o desenho do slide, que vai para a janela da dúvida */
  icone?: IconeAula
}) {
  const errado = l.marca === 'errado'
  return (
    <section className="recibo-base relative">
      <div className="recibo overflow-hidden rounded-t-2xl bg-white pb-5 palco:pb-8">
        <div
          className={`flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3 text-white palco:px-8 palco:py-4 ${
            errado ? 'bg-erro' : 'bg-marca'
          }`}
        >
          <h3 className="flex items-center gap-3 text-xl font-extrabold palco:text-[32px]">
            {l.marca && (
              <Icone nome={errado ? 'fechar' : 'certo'} className="size-6 palco:size-9" />
            )}
            {l.titulo}
            {l.marca && <span className="sr-only">, {l.marca}</span>}
          </h3>
          {l.duvida && <CliqueAqui duvida={l.duvida} icone={icone} className="ml-auto" />}
        </div>
        <div className="p-4 palco:px-8 palco:pt-6 palco:pb-3">
          <Linhas linhas={l.linhas} />
          {l.total && <Total linha={l.total} />}
        </div>
      </div>
    </section>
  )
}

/**
 * O selo "Clique aqui" de um cartão com dúvida comum. O botão cobre o cartão inteiro
 * (o ::after vai até o pai com `relative`), então tocar em qualquer parte abre a
 * explicação. Nada de transform no botão: ele viraria a caixa do ::after e a área
 * de toque encolheria para o tamanho do selo.
 */
function CliqueAqui({
  duvida,
  icone,
  className = '',
  tom = 'lucro',
}: {
  duvida: Duvida
  icone: IconeAula
  className?: string
  /** branco sobre fundo amarelo ou colorido, para o selo não sumir no fundo */
  tom?: 'lucro' | 'branco'
}) {
  const [aberto, setAberto] = useState(false)
  const botao = useRef<HTMLButtonElement>(null)
  const jaAbriu = useRef(false)
  useEffect(() => {
    // a janela sai da página ao fechar: o foco volta ao cartão, para o teclado seguir dali
    if (aberto) jaAbriu.current = true
    else if (jaAbriu.current) botao.current?.focus()
  }, [aberto])
  const fechar = () => setAberto(false)
  return (
    <>
      <button
        ref={botao}
        type="button"
        aria-haspopup="dialog"
        onClick={() => setAberto(true)}
        className={`group rounded-full outline-offset-4 after:absolute after:inset-0 after:cursor-pointer after:rounded-2xl ${className}`}
      >
        <span
          className={`flex min-h-11 items-center gap-2 rounded-full py-1.5 pr-4 pl-2 text-base font-extrabold whitespace-nowrap text-tinta transition-transform ${
            tom === 'branco'
              ? 'bg-white shadow-[0_3px_0_var(--color-marca-escura)]'
              : 'bg-lucro shadow-[0_3px_0_#a88600]'
          } group-hover:-translate-y-0.5 group-active:translate-y-0.5 motion-reduce:transition-none palco:min-h-[52px] palco:gap-3 palco:pr-6 palco:pl-3 palco:text-[22px]`}
        >
          <span
            className={`flex size-7 items-center justify-center rounded-full palco:size-9 ${
              tom === 'branco' ? 'bg-lucro' : 'bg-white'
            }`}
          >
            <Figura nome="pergunta" className="size-5 text-marca palco:size-7" />
          </span>
          Clique aqui
          <span className="sr-only"> para entender: {duvida.pergunta}</span>
        </span>
      </button>
      {aberto && <JanelaDuvida duvida={duvida} icone={icone} aoFechar={fechar} />}
    </>
  )
}

/** Valores em reais, percentuais e números com vírgula: o que o aluno precisa achar no texto. */
const NUMERO = /(R\$\s?[\d.]+,\d{2}|\d+(?:,\d+)?%|\d+,\d+)/

const Destacar = ({ texto }: { texto: string }) =>
  texto.split(NUMERO).map((parte, i) =>
    i % 2 ? (
      <strong key={i} className="font-extrabold whitespace-nowrap text-marca">
        {parte}
      </strong>
    ) : (
      parte
    ),
  )

/**
 * A explicação de uma dúvida comum, como uma nota que sai da máquina: topo na cor
 * da área com o desenho do slide e o picote embaixo, cada parte da resposta num
 * cartão numerado e os valores em destaque. Fica fora da escala do slide (a janela
 * vai para a camada de cima), então o texto tem o tamanho da tela.
 */
function JanelaDuvida({
  duvida,
  icone,
  aoFechar,
}: {
  duvida: Duvida
  icone: IconeAula
  aoFechar: () => void
}) {
  const janela = useJanela(aoFechar)
  const titulo = useId()
  return (
    <dialog
      {...janela}
      aria-labelledby={titulo}
      className="surgir m-auto max-h-[calc(100dvh-1.5rem)] w-[min(46rem,calc(100vw-1.5rem))] overflow-y-auto rounded-3xl bg-transparent p-0 text-tinta backdrop:bg-marca-escura/85 xl:w-[min(64rem,calc(100vw-3rem))]"
    >
      <div className="overflow-hidden rounded-3xl bg-fundo shadow-[0_6px_0_var(--color-marca-escura)]">
        <div className="recibo relative overflow-hidden bg-marca px-5 pt-5 pr-16 pb-10 text-white sm:px-9 sm:pt-8 sm:pr-24 sm:pb-12">
          <Figura
            nome={icone}
            className="absolute -right-8 -bottom-12 size-44 text-marca-escura sm:-right-10 sm:-bottom-16 sm:size-64"
          />
          <button
            type="button"
            onClick={aoFechar}
            aria-label="Fechar"
            className="absolute top-3 right-3 z-[1] flex size-11 items-center justify-center rounded-xl bg-marca-escura hover:bg-white hover:text-marca sm:top-5 sm:right-5"
          >
            <Icone nome="fechar" className="size-5" />
          </button>
          <div className="relative flex items-start gap-4 sm:gap-6">
            <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-lucro text-tinta shadow-[0_4px_0_#a88600] max-sm:hidden xl:size-20">
              <Figura nome="pergunta" className="size-9 xl:size-12" />
            </span>
            <div>
              <p className="inline-flex items-center gap-2 rounded-full bg-marca-escura px-3 py-1 text-sm font-extrabold tracking-wide text-lucro uppercase sm:text-base">
                Dúvida comum
              </p>
              <h2
                id={titulo}
                className="mt-2 text-2xl leading-tight font-extrabold sm:mt-3 sm:text-[34px] xl:text-[46px]"
              >
                {duvida.pergunta}
              </h2>
            </div>
          </div>
        </div>
        <ol className="grid gap-3 px-4 pt-2 pb-5 sm:gap-4 sm:px-9 sm:pb-7 xl:gap-5">
          {duvida.resposta.map((p, i) => (
            <li
              key={p}
              className="cartao flex items-start gap-3 rounded-2xl bg-white p-3.5 leading-relaxed sm:gap-5 sm:p-5 sm:text-[22px] xl:p-6 xl:text-[30px]"
            >
              <span
                aria-hidden
                className="flex size-8 shrink-0 items-center justify-center rounded-full bg-marca-clara font-extrabold text-marca sm:size-10 xl:size-12"
              >
                {i + 1}
              </span>
              <p>
                <Destacar texto={p} />
              </p>
            </li>
          ))}
        </ol>
        <div className="px-4 pb-6 sm:px-9 sm:pb-8">
          <button
            type="button"
            onClick={aoFechar}
            className="relevo flex min-h-12 w-full items-center justify-center gap-3 rounded-2xl bg-lucro px-8 text-lg font-extrabold text-tinta [--relevo:#a88600] sm:min-h-14 sm:w-auto sm:text-xl xl:min-h-16 xl:px-10 xl:text-2xl"
          >
            <Icone nome="certo" className="size-5 xl:size-7" />
            Entendi
          </button>
        </div>
      </div>
    </dialog>
  )
}

function Fim({ slide: s, aula }: { slide: Extract<Slide, { tipo: 'fim' }>; aula: TAula }) {
  const botao =
    'relevo flex min-h-14 items-center justify-center gap-3 rounded-2xl px-6 text-lg font-extrabold palco:min-h-20 palco:px-9 palco:text-[30px]'
  return (
    <div className="relative flex flex-1 flex-col justify-center gap-6 overflow-hidden bg-marca p-5 text-white palco:gap-9 palco:px-20">
      <Figura
        nome={aula.slides[0]!.icone}
        className="absolute -right-24 -bottom-40 size-[560px] text-marca-escura folha:hidden"
      />
      <h2 className="relative text-4xl font-extrabold palco:text-[64px]">{s.titulo}</h2>
      <ul className="relative grid gap-4 palco:gap-5">
        {s.resumo.map((r) => (
          <li
            key={r}
            className="flex items-center gap-3 text-lg font-semibold palco:gap-5 palco:text-[29px]"
          >
            <span className="rounded-full bg-white p-1.5 text-marca palco:p-2">
              <Icone nome="certo" className="size-4 palco:size-7" />
            </span>
            {r}
          </li>
        ))}
      </ul>
      <div className="relative flex flex-col gap-3 palco:mt-2 palco:flex-row palco:gap-5">
        <a
          href={enderecos.treino(casosDoNicho(aula.nicho)[0]!.id)}
          className={`${botao} bg-white text-marca [--relevo:var(--color-marca-suave)]`}
        >
          Treinar com um caso
          <Icone nome="seta" className="size-5 palco:size-7" />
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
