// Serviços: hora técnica, material e deslocamento.
import type { Numero } from '../decimal'
import type { BasePreco, Resultado } from '../tipos'
import { Leitor } from '../validacao'
import {
  type MaoDeObra,
  parcelaMaoDeObra,
  parcelaOpcional,
  type RateioServico,
  rateioComHoras,
  type Venda,
  vendaParaBase,
} from './comum'

export type EntradaServico = Venda<RateioServico> & {
  horas: Numero
  maoDeObra?: MaoDeObra
  material?: Numero
  deslocamento?: Numero
}

export function baseDoServico(e: EntradaServico): Resultado<BasePreco> {
  const leitor = new Leitor()
  const horas = leitor.positivo(e.horas, 'horas', 'Horas de trabalho')
  const mao = parcelaMaoDeObra(leitor, e.maoDeObra, horas)
  if (!horas || leitor.erros.length > 0) return { ok: false, erros: leitor.erros }
  return {
    ok: true,
    valor: {
      ...vendaParaBase(
        { ...e, rateio: rateioComHoras(e.rateio, horas) },
        { comissao: 'Comissão do vendedor', canal: 'aplicativo' },
      ),
      custos: [
        ...mao,
        ...parcelaOpcional('material', 'Material', e.material),
        ...parcelaOpcional('deslocamento', 'Deslocamento', e.deslocamento),
      ],
    },
  }
}
