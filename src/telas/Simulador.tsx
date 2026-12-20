// Guarda a simulação aberta e salva sozinha a cada mudança.
import { useEffect, useRef, useState } from 'react'

import { Aviso, classesBotao, Titulo } from '../componentes/base'
import { enderecos, NOVA, trocarPor } from '../lib/rota'
import { abrir, novaSimulacao, salvar, type Simulacao } from '../lib/simulacoes'
import type { Campos } from '../simulacao/campos'
import { Dados } from './Dados'
import { Resultado } from './Resultado'

type Props = { id: string; etapa: number | null }

export function Simulador({ id, etapa }: Props) {
  const [sim, setSim] = useState<Simulacao | null>(null)
  const [sumiu, setSumiu] = useState(false)
  const [semSalvar, setSemSalvar] = useState(false)
  const fila = useRef<Promise<unknown>>(Promise.resolve())
  const naEtapa = etapa !== null

  // App dá uma `key` por id, então isto roda uma vez por simulação
  const jaAbriu = useRef(false)
  useEffect(() => {
    if (jaAbriu.current) return
    jaAbriu.current = true
    const comecarNova = () => trocarPor(enderecos.dados(novaSimulacao().id))
    if (id === NOVA) return comecarNova()
    const naoAchou = () => (naEtapa ? comecarNova() : setSumiu(true))
    abrir(id).then((s) => (s ? setSim(s) : naoAchou()), naoAchou)
  }, [id, naEtapa])

  if (sumiu) {
    return (
      <>
        <Titulo>Simulação não encontrada</Titulo>
        <p className="my-4">Ela foi apagada ou está salva em outro aparelho.</p>
        <a href={enderecos.dados(NOVA)} className={classesBotao()}>
          Nova simulação
        </a>
      </>
    )
  }
  if (!sim) return null

  const mudar = (campos: Campos) => {
    const nova = { ...sim, campos, atualizadaEm: Date.now() }
    setSim(nova)
    // em fila: a última digitação é sempre a última gravação
    fila.current = fila.current
      .then(() => salvar(nova))
      .then(
        () => setSemSalvar(false),
        () => setSemSalvar(true),
      )
  }

  return (
    <>
      {semSalvar && (
        <div className="mb-4">
          <Aviso tipo="aviso">
            Este navegador não deixou salvar. A conta funciona, mas some ao fechar a página.
          </Aviso>
        </div>
      )}
      {etapa === null ? (
        <Resultado id={id} campos={sim.campos} />
      ) : (
        <Dados key={etapa} id={id} etapa={etapa} campos={sim.campos} aoMudar={mudar} />
      )}
    </>
  )
}
