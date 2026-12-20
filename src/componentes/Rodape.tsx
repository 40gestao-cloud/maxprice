// O fim da página e as laterais em tela larga: a página termina numa peça da marca,
// como começa, e não num vazio.
import { ICONES_AULA, type IconeAula } from '../aulas/icones'
import { enderecos } from '../lib/rota'
import { IDS_NICHOS, NICHOS } from '../simulacao/nichos'

const link = 'inline-flex min-h-11 items-center rounded-lg font-semibold hover:underline'

/** Fecha a página com a mesma peça do topo: cor da marca e borda escura. */
export function Rodape() {
  return (
    <footer className="border-t-4 border-marca-escura bg-marca text-white max-sm:pb-28 print:hidden">
      <div className="mx-auto grid max-w-[100rem] grid-cols-2 gap-6 px-4 sm:px-6 lg:px-8 py-8 sm:grid-cols-[1.3fr_1fr_1fr] sm:gap-10">
        <div className="max-sm:col-span-2">
          <p className="flex items-center gap-2 text-xl font-extrabold">
            <img src="/simbolo-1x.png" alt="" width="42" height="24" className="h-6 w-auto" />
            <span className="tracking-tight">
              Max<span className="text-lucro">Price</span>
            </span>
          </p>
          <p className="mt-3 max-w-sm text-marca-clara">
            Formação de preço para a sala de aula, do custo ao lucro. App da família PortalMax.
          </p>
          <p className="mt-3 max-w-sm text-sm text-marca-clara">
            Suas simulações ficam salvas só neste aparelho.
          </p>
        </div>
        <nav aria-label="Áreas">
          <h2 className="font-extrabold">Áreas e aulas</h2>
          <ul className="mt-1 text-marca-clara">
            {IDS_NICHOS.map((n) => (
              <li key={n}>
                <a href={enderecos.area(n)} className={link}>
                  {NICHOS[n].nome}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Praticar">
          <h2 className="font-extrabold">Praticar</h2>
          <ul className="mt-1 text-marca-clara">
            <li>
              <a href={enderecos.casos} className={link}>
                Treinar com casos prontos
              </a>
            </li>
            <li>
              <a href={enderecos.simulacoes} className={link}>
                Minhas simulações
              </a>
            </li>
          </ul>
        </nav>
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
      className="pointer-events-none fixed inset-0 -z-10 hidden min-[2100px]:block print:hidden"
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
