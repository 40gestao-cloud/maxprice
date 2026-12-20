import { useRegisterSW } from 'virtual:pwa-register/react'

import { Botao, Cabecalho } from './componentes/base'
import { lerRota, useHash } from './lib/rota'
import { Inicio } from './telas/Inicio'
import { Simulacoes } from './telas/Simulacoes'
import { Nova, Simulador } from './telas/Simulador'
import { Casos, Treino } from './telas/Treino'

export function App() {
  const rota = lerRota(useHash())
  return (
    <>
      <Cabecalho />
      <VersaoNova />
      <main className="mx-auto max-w-6xl px-4 py-6">
        {rota.tela === 'inicio' && <Inicio />}
        {rota.tela === 'simulacoes' && <Simulacoes />}
        {rota.tela === 'casos' && <Casos />}
        {rota.tela === 'treino' && <Treino key={rota.id} id={rota.id} />}
        {rota.tela === 'nova' && <Nova nicho={rota.nicho} caso={rota.caso} />}
        {(rota.tela === 'dados' || rota.tela === 'resultado') && (
          <Simulador key={rota.id} id={rota.id} etapa={rota.tela === 'dados' ? rota.etapa : null} />
        )}
      </main>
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
