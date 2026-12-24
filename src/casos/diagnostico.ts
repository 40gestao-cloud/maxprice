// Treino guiado: as perguntas, as respostas e a causa provável de cada erro.
//
// Os erros do custo são simulados refazendo a conta com os dados que o aluno
// teria esquecido. Assim a causa sai do mesmo motor, sem fórmula repetida.
import { centavos, Decimal, UM } from '../core'
import { contaDaCalculadora, enxuto, lerBR, porcento, reais } from '../lib/numeros'
import type { Campos, Item } from '../simulacao/campos'
import { precoDosCampos } from '../simulacao/interpretar'
import type { Nicho } from '../simulacao/nichos'

export type IdPasso = 'custo' | 'percentuais' | 'divisor' | 'preco' | 'lucro'

type ErroConhecido = { codigo: string; valor: Decimal; mensagem: string }
export type Passo = {
  id: IdPasso
  pergunta: string
  unidade: 'R$' | '%' | ''
  certo: Decimal
  /** diferença aceita por arredondar no meio do caminho */
  tolerancia: Decimal
  resposta: string
  explicacao: string
  erros: ErroConhecido[]
}

export type Avaliacao = { certo: true } | { certo: false; codigo: string | null; mensagem: string }

/** Decimal para texto digitável. Com vírgula: "9.091" seria lido como milhar. */
const digitar = (v: Decimal) => v.toDecimalPlaces(12).toFixed().replace('.', ',')
const n = (t: string) => new Decimal(lerBR(t) ?? 0)

const semLimpar = (i: Item): Item => (i.liquido ? { ...i, bruto: i.liquido, liquido: '' } : i)
/** "Perdeu 20%, então somo 20%": líquido × (1 + perda), em vez de usar o FC. */
const somandoPerda = (i: Item): Item => {
  if (!i.liquido) return i
  const perda = n(i.bruto).minus(n(i.liquido)).dividedBy(n(i.bruto))
  return { ...i, bruto: digitar(n(i.liquido).times(UM.plus(perda))), liquido: '' }
}

type Engano = { codigo: string; mensagem: string; campos: Campos }

/** Os mesmos dados, do jeito que o aluno teria usado ao se enganar. */
function enganosDeCusto(nicho: Nicho, c: Campos): Engano[] {
  const lista: Engano[] = []
  const se = (vale: boolean, codigo: string, mensagem: string, mudanca: Partial<Campos>) => {
    if (vale) lista.push({ codigo, mensagem, campos: { ...c, ...mudanca } })
  }
  const porHora = c.metodo_fixo === 'hora' || c.metodo_fixo === 'hora_mes'
  const temPerda = c.itens.some((i) => i.liquido !== '')

  se(
    porHora,
    'estrutura_esquecida',
    'Faltou a hora da estrutura. Aluguel e energia também correm enquanto você trabalha.',
    { metodo_fixo: 'nenhum' },
  )
  se(
    temPerda,
    'perda_somada',
    'Você somou o percentual de perda. Use o fator de correção: peso bruto ÷ peso líquido.',
    { itens: c.itens.map(somandoPerda) },
  )
  se(
    temPerda,
    'perda_ignorada',
    'Você usou só o peso líquido. A loja cobra pelo peso bruto, com casca e aparas.',
    { itens: c.itens.map(semLimpar) },
  )
  if (nicho === 'comercio_varejo' && c.perda) {
    const p = n(c.perda).dividedBy(100)
    se(
      true,
      'perda_somada',
      'Você somou o percentual de perda. Divida por 1 menos a perda: as peças boas pagam pelas perdidas.',
      { perda: digitar(p.dividedBy(UM.plus(p)).times(100)) },
    )
    se(true, 'perda_ignorada', 'Faltou contar as perdas da compra.', { perda: '' })
  }
  if (c.frete_pedido) {
    se(true, 'frete_inteiro', 'O frete é do pedido inteiro. Divida pela quantidade comprada.', {
      frete_pedido: digitar(n(c.frete_pedido).times(n(c.quantidade_comprada))),
    })
    se(true, 'frete_esquecido', 'Faltou a parte do frete em cada unidade.', { frete_pedido: '' })
  }
  se(
    nicho === 'gastronomia_alimentacao' && !n(c.rendimento).equals(1),
    'rendimento_esquecido',
    'Esse é o custo da receita inteira. Divida pelas porções que ela rende.',
    { rendimento: '1' },
  )
  se(c.valor_hora !== '', 'mao_de_obra_esquecida', 'Faltou a mão de obra.', {
    valor_hora: '',
    minutos: nicho === 'gastronomia_alimentacao' ? '' : c.minutos,
  })
  se(
    c.valor_hora !== '' && c.minutos !== '',
    'minutos_como_hora',
    'Você usou os minutos como parte decimal da hora. Divida os minutos por 60: 45 min = 0,75 h.',
    { minutos: digitar(n(c.minutos).dividedBy(100).times(60)) },
  )
  se(
    c.valor_hora !== '' && c.minutos_pausa !== '',
    'pausa_esquecida',
    'Você cobrou a mão de obra pelo tempo de cadeira inteiro. Na pausa, a profissional atende outra pessoa: tire a pausa da mão de obra.',
    { minutos_pausa: '' },
  )
  se(
    c.metodo_fixo === 'hora_mes',
    'aproveitamento_esquecido',
    'Você dividiu pela jornada cheia. Conte só as horas que viram atendimento pago.',
    { aproveitamento: '100' },
  )
  se(c.canal === 'marketplace', 'taxa_fixa_esquecida', 'Faltou a taxa fixa cobrada por venda.', {
    marketplace_fixa: '0',
  })
  se(c.embalagem !== '', 'embalagem_esquecida', 'Faltou a embalagem.', { embalagem: '' })
  se(c.material !== '', 'material_esquecido', 'Faltou o material.', { material: '' })
  se(c.deslocamento !== '', 'deslocamento_esquecido', 'Faltou o deslocamento.', {
    deslocamento: '',
  })
  return lista
}

const CENTAVO = new Decimal('0.01')
const UNIDADE: Record<Nicho, string> = {
  comercio_varejo: 'cada unidade',
  gastronomia_alimentacao: 'cada porção',
  beleza_estetica: 'cada atendimento',
  gestao_servicos: 'esse serviço',
}

/** Percentuais de venda do caso, sem lucro e sem custo fixo. */
function somarTaxas(c: Campos): Decimal {
  const taxas = [
    c.regime === 'percentual' ? c.imposto : '',
    c.cartao,
    c.comissao,
    c.canal === 'marketplace' ? c.marketplace : '',
  ]
  return taxas.reduce((s, t) => s.plus(n(t)), new Decimal(0)).dividedBy(100)
}

/** Monta as cinco perguntas de um caso. O caso precisa estar completo. */
export function passosDoCaso(nicho: Nicho, campos: Campos): Passo[] {
  const r = precoDosCampos(nicho, campos)
  if (!r.ok) throw new Error(r.erros.map((e) => e.mensagem).join(' '))
  const { custoTotal, markupDivisor: divisor, memoria } = r.valor
  const percentuais = UM.minus(divisor)
  const lucroPct = n(campos.lucro).dividedBy(100)
  const fixoPct = percentuais.minus(lucroPct).minus(somarTaxas(campos))
  const preco = memoria.precoAoCliente
  const custo = centavos(custoTotal)
  // o custo com as casas que o aluno precisa para a divisão bater na calculadora
  const custoExato = contaDaCalculadora(custoTotal, divisor).custo
  const lucroExato = centavos(preco.times(lucroPct))
  const porHora = campos.metodo_fixo === 'hora' || campos.metodo_fixo === 'hora_mes'

  const errosDeCusto = enganosDeCusto(nicho, campos).flatMap((e) => {
    const errado = precoDosCampos(nicho, e.campos)
    return errado.ok
      ? [{ codigo: e.codigo, mensagem: e.mensagem, valor: centavos(errado.valor.custoTotal) }]
      : []
  })

  return [
    {
      id: 'custo',
      pergunta: `Quanto custa ${UNIDADE[nicho]}, com tudo o que é pago em reais?`,
      unidade: 'R$',
      certo: custo,
      tolerancia: new Decimal('0.02'),
      resposta: reais(custo),
      explicacao: 'É a soma de todas as parcelas em reais, por venda.',
      erros: errosDeCusto,
    },
    {
      id: 'percentuais',
      pergunta: 'Quanto somam os percentuais cobrados sobre o preço, já com o lucro?',
      unidade: '%',
      certo: percentuais.times(100),
      tolerancia: new Decimal('0.05'),
      resposta: porcento(percentuais, 4),
      explicacao: porHora
        ? 'Some impostos, taxas, comissões e lucro. O custo fixo já entrou pela hora da estrutura e não conta de novo.'
        : 'Some impostos, taxas, comissões, custo fixo e lucro.',
      erros: [
        {
          codigo: 'lucro_esquecido',
          valor: percentuais.minus(lucroPct).times(100),
          mensagem: 'Faltou o lucro. Ele também é uma parte do preço.',
        },
        ...(fixoPct.isZero()
          ? []
          : [
              {
                codigo: 'custo_fixo_esquecido',
                valor: percentuais.minus(fixoPct).times(100),
                mensagem: 'Faltou o custo fixo, que neste caso é um percentual do preço.',
              },
            ]),
      ],
    },
    {
      id: 'divisor',
      pergunta: 'Qual é o markup divisor?',
      unidade: '',
      certo: divisor,
      tolerancia: new Decimal('0.0005'),
      resposta: enxuto(divisor, 6),
      explicacao: `1 − ${enxuto(percentuais, 6)} = ${enxuto(divisor, 6)}`,
      erros: [
        {
          codigo: 'percentual_no_lugar_do_divisor',
          valor: percentuais,
          mensagem: 'Essa é a soma dos percentuais. O divisor é o que sobra: 1 menos essa soma.',
        },
        {
          codigo: 'divisor_em_percentual',
          valor: divisor.times(100),
          mensagem: 'O valor está certo, mas escreva em decimal: 60% é 0,60.',
        },
      ],
    },
    {
      id: 'preco',
      pergunta: 'Por quanto vender?',
      unidade: 'R$',
      certo: preco,
      // o custo arredondado em centavos, dividido pelo divisor, desvia até isto
      tolerancia: CENTAVO.plus(new Decimal('0.005').dividedBy(divisor)),
      resposta: reais(preco),
      explicacao: `${custoExato} ÷ ${enxuto(divisor, 6)} = ${reais(preco)}.${custoTotal.equals(custo) ? '' : ' O custo entra sem arredondar.'}`,
      erros: [
        {
          codigo: 'percentual_sobre_o_custo',
          valor: centavos(custoTotal.times(UM.plus(percentuais))),
          mensagem:
            'Você somou os percentuais ao custo. Eles são cobrados sobre o preço: divida o custo pelo markup divisor.',
        },
        {
          codigo: 'margem_como_markup',
          valor: centavos(custoTotal.times(UM.plus(lucroPct))),
          mensagem:
            'Você somou só o lucro, e sobre o custo. Isso é markup. A margem é uma parte do preço, e faltam os outros percentuais.',
        },
        {
          codigo: 'multiplicou_pelo_divisor',
          valor: centavos(custoTotal.times(divisor)),
          mensagem: 'Você multiplicou. O nome já avisa: o custo é dividido pelo markup divisor.',
        },
        {
          codigo: 'dividiu_pelos_percentuais',
          valor: centavos(custoTotal.dividedBy(percentuais)),
          mensagem: 'Você dividiu pela soma dos percentuais. Use o markup divisor.',
        },
      ],
    },
    {
      id: 'lucro',
      pergunta: 'Quanto sobra de lucro em cada venda?',
      unidade: 'R$',
      certo: memoria.lucro,
      tolerancia: new Decimal('0.03'),
      resposta: reais(memoria.lucro),
      explicacao: `${campos.lucro}% de ${reais(preco)}. A margem é sempre sobre o preço.${
        lucroExato.equals(memoria.lucro)
          ? ''
          : ' A diferença de centavos vem do arredondamento das outras partes.'
      }`,
      erros: [
        {
          codigo: 'margem_como_markup',
          valor: centavos(custoTotal.times(lucroPct)),
          mensagem:
            'Você calculou o lucro sobre o custo. Margem é sobre o preço: use o preço de venda.',
        },
        {
          codigo: 'despesas_esquecidas',
          valor: preco.minus(custo),
          mensagem:
            'Preço menos custo não é lucro. Dessa diferença ainda saem impostos, taxas e os outros percentuais.',
        },
      ],
    },
  ]
}

export function avaliar(passo: Passo, texto: string): Avaliacao {
  const lido = lerBR(texto)
  if (lido === null) return { certo: false, codigo: null, mensagem: 'Escreva um número.' }
  const v = new Decimal(lido)
  const perto = (alvo: Decimal) => v.minus(alvo).abs().lessThanOrEqualTo(passo.tolerancia)
  if (perto(passo.certo)) return { certo: true }
  const conhecido = passo.erros.find((e) => perto(e.valor))
  if (conhecido) return { certo: false, codigo: conhecido.codigo, mensagem: conhecido.mensagem }
  return {
    certo: false,
    codigo: null,
    mensagem: v.lessThan(passo.certo)
      ? 'Ainda não. O valor certo é maior.'
      : 'Ainda não. O valor certo é menor.',
  }
}
