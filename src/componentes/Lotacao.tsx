// Turismo e eventos: quanto precisa encher para as contas ficarem pagas.
import type { ReactNode } from 'react'

import type { Decimal, Memoria } from '../core'
import { enxuto, porcento, reais } from '../lib/numeros'
import type { Lotacao as TLotacao } from '../simulacao/interpretar'
import { Painel, SubTitulo } from './base'

const NOMES = {
  diaria: { um: 'diária', muitos: 'diárias', onde: 'no mês' },
  vaga: { um: 'vaga', muitos: 'vagas', onde: 'na saída' },
}

const contar = (v: Decimal, tipo: TLotacao['tipo']) =>
  `${enxuto(v, 1)} ${v.equals(1) ? NOMES[tipo].um : NOMES[tipo].muitos}`

export function Lotacao({ lotacao: l, memoria }: { lotacao: TLotacao; memoria: Memoria }) {
  const nome = NOMES[l.tipo]
  const quantas = (v: Decimal) => contar(v, l.tipo)
  if (!l.empata) {
    return (
      <Painel>
        <SubTitulo>Quanto precisa encher</SubTitulo>
        <p className="mt-2 font-bold text-erro">
          Cada {nome.um} não deixa nada para pagar as contas. Encher mais não resolve: é preciso
          mudar o preço ou o custo.
        </p>
      </Painel>
    )
  }
  const resultado = (v: Decimal) => memoria.margemContribuicao.times(v).minus(l.contas)
  // a menos: metade do esperado, para baixo, porque não se vende meia vaga
  const metade = l.esperado.dividedBy(2).floor()
  const linhas = [
    { nome: 'Como você espera', v: l.esperado },
    ...(l.empata.lessThan(l.esperado) ? [{ nome: 'O mínimo', v: l.empata }] : []),
    ...(metade.greaterThan(0) && !metade.equals(l.empata) && !metade.equals(l.esperado)
      ? [{ nome: 'Só a metade', v: metade }]
      : []),
  ].sort((a, b) => b.v.comparedTo(a.v))
  return (
    <Painel>
      <SubTitulo>Quanto precisa encher</SubTitulo>
      <p className="mt-2">
        Cada {nome.um} deixa <strong>{reais(memoria.margemContribuicao)}</strong> para pagar{' '}
        {l.tipo === 'diaria' ? 'os custos fixos do mês' : 'o grupo e o custo fixo da saída'}, que
        somam <span className="whitespace-nowrap">{reais(l.contas)}</span>. Essa é a margem de
        contribuição.
      </p>
      <Regua lotacao={l} empata={l.empata} />
      <p className="mt-3 text-lg font-extrabold">
        Com {quantas(l.empata)} {nome.onde}
        {l.capacidade && `, ou ${porcento(l.empata.dividedBy(l.capacidade), 1)} de ocupação`}, você
        empata.
      </p>
      <table className="mt-3 w-full border-collapse">
        <caption className="sr-only">
          Resultado {nome.onde} conforme a procura, com o mesmo preço
        </caption>
        <thead className="sr-only">
          <tr>
            <th scope="col">Procura</th>
            <th scope="col">Quantidade</th>
            <th scope="col">Resultado</th>
          </tr>
        </thead>
        <tbody>
          {linhas.map(({ nome: rotulo, v }) => {
            const r = resultado(v)
            // até um centavo por venda é só arredondamento da margem
            const empatou = r.abs().lessThanOrEqualTo(v.times('0.01'))
            return (
              <tr key={rotulo} className="border-t border-linha align-baseline">
                <th scope="row" className="py-2.5 pr-2 text-left font-bold">
                  {rotulo}
                  <span className="block text-sm font-medium text-secundario">{quantas(v)}</span>
                </th>
                <td
                  className={`py-2.5 text-right font-extrabold ${r.isNegative() && !empatou ? 'text-erro' : ''}`}
                >
                  {empatou ? (
                    'Empata'
                  ) : (
                    <>
                      {r.isNegative() ? 'Prejuízo' : 'Lucro'} de{' '}
                      <span className="whitespace-nowrap">{reais(r.abs())}</span>
                    </>
                  )}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </Painel>
  )
}

/** Uma régua que enche: até o mínimo são as contas; dali ao esperado, o lucro. */
function Regua({ lotacao: l, empata }: { lotacao: TLotacao; empata: Decimal }) {
  const cheia = l.capacidade ?? (empata.greaterThan(l.esperado) ? empata : l.esperado)
  const parte = (v: Decimal) => Math.min(100, v.dividedBy(cheia).times(100).toNumber())
  const minimo = parte(empata)
  const esperado = parte(l.esperado)
  return (
    <div aria-hidden className="mt-4">
      <div className="relative h-9 overflow-hidden rounded-xl bg-linha">
        <span
          className="absolute inset-y-0 left-0 bg-lucro"
          style={{ width: `${Math.max(esperado, minimo)}%` }}
        />
        <span className="absolute inset-y-0 left-0 bg-custo" style={{ width: `${minimo}%` }} />
        {/* as divisões dos lugares */}
        <span className="absolute inset-0 bg-[repeating-linear-gradient(90deg,transparent_0_calc(5%-2px),#fff_calc(5%-2px)_5%)] opacity-70" />
      </div>
      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm font-bold">
        <Marca cor="bg-custo">Paga as contas</Marca>
        {esperado > minimo && <Marca cor="bg-lucro">Lucro</Marca>}
        {l.capacidade?.greaterThan(l.esperado) && (
          <Marca cor="bg-linha">Vazio, {contar(l.capacidade.minus(l.esperado), l.tipo)}</Marca>
        )}
      </ul>
    </div>
  )
}

const Marca = ({ cor, children }: { cor: string; children: ReactNode }) => (
  <li className="flex items-center gap-1.5">
    <span className={`size-3.5 rounded ${cor}`} />
    {children}
  </li>
)
