// Simples Nacional: fórmula e tabelas.
// Fonte: LC 123/2006, anexos com a redação da LC 155/2016. Vigência: 01/01/2018.
// Conferido no site do Planalto em 20/12/2026. Valor novo entra como nova vigência.
// De 2027 em diante: LC 214/2025, Anexos XVIII e XX a XXII, conferidos no site do Senado
// em 22/12/2026. Só a 6ª faixa muda: 0,1 ponto a menos em 2027 e 2028; volta em 2029.
import { Decimal, type Numero } from '../decimal'
import type { Resultado } from '../tipos'
import { Leitor } from '../validacao'

const calcular = (receita: Decimal, nominal: Decimal, deduzir: Decimal) =>
  receita.times(nominal).minus(deduzir).dividedBy(receita)

export type FaixaSimples = { aliquotaNominal: Numero; parcelaADeduzir: Numero }

/**
 * Alíquota efetiva = (RBT12 × nominal − parcela a deduzir) ÷ RBT12.
 * É ela que vai no preço, nunca a nominal da tabela.
 * RBT12 = receita bruta dos últimos 12 meses.
 */
export function aliquotaEfetiva(rbt12: Numero, faixa: FaixaSimples): Resultado<Decimal> {
  const leitor = new Leitor()
  const receita = leitor.positivo(rbt12, 'rbt12', 'Receita dos últimos 12 meses')
  const nominal = leitor.fracao(faixa.aliquotaNominal, 'aliquota_nominal', 'Alíquota nominal')
  const deduzir = leitor.valor(faixa.parcelaADeduzir, 'parcela_a_deduzir', 'Parcela a deduzir')
  if (!receita || !nominal || !deduzir) return { ok: false, erros: leitor.erros }

  const efetiva = calcular(receita, nominal, deduzir)
  if (efetiva.isNegative()) {
    return {
      ok: false,
      erros: [
        {
          codigo: 'valor_invalido',
          campo: 'rbt12',
          mensagem:
            'A receita dos últimos 12 meses não combina com esta faixa: a parcela a deduzir ficou maior que o imposto.',
        },
      ],
    }
  }
  return { ok: true, valor: efetiva }
}

/** I: comércio e refeições · III, IV e V: serviços. */
export type Anexo = 'I' | 'III' | 'IV' | 'V'

/** Receita máxima de cada faixa, igual em todos os anexos. */
const LIMITES = [180000, 360000, 720000, 1800000, 3600000, 4800000]
/** [alíquota nominal, parcela a deduzir] de cada faixa */
const TABELAS: Record<Anexo, [string, number][]> = {
  I: [
    ['0.04', 0],
    ['0.073', 5940],
    ['0.095', 13860],
    ['0.107', 22500],
    ['0.143', 87300],
    ['0.19', 378000],
  ],
  III: [
    ['0.06', 0],
    ['0.112', 9360],
    ['0.135', 17640],
    ['0.16', 35640],
    ['0.21', 125640],
    ['0.33', 648000],
  ],
  IV: [
    ['0.045', 0],
    ['0.09', 8100],
    ['0.102', 12420],
    ['0.14', 39780],
    ['0.22', 183780],
    ['0.33', 828000],
  ],
  V: [
    ['0.155', 0],
    ['0.18', 4500],
    ['0.195', 9900],
    ['0.205', 17100],
    ['0.23', 62100],
    ['0.305', 540000],
  ],
}
/** A 6ª faixa enquanto a LC 214/2025 a deixa menor. A parcela a deduzir é a mesma. */
const SEXTA_FAIXA_REDUZIDA = { desde: 2027, ate: 2028, desconto: '0.001' }

/** [alíquota nominal, parcela a deduzir] da faixa, no ano da venda */
function faixaDoAno(anexo: Anexo, indice: number, ano: number): [Decimal, Decimal] {
  const [nominal, deduzir] = TABELAS[anexo][indice]!
  const { desde, ate, desconto } = SEXTA_FAIXA_REDUZIDA
  const reduzida = indice === LIMITES.length - 1 && ano >= desde && ano <= ate
  return [new Decimal(nominal).minus(reduzida ? desconto : 0), new Decimal(deduzir)]
}

/** Acima disto, ICMS e ISS são pagos fora do Simples. */
export const SUBLIMITE_ICMS_ISS = new Decimal(3600000)

export type SimplesCalculado = { anexo: Anexo; faixa: number; efetiva: Decimal }

/** Acha a faixa pela receita e calcula a alíquota efetiva, com a tabela do ano da venda. */
export function simplesNacional(
  rbt12: Numero,
  anexo: Anexo,
  ano: number,
): Resultado<SimplesCalculado> {
  const leitor = new Leitor()
  const receita = leitor.positivo(rbt12, 'rbt12', 'Receita dos últimos 12 meses')
  if (!receita) return { ok: false, erros: leitor.erros }
  const indice = LIMITES.findIndex((limite) => receita.lessThanOrEqualTo(limite))
  if (indice < 0) {
    return {
      ok: false,
      erros: [
        {
          codigo: 'valor_invalido',
          campo: 'rbt12',
          mensagem: 'O Simples Nacional aceita até R$ 4.800.000,00 por ano.',
        },
      ],
    }
  }
  const efetiva = calcular(receita, ...faixaDoAno(anexo, indice, ano))
  return { ok: true, valor: { anexo, faixa: indice + 1, efetiva } }
}

/** Fator R = folha de 12 meses ÷ receita de 12 meses. Com 28% ou mais, Anexo III. */
export function anexoPeloFatorR(folha12: Numero, rbt12: Numero): Resultado<Anexo> {
  const leitor = new Leitor()
  const folha = leitor.valor(folha12, 'folha12', 'Folha dos últimos 12 meses')
  const receita = leitor.positivo(rbt12, 'rbt12', 'Receita dos últimos 12 meses')
  if (!folha || !receita) return { ok: false, erros: leitor.erros }
  return { ok: true, valor: folha.dividedBy(receita).greaterThanOrEqualTo('0.28') ? 'III' : 'V' }
}
