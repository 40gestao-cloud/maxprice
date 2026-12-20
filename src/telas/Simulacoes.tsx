import { useEffect, useState } from 'react'

import { Aviso, Botao, classesBotao, Confirmar, Painel, Titulo, Vazio } from '../componentes/base'
import { Icone } from '../componentes/Icone'
import { LinhaSimulacao, nomeDe } from '../componentes/LinhaSimulacao'
import { enderecos } from '../lib/rota'
import { apagar, apagarTudo, listar, type Simulacao } from '../lib/simulacoes'

export function Simulacoes() {
  const [lista, setLista] = useState<Simulacao[] | null>(null)
  const [falhou, setFalhou] = useState(false)
  const [confirmar, setConfirmar] = useState<Simulacao | 'tudo' | null>(null)

  useEffect(() => {
    listar().then(setLista, () => setFalhou(true))
  }, [])

  const remover = async (alvo: Simulacao | 'tudo') => {
    try {
      await (alvo === 'tudo' ? apagarTudo() : apagar(alvo.id))
      setLista(await listar())
    } catch {
      setFalhou(true)
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Titulo>Minhas simulações</Titulo>
        {lista && lista.length > 0 && (
          <a href={enderecos.inicio} className={classesBotao()}>
            <Icone nome="mais" className="size-5" />
            Nova simulação
          </a>
        )}
      </div>
      {falhou && (
        <div className="mt-4">
          <Aviso tipo="erro">Este navegador não deixou acessar os dados salvos.</Aviso>
        </div>
      )}
      {lista?.length === 0 && (
        <Vazio icone="simulacoes" texto="Nenhuma simulação salva neste aparelho.">
          <a href={enderecos.inicio} className={classesBotao()}>
            Nova simulação
          </a>
        </Vazio>
      )}
      {lista && lista.length > 0 && (
        <>
          <Painel className="mt-5">
            <ul className="grid divide-y divide-linha">
              {lista.map((s) => (
                <LinhaSimulacao key={s.id} simulacao={s}>
                  <button
                    type="button"
                    aria-label={`Apagar ${nomeDe(s)}`}
                    title="Apagar"
                    onClick={() => setConfirmar(s)}
                    className="-mr-2 rounded-xl p-2.5 text-secundario hover:bg-erro-claro hover:text-erro"
                  >
                    <Icone nome="lixeira" />
                  </button>
                </LinhaSimulacao>
              ))}
            </ul>
          </Painel>
          <Painel className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <p>
              <strong>Computador da escola?</strong> Apague tudo antes de sair.
            </p>
            <Botao
              estilo="perigoSuave"
              className="max-sm:w-full"
              onClick={() => setConfirmar('tudo')}
            >
              Limpar este aparelho
            </Botao>
          </Painel>
        </>
      )}
      {confirmar && (
        <Confirmar
          titulo={confirmar === 'tudo' ? 'Limpar este aparelho?' : 'Apagar a simulação?'}
          acao={confirmar === 'tudo' ? 'Apagar tudo' : 'Apagar'}
          aoConfirmar={() => void remover(confirmar)}
          aoFechar={() => setConfirmar(null)}
        >
          {confirmar === 'tudo'
            ? 'Todas as simulações salvas aqui serão apagadas. Não dá para desfazer.'
            : 'Não dá para desfazer.'}
        </Confirmar>
      )}
    </>
  )
}
