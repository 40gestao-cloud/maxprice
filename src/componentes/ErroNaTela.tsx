// Última proteção: um erro inesperado vira um aviso com saída, nunca uma página em branco.
import { Component, type ReactNode } from 'react'

import { enderecos } from '../lib/rota'
import { Botao, classesBotao, Vazio } from './base'

type Props = { children: ReactNode }

export class ErroNaTela extends Component<Props, { quebrou: boolean }> {
  override state = { quebrou: false }

  static getDerivedStateFromError() {
    return { quebrou: true }
  }

  // ir para outra tela, ou voltar no navegador, tenta de novo
  tentar = () => {
    if (this.state.quebrou) this.setState({ quebrou: false })
  }

  override componentDidMount() {
    window.addEventListener('hashchange', this.tentar)
  }

  override componentWillUnmount() {
    window.removeEventListener('hashchange', this.tentar)
  }

  override render() {
    if (!this.state.quebrou) return this.props.children
    return (
      <main className="mx-auto w-full max-w-[100rem] px-4 py-6 sm:px-6 lg:px-8">
        <Vazio
          icone="simulacoes"
          titulo="Algo deu errado nesta tela"
          selo="Erro"
          texto="O que você salvou continua neste aparelho. Tente de novo ou volte ao início."
        >
          <Botao estilo="claro" onClick={() => window.location.reload()}>
            Tentar de novo
          </Botao>
          <a href={enderecos.inicio} className={classesBotao('contorno')}>
            Ir para o início
          </a>
        </Vazio>
      </main>
    )
  }
}
