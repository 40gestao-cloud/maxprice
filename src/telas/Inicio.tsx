import { useEffect, useState } from 'react'

import { CASOS, casosDoNicho } from '../casos/casos'
import { Atalho, Botao, Painel, SubTitulo, Titulo } from '../componentes/base'
import { Icone } from '../componentes/Icone'
import { LinhaSimulacao } from '../componentes/LinhaSimulacao'
import { useInstalar } from '../lib/instalar'
import { enderecos } from '../lib/rota'
import { listar, type Simulacao } from '../lib/simulacoes'
import { IDS_NICHOS, NICHOS } from '../simulacao/nichos'

const RECENTES = 3

export function Inicio() {
  const [recentes, setRecentes] = useState<Simulacao[]>([])
  useEffect(() => {
    // sem acesso aos dados salvos, a tela só não mostra o "Continuar"
    listar().then(
      // as que chegaram dos alunos ficam na caixa do professor, não no Continuar
      (todas) => setRecentes(todas.filter((s) => !s.autor).slice(0, RECENTES)),
      () => undefined,
    )
  }, [])

  return (
    <>
      <Titulo>O que você vai precificar?</Titulo>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {IDS_NICHOS.map((n) => (
          <a
            key={n}
            data-nicho={n}
            href={enderecos.area(n)}
            className="relevo relative flex items-center gap-4 overflow-hidden rounded-2xl bg-marca p-4 text-white sm:flex-col sm:items-start sm:p-5"
          >
            <Icone
              nome={n}
              className="absolute -right-5 -bottom-8 hidden size-32 text-marca-escura sm:block"
            />
            <span className="rounded-xl bg-white p-2.5 text-marca">
              <Icone nome={n} className="size-8" />
            </span>
            <span className="relative min-w-0 flex-1">
              <span className="block text-xl font-extrabold sm:text-2xl">{NICHOS[n].nome}</span>
              <span className="block sm:mt-1">{NICHOS[n].exemplo}</span>
            </span>
            <span className="relative flex items-center gap-2 rounded-full bg-white p-2 font-bold text-marca sm:mt-2 sm:py-2 sm:pr-3 sm:pl-4">
              <span className="sr-only sm:not-sr-only">Começar</span>
              <Icone nome="seta" className="size-5" />
            </span>
          </a>
        ))}
      </div>

      <div className={`mt-6 grid gap-4 ${recentes.length > 0 ? 'lg:grid-cols-2' : ''}`}>
        {recentes.length > 0 && (
          <Painel className="flex flex-col">
            <div className="flex items-center justify-between gap-3">
              <SubTitulo>Continuar</SubTitulo>
              <Atalho href={enderecos.simulacoes} fundo="branco">
                Ver todas
              </Atalho>
            </div>
            <ul className="mt-2 grid divide-y divide-linha">
              {recentes.map((s) => (
                <LinhaSimulacao key={s.id} simulacao={s} />
              ))}
            </ul>
            {/* o fim do cartão leva a um preço novo: com poucas simulações, ele não fica vazio */}
            <nav aria-label="Novo preço" className="mt-auto border-t border-linha pt-4">
              <p className="font-bold">Começar um preço novo</p>
              <ul className="mt-2 grid grid-cols-2 gap-2">
                {IDS_NICHOS.map((n) => (
                  <li key={n} data-nicho={n}>
                    <a
                      href={enderecos.nova(n)}
                      className="flex min-h-11 items-center gap-2 rounded-xl bg-marca-clara px-3 font-bold text-marca hover:bg-marca hover:text-white"
                    >
                      <Icone nome={n} className="size-5 shrink-0" />
                      {NICHOS[n].nome}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </Painel>
        )}
        <section className="rounded-2xl bg-marca-clara p-4 shadow-[0_3px_0_var(--color-marca-suave)] sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <SubTitulo>Treinar com casos prontos</SubTitulo>
            <Atalho href={enderecos.casos} fundo="claro">
              Ver os {CASOS.length}
            </Atalho>
          </div>
          <p className="mt-1">Você faz a conta e o app mostra onde errou.</p>
          <ul
            className={`mt-4 grid gap-3 sm:grid-cols-2 ${recentes.length > 0 ? '' : 'lg:grid-cols-4'}`}
          >
            {IDS_NICHOS.map((n) => {
              const caso = casosDoNicho(n)[0]!
              return (
                <li key={n} data-nicho={n}>
                  <a
                    href={enderecos.treino(caso.id)}
                    className="recibo-base group block h-full rounded-t-xl transition-transform hover:-translate-y-1 motion-reduce:transition-none"
                  >
                    <span className="recibo flex h-full flex-col overflow-hidden rounded-t-xl bg-white">
                      <span className="flex items-center gap-2 bg-marca px-3 py-2 text-sm font-bold text-white">
                        <Icone nome={n} className="size-5" />
                        {NICHOS[n].documento}
                      </span>
                      <span className="flex flex-1 items-center justify-between gap-3 px-3 pt-3 pb-6 text-lg leading-snug font-extrabold">
                        {caso.titulo}
                        {/* a seta numa bolinha com base: mostra que o cartão é para tocar */}
                        <span className="shrink-0 rounded-full bg-marca-clara p-2 text-marca shadow-[inset_0_0_0_2px_var(--color-marca-suave),0_3px_0_var(--color-marca-media)]">
                          <Icone
                            nome="seta"
                            className="size-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
                          />
                        </span>
                      </span>
                    </span>
                  </a>
                </li>
              )
            })}
          </ul>
        </section>
      </div>

      <Instalar />
    </>
  )
}

function Instalar() {
  const { podeInstalar, mostrarPassosIOS, instalar } = useInstalar()
  const [passos, setPassos] = useState(false)
  if (!podeInstalar && !mostrarPassosIOS) return null
  return (
    <Painel className="mt-4 flex flex-wrap items-center gap-4">
      <img src="/icones/icone-192.png" alt="" className="size-14 rounded-xl" />
      <div className="min-w-56 flex-1">
        <SubTitulo>Instalar o MaxPrice</SubTitulo>
        <p className="mt-1">Funciona sem internet, direto da tela inicial.</p>
      </div>
      <Botao
        estilo="secundario"
        className="max-sm:w-full"
        onClick={() => (podeInstalar ? void instalar() : setPassos(true))}
      >
        Instalar
      </Botao>
      {passos && (
        <p className="w-full" role="status">
          No Safari, toque em Compartilhar e depois em “Adicionar à Tela de Início”.
        </p>
      )}
    </Painel>
  )
}
