// Alertas que não impedem o preço: limites da lei e dados que não combinam entre si.
import { horasProdutivas, ler, SUBLIMITE_ICMS_ISS, tetoDoMei } from '../core'
import { enxuto, lerBR, reais } from '../lib/numeros'
import type { Campos } from './campos'
import { jornadaDe, simplesDe } from './interpretar'
import type { Nicho } from './nichos'

type AvisoDosDados = { codigo: string; mensagem: string }

export function avisosDosDados(n: Nicho, c: Campos, ano: number): AvisoDosDados[] {
  const avisos: AvisoDosDados[] = []

  const porAno = ler(lerBR(c.faturamento_mes))?.times(12)
  const teto = tetoDoMei(ano)
  if (c.regime === 'mei' && c.metodo_fixo === 'mes' && porAno?.greaterThan(teto)) {
    avisos.push({
      codigo: 'teto_do_mei',
      mensagem: `Esse faturamento dá ${reais(porAno)} por ano. Em ${ano}, o MEI só pode faturar ${reais(teto)}. Use o Simples Nacional.`,
    })
  }

  const simples = c.regime === 'simples' ? simplesDe(n, c) : null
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
