import { describe, expect, it } from 'vitest'

import { enderecos, lerRota } from './rota'

describe('rotas', () => {
  it('cada endereço volta para a sua tela', () => {
    expect(lerRota(enderecos.inicio)).toEqual({ tela: 'inicio' })
    expect(lerRota(enderecos.simulacoes)).toEqual({ tela: 'simulacoes' })
    expect(lerRota(enderecos.casos)).toEqual({ tela: 'casos' })
    expect(lerRota(enderecos.treino('cafe'))).toEqual({ tela: 'treino', id: 'cafe' })
    expect(lerRota(enderecos.area('beleza_estetica'))).toEqual({
      tela: 'area',
      nicho: 'beleza_estetica',
    })
    expect(lerRota(enderecos.aula('gestao_servicos', 3))).toEqual({
      tela: 'aula',
      nicho: 'gestao_servicos',
      slide: 3,
    })
    expect(lerRota(enderecos.nova('comercio_varejo', 'cafe'))).toEqual({
      tela: 'nova',
      nicho: 'comercio_varejo',
      caso: 'cafe',
    })
    expect(lerRota(enderecos.dados('x', 2))).toEqual({ tela: 'dados', id: 'x', etapa: 2 })
    expect(lerRota(enderecos.resultado('x'))).toEqual({ tela: 'resultado', id: 'x' })
    expect(lerRota(enderecos.comparar('a'))).toEqual({ tela: 'comparar', a: 'a' })
    expect(lerRota(enderecos.comparar('a', 'b'))).toEqual({ tela: 'comparar', a: 'a', b: 'b' })
    expect(lerRota('#/abrir/gastronomia_alimentacao/eyJ2Ijox')).toEqual({
      tela: 'abrir',
      nicho: 'gastronomia_alimentacao',
      pacote: 'eyJ2Ijox',
    })
  })

  it('endereço estranho cai no início', () => {
    expect(lerRota('')).toEqual({ tela: 'inicio' })
    expect(lerRota('#/qualquer')).toEqual({ tela: 'inicio' })
    expect(lerRota('#/area/padaria')).toEqual({ tela: 'inicio' })
    expect(lerRota('#/abrir/padaria/eyJ2')).toEqual({ tela: 'inicio' })
    expect(lerRota('#/abrir/comercio_varejo')).toEqual({ tela: 'inicio' })
    expect(lerRota('#/comparar')).toEqual({ tela: 'inicio' })
  })

  it('etapa fora do intervalo volta para a primeira', () => {
    expect(lerRota('#/dados/x/9')).toEqual({ tela: 'dados', id: 'x', etapa: 0 })
    expect(lerRota('#/aula/beleza_estetica/0')).toEqual({
      tela: 'aula',
      nicho: 'beleza_estetica',
      slide: 0,
    })
  })
})
