import { type FormEvent, useState } from 'react'

import { Aviso, Botao, Painel, Titulo } from '../componentes/base'
import { Campo } from '../componentes/Campo'
import { formarPreco, UM } from '../core'
import { porcento, reais } from '../lib/numeros'
import { enderecos, irPara } from '../lib/rota'
import { type Campos, camposDaEtapa, type Erros, ETAPAS, type IdCampo } from '../simulacao/campos'
import {
  entradaDosCampos,
  errosDaEtapa,
  parcialDe,
  primeiraEtapaComErro,
} from '../simulacao/interpretar'

type Props = { id: string; etapa: number; campos: Campos; aoMudar: (c: Campos) => void }

export function Dados({ id, etapa, campos, aoMudar }: Props) {
  const [erros, setErros] = useState<Erros>({})
  const [problema, setProblema] = useState<string | null>(null)
  const ultima = etapa === ETAPAS.length - 1

  const continuar = (ev: FormEvent) => {
    ev.preventDefault()
    setProblema(null)
    const daEtapa = errosDaEtapa(etapa, campos)
    setErros(daEtapa)
    const primeiro = camposDaEtapa(etapa, campos).find((d) => daEtapa[d.id])
    if (primeiro) return document.getElementById(primeiro.id)?.focus()
    if (!ultima) return irPara(enderecos.dados(id, etapa + 1))
    // alguém pode ter pulado uma etapa pelo menu de cima
    const pendente = primeiraEtapaComErro(campos)
    if (pendente >= 0) {
      return setProblema(`Falta completar a etapa ${pendente + 1}, ${ETAPAS[pendente]}.`)
    }
    const entrada = entradaDosCampos(campos)
    const r = entrada.ok ? formarPreco(entrada.valor) : entrada
    if (!r.ok) return setProblema(r.erros.map((e) => e.mensagem).join(' '))
    irPara(enderecos.resultado(id))
  }

  const mudar = (campo: IdCampo, valor: string) => {
    aoMudar({ ...campos, [campo]: valor })
    setProblema(null)
    if (erros[campo]) setErros({ ...erros, [campo]: undefined })
  }

  return (
    <>
      <Titulo>
        {etapa + 1}. {ETAPAS[etapa]}
      </Titulo>
      <nav aria-label="Etapas" className="mt-4">
        <ol className="grid grid-cols-4 gap-1 sm:gap-2">
          {ETAPAS.map((nome, i) => (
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
              {camposDaEtapa(etapa, campos).map((def) => (
                <Campo
                  key={def.id}
                  def={def}
                  valor={campos[def.id]}
                  erro={erros[def.id]}
                  aoMudar={(v) => mudar(def.id, v)}
                />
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
        <AteAqui campos={campos} />
      </div>
    </>
  )
}

/** O preço se montando: o custo de um lado, as fatias do preço do outro. */
function AteAqui({ campos }: { campos: Campos }) {
  const { custo, percentuais } = parcialDe(campos)
  const sobra = UM.minus(percentuais)
  const estourou = sobra.lessThanOrEqualTo(0)
  const linha = 'flex items-baseline justify-between gap-3 border-b border-linha py-2'
  return (
    <Painel>
      <h2 className="text-lg font-extrabold">Até aqui</h2>
      <dl className="mt-2">
        <div className={linha}>
          <dt>Custo por unidade</dt>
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
