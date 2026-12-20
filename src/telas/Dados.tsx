import { type FormEvent, Fragment, useState } from 'react'
import { flushSync } from 'react-dom'

import { Aviso, Botao, Painel, Titulo } from '../componentes/base'
import { Campo } from '../componentes/Campo'
import { Itens } from '../componentes/Itens'
import { UM } from '../core'
import { porcento, reais } from '../lib/numeros'
import { enderecos, irPara } from '../lib/rota'
import {
  type Campos,
  camposDaEtapa,
  type Erros,
  type IdCampo,
  type Item,
} from '../simulacao/campos'
import {
  errosDaEtapa,
  parcialDe,
  precoDosCampos,
  primeiraEtapaComErro,
} from '../simulacao/interpretar'
import { type Nicho, NICHOS, temItens } from '../simulacao/nichos'

type Props = {
  id: string
  nicho: Nicho
  etapa: number
  campos: Campos
  aoMudar: (c: Campos) => void
}

export function Dados({ id, nicho, etapa, campos, aoMudar }: Props) {
  const etapas = NICHOS[nicho].etapas
  const [erros, setErros] = useState<Erros>({})
  const [problema, setProblema] = useState<string | null>(null)
  const ultima = etapa === etapas.length - 1

  const continuar = (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault()
    const daEtapa = errosDaEtapa(nicho, etapa, campos)
    // desenha os erros antes de procurar o primeiro para receber o foco
    flushSync(() => {
      setProblema(null)
      setErros(daEtapa)
    })
    if (Object.keys(daEtapa).length > 0) {
      const alvo = '[aria-invalid=true], [data-erro]'
      return ev.currentTarget.querySelector<HTMLElement>(alvo)?.focus()
    }
    if (!ultima) return irPara(enderecos.dados(id, etapa + 1))
    // alguém pode ter pulado uma etapa pelo menu de cima
    const pendente = primeiraEtapaComErro(nicho, campos)
    if (pendente >= 0) {
      return setProblema(`Falta completar a etapa ${pendente + 1}, ${etapas[pendente]}.`)
    }
    const r = precoDosCampos(nicho, campos)
    if (!r.ok) return setProblema(r.erros.map((e) => e.mensagem).join(' '))
    irPara(enderecos.resultado(id))
  }

  const mudar = (campo: IdCampo, valor: string) => {
    aoMudar({ ...campos, [campo]: valor })
    setProblema(null)
    if (erros[campo]) setErros({ ...erros, [campo]: undefined })
  }
  const mudarItens = (itens: Item[]) => {
    aoMudar({ ...campos, itens })
    // as linhas podem ter mudado de lugar: os erros delas voltam no próximo "Continuar"
    setErros(Object.fromEntries(Object.entries(erros).filter(([k]) => !k.startsWith('item'))))
  }

  return (
    <>
      <Titulo>
        {etapa + 1}. {etapas[etapa]}
      </Titulo>
      <nav aria-label="Etapas" className="mt-4">
        <ol className="grid grid-cols-4 gap-1 sm:gap-2">
          {etapas.map((nome, i) => (
            <li key={nome}>
              <a
                href={enderecos.dados(id, i)}
                aria-current={i === etapa ? 'step' : undefined}
                className={`block border-t-8 py-2 text-sm sm:text-base ${
                  i === etapa
                    ? 'border-lucro font-extrabold'
                    : `font-semibold ${i < etapa ? 'border-marca' : 'border-linha'}`
                }`}
              >
                {nome}
              </a>
            </li>
          ))}
        </ol>
      </nav>
      <div className="mt-4 grid items-start gap-4 lg:grid-cols-[2fr_1fr]">
        <Painel>
          <form onSubmit={continuar} noValidate>
            <div className="grid gap-5 sm:grid-cols-2">
              {camposDaEtapa(nicho, etapa, campos).map((def) => (
                <Fragment key={def.id}>
                  <Campo
                    def={def}
                    valor={campos[def.id]}
                    erro={erros[def.id]}
                    aoMudar={(v) => mudar(def.id, v)}
                  />
                  {def.id === 'produto' && temItens(nicho) && (
                    <Itens nicho={nicho} itens={campos.itens} erros={erros} aoMudar={mudarItens} />
                  )}
                </Fragment>
              ))}
            </div>
            {problema && (
              <div className="mt-5">
                <Aviso tipo="erro">{problema}</Aviso>
              </div>
            )}
            <div className="mt-6 flex justify-end gap-3">
              {etapa > 0 && (
                <Botao
                  estilo="secundario"
                  className="mr-auto"
                  onClick={() => irPara(enderecos.dados(id, etapa - 1))}
                >
                  Voltar
                </Botao>
              )}
              <Botao type="submit">{ultima ? 'Ver o preço' : 'Continuar'}</Botao>
            </div>
          </form>
        </Painel>
        <AteAqui nicho={nicho} campos={campos} />
      </div>
    </>
  )
}

/** O preço se montando: o custo de um lado, as fatias do preço do outro. */
function AteAqui({ nicho, campos }: { nicho: Nicho; campos: Campos }) {
  const { custo, percentuais } = parcialDe(nicho, campos)
  const sobra = UM.minus(percentuais)
  const estourou = sobra.lessThanOrEqualTo(0)
  const linha = 'flex items-baseline justify-between gap-3 border-b border-linha py-2'
  return (
    <Painel>
      <h2 className="text-lg font-extrabold">Até aqui</h2>
      <dl className="mt-2">
        <div className={linha}>
          <dt>{NICHOS[nicho].custo}</dt>
          <dd className="font-bold whitespace-nowrap">{custo ? reais(custo) : '—'}</dd>
        </div>
        <div className={linha}>
          <dt>Percentuais do preço</dt>
          <dd className="font-bold">{porcento(percentuais)}</dd>
        </div>
        <div className={linha}>
          <dt>Sobra para pagar o custo</dt>
          <dd className={`font-bold ${estourou ? 'text-erro' : ''}`}>
            {estourou ? 'Nada' : porcento(sobra)}
          </dd>
        </div>
      </dl>
    </Painel>
  )
}
