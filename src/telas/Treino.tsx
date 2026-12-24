// Treino guiado: o aluno faz a conta e o app explica o erro.
import { type FormEvent, useEffect, useMemo, useRef, useState } from 'react'

import {
  Atalho,
  Aviso,
  Botao,
  classesBotao,
  Confirmar,
  Painel,
  Situacao,
  SubTitulo,
  Titulo,
  Vazio,
} from '../componentes/base'
import { Etiqueta } from '../componentes/Etiqueta'
import { FichaDoCaso } from '../componentes/FichaDoCaso'
import {
  aoColarNumero,
  aoComecarComposicao,
  lerMudanca,
  useCampoDeReais,
} from '../componentes/useCampoDeReais'
import { Icone } from '../componentes/Icone'
import { type Caso, CASOS, casosDoNicho } from '../casos/casos'
import { casoDoTreino, novaSemente } from '../casos/variar'
import { type Avaliacao, avaliar, type IdPasso, passosDoCaso } from '../casos/diagnostico'
import { lerBR } from '../lib/numeros'
import { enderecos } from '../lib/rota'
import {
  aoApagarEmOutraAba,
  apagarProgresso,
  type Fim,
  guardarAndamento,
  guardarPlacar,
  lerAndamento,
  lerProgresso,
  type Placar,
} from '../lib/treino'
import { IDS_NICHOS, type Nicho, NICHOS } from '../simulacao/nichos'

const PASSOS: IdPasso[] = ['custo', 'percentuais', 'divisor', 'preco', 'lucro']

/** Da área com menos casos à que tem mais; no empate, a ordem de sempre. */
const AREAS = [...IDS_NICHOS].sort((a, b) => casosDoNicho(a).length - casosDoNicho(b).length)
const temMuitos = (n: Nicho) => casosDoNicho(n).length > 3
/** Com um número ímpar de áreas pequenas, a última ficaria sozinha na linha. */
const PEQUENAS = AREAS.filter((n) => !temMuitos(n))
const SOZINHA = PEQUENAS.length % 2 === 1 ? PEQUENAS.at(-1) : undefined

export function Casos() {
  const [progresso, setProgresso] = useState(lerProgresso)
  const [confirmar, setConfirmar] = useState(false)
  // zerado em outra aba, ou aparelho limpo nela: o placar daqui não vale mais
  useEffect(() => aoApagarEmOutraAba(() => setProgresso({})), [])
  // o botão que abriu a janela some junto com o placar: o foco vai para o título
  const [zerou, setZerou] = useState(false)
  useEffect(() => {
    if (zerou) document.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true })
  }, [zerou])
  const feitos = CASOS.filter((c) => progresso[c.id]).length
  const proximo = CASOS.find((c) => !progresso[c.id])
  return (
    <>
      <Titulo>Treinar</Titulo>
      <p className="mt-2">Escolha um caso, faça as contas e confira cada passo.</p>

      <section className="visor mt-5 grid gap-5 rounded-2xl bg-marca p-4 text-white sm:p-6 lg:grid-cols-[1fr_auto] lg:items-center">
        <div>
          <h2 className="font-bold">Seu progresso</h2>
          <p className="mt-1">
            <span className="text-4xl font-extrabold sm:text-5xl">{feitos}</span>
            <span className="text-lg font-bold"> de {CASOS.length} casos feitos</span>
          </p>
          {/* um traço por caso, na cor da área: aceso quando feito */}
          <span aria-hidden className="mt-3 flex max-w-md gap-1">
            {CASOS.map((c) => (
              <span
                key={c.id}
                data-nicho={c.nicho}
                className={`h-2.5 flex-1 rounded-full ${progresso[c.id] ? 'bg-lucro' : 'bg-marca-escura'}`}
              />
            ))}
          </span>
          <ol aria-label="Em cada caso" className="mt-5 flex flex-wrap gap-2 text-sm font-bold">
            {PASSOS.map((p, i) => (
              <li
                key={p}
                className="flex items-center gap-2 rounded-full bg-marca-escura py-1 pr-3 pl-1"
              >
                <span className="flex size-6 items-center justify-center rounded-full bg-white text-marca">
                  {i + 1}
                </span>
                {TITULOS[p]}
              </li>
            ))}
          </ol>
        </div>
        <div className="grid gap-3 lg:min-w-64">
          {proximo ? (
            <a
              href={enderecos.treino(proximo.id)}
              className={`${classesBotao('claro')} text-lg lg:min-w-64`}
            >
              {feitos === 0 ? 'Começar' : 'Continuar'}: {proximo.titulo}
              <Icone nome="seta" className="size-5 shrink-0" />
            </a>
          ) : (
            <p className="rounded-xl bg-lucro px-5 py-3 text-lg font-extrabold text-tinta">
              Todos os casos feitos!
            </p>
          )}
          {feitos > 0 && (
            <Botao estilo="contorno" onClick={() => setConfirmar(true)}>
              Zerar o progresso
            </Botao>
          )}
        </div>
      </section>
      {confirmar && (
        <Confirmar
          titulo="Zerar o progresso?"
          acao="Zerar"
          aoConfirmar={() => {
            apagarProgresso()
            setProgresso({})
            setZerou(true)
          }}
          aoFechar={() => setConfirmar(false)}
        >
          Os casos feitos neste aparelho voltam para “Não feito”. As simulações ficam. Não dá para
          desfazer.
        </Confirmar>
      )}

      {/* em tela larga, duas áreas por linha; as que têm mais casos vêm por último e ocupam
          a largura toda, como a que sobrar sem par, para nenhuma deixar um vazio do lado */}
      <div className="mt-8 grid gap-8 min-[1400px]:grid-cols-2">
        {AREAS.map((n) => {
          const casos = casosDoNicho(n)
          const daArea = casos.filter((c) => progresso[c.id]).length
          const muitos = temMuitos(n)
          return (
            <section
              key={n}
              data-nicho={n}
              aria-labelledby={`area-${n}`}
              className={muitos || n === SOZINHA ? 'min-[1400px]:col-span-2' : undefined}
            >
              <div className="flex items-center gap-3">
                <span className="rounded-xl bg-marca p-2 text-white">
                  <Icone nome={n} className="size-6" />
                </span>
                <h2 id={`area-${n}`} className="text-xl font-extrabold">
                  {NICHOS[n].nome}
                </h2>
                <span className="ml-auto rounded-full bg-marca-clara px-3 py-1 text-sm font-bold text-marca">
                  {daArea} de {casos.length}
                </span>
              </div>
              <ul
                className={`mt-3 grid gap-4 sm:grid-cols-3 ${muitos ? 'min-[1400px]:grid-cols-12!' : ''}`}
              >
                {casos.map((c) => (
                  <li
                    key={c.id}
                    className={
                      muitos
                        ? 'sm:max-[1399px]:last:nth-[3n+1]:col-span-3 min-[1400px]:col-span-3 min-[1400px]:nth-[n+5]:col-span-4'
                        : undefined
                    }
                  >
                    <CartaoDoCaso caso={c} placar={progresso[c.id]} />
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </div>
    </>
  )
}

/** O caso como uma nota da área: documento no topo, o que ensina e como foi. */
function CartaoDoCaso({ caso: c, placar }: { caso: Caso; placar: Placar | undefined }) {
  return (
    <a
      href={enderecos.treino(c.id)}
      className="recibo-base group block h-full rounded-t-2xl transition-transform hover:-translate-y-1 motion-reduce:transition-none"
    >
      <span className="recibo flex h-full flex-col overflow-hidden rounded-t-2xl bg-white">
        <span className="flex items-center gap-2 bg-marca px-4 py-2.5 text-sm font-bold text-white">
          <Icone nome={c.nicho} className="size-5" />
          {NICHOS[c.nicho].documento}
          <span className="ml-auto rounded-full bg-marca-escura px-2.5 py-0.5 text-xs whitespace-nowrap">
            Caso {CASOS.indexOf(c) + 1}
          </span>
        </span>
        <span className="flex flex-1 flex-col gap-2 px-4 pt-4 pb-8">
          <span className="text-lg leading-snug font-extrabold">{c.titulo}</span>
          <span className="self-start rounded-full bg-marca-clara px-2.5 py-0.5 text-sm font-bold text-marca">
            {c.tema}
          </span>
          <span className="mt-auto flex items-center justify-between gap-3 border-t-2 border-dashed border-borda pt-3 font-bold">
            {placar ? (
              <span className="flex items-center gap-2">
                <span className="rounded-full bg-lucro p-1 text-tinta">
                  <Icone nome="certo" className="size-4" />
                </span>
                {placar.acertos} de {placar.total} de primeira
              </span>
            ) : (
              <Situacao>Não feito</Situacao>
            )}
            <Atalho>{placar ? 'Refazer' : 'Fazer'}</Atalho>
          </span>
        </span>
      </span>
    </a>
  )
}

export function Treino({ id, semente }: { id: string; semente?: number }) {
  const caso = useMemo(() => casoDoTreino(id, semente), [id, semente])
  if (caso) {
    return (
      <div data-nicho={caso.nicho}>
        <Exercicio caso={caso} />
      </div>
    )
  }
  return (
    <Vazio
      icone="treinar"
      titulo="Caso não encontrado"
      selo="Não encontrado"
      texto="O link pode ter chegado cortado. Escolha o caso na lista."
    >
      <a href={enderecos.casos} className={classesBotao('claro')}>
        Ver os casos
      </a>
    </Vazio>
  )
}

const FIM: Record<Fim, string> = {
  primeira: 'De primeira',
  depois: 'Com ajuda',
  resposta: 'Resposta vista',
}
const ERROS_PARA_VER = 2
const TITULOS: Record<IdPasso, string> = {
  custo: 'Custo',
  percentuais: 'Percentuais',
  divisor: 'Markup divisor',
  preco: 'Preço de venda',
  lucro: 'Lucro',
}

function Exercicio({ caso }: { caso: Caso }) {
  const passos = useMemo(() => passosDoCaso(caso.nicho, caso.campos), [caso])
  const chave = `${caso.id}/${caso.semente ?? ''}`
  // recarregar a página, ou atualizar o app, não faz voltar ao primeiro passo
  const [inicial] = useState(() => lerAndamento(chave, passos.length))
  const [fins, setFins] = useState<Fim[]>(inicial.fins)
  const [texto, setTexto] = useState('')
  const [tentativas, setTentativas] = useState(inicial.tentativas)
  const [retorno, setRetorno] = useState<Avaliacao | null>(null)
  const [semSalvar, setSemSalvar] = useState(false)
  const [rever, setRever] = useState<string[]>(inicial.rever)
  useEffect(
    () => guardarAndamento(chave, passos.length, { fins, tentativas, rever }),
    [chave, passos.length, fins, tentativas, rever],
  )
  const atual = passos[fins.length]
  const deReais = useCampoDeReais(texto, setTexto)

  const fechar = (fim: Fim) => {
    const novos = [...fins, fim]
    setFins(novos)
    if (novos.length === passos.length) {
      const acertos = novos.filter((f) => f === 'primeira').length
      setSemSalvar(guardarPlacar(caso.id, { acertos, total: novos.length }) === 'falhou')
    }
    setTexto('')
    setTentativas(0)
    setRetorno(null)
    document.getElementById('resposta')?.focus()
  }
  const conferir = (ev: FormEvent) => {
    ev.preventDefault()
    if (!atual) return
    const a = avaliar(atual, texto)
    if (a.certo) return fechar(tentativas === 0 ? 'primeira' : 'depois')
    setRetorno(a)
    document.getElementById('resposta')?.focus()
    // texto que nem é número não conta como tentativa
    if (lerBR(texto) !== null) setTentativas(tentativas + 1)
    if (a.codigo && !rever.includes(a.mensagem)) setRever([...rever, a.mensagem])
  }
  const recomecar = () => {
    setFins([])
    setRever([])
    setTexto('')
    setTentativas(0)
    setRetorno(null)
  }
  // o aparelho foi limpo em outra aba: a próxima pessoa não acha o caso pela metade
  useEffect(() => aoApagarEmOutraAba(recomecar), [])

  return (
    <>
      <Titulo nicho={caso.nicho}>{caso.titulo}</Titulo>
      <p className="mt-3 max-w-3xl">{caso.enunciado}</p>
      <Sorteio caso={caso} />
      <div className="mt-4 grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
        <FichaDoCaso caso={caso} />
        <div className="grid min-w-0 grid-cols-1 gap-4">
          {!atual && (
            <Fechamento
              caso={caso}
              fins={fins}
              rever={rever}
              semSalvar={semSalvar}
              aoRecomecar={recomecar}
            />
          )}
          {fins.length > 0 && (
            <ol className="cartao divide-y divide-linha rounded-2xl bg-white px-4 sm:px-6">
              {fins.map((fim, i) => {
                const p = passos[i]!
                return (
                  <li key={p.id}>
                    {/* aberto só o que acabou de ser respondido */}
                    <details className="group" open={atual !== undefined && i === fins.length - 1}>
                      <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-3 gap-y-1 rounded-lg py-3 [&::-webkit-details-marker]:hidden">
                        <span className="rounded-full bg-marca p-1 text-white">
                          <Icone nome="certo" className="size-4" />
                        </span>
                        <span className="font-bold">{TITULOS[p.id]}</span>
                        <span className="ml-auto text-lg font-extrabold text-marca">
                          {p.resposta}
                        </span>
                        <Icone
                          nome="abaixo"
                          className="size-5 text-secundario group-open:rotate-180"
                        />
                      </summary>
                      <p className="pb-4 pl-9">
                        {p.explicacao}{' '}
                        <span className="ml-1 inline-block rounded-full bg-marca-clara px-2.5 py-0.5 text-sm font-bold text-marca">
                          {FIM[fim]}
                        </span>
                      </p>
                    </details>
                  </li>
                )
              })}
            </ol>
          )}
          {atual && (
            <section className="visor rounded-2xl bg-marca p-4 text-white sm:p-6">
              <form onSubmit={conferir} noValidate>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="font-bold">{TITULOS[atual.id]}</p>
                  <p className="sr-only">
                    Passo {fins.length + 1} de {passos.length}
                  </p>
                  <span aria-hidden className="flex gap-1.5">
                    {passos.map((p, i) => (
                      <span
                        key={p.id}
                        className={`flex size-7 items-center justify-center rounded-full text-sm font-extrabold ${
                          i === fins.length
                            ? 'bg-white text-marca'
                            : i < fins.length
                              ? 'bg-marca-media'
                              : 'bg-marca-escura'
                        }`}
                      >
                        {i < fins.length ? <Icone nome="certo" className="size-4" /> : i + 1}
                      </span>
                    ))}
                  </span>
                </div>
                <label
                  htmlFor="resposta"
                  className="mt-5 block text-xl leading-snug font-extrabold text-balance sm:text-2xl"
                >
                  {atual.pergunta}
                </label>
                <div className="caixa mt-5 flex items-center gap-2 rounded-xl border-4 border-marca-escura bg-marca-clara px-4 text-3xl font-extrabold text-marca-escura sm:text-4xl">
                  {atual.unidade === 'R$' && <span>R$</span>}
                  <input
                    id="resposta"
                    value={texto}
                    onChange={(e) => setTexto(lerMudanca(e))}
                    onPaste={aoColarNumero(texto, setTexto)}
                    onCompositionStart={aoComecarComposicao}
                    inputMode="decimal"
                    autoComplete="off"
                    maxLength={20}
                    aria-invalid={retorno ? true : undefined}
                    className="h-18 w-full min-w-0 text-right outline-none"
                    {...(atual.unidade === 'R$' ? deReais : {})}
                  />
                  {atual.unidade === '%' && <span>%</span>}
                </div>
                {retorno && !retorno.certo && (
                  <div className="mt-4 text-tinta">
                    <Aviso tipo="erro">{retorno.mensagem}</Aviso>
                  </div>
                )}
                <div className="mt-5 flex flex-wrap gap-3 *:flex-1">
                  {tentativas >= ERROS_PARA_VER && (
                    <Botao
                      estilo="contorno"
                      className="whitespace-nowrap"
                      onClick={() => fechar('resposta')}
                    >
                      Ver a resposta
                    </Botao>
                  )}
                  <Botao type="submit" estilo="claro" className="text-lg">
                    Conferir
                  </Botao>
                </div>
              </form>
            </section>
          )}
          {atual && fins.length > 0 && (
            <Botao estilo="secundario" className="justify-self-start" onClick={recomecar}>
              Começar de novo
            </Botao>
          )}
        </div>
      </div>
    </>
  )
}

/**
 * O mesmo caso com outros números: cada aluno faz a própria conta e não dá
 * para copiar o resultado do colega. O número fica no endereço, então a
 * página recarregada e o telão mostram a mesma conta.
 */
function Sorteio({ caso }: { caso: Caso }) {
  // sorteada uma vez por tela: o link não muda enquanto a pessoa lê
  const [proxima] = useState(() => novaSemente(caso.semente))
  return (
    <section
      aria-label="Números do caso"
      className="mt-4 flex max-w-3xl flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl bg-marca-clara p-3 sm:p-4"
    >
      <p className="min-w-0 flex-1 basis-60">
        {caso.semente ? (
          <>
            <strong>Números sorteados, nº {caso.semente}.</strong> Quem abrir o mesmo número faz a
            mesma conta.
          </>
        ) : (
          <>
            <strong>Números do caso.</strong> Sorteie outros para cada colega fazer uma conta
            diferente.
          </>
        )}
      </p>
      <div className="flex flex-wrap gap-3 max-sm:w-full max-sm:*:flex-1">
        {caso.semente !== undefined && (
          <a href={enderecos.treino(caso.id)} className={classesBotao('secundario')}>
            Números do caso
          </a>
        )}
        <a href={enderecos.treino(caso.id, proxima)} className={classesBotao()}>
          <Icone nome="sortear" className="size-5" />
          {caso.semente ? 'Sortear de novo' : 'Sortear outros números'}
        </a>
      </div>
    </section>
  )
}

type PropsFechamento = {
  caso: Caso
  fins: Fim[]
  rever: string[]
  semSalvar: boolean
  aoRecomecar: () => void
}

function Fechamento({ caso, fins, rever, semSalvar, aoRecomecar }: PropsFechamento) {
  const dePrimeira = fins.filter((f) => f === 'primeira').length
  const placar = useRef<HTMLParagraphElement>(null)
  // traz o resultado para a tela e faz o leitor de tela anunciar
  useEffect(() => placar.current?.focus(), [])
  // pelo id: o caso sorteado é uma cópia, com outros números
  const proximo = CASOS[(CASOS.findIndex((c) => c.id === caso.id) + 1) % CASOS.length]!
  return (
    <>
      <Etiqueta>
        <p ref={placar} tabIndex={-1} className="outline-none">
          <span className="block text-4xl font-extrabold sm:text-5xl">
            {dePrimeira} de {fins.length}
          </span>
          <span className="text-lg font-bold">
            {dePrimeira === 1 ? 'resposta certa' : 'respostas certas'} de primeira
          </span>
        </p>
        <span aria-hidden className="mt-4 flex gap-2">
          {fins.map((f, i) => (
            <span
              key={i}
              className={`h-3 w-9 rounded-full ${f === 'primeira' ? 'bg-lucro' : 'bg-marca-media'}`}
            />
          ))}
        </span>
      </Etiqueta>
      {semSalvar && (
        <Aviso tipo="aviso">
          Este navegador não deixou guardar o resultado. Na lista, este caso não muda.
        </Aviso>
      )}
      <Painel>
        {rever.length > 0 ? (
          <>
            <SubTitulo>O que rever</SubTitulo>
            <ul className="mt-3 grid gap-3">
              {rever.map((m) => (
                <li key={m} className="rounded-xl bg-marca-clara p-3">
                  {m}
                </li>
              ))}
            </ul>
          </>
        ) : (
          <SubTitulo>
            {dePrimeira === fins.length ? 'Você domina esta conta.' : 'Conta concluída.'}
          </SubTitulo>
        )}
        <div className="mt-5 flex flex-wrap gap-3 max-sm:*:w-full">
          <a href={enderecos.treino(proximo.id)} className={classesBotao()}>
            Próximo caso
            <Icone nome="seta" className="size-5" />
          </a>
          <a
            href={enderecos.nova(caso.nicho, caso.id, caso.semente)}
            className={classesBotao('secundario')}
          >
            Abrir no simulador
          </a>
          <Botao estilo="secundario" onClick={aoRecomecar}>
            Refazer
          </Botao>
        </div>
      </Painel>
    </>
  )
}
