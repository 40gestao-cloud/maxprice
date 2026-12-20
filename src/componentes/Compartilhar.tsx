// Leva a simulação ao professor: resumo em texto mais um link que abre a mesma
// conta em outro aparelho. Sem login: o nome do aluno vai junto, só se ele quiser.
import { useEffect, useState } from 'react'

import type { Memoria } from '../core'
import { linkDaSimulacao, resumoDaSimulacao } from '../lib/compartilhar'
import type { Campos } from '../simulacao/campos'
import type { Nicho } from '../simulacao/nichos'
import { Botao, useJanela } from './base'
import { Icone } from './Icone'

const CHAVE_NOME = 'maxprice:nome'

const nomeGuardado = () => {
  try {
    return localStorage.getItem(CHAVE_NOME) ?? ''
  } catch {
    return ''
  }
}

type Props = { nicho: Nicho; campos: Campos; memoria: Memoria }

export function Compartilhar(props: Props) {
  const [aberta, setAberta] = useState(false)
  return (
    <>
      <Botao estilo="secundario" onClick={() => setAberta(true)}>
        <Icone nome="compartilhar" className="size-5" />
        Mandar para o professor
      </Botao>
      {aberta && <JanelaCompartilhar {...props} aoFechar={() => setAberta(false)} />}
    </>
  )
}

/** O texto completo que vai pela mensagem: o resumo e, no fim, o link. */
export const mensagemDe = (resumo: string, link: string) =>
  `${resumo}\n\nVer a conta no MaxPrice:\n${link}`

function JanelaCompartilhar({
  nicho,
  campos,
  memoria,
  aoFechar,
}: Props & { aoFechar: () => void }) {
  const janela = useJanela(aoFechar)
  const [nome, setNome] = useState(nomeGuardado)
  const [copiado, setCopiado] = useState(false)
  const resumo = resumoDaSimulacao(nicho, campos, memoria, nome)
  const mensagem = mensagemDe(resumo, linkDaSimulacao(nicho, campos, nome))
  const podeEnviar = typeof navigator.share === 'function'

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [])
  useEffect(() => {
    if (!copiado) return
    const t = setTimeout(() => setCopiado(false), 2500)
    return () => clearTimeout(t)
  }, [copiado])

  const mudarNome = (valor: string) => {
    setNome(valor)
    try {
      localStorage.setItem(CHAVE_NOME, valor.trim())
    } catch {
      // sem espaço ou bloqueado: o nome vale só para esta mensagem
    }
  }
  const copiar = () => {
    navigator.clipboard?.writeText(mensagem).then(
      () => setCopiado(true),
      () => setCopiado(false),
    )
  }
  const enviar = () => {
    // o link vai dentro do texto: vários aplicativos descartam o campo url
    navigator.share({ text: mensagem }).catch(() => {
      // a pessoa fechou a lista de aplicativos: nada a fazer
    })
  }

  return (
    <dialog
      {...janela}
      aria-labelledby="titulo-compartilhar"
      className="surgir m-auto max-h-[calc(100dvh-2rem)] w-[min(30rem,calc(100vw-2rem))] overflow-visible bg-transparent p-0 text-tinta backdrop:bg-tinta/70"
    >
      <div className="max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-3xl bg-white shadow-[0_6px_0_var(--color-marca-escura)]">
        <div className="recibo relative bg-marca px-6 pt-6 pb-9 text-white">
          <button
            type="button"
            onClick={aoFechar}
            aria-label="Fechar"
            className="absolute top-4 right-4 flex size-11 items-center justify-center rounded-xl text-marca-clara hover:bg-marca-escura"
          >
            <Icone nome="fechar" className="size-6" />
          </button>
          <span className="flex size-14 items-center justify-center rounded-2xl bg-lucro text-tinta shadow-[0_4px_0_#a88600]">
            <Icone nome="compartilhar" className="size-8" />
          </span>
          <h2 id="titulo-compartilhar" className="mt-4 text-2xl leading-tight font-extrabold">
            Mandar para o professor
          </h2>
          <p className="mt-1 text-marca-clara">Vai o resumo e um link que abre a mesma conta.</p>
        </div>
        <div className="grid gap-4 px-6 pt-4 pb-6">
          <div>
            <label htmlFor="nome-aluno" className="mb-1 block font-bold">
              Seu nome <span className="font-medium text-secundario">(opcional)</span>
            </label>
            <input
              id="nome-aluno"
              value={nome}
              onChange={(e) => mudarNome(e.target.value)}
              maxLength={60}
              autoComplete="name"
              className="caixa min-h-11 w-full rounded-xl border-2 border-borda px-3 text-lg outline-none"
            />
          </div>
          <div>
            <p className="mb-1 font-bold">Vai assim</p>
            <p className="rounded-xl bg-fundo p-3 text-sm leading-relaxed whitespace-pre-line text-secundario">
              {resumo.replaceAll('*', '')}
              {'\n\n'}+ link para abrir a conta
            </p>
          </div>
          <div className={`grid gap-3 ${podeEnviar ? 'grid-cols-2' : ''}`}>
            <Botao estilo={podeEnviar ? 'secundario' : 'principal'} onClick={copiar}>
              <Icone nome={copiado ? 'certo' : 'copiar'} className="size-5" />
              {copiado ? 'Copiado' : 'Copiar'}
            </Botao>
            {podeEnviar && (
              <Botao onClick={enviar}>
                <Icone nome="compartilhar" className="size-5" />
                Enviar
              </Botao>
            )}
          </div>
          <p aria-live="polite" className="sr-only">
            {copiado ? 'Mensagem copiada. Cole no WhatsApp ou no e-mail.' : ''}
          </p>
        </div>
      </div>
    </dialog>
  )
}
