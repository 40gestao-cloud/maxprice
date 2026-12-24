// Cópia de segurança em arquivo: leva as simulações e o placar do Treinar para
// outro aparelho, ou guarda antes de limpar o navegador. Nada sai do aparelho
// sem a pessoa baixar o arquivo; e o que entra é conferido campo a campo.
import { ehNicho } from '../simulacao/nichos'
import { limparCampos } from './limpar'
import { type Simulacao, VISITANTE } from './simulacoes'
import { limparProgresso, type Progresso } from './treino'

const APP = 'maxprice'
const VERSAO = 1
/** Cabem milhares de simulações. Baixar respeita o mesmo limite de abrir. */
export const TAMANHO_MAXIMO = 20 * 1024 * 1024

type Arquivo = {
  app: typeof APP
  versao: typeof VERSAO
  feitaEm: number
  simulacoes: Omit<Simulacao, 'dono'>[]
  treino: Progresso
}

export function gerarCopia(simulacoes: Simulacao[], treino: Progresso, agora = Date.now()) {
  const arquivo: Arquivo = {
    app: APP,
    versao: VERSAO,
    feitaEm: agora,
    simulacoes: simulacoes.map(({ dono: _dono, ...resto }) => resto),
    treino,
  }
  return JSON.stringify(arquivo)
}

export const nomeDoArquivo = (agora = new Date()) =>
  `maxprice-copia-${agora.getFullYear()}-${String(agora.getMonth() + 1).padStart(2, '0')}-${String(agora.getDate()).padStart(2, '0')}.json`

const texto = (v: unknown, maximo: number) =>
  typeof v === 'string' && v.length > 0 && v.length <= maximo ? v : undefined
const data = (v: unknown) =>
  typeof v === 'number' && Number.isFinite(v) && v > 0 && v < 8.64e15 ? v : undefined

function lerSimulacao(bruta: unknown): Simulacao | null {
  if (typeof bruta !== 'object' || bruta === null) return null
  const s = bruta as Record<string, unknown>
  const id = texto(s.id, 100)
  // o id vira parte do endereço: só letras, números, hífen e sublinhado
  if (!id || !/^[\w-]+$/.test(id) || !ehNicho(s.nicho as string)) return null
  const nicho = s.nicho as Simulacao['nicho']
  const campos = s.campos as Record<string, unknown> | undefined
  const criadaEm = data(s.criadaEm) ?? Date.now()
  const lida: Simulacao = {
    id,
    dono: VISITANTE,
    nicho,
    campos: limparCampos(nicho, campos, campos?.itens),
    criadaEm,
    atualizadaEm: data(s.atualizadaEm) ?? criadaEm,
  }
  const base = texto(s.base, 100)
  if (base) lida.base = base
  return lida
}

export type CopiaLida = { simulacoes: Simulacao[]; treino: Progresso; ignoradas: number }

/** null quando o arquivo não é uma cópia do MaxPrice. */
export function lerCopia(conteudo: string): CopiaLida | null {
  if (conteudo.length > TAMANHO_MAXIMO) return null
  let bruto: unknown
  try {
    bruto = JSON.parse(conteudo)
  } catch {
    return null
  }
  if (typeof bruto !== 'object' || bruto === null) return null
  const a = bruto as Partial<Arquivo>
  if (a.app !== APP || a.versao !== VERSAO || !Array.isArray(a.simulacoes)) return null
  const lidas = a.simulacoes.map(lerSimulacao)
  const simulacoes = lidas.filter((s): s is Simulacao => s !== null)
  return {
    simulacoes,
    treino: limparProgresso(a.treino),
    ignoradas: a.simulacoes.length - simulacoes.length,
  }
}

type Resumo = {
  trazidas: number
  jaEstavam: number
  ignoradas: number
  /** casos do Treinar que melhoraram, e se a cópia trazia algum */
  casos: number
  temPlacar: boolean
  placarFalhou: boolean
}

/** O que dizer depois de abrir a cópia: as simulações e o Treinar, cada um na sua frase. */
export function recadoDaCopia(r: Resumo): string {
  const frases: string[] = []
  if (r.trazidas + r.jaEstavam + r.ignoradas > 0) {
    const partes = [r.trazidas === 1 ? '1 simulação trazida' : `${r.trazidas} simulações trazidas`]
    if (r.jaEstavam > 0) {
      partes.push(`${r.jaEstavam} já ${r.jaEstavam === 1 ? 'estava' : 'estavam'} aqui`)
    }
    if (r.ignoradas > 0) {
      partes.push(`${r.ignoradas} com defeito ${r.ignoradas === 1 ? 'ficou' : 'ficaram'} de fora`)
    }
    frases.push(`${partes.join(', ')}.`)
  }
  if (r.placarFalhou) {
    frases.push('Este navegador não deixou guardar o progresso do Treinar.')
  } else if (r.casos > 0) {
    frases.push(`Treinar: ${r.casos === 1 ? '1 caso atualizado' : `${r.casos} casos atualizados`}.`)
  } else if (r.temPlacar && frases.length === 0) {
    frases.push('O progresso do Treinar desta cópia já estava aqui.')
  }
  return frases.join(' ') || 'Esta cópia está vazia.'
}
