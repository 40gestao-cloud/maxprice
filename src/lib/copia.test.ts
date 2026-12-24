import { describe, expect, it } from 'vitest'

import { casoPorId } from '../casos/casos'
import { gerarCopia, lerCopia, nomeDoArquivo, recadoDaCopia, TAMANHO_MAXIMO } from './copia'
import { novaSimulacao, type Simulacao } from './simulacoes'

const cafe = casoPorId('cafe')!
const uma = (mudanca: Partial<Simulacao> = {}): Simulacao => ({
  ...novaSimulacao(cafe.nicho, cafe.campos),
  ...mudanca,
})

describe('cópia de segurança', () => {
  it('volta igual: simulações, a original e o placar', () => {
    const s = [uma(), uma({ base: 'abc-1' })]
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

  it('limpa campos, datas e placar estranhos', () => {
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

describe('cópias grandes ou antigas', () => {
  it('mais de 2.000 simulações voltam todas, sem "defeito" nenhum', () => {
    const lida = lerCopia(
      gerarCopia(
        Array.from({ length: 2500 }, () => uma()),
        {},
      ),
    )!
    expect(lida.simulacoes).toHaveLength(2500)
    expect(lida.ignoradas).toBe(0)
  })

  it('a de antes, com nome de quem mandou e desafio, volta como simulação comum', () => {
    const s = uma()
    const antiga = { ...s, autor: 'Ana', feitaEm: 5, desafio: 'd1', gabarito: true, enunciado: 'x' }
    expect(lerCopia(gerarCopia([antiga], {}))!.simulacoes).toEqual([s])
  })
})

describe('o que dizer depois de abrir a cópia', () => {
  const nada = {
    trazidas: 0,
    jaEstavam: 0,
    ignoradas: 0,
    casos: 0,
    temPlacar: false,
    placarFalhou: false,
  }
  it.each([
    [{ trazidas: 1 }, '1 simulação trazida.'],
    [{ jaEstavam: 1, temPlacar: true }, '0 simulações trazidas, 1 já estava aqui.'],
    [
      { trazidas: 3, jaEstavam: 2, ignoradas: 1 },
      '3 simulações trazidas, 2 já estavam aqui, 1 com defeito ficou de fora.',
    ],
    [
      { trazidas: 1, casos: 2, temPlacar: true },
      '1 simulação trazida. Treinar: 2 casos atualizados.',
    ],
    [{ casos: 1, temPlacar: true }, 'Treinar: 1 caso atualizado.'],
    [{ temPlacar: true }, 'O progresso do Treinar desta cópia já estava aqui.'],
    [
      { trazidas: 1, temPlacar: true, placarFalhou: true },
      '1 simulação trazida. Este navegador não deixou guardar o progresso do Treinar.',
    ],
    [{}, 'Esta cópia está vazia.'],
  ])('%o', (r, texto) => {
    expect(recadoDaCopia({ ...nada, ...r })).toBe(texto)
  })
})
