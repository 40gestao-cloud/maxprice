// Limite de receita do MEI por ano.
// Fonte: LC 123/2006, art. 18-A, com a LC 238/2026 (sancionada em 21/10/2026).
// Conferido no site do Planalto em 20/12/2026: R$ 110 mil em 2027 (art. 2º) e
// R$ 140 mil a partir de 2028 (art. 10, I). Pelo art. 3º, os dois dependem da
// renúncia constar na lei orçamentária de 2027 a 2029: cadastrar 2028 como
// nova linha só quando estiver confirmado.
import { Decimal } from '../decimal'

const TETOS = [
  { desde: 2027, valor: 110000 },
  { desde: 2018, valor: 81000 },
]

/** Receita bruta máxima do MEI no ano. */
export const tetoDoMei = (ano: number): Decimal =>
  new Decimal((TETOS.find((t) => ano >= t.desde) ?? TETOS[TETOS.length - 1]!).valor)

// Art. 18-C da LC 123/2006, com o art. 1º da LC 238/2026: até dois empregados,
// cada um com um salário mínimo ou o piso da categoria. Vale desde 1º/1/2027
// (art. 10, II), sem depender do orçamento. Conferido no Planalto em 20/12/2026.
const EMPREGADOS = [
  { desde: 2027, valor: 2 },
  { desde: 2009, valor: 1 },
]

/** Quantos empregados o MEI pode ter no ano, além do próprio dono. */
export const empregadosDoMei = (ano: number): number =>
  (EMPREGADOS.find((e) => ano >= e.desde) ?? EMPREGADOS[EMPREGADOS.length - 1]!).valor
