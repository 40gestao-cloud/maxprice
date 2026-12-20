import type { Decimal, Numero } from './decimal'
import type { Resultado } from './tipos'
import { Leitor } from './validacao'

export type Jornada = {
  pessoas: Numero
  horasDia: Numero
  diasMes: Numero
  /** parte da jornada que vira trabalho vendido (fração) */
  aproveitamento: Numero
}

/**
 * Horas produtivas = pessoas × horas por dia × dias no mês × aproveitamento.
 * Dividir pela jornada cheia, sem o aproveitamento, deixa a hora barata demais.
 */
export function horasProdutivas(j: Jornada): Resultado<Decimal> {
  const leitor = new Leitor()
  const pessoas = leitor.positivo(j.pessoas, 'pessoas', 'Pessoas que atendem')
  const horas = leitor.positivo(j.horasDia, 'horas_dia', 'Horas por dia')
  const dias = leitor.positivo(j.diasMes, 'dias_mes', 'Dias por mês')
  const aproveitamento = leitor.fracao(j.aproveitamento, 'aproveitamento', 'Aproveitamento')
  if (aproveitamento?.isZero()) {
    leitor.erros.push({
      codigo: 'percentual_invalido',
      campo: 'aproveitamento',
      mensagem: 'Aproveitamento: precisa ser maior que zero.',
    })
  }
  if (!pessoas || !horas || !dias || !aproveitamento || leitor.erros.length > 0) {
    return { ok: false, erros: leitor.erros }
  }
  return { ok: true, valor: pessoas.times(horas).times(dias).times(aproveitamento) }
}

/**
 * Salário, encargos e férias ÷ horas vendidas no mês.
 * Dividir pelas horas pagas deixaria o tempo sem cliente sem ninguém para pagar.
 */
export function custoHoraTrabalho(salarioMes: Numero, horasVendidas: Numero): Resultado<Decimal> {
  const leitor = new Leitor()
  const salario = leitor.valor(salarioMes, 'salario_mes', 'Salário com encargos')
  const horas = leitor.positivo(horasVendidas, 'horas_vendidas', 'Horas vendidas no mês')
  if (!salario || !horas) return { ok: false, erros: leitor.erros }
  return { ok: true, valor: salario.dividedBy(horas) }
}

/** Quanto custa manter o negócio aberto em cada hora vendida. */
export function custoHoraEstrutura(custosFixosMes: Numero, j: Jornada): Resultado<Decimal> {
  const leitor = new Leitor()
  const custos = leitor.valor(custosFixosMes, 'custos_fixos_mes', 'Custos fixos do mês')
  const horas = horasProdutivas(j)
  if (!horas.ok) return { ok: false, erros: [...leitor.erros, ...horas.erros] }
  if (!custos) return { ok: false, erros: leitor.erros }
  return { ok: true, valor: custos.dividedBy(horas.valor) }
}
