// Correção de uma simulação recebida pelo gabarito: o do desafio que o professor
// mandou, ou o de um dos casos do Treinar refeito no simulador. O app sabe os
// dados certos e aponta o que mudou.
import { type Caso, CASOS } from '../casos/casos'
import { casoSorteado, lerSemente } from '../casos/variar'
import type { Decimal } from '../core'
import { type Campos, type DefCampo, type Item, todosOsCampos } from '../simulacao/campos'
import { precoDosCampos } from '../simulacao/interpretar'
import { lerBR } from './numeros'
import { foiRecebida, type Simulacao } from './simulacoes'

export type Correcao = {
  /** de onde vem o gabarito: um desafio do professor ou um caso do Treinar */
  fonte: { tipo: 'desafio' | 'caso'; id: string }
  gabarito: Decimal
  /** null quando faltam dados na simulação do aluno */
  preco: Decimal | null
  confere: boolean
  /** rótulos dos dados que não batem com o caso */
  diferencas: string[]
}

const normal = (s: string) => s.trim().toLocaleLowerCase('pt-BR')

/**
 * O caso que a simulação refaz: mesma área e mesmo nome do produto. Com
 * "nº 1234" no fim do nome, é o caso com os números daquele sorteio.
 */
export function casoDe(s: Simulacao): Caso | undefined {
  const [, titulo, numero] = /^(.*?)(?:\s+nº\s*(\d+))?$/.exec(normal(s.campos.produto)) ?? []
  const caso = CASOS.find((c) => c.nicho === s.nicho && normal(c.titulo) === titulo)
  if (!caso || numero === undefined) return caso
  const semente = lerSemente(numero)
  const sorteado = casoSorteado(caso, semente)
  // número que não é de sorteio nenhum: não há com o que corrigir
  return sorteado.semente === undefined ? undefined : sorteado
}

/** Mesmo valor, escrito de outro jeito: "12" e "12,00" são iguais. */
function mesmoValor(def: DefCampo, a: string, b: string) {
  if (def.tipo === 'texto' || def.tipo === 'escolha') return a.trim() === b.trim()
  // no campo opcional, em branco e zero dão a mesma conta
  const vazio = def.obrigatorio ? '' : '0'
  const x = lerBR(a) ?? (a.trim() || vazio)
  const y = lerBR(b) ?? (b.trim() || vazio)
  if (x === '' || y === '') return x === y
  const [nx, ny] = [Number(x), Number(y)]
  // texto que não é número: compara como foi escrito
  return Number.isNaN(nx) || Number.isNaN(ny) ? x === y : nx === ny
}

/** "12" e "12,00" são o mesmo número; o que não é número fica como foi escrito. */
const comoNumero = (t: string) => {
  const lido = lerBR(t)
  return lido === null ? t.trim() : String(Number(lido))
}

/** O que muda a conta: o nome não entra, "Batata" e "Batata inglesa" custam o mesmo. */
const chaveDoItem = (i: Item) =>
  [
    comoNumero(i.preco),
    i.unidade,
    comoNumero(i.bruto),
    // sem peso limpo, vale o bruto
    comoNumero(i.liquido.trim() ? i.liquido : i.bruto),
    comoNumero(i.embalagem),
    comoNumero(i.usada),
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

/** A simulação do professor que é o gabarito do desafio: dele, não recebida. */
export const gabaritoDe = (s: Simulacao, minhas: Simulacao[]) =>
  s.desafio
    ? minhas.find(
        (g) =>
          g.gabarito &&
          g.desafio === s.desafio &&
          !foiRecebida(g) &&
          g.nicho === s.nicho &&
          g.id !== s.id,
      )
    : undefined

/** `minhas`: as simulações do professor neste aparelho, onde estão os gabaritos. */
export function corrigir(s: Simulacao, minhas: Simulacao[] = []): Correcao | null {
  const gabarito_ = gabaritoDe(s, minhas)
  // resposta de desafio sem o gabarito neste aparelho: não há com o que corrigir
  const caso = gabarito_ || s.desafio ? undefined : casoDe(s)
  const fonte = gabarito_ ?? caso
  if (!fonte) return null
  const certo = precoDosCampos(fonte.nicho, fonte.campos)
  if (!certo.ok) return null
  const gabarito = certo.valor.memoria.precoAoCliente
  const r = precoDosCampos(s.nicho, s.campos)
  const preco = r.ok ? r.valor.memoria.precoAoCliente : null
  return {
    fonte: gabarito_ ? { tipo: 'desafio', id: gabarito_.id } : { tipo: 'caso', id: caso!.id },
    gabarito,
    preco,
    confere: preco !== null && preco.equals(gabarito),
    diferencas: diferencasEntre(s.nicho, s.campos, fonte.campos),
  }
}
