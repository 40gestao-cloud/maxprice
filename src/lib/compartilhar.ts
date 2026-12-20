// Leva a simulação do aluno ao professor sem login: um resumo em texto e um
// link que abre a mesma conta em outro aparelho. Os dados vão no # do endereço,
// que o navegador nunca manda ao servidor.
import { partesDe } from '../componentes/partesDoPreco'
import type { Memoria } from '../core'
import { type Campos, camposIniciais, type Item, ITEM_VAZIO } from '../simulacao/campos'
import { NICHOS, type Nicho } from '../simulacao/nichos'
import { porcento, reais } from './numeros'

/** Só o que foi mudado: o link fica curto o bastante para o WhatsApp. */
type Pacote = { v: 1; n?: string; c: Partial<Record<string, string>>; i?: Item[] }

const paraBase64Url = (texto: string) => {
  const bytes = new TextEncoder().encode(texto)
  let binario = ''
  for (const b of bytes) binario += String.fromCharCode(b)
  return btoa(binario).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '')
}

const deBase64Url = (texto: string) => {
  const binario = atob(texto.replaceAll('-', '+').replaceAll('_', '/'))
  return new TextDecoder().decode(Uint8Array.from(binario, (c) => c.charCodeAt(0)))
}

export function empacotar(nicho: Nicho, campos: Campos, autor = ''): string {
  const inicial = camposIniciais(nicho)
  const c: Pacote['c'] = {}
  for (const [id, valor] of Object.entries(campos)) {
    if (id === 'itens' || typeof valor !== 'string') continue
    if (valor !== inicial[id as keyof Campos]) c[id] = valor
  }
  const pacote: Pacote = { v: 1, c }
  const nome = autor.trim()
  if (nome) pacote.n = nome
  const itens = campos.itens.filter((i) => i.nome.trim() || i.preco.trim())
  if (itens.length > 0) pacote.i = itens
  return paraBase64Url(JSON.stringify(pacote))
}

const LIMITE = 200

/**
 * Dados vindos de fora (link ou arquivo): aceita só campos conhecidos, em texto
 * e curtos. O que não serve fica com o valor inicial.
 */
export function limparCampos(nicho: Nicho, c: unknown, i: unknown): Campos {
  const campos = camposIniciais(nicho)
  if (typeof c === 'object' && c !== null) {
    for (const [id, valor] of Object.entries(c)) {
      if (id === 'itens' || !Object.hasOwn(campos, id)) continue
      if (typeof valor !== 'string' || valor.length > LIMITE) continue
      ;(campos as Record<string, unknown>)[id] = valor
    }
  }
  if (Array.isArray(i)) {
    campos.itens = i.slice(0, 60).map((item) => {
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

/** Lê um pacote vindo de um link. */
export function desempacotar(
  nicho: Nicho,
  texto: string,
): { campos: Campos; autor: string } | null {
  let pacote: unknown
  try {
    pacote = JSON.parse(deBase64Url(texto))
  } catch {
    return null
  }
  if (typeof pacote !== 'object' || pacote === null) return null
  const { v, n, c, i } = pacote as Partial<Pacote>
  if (v !== 1 || typeof c !== 'object' || c === null) return null
  const campos = limparCampos(nicho, c, i)
  const autor = typeof n === 'string' ? n.trim().slice(0, 60) : ''
  return { campos, autor }
}

export const linkDaSimulacao = (nicho: Nicho, campos: Campos, autor = '') =>
  `${window.location.origin}/#/abrir/${nicho}/${empacotar(nicho, campos, autor)}`

/** Mesmo link, mesma simulação: abrir duas vezes não cria duas. */
export function idDoPacote(nicho: Nicho, pacote: string): string {
  let h1 = 0x811c9dc5
  let h2 = 0x01000193
  for (const ch of `${nicho}/${pacote}`) {
    const c = ch.codePointAt(0) ?? 0
    h1 = Math.imul(h1 ^ c, 0x01000193)
    h2 = Math.imul(h2 ^ c, 0x5bd1e995)
  }
  const hex = (x: number) => (x >>> 0).toString(16).padStart(8, '0')
  return `recebida-${hex(h1)}${hex(h2)}`
}

/** O texto que vai junto do link: dá para corrigir só lendo, sem abrir. */
export function resumoDaSimulacao(nicho: Nicho, campos: Campos, m: Memoria, autor = ''): string {
  const nome = campos.produto.trim() || 'Simulação'
  const linhas = [
    `*${nome}* (${NICHOS[nicho].nome}), no MaxPrice`,
    autor.trim() ? `Feita por ${autor.trim()}` : '',
    '',
    `Preço de venda: *${reais(m.precoAoCliente)}*`,
  ]
  for (const p of partesDe(m)) {
    if (p.parte !== 'lucro' && p.valor.isZero()) continue
    linhas.push(`${p.nome}: ${reais(p.valor)} (${porcento(p.fracao, 1)})`)
  }
  if (!m.impostoPorFora.isZero()) {
    linhas.push(`Imposto somado por fora: ${reais(m.impostoPorFora)}`)
  }
  linhas.push(`Margem de lucro: ${porcento(m.margemLucro, 1)} sobre o preço`)
  return linhas.filter((l, i) => l !== '' || i === 2).join('\n')
}
