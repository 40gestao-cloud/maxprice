import { type ReactNode, useEffect, useState } from 'react'
import { flushSync } from 'react-dom'

import { Aviso, Botao, classesBotao, Painel, SubTitulo, Titulo, Vazio } from '../componentes/base'
import { BarraPreco, Legenda } from '../componentes/BarraPreco'
import { Simbolo } from '../componentes/Campo'
import { Etiqueta } from '../componentes/Etiqueta'
import { Icone } from '../componentes/Icone'
import { Lotacao } from '../componentes/Lotacao'
import { partesDe } from '../componentes/partesDoPreco'
import { useCampoDeReais } from '../componentes/useCampoDeReais'
import {
  analisarPreco,
  aplicarAcrescimo,
  centavos,
  comCustoFixoEmReais,
  type Decimal,
  type EntradaPreco,
  formarPreco,
  type Memoria,
  pontoDeEquilibrio,
  type PrecoFormado,
  precoMinimo,
  UM,
  ZERO,
} from '../core'
import {
  contaDaCalculadora,
  decimalBR,
  ehValorLongo,
  enxuto,
  lerBR,
  passaDosCentavos,
  porcento,
  reais,
} from '../lib/numeros'
import { enderecos } from '../lib/rota'
import type { Simulacao } from '../lib/simulacoes'
import { avisosDosDados } from '../simulacao/avisos'
import { CENTAVOS_DEMAIS } from '../simulacao/campos'
import {
  custosFixosDoMes,
  entradaDosCampos,
  faltaParaOEquilibrio,
  lotacaoDe,
} from '../simulacao/interpretar'

/** Lido a cada conta: a página pode ficar aberta na virada do ano. */
const anoAtual = () => new Date().getFullYear()
const HOJE = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long' })

/** Só na folha impressa: de quem é o trabalho, com espaço para escrever à mão. */
function Impressao() {
  const [hoje, setHoje] = useState(() => HOJE.format(new Date()))
  // a página pode ter ficado aberta de um dia para o outro
  useEffect(() => {
    const atualizar = () => flushSync(() => setHoje(HOJE.format(new Date())))
    window.addEventListener('beforeprint', atualizar)
    return () => window.removeEventListener('beforeprint', atualizar)
  }, [])
  return (
    <div className="mb-6 hidden border-b-2 border-tinta pb-3 print:block">
      <p className="text-lg font-extrabold">
        Max<span className="text-marca">Price</span> · Formação de preço
      </p>
      <div className="mt-3 grid grid-cols-[1fr_auto] gap-6">
        <p>
          Nome: <span className="inline-block w-64 border-b border-tinta" />
        </p>
        <p>{hoje}</p>
      </div>
    </div>
  )
}

export function Resultado({ sim }: { sim: Simulacao }) {
  const { id, nicho, campos } = sim
  const entrada = entradaDosCampos(nicho, campos)
  const r = entrada.ok ? formarPreco(entrada.valor) : entrada
  if (!entrada.ok || !r.ok) {
    return (
      <Vazio
        icone={nicho}
        titulo="Ainda não há preço"
        selo="Quase lá"
        texto="Faltam dados ou algum valor precisa de correção."
      >
        <a href={enderecos.dados(id)} className={classesBotao('claro')}>
          Voltar aos dados
        </a>
      </Vazio>
    )
  }
  const p = r.valor
  const m = p.memoria
  const doLugar = lotacaoDe(nicho, campos, m)
  // sem conta para dividir, não há o que encher
  const lotacao = doLugar?.contas.isZero() ? null : doLugar
  return (
    <>
      <Impressao />
      <Titulo nicho={nicho}>{campos.produto.trim() || 'Preço de venda'}</Titulo>
      <div className="mt-5 grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
        <div className="grid min-w-0 grid-cols-1 gap-4">
          <Etiqueta>
            <p className="text-lg font-bold">Venda por</p>
            <p className="text-4xl font-extrabold break-words sm:text-5xl xl:text-6xl">
              {reais(m.precoAoCliente)}
            </p>
            <p className="mt-4 inline-block rounded-full bg-lucro px-4 py-1.5 font-extrabold text-tinta">
              Lucro de {reais(m.lucro)}
            </p>
          </Etiqueta>
          <Painel>
            <SubTitulo>Para onde vai o dinheiro</SubTitulo>
            <TabelaMemoria memoria={m} />
          </Painel>
          {[...p.avisos, ...avisosDosDados(nicho, campos, anoAtual(), m.precoAoCliente)].map(
            (a) => (
              <Aviso key={a.codigo} tipo="aviso">
                {a.mensagem}
              </Aviso>
            ),
          )}
          {/* a lotação é alta: com ela, a conta vem para este lado e as colunas empatam */}
          {lotacao ? (
            <Conta formado={p} />
          ) : (
            <Equilibrio
              custos={custosFixosDoMes(nicho, campos)}
              informados={lerBR(campos.custos_fixos_mes)}
              falta={faltaParaOEquilibrio(nicho, campos)}
              memoria={m}
            />
          )}
        </div>
        <div className="grid min-w-0 grid-cols-1 gap-4">
          <TestarPreco entrada={entrada.valor} calculado={m} />
          {lotacao ? <Lotacao lotacao={lotacao} memoria={m} /> : <Conta formado={p} />}
          <ErroComum entrada={entrada.valor} formado={p} />
        </div>
      </div>
      <div className="mt-6 grid gap-3 sm:flex sm:flex-wrap print:hidden">
        <a
          href={enderecos.comparar(sim.base ?? id, sim.base ? id : undefined)}
          className={classesBotao('secundario')}
        >
          <Icone nome="comparar" className="size-5" />
          {sim.base ? 'Comparar com a original' : 'Comparar cenários'}
        </a>
        <a href={enderecos.dados(id)} className={classesBotao('secundario')}>
          <Icone nome="editar" className="size-5" />
          Mudar os dados
        </a>
        <Botao estilo="secundario" onClick={() => window.print()}>
          <Icone nome="imprimir" className="size-5" />
          Imprimir
        </Botao>
        <a href={enderecos.nova(nicho)} className={classesBotao()}>
          Nova simulação
        </a>
      </div>
    </>
  )
}

function TabelaMemoria({ memoria }: { memoria: Memoria }) {
  const partes = partesDe(memoria).filter((p) => p.linhas.length > 0 || p.parte === 'lucro')
  return (
    <>
      <div className="mt-3">
        <BarraPreco fatias={partes} />
      </div>
      <table
        className={`mt-2 w-full border-collapse ${ehValorLongo(memoria.precoAoCliente) ? 'max-sm:text-xs' : 'max-[359px]:text-sm'}`}
      >
        <thead className="sr-only">
          <tr>
            <th scope="col">Parcela</th>
            <th scope="col">Parte do preço</th>
            <th scope="col">Valor</th>
          </tr>
        </thead>
        {partes.map((p) => (
          <tbody key={p.parte} className="border-b border-linha">
            <tr className="font-extrabold">
              <th scope="row" className="pt-3 pb-2 text-left wrap-anywhere">
                <Legenda parte={p.parte}>{p.nome}</Legenda>
              </th>
              <td className="w-14 pt-3 pb-2 text-right max-[359px]:w-11 sm:w-16">
                {porcento(p.fracao, 1)}
              </td>
              <td className="w-26 pt-3 pb-2 pl-3 text-right whitespace-nowrap max-[359px]:w-20 sm:w-32">
                {reais(p.valor)}
              </td>
            </tr>
            {/* uma parcela só, com o mesmo nome, seria repetição */}
            {p.linhas
              .filter((l) => l.rotulo !== p.nome)
              .map((l, i, todas) => (
                <tr key={l.id} className="text-secundario">
                  <th
                    scope="row"
                    className={`pl-6.5 text-left font-medium wrap-anywhere ${i === todas.length - 1 ? 'pb-3' : 'pb-1.5'}`}
                  >
                    {l.rotulo}
                  </th>
                  <td className="text-right align-top">{porcento(l.fracaoDoPreco, 1)}</td>
                  <td className="text-right align-top whitespace-nowrap">{reais(l.valor)}</td>
                </tr>
              ))}
          </tbody>
        ))}
        <tfoot>
          <tr className="font-extrabold sm:text-lg">
            <th scope="row" className="pt-3 text-left">
              Preço
            </th>
            <td className="pt-3 text-right">100%</td>
            <td className="pt-3 pl-3 text-right whitespace-nowrap">{reais(memoria.preco)}</td>
          </tr>
          {!memoria.impostoPorFora.isZero() && (
            <>
              <tr>
                <th scope="row" colSpan={2} className="pt-2 text-left font-medium">
                  Imposto somado por fora
                </th>
                <td className="pt-2 pl-3 text-right whitespace-nowrap">
                  {reais(memoria.impostoPorFora)}
                </td>
              </tr>
              <tr className="font-extrabold sm:text-lg">
                <th scope="row" colSpan={2} className="pt-2 text-left">
                  O cliente paga
                </th>
                <td className="pt-2 pl-3 text-right whitespace-nowrap">
                  {reais(memoria.precoAoCliente)}
                </td>
              </tr>
            </>
          )}
        </tfoot>
      </table>
    </>
  )
}

const DESCONTOS = [5, 10, 15]

function TestarPreco({ entrada, calculado }: { entrada: EntradaPreco; calculado: Memoria }) {
  const cheio = calculado.precoAoCliente
  const [texto, setTexto] = useState('')
  const deReais = useCampoDeReais(texto, setTexto)
  const centavosDemais = passaDosCentavos(texto)
  const teste =
    texto.trim() === '' || centavosDemais
      ? null
      : analisarPreco(comCustoFixoEmReais(entrada, calculado), lerBR(texto) ?? '')
  const minimo = precoMinimo(entrada, calculado)
  // no próprio preço mínimo, o centavo que sobra é só do arredondamento das parcelas
  const empata =
    teste?.ok === true && minimo.ok && teste.valor.memoria.precoAoCliente.equals(minimo.valor)
  return (
    // na folha não dá para digitar: fica só na tela
    <Painel className="print:hidden">
      <SubTitulo>Testar outro preço</SubTitulo>
      <label htmlFor="teste" className="mt-3 mb-1 block font-bold">
        Se eu vender por
      </label>
      <div className="caixa flex overflow-hidden rounded-xl border-2 border-borda">
        <Simbolo>R$</Simbolo>
        <input
          id="teste"
          value={texto}
          inputMode="decimal"
          autoComplete="off"
          maxLength={20}
          className="min-h-11 w-full min-w-0 px-3 text-lg outline-none"
          {...deReais}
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
        {centavosDemais && <p className="mt-3 font-bold text-erro">Preço: {CENTAVOS_DEMAIS}</p>}
        {teste && !teste.ok && (
          <p className="mt-3 font-bold text-erro">{teste.erros[0]?.mensagem}</p>
        )}
        {teste?.ok && <RespostaDoTeste memoria={teste.valor.memoria} empata={empata} />}
      </div>
      {minimo.ok && (
        <p className="mt-3">
          Preço sem lucro e sem prejuízo:{' '}
          <strong className="whitespace-nowrap">{reais(minimo.valor)}</strong>
        </p>
      )}
      <p className="mt-1 text-sm text-secundario">
        Vendendo a mesma quantidade. O custo fixo não baixa com o desconto.
        {entrada.taxasFixas.some((t) => t.id === 'marketplace_fixa') &&
          ' A taxa fixa e o frete do canal podem mudar com o preço: confira no site do canal.'}
      </p>
    </Painel>
  )
}

function RespostaDoTeste({ memoria: m, empata }: { memoria: Memoria; empata: boolean }) {
  const equilibrio = empata || m.situacao === 'equilibrio'
  if (!equilibrio && m.situacao === 'prejuizo') {
    return (
      <div className="mt-3 rounded-xl bg-erro p-4 text-white">
        <p className="text-xl font-extrabold">Prejuízo de {reais(m.lucro.abs())}</p>
        <p>em cada venda</p>
      </div>
    )
  }
  return (
    <div className="mt-3 rounded-xl bg-lucro p-4">
      <p className="text-xl font-extrabold">
        {equilibrio ? 'Nem lucro nem prejuízo' : `Lucro de ${reais(m.lucro)}`}
      </p>
      <p>Margem de {porcento(equilibrio ? ZERO : m.margemLucro, 1)} sobre o preço</p>
    </div>
  )
}

function Conta({ formado: p }: { formado: PrecoFormado }) {
  // mostra casas a mais só quando fazem falta, para a divisão feita na
  // calculadora do aluno bater com o preço
  const { custo, casas } = contaDaCalculadora(p.custoTotal, p.markupDivisor)
  const percentuais = UM.minus(p.markupDivisor)
  const divisor = enxuto(p.markupDivisor, casas)
  return (
    <Painel>
      <SubTitulo>A conta</SubTitulo>
      <ol className="mt-3 grid gap-4">
        <Passo numero={1} titulo="Some os percentuais do preço">
          {porcento(percentuais, casas - 2)}
        </Passo>
        <Passo numero={2} titulo="Tire de 1 para achar o markup divisor">
          1 − {enxuto(percentuais, casas)} = {divisor}
        </Passo>
        <Passo numero={3} titulo="Divida o custo pelo divisor" />
      </ol>
      <div className="mt-3 flex flex-col items-center gap-1 text-center sm:flex-row sm:gap-2">
        <Termo nome="Custo">{custo}</Termo>
        <span className="text-2xl font-extrabold text-marca">÷</span>
        <Termo nome="Divisor">{divisor}</Termo>
        <span className="text-2xl font-extrabold text-marca">=</span>
        <Termo nome="Preço" cheio>
          {reais(p.memoria.preco)}
        </Termo>
      </div>
    </Painel>
  )
}

type PropsPasso = { numero: number; titulo: string; children?: ReactNode }

const Passo = ({ numero, titulo, children }: PropsPasso) => (
  <li className="flex gap-3">
    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-marca-clara text-sm font-extrabold text-marca">
      {numero}
    </span>
    <span>
      <span className="block">{titulo}</span>
      {children && <span className="block text-lg font-extrabold">{children}</span>}
    </span>
  </li>
)

type PropsTermo = { nome: string; cheio?: boolean; children: ReactNode }

const Termo = ({ nome, cheio = false, children }: PropsTermo) => (
  <span
    className={`w-full rounded-xl px-2 py-2.5 sm:flex-1 ${cheio ? 'bg-marca text-white' : 'bg-marca-clara'}`}
  >
    <span className="block text-sm">{nome}</span>
    <span className="block text-lg font-extrabold whitespace-nowrap">{children}</span>
  </span>
)

function ErroComum({ entrada, formado: p }: { entrada: EntradaPreco; formado: PrecoFormado }) {
  const percentuais = UM.minus(p.markupDivisor)
  const errado = aplicarAcrescimo(p.custoTotal, percentuais)
  // a conta errada chega ao preço sem o imposto por fora; o motor pede o que o cliente paga
  const porFora = UM.plus(entrada.impostoPorFora ?? 0)
  const real = errado.ok
    ? analisarPreco(
        comCustoFixoEmReais(entrada, p.memoria),
        centavos(errado.valor.preco).times(porFora),
      )
    : errado
  if (!real.ok || percentuais.isZero()) return null
  const { lucro, preco } = real.valor.memoria
  return (
    <Painel>
      <SubTitulo>O erro mais comum</SubTitulo>
      <p className="mt-2">
        Somar {porcento(percentuais)} ao custo daria {reais(preco)}, com{' '}
        <strong>
          {lucro.isNegative() ? `prejuízo de ${reais(lucro.abs())}` : `lucro de ${reais(lucro)}`}
        </strong>
        . Os percentuais são cobrados sobre o preço, não sobre o custo.
      </p>
      <dl className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-marca-clara p-3">
          <dt>Margem, sobre o preço</dt>
          <dd className="text-xl font-extrabold">{porcento(p.memoria.margemLucro)}</dd>
        </div>
        <div className="rounded-xl bg-marca-clara p-3">
          <dt>Markup, sobre o custo</dt>
          <dd className="text-xl font-extrabold">{porcento(p.markupMultiplicador.minus(1))}</dd>
        </div>
      </dl>
    </Painel>
  )
}

type PropsEquilibrio = {
  custos: Decimal | null
  informados: string | null
  falta: string | null
  memoria: Memoria
}

function Equilibrio({ custos, informados, falta, memoria }: PropsEquilibrio) {
  if (falta) {
    return (
      <Painel>
        <SubTitulo>Ponto de equilíbrio</SubTitulo>
        <p className="mt-2">{falta}</p>
      </Painel>
    )
  }
  if (!custos || custos.isZero()) return null
  const pe = pontoDeEquilibrio(custos, memoria)
  return (
    <Painel>
      <SubTitulo>Ponto de equilíbrio</SubTitulo>
      <p className="mt-2">
        Cada venda deixa <strong>{reais(memoria.margemContribuicao)}</strong> para os custos fixos e
        o lucro. Essa é a margem de contribuição.
      </p>
      {pe.ok ? (
        <p className="mt-2">
          Com {reais(custos)} de custos fixos no mês
          {custos.equals(informados ?? 0) ? '' : ', já com os salários'}, o negócio empata com{' '}
          <strong>
            {decimalBR(pe.valor.unidades, 0)} {pe.valor.unidades.equals(1) ? 'venda' : 'vendas'}
          </strong>{' '}
          por mês, cerca de <strong>{reais(pe.valor.faturamento)}</strong> em vendas
          {/* o faturamento do motor não inclui o imposto por fora, que é do governo */}
          {memoria.impostoPorFora.isZero() ? '' : ', sem contar o imposto por fora'}.
        </p>
      ) : (
        <p className="mt-2 font-bold text-erro">{pe.erros[0]?.mensagem}</p>
      )}
    </Painel>
  )
}
