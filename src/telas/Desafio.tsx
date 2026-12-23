// O aluno abre o link do desafio: lê o enunciado e começa a resposta, que já
// sai marcada com o desafio para o professor corrigir pelo gabarito dele.
import { useEffect, useRef, useState } from 'react'

import { Aviso, Botao, classesBotao, Painel, SubTitulo, Titulo, Vazio } from '../componentes/base'
import { Icone } from '../componentes/Icone'
import { lerDesafio } from '../lib/compartilhar'
import { enderecos, irPara } from '../lib/rota'
import { foiRecebida, listar, novaSimulacao, salvar, type Simulacao } from '../lib/simulacoes'
import { camposIniciais } from '../simulacao/campos'
import { precoDosCampos } from '../simulacao/interpretar'
import type { Nicho } from '../simulacao/nichos'

type Props = { nicho: Nicho; pacote: string }

export function Desafio({ nicho, pacote }: Props) {
  // App dá uma `key` por link, então o pacote não muda nesta tela
  const [d] = useState(() => lerDesafio(pacote))
  // a resposta mexida por último; undefined: ainda procurando; null: nenhuma deste desafio
  const [minha, setMinha] = useState<Simulacao | null>()
  const [gabarito, setGabarito] = useState<Simulacao | null>(null)
  const [falhou, setFalhou] = useState(false)
  const criando = useRef(false)

  useEffect(() => {
    if (!d) return
    listar().then(
      (todas) => {
        const deste = todas.filter(
          (s) => s.desafio === d.codigo && s.nicho === nicho && !foiRecebida(s),
        )
        setGabarito(deste.find((s) => s.gabarito) ?? null)
        setMinha(deste.find((s) => !s.gabarito) ?? null)
      },
      () => setMinha(null),
    )
  }, [d, nicho])

  if (!d) {
    return (
      <Vazio
        icone="corrigir"
        titulo="Link incompleto"
        selo="Link cortado"
        texto="Este link de desafio chegou cortado. Peça para o professor mandar de novo."
      >
        <a href={enderecos.inicio} className={classesBotao('claro')}>
          Ir para o início
        </a>
      </Vazio>
    )
  }

  const comecar = () => {
    if (criando.current) return
    criando.current = true
    const s = novaSimulacao(nicho, { ...camposIniciais(nicho), produto: d.produto }, d.codigo)
    if (d.enunciado) s.enunciado = d.enunciado
    salvar(s).then(
      () => irPara(enderecos.dados(s.id)),
      () => {
        criando.current = false
        setFalhou(true)
      },
    )
  }

  return (
    <>
      <Titulo nicho={nicho}>{d.produto}</Titulo>
      <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-marca-clara px-3 py-1 text-sm font-bold text-marca">
        <Icone nome="corrigir" className="size-4" />
        {d.professor ? `Desafio de ${d.professor}` : 'Desafio do professor'}
      </p>
      <div className="mt-5 grid items-start gap-4 lg:grid-cols-2">
        <Painel>
          <SubTitulo>O desafio</SubTitulo>
          <p className="mt-2 text-lg whitespace-pre-line">
            {d.enunciado || 'Use os dados que o professor passou em aula.'}
          </p>
        </Painel>
        <Painel>
          <SubTitulo>Como responder</SubTitulo>
          <ol className="mt-2 grid list-decimal gap-1 pl-6 text-lg">
            <li>Preencha os dados do desafio.</li>
            <li>Veja o preço de venda.</li>
            <li>Toque em Mandar para o professor.</li>
          </ol>
        </Painel>
      </div>
      {falhou && (
        <div className="mt-4">
          <Aviso tipo="erro">
            Este navegador não deixou guardar a resposta. Tente de novo ou abra no Chrome ou no
            Safari.
          </Aviso>
        </div>
      )}
      <div className="mt-6 grid gap-3 sm:flex sm:flex-wrap">
        {gabarito && (
          <a href={enderecos.resultado(gabarito.id)} className={classesBotao('secundario')}>
            Este desafio é seu: ver o gabarito
          </a>
        )}
        {minha ? (
          <>
            {/* pela metade, volta aos dados; pronta, abre no preço */}
            <a
              href={
                precoDosCampos(minha.nicho, minha.campos).ok
                  ? enderecos.resultado(minha.id)
                  : enderecos.dados(minha.id)
              }
              className={classesBotao()}
            >
              Continuar a minha resposta
              <Icone nome="seta" className="size-5" />
            </a>
            {/* no computador da escola, a resposta guardada pode ser de um colega */}
            <Botao estilo="secundario" onClick={comecar}>
              <Icone nome="mais" className="size-5" />
              Começar outra resposta
            </Botao>
          </>
        ) : (
          minha === null && (
            <Botao onClick={comecar}>
              Começar a resposta
              <Icone nome="seta" className="size-5" />
            </Botao>
          )
        )}
      </div>
      {minha && (
        <p className="mt-3 text-secundario">
          Outra pessoa já respondeu neste aparelho? Comece a sua: a dela continua em Minhas
          simulações.
        </p>
      )}
    </>
  )
}
