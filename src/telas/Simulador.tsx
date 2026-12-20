// Guarda a simulação aberta e salva sozinha a cada mudança.
import { useEffect, useRef, useState } from 'react'

import { Aviso, classesBotao, Vazio } from '../componentes/base'
import { casoPorId } from '../casos/casos'
import { enderecos, trocarPor } from '../lib/rota'
import { abrir, novaSimulacao, salvar, type Simulacao } from '../lib/simulacoes'
import type { Campos } from '../simulacao/campos'
import type { Nicho } from '../simulacao/nichos'
import { Dados } from './Dados'
import { Resultado } from './Resultado'

/** Cria a simulação e troca de endereço: o botão voltar não cria outra. */
export function Nova({ nicho, caso }: { nicho: Nicho; caso?: string }) {
  const jaCriou = useRef(false)
  useEffect(() => {
    if (jaCriou.current) return
    jaCriou.current = true
    const pronto = caso === undefined ? undefined : casoPorId(caso)
    if (pronto?.nicho !== nicho) return trocarPor(enderecos.dados(novaSimulacao(nicho).id))
    const s = novaSimulacao(nicho, pronto.campos)
    const abrirResultado = () => trocarPor(enderecos.resultado(s.id))
    salvar(s).then(abrirResultado, abrirResultado)
  }, [nicho, caso])
  return null
}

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
    // página recarregada antes de digitar: não há o que recuperar
    const naoAchou = () => (naEtapa ? trocarPor(enderecos.inicio) : setSumiu(true))
    abrir(id).then((s) => (s ? setSim(s) : naoAchou()), naoAchou)
  }, [id, naEtapa])

  if (sumiu) {
    return (
      <Vazio
        icone="simulacoes"
        titulo="Simulação não encontrada"
        texto="Ela foi apagada ou está salva em outro aparelho."
      >
        <a href={enderecos.inicio} className={classesBotao()}>
          Nova simulação
        </a>
      </Vazio>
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
    <div data-nicho={sim.nicho}>
      {semSalvar && (
        <div className="mb-4">
          <Aviso tipo="aviso">
            Este navegador não deixou salvar. A conta funciona, mas some ao fechar a página.
          </Aviso>
        </div>
      )}
      {etapa === null ? (
        <Resultado id={id} nicho={sim.nicho} campos={sim.campos} />
      ) : (
        <Dados
          key={etapa}
          id={id}
          nicho={sim.nicho}
          etapa={etapa}
          campos={sim.campos}
          aoMudar={mudar}
        />
      )}
    </div>
  )
}
