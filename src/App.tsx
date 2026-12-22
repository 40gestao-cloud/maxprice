import { AULAS } from './aulas'
import { BarraInferior, Cabecalho } from './componentes/Navegacao'
import { Enfeites, Rodape } from './componentes/Rodape'
import { lerRota, useHash } from './lib/rota'
import { Area } from './telas/Area'
import { Aula } from './telas/Aula'
import { Inicio } from './telas/Inicio'
import { Simulacoes } from './telas/Simulacoes'
import { Comparar } from './telas/Comparar'
import { Desafio } from './telas/Desafio'
import { Nova, Receber, Simulador } from './telas/Simulador'
import { Casos, Treino } from './telas/Treino'

export function App() {
  const rota = lerRota(useHash())
  const aula = rota.tela === 'aula' ? AULAS[rota.nicho] : undefined
  // a aula ocupa a tela toda, sem menu
  if (rota.tela === 'aula' && aula) return <Aula aula={aula} numero={rota.slide} />
  return (
    // a página ocupa a tela toda: o rodapé fica no fim mesmo quando o conteúdo é curto
    <div className="flex min-h-dvh flex-col">
      <Enfeites />
      <Cabecalho tela={rota.tela} />
      <main className="mx-auto w-full max-w-[100rem] flex-1 px-4 sm:px-6 lg:px-8 pt-6 pb-10 print:p-0">
        {rota.tela === 'inicio' && <Inicio />}
        {rota.tela === 'simulacoes' && <Simulacoes />}
        {/* área sem aula: o endereço leva aos outros caminhos */}
        {(rota.tela === 'area' || rota.tela === 'aula') && (
          <Area key={rota.nicho} nicho={rota.nicho} />
        )}
        {rota.tela === 'casos' && <Casos />}
        {/* outra semente é outra conta: a tela começa do zero */}
        {rota.tela === 'treino' && (
          <Treino key={`${rota.id}/${rota.semente ?? ''}`} id={rota.id} semente={rota.semente} />
        )}
        {rota.tela === 'nova' && (
          <Nova nicho={rota.nicho} caso={rota.caso} semente={rota.semente} />
        )}
        {rota.tela === 'abrir' && (
          <Receber key={rota.pacote} nicho={rota.nicho} pacote={rota.pacote} />
        )}
        {rota.tela === 'desafio' && (
          <Desafio key={rota.pacote} nicho={rota.nicho} pacote={rota.pacote} />
        )}
        {rota.tela === 'comparar' && <Comparar key={`${rota.a}/${rota.b}`} a={rota.a} b={rota.b} />}
        {(rota.tela === 'dados' || rota.tela === 'resultado') && (
          <Simulador key={rota.id} id={rota.id} etapa={rota.tela === 'dados' ? rota.etapa : null} />
        )}
      </main>
      <Rodape />
      <BarraInferior tela={rota.tela} />
    </div>
  )
}
