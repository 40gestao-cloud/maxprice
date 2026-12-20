import { useEffect, useState } from 'react'

import { Aviso, Botao, classesBotao, Confirmar, Painel, Titulo } from '../componentes/base'
import { formarPreco } from '../core'
import { reais } from '../lib/numeros'
import { enderecos, NOVA } from '../lib/rota'
import { apagar, apagarTudo, listar, type Simulacao } from '../lib/simulacoes'
import { entradaDosCampos } from '../simulacao/interpretar'

const data = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' })

function precoDe(s: Simulacao): string | null {
  const entrada = entradaDosCampos(s.campos)
  const r = entrada.ok ? formarPreco(entrada.valor) : entrada
  return r.ok ? reais(r.valor.memoria.precoAoCliente) : null
}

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
      <Titulo>Minhas simulações</Titulo>
      {falhou && (
        <div className="mt-4">
          <Aviso tipo="erro">Este navegador não deixou acessar os dados salvos.</Aviso>
        </div>
      )}
      {lista?.length === 0 && (
        <Painel className="mt-4">
          <p className="mb-4">Nenhuma simulação salva neste aparelho.</p>
          <a href={enderecos.dados(NOVA)} className={classesBotao()}>
            Nova simulação
          </a>
        </Painel>
      )}
      {lista && lista.length > 0 && (
        <>
          <ul className="mt-4 grid gap-3">
            {lista.map((s) => {
              const preco = precoDe(s)
              const nome = s.campos.produto.trim() || 'Produto sem nome'
              return (
                <li
                  key={s.id}
                  className="flex flex-wrap items-center justify-between gap-3 border border-linha bg-white p-4"
                >
                  <div className="min-w-0">
                    <a
                      href={preco ? enderecos.resultado(s.id) : enderecos.dados(s.id)}
                      className="text-lg font-extrabold break-words text-marca underline underline-offset-4"
                    >
                      {nome}
                    </a>
                    <p className="text-sm text-secundario">{data.format(s.atualizadaEm)}</p>
                  </div>
                  <div className="ml-auto flex items-center gap-4">
                    <span className="font-extrabold">{preco ?? 'Incompleta'}</span>
                    <Botao
                      estilo="secundario"
                      aria-label={`Apagar ${nome}`}
                      onClick={() => setConfirmar(s)}
                    >
                      Apagar
                    </Botao>
                  </div>
                </li>
              )
            })}
          </ul>
          <Painel className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <p>
              <strong>Computador da escola?</strong> Apague tudo antes de sair.
            </p>
            <Botao estilo="perigo" onClick={() => setConfirmar('tudo')}>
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
