import { useState } from 'react'

import { Botao, classesBotao, Painel, Titulo } from '../componentes/base'
import { useInstalar } from '../lib/instalar'
import { enderecos } from '../lib/rota'
import { IDS_NICHOS, NICHOS } from '../simulacao/nichos'

export function Inicio() {
  const { podeInstalar, mostrarPassosIOS, instalar } = useInstalar()
  const [passos, setPassos] = useState(false)
  return (
    <>
      <Titulo>O que você vai precificar?</Titulo>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {IDS_NICHOS.map((n) => (
          <a
            key={n}
            href={enderecos.nova(n)}
            className="border-2 border-marca bg-marca p-5 text-white hover:bg-marca-escura"
          >
            <span className="block text-2xl font-extrabold">{NICHOS[n].nome}</span>
            <span className="mt-1 block">{NICHOS[n].exemplo}</span>
            <span className="mt-4 block font-bold text-lucro">Começar</span>
          </a>
        ))}
      </div>
      <Painel className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <p className="font-semibold">Quer praticar? Faça a conta e o app mostra onde errou.</p>
        <a href={enderecos.casos} className={classesBotao()}>
          Treinar com casos prontos
        </a>
      </Painel>
      {(podeInstalar || mostrarPassosIOS) && (
        <Painel className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <p className="font-semibold">Instale o MaxPrice para usar sem internet.</p>
          <Botao
            estilo="secundario"
            onClick={() => (podeInstalar ? void instalar() : setPassos(true))}
          >
            Instalar o app
          </Botao>
          {passos && (
            <p className="w-full" role="status">
              No Safari, toque em Compartilhar e depois em “Adicionar à Tela de Início”.
            </p>
          )}
        </Painel>
      )}
      <p className="mt-8 text-sm text-secundario">
        Simulação educacional. Não substitui o contador.
      </p>
    </>
  )
}
