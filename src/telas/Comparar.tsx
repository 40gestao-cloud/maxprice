// Dois cenários lado a lado: o aluno muda um dado e vê o que acontece com o preço.
import { Fragment, useEffect, useState } from 'react'

import { Atalho, Aviso, classesBotao, Painel, SubTitulo, Titulo, Vazio } from '../componentes/base'
import { BarraPreco } from '../componentes/BarraPreco'
import { CriarCopia } from '../componentes/CriarCopia'
import { Icone } from '../componentes/Icone'
import { nomeDe } from '../componentes/LinhaSimulacao'
import { partesDe } from '../componentes/partesDoPreco'
import { SemAcesso } from '../componentes/SemAcesso'
import { compararLados, conclusao, type Lado } from '../lib/comparar'
import { ehValorLongo, reais } from '../lib/numeros'
import { enderecos } from '../lib/rota'
import { aoMudarEmOutraAba, listar, type Simulacao } from '../lib/simulacoes'
import { custosFixosDoMes, precoDosCampos } from '../simulacao/interpretar'
import { NICHOS } from '../simulacao/nichos'

const ladoDe = (s: Simulacao): Lado | null => {
  const r = precoDosCampos(s.nicho, s.campos)
  return r.ok
    ? { memoria: r.valor.memoria, custosFixos: custosFixosDoMes(s.nicho, s.campos) }
    : null
}

type Props = { a: string; b?: string }

export function Comparar({ a, b }: Props) {
  const [lista, setLista] = useState<Simulacao[] | null>(null)
  const [falhou, setFalhou] = useState(false)

  useEffect(() => {
    const ler = () => void listar().then(setLista, () => setFalhou(true))
    ler()
    // mudou ou foi apagada em outra aba: os dois lados acompanham
    return aoMudarEmOutraAba(ler)
  }, [])

  // a que já está na tela continua, mesmo que uma leitura de depois falhe
  if (!lista) return falhou ? <SemAcesso /> : null
  const simA = lista.find((s) => s.id === a)
  const simB = b ? lista.find((s) => s.id === b) : undefined
  // a original foi apagada, mas a cópia segue aqui: compara com ela
  if (!simA && simB) return <Escolher base={simB} lista={lista} semOriginal />
  if (!simA) {
    return (
      <Vazio
        icone="simulacoes"
        titulo="Simulação não encontrada"
        selo="Não encontrada"
        texto="Ela foi apagada ou está salva em outro aparelho."
      >
        <a href={enderecos.simulacoes} className={classesBotao('claro')}>
          Minhas simulações
        </a>
      </Vazio>
    )
  }
  if (!simB) return <Escolher base={simA} lista={lista} />
  return <LadoALado simA={simA} simB={simB} />
}

type PropsEscolher = { base: Simulacao; lista: Simulacao[]; semOriginal?: boolean }

function Escolher({ base, lista, semOriginal = false }: PropsEscolher) {
  const outras = lista
    .filter((s) => s.id !== base.id && ladoDe(s))
    // primeiro as da mesma área, que é a comparação que faz sentido
    .sort((x, y) => Number(y.nicho === base.nicho) - Number(x.nicho === base.nicho))
  return (
    <div data-nicho={base.nicho}>
      <Titulo>Comparar cenários</Titulo>
      <p className="mt-2 text-lg text-secundario">
        Mude um dado de “{nomeDe(base)}” e veja o que acontece com o preço e o lucro.
      </p>
      {semOriginal && (
        <div className="mt-4">
          <Aviso tipo="aviso">
            A simulação original foi apagada. Escolha outra para comparar com esta.
          </Aviso>
        </div>
      )}
      <Painel className="mt-5">
        <SubTitulo>Criar outro cenário</SubTitulo>
        <p className="mt-1">
          Faz uma cópia com os mesmos dados. Troque o que quiser testar, por exemplo o canal de
          venda, o imposto ou o lucro, e volte aqui para comparar.
        </p>
        <CriarCopia sim={base} rotulo="Criar cópia para testar" />
      </Painel>
      {outras.length > 0 && (
        <Painel className="mt-4">
          <SubTitulo>Ou compare com uma que você já fez</SubTitulo>
          <ul className="mt-2 divide-y-2 divide-dashed divide-linha">
            {outras.map((s) => {
              const lado = ladoDe(s)!
              return (
                <li key={s.id} data-nicho={s.nicho}>
                  <a
                    href={enderecos.comparar(base.id, s.id)}
                    className="group flex items-center gap-3 rounded-xl py-3 hover:bg-marca-clara sm:-mx-2 sm:px-2"
                  >
                    <span className="rounded-xl bg-marca p-2 text-white">
                      <Icone nome={s.nicho} className="size-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-extrabold break-words">{nomeDe(s)}</span>
                      <span className="block text-sm text-secundario">
                        {NICHOS[s.nicho].nome}, {reais(lado.memoria.precoAoCliente)}
                      </span>
                    </span>
                    <Atalho>Comparar</Atalho>
                  </a>
                </li>
              )
            })}
          </ul>
        </Painel>
      )}
    </div>
  )
}

function LadoALado({ simA, simB }: { simA: Simulacao; simB: Simulacao }) {
  const a = ladoDe(simA)
  const b = ladoDe(simB)
  if (!a || !b) {
    const falta = a ? simB : simA
    return (
      <Vazio
        icone="comparar"
        titulo="Faltam dados"
        selo="Quase lá"
        texto={`“${nomeDe(falta)}” ainda não tem preço.`}
      >
        <a href={enderecos.dados(falta.id)} className={classesBotao('claro')}>
          Completar os dados
        </a>
      </Vazio>
    )
  }
  const linhas = compararLados(a, b)
  const longo = [a, b].some((l) => ehValorLongo(l.memoria.precoAoCliente))
  return (
    <>
      <Titulo>Comparar cenários</Titulo>
      <p
        role="status"
        className="mt-4 rounded-2xl bg-lucro px-4 py-3 text-lg font-extrabold text-tinta shadow-[0_3px_0_#a88600]"
      >
        {conclusao(a.memoria, b.memoria)}
      </p>
      <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4">
        <Cenario numero={1} sim={simA} lado={a} />
        <Cenario numero={2} sim={simB} lado={b} />
      </div>
      <Painel className="mt-4 px-3 sm:px-6">
        <SubTitulo>Linha por linha</SubTitulo>
        <table
          className={`mt-2 w-full border-collapse sm:text-base ${longo ? 'text-xs' : 'text-sm'}`}
        >
          <thead>
            <tr className="text-secundario">
              <th scope="col" className="py-2 text-left font-bold">
                <span className="sr-only">Parte</span>
              </th>
              <th scope="col" className="py-2 text-right font-bold">
                Cenário 1
              </th>
              <th scope="col" className="py-2 pl-2 text-right font-bold">
                Cenário 2
              </th>
            </tr>
          </thead>
          <tbody>
            {linhas.map((l) => (
              <Fragment key={l.rotulo}>
                {/* valores longos no celular: o nome sobe para uma linha só dele */}
                {longo && (
                  <tr aria-hidden className="border-t border-linha sm:hidden">
                    <td colSpan={3} className="pt-2.5 font-bold">
                      {l.rotulo}
                    </td>
                  </tr>
                )}
                <tr
                  className={`border-t border-linha align-top ${longo ? 'max-sm:border-t-0' : ''}`}
                >
                  <th
                    scope="row"
                    className={`py-2.5 text-left font-bold ${longo ? 'sm:pr-2' : 'pr-2'}`}
                  >
                    <span className={longo ? 'max-sm:sr-only' : ''}>{l.rotulo}</span>
                  </th>
                  <td
                    className={`py-2.5 text-right whitespace-nowrap ${l.melhor === 'a' ? 'font-extrabold' : ''}`}
                  >
                    {l.a}
                  </td>
                  <td
                    className={`py-2.5 pl-2 text-right whitespace-nowrap ${l.melhor === 'b' ? 'font-extrabold' : ''}`}
                  >
                    {l.b}
                    {l.diferenca && (
                      <span
                        className={`mt-0.5 block text-xs font-bold ${
                          l.melhor === 'b'
                            ? 'text-marca'
                            : l.melhor === 'a'
                              ? 'text-erro'
                              : 'text-secundario'
                        }`}
                      >
                        {l.diferenca}
                      </span>
                    )}
                  </td>
                </tr>
              </Fragment>
            ))}
          </tbody>
        </table>
        <p className="mt-3 text-sm text-secundario">
          Embaixo do cenário 2, quanto ele muda em relação ao 1. Em negrito, o lado melhor para o
          negócio.
        </p>
      </Painel>
      <div className="mt-6 grid gap-3 sm:flex sm:flex-wrap">
        <a href={enderecos.dados(simB.id)} className={classesBotao('secundario')}>
          <Icone nome="editar" className="size-5" />
          Mudar o cenário 2
        </a>
        <a href={enderecos.comparar(simA.id)} className={classesBotao('secundario')}>
          <Icone nome="comparar" className="size-5" />
          Comparar com outra
        </a>
      </div>
    </>
  )
}

function Cenario({ numero, sim, lado }: { numero: number; sim: Simulacao; lado: Lado }) {
  return (
    <a
      href={enderecos.resultado(sim.id)}
      data-nicho={sim.nicho}
      className="cartao group flex min-w-0 flex-col rounded-2xl bg-white p-3 sm:p-5"
    >
      <span className="inline-flex w-fit rounded-full bg-marca px-2.5 py-0.5 text-xs font-extrabold text-white sm:text-sm">
        Cenário {numero}
      </span>
      <span className="mt-2 block leading-snug font-extrabold break-words sm:text-lg">
        {nomeDe(sim)}
      </span>
      <span
        className={`mt-auto block pt-3 font-extrabold wrap-anywhere text-marca sm:text-3xl ${
          ehValorLongo(lado.memoria.precoAoCliente) ? 'text-base' : 'text-xl'
        }`}
      >
        {reais(lado.memoria.precoAoCliente)}
      </span>
      <span className="mt-2 block">
        <BarraPreco fatias={partesDe(lado.memoria)} tamanho="mini" />
      </span>
      <span className="mt-1 block text-xs font-bold text-secundario sm:text-sm">
        Lucro de {reais(lado.memoria.lucro)}
      </span>
    </a>
  )
}
