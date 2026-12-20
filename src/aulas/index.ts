import type { Nicho } from '../simulacao/nichos'
import { AULA_BELEZA } from './beleza'
import { AULA_COMERCIO } from './comercio'
import { AULA_GASTRONOMIA } from './gastronomia'
import { AULA_SERVICOS } from './servicos'
import type { Aula } from './tipos'

export const AULAS: Record<Nicho, Aula> = {
  comercio_varejo: AULA_COMERCIO,
  gastronomia_alimentacao: AULA_GASTRONOMIA,
  beleza_estetica: AULA_BELEZA,
  gestao_servicos: AULA_SERVICOS,
}
