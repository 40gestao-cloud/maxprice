export const NICHOS = {
  comercio_varejo: {
    nome: 'Comércio',
    exemplo: 'Mercado, moda, tecnologia',
    custo: 'Custo por unidade',
    /** o documento que a área usa no trabalho */
    documento: 'Pedido de compra',
    etapas: ['Compra', 'Custo fixo', 'Venda', 'Lucro'],
  },
  gastronomia_alimentacao: {
    nome: 'Gastronomia',
    exemplo: 'Confeitaria, restaurante',
    custo: 'Custo por porção',
    documento: 'Ficha técnica',
    etapas: ['Receita', 'Custo fixo', 'Venda', 'Lucro'],
  },
  beleza_estetica: {
    nome: 'Beleza',
    exemplo: 'Salão, barbearia, estética',
    custo: 'Custo do atendimento',
    documento: 'Ficha de atendimento',
    etapas: ['Atendimento', 'Custo fixo', 'Venda', 'Lucro'],
  },
  gestao_servicos: {
    nome: 'Serviços',
    exemplo: 'TI, design, manutenção',
    custo: 'Custo do serviço',
    documento: 'Ordem de serviço',
    etapas: ['Serviço', 'Custo fixo', 'Venda', 'Lucro'],
  },
  turismo_eventos: {
    nome: 'Turismo e Eventos',
    exemplo: 'Pousada, passeio, festa',
    custo: 'Custo por venda',
    documento: 'Ficha de reserva',
    etapas: ['Reserva', 'Custo fixo', 'Venda', 'Lucro'],
  },
} as const

export type Nicho = keyof typeof NICHOS
export const IDS_NICHOS = Object.keys(NICHOS) as Nicho[]
export const ehNicho = (t: string | undefined): t is Nicho => IDS_NICHOS.includes(t as Nicho)

/** Nichos que cobram por tempo: o custo fixo entra pela hora da estrutura. */
export const cobraPorHora = (n: Nicho) => n === 'beleza_estetica' || n === 'gestao_servicos'
/** Nichos em que o custo fixo entra em reais, e não como percentual do preço. */
export const fixoEmReais = (n: Nicho) => cobraPorHora(n) || n === 'turismo_eventos'
/** Nichos em que quem vende pode pagar a entrega. */
export const temEntrega = (n: Nicho) => n === 'comercio_varejo' || n === 'gastronomia_alimentacao'
/** Nichos com lista de insumos ou produtos. */
export const temItens = (n: Nicho) => n === 'gastronomia_alimentacao' || n === 'beleza_estetica'
