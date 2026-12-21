// Topo do app e, no celular, a barra de baixo. Os dois usam os mesmos destinos.
import { enderecos, type Rota } from '../lib/rota'
import { Icone, type NomeIcone } from './Icone'
import { QrDoApp } from './QrDoApp'

type Destino = {
  nome: NomeIcone
  href: string
  rotulo: string
  curto: string
  telas: Rota['tela'][]
}
const DESTINOS: Destino[] = [
  {
    nome: 'inicio',
    href: enderecos.inicio,
    rotulo: 'Início',
    curto: 'Início',
    telas: ['inicio', 'area', 'aula'],
  },
  {
    nome: 'treinar',
    href: enderecos.casos,
    rotulo: 'Treinar',
    curto: 'Treinar',
    telas: ['casos', 'treino'],
  },
  {
    nome: 'simulacoes',
    href: enderecos.simulacoes,
    rotulo: 'Minhas simulações',
    curto: 'Simulações',
    // a simulação aberta já está salva aqui
    telas: ['simulacoes', 'nova', 'dados', 'resultado', 'abrir', 'comparar', 'desafio'],
  },
]

export function Cabecalho({ tela }: { tela: Rota['tela'] }) {
  const [inicio, ...outros] = DESTINOS
  const noInicio = inicio!.telas.includes(tela)
  return (
    // a base escura embaixo é a mesma dos painéis: o topo parece uma peça só.
    // Fica preso no topo ao rolar, no computador e no celular.
    <header className="sticky top-0 z-20 border-b-4 border-marca-escura bg-marca text-white print:hidden">
      {/* um menu só, do Início ao trilho: o leitor de tela acha tudo no mesmo lugar */}
      <nav
        aria-label="Principal"
        className="relative mx-auto flex max-w-[100rem] items-center justify-center gap-3 px-4 sm:px-6 lg:px-8 py-3 sm:justify-start"
      >
        {/* Início: uma tecla com relevo, só o desenho da casa, antes da logo.
            No celular ele está na barra de baixo. */}
        <a
          href={inicio!.href}
          aria-label="Início"
          data-dica="Início"
          aria-current={noInicio ? 'page' : undefined}
          className={`dica relevo hidden size-11 items-center justify-center rounded-xl [--relevo:#00222b] sm:flex ${
            noInicio ? 'bg-white text-marca' : 'bg-marca-escura hover:bg-marca-media'
          }`}
        >
          <Icone nome="inicio" className="size-6" />
        </a>
        <a
          href={enderecos.inicio}
          className="flex min-h-11 items-center gap-2 rounded-lg text-2xl font-extrabold"
        >
          <img
            src="/simbolo-1x.png"
            srcSet="/simbolo-1x.png 1x, /simbolo-1.25x.png 1.25x, /simbolo-1.5x.png 1.5x, /simbolo-2x.png 2x, /simbolo-3x.png 3x"
            alt=""
            width="63"
            height="36"
            className="h-9 w-auto"
          />
          <span className="tracking-tight">
            Max<span className="text-lucro">Price</span>
          </span>
        </a>
        {/* os destinos num trilho, como uma chave de duas posições */}
        <div className="ml-auto hidden gap-1 rounded-2xl bg-marca-escura p-1 sm:flex">
          {outros.map((d) => {
            const atual = d.telas.includes(tela)
            return (
              <a
                key={d.nome}
                href={d.href}
                aria-current={atual ? 'page' : undefined}
                className={`flex min-h-11 items-center gap-2 rounded-xl px-4 font-bold ${
                  atual
                    ? 'bg-white text-marca shadow-[0_3px_0_var(--color-marca-suave)]'
                    : 'text-marca-clara hover:bg-marca hover:text-white'
                }`}
              >
                <Icone nome={d.nome} className="size-5" />
                {/* em tela média o nome curto, para o trilho caber */}
                <span className="hidden lg:inline">{d.rotulo}</span>
                <span className="lg:hidden">{d.curto}</span>
              </a>
            )
          })}
        </div>
        {/* no celular a logo fica no meio, e o QR code no canto */}
        <div className="absolute right-3 sm:static">
          <QrDoApp />
        </div>
      </nav>
    </header>
  )
}

/** Some enquanto a pessoa digita, para não ficar em cima do teclado. */
export function BarraInferior({ tela }: { tela: Rota['tela'] }) {
  return (
    <nav
      aria-label="Principal, no celular"
      // a mesma peça do topo, virada para baixo: cor da marca e a tela atual numa aba
      // branca com base sólida. Sem borda em cima: ao chegar no rodapé, da mesma cor,
      // ela virava uma faixa escura entre os dois
      className="barra-inferior fixed inset-x-0 print:hidden bottom-0 z-10 bg-marca pb-[env(safe-area-inset-bottom)] text-white sm:hidden"
    >
      <ul className="grid grid-cols-3 gap-2 px-3 pt-2 pb-2.5">
        {DESTINOS.map((d) => {
          const atual = d.telas.includes(tela)
          return (
            <li key={d.nome}>
              <a
                href={d.href}
                aria-current={atual ? 'page' : undefined}
                className={`flex flex-col items-center gap-0.5 rounded-xl py-1.5 text-sm font-bold ${
                  atual
                    ? 'bg-white text-marca shadow-[0_3px_0_var(--color-marca-suave)]'
                    : 'text-marca-clara active:bg-marca-escura'
                }`}
              >
                <Icone nome={d.nome} />
                {d.curto}
                {/* o risco amarelo marca onde a pessoa está, como o lucro na etiqueta */}
                <span
                  aria-hidden
                  className={`h-1 w-6 rounded-full ${atual ? 'bg-lucro' : 'bg-transparent'}`}
                />
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
