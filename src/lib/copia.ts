// Cópia de segurança em arquivo: leva as simulações e o placar do Treinar para
// outro aparelho, ou guarda antes de limpar o navegador. Nada sai do aparelho
// sem a pessoa baixar o arquivo; e o que entra é conferido campo a campo.
import { ehNicho } from '../simulacao/nichos'
import { dataDeFora, ehCodigoDeDesafio, LIMITE_DO_ENUNCIADO, limparCampos } from './compartilhar'
import { type Simulacao, VISITANTE } from './simulacoes'
import { limparProgresso, type Progresso } from './treino'

const APP = 'maxprice'
const VERSAO = 1
/** Bem mais que uma turma inteira cabe aqui; acima disso não é cópia do app. */
export const TAMANHO_MAXIMO = 5 * 1024 * 1024
const MAXIMO_DE_SIMULACOES = 2000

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
  const autor = texto(typeof s.autor === 'string' ? s.autor.trim() : undefined, 60)
  if (autor) lida.autor = autor
  const feitaEm = dataDeFora(s.feitaEm)
  if (feitaEm) lida.feitaEm = feitaEm
  const base = texto(s.base, 100)
  if (base) lida.base = base
  if (ehCodigoDeDesafio(s.desafio)) lida.desafio = s.desafio
  if (s.gabarito === true && lida.desafio && !lida.autor) lida.gabarito = true
  const enunciado = texto(s.enunciado, LIMITE_DO_ENUNCIADO)
  if (enunciado) lida.enunciado = enunciado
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
  const lidas = a.simulacoes.slice(0, MAXIMO_DE_SIMULACOES).map(lerSimulacao)
  const simulacoes = lidas.filter((s): s is Simulacao => s !== null)
  return {
    simulacoes,
    treino: limparProgresso(a.treino),
    ignoradas: a.simulacoes.length - simulacoes.length,
  }
}
