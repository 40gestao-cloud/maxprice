// Formação do preço: o ÚNICO lugar do app onde a fórmula existe.
//
//   markup divisor = 1 − (despesas variáveis + custo fixo % + lucro)
//   preço          = (custo direto + taxas fixas) ÷ markup divisor
//
// Com imposto por fora (t), o que incide sobre o total pago pesa (1 + t).
import { centavos, Decimal, type Numero, somar, UM, ZERO } from './decimal'
import { type BaseLida, montarMemoria } from './memoria'
import type {
  Analise,
  BasePreco,
  EntradaPreco,
  Memoria,
  PrecoFormado,
  Problema,
  Resultado,
} from './tipos'
import { Leitor } from './validacao'

/** Neste divisor o preço já é 5 vezes o custo. Escolha didática, pode mudar. */
export const DIVISOR_DE_ALERTA = new Decimal('0.2')

/** Lê e confere tudo menos o preço e o lucro. Null quando há erro no leitor. */
function lerBase(e: BasePreco, leitor: Leitor): { base: BaseLida; avisos: Problema[] } | null {
  const avisos: Problema[] = []
  const custos = e.custos.map((c) => ({
    ...c,
    valor: leitor.valor(c.valor, c.id, c.rotulo) ?? ZERO,
  }))
  const taxasFixas = e.taxasFixas.map((t) => ({
    ...t,
    valor: leitor.valor(t.valor, t.id, t.rotulo) ?? ZERO,
  }))
  const despesasVariaveis = e.despesasVariaveis.map((d) => ({
    ...d,
    fracao: leitor.fracao(d.fracao, d.id, d.rotulo) ?? ZERO,
  }))
  const impostoPorFora =
    e.impostoPorFora === undefined
      ? ZERO
      : (leitor.fracao(e.impostoPorFora, 'imposto_por_fora', 'Imposto por fora') ?? ZERO)

  let custoFixo = ZERO
  let custoFixoEmReais = ZERO
  let custoFixoInformado = false
  if (e.rateio.metodo === 'faturamento') {
    custoFixo = leitor.fracao(e.rateio.fracao, 'custo_fixo', 'Custo fixo') ?? ZERO
    custoFixoInformado = !custoFixo.isZero()
  } else if (e.rateio.metodo === 'valor') {
    custoFixoEmReais = leitor.valor(e.rateio.valor, 'custo_fixo', 'Custo fixo') ?? ZERO
    custoFixoInformado = !custoFixoEmReais.isZero()
  } else if (e.rateio.metodo === 'hora') {
    const horas = leitor.positivo(e.rateio.horas, 'horas', 'Horas') ?? ZERO
    const custoHora =
      leitor.valor(e.rateio.custoHoraEstrutura, 'custo_hora_estrutura', 'Hora da estrutura') ?? ZERO
    const valor = horas.times(custoHora)
    custoFixoInformado = !valor.isZero()
    custos.push({ id: 'estrutura', rotulo: 'Estrutura por hora', valor, comportamento: 'fixo' })
  }
  if (!custoFixoInformado) {
    avisos.push({
      codigo: 'custo_fixo_ausente',
      campo: 'rateio',
      mensagem:
        'O custo fixo (aluguel, energia, sistemas) não está no cálculo. Se o negócio tem esses gastos, o lucro mostrado é maior que o real.',
    })
  }

  if (leitor.erros.length > 0) return null
  return {
    base: {
      custos,
      taxasFixas,
      despesasVariaveis,
      custoFixo,
      custoFixoEmReais,
      impostoPorFora,
    },
    avisos,
  }
}

/** Do custo ao preço: "quanto devo cobrar?" */
export function formarPreco(entrada: EntradaPreco): Resultado<PrecoFormado> {
  const leitor = new Leitor()
  const lida = lerBase(entrada, leitor)
  const lucro = leitor.fracao(entrada.lucro, 'lucro', 'Lucro desejado')
  if (!lida || !lucro) return { ok: false, erros: leitor.erros }
  const { base, avisos } = lida

  const custoTotal = somar([...base.custos, ...base.taxasFixas].map((c) => c.valor)).plus(
    base.custoFixoEmReais,
  )
  if (custoTotal.isZero()) {
    return {
      ok: false,
      erros: [
        {
          codigo: 'custo_zero',
          mensagem: 'Informe pelo menos um custo. Sem custo não há de onde partir o preço.',
        },
      ],
    }
  }

  const comImposto = UM.plus(base.impostoPorFora)
  const pesos = base.despesasVariaveis.map((d) =>
    d.base === 'total' ? d.fracao.times(comImposto) : d.fracao,
  )
  const markupDivisor = UM.minus(somar(pesos)).minus(base.custoFixo).minus(lucro)
  if (markupDivisor.lessThanOrEqualTo(0)) {
    return {
      ok: false,
      erros: [
        {
          codigo: 'divisor_impossivel',
          mensagem:
            'Despesas variáveis, custo fixo e lucro somam 100% do preço ou mais. Não sobra nada para pagar o custo, então nenhum preço resolve. Reduza algum percentual.',
        },
      ],
    }
  }

  const markupMultiplicador = UM.dividedBy(markupDivisor)
  if (markupDivisor.lessThanOrEqualTo(DIVISOR_DE_ALERTA)) {
    avisos.push({
      codigo: 'divisor_perigoso',
      mensagem: `Os percentuais consomem quase todo o preço, que ficou ${markupMultiplicador.toFixed(1).replace('.', ',')} vezes o custo. Confira se o mercado paga esse valor.`,
    })
  }

  const preco = centavos(custoTotal.dividedBy(markupDivisor))
  if (preco.isZero()) return { ok: false, erros: [precoZero] }
  const imposto = centavos(preco.times(base.impostoPorFora))
  return {
    ok: true,
    valor: {
      memoria: montarMemoria(base, preco, imposto),
      avisos,
      custoTotal,
      markupDivisor,
      markupMultiplicador,
    },
  }
}

/** Do preço ao lucro: "o mercado paga R$ 50; quanto sobra?" */
export function analisarPreco(entrada: BasePreco, precoAoCliente: Numero): Resultado<Analise> {
  const leitor = new Leitor()
  const lida = lerBase(entrada, leitor)
  const lido = leitor.positivo(precoAoCliente, 'preco', 'Preço')
  if (!lida || !lido) return { ok: false, erros: leitor.erros }

  const total = centavos(lido)
  const preco = centavos(total.dividedBy(UM.plus(lida.base.impostoPorFora)))
  if (preco.isZero()) return { ok: false, erros: [precoZero] }
  return {
    ok: true,
    valor: { memoria: montarMemoria(lida.base, preco, total.minus(preco)), avisos: lida.avisos },
  }
}

/**
 * Prende o custo fixo em reais, no valor que ele tem no preço calculado.
 *
 * O percentual de custo fixo só vale para aquele preço: o aluguel do mês não
 * baixa porque a loja deu desconto. Antes de testar outro preço, use isto, senão
 * o desconto parece mais leve do que é. Supõe a mesma quantidade vendida.
 */
export function comCustoFixoEmReais(base: BasePreco, { linhas }: Memoria): BasePreco {
  if (base.rateio.metodo !== 'faturamento') return base
  const valor = linhas.find((l) => l.id === 'custo_fixo')?.valor ?? ZERO
  return { ...base, rateio: { metodo: 'valor', valor } }
}

/**
 * O menor preço que não dá prejuízo, com o custo fixo em reais do preço calculado.
 * Cada parcela é arredondada, então o preço exato ainda pode faltar um centavo:
 * sobe de centavo em centavo até o lucro deixar de ser negativo.
 */
export function precoMinimo(base: BasePreco, referencia: Memoria): Resultado<Decimal> {
  const presa = comCustoFixoEmReais(base, referencia)
  const formado = formarPreco({ ...presa, lucro: 0 })
  if (!formado.ok) return formado
  let preco = formado.valor.memoria.precoAoCliente
  let teste = analisarPreco(presa, preco)
  // o limite só importa com percentuais colados em 100%
  for (let i = 0; i < 500 && teste.ok && teste.valor.memoria.lucro.isNegative(); i++) {
    preco = preco.plus('0.01')
    teste = analisarPreco(presa, preco)
  }
  return { ok: true, valor: preco }
}

const precoZero: Problema = {
  codigo: 'preco_zero',
  campo: 'preco',
  mensagem:
    'O preço ficou menor que um centavo. Confira os valores ou calcule por uma quantidade maior.',
}
