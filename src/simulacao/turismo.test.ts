// A área Turismo e Eventos, do que se digita na tela ao resultado.
import { describe, expect, it } from 'vitest'

import { Decimal } from '../core'
import { limparCampos } from '../lib/limpar'
import { avisosDosDados } from './avisos'
import { type Campos, camposDaEtapa, camposIniciais } from './campos'
import {
  custosFixosDoMes,
  errosDaEtapa,
  faltaParaOEquilibrio,
  lotacaoDe,
  parcialDe,
  precoDosCampos,
  primeiraEtapaComErro,
  simplesDe,
} from './interpretar'

const N = 'turismo_eventos'
const diaria: Campos = {
  ...camposIniciais(N),
  por_hospede: '15,00',
  do_quarto: '30',
  custos_fixos_mes: '9.600,00',
  quartos: '8',
  ocupacao: '50%',
  imposto: '6',
  cartao: '4',
  lucro: '20',
}
const vaga: Campos = {
  ...camposIniciais(N),
  reserva: 'vaga',
  participantes: '15',
  transporte: '360',
  equipe: '240',
  por_pessoa: '15',
  custos_fixos_mes: '2.400',
  saidas_mes: '8',
  imposto: '6',
  cartao: '4',
  lucro: '15',
}
const formar = (c: Campos) => {
  const r = precoDosCampos(N, c)
  if (!r.ok) throw new Error(r.erros[0]?.mensagem)
  return r.valor.memoria
}
const preco = (c: Campos) => formar(c).precoAoCliente.toFixed(2)

describe('da tela ao preço', () => {
  it('diária e vaga, pelos gastos do mês', () => {
    expect(primeiraEtapaComErro(N, diaria)).toBe(-1)
    expect(primeiraEtapaComErro(N, vaga)).toBe(-1)
    expect(preco(diaria)).toBe('200.00')
    expect(preco(vaga)).toBe('100.00')
  })
  it('com o valor pronto e sem custo fixo', () => {
    expect(preco({ ...diaria, metodo_fixo: 'valor', fixo_por_venda: '80' })).toBe('200.00')
    expect(preco({ ...vaga, metodo_fixo: 'nenhum' })).toBe('73.33') // 55 ÷ 0,75
  })
  it('o que foi digitado no outro tipo não entra na conta', () => {
    expect(preco({ ...diaria, transporte: '999', participantes: '3' })).toBe('200.00')
    expect(preco({ ...vaga, por_hospede: '999', ocupacao: '1' })).toBe('100.00')
  })
  it('o quadro "Até aqui" mostra o mesmo custo, com o custo fixo', () => {
    expect(parcialDe(N, diaria).custo!.toString()).toBe('140')
    expect(parcialDe(N, vaga).custo!.toString()).toBe('75')
    expect(parcialDe(N, camposIniciais(N)).custo).toBeNull()
    // área sem entrega: um valor de fora não entra escondido
    expect(parcialDe(N, { ...diaria, frete_venda: '10' }).custo!.toString()).toBe('140')
  })
  it('no Simples, Anexo III', () => {
    const r = simplesDe(N, { ...diaria, regime: 'simples', rbt12: '300.000' })
    expect(r.ok && r.valor.anexo).toBe('III')
  })
})

describe('erros', () => {
  it('em branco, só o obrigatório do tipo escolhido', () => {
    const c = camposIniciais(N)
    expect(Object.keys(errosDaEtapa(N, 0, c))).toEqual(['por_hospede'])
    expect(Object.keys(errosDaEtapa(N, 1, c))).toEqual(['custos_fixos_mes', 'quartos', 'ocupacao'])
    const v = { ...c, reserva: 'vaga' }
    expect(Object.keys(errosDaEtapa(N, 0, v))).toEqual(['participantes', 'por_pessoa'])
    // participantes é da etapa 1: na 2, a pessoa não teria onde corrigir
    expect(Object.keys(errosDaEtapa(N, 1, v))).toEqual(['custos_fixos_mes', 'saidas_mes'])
  })
  it('passeio sem gasto nenhum pede um gasto; só o do grupo já serve', () => {
    const sem = { ...vaga, transporte: '', equipe: '', por_pessoa: '' }
    expect(errosDaEtapa(N, 0, sem).por_pessoa).toMatch(/pelo menos um gasto/)
    expect(errosDaEtapa(N, 0, { ...sem, espaco: '500' })).toEqual({})
  })
  it('meia pessoa, meio quarto, mês de 40 dias e ocupação impossível', () => {
    expect(errosDaEtapa(N, 0, { ...vaga, participantes: '12,5' }).participantes).toMatch(/inteiro/)
    const erros = errosDaEtapa(N, 1, {
      ...diaria,
      quartos: '2,5',
      dias_abertos: '40',
      ocupacao: '120',
    })
    expect(erros.quartos).toMatch(/inteiro/)
    expect(erros.dias_abertos).toMatch(/máximo é 31/)
    expect(erros.ocupacao).toMatch(/entre 0% e 100%/)
    expect(errosDaEtapa(N, 1, { ...diaria, ocupacao: '0' }).ocupacao).toMatch(/maior que zero/)
    // um evento a cada dois meses
    expect(errosDaEtapa(N, 1, { ...vaga, saidas_mes: '0,5' })).toEqual({})
  })
  it('a entrega do comércio não aparece aqui', () => {
    expect(camposDaEtapa(N, 2, diaria).map((d) => d.id)).not.toContain('frete_venda')
  })
})

describe('quanto precisa encher', () => {
  it('diária: 80 de 240, com 120 esperadas', () => {
    const l = lotacaoDe(N, diaria, formar(diaria))!
    expect([l.contas, l.esperado, l.capacidade, l.empata].map(String)).toEqual([
      '9600',
      '120',
      '240',
      '80',
    ])
  })
  it('vaga: 12 de 15, com o custo fixo informado de qualquer jeito', () => {
    for (const c of [vaga, { ...vaga, metodo_fixo: 'valor', fixo_por_venda: '20' }]) {
      const l = lotacaoDe(N, c, formar(c))!
      expect([l.contas, l.esperado, l.capacidade, l.empata].map(String)).toEqual([
        '900',
        '15',
        'null',
        '12',
      ])
    }
    const sem = { ...vaga, metodo_fixo: 'nenhum' }
    expect(lotacaoDe(N, sem, formar(sem))!.contas.toString()).toBe('600')
  })
  it('sem dado, ou em outra área, não inventa', () => {
    const pronto = { ...diaria, metodo_fixo: 'valor', fixo_por_venda: '80' }
    expect(lotacaoDe(N, pronto, formar(pronto))).toBeNull()
    expect(faltaParaOEquilibrio(N, pronto)).toMatch(/gastos do mês/)
    expect(faltaParaOEquilibrio(N, { ...vaga, metodo_fixo: 'valor' })).toBeNull()
    expect(lotacaoDe('comercio_varejo', diaria, formar(diaria))).toBeNull()
    expect(lotacaoDe(N, { ...vaga, participantes: '' }, formar(vaga))).toBeNull()
    expect(
      lotacaoDe(N, { ...vaga, metodo_fixo: 'valor', fixo_por_venda: 'x' }, formar(vaga)),
    ).toBeNull()
  })
  it('para comparar cenários, as contas do mês inteiro', () => {
    expect(custosFixosDoMes(N, diaria)!.toString()).toBe('9600')
    // 2.400 + 8 saídas × 600
    expect(custosFixosDoMes(N, vaga)!.toString()).toBe('7200')
    expect(custosFixosDoMes(N, { ...vaga, saidas_mes: '' })).toBeNull()
  })
})

describe('avisos', () => {
  const avisos = (c: Campos) => avisosDosDados(N, c, 2026, new Decimal(preco(c)))
  it('casa cheia o mês todo', () => {
    expect(avisos(diaria)).toEqual([])
    expect(avisos({ ...diaria, ocupacao: '94' })).toEqual([])
    expect(avisos({ ...diaria, ocupacao: '100' }).map((a) => a.codigo)).toEqual(['casa_cheia'])
  })
  it('teto do MEI pelas diárias e pelas vagas', () => {
    // 140 ÷ 0,76 = 184,21 × 120 × 12 = 265.262,40
    const [a] = avisos({ ...diaria, regime: 'mei' })
    expect(a!.codigo).toBe('teto_do_mei')
    expect(a!.mensagem).toMatch(/120 diárias por mês a R\$\s184,21: R\$\s265\.262,40 por ano/)
    const [b] = avisos({ ...vaga, regime: 'mei' })
    expect(b!.mensagem).toMatch(/120 vagas por mês/)
    expect(avisos({ ...vaga, regime: 'mei', saidas_mes: '1' })).toEqual([])
    // falta dado: não dá para estimar o ano
    const semDado = (c: Partial<Campos>) =>
      avisosDosDados(N, { ...diaria, regime: 'mei', ...c }, 2026, new Decimal(200))
    expect(semDado({ quartos: '' })).toEqual([])
    expect(semDado({ reserva: 'vaga' })).toEqual([])
  })
})

it('cópia de segurança de fora: escolha inventada volta ao inicial', () => {
  const c = limparCampos(N, { ...vaga, reserva: 'castelo', metodo_fixo: 'hora' }, [])
  expect(c.reserva).toBe('diaria')
  expect(c.metodo_fixo).toBe('capacidade')
  expect(limparCampos(N, vaga, []).participantes).toBe('15')
})
