import '@fontsource-variable/montserrat'
import './index.css'
import './lib/instalar'

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import { App } from './App'
import { ErroNaTela } from './componentes/ErroNaTela'
import { VersaoNova } from './componentes/VersaoNova'
import { tirarRestosDoEnvio } from './lib/simulacoes'
import { vigiarProgressoApagado } from './lib/treino'
import { vigiarVersao } from './lib/versao'

// no desenvolvimento não há service worker
if (import.meta.env.PROD) void vigiarVersao()

vigiarProgressoApagado()

// navegador sem armazenamento: não há o que tirar
tirarRestosDoEnvio().catch(() => undefined)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErroNaTela>
      <App />
    </ErroNaTela>
    {/* fora da proteção: se uma tela quebrar, a versão que corrige ainda chega */}
    <VersaoNova />
  </StrictMode>,
)
