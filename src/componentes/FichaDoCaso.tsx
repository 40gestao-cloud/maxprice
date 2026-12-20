// Os dados do caso no documento que cada área usa no trabalho de verdade.
import type { ReactNode } from 'react'

import { type Caso, CASOS } from '../casos/casos'
import { camposDaEtapa, type DefCampo, type Item } from '../simulacao/campos'
import { NICHOS } from '../simulacao/nichos'
import { Icone } from './Icone'
import { medidaDe } from './Itens'

function comUnidade(def: DefCampo, valor: string): string {
  if (def.id === 'rendimento' && valor === '1') return '1 porção'
  if (def.tipo === 'reais') return `R$\u00a0${valor}`
  if (def.tipo === 'percentual') return `${valor}%`
  return def.tipo === 'quantidade' && def.unidade ? `${valor} ${def.unidade}` : valor
}

export function FichaDoCaso({ caso }: { caso: Caso }) {
  const { nicho, campos } = caso
  const daEtapa = (etapa: number) =>
    camposDaEtapa(nicho, etapa, campos).filter(
      (d) => d.id !== 'produto' && d.tipo !== 'escolha' && campos[d.id] !== '',
    )
  const [nomeProducao, nomeFixo] = NICHOS[nicho].etapas
  const fixo = daEtapa(1)
  const linhas = (defs: DefCampo[]) =>
    defs.map((d) => <Linha key={d.id} rotulo={d.rotulo} valor={comUnidade(d, campos[d.id])} />)

  return (
    <div className="recibo-base lg:sticky lg:top-24">
      <section className="recibo overflow-hidden rounded-t-2xl bg-white pb-9">
        <header className="flex items-center gap-3 bg-marca px-4 py-4 text-white sm:px-6">
          <Icone nome={nicho} className="size-9" />
          <h2 className="text-xl leading-tight font-extrabold">{NICHOS[nicho].documento}</h2>
          <p className="ml-auto rounded-full bg-marca-escura px-3 py-1 text-sm font-bold whitespace-nowrap">
            {/* pelo id: o caso sorteado é uma cópia, com outros números */}
            Caso {CASOS.findIndex((c) => c.id === caso.id) + 1}
          </p>
        </header>
        <div className="grid gap-6 px-4 pt-5 sm:px-6">
          <Parte nome={nomeProducao}>
            {campos.itens.length > 0 && (
              <ul className="mb-3 divide-y divide-linha rounded-xl bg-fundo px-3 sm:px-4">
                {campos.itens.map((i) => (
                  <LinhaItem key={i.nome} item={i} receita={nicho === 'gastronomia_alimentacao'} />
                ))}
              </ul>
            )}
            <dl className="grid gap-2.5">{linhas(daEtapa(0))}</dl>
          </Parte>
          {fixo.length > 0 && (
            <Parte nome={nomeFixo}>
              <dl className="grid gap-2.5">{linhas(fixo)}</dl>
            </Parte>
          )}
          <Parte nome="Venda">
            <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {campos.regime === 'mei' && <Selo rotulo="Imposto, só o DAS fixo" valor="MEI" />}
              {[...daEtapa(2), ...daEtapa(3)].map((d) => (
                <Selo
                  key={d.id}
                  rotulo={d.rotulo}
                  valor={comUnidade(d, campos[d.id])}
                  lucro={d.id === 'lucro'}
                />
              ))}
            </dl>
          </Parte>
        </div>
      </section>
    </div>
  )
}

const Parte = ({ nome, children }: { nome: string; children: ReactNode }) => (
  <section>
    <h3 className="mb-3 font-extrabold text-marca">{nome}</h3>
    {children}
  </section>
)

/** Rótulo e valor ligados por pontos, como numa nota. */
const Linha = ({ rotulo, valor }: { rotulo: string; valor: string }) => (
  <div className="flex items-baseline gap-2">
    <dt>{rotulo}</dt>
    <span aria-hidden className="min-w-4 flex-1 border-b-3 border-dotted border-linha" />
    <dd className="font-bold whitespace-nowrap">{valor}</dd>
  </div>
)

function LinhaItem({ item: i, receita }: { item: Item; receita: boolean }) {
  const { uso, rotulo } = medidaDe(i)
  const quanto = !receita
    ? `Usa ${i.usada}`
    : i.liquido
      ? `${i.bruto} ${uso} bruto, ${i.liquido} ${uso} limpo`
      : `${i.bruto} ${uso}`
  return (
    <li className="flex items-center justify-between gap-3 py-2.5">
      <span>
        <span className="block font-bold">{i.nome}</span>
        <span className="block text-sm">{quanto}</span>
      </span>
      <span className="text-right whitespace-nowrap">
        <span className="block font-bold">R$&nbsp;{i.preco}</span>
        <span className="block text-sm">
          {receita ? `por ${rotulo}` : `embalagem com ${i.embalagem}`}
        </span>
      </span>
    </li>
  )
}

type PropsSelo = { rotulo: string; valor: string; lucro?: boolean }

const Selo = ({ rotulo, valor, lucro = false }: PropsSelo) => (
  <div
    className={`rounded-xl p-3 ${
      lucro
        ? 'col-span-full flex items-center justify-between gap-3 bg-lucro'
        : 'flex flex-col-reverse justify-end bg-marca-clara'
    }`}
  >
    <dt className={lucro ? 'font-bold' : 'text-sm leading-snug'}>{rotulo}</dt>
    <dd className={`text-2xl font-extrabold ${lucro ? '' : 'text-marca'}`}>{valor}</dd>
  </div>
)
