import { describe, expect, it } from 'vitest'

import {
  custosFixosDoMes,
  parcialDe,
  precoDosCampos,
  primeiraEtapaComErro,
} from '../simulacao/interpretar'
import { IDS_NICHOS } from '../simulacao/nichos'
import { CASOS, casoPorId, casosDoNicho } from './casos'
import { avaliar, type IdPasso, passosDoCaso } from './diagnostico'

// Calculados FORA do motor, com frações exatas: [custo, percentuais, preço].
const GABARITO: Record<string, [string, string, string]> = {
  cafe: ['14.00', '48', '26.92'],
  vestido: ['81.13', '58', '193.15'],
  fone: ['75.00', '48', '144.23'],
  batata: ['4.28', '45', '7.77'],
  bolo: ['3.24', '47', '6.12'],
  executivo: ['12.46', '56', '28.32'],
  corte: ['23.00', '30', '32.86'],
  coloracao: ['112.35', '38', '181.21'],
  manicure: ['23.20', '20', '29.00'],
  pedicure: ['30.90', '34', '46.82'],
  sobrancelha: ['26.10', '32', '38.38'],
  maquiagem: ['84.50', '35', '130.00'],
  penteado: ['78.00', '38', '125.81'],
  // 2 + 1,50 + 45 + 40: a estrutura custa 3.520 ÷ 110 h = 32 por hora
  massagem: ['88.50', '29', '124.65'],
  depilacao: ['49.50', '37', '78.57'],
  podologia: ['64.70', '35', '99.54'],
  computador: ['115.00', '29', '161.97'],
  consultoria: ['1010.00', '35', '1553.85'],
  treinamento: ['660.00', '40', '1100.00'],
  suporte: ['810.00', '30', '1157.14'],
  riscos: ['495.00', '34', '750.00'],
  marca: ['1160.00', '38', '1870.97'],
  pintura: ['507.00', '23', '658.44'],
  cuidador: ['236.00', '21', '298.73'],
  barra: ['18.50', '23', '24.03'],
  eletrica: ['333.00', '32', '489.71'],
  // 36 + 24 + 100 · 45 + 15 + 27 + 15 · 15 + 20 + 35 + 5 + 3
  pousada: ['160.00', '32', '235.29'],
  barco: ['102.00', '36', '159.38'],
  junina: ['78.00', '32', '114.71'],
}
const caso = (id: string) => casoPorId(id)!
const passo = (id: string, p: IdPasso) =>
  passosDoCaso(caso(id).nicho, caso(id).campos).find((x) => x.id === p)!
const codigo = (id: string, p: IdPasso, resposta: string) => {
  const a = avaliar(passo(id, p), resposta)
  return a.certo ? 'certo' : a.codigo
}

describe('casos prontos', () => {
  it('pelo menos três por nicho, sem id repetido', () => {
    for (const n of IDS_NICHOS) expect(casosDoNicho(n).length).toBeGreaterThanOrEqual(3)
    expect(new Set(CASOS.map((c) => c.id)).size).toBe(CASOS.length)
  })
  it.each(CASOS)('$id bate com o gabarito', ({ id, nicho, campos }) => {
    expect(primeiraEtapaComErro(nicho, campos)).toBe(-1)
    const passos = passosDoCaso(nicho, campos)
    const [custo, percentuais, preco] = GABARITO[id]!
    expect(passos[0]!.certo.toFixed(2)).toBe(custo)
    expect(passos[1]!.certo.toString()).toBe(percentuais)
    expect(passos[3]!.certo.toFixed(2)).toBe(preco)
    const r = precoDosCampos(nicho, campos)
    expect(r.ok && r.valor.avisos).toEqual([])
    // o quadro "Até aqui" mostra o mesmo custo do resultado
    const parcial = parcialDe(nicho, campos)
    expect(parcial.custo!.toFixed(2)).toBe(custo)
    expect(parcial.percentuais.times(100).toString()).toBe(percentuais)
  })
})

describe('os quatro erros do plano', () => {
  it('percentual sobre o custo: 115 × 1,29', () =>
    expect(codigo('computador', 'preco', '148,35')).toBe('percentual_sobre_o_custo'))
  it('estrutura esquecida: 15 + 60', () =>
    expect(codigo('computador', 'custo', '75')).toBe('estrutura_esquecida'))
  it('margem confundida com markup: 20% de 115', () => {
    expect(codigo('computador', 'lucro', '23')).toBe('margem_como_markup')
    expect(codigo('computador', 'preco', '138')).toBe('margem_como_markup')
  })
  it('perda somada em vez do fator de correção', () => {
    // batata: 6 × 1,2 = 7,20 → (7,20 + 0,80 + 0,40 + 6,00) ÷ 4 + 0,60
    expect(codigo('batata', 'custo', '4,20')).toBe('perda_somada')
    // vestido: 75 × 1,04 + 3
    expect(codigo('vestido', 'custo', '81,00')).toBe('perda_somada')
  })
})

describe('outros enganos', () => {
  it.each([
    ['cafe', 'custo', '92', 'frete_inteiro'],
    ['cafe', 'custo', '12', 'frete_esquecido'],
    ['fone', 'custo', '69', 'taxa_fixa_esquecida'],
    ['batata', 'custo', '15,30', 'rendimento_esquecido'],
    // 36 + 2 + 1,35 + 33 + 25: a estrutura dividida pelas 352 horas da jornada cheia
    ['coloracao', 'custo', '97,35', 'aproveitamento_esquecido'],
    // mão de obra de 2 h em vez de 1 h 30
    ['coloracao', 'custo', '123,35', 'pausa_esquecida'],
    // 60 + 18.000 ÷ 300, a casa cheia
    ['pousada', 'custo', '120', 'ocupacao_esquecida'],
    ['pousada', 'custo', '142', 'hospedes_esquecidos'],
    ['pousada', 'custo', '136', 'limpeza_esquecida'],
    ['pousada', 'custo', '60', 'custo_fixo_esquecido'],
    // 900 + 300 + 27 + 15
    ['barco', 'custo', '1242', 'grupo_inteiro'],
    ['barco', 'custo', '42', 'grupo_esquecido'],
    // 87 + 2.400 ÷ 8 e 87 + 2.400 ÷ 20
    ['barco', 'custo', '387', 'fixo_da_saida_inteira'],
    ['barco', 'custo', '207', 'saidas_esquecidas'],
    ['barco', 'custo', '75', 'por_pessoa_esquecido'],
    ['junina', 'custo', '75', 'taxa_fixa_esquecida'],
    ['cafe', 'percentuais', '33', 'lucro_esquecido'],
    ['cafe', 'percentuais', '23', 'custo_fixo_esquecido'],
    ['cafe', 'divisor', '0,48', 'percentual_no_lugar_do_divisor'],
    ['cafe', 'divisor', '52', 'divisor_em_percentual'],
    ['cafe', 'lucro', '12,92', 'despesas_esquecidas'],
  ] as const)('%s, %s: %s → %s', (id, p, resposta, esperado) =>
    expect(codigo(id, p, resposta)).toBe(esperado),
  )
  it('diz se é mais ou menos quando não conhece o engano', () => {
    expect(avaliar(passo('cafe', 'preco'), '5')).toMatchObject({
      mensagem: 'Ainda não. O valor certo é maior.',
    })
    expect(avaliar(passo('cafe', 'preco'), '500')).toMatchObject({
      mensagem: 'Ainda não. O valor certo é menor.',
    })
    expect(avaliar(passo('cafe', 'preco'), 'abc')).toMatchObject({ certo: false, codigo: null })
  })
})

describe('dois enganos com o mesmo número', () => {
  it('mostra os dois, sem afirmar o que pode não ser', () => {
    // 2 × 20 + 20 + 100 = 160: sem a limpeza ou com um hóspede só, 140
    const campos = { ...caso('pousada').campos, por_hospede: '20,00', do_quarto: '20,00' }
    const r = avaliar(passosDoCaso('turismo_eventos', campos)[0]!, '140')
    expect(r).toMatchObject({ certo: false, codigo: 'hospedes_esquecidos' })
    expect(r).toHaveProperty(
      'mensagem',
      'Dois enganos dão esse número. Veja qual foi o seu: Você contou um hóspede só. Multiplique o gasto pelo número de hóspedes no quarto. Ou: Faltou a limpeza e a lavanderia.',
    )
  })
})

describe('em todos os casos', () => {
  // nestes, dois enganos já davam o mesmo número, e o app mostra os dois
  const COM_DOIS = ['batata', 'bolo', 'suporte', 'junina']
  it.each(CASOS.filter((c) => !COM_DOIS.includes(c.id)))(
    '$id: cada engano dá um número só dele',
    ({ nicho, campos }) => {
      for (const p of passosDoCaso(nicho, campos)) {
        for (const e of p.erros) {
          const a = avaliar(p, e.valor.toFixed(4).replace('.', ','))
          expect(a, `${p.id}: ${e.codigo}`).toHaveProperty('mensagem', e.mensagem)
        }
      }
    },
  )
  it.each(CASOS)('$id: aceita o certo e nunca um engano conhecido', ({ nicho, campos }) => {
    for (const p of passosDoCaso(nicho, campos)) {
      expect(avaliar(p, p.certo.toString().replace('.', ','))).toEqual({ certo: true })
      // engano que dá o mesmo valor da resposta certa não pode estar no caso
      const aceitos = p.erros.filter((e) => avaliar(p, e.valor.toFixed(4).replace('.', ',')).certo)
      expect(aceitos.map((e) => `${p.id}: ${e.codigo}`)).toEqual([])
    }
  })
  it.each(CASOS)('$id: arredondar o custo no caminho ainda é certo', ({ nicho, campos }) => {
    const [custo, , divisor, preco] = passosDoCaso(nicho, campos)
    const doAluno = custo!.certo.dividedBy(divisor!.certo).toFixed(2).replace('.', ',')
    expect(avaliar(preco!, doAluno)).toEqual({ certo: true })
  })
})

describe('custos fixos do mês para o equilíbrio', () => {
  it('inclui a folha quando a mão de obra é salário', () => {
    const { nicho, campos } = caso('consultoria')
    // 6.000 + 45 × 120 h
    expect(custosFixosDoMes(nicho, campos)!.toString()).toBe('11400')
    expect(custosFixosDoMes(nicho, { ...campos, mao_tipo: 'variavel' })!.toString()).toBe('6000')
  })
  it('não inventa número quando falta dado', () => {
    const batata = caso('batata')
    expect(custosFixosDoMes(batata.nicho, batata.campos)).toBeNull()
    const doMes = { ...batata.campos, metodo_fixo: 'mes', custos_fixos_mes: '5.000' }
    expect(custosFixosDoMes(batata.nicho, doMes)).toBeNull()
    expect(custosFixosDoMes('comercio_varejo', caso('cafe').campos)!.toString()).toBe('45000')
  })
})
