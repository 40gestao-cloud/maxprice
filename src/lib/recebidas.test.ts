import { describe, expect, it } from 'vitest'

import { camposIniciais } from '../simulacao/campos'
import { desempacotar, empacotar } from './compartilhar'
import { agruparEnvios } from './recebidas'
import type { Simulacao } from './simulacoes'

const s = (id: string, extra: Partial<Simulacao> & { produto?: string }): Simulacao => {
  const { produto = 'Café', ...resto } = extra
  const campos = { ...camposIniciais('comercio_varejo'), produto }
  return {
    id,
    dono: 'visitante',
    nicho: 'comercio_varejo',
    campos,
    criadaEm: 1,
    atualizadaEm: 1,
    ...resto,
  }
}
const ids = (lista: Simulacao[]) =>
  agruparEnvios(lista).map((e) => [e.ultima.id, ...e.anteriores.map((a) => a.id)])

describe('envios da turma', () => {
  it('junta pelo aluno e pelo trabalho, com o mais novo na frente', () => {
    const lista = [
      s('b1', { autor: 'José  da Silva', feitaEm: 10 }),
      s('b3', { autor: 'jose da silva ', feitaEm: 30, produto: 'CAFE' }),
      s('b2', { autor: 'José da Silva', feitaEm: 20 }),
      s('a', { autor: 'Ana', feitaEm: 5 }),
    ]
    expect(ids(lista)).toEqual([['a'], ['b3', 'b2', 'b1']])
  })
  it('não junta trabalho diferente, nem quem não pôs o nome', () => {
    const lista = [
      s('1', { autor: 'Ana', desafio: 'x' }),
      s('2', { autor: 'Ana', desafio: 'y' }),
      s('3', { autor: 'Ana' }),
      s('4', { autor: 'Ana', produto: 'Bolo' }),
      s('5', { autor: 'Ana', nicho: 'gastronomia_alimentacao' }),
      s('6', {}),
      s('7', {}),
    ]
    expect(agruparEnvios(lista)).toHaveLength(7)
  })
  it('no desafio vale o código, mesmo com outro nome de produto', () => {
    const lista = [
      s('1', { autor: 'Ana', desafio: 'x', criadaEm: 1 }),
      s('2', { autor: 'Ana', desafio: 'x', produto: 'Bolo', criadaEm: 2 }),
    ]
    expect(ids(lista)).toEqual([['2', '1']])
  })
  it('data impossível no link é deixada de lado', () => {
    const campos = camposIniciais('comercio_varejo')
    const lida = (t: unknown) =>
      desempacotar(
        'comercio_varejo',
        empacotar('comercio_varejo', campos, 'Ana', undefined, t as number),
      )!.feitaEm
    expect(lida(1_700_000_000_000)).toBe(1_700_000_000_000)
    for (const t of [-5, 'ontem', 1e300, Date.now() + 3 * 86_400_000]) {
      expect(lida(t)).toBeUndefined()
    }
  })
})
