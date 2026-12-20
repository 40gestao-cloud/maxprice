// Treino guiado: o aluno faz a conta e o app explica o erro.
import { type FormEvent, useEffect, useMemo, useRef, useState } from 'react'

import { Aviso, Botao, classesBotao, Painel, Titulo } from '../componentes/base'
import { Entrada } from '../componentes/Campo'
import { medidaDe } from '../componentes/Itens'
import { type Caso, casoPorId, CASOS, casosDoNicho } from '../casos/casos'
import { type Avaliacao, avaliar, passosDoCaso } from '../casos/diagnostico'
import { lerBR } from '../lib/numeros'
import { enderecos } from '../lib/rota'
import { camposDaEtapa, type DefCampo } from '../simulacao/campos'
import { IDS_NICHOS, NICHOS } from '../simulacao/nichos'

export function Casos() {
  return (
    <>
      <Titulo>Treinar</Titulo>
      <p className="mt-2">Escolha um caso, faça as contas e confira cada passo.</p>
      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        {IDS_NICHOS.map((n) => (
          <section key={n}>
            <h2 className="text-lg font-extrabold">{NICHOS[n].nome}</h2>
            <ul className="mt-2 grid gap-2">
              {casosDoNicho(n).map((c) => (
                <li key={c.id}>
                  <a
                    href={enderecos.treino(c.id)}
                    className="flex min-h-14 items-center border-2 border-linha bg-white px-4 py-2 font-bold text-marca hover:border-marca hover:bg-marca-clara"
                  >
                    {c.titulo}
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
  if (caso) return <Exercicio caso={caso} />
  return (
    <>
      <Titulo>Caso não encontrado</Titulo>
      <a href={enderecos.casos} className={`mt-4 ${classesBotao()}`}>
        Ver os casos
      </a>
    </>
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
      <Titulo>{caso.titulo}</Titulo>
      <p className="mt-2 max-w-3xl">{caso.enunciado}</p>
      <div className="mt-4 grid items-start gap-4 lg:grid-cols-2">
        <DadosDoCaso caso={caso} />
        <div className="grid gap-4">
          <ol className="grid gap-2">
            {fins.map((fim, i) => {
              const p = passos[i]!
              return (
                <li key={p.id} className="border-l-8 border-marca bg-white p-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                    <span className="font-bold">
                      {i + 1}. {p.pergunta}
                    </span>
                    <span className="text-sm font-semibold text-secundario">{FIM[fim]}</span>
                  </div>
                  <p className="mt-1 text-xl font-extrabold text-marca">{p.resposta}</p>
                  <p>{p.explicacao}</p>
                </li>
              )
            })}
          </ol>
          {atual ? (
            <Painel>
              <form onSubmit={conferir} noValidate>
                <p className="text-sm font-semibold text-secundario">
                  Passo {fins.length + 1} de {passos.length}
                </p>
                <Entrada
                  id="resposta"
                  rotulo={atual.pergunta}
                  valor={texto}
                  aoMudar={setTexto}
                  antes={atual.unidade === 'R$' ? 'R$' : undefined}
                  depois={atual.unidade === '%' ? '%' : undefined}
                />
                {retorno && !retorno.certo && (
                  <div className="mt-4">
                    <Aviso tipo="erro">{retorno.mensagem}</Aviso>
                  </div>
                )}
                <div className="mt-5 flex flex-wrap justify-end gap-3">
                  {tentativas >= ERROS_PARA_VER && (
                    <Botao estilo="secundario" onClick={() => fechar('resposta')}>
                      Ver a resposta
                    </Botao>
                  )}
                  <Botao type="submit">Conferir</Botao>
                </div>
              </form>
            </Painel>
          ) : (
            <Fechamento caso={caso} fins={fins} rever={rever} aoRecomecar={recomecar} />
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
    <Painel>
      <p ref={placar} tabIndex={-1} className="bg-lucro p-4 text-xl font-extrabold">
        {dePrimeira} de {fins.length} de primeira
      </p>
      {rever.length > 0 && (
        <>
          <h2 className="mt-5 text-lg font-extrabold">O que rever</h2>
          <ul className="mt-2 grid list-disc gap-2 pl-5">
            {rever.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        </>
      )}
      <div className="mt-6 flex flex-wrap gap-3">
        <a href={enderecos.treino(proximo.id)} className={classesBotao()}>
          Próximo caso
        </a>
        <a href={enderecos.nova(caso.nicho, caso.id)} className={classesBotao('secundario')}>
          Abrir no simulador
        </a>
        <Botao estilo="secundario" onClick={aoRecomecar}>
          Refazer
        </Botao>
      </div>
    </Painel>
  )
}

function comUnidade(def: DefCampo, valor: string): string {
  if (def.id === 'rendimento' && valor === '1') return '1 porção'
  if (def.tipo === 'reais') return `R$ ${valor}`
  if (def.tipo === 'percentual') return `${valor}%`
  return def.tipo === 'quantidade' && def.unidade ? `${valor} ${def.unidade}` : valor
}

function DadosDoCaso({ caso: { nicho, campos } }: { caso: Caso }) {
  const defs = NICHOS[nicho].etapas
    .flatMap((_, etapa) => camposDaEtapa(nicho, etapa, campos))
    .filter((d) => d.id !== 'produto' && d.tipo !== 'escolha' && campos[d.id] !== '')
  const linhas = [
    ...campos.itens.map((i): [string, string] => [
      i.nome,
      nicho === 'gastronomia_alimentacao'
        ? `${i.bruto} ${medidaDe(i).uso}${i.liquido ? `, limpo ${i.liquido} ${medidaDe(i).uso}` : ''}, a R$\u00a0${i.preco} por ${medidaDe(i).rotulo}`
        : `R$ ${i.preco} com ${i.embalagem}, usa ${i.usada}`,
    ]),
    ...defs.map((d): [string, string] => [d.rotulo, comUnidade(d, campos[d.id])]),
    ...(campos.regime === 'mei' ? [['Imposto', 'MEI, só o DAS fixo'] as [string, string]] : []),
  ]
  return (
    <Painel>
      <h2 className="text-lg font-extrabold">Dados do caso</h2>
      <dl className="mt-2">
        {linhas.map(([rotulo, valor]) => (
          <div
            key={rotulo}
            className="flex items-baseline justify-between gap-4 border-b border-linha py-2"
          >
            <dt>{rotulo}</dt>
            <dd className="text-right font-bold">{valor}</dd>
          </div>
        ))}
      </dl>
    </Painel>
  )
}
