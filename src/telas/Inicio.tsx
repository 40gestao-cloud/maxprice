import { useState } from 'react'

import { Botao, Painel, Titulo } from '../componentes/base'
import { useInstalar } from '../lib/instalar'
import { enderecos, NOVA } from '../lib/rota'

const EM_BREVE = [
  { id: 'gastronomia_alimentacao', nome: 'Gastronomia', exemplo: 'Confeitaria, restaurante' },
  { id: 'beleza_estetica', nome: 'Beleza', exemplo: 'Salão, barbearia, estética' },
  { id: 'gestao_servicos', nome: 'Serviços', exemplo: 'Consultoria, manutenção' },
]

export function Inicio() {
  const { podeInstalar, mostrarPassosIOS, instalar } = useInstalar()
  const [passos, setPassos] = useState(false)
  return (
    <>
      <Titulo>O que você vai precificar?</Titulo>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <a
          href={enderecos.dados(NOVA)}
          className="border-2 border-marca bg-marca p-5 text-white hover:bg-marca-escura"
        >
          <span className="block text-2xl font-extrabold">Comércio</span>
          <span className="mt-1 block">Mercado, moda, tecnologia</span>
          <span className="mt-4 block font-bold text-lucro">Começar</span>
        </a>
        {EM_BREVE.map((n) => (
          <div key={n.id} className="border-2 border-linha bg-white p-5">
            <span className="block text-2xl font-extrabold">{n.nome}</span>
            <span className="mt-1 block">{n.exemplo}</span>
            <span className="mt-4 block font-bold text-secundario">Em breve</span>
          </div>
        ))}
      </div>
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
