import { type FormEvent, Fragment, type ReactNode, useState } from 'react'
import { flushSync } from 'react-dom'

import { Aviso, Botao, Painel, Titulo } from '../componentes/base'
import { BarraPreco, type Fatia, Legenda } from '../componentes/BarraPreco'
import { Campo } from '../componentes/Campo'
import { Icone } from '../componentes/Icone'
import { Itens } from '../componentes/Itens'
import { UM, ZERO } from '../core'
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
  simplesDe,
} from '../simulacao/interpretar'
import { cobraPorHora, type Nicho, NICHOS, temItens } from '../simulacao/nichos'

type Props = {
  id: string
  nicho: Nicho
  etapa: number
  campos: Campos
  aoMudar: (c: Campos) => void
  /** conta que chegou por link: os campos aparecem, mas não mudam */
  soParaVer?: boolean
  /** logo abaixo do título: o enunciado do desafio */
  antes?: ReactNode
}

export function Dados({ id, nicho, etapa, campos, aoMudar, soParaVer = false, antes }: Props) {
  const etapas = NICHOS[nicho].etapas
  const [erros, setErros] = useState<Erros>({})
  const [problema, setProblema] = useState<string | null>(null)
  const ultima = etapa === etapas.length - 1

  const continuar = (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault()
    // só vendo: passa pelas etapas sem cobrar o que o aluno deixou em branco
    if (soParaVer) {
      return irPara(ultima ? enderecos.resultado(id) : enderecos.dados(id, etapa + 1))
    }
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
      <Titulo nicho={nicho}>{etapas[etapa]}</Titulo>
      {antes}
      <nav aria-label="Etapas" className="cartao mt-4 rounded-2xl bg-white px-2 py-3">
        <ol className="isolate grid grid-cols-4">
          {etapas.map((nome, i) => (
            <li key={nome} className="relative">
              {i > 0 && (
                <span
                  aria-hidden
                  className={`absolute top-4 right-1/2 -z-10 h-1 w-full ${i <= etapa ? 'bg-marca' : 'bg-linha'}`}
                />
              )}
              <a
                href={enderecos.dados(id, i)}
                aria-current={i === etapa ? 'step' : undefined}
                className="relative flex flex-col items-center gap-1 rounded-xl text-center text-sm sm:text-base"
              >
                <span
                  className={`flex size-9 items-center justify-center rounded-full font-extrabold ring-4 ring-white ${
                    i <= etapa ? 'bg-marca text-white' : 'bg-linha'
                  }`}
                >
                  {i < etapa ? <Icone nome="certo" className="size-5" /> : i + 1}
                </span>
                <span className={i === etapa ? 'font-extrabold text-marca' : 'font-semibold'}>
                  {nome}
                </span>
              </a>
            </li>
          ))}
        </ol>
      </nav>
      <div className="mt-4 grid items-start gap-4 lg:grid-cols-[2fr_1fr]">
        <Painel>
          <form onSubmit={continuar} noValidate>
            <fieldset disabled={soParaVer} className="grid min-w-0 gap-5 sm:grid-cols-2">
              {camposDaEtapa(nicho, etapa, campos).map((def) => (
                <Fragment key={def.id}>
                  <Campo
                    def={def}
                    valor={campos[def.id]}
                    erro={erros[def.id]}
                    aoMudar={(v) => mudar(def.id, v)}
                  />
                  {def.id === (campos.anexo === 'fator_r' ? 'folha12' : 'rbt12') && (
                    <Aliquota nicho={nicho} campos={campos} />
                  )}
                  {def.id === 'produto' && temItens(nicho) && (
                    <Itens nicho={nicho} itens={campos.itens} erros={erros} aoMudar={mudarItens} />
                  )}
                </Fragment>
              ))}
            </fieldset>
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
              <Botao type="submit" className="max-sm:flex-1">
                {ultima ? 'Ver o preço' : 'Continuar'}
                <Icone nome="seta" className="size-5" />
              </Botao>
            </div>
          </form>
        </Painel>
        <AteAqui nicho={nicho} campos={campos} />
      </div>
    </>
  )
}

/** A alíquota que o app achou pela receita. Some enquanto faltar dado. */
function Aliquota({ nicho, campos }: { nicho: Nicho; campos: Campos }) {
  const r = simplesDe(nicho, campos)
  return (
    <p aria-live="polite" className="rounded-xl bg-marca-clara p-3 empty:hidden sm:col-span-2">
      {r.ok && (
        <>
          Anexo {r.valor.anexo}, {r.valor.faixa}ª faixa. Alíquota efetiva:{' '}
          <strong>{porcento(r.valor.efetiva)}</strong>
        </>
      )}
    </p>
  )
}

/** O preço se montando: cada campo preenchido muda a barra. */
function AteAqui({ nicho, campos }: { nicho: Nicho; campos: Campos }) {
  const { custo, percentuais, custoFixo, lucro } = parcialDe(nicho, campos)
  const sobra = UM.minus(percentuais)
  const estourou = sobra.lessThanOrEqualTo(0)
  const partes: (Fatia & { nome: string })[] = [
    { parte: 'custo', nome: 'Paga o custo', fracao: estourou ? ZERO : sobra },
    {
      parte: 'taxas',
      nome: 'Impostos e taxas',
      fracao: percentuais.minus(custoFixo).minus(lucro),
    },
    { parte: 'custo_fixo', nome: 'Custo fixo', fracao: custoFixo },
    { parte: 'lucro', nome: 'Lucro', fracao: lucro },
  ]
  // nos serviços o custo fixo entra em reais, pela hora
  const visiveis = partes.filter((p) => p.parte !== 'custo_fixo' || !cobraPorHora(nicho))
  return (
    <Painel className="lg:sticky lg:top-24">
      <p className="font-bold">{NICHOS[nicho].custo}</p>
      <p className="text-3xl font-extrabold text-marca">{custo ? reais(custo) : 'R$ 0,00'}</p>
      <h2 className="mt-5 mb-2 font-bold">De cada preço cobrado</h2>
      <BarraPreco fatias={partes} tamanho="fina" />
      <dl className="mt-3 grid gap-2">
        {visiveis.map((p) => (
          <div key={p.parte} className="flex items-center justify-between gap-3">
            <dt>
              <Legenda parte={p.parte}>{p.nome}</Legenda>
            </dt>
            <dd className="font-bold">{porcento(p.fracao)}</dd>
          </div>
        ))}
      </dl>
      {estourou && <p className="mt-3 font-bold text-erro">Não sobra nada para pagar o custo.</p>}
    </Painel>
  )
}
