import { type ReactNode, useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'

import { Atalho, Aviso, Botao, classesBotao, Confirmar, Titulo } from '../componentes/base'
import { BarraPreco } from '../componentes/BarraPreco'
import { EtiquetaMini } from '../componentes/Etiqueta'
import { CopiaDeSeguranca } from '../componentes/CopiaDeSeguranca'
import { Icone } from '../componentes/Icone'
import { nomeDe } from '../componentes/LinhaSimulacao'
import { partesDe } from '../componentes/partesDoPreco'
import { porcento, reais } from '../lib/numeros'
import { enderecos } from '../lib/rota'
import { aoMudarEmOutraAba, apagar, apagarTudo, listar, type Simulacao } from '../lib/simulacoes'
import { apagarProgresso, lerProgresso } from '../lib/treino'
import { precoDosCampos } from '../simulacao/interpretar'
import { IDS_NICHOS, type Nicho, NICHOS } from '../simulacao/nichos'

/** O que uma simulação guardada permite: diz ao aluno por que vale salvar. */
const SERVE_PARA = [
  { icone: 'simulacoes', texto: 'Voltar e mudar a conta' },
  { icone: 'comparar', texto: 'Comparar dois cenários' },
  { icone: 'imprimir', texto: 'Imprimir a conta' },
] as const

/**
 * A pasta ainda vazia: em vez de um quadro branco com "nenhuma", um convite na cor
 * da marca, com a etiqueta "R$ ?" da capa das aulas e um começo em cada área,
 * cada um na cor dela.
 */
function PastaVazia() {
  return (
    <section
      aria-labelledby="pasta-vazia"
      className="visor relative mt-5 overflow-hidden rounded-3xl bg-marca p-5 text-white sm:p-8 lg:p-10"
    >
      <Icone
        nome="simulacoes"
        className="absolute -right-12 -bottom-16 size-56 text-marca-escura sm:size-80"
      />
      <div className="relative grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-12">
        <div className="min-w-0">
          <p className="inline-flex rounded-full bg-marca-escura px-3 py-1 text-sm font-extrabold tracking-wide text-lucro uppercase">
            Pasta vazia
          </p>
          <h2
            id="pasta-vazia"
            className="mt-3 text-3xl leading-tight font-extrabold sm:text-4xl lg:text-5xl"
          >
            Seu primeiro preço começa aqui
          </h2>
          <p className="mt-3 max-w-2xl text-lg text-marca-clara sm:text-xl">
            Escolha a área do negócio e faça a conta. Cada preço fica guardado neste aparelho.
          </p>
          <nav aria-label="Começar um preço" className="mt-6">
            <p className="font-extrabold">Começar por</p>
            <ul className="mt-3 grid grid-cols-2 gap-3 min-[1500px]:grid-cols-6">
              {IDS_NICHOS.map((n) => (
                <li
                  key={n}
                  data-nicho={n}
                  className="last:col-span-2 min-[1500px]:col-span-2 min-[1500px]:nth-[n+4]:col-span-3"
                >
                  <a
                    href={enderecos.nova(n)}
                    className="group flex min-h-14 items-center gap-3 rounded-2xl bg-white p-2 pr-3 font-extrabold text-marca shadow-[0_4px_0_var(--color-marca-escura)] transition-transform hover:-translate-y-0.5 active:translate-y-0.5 motion-reduce:transition-none max-sm:flex-col max-sm:gap-1.5 max-sm:pr-2 max-sm:text-center"
                  >
                    <span className="rounded-xl bg-marca p-2 text-white">
                      <Icone nome={n} className="size-6" />
                    </span>
                    <span className="min-w-0 flex-1 break-words">{NICHOS[n].nome}</span>
                    <Icone
                      nome="seta"
                      className="size-5 shrink-0 opacity-60 group-hover:opacity-100 max-sm:hidden"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <ul className="mt-6 flex flex-wrap gap-2 sm:gap-3">
            {SERVE_PARA.map((u) => (
              <li
                key={u.texto}
                className="flex items-center gap-2 rounded-full bg-marca-escura py-1.5 pr-4 pl-1.5 font-bold"
              >
                <span className="rounded-full bg-white p-1.5 text-marca">
                  <Icone nome={u.icone} className="size-4" />
                </span>
                {u.texto}
              </li>
            ))}
          </ul>
        </div>
        {/* a etiqueta da capa das aulas: o preço que ainda vai ser descoberto */}
        <div aria-hidden className="etiqueta-base -rotate-6 max-lg:hidden">
          <p className="etiqueta flex items-center gap-8 bg-white py-7 pr-8 pl-10 text-7xl leading-none font-extrabold text-marca">
            R$ ?
            <span className="size-9 rounded-full bg-marca ring-4 ring-marca-suave" />
          </p>
        </div>
      </div>
    </section>
  )
}

const quando = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
})

export function Simulacoes() {
  const [lista, setLista] = useState<Simulacao[] | null>(null)
  const [falhou, setFalhou] = useState(false)
  /** o que o navegador recusou apagar: continua no aparelho, e a pessoa precisa saber */
  const [naoApagou, setNaoApagou] = useState<Simulacao | 'tudo' | null>(null)
  const [confirmar, setConfirmar] = useState<Simulacao | 'tudo' | null>(null)
  const [filtro, setFiltro] = useState<Nicho | null>(null)

  useEffect(() => {
    listar().then(setLista, () => setFalhou(true))
    // outra aba gravou ou apagou: a lista acompanha
    return aoMudarEmOutraAba(() => void listar().then(setLista, () => {}))
  }, [])

  const recarregar = () => listar().then(setLista, () => setFalhou(true))

  const remover = async (alvo: Simulacao | 'tudo') => {
    setNaoApagou(null)
    try {
      if (alvo === 'tudo') {
        apagarProgresso()
        await apagarTudo()
      } else {
        await apagar(alvo.id)
      }
    } catch {
      return setNaoApagou(alvo)
    }
    try {
      const restou = await listar()
      // o botão que abriu a janela sai junto com o cartão: o foco vai para o título
      flushSync(() => setLista(restou))
      if (document.activeElement === document.body) {
        document.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true })
      }
    } catch {
      setFalhou(true)
    }
  }

  const minhas = lista ?? []
  // quem só treinou também tem o que apagar
  const carregou = lista !== null || falhou
  const temOQueLimpar = carregou && (!!lista?.length || Object.keys(lerProgresso()).length > 0)
  const areas = IDS_NICHOS.filter((n) => minhas.some((s) => s.nicho === n))
  // a área filtrada pode ficar vazia depois de apagar
  const ativo = filtro && areas.includes(filtro) ? filtro : null
  const visiveis = minhas.filter((s) => !ativo || s.nicho === ativo)

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Titulo>Minhas simulações</Titulo>
          {lista && lista.length > 0 && (
            <p className="mt-1 text-secundario">
              {lista.length} {lista.length === 1 ? 'preço salvo' : 'preços salvos'} neste aparelho
            </p>
          )}
        </div>
        {lista && lista.length > 0 && (
          <a href={enderecos.inicio} className={`${classesBotao()} max-sm:w-full`}>
            <Icone nome="mais" className="size-5" />
            Nova simulação
          </a>
        )}
      </div>
      {falhou && (
        <div className="mt-4">
          <Aviso tipo="erro">Este navegador não deixou acessar os dados salvos.</Aviso>
        </div>
      )}
      {naoApagou && naoApagou !== 'tudo' && (
        <NaoApagou>O navegador não deixou apagar “{nomeDe(naoApagou)}”. Tente de novo.</NaoApagou>
      )}
      {lista?.length === 0 && <PastaVazia />}
      {lista && lista.length > 0 && (
        <>
          {areas.length > 1 && (
            <div
              role="group"
              aria-label="Mostrar"
              // no celular cabem todos numa linha, sem rolar para o lado: só o desenho e o número
              className="mt-5 flex gap-2 pt-2 pb-2 sm:flex-wrap sm:pt-1"
            >
              <Filtro ativo={!ativo} todas aoEscolher={() => setFiltro(null)}>
                Todas <Contagem>{minhas.length}</Contagem>
              </Filtro>
              {areas.map((n) => (
                <Filtro key={n} nicho={n} ativo={ativo === n} aoEscolher={() => setFiltro(n)}>
                  <Icone nome={n} className="size-5" />
                  {/* o nome some da tela no celular, mas o leitor de tela continua lendo */}
                  <span className="max-sm:sr-only">{NICHOS[n].nome}</span>
                  <Contagem>{minhas.filter((s) => s.nicho === n).length}</Contagem>
                </Filtro>
              ))}
            </div>
          )}
          <ul className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 min-[1400px]:grid-cols-4">
            {visiveis.map((s) => (
              <li key={s.id}>
                <CartaoSimulacao simulacao={s} aoApagar={() => setConfirmar(s)} />
              </li>
            ))}
          </ul>
        </>
      )}
      {/* num lugar só, com ou sem simulações: o recado de "trazidas" não some
          quando a primeira chega e a tela troca de vazia para a lista */}
      {lista && (
        <div className="mt-8">
          <CopiaDeSeguranca aoTrazer={() => void recarregar()} />
        </div>
      )}
      {(temOQueLimpar || naoApagou === 'tudo') && (
        <>
          {naoApagou === 'tudo' && (
            <NaoApagou>
              O navegador não deixou apagar as simulações deste aparelho. Tente de novo ou, antes de
              sair, limpe os dados deste site nas configurações do navegador.
            </NaoApagou>
          )}
          <div className="cartao mt-4 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl bg-white p-4 sm:p-5">
            <span className="rounded-2xl bg-erro-claro p-3 text-erro max-[359px]:hidden">
              <Icone nome="lixeira" className="size-7" />
            </span>
            <p className="min-w-48 flex-1">
              <strong className="block text-lg">Computador da escola?</strong>
              <span className="text-secundario">Baixe a cópia e apague tudo antes de sair.</span>
            </p>
            <Botao
              estilo="perigoSuave"
              className="max-sm:w-full"
              onClick={() => setConfirmar('tudo')}
            >
              <Icone nome="lixeira" className="size-5" />
              Limpar este aparelho
            </Botao>
          </div>
        </>
      )}
      {confirmar && (
        <Confirmar
          titulo={confirmar === 'tudo' ? 'Limpar este aparelho?' : `Apagar “${nomeDe(confirmar)}”?`}
          acao={confirmar === 'tudo' ? 'Apagar tudo' : 'Apagar'}
          aoConfirmar={() => void remover(confirmar)}
          aoFechar={() => setConfirmar(null)}
        >
          {confirmar === 'tudo'
            ? 'As simulações e o progresso do Treinar salvos aqui serão apagados. Não dá para desfazer.'
            : 'Não dá para desfazer.'}
        </Confirmar>
      )}
    </>
  )
}

/** Traz o aviso para a vista: quem apagou pode estar no fim de uma lista comprida. */
function NaoApagou({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    // com chaves: no Chrome novo, rolar devolve uma promessa, e o efeito não pode devolvê-la
    ref.current?.scrollIntoView?.({ block: 'center' })
  }, [])
  return (
    <div ref={ref} className="mt-4">
      <Aviso tipo="erro">{children}</Aviso>
    </div>
  )
}

type PropsFiltro = {
  nicho?: Nicho
  /** "Todas" não tem desenho: fica com a palavra e no tamanho dela */
  todas?: boolean
  ativo: boolean
  aoEscolher: () => void
  children: ReactNode
}

const Filtro = ({ nicho, todas = false, ativo, aoEscolher, children }: PropsFiltro) => (
  <button
    type="button"
    data-nicho={nicho}
    aria-pressed={ativo}
    onClick={aoEscolher}
    className={`relative flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full px-3 font-bold whitespace-nowrap sm:shrink-0 sm:px-4 ${
      todas ? 'shrink-0' : 'max-sm:flex-1'
    } ${
      ativo
        ? 'bg-marca text-white'
        : 'bg-white text-marca shadow-[inset_0_0_0_1px_var(--color-linha),0_3px_0_var(--color-borda)] hover:bg-marca-clara'
    }`}
  >
    {children}
  </button>
)

/** No celular vira um selinho no canto da pílula, como o número de avisos de um app. */
const Contagem = ({ children }: { children: ReactNode }) => (
  <span className="rounded-full bg-black/10 px-2 text-sm max-sm:absolute max-sm:-top-2 max-sm:-right-1.5 max-sm:min-w-5 max-sm:bg-lucro max-sm:px-1.5 max-sm:text-center max-sm:text-xs max-sm:leading-5 max-sm:text-tinta max-sm:shadow-[0_0_0_2px_var(--color-fundo)]">
    {children}
  </span>
)

type PropsCartao = { simulacao: Simulacao; aoApagar: () => void }

/** A simulação como uma nota da área: o preço na etiqueta e para onde ele vai. */
function CartaoSimulacao({ simulacao: s, aoApagar }: PropsCartao) {
  const r = precoDosCampos(s.nicho, s.campos)
  const m = r.ok ? r.valor.memoria : null
  return (
    <article data-nicho={s.nicho} className="recibo-base h-full">
      <div className="recibo flex h-full flex-col overflow-hidden rounded-t-2xl bg-white pb-6">
        <div className="flex items-center gap-2 bg-marca py-0.5 pr-1 pl-4 text-sm font-bold text-white">
          <Icone nome={s.nicho} className="size-5" />
          {NICHOS[s.nicho].nome}
          <span className="ml-auto font-medium whitespace-nowrap opacity-90">
            {quando.format(s.atualizadaEm)}
          </span>
          <button
            type="button"
            aria-label={`Apagar ${nomeDe(s)}`}
            data-dica="Apagar"
            onClick={aoApagar}
            className="dica dica-fim flex size-11 shrink-0 items-center justify-center rounded-lg hover:bg-marca-escura"
          >
            <Icone nome="lixeira" className="size-5" />
          </button>
        </div>
        {/* o corpo também abre, para quem toca no meio do cartão; no teclado,
            quem leva são os botões do rodapé, sem parar duas vezes no mesmo lugar */}
        <a
          href={m ? enderecos.resultado(s.id) : enderecos.dados(s.id)}
          tabIndex={-1}
          aria-hidden
          className="group flex flex-1 flex-col gap-4 px-4 pt-4"
        >
          <span className="flex flex-wrap items-start justify-between gap-3">
            <span className="min-w-0 flex-1 basis-32">
              <span className="block text-lg leading-snug font-extrabold break-words group-hover:underline">
                {nomeDe(s)}
              </span>
            </span>
            {m ? (
              <EtiquetaMini>{reais(m.precoAoCliente)}</EtiquetaMini>
            ) : (
              <span className="shrink-0 rounded-full bg-aviso-claro px-3 py-1 text-sm font-bold">
                Incompleta
              </span>
            )}
          </span>
          {m ? (
            <span className="mt-auto grid gap-2">
              <BarraPreco fatias={partesDe(m)} tamanho="mini" />
              <span className="flex items-center justify-between gap-3 text-sm">
                <span>
                  {m.situacao === 'prejuizo' ? 'Prejuízo de ' : 'Lucro de '}
                  <strong>{reais(m.lucro.abs())}</strong>
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 font-bold ${m.situacao === 'prejuizo' ? 'bg-erro-claro text-erro' : 'bg-lucro text-tinta'}`}
                >
                  {porcento(m.margemLucro, 1)} do preço
                </span>
              </span>
            </span>
          ) : (
            <span className="mt-auto text-sm text-secundario">
              Faltam dados para chegar ao preço.
            </span>
          )}
        </a>
        {/* o que dá para fazer com ela: mudar os números ou abrir o preço */}
        <div className="mx-4 mt-4 flex items-center justify-between gap-2 border-t-2 border-dashed border-borda pt-3">
          {m ? (
            <>
              <a
                href={enderecos.dados(s.id)}
                aria-label={`Editar dados de ${nomeDe(s)}`}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-extrabold text-marca shadow-[inset_0_0_0_2px_var(--color-marca-suave)] hover:bg-marca-clara"
              >
                <Icone nome="editar" className="size-4" />
                Editar dados
              </a>
              <Atalho href={enderecos.resultado(s.id)}>Ver o preço</Atalho>
            </>
          ) : (
            <span className="ml-auto">
              <Atalho href={enderecos.dados(s.id)}>Completar os dados</Atalho>
            </span>
          )}
        </div>
      </div>
    </article>
  )
}
