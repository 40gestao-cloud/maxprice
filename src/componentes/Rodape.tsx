// O fim da página e as laterais em tela larga: a página termina numa faixa da marca,
// como começa, e não num vazio.
import { ICONES_AULA, type IconeAula } from '../aulas/icones'
import { enderecos } from '../lib/rota'
import { IDS_NICHOS, NICHOS } from '../simulacao/nichos'

/** Fecha a página numa faixa baixa da cor da marca: assina o app e leva às áreas. */
export function Rodape() {
  return (
    <footer className="border-t-4 border-marca-escura bg-marca text-sm text-white max-sm:pb-24 print:hidden">
      <div className="mx-auto flex max-w-[100rem] flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-2 sm:px-6 lg:px-8">
        <p className="flex min-h-11 items-center gap-2 text-marca-clara max-sm:w-full max-sm:justify-center">
          <img src="/simbolo-1x.png" alt="" width="42" height="24" className="h-4 w-auto" />
          <span className="font-extrabold tracking-tight text-white">
            Max<span className="text-lucro">Price</span>
          </span>
          <span aria-hidden>·</span>
          <span className="max-md:hidden">Formação de Preço, do Custo ao Lucro</span>
          <span className="md:hidden">Do Custo ao Lucro</span>
          <span aria-hidden className="max-lg:hidden">
            ·
          </span>
          <span className="max-lg:hidden">Ecossistema PortalMax</span>
        </p>
        {/* em tela menor os atalhos saem para a faixa caber numa linha: a tela inicial já leva às áreas */}
        <nav aria-label="Áreas" className="max-xl:hidden">
          <ul className="flex flex-wrap gap-x-5">
            {IDS_NICHOS.map((n) => (
              <li key={n}>
                <a
                  href={enderecos.area(n)}
                  className="inline-flex min-h-11 items-center font-semibold text-marca-clara hover:text-white hover:underline"
                >
                  {NICHOS[n].nome}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        {/* a assinatura do PortalMax, a mesma do login, na versão para fundo escuro */}
        <img
          src="/assinatura.webp"
          alt="Desenvolvido por Igor Souza"
          width="295"
          height="80"
          className="h-9 w-auto opacity-90 max-sm:mx-auto max-sm:mb-1"
        />
      </div>
    </footer>
  )
}

/** [desenho, lado, distância do topo em %, tamanho em px, giro em graus] */
const ENFEITES: [IconeAula, 'esquerda' | 'direita', number, number, number][] = [
  ['etiqueta', 'esquerda', 16, 150, -12],
  ['calculadora', 'esquerda', 46, 120, 8],
  ['moedas', 'esquerda', 74, 140, -6],
  ['carrinho', 'direita', 14, 140, 10],
  ['porcentagem', 'direita', 44, 120, -8],
  ['cofre', 'direita', 72, 150, 6],
]

/**
 * Desenhos de preço bem claros nas laterais, só quando a tela é larga o bastante
 * para sobrar espaço dos dois lados do conteúdo. Ficam atrás de tudo e não se clica neles.
 */
export function Enfeites() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 hidden min-[2500px]:block print:hidden"
    >
      {ENFEITES.map(([nome, lado, topo, tamanho, giro]) => (
        <svg
          key={nome}
          viewBox="0 0 256 256"
          fill="currentColor"
          className="absolute text-marca-clara"
          style={{
            top: `${topo}%`,
            // no meio da sobra lateral: (largura da tela − conteúdo) ÷ 4
            [lado === 'esquerda' ? 'left' : 'right']:
              `calc((100vw - 100rem) / 4 - ${tamanho / 2}px)`,
            width: tamanho,
            height: tamanho,
            transform: `rotate(${giro}deg)`,
          }}
        >
          <path d={ICONES_AULA[nome]} />
        </svg>
      ))}
    </div>
  )
}
