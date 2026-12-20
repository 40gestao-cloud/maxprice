import { type ReactNode, useState } from 'react'

import { Aviso, Botao, classesBotao, Painel, Titulo } from '../componentes/base'
import { Simbolo } from '../componentes/Campo'
import {
  analisarPreco,
  aplicarAcrescimo,
  centavos,
  type Decimal,
  type EntradaPreco,
  formarPreco,
  type LinhaMemoria,
  type Memoria,
  pontoDeEquilibrio,
  type PrecoFormado,
  UM,
} from '../core'
import { decimalBR, enxuto, lerBR, porcento, reais } from '../lib/numeros'
import { enderecos } from '../lib/rota'
import type { Campos } from '../simulacao/campos'
import { custosFixosDoMes, entradaDosCampos } from '../simulacao/interpretar'
import type { Nicho } from '../simulacao/nichos'

type Props = { id: string; nicho: Nicho; campos: Campos }

export function Resultado({ id, nicho, campos }: Props) {
  const entrada = entradaDosCampos(nicho, campos)
  const r = entrada.ok ? formarPreco(entrada.valor) : entrada
  if (!entrada.ok || !r.ok) {
    return (
      <>
        <Titulo>Ainda não há preço</Titulo>
        <p className="my-4">Faltam dados ou algum valor precisa de correção.</p>
        <a href={enderecos.dados(id)} className={classesBotao()}>
          Voltar aos dados
        </a>
      </>
    )
  }
  const p = r.valor
  const m = p.memoria
  return (
    <>
      <Titulo>{campos.produto.trim() || 'Preço de venda'}</Titulo>
      <div className="mt-4 grid items-start gap-4 lg:grid-cols-2">
        <div className="grid gap-4">
          <Painel>
            <p className="font-bold">Venda por</p>
            <p className="text-4xl font-extrabold break-words text-marca sm:text-6xl">
              {reais(m.precoAoCliente)}
            </p>
            <h2 className="mt-6 text-lg font-extrabold">Para onde vai o dinheiro</h2>
            <TabelaMemoria linhas={m.linhas} preco={m.preco} />
          </Painel>
          {p.avisos.map((a) => (
            <Aviso key={a.codigo} tipo="aviso">
              {a.mensagem}
            </Aviso>
          ))}
          <Equilibrio
            custos={custosFixosDoMes(nicho, campos)}
            informados={lerBR(campos.custos_fixos_mes)}
            memoria={m}
          />
        </div>
        <div className="grid gap-4">
          <TestarPreco entrada={entrada.valor} cheio={m.precoAoCliente} />
          <Conta formado={p} />
          <ErroComum entrada={entrada.valor} formado={p} />
        </div>
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <a href={enderecos.dados(id)} className={classesBotao('secundario')}>
          Mudar os dados
        </a>
        <a href={enderecos.nova(nicho)} className={classesBotao()}>
          Nova simulação
        </a>
      </div>
    </>
  )
}

function TabelaMemoria({ linhas, preco }: { linhas: LinhaMemoria[]; preco: Decimal }) {
  return (
    <table className="mt-2 w-full border-collapse">
      <thead className="sr-only">
        <tr>
          <th scope="col">Parcela</th>
          <th scope="col">Parte do preço</th>
          <th scope="col">Valor</th>
        </tr>
      </thead>
      <tbody>
        {linhas.map((l) => {
          const lucro = l.grupo === 'lucro'
          const largura = Math.max(0, Math.min(100, l.fracaoDoPreco.times(100).toNumber()))
          return (
            <tr key={`${l.grupo}-${l.id}`} className="border-b border-linha">
              <th
                scope="row"
                className={`py-2 text-left ${lucro ? 'font-extrabold' : 'font-medium'}`}
              >
                {l.rotulo}
                <span aria-hidden className="mt-1 block h-2.5 bg-fundo">
                  <span
                    className={`block h-full ${lucro ? 'bg-lucro' : 'bg-marca'}`}
                    style={{ width: `${largura}%` }}
                  />
                </span>
              </th>
              <td className="w-18 py-2 text-right align-top text-sm leading-6 sm:w-24">
                {porcento(l.fracaoDoPreco)}
              </td>
              <td className="w-28 py-2 text-right align-top font-bold whitespace-nowrap">
                {reais(l.valor)}
              </td>
            </tr>
          )
        })}
      </tbody>
      <tfoot>
        <tr className="font-extrabold">
          <th scope="row" className="pt-3 text-left">
            Preço
          </th>
          <td className="pt-3 text-right text-sm">100%</td>
          <td className="pt-3 text-right whitespace-nowrap">{reais(preco)}</td>
        </tr>
      </tfoot>
    </table>
  )
}

const DESCONTOS = [5, 10, 15]

function TestarPreco({ entrada, cheio }: { entrada: EntradaPreco; cheio: Decimal }) {
  const [texto, setTexto] = useState('')
  const teste = texto.trim() === '' ? null : analisarPreco(entrada, lerBR(texto) ?? '')
  const minimo = formarPreco({ ...entrada, lucro: 0 })
  return (
    <Painel>
      <h2 className="text-lg font-extrabold">Testar outro preço</h2>
      <label htmlFor="teste" className="mt-3 mb-1 block font-bold">
        Se eu vender por
      </label>
      <div className="flex border-2 border-linha">
        <Simbolo>R$</Simbolo>
        <input
          id="teste"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          inputMode="decimal"
          autoComplete="off"
          maxLength={20}
          className="min-h-11 w-full min-w-0 px-3 text-lg"
        />
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {DESCONTOS.map((d) => (
          <Botao
            key={d}
            estilo="secundario"
            aria-label={`Dar ${d}% de desconto`}
            onClick={() => setTexto(decimalBR(centavos(cheio.times(100 - d).dividedBy(100)), 2))}
          >
            −{d}%
          </Botao>
        ))}
      </div>
      <div aria-live="polite">
        {teste && !teste.ok && (
          <p className="mt-3 font-bold text-erro">{teste.erros[0]?.mensagem}</p>
        )}
        {teste?.ok && <RespostaDoTeste memoria={teste.valor.memoria} />}
      </div>
      {minimo.ok && (
        <p className="mt-3">
          Preço sem lucro e sem prejuízo:{' '}
          <strong className="whitespace-nowrap">
            {reais(minimo.valor.memoria.precoAoCliente)}
          </strong>
        </p>
      )}
    </Painel>
  )
}

function RespostaDoTeste({ memoria: m }: { memoria: Memoria }) {
  if (m.situacao === 'prejuizo') {
    return (
      <div className="mt-3 bg-erro p-4 text-white">
        <p className="text-xl font-extrabold">Prejuízo de {reais(m.lucro.abs())}</p>
        <p>em cada venda</p>
      </div>
    )
  }
  return (
    <div className="mt-3 bg-lucro p-4">
      <p className="text-xl font-extrabold">
        {m.situacao === 'equilibrio' ? 'Nem lucro nem prejuízo' : `Lucro de ${reais(m.lucro)}`}
      </p>
      <p>Margem de {porcento(m.margemLucro)} sobre o preço</p>
    </div>
  )
}

function Conta({ formado: p }: { formado: PrecoFormado }) {
  // mostra casas a mais só quando o custo não é exato em centavos, para a
  // divisão feita na calculadora do aluno bater com o preço
  const custo = reais(p.custoTotal, p.custoTotal.equals(centavos(p.custoTotal)) ? 2 : 4)
  const percentuais = UM.minus(p.markupDivisor)
  return (
    <Painel>
      <h2 className="text-lg font-extrabold">A conta</h2>
      <ol className="mt-2 grid gap-3">
        <Passo titulo="1. Some os percentuais do preço">{porcento(percentuais, 4)}</Passo>
        <Passo titulo="2. Tire de 1 para achar o markup divisor">
          1 − {enxuto(percentuais, 6)} = {enxuto(p.markupDivisor, 6)}
        </Passo>
        <Passo titulo="3. Divida o custo pelo divisor">
          {custo} ÷ {enxuto(p.markupDivisor, 6)} = {reais(p.memoria.preco)}
        </Passo>
      </ol>
    </Painel>
  )
}

const Passo = ({ titulo, children }: { titulo: string; children: ReactNode }) => (
  <li>
    <span className="block">{titulo}</span>
    <span className="block text-lg font-bold">{children}</span>
  </li>
)

function ErroComum({ entrada, formado: p }: { entrada: EntradaPreco; formado: PrecoFormado }) {
  const percentuais = UM.minus(p.markupDivisor)
  const errado = aplicarAcrescimo(p.custoTotal, percentuais)
  const real = errado.ok ? analisarPreco(entrada, errado.valor.preco) : errado
  if (!real.ok || percentuais.isZero()) return null
  const { lucro, precoAoCliente } = real.valor.memoria
  return (
    <Painel>
      <h2 className="text-lg font-extrabold">O erro mais comum</h2>
      <p className="mt-2">
        Somar {porcento(percentuais)} ao custo daria {reais(precoAoCliente)}, com{' '}
        <strong>
          {lucro.isNegative() ? `prejuízo de ${reais(lucro.abs())}` : `lucro de ${reais(lucro)}`}
        </strong>
        . Os percentuais são cobrados sobre o preço, não sobre o custo.
      </p>
      <dl className="mt-4 grid grid-cols-2 gap-3">
        <div className="border-2 border-marca p-3">
          <dt>Margem, sobre o preço</dt>
          <dd className="text-xl font-extrabold">{porcento(p.memoria.margemLucro)}</dd>
        </div>
        <div className="border-2 border-marca p-3">
          <dt>Markup, sobre o custo</dt>
          <dd className="text-xl font-extrabold">{porcento(p.markupMultiplicador.minus(1))}</dd>
        </div>
      </dl>
    </Painel>
  )
}

type PropsEquilibrio = { custos: Decimal | null; informados: string | null; memoria: Memoria }

function Equilibrio({ custos, informados, memoria }: PropsEquilibrio) {
  if (!custos || custos.isZero()) return null
  const pe = pontoDeEquilibrio(custos, memoria)
  return (
    <Painel>
      <h2 className="text-lg font-extrabold">Ponto de equilíbrio</h2>
      <p className="mt-2">
        Cada venda deixa <strong>{reais(memoria.margemContribuicao)}</strong> para os custos fixos e
        o lucro. Essa é a margem de contribuição.
      </p>
      {pe.ok ? (
        <p className="mt-2">
          Com {reais(custos)} de custos fixos no mês
          {custos.equals(informados ?? 0) ? '' : ', já com os salários'}, o negócio empata vendendo
          só isto com{' '}
          <strong>
            {decimalBR(pe.valor.unidades, 0)} {pe.valor.unidades.equals(1) ? 'venda' : 'vendas'}
          </strong>{' '}
          por mês.
        </p>
      ) : (
        <p className="mt-2 font-bold text-erro">{pe.erros[0]?.mensagem}</p>
      )}
    </Painel>
  )
}
