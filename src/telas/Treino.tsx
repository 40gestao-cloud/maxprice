// Treino guiado: o aluno faz a conta e o app explica o erro.
import { type FormEvent, useEffect, useMemo, useRef, useState } from 'react'

import { Aviso, Botao, classesBotao, Painel, SubTitulo, Titulo, Vazio } from '../componentes/base'
import { Etiqueta } from '../componentes/Etiqueta'
import { FichaDoCaso } from '../componentes/FichaDoCaso'
import { Icone } from '../componentes/Icone'
import { type Caso, casoPorId, CASOS, casosDoNicho } from '../casos/casos'
import { type Avaliacao, avaliar, type IdPasso, passosDoCaso } from '../casos/diagnostico'
import { lerBR } from '../lib/numeros'
import { enderecos } from '../lib/rota'
import { IDS_NICHOS, NICHOS } from '../simulacao/nichos'

export function Casos() {
  return (
    <>
      <Titulo>Treinar</Titulo>
      <p className="mt-2">Escolha um caso, faça as contas e confira cada passo.</p>
      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        {IDS_NICHOS.map((n) => (
          <section key={n} data-nicho={n} className="cartao overflow-hidden rounded-2xl bg-white">
            <h2 className="flex items-center gap-3 bg-marca px-4 py-3 text-lg font-extrabold text-white">
              <Icone nome={n} className="size-7" />
              {NICHOS[n].nome}
            </h2>
            <ul className="grid divide-y divide-linha">
              {casosDoNicho(n).map((c) => (
                <li key={c.id}>
                  <a
                    href={enderecos.treino(c.id)}
                    className="flex min-h-14 items-center justify-between gap-3 px-4 py-2 font-bold -outline-offset-4 hover:bg-marca-clara"
                  >
                    {c.titulo}
                    <Icone nome="seta" className="size-5 text-marca" />
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  )
}

export function Treino({ id }: { id: string }) {
  const caso = casoPorId(id)
  if (caso) {
    return (
      <div data-nicho={caso.nicho}>
        <Exercicio caso={caso} />
      </div>
    )
  }
  return (
    <Vazio icone="treinar" titulo="Caso não encontrado">
      <a href={enderecos.casos} className={classesBotao()}>
        Ver os casos
      </a>
    </Vazio>
  )
}

/** Como o passo terminou: de primeira, depois de errar, ou vendo a resposta. */
type Fim = 'primeira' | 'depois' | 'resposta'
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
  const [fins, setFins] = useState<Fim[]>([])
  const [texto, setTexto] = useState('')
  const [tentativas, setTentativas] = useState(0)
  const [retorno, setRetorno] = useState<Avaliacao | null>(null)
  const [rever, setRever] = useState<string[]>([])
  const atual = passos[fins.length]

  const fechar = (fim: Fim) => {
    setFins([...fins, fim])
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
  }

  return (
    <>
      <Titulo nicho={caso.nicho}>{caso.titulo}</Titulo>
      <p className="mt-3 max-w-3xl">{caso.enunciado}</p>
      <div className="mt-4 grid items-start gap-4 lg:grid-cols-2">
        <FichaDoCaso caso={caso} />
        <div className="grid gap-4">
          {!atual && <Fechamento caso={caso} fins={fins} rever={rever} aoRecomecar={recomecar} />}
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
                <div className="flex items-center justify-between gap-3">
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
                    onChange={(e) => setTexto(e.target.value)}
                    inputMode="decimal"
                    autoComplete="off"
                    maxLength={20}
                    aria-invalid={retorno ? true : undefined}
                    className="h-18 w-full min-w-0 text-right outline-none"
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
        </div>
      </div>
    </>
  )
}

type PropsFechamento = { caso: Caso; fins: Fim[]; rever: string[]; aoRecomecar: () => void }

function Fechamento({ caso, fins, rever, aoRecomecar }: PropsFechamento) {
  const dePrimeira = fins.filter((f) => f === 'primeira').length
  const placar = useRef<HTMLParagraphElement>(null)
  // traz o resultado para a tela e faz o leitor de tela anunciar
  useEffect(() => placar.current?.focus(), [])
  const proximo = CASOS[(CASOS.indexOf(caso) + 1) % CASOS.length]!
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
          <a href={enderecos.nova(caso.nicho, caso.id)} className={classesBotao('secundario')}>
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
