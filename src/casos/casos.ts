// Casos prontos, disponíveis offline. Empresas fictícias do ecossistema Max.
// Os preços esperados estão em casos.test.ts, calculados fora do motor.
// Imposto sempre como percentual didático: não são alíquotas oficiais.
//
// Ao criar um caso, evite percentuais que somem 50%: o divisor também seria 0,50
// e quem confunde os dois acertaria por coincidência. O teste confere isso.
import { type Campos, camposIniciais, type Item, ITEM_VAZIO } from '../simulacao/campos'
import type { Nicho } from '../simulacao/nichos'

export type Caso = {
  id: string
  nicho: Nicho
  titulo: string
  /** o que o caso ensina, em poucas palavras */
  tema: string
  enunciado: string
  campos: Campos
  /** de onde vieram os números, quando foram sorteados (ver variar.ts) */
  semente?: number
}

type Dados = Partial<Omit<Campos, 'itens'>> & { itens?: Partial<Item>[] }
const caso = (
  nicho: Nicho,
  id: string,
  [titulo, tema]: [string, string],
  enunciado: string,
  { itens = [], ...dados }: Dados,
): Caso => ({
  id,
  nicho,
  titulo,
  tema,
  enunciado,
  campos: {
    ...camposIniciais(nicho),
    produto: titulo,
    mao_metodo: 'hora', // a hora vem pronta no enunciado
    ...dados,
    itens: itens.map((i) => ({ ...ITEM_VAZIO, ...i })),
  },
})

export const CASOS: Caso[] = [
  caso(
    'comercio_varejo',
    'cafe',
    ['Café 500 g', 'Frete do pedido'],
    'O SuperMax recebeu um pedido de café e precisa colocar o preço na gôndola.',
    {
      quantidade_comprada: '40',
      preco_unitario: '12,00',
      frete_pedido: '80,00',
      custos_fixos_mes: '45.000,00',
      faturamento_mes: '180.000,00',
      imposto: '6',
      cartao: '2',
      lucro: '15',
    },
  ),
  caso(
    'comercio_varejo',
    'vestido',
    ['Vestido midi', 'Perdas e comissão'],
    'A MaxLook comprou vestidos para a vitrine. Parte das peças costuma chegar com defeito.',
    {
      quantidade_comprada: '20',
      preco_unitario: '70,00',
      frete_pedido: '100,00',
      embalagem: '3,00',
      perda: '4',
      metodo_fixo: 'percentual',
      custo_fixo: '22',
      imposto: '8',
      cartao: '3',
      comissao: '5',
      lucro: '20',
    },
  ),
  caso(
    'comercio_varejo',
    'fone',
    ['Fone sem fio', 'Marketplace'],
    'A TechMax vai vender fones por um marketplace, que cobra comissão e taxa por venda.',
    {
      quantidade_comprada: '50',
      preco_unitario: '64,00',
      frete_pedido: '150,00',
      embalagem: '2,00',
      metodo_fixo: 'percentual',
      custo_fixo: '12',
      imposto: '6',
      canal: 'marketplace',
      marketplace: '16',
      marketplace_fixa: '6,00',
      lucro: '14',
    },
  ),
  caso(
    'gastronomia_alimentacao',
    'batata',
    ['Batata rústica', 'Fator de correção'],
    'O MaxChef quer vender batata rústica em porções. A batata perde peso ao ser limpa.',
    {
      itens: [
        { nome: 'Batata', preco: '6,00', bruto: '1.250', liquido: '1.000' },
        { nome: 'Óleo', preco: '8,00', unidade: 'l', bruto: '100' },
        { nome: 'Temperos', preco: '40,00', bruto: '10' },
      ],
      rendimento: '4',
      embalagem: '0,60',
      minutos: '20',
      valor_hora: '18,00',
      metodo_fixo: 'percentual',
      custo_fixo: '20',
      imposto: '4',
      cartao: '3',
      lucro: '18',
    },
  ),
  caso(
    'gastronomia_alimentacao',
    'bolo',
    ['Fatia de bolo de cenoura', 'Rendimento da receita'],
    'A confeitaria do MaxChef corta cada bolo em fatias e vende no balcão.',
    {
      itens: [
        { nome: 'Farinha', preco: '5,00', bruto: '300' },
        { nome: 'Cenoura', preco: '6,00', bruto: '300' },
        { nome: 'Ovos', preco: '0,80', unidade: 'un', bruto: '4' },
        { nome: 'Chocolate', preco: '48,00', bruto: '200' },
        { nome: 'Açúcar', preco: '4,50', bruto: '400' },
      ],
      rendimento: '12',
      embalagem: '0,50',
      minutos: '60',
      valor_hora: '15,00',
      metodo_fixo: 'percentual',
      custo_fixo: '18',
      imposto: '6',
      cartao: '3',
      lucro: '20',
    },
  ),
  caso(
    'gastronomia_alimentacao',
    'executivo',
    ['Prato executivo', 'Aplicativo de entrega'],
    'O MaxChef vai vender o prato do almoço por um aplicativo de entrega.',
    {
      itens: [
        { nome: 'Frango', preco: '22,00', bruto: '240', liquido: '200' },
        { nome: 'Arroz', preco: '6,00', bruto: '80' },
        { nome: 'Legumes', preco: '8,00', bruto: '150', liquido: '120' },
      ],
      rendimento: '1',
      embalagem: '1,50',
      minutos: '10',
      valor_hora: '18,00',
      metodo_fixo: 'percentual',
      custo_fixo: '15',
      imposto: '4',
      canal: 'marketplace',
      marketplace: '23',
      marketplace_fixa: '1,00',
      lucro: '14',
    },
  ),
  caso(
    'beleza_estetica',
    'corte',
    ['Corte masculino', 'Hora da estrutura'],
    'A barbearia do MaxStudio quer saber quanto cobrar por um corte com finalização.',
    {
      itens: [{ nome: 'Pomada', preco: '40,00', embalagem: '100', usada: '5' }],
      minutos: '30',
      valor_hora: '24,00',
      metodo_fixo: 'hora',
      hora_estrutura: '18,00',
      imposto: '6',
      cartao: '3',
      lucro: '21',
    },
  ),
  caso(
    'beleza_estetica',
    'coloracao',
    ['Coloração completa', 'Pausa e aproveitamento'],
    'O salão do MaxStudio faz coloração. Enquanto a tinta age, a profissional atende outra cliente. Nem toda a jornada da equipe vira atendimento.',
    {
      itens: [
        { nome: 'Tinta', preco: '36,00', embalagem: '60', usada: '60' },
        { nome: 'Oxidante', preco: '20,00', embalagem: '900', usada: '90' },
        { nome: 'Xampu', preco: '45,00', embalagem: '1.000', usada: '30' },
      ],
      minutos: '120',
      minutos_pausa: '30',
      valor_hora: '22,00',
      custos_fixos_mes: '4.400,00',
      pessoas: '2',
      horas_dia: '8',
      dias_mes: '22',
      aproveitamento: '62,5',
      imposto: '6',
      cartao: '4',
      comissao: '10',
      lucro: '18',
    },
  ),
  caso(
    'beleza_estetica',
    'manicure',
    ['Manicure', 'MEI'],
    'Uma manicure que é MEI atende por conta própria, em uma sala alugada do MaxStudio.',
    {
      itens: [
        { nome: 'Esmalte', preco: '8,00', embalagem: '8', usada: '1' },
        { nome: 'Kit descartável', preco: '60,00', embalagem: '50', usada: '1' },
      ],
      minutos: '45',
      valor_hora: '16,00',
      metodo_fixo: 'hora',
      hora_estrutura: '12,00',
      regime: 'mei',
      cartao: '3',
      lucro: '17',
    },
  ),
  caso(
    'gestao_servicos',
    'computador',
    ['Manutenção de computador', 'Material e estrutura'],
    'Um técnico do Max Group vai limpar e reparar um computador.',
    {
      horas: '2',
      valor_hora: '30,00',
      material: '15,00',
      metodo_fixo: 'hora',
      hora_estrutura: '20,00',
      imposto: '6',
      cartao: '3',
      lucro: '20',
    },
  ),
  caso(
    'gestao_servicos',
    'consultoria',
    ['Consultoria de processos', 'Jornada e deslocamento'],
    'Um consultor do Max Group vai passar uma proposta para organizar o estoque de um cliente.',
    {
      horas: '10',
      valor_hora: '45,00',
      deslocamento: '60,00',
      custos_fixos_mes: '6.000,00',
      pessoas: '1',
      horas_dia: '8',
      dias_mes: '20',
      aproveitamento: '75',
      imposto: '10',
      lucro: '25',
    },
  ),
  caso(
    'gestao_servicos',
    'treinamento',
    ['Treinamento de vendas', 'Comissão e material'],
    'O Max Group vai treinar a equipe de uma loja, com apostila para os participantes.',
    {
      horas: '8',
      valor_hora: '40,00',
      material: '90,00',
      deslocamento: '50,00',
      metodo_fixo: 'hora',
      hora_estrutura: '25,00',
      imposto: '8',
      comissao: '5',
      lucro: '27',
    },
  ),
]

export const casoPorId = (id: string) => CASOS.find((c) => c.id === id)
export const casosDoNicho = (n: Nicho) => CASOS.filter((c) => c.nicho === n)
