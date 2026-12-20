// Correção de uma simulação recebida pelo gabarito: quando o aluno fez um dos
// casos do Treinar no simulador, o app sabe os dados certos e aponta o que mudou.
import { type Caso, CASOS } from '../casos/casos'
import type { Decimal } from '../core'
import { type Campos, type DefCampo, type Item, todosOsCampos } from '../simulacao/campos'
import { precoDosCampos } from '../simulacao/interpretar'
import { lerBR } from './numeros'
import type { Simulacao } from './simulacoes'

export type Correcao = {
  caso: Caso
  gabarito: Decimal
  /** null quando faltam dados na simulação do aluno */
  preco: Decimal | null
  confere: boolean
  /** rótulos dos dados que não batem com o caso */
  diferencas: string[]
}

const normal = (s: string) => s.trim().toLocaleLowerCase('pt-BR')

/** O caso que a simulação refaz: mesma área e mesmo nome do produto. */
export const casoDe = (s: Simulacao) =>
  CASOS.find((c) => c.nicho === s.nicho && normal(c.titulo) === normal(s.campos.produto))

/** Mesmo valor, escrito de outro jeito: "12" e "12,00" são iguais. */
function mesmoValor(def: DefCampo, a: string, b: string) {
  if (def.tipo === 'texto' || def.tipo === 'escolha') return a.trim() === b.trim()
  const x = lerBR(a) ?? a.trim()
  const y = lerBR(b) ?? b.trim()
  if (x === '' || y === '') return x === y
  const [nx, ny] = [Number(x), Number(y)]
  // texto que não é número: compara como foi escrito
  return Number.isNaN(nx) || Number.isNaN(ny) ? x === y : nx === ny
}

const chaveDoItem = (i: Item) =>
  [
    i.nome.trim().toLowerCase(),
    lerBR(i.preco),
    i.unidade,
    lerBR(i.bruto),
    lerBR(i.liquido),
    lerBR(i.embalagem),
    lerBR(i.usada),
  ].join('|')

function diferencasEntre(nicho: Simulacao['nicho'], aluno: Campos, certo: Campos): string[] {
  const rotulos: string[] = []
  for (const def of todosOsCampos(nicho)) {
    if (def.id === 'produto') continue
    // só os campos que aparecem na tela de um dos dois
    const visivel = (c: Campos) => def.visivel?.(c) ?? true
    if (!visivel(aluno) && !visivel(certo)) continue
    if (!mesmoValor(def, aluno[def.id], certo[def.id]) && !rotulos.includes(def.rotulo)) {
      rotulos.push(def.rotulo)
    }
  }
  const itens = (c: Campos) =>
    c.itens
      .filter((i) => i.nome.trim() || i.preco.trim())
      .map(chaveDoItem)
      .sort()
      .join('\n')
  if (itens(aluno) !== itens(certo)) {
    rotulos.unshift(nicho === 'beleza_estetica' ? 'Produtos usados' : 'Ingredientes')
  }
  return rotulos
}

export function corrigir(s: Simulacao): Correcao | null {
  const caso = casoDe(s)
  if (!caso) return null
  const certo = precoDosCampos(caso.nicho, caso.campos)
  if (!certo.ok) return null
  const gabarito = certo.valor.memoria.precoAoCliente
  const r = precoDosCampos(s.nicho, s.campos)
  const preco = r.ok ? r.valor.memoria.precoAoCliente : null
  return {
    caso,
    gabarito,
    preco,
    confere: preco !== null && preco.equals(gabarito),
    diferencas: diferencasEntre(s.nicho, s.campos, caso.campos),
  }
}
