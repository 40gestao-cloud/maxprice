// Confere, campo a campo, os dados que chegam de fora do app.
import {
  type Campos,
  camposIniciais,
  type Item,
  ITEM_VAZIO,
  todosOsCampos,
} from '../simulacao/campos'
import type { Nicho } from '../simulacao/nichos'

const LIMITE = 200
/** Bem acima do que a tela deixa pôr: aqui é só proteção contra arquivo estragado. */
const MAXIMO_DE_ITENS = 500

/**
 * Dados vindos de fora (a cópia de segurança): aceita só campos conhecidos, em texto
 * e curtos, e nas escolhas só uma das opções. O que não serve fica com o valor inicial.
 */
export function limparCampos(nicho: Nicho, c: unknown, i: unknown): Campos {
  const campos = camposIniciais(nicho)
  if (typeof c === 'object' && c !== null) {
    const defs = todosOsCampos(nicho)
    for (const [id, valor] of Object.entries(c)) {
      if (id === 'itens' || !Object.hasOwn(campos, id)) continue
      if (typeof valor !== 'string' || valor.length > LIMITE) continue
      const def = defs.find((x) => x.id === id)
      // onde a área não pergunta o canal, um valor de fora entraria na conta sem aparecer
      if (!def && id === 'canal') continue
      if (def?.tipo === 'escolha' && !def.opcoes.some((o) => o.valor === valor)) continue
      ;(campos as Record<string, unknown>)[id] = valor
    }
  }
  if (Array.isArray(i)) {
    campos.itens = i.slice(0, MAXIMO_DE_ITENS).map((item) => {
      const limpo = { ...ITEM_VAZIO }
      if (typeof item !== 'object' || item === null) return limpo
      for (const chave of Object.keys(ITEM_VAZIO) as (keyof Item)[]) {
        const valor = (item as Record<string, unknown>)[chave]
        if (typeof valor === 'string' && valor.length <= LIMITE) limpo[chave] = valor
      }
      return limpo
    })
  }
  return campos
}
