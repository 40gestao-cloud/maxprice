import { useState } from 'react'
import { useRegisterSW } from 'virtual:pwa-register/react'

import { AULAS } from './aulas'
import { Botao } from './componentes/base'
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
  // a aula ocupa a tela toda, sem menu nem aviso de versão nova
  if (rota.tela === 'aula' && aula) return <Aula aula={aula} numero={rota.slide} />
  return (
    // a página ocupa a tela toda: o rodapé fica no fim mesmo quando o conteúdo é curto
    <div className="flex min-h-dvh flex-col">
      <Enfeites />
      <Cabecalho tela={rota.tela} />
      <VersaoNova />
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

// Recarrega uma vez só: o plugin e o aviso de troca de versão pedem ao mesmo
// tempo, e duas ordens seguidas reiniciam o carregamento.
let recarregando = false
const recarregarUmaVez = () => {
  if (recarregando) return
  recarregando = true
  window.location.reload()
}

/** Versão nova só entra quando a pessoa aceita: nunca recarrega no meio da atividade. */
function VersaoNova() {
  const {
    needRefresh: [nova],
    updateServiceWorker,
  } = useRegisterSW({ onNeedReload: recarregarUmaVez })
  const [atualizando, setAtualizando] = useState(false)
  if (!nova) return null
  const atualizar = () => {
    // resposta na hora: no celular, entre o toque e a página nova passam alguns segundos
    setAtualizando(true)
    // o plugin só recarrega se a versão já esperava ao abrir a página; aqui vale sempre
    navigator.serviceWorker.addEventListener('controllerchange', recarregarUmaVez, { once: true })
    setTimeout(recarregarUmaVez, 3000)
    void updateServiceWorker(true)
  }
  return (
    <div role="status" className="bg-lucro print:hidden">
      <div className="mx-auto flex max-w-[100rem] flex-wrap items-center justify-between gap-3 px-4 sm:px-6 lg:px-8 py-2">
        <p className="font-bold">
          {atualizando ? 'Abrindo a versão nova…' : 'Há uma versão nova do MaxPrice.'}
        </p>
        <Botao onClick={atualizar} disabled={atualizando} aria-busy={atualizando}>
          {atualizando && (
            <span
              aria-hidden
              className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white motion-reduce:animate-none"
            />
          )}
          {atualizando ? 'Atualizando' : 'Atualizar'}
        </Botao>
      </div>
    </div>
  )
}
