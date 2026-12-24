// A tela de cada área: aprender, treinar e simular, nesta ordem.
import type { ReactNode } from 'react'

import { AULAS } from '../aulas'
import { casosDoNicho } from '../casos/casos'
import { BaixarPptx } from '../componentes/BaixarPptx'
import { classesBotao, Painel, Titulo } from '../componentes/base'
import { Icone } from '../componentes/Icone'
import { enderecos } from '../lib/rota'
import type { Nicho } from '../simulacao/nichos'

export function Area({ nicho }: { nicho: Nicho }) {
  const aula = AULAS[nicho]
  const capa = aula?.slides[0]
  const casos = casosDoNicho(nicho)
  // com muitos casos, a lista numa coluna só abriria um vazio no meio dos vizinhos:
  // em tela larga ela ganha duas colunas, e a capa e a etiqueta crescem com ela;
  // na média, fica ao lado dos dois empilhados
  const muitos = casos.length > 4
  const colunas = !aula
    ? 'lg:grid-cols-2'
    : muitos
      ? 'lg:grid-cols-2 xl:grid-cols-[1fr_1.4fr_1fr]'
      : 'lg:grid-cols-3'
  return (
    <div data-nicho={nicho}>
      <Titulo nicho={nicho}>Como você quer começar?</Titulo>
      <div className={`mt-5 grid gap-4 ${colunas}`}>
        {aula && (
          <Caminho
            titulo="Aprender"
            texto={`Aula em ${aula.slides.length} slides, para ler ou projetar.`}
          >
            <a
              href={enderecos.aula(nicho)}
              tabIndex={-1}
              aria-hidden
              className={`relative mt-4 flex aspect-video flex-col justify-center overflow-hidden rounded-xl bg-marca p-5 text-white max-lg:max-w-md ${muitos ? 'xl:aspect-auto xl:flex-1' : ''}`}
            >
              <Icone
                nome={nicho}
                className="absolute -right-6 -bottom-8 size-40 text-marca-escura"
              />
              <span className="relative text-2xl leading-tight font-extrabold xl:text-3xl">
                {capa?.titulo}
              </span>
              <span className="relative text-2xl leading-tight font-extrabold text-marca-suave xl:text-3xl">
                {capa?.tipo === 'capa' && capa.destaque}
              </span>
            </a>
            <div className="mt-auto grid gap-3 pt-5">
              <a href={enderecos.aula(nicho)} className={classesBotao()}>
                Abrir a aula
                <Icone nome="seta" className="size-5" />
              </a>
              <BaixarPptx aula={aula} className={classesBotao('secundario')} />
            </div>
          </Caminho>
        )}
        <Caminho
          titulo="Treinar"
          texto="Você faz a conta e o app mostra onde errou."
          className={muitos ? 'lg:max-xl:row-span-2' : ''}
        >
          <ul
            className={`mt-4 grid flex-1 auto-rows-fr gap-3 ${muitos ? 'sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2' : ''}`}
          >
            {casos.map((c) => (
              <li
                key={c.id}
                className={
                  muitos
                    ? 'sm:last:odd:col-span-2 lg:last:odd:col-span-1 xl:last:odd:col-span-2'
                    : undefined
                }
              >
                <a
                  href={enderecos.treino(c.id)}
                  className="flex min-h-16 items-center h-full justify-between gap-3 rounded-xl bg-marca-clara px-4 py-3 text-lg leading-snug font-extrabold text-marca hover:bg-marca hover:text-white"
                >
                  {c.titulo}
                  <Icone nome="seta" className="size-5" />
                </a>
              </li>
            ))}
          </ul>
        </Caminho>
        <Caminho titulo="Simular" texto="Com um produto ou serviço seu.">
          {/* a etiqueta tem a altura da capa da aula, e os dois botões também se repetem:
              as colunas ficam com o mesmo peso, sem vazio no meio */}
          <div
            aria-hidden
            className={`etiqueta-base mt-4 max-lg:max-w-md ${muitos ? 'xl:flex-1' : ''}`}
          >
            <div
              className={`etiqueta flex items-center max-lg:h-44 lg:aspect-video justify-between bg-marca pr-7 pl-6 text-5xl font-extrabold text-white lg:text-6xl ${muitos ? 'xl:aspect-auto xl:h-full' : ''}`}
            >
              R$ ?
              <span className="size-8 rounded-full bg-white ring-4 ring-marca-escura" />
            </div>
          </div>
          <div className="mt-auto grid gap-3 pt-5">
            <a href={enderecos.nova(nicho)} className={classesBotao()}>
              Nova simulação
              <Icone nome="seta" className="size-5" />
            </a>
            <a href={enderecos.simulacoes} className={classesBotao('secundario')}>
              <Icone nome="simulacoes" className="size-5" />
              Minhas simulações
            </a>
          </div>
        </Caminho>
      </div>
    </div>
  )
}

type Props = { titulo: string; texto: string; className?: string; children: ReactNode }

const Caminho = ({ titulo, texto, className = '', children }: Props) => (
  <Painel className={`flex flex-col ${className}`}>
    <h2 className="text-2xl font-extrabold text-marca">{titulo}</h2>
    <p className="mt-1">{texto}</p>
    {children}
  </Painel>
)
