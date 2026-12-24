// Alertas que não impedem o preço: limites da lei e dados que não combinam entre si.
import {
  type Decimal,
  diariasVendidas,
  empregadosDoMei,
  horasProdutivas,
  ler,
  SUBLIMITE_ICMS_ISS,
  tetoDoMei,
} from '../core'
import { enxuto, lerBR, reais } from '../lib/numeros'
import { type Campos, ehDiaria } from './campos'
import { hospedagemDe, jornadaDe, simplesDe } from './interpretar'
import type { Nicho } from './nichos'

/** LC 238/2026, art. 3º: o aumento do teto do MEI só vale se couber na lei orçamentária. */
const NOVO_TETO_DESDE = 2027

/** Ocupação, em %, que quase nenhuma hospedagem mantém o ano inteiro. */
const CASA_CHEIA = 95

type AvisoDosDados = { codigo: string; mensagem: string }

/**
 * Faturamento do ano que os dados indicam, ou null quando não dá para saber.
 * Nos serviços pela jornada: as horas vendidas no mês ÷ horas de cada atendimento.
 */
function faturamentoDoAno(
  n: Nicho,
  c: Campos,
  preco: Decimal | null,
): { valor: Decimal; origem?: string } | null {
  if (c.metodo_fixo === 'mes') {
    const mes = ler(lerBR(c.faturamento_mes))
    return mes ? { valor: mes.times(12) } : null
  }
  if (!preco) return null
  if (n === 'turismo_eventos' && c.metodo_fixo === 'capacidade') {
    if (ehDiaria(c)) {
      const diarias = diariasVendidas(hospedagemDe(c))
      if (!diarias.ok) return null
      return {
        valor: diarias.valor.times(preco).times(12),
        origem: `Com essa ocupação, são ${enxuto(diarias.valor, 1)} diárias por mês`,
      }
    }
    const pessoas = ler(lerBR(c.participantes))
    const saidas = ler(lerBR(c.saidas_mes))
    if (!pessoas || !saidas) return null
    const vagas = pessoas.times(saidas)
    return {
      valor: vagas.times(preco).times(12),
      origem: `Com essas saídas, são ${enxuto(vagas, 1)} vagas por mês`,
    }
  }
  if (c.metodo_fixo !== 'hora_mes') return null
  const horasDoMes = horasProdutivas(jornadaDe(c))
  // na pausa o profissional atende outra pessoa: conta só o tempo dele em cada atendimento
  const pausa = ler(lerBR(c.minutos_pausa)) ?? null
  const minutos = ler(lerBR(c.minutos))
  const doProfissional = minutos && pausa?.lessThan(minutos) ? minutos.minus(pausa) : minutos
  const porAtendimento =
    n === 'beleza_estetica' ? doProfissional?.dividedBy(60) : ler(lerBR(c.horas))
  if (!horasDoMes.ok || !porAtendimento || porAtendimento.isZero()) return null
  const atendimentos = horasDoMes.valor.dividedBy(porAtendimento).floor()
  return {
    valor: atendimentos.times(preco).times(12),
    origem: `Com a jornada e o aproveitamento informados, são ${enxuto(atendimentos, 0)} atendimentos por mês`,
  }
}

function avisosDoMei(n: Nicho, c: Campos, ano: number, preco: Decimal | null): AvisoDosDados[] {
  if (c.regime !== 'mei') return []
  const avisos: AvisoDosDados[] = []
  const teto = tetoDoMei(ano)
  const doAno = faturamentoDoAno(n, c, preco)
  if (doAno?.valor.greaterThan(teto)) {
    const origem = doAno.origem
      ? `${doAno.origem} a ${reais(preco!)}: ${reais(doAno.valor)} por ano.`
      : `Esse faturamento dá ${reais(doAno.valor)} por ano.`
    avisos.push({
      codigo: 'teto_do_mei',
      mensagem: `${origem} Em ${ano}, o MEI só pode faturar ${reais(teto)}, ou ${reais(teto.dividedBy(12))} por mês de atividade para quem abriu no ano.${ano >= NOVO_TETO_DESDE ? ' Esse limite é novo e depende do orçamento do governo: confirme no Portal do Empreendedor.' : ''} Use o Simples Nacional.`,
    })
  }
  const pessoas = c.metodo_fixo === 'hora_mes' ? ler(lerBR(c.pessoas)) : null
  const limite = empregadosDoMei(ano)
  if (pessoas?.greaterThan(limite + 1)) {
    avisos.push({
      codigo: 'empregados_do_mei',
      mensagem: `Em ${ano}, o MEI pode ter só ${limite === 1 ? 'um empregado' : `${limite} empregados`} além do dono, e são ${enxuto(pessoas, 0)} pessoas atendendo. Use o Simples Nacional.`,
    })
  }
  return avisos
}

export function avisosDosDados(
  n: Nicho,
  c: Campos,
  ano: number,
  /** preço ao cliente, para estimar o faturamento pela jornada */
  preco: Decimal | null = null,
): AvisoDosDados[] {
  const avisos = avisosDoMei(n, c, ano, preco)

  const simples = c.regime === 'simples' ? simplesDe(n, c, ano) : null
  if (simples?.ok && ler(lerBR(c.rbt12))?.greaterThan(SUBLIMITE_ICMS_ISS)) {
    avisos.push({
      codigo: 'sublimite',
      mensagem:
        'Acima de R$ 3.600.000,00 por ano, ICMS e ISS são pagos fora do Simples. O imposto real pode ser diferente: confirme com o contador.',
    })
  }
  if (simples?.ok && simples.valor.anexo === 'IV') {
    avisos.push({
      codigo: 'inss_fora',
      mensagem:
        'No Anexo IV, o INSS da empresa sobre a folha é pago à parte. Some esse valor ao salário.',
    })
  }

  if (
    n === 'turismo_eventos' &&
    c.metodo_fixo === 'capacidade' &&
    ehDiaria(c) &&
    ler(lerBR(c.ocupacao))?.greaterThanOrEqualTo(CASA_CHEIA)
  ) {
    avisos.push({
      codigo: 'casa_cheia',
      mensagem:
        'Você contou com a casa cheia quase todos os dias. Quando sobrar quarto, o custo fixo não será pago: use a ocupação média do ano.',
    })
  }

  if (c.canal === 'marketplace' && ler(lerBR(c.cartao))?.greaterThan(0)) {
    avisos.push({
      codigo: 'cartao_e_canal',
      mensagem:
        'Você somou a taxa do cartão e a comissão do canal. Muitos canais já incluem o pagamento na comissão: confira no contrato para não contar duas vezes.',
    })
  }

  if (c.metodo_fixo === 'hora_mes' && c.mao_metodo === 'salario' && c.salario_mes.trim() !== '') {
    const naMao = ler(lerBR(c.horas_vendidas))
    const daJornada = horasProdutivas({ ...jornadaDe(c), pessoas: 1 })
    if (naMao && daJornada.ok) {
      const diferenca = naMao.minus(daJornada.valor).abs()
      if (diferenca.greaterThan(daJornada.valor.times('0.05'))) {
        avisos.push({
          codigo: 'horas_diferentes',
          mensagem: `Você informou ${enxuto(naMao, 1)} horas vendidas na mão de obra, mas a jornada dá ${enxuto(daJornada.valor, 1)} por pessoa. Use o mesmo número nos dois lugares.`,
        })
      }
    }
  }
  return avisos
}
