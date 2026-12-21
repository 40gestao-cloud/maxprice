import '@fontsource-variable/montserrat'
import './index.css'
import './lib/instalar'

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import { App } from './App'
import { ErroNaTela } from './componentes/ErroNaTela'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErroNaTela>
      <App />
    </ErroNaTela>
  </StrictMode>,
)
