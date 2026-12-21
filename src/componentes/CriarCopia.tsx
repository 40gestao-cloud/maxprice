// Copiar uma simulação para mexer à vontade: a original fica como está.
import { useState } from 'react'

import { enderecos, irPara } from '../lib/rota'
import { duplicar, type Simulacao } from '../lib/simulacoes'
import { Aviso, Botao } from './base'
import { Icone } from './Icone'

type Props = { sim: Simulacao; rotulo: string; etapa?: number }

export function CriarCopia({ sim, rotulo, etapa = 0 }: Props) {
  const [criando, setCriando] = useState(false)
  const [falhou, setFalhou] = useState(false)
  const criar = async () => {
    setCriando(true)
    setFalhou(false)
    try {
      irPara(enderecos.dados((await duplicar(sim)).id, etapa))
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

/** Na conta que chegou por link: dá para ver tudo, e mexer só numa cópia. */
export const SoParaVer = ({ sim, etapa }: { sim: Simulacao; etapa: number }) => (
  <section
    aria-label="Conta recebida"
    className="mt-3 rounded-2xl border-2 border-marca bg-white px-4 py-3"
  >
    <p className="flex items-center gap-2 font-extrabold text-marca">
      <Icone nome="corrigir" className="size-5" />
      {sim.autor ? `Conta de ${sim.autor}` : 'Conta recebida sem nome'}
    </p>
    <p className="mt-1">Os dados ficam como chegaram. Para mudar algum, use uma cópia.</p>
    <CriarCopia sim={sim} rotulo="Criar cópia para mudar" etapa={etapa} />
  </section>
)
