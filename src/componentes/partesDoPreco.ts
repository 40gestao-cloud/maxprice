import { type LinhaMemoria, type Memoria, somar } from '../core'
import type { ParteDoPreco } from './BarraPreco'

const PARTES: { parte: ParteDoPreco; nome: string; grupos: LinhaMemoria['grupo'][] }[] = [
  { parte: 'custo', nome: 'Custo', grupos: ['custo', 'taxa_fixa'] },
  { parte: 'taxas', nome: 'Impostos e taxas', grupos: ['despesa_variavel'] },
  { parte: 'custo_fixo', nome: 'Custo fixo', grupos: ['custo_fixo'] },
  { parte: 'lucro', nome: 'Lucro', grupos: ['lucro'] },
]

/** As quatro partes do preço, cada uma com as suas parcelas. */
export const partesDe = ({ linhas, preco }: Memoria) =>
  PARTES.map((p) => {
    const dela = linhas.filter((l) => p.grupos.includes(l.grupo) && !l.valor.isZero())
    const valor = somar(dela.map((l) => l.valor))
    return { ...p, linhas: dela, valor, fracao: valor.dividedBy(preco) }
  })
