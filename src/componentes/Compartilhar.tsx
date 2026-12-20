// Leva ao professor o trabalho do aluno: a simulação (resumo e um link que abre
// a mesma conta) ou o placar do Treinar. Sem login: o nome vai só se o aluno quiser.
import { type ReactNode, useEffect, useState } from 'react'

import type { Memoria } from '../core'
import { linkDaSimulacao, resumoDaSimulacao } from '../lib/compartilhar'
import { copiarTexto } from '../lib/copiarTexto'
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

/** O que vai na mensagem, montado com o nome que o aluno digitar. */
export type Montar = (nome: string) => {
  /** o texto que a pessoa vê na janela antes de mandar */
  previa: string
  mensagem: string
}

/** O que muda de uma janela de mandar para outra. */
type Conteudo = {
  montar: Montar
  /** frase abaixo do título: o que vai junto */
  explicacao: string
  /** título da janela; o padrão é mandar para o professor */
  titulo?: string
  /** campo a mais, entre o nome e a prévia (o enunciado do desafio) */
  extra?: ReactNode
  /** roda quando a mensagem é copiada ou enviada */
  aoMandar?: () => void
}

type PropsMandar = Conteudo & {
  /** contorno sobre o fundo da área (placar), secundário no fundo claro (resultado) */
  estilo?: 'secundario' | 'contorno'
  rotulo?: string
}

export function MandarAoProfessor({
  estilo = 'secundario',
  rotulo = 'Mandar para o professor',
  ...conteudo
}: PropsMandar) {
  const [aberta, setAberta] = useState(false)
  return (
    <>
      <Botao estilo={estilo} onClick={() => setAberta(true)}>
        <Icone nome="compartilhar" className="size-5" />
        {rotulo}
      </Botao>
      {aberta && <JanelaMandar {...conteudo} aoFechar={() => setAberta(false)} />}
    </>
  )
}

type Props = {
  nicho: Nicho
  campos: Campos
  memoria: Memoria
  /** o desafio do professor que esta simulação responde */
  desafio?: string
}

/** A simulação: o resumo para ler e o link que abre a mesma conta. */
export const Compartilhar = ({ nicho, campos, memoria, desafio }: Props) => (
  <MandarAoProfessor
    explicacao="Vai o resumo e um link que abre a mesma conta."
    montar={(nome) => {
      const resumo = resumoDaSimulacao(nicho, campos, memoria, nome)
      return {
        previa: `${resumo.replaceAll('*', '')}\n\n+ link para abrir a conta`,
        mensagem: mensagemDe(resumo, linkDaSimulacao(nicho, campos, nome, desafio)),
      }
    }}
  />
)

/** O texto completo que vai pela mensagem: o resumo e, no fim, o link. */
export const mensagemDe = (resumo: string, link: string) =>
  `${resumo}\n\nVer a conta no MaxPrice:\n${link}`

type PropsJanela = Conteudo & { aoFechar: () => void }

function JanelaMandar({
  montar,
  explicacao,
  titulo = 'Mandar para o professor',
  extra,
  aoMandar,
  aoFechar,
}: PropsJanela) {
  const janela = useJanela(aoFechar)
  const [nome, setNome] = useState(nomeGuardado)
  const [copiado, setCopiado] = useState(false)
  const [naoCopiou, setNaoCopiou] = useState(false)
  const { previa, mensagem } = montar(nome)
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
  const copiar = async () => {
    const deu = await copiarTexto(mensagem)
    setCopiado(deu)
    setNaoCopiou(!deu)
    if (deu) aoMandar?.()
  }
  const enviar = () => {
    // o link vai dentro do texto: vários aplicativos descartam o campo url
    navigator.share({ text: mensagem }).then(aoMandar, () => {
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
            {titulo}
          </h2>
          <p className="mt-1 text-marca-clara">{explicacao}</p>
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
          {extra}
          <div>
            <p className="mb-1 font-bold">Vai assim</p>
            <p className="rounded-xl bg-fundo p-3 text-sm leading-relaxed whitespace-pre-line text-secundario">
              {previa}
            </p>
          </div>
          <div className={`grid gap-3 ${podeEnviar ? 'grid-cols-2' : ''}`}>
            <Botao estilo={podeEnviar ? 'secundario' : 'principal'} onClick={() => void copiar()}>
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
          {naoCopiou && (
            <p
              role="alert"
              className="rounded-xl bg-erro-claro px-3 py-2 text-sm font-bold text-erro-escuro"
            >
              Este navegador não deixou copiar.{' '}
              {podeEnviar ? 'Use o botão Enviar.' : 'Abra o MaxPrice no Chrome ou no Safari.'}
            </p>
          )}
        </div>
      </div>
    </dialog>
  )
}
