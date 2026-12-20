// Beleza: tempo de cadeira e produto gasto em cada atendimento.
import { type Decimal, type Numero, UM, ZERO } from '../decimal'
import type { BasePreco, ParcelaCusto, Resultado } from '../tipos'
import { Leitor } from '../validacao'
import {
  type MaoDeObra,
  parcelaMaoDeObra,
  type RateioServico,
  rateioComHoras,
  type Venda,
  vendaParaBase,
} from './comum'

export type ProdutoUsado = {
  id: string
  nome: string
  precoEmbalagem: Numero
  /** ml, g ou unidades; a mesma medida nos dois campos */
  quantidadeEmbalagem: Numero
  quantidadeUsada: Numero
}

/** Custo por aplicação = preço ÷ conteúdo da embalagem × quantidade usada. */
export function custoDoProduto(p: ProdutoUsado): Resultado<Decimal> {
  const leitor = new Leitor()
  const preco = leitor.valor(p.precoEmbalagem, `${p.id}_preco`, `${p.nome}, preço`)
  const total = leitor.positivo(
    p.quantidadeEmbalagem,
    `${p.id}_embalagem`,
    `${p.nome}, conteúdo da embalagem`,
  )
  const usada = leitor.positivo(p.quantidadeUsada, `${p.id}_usada`, `${p.nome}, quantidade usada`)
  if (!preco || !total || !usada) return { ok: false, erros: leitor.erros }
  return { ok: true, valor: preco.times(usada).dividedBy(total) }
}

export type EntradaBeleza = Venda<RateioServico> & {
  produtos: ProdutoUsado[]
  /** tempo de cadeira */
  minutos: Numero
  /** pausa em que o profissional atende outra pessoa: a cadeira segue ocupada */
  minutosDePausa?: Numero
  /**
   * Comissão de profissional-parceiro (Lei 13.352/2016): a parte dele não é
   * receita do salão, então o imposto do salão cai só sobre o que resta.
   */
  parceiro?: boolean
  maoDeObra?: MaoDeObra
}

export function baseDaBeleza(e: EntradaBeleza): Resultado<BasePreco> {
  const leitor = new Leitor()
  const minutos = leitor.positivo(e.minutos, 'minutos', 'Tempo de cadeira')
  const pausa =
    e.minutosDePausa === undefined
      ? ZERO
      : leitor.valor(e.minutosDePausa, 'minutos_pausa', 'Pausa do profissional')
  if (minutos && pausa?.greaterThanOrEqualTo(minutos)) {
    leitor.erros.push({
      codigo: 'valor_invalido',
      campo: 'minutos_pausa',
      mensagem: 'Pausa do profissional: precisa ser menor que o tempo de cadeira.',
    })
  }
  const custos: ParcelaCusto[] = []
  for (const p of e.produtos) {
    const r = custoDoProduto(p)
    if (r.ok) {
      custos.push({ id: p.id, rotulo: p.nome, valor: r.valor, comportamento: 'variavel' })
    } else {
      leitor.erros.push(...r.erros)
    }
  }
  const horas = minutos && minutos.dividedBy(60)
  const trabalho = minutos && pausa && minutos.minus(pausa).dividedBy(60)
  custos.push(...parcelaMaoDeObra(leitor, e.maoDeObra, trabalho))
  let imposto = e.imposto
  if (e.parceiro && e.comissao !== undefined) {
    const doSalao = leitor.fracao(e.imposto, 'imposto', 'Imposto sobre a venda')
    const parte = leitor.fracao(e.comissao, 'comissao', 'Comissão do profissional')
    if (doSalao && parte) imposto = doSalao.times(UM.minus(parte))
  }
  if (!horas || leitor.erros.length > 0) return { ok: false, erros: leitor.erros }
  return {
    ok: true,
    valor: {
      ...vendaParaBase(
        { ...e, imposto, rateio: rateioComHoras(e.rateio, horas) },
        {
          comissao: e.parceiro ? 'Parte do parceiro' : 'Comissão do profissional',
          canal: 'aplicativo',
        },
      ),
      custos,
    },
  }
}
