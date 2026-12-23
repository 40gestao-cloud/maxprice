import { describe, expect, it } from 'vitest'

import { Decimal, formarPreco } from '../core'
import { avisosDosDados } from './avisos'
import { CAMPOS_INICIAIS, type Campos, camposIniciais, ITEM_VAZIO } from './campos'
import {
  custosFixosDoMes,
  entradaDosCampos,
  errosDaEtapa,
  faltaParaOEquilibrio,
  parcialDe,
  precoDosCampos,
  primeiraEtapaComErro,
  simplesDe,
} from './interpretar'

// O G1 do gabarito, digitado na tela
const g1: Campos = {
  ...CAMPOS_INICIAIS,
  quantidade_comprada: '10',
  preco_unitario: '55,00',
  frete_pedido: '50',
  custos_fixos_mes: '6.000',
  faturamento_mes: '30.000,00',
  imposto: '6',
  cartao: '3%',
  lucro: '20',
}
function preco(c: Campos) {
  const e = entradaDosCampos('comercio_varejo', c)
  if (!e.ok) throw new Error(e.erros[0]?.mensagem)
  const r = formarPreco(e.valor)
  if (!r.ok) throw new Error(r.erros[0]?.mensagem)
  return r.valor.memoria.precoAoCliente.toFixed(2)
}

describe('do formulário ao preço', () => {
  it('G1 digitado na tela dá R$ 117,65', () => {
    expect(primeiraEtapaComErro('comercio_varejo', g1)).toBe(-1)
    expect(preco(g1)).toBe('117.65')
  })
  it('MEI não leva imposto no preço, e campo escondido não entra na conta', () => {
    expect(preco({ ...g1, regime: 'mei' })).toBe('105.26') // 60 ÷ 0,57
    expect(preco({ ...g1, marketplace: '16', marketplace_fixa: '6' })).toBe('117.65')
  })
  it('Simples usa a alíquota efetiva', () => {
    const simples = {
      ...g1,
      regime: 'simples',
      rbt12: '500.000',
    }
    expect(preco(simples)).toBe('119.35') // 60 ÷ 0,50272 = 119,3507
  })
})

describe('erros por etapa', () => {
  it('em branco aponta só os obrigatórios', () => {
    expect(Object.keys(errosDaEtapa('comercio_varejo', 0, CAMPOS_INICIAIS))).toEqual([
      'preco_unitario',
    ])
    expect(Object.keys(errosDaEtapa('comercio_varejo', 1, CAMPOS_INICIAIS))).toEqual([
      'custos_fixos_mes',
      'faturamento_mes',
    ])
    expect(Object.keys(errosDaEtapa('comercio_varejo', 2, CAMPOS_INICIAIS))).toEqual(['imposto'])
    expect(Object.keys(errosDaEtapa('comercio_varejo', 3, CAMPOS_INICIAIS))).toEqual(['lucro'])
    expect(primeiraEtapaComErro('comercio_varejo', CAMPOS_INICIAIS)).toBe(0)
  })
  it('opcional errado também é apontado', () => {
    expect(errosDaEtapa('comercio_varejo', 0, { ...g1, frete_pedido: 'abc' }).frete_pedido).toMatch(
      /número/,
    )
    expect(errosDaEtapa('comercio_varejo', 0, { ...g1, perda: '100' }).perda).toMatch(/100%/)
    expect(errosDaEtapa('comercio_varejo', 2, { ...g1, cartao: '130' }).cartao).toMatch(
      /entre 0% e 100%/,
    )
  })
  it('custo fixo maior que o faturamento, receita acima do Simples e jornada impossível', () => {
    expect(
      errosDaEtapa('comercio_varejo', 1, { ...g1, faturamento_mes: '5000' }).faturamento_mes,
    ).toBeTruthy()
    expect(
      errosDaEtapa('comercio_varejo', 2, { ...g1, regime: 'simples', rbt12: '9.000.000' }).rbt12,
    ).toMatch(/4\.800\.000/)
    const servico = { ...camposIniciais('gestao_servicos'), horas_dia: '30', dias_mes: '40' }
    const erros = errosDaEtapa('gestao_servicos', 1, servico)
    expect(erros.horas_dia).toMatch(/máximo é 24/)
    expect(erros.dias_mes).toMatch(/máximo é 31/)
  })
})

describe('parcial', () => {
  it('soma o que já existe e ignora o que falta', () => {
    const vazio = parcialDe('comercio_varejo', CAMPOS_INICIAIS)
    expect(vazio.custo).toBeNull()
    expect(vazio.percentuais.toString()).toBe('0')
    const cheio = parcialDe('comercio_varejo', g1)
    expect(cheio.custo?.toString()).toBe('60')
    expect(cheio.percentuais.toString()).toBe('0.49')
  })
})

// Valores calculados fora do motor.
describe('mão de obra pelo salário do mês', () => {
  const corte: Campos = {
    ...camposIniciais('beleza_estetica'),
    minutos: '60',
    salario_mes: '3.520',
    horas_vendidas: '132',
    custos_fixos_mes: '2.640',
    aproveitamento: '75',
    imposto: '6',
    cartao: '4',
    lucro: '20',
  }
  it('divide pelas horas vendidas, não pelas pagas', () => {
    expect(primeiraEtapaComErro('beleza_estetica', corte)).toBe(-1)
    const r = precoDosCampos('beleza_estetica', corte)
    // 3.520 ÷ 132 = 26,67 · 2.640 ÷ 132 = 20,00 · 46,6667 ÷ 0,70
    expect(r.ok && r.valor.memoria.precoAoCliente.toFixed(2)).toBe('66.67')
    expect(parcialDe('beleza_estetica', corte).custo!.toFixed(2)).toBe('46.67')
    expect(avisosDosDados('beleza_estetica', corte, 2026)).toEqual([])
  })
  it('a folha de todos entra no ponto de equilíbrio', () => {
    expect(custosFixosDoMes('beleza_estetica', corte)!.toString()).toBe('6160')
    const dois = { ...corte, pessoas: '2' }
    expect(custosFixosDoMes('beleza_estetica', dois)!.toString()).toBe('9680')
    const cozinha = { ...corte, metodo_fixo: 'mes', faturamento_mes: '30.000' }
    expect(custosFixosDoMes('gastronomia_alimentacao', cozinha)!.toString()).toBe('6160')
    expect(faltaParaOEquilibrio('gastronomia_alimentacao', cozinha)).toBeNull()
    const pelaHora = { ...cozinha, mao_metodo: 'hora', valor_hora: '20' }
    expect(faltaParaOEquilibrio('gastronomia_alimentacao', pelaHora)).toMatch(/salário/)
    expect(faltaParaOEquilibrio('beleza_estetica', { ...corte, metodo_fixo: 'hora' })).toMatch(
      /gastos do mês/,
    )
  })
  it('avisa quando as horas vendidas não combinam', () => {
    const avisos = avisosDosDados('beleza_estetica', { ...corte, horas_vendidas: '176' }, 2026)
    expect(avisos.map((a) => a.codigo)).toEqual(['horas_diferentes'])
  })
  it('tempo de preparo sem salário pede o salário', () => {
    const c = { ...camposIniciais('gastronomia_alimentacao'), minutos: '30' }
    expect(errosDaEtapa('gastronomia_alimentacao', 0, c).salario_mes).toBeTruthy()
  })
})

describe('impostos conforme a área', () => {
  const simples = (extra: Partial<Campos>): Campos => ({
    ...CAMPOS_INICIAIS,
    regime: 'simples',
    rbt12: '300.000',
    ...extra,
  })
  it('acha o anexo e a faixa', () => {
    const efetiva = (n: Parameters<typeof simplesDe>[0], c: Campos) => {
      const r = simplesDe(n, c)
      return r.ok && `${r.valor.anexo} ${r.valor.efetiva.times(100).toFixed(2)}`
    }
    expect(efetiva('comercio_varejo', simples({}))).toBe('I 5.32')
    expect(efetiva('gastronomia_alimentacao', simples({}))).toBe('I 5.32')
    expect(efetiva('beleza_estetica', simples({}))).toBe('III 8.08')
    expect(efetiva('gestao_servicos', simples({ anexo: 'IV' }))).toBe('IV 6.30')
    const fator = (folha12: string) =>
      efetiva('gestao_servicos', simples({ anexo: 'fator_r', folha12 }))
    expect(fator('84.000')).toBe('III 8.08')
    expect(fator('83.999')).toBe('V 16.50')
    expect(fator('')).toBe(false)
  })
  it('parceiro: o salão paga imposto só sobre a sua parte', () => {
    const c: Campos = {
      ...camposIniciais('beleza_estetica'),
      itens: [{ ...ITEM_VAZIO, nome: 'Tinta', preco: '30', embalagem: '1', usada: '1' }],
      minutos: '60',
      metodo_fixo: 'hora',
      hora_estrutura: '20',
      imposto: '6',
      comissao: '40',
      lucro: '20',
    }
    const preco = (x: Campos) => {
      const r = precoDosCampos('beleza_estetica', x)
      return r.ok && r.valor.memoria.precoAoCliente.toFixed(2)
    }
    expect(preco(c)).toBe('147.06') // 50 ÷ 0,34
    const parceiro = { ...c, comissao_tipo: 'parceiro' }
    expect(preco(parceiro)).toBe('137.36') // 50 ÷ 0,364
    expect(parcialDe('beleza_estetica', parceiro).percentuais.toString()).toBe('0.636')
  })
  it('imposto por fora: o G12 digitado na tela', () => {
    const c = { ...g1, imposto: '0', imposto_por_fora: '10' }
    expect(preco(c)).toBe('116.40')
    expect(parcialDe('comercio_varejo', c).percentuais.toString()).toBe('0.433')
  })
})

describe('avisos dos dados', () => {
  const codigos = (c: Campos, ano = 2026) =>
    avisosDosDados('comercio_varejo', c, ano).map((a) => a.codigo)
  it('teto do MEI muda com o ano', () => {
    const mei = { ...g1, regime: 'mei', faturamento_mes: '8.000' }
    expect(codigos(mei, 2026)).toEqual(['teto_do_mei']) // 96 mil por ano
    expect(codigos(mei, 2027)).toEqual([])
    // o teto de 2027 depende do orçamento: o aviso diz para confirmar
    const acima = { ...mei, faturamento_mes: '10.000' }
    const mensagem = (ano: number) =>
      avisosDosDados('comercio_varejo', acima, ano)[0]!.mensagem.replace(/\s/g, ' ')
    expect(mensagem(2026)).not.toMatch(/confirme no Portal/)
    expect(mensagem(2027)).toMatch(/R\$ 110\.000,00.*confirme no Portal do Empreendedor/)
    expect(codigos(g1)).toEqual([])
  })
  it('teto e empregados do MEI também nos serviços pela jornada', () => {
    const salao: Campos = {
      ...camposIniciais('beleza_estetica'),
      minutos: '60',
      custos_fixos_mes: '2.640',
      aproveitamento: '75',
      regime: 'mei',
      lucro: '20',
    }
    const doSalao = (c: Campos, ano: number) =>
      avisosDosDados('beleza_estetica', c, ano, new Decimal('66.67')).map((a) => a.codigo)
    // 8 h × 22 dias × 75% = 132 atendimentos de 1 h × 66,67 × 12 = 105.605,28 por ano
    expect(doSalao(salao, 2026)).toEqual(['teto_do_mei'])
    expect(doSalao(salao, 2027)).toEqual([])
    const [aviso] = avisosDosDados('beleza_estetica', salao, 2026, new Decimal('66.67'))
    expect(aviso!.mensagem).toMatch(/132 atendimentos por mês/)
    expect(aviso!.mensagem).toMatch(/6\.750,00 por mês de atividade/)
    // sem o preço não dá para estimar o faturamento
    expect(avisosDosDados('beleza_estetica', salao, 2026)).toEqual([])
    // o dono mais um empregado em 2026, mais dois a partir de 2027
    const tres = { ...salao, pessoas: '3', aproveitamento: '10' }
    expect(doSalao(tres, 2026)).toEqual(['empregados_do_mei'])
    expect(doSalao(tres, 2027)).toEqual([])
    expect(doSalao({ ...tres, pessoas: '4' }, 2027)).toEqual(['empregados_do_mei'])
    expect(doSalao({ ...tres, regime: 'simples', rbt12: '100.000' }, 2026)).toEqual([])
  })
  it('na pausa o profissional atende outra pessoa: cabem mais atendimentos no mês', () => {
    const salao: Campos = {
      ...camposIniciais('beleza_estetica'),
      minutos: '60',
      custos_fixos_mes: '2.640',
      aproveitamento: '75',
      regime: 'mei',
      lucro: '20',
    }
    const aviso = (c: Campos) =>
      avisosDosDados('beleza_estetica', c, 2026, new Decimal('50')).map((a) => a.mensagem)
    // sem pausa: 132 atendimentos × 50 × 12 = 79.200, abaixo do teto
    expect(aviso(salao)).toEqual([])
    // 20 min de pausa: 40 min do profissional, 198 atendimentos, 118.800 por ano
    const [comPausa] = aviso({ ...salao, minutos_pausa: '20' })
    expect(comPausa).toMatch(/198 atendimentos por mês/)
    // pausa que não cabe no atendimento: o motor já recusa; aqui segue o tempo inteiro
    expect(aviso({ ...salao, minutos_pausa: '90' })).toEqual([])
  })
  it('sublimite, Anexo IV e taxa do cartão junto com a do canal', () => {
    expect(codigos({ ...g1, regime: 'simples', rbt12: '4.000.000' })).toEqual(['sublimite'])
    const limpeza = { ...CAMPOS_INICIAIS, regime: 'simples', rbt12: '100.000', anexo: 'IV' }
    expect(avisosDosDados('gestao_servicos', limpeza, 2026).map((a) => a.codigo)).toEqual([
      'inss_fora',
    ])
    expect(codigos({ ...g1, canal: 'marketplace' })).toEqual(['cartao_e_canal'])
  })
})

describe('entrega paga por quem vende', () => {
  it('entra em reais no comércio e some onde não existe', () => {
    expect(preco({ ...g1, frete_venda: '10' })).toBe('137.25') // 70 ÷ 0,51
    expect(parcialDe('comercio_varejo', { ...g1, frete_venda: '10' }).custo!.toString()).toBe('70')
  })
})
