// Copiar uma simulação para mexer à vontade: a original fica como está.
import { useState } from 'react'

import { enderecos, irPara } from '../lib/rota'
import { duplicar, type Simulacao } from '../lib/simulacoes'
import { Aviso, Botao } from './base'
import { Icone } from './Icone'

type Props = { sim: Simulacao; rotulo: string }

export function CriarCopia({ sim, rotulo }: Props) {
  const [criando, setCriando] = useState(false)
  const [falhou, setFalhou] = useState(false)
  const criar = async () => {
    setCriando(true)
    setFalhou(false)
    try {
      irPara(enderecos.dados((await duplicar(sim)).id))
    } catch {
      setCriando(false)
      setFalhou(true)
    }
  }
  return (
    <>
      <Botao className="mt-4 w-full sm:w-auto" onClick={() => void criar()} disabled={criando}>
        <Icone nome="mais" className="size-5" />
        {rotulo}
      </Botao>
      {falhou && (
        <div className="mt-3">
          <Aviso tipo="erro">Este navegador não deixou salvar a cópia.</Aviso>
        </div>
      )}
    </>
  )
}
