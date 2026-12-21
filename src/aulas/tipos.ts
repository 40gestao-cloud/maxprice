// Uma aula é só conteúdo. A tela (telas/Aula.tsx) e o PPTX (design/aulas/gerar-pptx.mjs)
// desenham a mesma lista, então um nunca diz diferente do outro.
import type { NomeCena } from './cenas'
import type { IconeAula } from './icones'

type Parte = 'custo' | 'taxas' | 'custo_fixo' | 'lucro'

export type Termo = { nome: string; valor: string }
/** a ÷ b = resultado, em blocos. */
export type Formula = { a: Termo; sinal: '÷' | '×' | '+'; b: Termo; resultado: Termo }
export type Linha = { rotulo: string; valor: string }
/**
 * Uma dúvida que a turma sempre tem. Na tela, o cartão ganha "Clique aqui" e abre a
 * explicação; no PPTX, ela vai para as anotações do docente.
 */
export type Duvida = { pergunta: string; resposta: string[] }
export type Cartao = {
  icone: IconeAula
  titulo: string
  texto: string
  /** a loja desenhada no lugar do ícone */
  cena?: NomeCena
}
export type Lado = {
  titulo: string
  /** certo e errado ganham marca; sem isto, os dois lados valem igual */
  marca?: 'certo' | 'errado'
  linhas: Linha[]
  total: Linha
  duvida?: Duvida
}

type Base = {
  icone: IconeAula
  titulo: string
  texto?: string
  /** a frase que o aluno precisa levar */
  lembre?: string
  /** a que parte do roteiro pertence */
  parte?: string
  /** roteiro do docente; vai para as anotações do PPTX */
  notas: string
}

export type Slide = Base &
  (
    | { tipo: 'capa'; destaque: string }
    /** abre uma parte do roteiro: o número sai da ordem do roteiro, os ícones rodeiam o principal */
    | { tipo: 'abertura'; parte: string; icones: [IconeAula, IconeAula, IconeAula] }
    | { tipo: 'partes'; partes: (Linha & { parte: Parte; percentual: number })[] }
    | { tipo: 'conta'; linhas: Linha[]; total: Linha; formula?: Formula }
    | { tipo: 'cartoes'; cartoes: Cartao[]; formula?: Formula }
    | {
        tipo: 'classificar'
        opcoes: [string, string, string]
        itens: { nome: string; resposta: 0 | 1 | 2; icone?: IconeAula }[]
      }
    /** cada parte leva ao primeiro slide que tem o mesmo nome em `parte` */
    | { tipo: 'roteiro'; partes: Cartao[] }
    | { tipo: 'conceito'; definicao: string; exemplos: Cartao[] }
    | {
        tipo: 'quadro'
        colunas: [string, string, string]
        linhas: {
          rotulo: string
          valores: [string, string, string]
          destaque?: 'total' | 'lucro'
        }[]
      }
    /** a turma resolve antes; no PPTX a resposta vem no slide seguinte */
    | {
        tipo: 'desafio'
        dados: Linha[]
        pergunta: string
        resposta: { linhas: Linha[]; total: Linha }
      }
    | { tipo: 'passos'; passos: (Linha & { duvida?: Duvida })[]; formula: Formula }
    | { tipo: 'comparar'; lados: [Lado, Lado] }
    | {
        tipo: 'tabela'
        colunas: [string, string, string]
        linhas: { celulas: [string, string, string]; situacao?: 'lucro' | 'zero' | 'prejuizo' }[]
      }
    | { tipo: 'fim'; resumo: string[] }
  )

export type Aula = {
  nicho: 'comercio_varejo' | 'gastronomia_alimentacao' | 'beleza_estetica' | 'gestao_servicos'
  titulo: string
  /** em public/aulas */
  arquivo: string
  slides: Slide[]
}
