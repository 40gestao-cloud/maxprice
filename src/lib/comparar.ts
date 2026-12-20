// Duas simulações lado a lado: o que muda no preço e no lucro de uma para a outra.
import { partesDe } from '../componentes/partesDoPreco'
import { type Decimal, type Memoria, pontoDeEquilibrio } from '../core'
import { decimalBR, porcento, reais } from './numeros'

export type Lado = { memoria: Memoria; custosFixos: Decimal | null }

export type LinhaComparacao = {
  rotulo: string
  a: string
  b: string
  /** B menos A, já escrito; null quando são iguais */
  diferenca: string | null
  /** para o negócio, qual lado está melhor nesta linha */
  melhor: 'a' | 'b' | null
}

const sinal = (d: Decimal, escrever: (v: Decimal) => string) =>
  `${d.isNegative() ? '−' : '+'}${escrever(d.abs())}`

/**
 * `maior`: o que é bom para o negócio quando cresce (lucro, margem). Para o
 * preço não há lado melhor: preço alto vende menos, preço baixo ganha menos.
 */
function linha(
  rotulo: string,
  a: Decimal,
  b: Decimal,
  escrever: (v: Decimal) => string,
  maior: 'bom' | 'ruim' | 'neutro',
): LinhaComparacao {
  const d = b.minus(a)
  const igual = escrever(a) === escrever(b)
  let melhor: LinhaComparacao['melhor'] = null
  if (!igual && maior !== 'neutro') {
    melhor = d.isPositive() === (maior === 'bom') ? 'b' : 'a'
  }
  return {
    rotulo,
    a: escrever(a),
    b: escrever(b),
    diferenca: igual ? null : sinal(d, escrever),
    melhor,
  }
}

const vendasParaEmpatar = (lado: Lado) => {
  if (!lado.custosFixos || lado.custosFixos.isZero()) return null
  const pe = pontoDeEquilibrio(lado.custosFixos, lado.memoria)
  return pe.ok ? pe.valor.unidades : null
}

export function compararLados(a: Lado, b: Lado): LinhaComparacao[] {
  const pa = partesDe(a.memoria)
  const pb = partesDe(b.memoria)
  const linhas = [
    linha('Preço ao cliente', a.memoria.precoAoCliente, b.memoria.precoAoCliente, reais, 'neutro'),
    ...pa
      .filter((p) => p.parte !== 'lucro')
      .map((p, i) => linha(p.nome, p.valor, pb[i]!.valor, reais, 'ruim')),
    linha('Lucro por venda', a.memoria.lucro, b.memoria.lucro, reais, 'bom'),
    linha(
      'Margem de lucro',
      a.memoria.margemLucro,
      b.memoria.margemLucro,
      (v) => porcento(v, 1),
      'bom',
    ),
  ]
  const ea = vendasParaEmpatar(a)
  const eb = vendasParaEmpatar(b)
  if (ea && eb) {
    linhas.push(linha('Vendas no mês para empatar', ea, eb, (v) => decimalBR(v, 0), 'ruim'))
  }
  return linhas
}

/** A frase que resume a diferença, para o aluno ler a conclusão e não só os números. */
export function conclusao(a: Memoria, b: Memoria): string {
  const preco = b.precoAoCliente.minus(a.precoAoCliente)
  const lucro = b.lucro.minus(a.lucro)
  const parte1 = preco.isZero()
    ? 'O preço é o mesmo'
    : `No segundo cenário, o preço ${preco.isPositive() ? 'sobe' : 'cai'} ${reais(preco.abs())}`
  const parte2 = lucro.isZero()
    ? 'e o lucro de cada venda não muda.'
    : `e o lucro de cada venda ${lucro.isPositive() ? 'aumenta' : 'diminui'} ${reais(lucro.abs())}.`
  return `${parte1} ${parte2}`
}
