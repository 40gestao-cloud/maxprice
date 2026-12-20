import { useRegisterSW } from 'virtual:pwa-register/react'

import { AULAS } from './aulas'
import { Botao } from './componentes/base'
import { BarraInferior, Cabecalho } from './componentes/Navegacao'
import { lerRota, useHash } from './lib/rota'
import { Area } from './telas/Area'
import { Aula } from './telas/Aula'
import { Inicio } from './telas/Inicio'
import { Simulacoes } from './telas/Simulacoes'
import { Nova, Simulador } from './telas/Simulador'
import { Casos, Treino } from './telas/Treino'

export function App() {
  const rota = lerRota(useHash())
  const aula = rota.tela === 'aula' ? AULAS[rota.nicho] : undefined
  // a aula ocupa a tela toda, sem menu nem aviso de versão nova
  if (rota.tela === 'aula' && aula) return <Aula aula={aula} numero={rota.slide} />
  return (
    <>
      <Cabecalho tela={rota.tela} />
      <VersaoNova />
      <main className="mx-auto max-w-6xl px-4 pt-6 pb-28 sm:pb-10">
        {rota.tela === 'inicio' && <Inicio />}
        {rota.tela === 'simulacoes' && <Simulacoes />}
        {/* área sem aula: o endereço leva aos outros caminhos */}
        {(rota.tela === 'area' || rota.tela === 'aula') && (
          <Area key={rota.nicho} nicho={rota.nicho} />
        )}
        {rota.tela === 'casos' && <Casos />}
        {rota.tela === 'treino' && <Treino key={rota.id} id={rota.id} />}
        {rota.tela === 'nova' && <Nova nicho={rota.nicho} caso={rota.caso} />}
        {(rota.tela === 'dados' || rota.tela === 'resultado') && (
          <Simulador key={rota.id} id={rota.id} etapa={rota.tela === 'dados' ? rota.etapa : null} />
        )}
      </main>
      <BarraInferior tela={rota.tela} />
    </>
  )
}

/** Versão nova só entra quando a pessoa aceita: nunca recarrega no meio da atividade. */
function VersaoNova() {
  const {
    needRefresh: [nova],
    updateServiceWorker,
  } = useRegisterSW()
  if (!nova) return null
  const atualizar = () => {
    // o plugin só recarrega se a versão já esperava ao abrir a página; aqui vale sempre
    const recarregar = () => window.location.reload()
    navigator.serviceWorker.addEventListener('controllerchange', recarregar, { once: true })
    setTimeout(recarregar, 3000)
    void updateServiceWorker(true)
  }
  return (
    <div role="status" className="bg-lucro">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-2">
        <p className="font-bold">Há uma versão nova do MaxPrice.</p>
        <Botao onClick={atualizar}>Atualizar</Botao>
      </div>
    </div>
  )
}
