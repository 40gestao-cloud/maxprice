// Gastronomia: transforma a ficha técnica nas parcelas de UMA porção.
import { type Decimal, type Numero, ZERO } from '../decimal'
import type { BasePreco, ParcelaCusto, Resultado } from '../tipos'
import { Leitor } from '../validacao'
import {
  type MaoDeObra,
  parcelaMaoDeObra,
  parcelaOpcional,
  type Venda,
  vendaParaBase,
} from './comum'

export type Insumo = {
  id: string
  nome: string
  /** R$ por kg, litro ou unidade */
  precoUnitario: Numero
  /** como se compra, na mesma unidade do preço */
  pesoBruto: Numero
  /** limpo, pronto para usar; ausente = igual ao bruto */
  pesoLiquido?: Numero
}

export type CustoInsumo = { fatorCorrecao: Decimal; custo: Decimal }

/**
 * FC = peso bruto ÷ peso líquido.
 * Custo = preço × peso líquido × FC, que é o mesmo que pagar o peso bruto.
 */
export function custoDoInsumo(i: Insumo): Resultado<CustoInsumo> {
  const leitor = new Leitor()
  const preco = leitor.valor(i.precoUnitario, `${i.id}_preco`, `${i.nome}, preço`)
  const bruto = leitor.positivo(i.pesoBruto, `${i.id}_bruto`, `${i.nome}, peso bruto`)
  const liquido =
    i.pesoLiquido === undefined
      ? bruto
      : leitor.positivo(i.pesoLiquido, `${i.id}_liquido`, `${i.nome}, peso líquido`)
  if (!preco || !bruto || !liquido) return { ok: false, erros: leitor.erros }
  if (liquido.greaterThan(bruto)) {
    return {
      ok: false,
      erros: [
        {
          codigo: 'valor_invalido',
          campo: `${i.id}_liquido`,
          mensagem: `${i.nome}: o peso líquido não pode ser maior que o bruto.`,
        },
      ],
    }
  }
  return {
    ok: true,
    valor: { fatorCorrecao: bruto.dividedBy(liquido), custo: preco.times(bruto) },
  }
}

export type EntradaGastronomia = Venda & {
  insumos: Insumo[]
  /** porções que a receita rende */
  rendimento: Numero
  /** preparo da receita inteira */
  minutos?: Numero
  maoDeObra?: MaoDeObra
  /** por porção */
  embalagem?: Numero
}

export function baseDaGastronomia(e: EntradaGastronomia): Resultado<BasePreco> {
  const leitor = new Leitor()
  const rendimento = leitor.positivo(e.rendimento, 'rendimento', 'Rendimento')
  const daReceita: ParcelaCusto[] = []
  for (const i of e.insumos) {
    const r = custoDoInsumo(i)
    if (r.ok) {
      daReceita.push({
        id: i.id,
        rotulo: i.nome,
        valor: r.valor.custo,
        comportamento: 'variavel',
      })
    } else {
      leitor.erros.push(...r.erros)
    }
  }
  if (e.maoDeObra) {
    const minutos = leitor.positivo(e.minutos, 'minutos', 'Tempo de preparo') ?? ZERO
    daReceita.push(...parcelaMaoDeObra(leitor, e.maoDeObra, minutos.dividedBy(60)))
  }
  if (!rendimento || leitor.erros.length > 0) return { ok: false, erros: leitor.erros }
  return {
    ok: true,
    valor: {
      ...vendaParaBase(e, { comissao: 'Comissão do vendedor', canal: 'aplicativo' }),
      custos: [
        ...daReceita.map((p) => ({ ...p, valor: (p.valor as Decimal).dividedBy(rendimento) })),
        ...parcelaOpcional('embalagem', 'Embalagem', e.embalagem),
      ],
    },
  }
}
