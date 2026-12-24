// O mesmo caso com outros números, para a turma não copiar a resposta do colega.
//
// O sorteio parte de uma semente: o mesmo número dá sempre os mesmos valores,
// então a página recarregada e o telão do orientador mostram a mesma conta.
// Só mudam valores em reais e percentuais. Quantidades, tempos, pesos e o jeito
// de calcular ficam como no caso, porque são eles que ensinam o tema.
import { Decimal, UM } from '../core'
import { decimalBR, lerBR } from '../lib/numeros'
import { avisosDosDados } from '../simulacao/avisos'
import { type Campos, ehDiaria, type IdCampo, type Item } from '../simulacao/campos'
import { precoDosCampos, primeiraEtapaComErro } from '../simulacao/interpretar'
import { type Caso, casoPorId } from './casos'
import { avaliar, passosDoCaso } from './diagnostico'

/** Semente que cabe no endereço e se lê em voz alta: de 1 a 999.999. */
export const ehSemente = (v: unknown): v is number =>
  typeof v === 'number' && Number.isInteger(v) && v >= 1 && v <= 999_999

/** Lê a semente do endereço; qualquer outra coisa vale como "sem sorteio". */
export const lerSemente = (texto: string | undefined): number | undefined => {
  if (!texto || !/^\d{1,6}$/.test(texto)) return undefined
  const n = Number(texto)
  return ehSemente(n) ? n : undefined
}

/** Uma semente nova de quatro algarismos, diferente da atual. */
export function novaSemente(atual?: number, sortear: () => number = Math.random): number {
  for (;;) {
    const s = 1000 + Math.floor(sortear() * 9000)
    if (s !== atual) return s
  }
}

/** Mulberry32: pequeno, rápido e igual em todo navegador. */
function gerador(semente: number) {
  let a = semente >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
type Sorteio = () => number

const ler = (t: string) => new Decimal(lerBR(t) ?? 0)
const escrever = (v: Decimal) => decimalBR(v, 2)
const inteiro = (sorteio: Sorteio, de: number, ate: number) =>
  de + Math.floor(sorteio() * (ate - de + 1))

/** Valor redondo, como num enunciado: centavos só em valor pequeno. */
function redondo(v: Decimal, passoMinimo = 0.1): Decimal {
  const passo = v.greaterThanOrEqualTo(100)
    ? 5
    : v.greaterThanOrEqualTo(20)
      ? 1
      : v.greaterThanOrEqualTo(5)
        ? 0.5
        : 0.1
  const p = new Decimal(Math.max(passo, passoMinimo))
  return Decimal.max(p, v.dividedBy(p).round().times(p))
}

/** Entre 75% e 130% do valor do caso. */
const fator = (sorteio: Sorteio) => new Decimal(0.75 + sorteio() * 0.55).toDecimalPlaces(4)

const REAIS: IdCampo[] = [
  'preco_unitario',
  'impostos_compra',
  'embalagem',
  'material',
  'deslocamento',
  'marketplace_fixa',
  'frete_venda',
  'por_hospede',
  'do_quarto',
  'por_pessoa',
  'fixo_por_venda',
]
/** Do grupo inteiro: sorteados por participante. */
const DO_GRUPO: IdCampo[] = ['transporte', 'equipe', 'espaco']
/** Hora em reais inteiros: a conta com minutos já tem casas que bastem. */
const HORAS: IdCampo[] = ['valor_hora', 'hora_estrutura']
/** [campo, quanto pode subir ou descer, mínimo, máximo], em pontos percentuais */
const PERCENTUAIS: [IdCampo, number, number, number][] = [
  ['perda', 2, 1, 15],
  ['custo_fixo', 4, 5, 30],
  ['imposto', 2, 1, 15],
  ['cartao', 1, 1, 6],
  ['comissao', 2, 1, 15],
  ['marketplace', 3, 5, 30],
  ['lucro', 5, 8, 30],
]

function sortearCampos(c: Campos, sorteio: Sorteio): Campos {
  const novo: Campos = { ...c }
  const tem = (id: IdCampo) => c[id].trim() !== ''

  for (const id of REAIS)
    if (tem(id)) novo[id] = escrever(redondo(ler(c[id]).times(fator(sorteio))))
  for (const id of HORAS)
    if (tem(id)) novo[id] = escrever(redondo(ler(c[id]).times(fator(sorteio)), 1))
  for (const [id, varia, minimo, maximo] of PERCENTUAIS) {
    if (!tem(id)) continue
    const v = ler(c[id]).toNumber() + inteiro(sorteio, -varia, varia)
    novo[id] = String(Math.min(maximo, Math.max(minimo, Math.round(v))))
  }

  // frete do pedido: o custo por unidade fica em dezenas de centavos
  if (tem('frete_pedido') && tem('quantidade_comprada')) {
    const qtd = ler(c.quantidade_comprada)
    const porUnidade = redondo(ler(c.frete_pedido).dividedBy(qtd).times(fator(sorteio)))
    novo.frete_pedido = escrever(porUnidade.times(qtd))
  }

  // gastos do grupo: a parte de cada participante fica em valor redondo
  if (tem('participantes')) {
    const pessoas = ler(c.participantes)
    for (const id of DO_GRUPO) {
      if (!tem(id)) continue
      const cada = redondo(ler(c[id]).dividedBy(pessoas).times(fator(sorteio)))
      novo[id] = escrever(cada.times(pessoas))
    }
  }

  // gastos do mês divididos pelas diárias ou vagas: cada uma paga reais inteiros
  if (c.metodo_fixo === 'capacidade' && tem('custos_fixos_mes')) {
    const vendas = ehDiaria(c)
      ? ler(c.quartos).times(ler(c.dias_abertos)).times(ler(c.ocupacao)).dividedBy(100)
      : ler(c.saidas_mes).times(ler(c.participantes))
    if (vendas.greaterThan(0)) {
      const cada = ler(c.custos_fixos_mes).dividedBy(vendas).times(fator(sorteio))
      novo.custos_fixos_mes = escrever(redondo(cada, 1).times(vendas))
    }
  }

  // gastos do mês: faturamento redondo e custo fixo num percentual inteiro
  if (c.metodo_fixo === 'mes' && tem('custos_fixos_mes') && tem('faturamento_mes')) {
    const atual = ler(c.custos_fixos_mes).dividedBy(ler(c.faturamento_mes)).times(100).round()
    const pct = Math.min(35, Math.max(5, atual.toNumber() + inteiro(sorteio, -4, 4)))
    const faturamento = Decimal.max(
      10000,
      ler(c.faturamento_mes).times(fator(sorteio)).dividedBy(10000).round().times(10000),
    )
    novo.faturamento_mes = escrever(faturamento)
    novo.custos_fixos_mes = escrever(faturamento.times(pct).dividedBy(100))
  }

  // gastos do mês pela jornada: a hora da estrutura sai em reais inteiros
  if (c.metodo_fixo === 'hora_mes' && tem('custos_fixos_mes')) {
    const horas = ler(c.pessoas)
      .times(ler(c.horas_dia))
      .times(ler(c.dias_mes))
      .times(tem('aproveitamento') ? ler(c.aproveitamento).dividedBy(100) : UM)
    if (horas.greaterThan(0)) {
      const hora = ler(c.custos_fixos_mes).dividedBy(horas)
      novo.custos_fixos_mes = escrever(redondo(hora.times(fator(sorteio)), 1).times(horas))
    }
  }

  novo.itens = c.itens.map((i): Item =>
    i.preco ? { ...i, preco: escrever(redondo(ler(i.preco).times(fator(sorteio)))) } : i,
  )
  return novo
}

/**
 * Serve para o treino se dá preço sem aviso, se nenhum engano conhecido cai
 * no mesmo valor da resposta certa, e se o aluno que arredonda o custo no
 * caminho ainda acerta o preço. As mesmas regras que os casos prontos seguem.
 */
export function servePraTreino(caso: Pick<Caso, 'nicho' | 'campos'>): boolean {
  const { nicho, campos } = caso
  if (primeiraEtapaComErro(nicho, campos) !== -1) return false
  const r = precoDosCampos(nicho, campos)
  if (!r.ok || r.valor.avisos.length > 0) return false
  const ano = new Date().getFullYear()
  if (avisosDosDados(nicho, campos, ano, r.valor.memoria.precoAoCliente).length > 0) return false
  const passos = passosDoCaso(nicho, campos)
  for (const p of passos) {
    if (!avaliar(p, p.certo.toString().replace('.', ',')).certo) return false
    if (p.erros.some((e) => avaliar(p, e.valor.toFixed(4).replace('.', ',')).certo)) return false
  }
  const [custo, , divisor, preco] = passos
  const doAluno = custo!.certo.dividedBy(divisor!.certo).toFixed(2).replace('.', ',')
  return avaliar(preco!, doAluno).certo
}

const TENTATIVAS = 60

/** O caso com os números da semente. Sem semente, o caso como está na lista. */
export function casoSorteado(caso: Caso, semente: number | undefined): Caso {
  if (semente === undefined) return caso
  const sorteio = gerador(semente)
  for (let i = 0; i < TENTATIVAS; i++) {
    const campos = sortearCampos(caso.campos, sorteio)
    if (servePraTreino({ nicho: caso.nicho, campos })) {
      // no simulador e em Minhas simulações, dá para saber de qual sorteio veio
      return { ...caso, campos: { ...campos, produto: `${caso.titulo} nº ${semente}` }, semente }
    }
  }
  // nenhum sorteio serviu: os números do caso, que sempre servem, sem fingir sorteio
  return caso
}

/** Atalho para as telas: o caso da lista, já com os números da semente. */
export function casoDoTreino(id: string, semente?: number): Caso | undefined {
  const caso = casoPorId(id)
  return caso && casoSorteado(caso, semente)
}
