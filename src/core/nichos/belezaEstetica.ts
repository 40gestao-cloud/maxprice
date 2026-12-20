// Beleza: tempo de cadeira e produto gasto em cada atendimento.
import type { Decimal, Numero } from '../decimal'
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
  maoDeObra?: MaoDeObra
}

export function baseDaBeleza(e: EntradaBeleza): Resultado<BasePreco> {
  const leitor = new Leitor()
  const minutos = leitor.positivo(e.minutos, 'minutos', 'Tempo de cadeira')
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
  custos.push(...parcelaMaoDeObra(leitor, e.maoDeObra, horas))
  if (!horas || leitor.erros.length > 0) return { ok: false, erros: leitor.erros }
  return {
    ok: true,
    valor: {
      ...vendaParaBase(
        { ...e, rateio: rateioComHoras(e.rateio, horas) },
        { comissao: 'Comissão do profissional', canal: 'aplicativo' },
      ),
      custos,
    },
  }
}
