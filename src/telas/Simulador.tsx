// Guarda a simulação aberta e salva sozinha a cada mudança.
import { useEffect, useRef, useState } from 'react'

import { Aviso, classesBotao, Vazio } from '../componentes/base'
import { SemAcesso } from '../componentes/SemAcesso'
import { casoDoTreino } from '../casos/variar'
import { enderecos, trocarPor } from '../lib/rota'
import {
  abrir,
  aoMudarEmOutraAba,
  lerGuardada,
  novaSimulacao,
  salvar,
  type Simulacao,
} from '../lib/simulacoes'
import type { Campos } from '../simulacao/campos'
import type { Nicho } from '../simulacao/nichos'
import { Dados } from './Dados'
import { Resultado } from './Resultado'

/** Cria a simulação e troca de endereço: o botão voltar não cria outra. */
export function Nova({ nicho, caso, semente }: { nicho: Nicho; caso?: string; semente?: number }) {
  const jaCriou = useRef(false)
  useEffect(() => {
    if (jaCriou.current) return
    jaCriou.current = true
    // do treino com números sorteados: abre com os mesmos números
    const pronto = caso === undefined ? undefined : casoDoTreino(caso, semente)
    if (pronto?.nicho !== nicho) return trocarPor(enderecos.dados(novaSimulacao(nicho).id))
    const s = novaSimulacao(nicho, pronto.campos)
    const abrirResultado = () => trocarPor(enderecos.resultado(s.id))
    salvar(s).then(abrirResultado, abrirResultado)
  }, [nicho, caso, semente])
  return null
}

type Props = { id: string; etapa: number | null }

export function Simulador({ id, etapa }: Props) {
  const [sim, setSim] = useState<Simulacao | null>(null)
  const [sumiu, setSumiu] = useState(false)
  const [semAcesso, setSemAcesso] = useState(false)
  const [semSalvar, setSemSalvar] = useState(false)
  // o ano muda os avisos e o imposto: quem volta em janeiro vê os de janeiro
  const [, setAno] = useState(() => new Date().getFullYear())
  const fila = useRef<Promise<unknown>>(Promise.resolve())
  const naEtapa = etapa !== null

  // App dá uma `key` por id, então isto roda uma vez por simulação
  const jaAbriu = useRef(false)
  useEffect(() => {
    if (jaAbriu.current) return
    jaAbriu.current = true
    // página recarregada antes de digitar: não há o que recuperar
    const naoAchou = () => (naEtapa ? trocarPor(enderecos.inicio) : setSumiu(true))
    abrir(id).then(
      (s) => (s ? setSim(s) : naoAchou()),
      () => setSemAcesso(true),
    )
  }, [id, naEtapa])

  // a mesma simulação aberta em outra aba: esta mostra sempre a gravação mais nova
  const jaGuardada = useRef(false)
  useEffect(() => {
    // no preço, tudo o que abre já devia estar guardado: se não está, o aparelho
    // recusou, e a pessoa precisa saber
    const naoFicou = () => !jaGuardada.current && !naEtapa && setSemSalvar(true)
    const lerDepoisDaFila = () => fila.current.then(() => lerGuardada(id))
    const reler = () => {
      setAno(new Date().getFullYear())
      void lerDepoisDaFila().then(
        (g) => {
          if (!g) return jaGuardada.current ? setSumiu(true) : naoFicou()
          jaGuardada.current = true
          setSim((s) => (s && g.atualizadaEm > s.atualizadaEm ? g : s))
        },
        () => {
          // sem acesso ao que está salvo: segue com o que está na tela
          naoFicou()
        },
      )
    }
    reler()
    return aoMudarEmOutraAba(reler)
  }, [id, naEtapa])

  if (sumiu) {
    return (
      <Vazio
        icone="simulacoes"
        titulo="Simulação não encontrada"
        selo="Não encontrada"
        texto="Ela foi apagada ou está salva em outro aparelho."
      >
        <a href={enderecos.inicio} className={classesBotao('claro')}>
          Nova simulação
        </a>
      </Vazio>
    )
  }
  if (!sim) return semAcesso ? <SemAcesso /> : null

  const mudar = (campos: Campos) => {
    // sempre depois da anterior, mesmo se o relógio do aparelho foi atrasado: é por
    // esta data que as outras abas sabem qual gravação é a mais nova
    const nova = { ...sim, campos, atualizadaEm: Math.max(Date.now(), sim.atualizadaEm + 1) }
    setSim(nova)
    // em fila: a última digitação é sempre a última gravação
    fila.current = fila.current
      .then(() => salvar(nova))
      .then(
        () => {
          jaGuardada.current = true
          setSemSalvar(false)
        },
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
        <Resultado sim={sim} />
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
