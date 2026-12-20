import { describe, expect, it } from 'vitest'

import { casoPorId } from '../casos/casos'
import { gerarCopia, lerCopia, nomeDoArquivo, TAMANHO_MAXIMO } from './copia'
import { novaSimulacao, type Simulacao } from './simulacoes'

const cafe = casoPorId('cafe')!
const uma = (mudanca: Partial<Simulacao> = {}): Simulacao => ({
  ...novaSimulacao(cafe.nicho, cafe.campos),
  ...mudanca,
})

describe('cópia de segurança', () => {
  it('volta igual: simulações, quem mandou, a original e o placar', () => {
    const s = [uma({ autor: 'Ana' }), uma({ base: 'abc-1' })]
    const lida = lerCopia(gerarCopia(s, { cafe: { acertos: 4, total: 5 } }))
    expect(lida).toEqual({
      simulacoes: s,
      treino: { cafe: { acertos: 4, total: 5 } },
      ignoradas: 0,
    })
  })

  it('nome do arquivo com a data', () => {
    expect(nomeDoArquivo(new Date(2026, 11, 5))).toBe('maxprice-copia-2026-12-05.json')
  })

  it('recusa o que não é cópia do app', () => {
    expect(lerCopia('não é json')).toBeNull()
    expect(lerCopia('[]')).toBeNull()
    expect(lerCopia('{"app":"outro","versao":1,"simulacoes":[]}')).toBeNull()
    expect(lerCopia('{"app":"maxprice","versao":2,"simulacoes":[]}')).toBeNull()
    expect(lerCopia('{"app":"maxprice","versao":1}')).toBeNull()
    expect(lerCopia(' '.repeat(TAMANHO_MAXIMO + 1))).toBeNull()
  })

  it('deixa de fora a simulação com defeito e conta quantas', () => {
    const boa = uma()
    const arquivo = JSON.parse(gerarCopia([boa], {}))
    arquivo.simulacoes.push(
      null,
      { ...arquivo.simulacoes[0], id: '../../apagar' },
      { ...arquivo.simulacoes[0], id: 'x', nicho: 'padaria' },
      { ...arquivo.simulacoes[0], id: '' },
    )
    const lida = lerCopia(JSON.stringify(arquivo))!
    expect(lida.simulacoes.map((s) => s.id)).toEqual([boa.id])
    expect(lida.ignoradas).toBe(4)
  })

  it('limpa campos, datas, autor e placar estranhos', () => {
    const arquivo = {
      app: 'maxprice',
      versao: 1,
      feitaEm: 1,
      simulacoes: [
        {
          id: 'a1',
          nicho: 'comercio_varejo',
          dono: 'outra-pessoa',
          campos: { produto: 'Café', lucro: 15, hack: '1', itens: 'não é lista' },
          criadaEm: 'ontem',
          atualizadaEm: -5,
          autor: 'x'.repeat(61),
          base: 7,
        },
      ],
      treino: {
        cafe: { acertos: 9, total: 5 },
        batata: { acertos: 2, total: 3 },
        inventado: { acertos: 1, total: 1 },
        corte: { acertos: 1.5, total: 3 },
      },
    }
    const lida = lerCopia(JSON.stringify(arquivo))!
    const [s] = lida.simulacoes
    expect(s!.dono).toBe('visitante')
    expect(s!.campos.produto).toBe('Café')
    expect(s!.campos.lucro).toBe('')
    expect(s!.campos).not.toHaveProperty('hack')
    expect(s!.campos.itens).toEqual([])
    expect(s!.criadaEm).toBeGreaterThan(0)
    expect(s!.atualizadaEm).toBe(s!.criadaEm)
    expect(s).not.toHaveProperty('autor')
    expect(s).not.toHaveProperty('base')
    expect(lida.treino).toEqual({ batata: { acertos: 2, total: 3 } })
  })
})

describe('cópia de segurança com desafios', () => {
  it('guarda o gabarito e o enunciado; recusa marca de gabarito em recebida', () => {
    const gabarito = uma({ desafio: 'd1', gabarito: true, enunciado: 'Use 20%.' })
    const recebida = uma({ desafio: 'd1', gabarito: true, autor: 'Bia' })
    const estranha = uma({ desafio: '<x>' as string, gabarito: true })
    const lida = lerCopia(gerarCopia([gabarito, recebida, estranha], {}))
    const [g, r, e] = lida!.simulacoes
    expect(g).toMatchObject({ desafio: 'd1', gabarito: true, enunciado: 'Use 20%.' })
    expect(r?.gabarito).toBeUndefined()
    expect(e?.desafio).toBeUndefined()
    expect(e?.gabarito).toBeUndefined()
  })
})
