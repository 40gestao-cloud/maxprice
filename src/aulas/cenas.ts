// Cenas das aulas: as lojas e os negócios de exemplo desenhados, para a turma ver de quem se fala.
// Só formas e ícones, numa caixa de 400 × 300. A tela desenha em SVG e o PPTX
// em formas livres, então a cena abre editável no PowerPoint e no Canva.
// As cores são as da área (marca, média...), então a mesma cena serve a qualquer nicho.
import type { IconeAula } from './icones'

export type CorCena = 'marca' | 'escura' | 'media' | 'suave' | 'clara' | 'branco'
export type Forma =
  | { d: string; cor: CorCena }
  /** ícone das aulas, com o canto em (x, y) e `tam` de lado */
  | { icone: IconeAula; x: number; y: number; tam: number; cor: CorCena }

export const LARGURA_CENA = 400
export const ALTURA_CENA = 300

/** Retângulo, com cantos redondos quando `r` > 0. */
const ret = (x: number, y: number, w: number, h: number, r = 0): string =>
  r === 0
    ? `M${x},${y}H${x + w}V${y + h}H${x}Z`
    : `M${x + r},${y}H${x + w - r}A${r},${r},0,0,1,${x + w},${y + r}V${y + h - r}A${r},${r},0,0,1,${x + w - r},${y + h}H${x + r}A${r},${r},0,0,1,${x},${y + h - r}V${y + r}A${r},${r},0,0,1,${x + r},${y}Z`

const bola = (cx: number, cy: number, r: number): string =>
  `M${cx - r},${cy}A${r},${r},0,1,0,${cx + r},${cy}A${r},${r},0,1,0,${cx - r},${cy}Z`

/** Toldo listrado com a borda em ondas, de x = 40 a 360. */
function toldo(listra: CorCena): Forma[] {
  const formas: Forma[] = []
  for (let i = 0; i < 8; i++) {
    const x = 40 + i * 40
    const cor = i % 2 === 0 ? listra : 'branco'
    formas.push({ d: ret(x, 88, 40, 36), cor })
    // a onda de baixo: meia bola virada para baixo
    formas.push({ d: `M${x},124A20,20,0,0,0,${x + 40},124Z`, cor })
  }
  return formas
}

/** Fachada de loja: o produto na vitrine e a etiqueta de preço ao lado. */
function fachada(produto: IconeAula, listra: CorCena): Forma[] {
  return [
    { d: ret(10, 272, 380, 12, 6), cor: 'suave' },
    { d: ret(40, 84, 320, 190), cor: 'clara' },
    { d: ret(28, 40, 344, 48, 12), cor: 'escura' },
    { d: ret(150, 50, 100, 28, 8), cor: 'branco' },
    { icone: produto, x: 186, y: 50, tam: 28, cor: 'marca' },
    ...toldo(listra),
    // vitrine
    { d: ret(64, 160, 176, 104, 10), cor: 'branco' },
    { icone: produto, x: 96, y: 170, tam: 84, cor: 'marca' },
    { icone: 'etiqueta', x: 186, y: 176, tam: 42, cor: 'media' },
    // porta
    { d: ret(262, 160, 74, 114, 8), cor: 'marca' },
    { d: ret(274, 172, 50, 40, 6), cor: 'media' },
    { d: bola(322, 230, 6), cor: 'suave' },
  ]
}

const elipse = (cx: number, cy: number, rx: number, ry: number): string =>
  `M${cx - rx},${cy}A${rx},${ry},0,1,0,${cx + rx},${cy}A${rx},${ry},0,1,0,${cx - rx},${cy}Z`

/** Cozinha: o prato no balcão, panela na prateleira e o chapéu do chef. */
function cozinha(produto: IconeAula): Forma[] {
  return [
    { d: ret(10, 272, 380, 12, 6), cor: 'suave' },
    { d: ret(40, 36, 320, 190, 16), cor: 'clara' },
    { d: ret(64, 92, 132, 10, 5), cor: 'suave' },
    { icone: 'talheres', x: 72, y: 46, tam: 48, cor: 'media' },
    { icone: 'fruta', x: 140, y: 54, tam: 40, cor: 'media' },
    { icone: 'chapeu', x: 270, y: 52, tam: 60, cor: 'marca' },
    { icone: 'etiqueta', x: 286, y: 132, tam: 40, cor: 'media' },
    { d: ret(30, 204, 340, 70, 12), cor: 'marca' },
    { d: ret(22, 192, 356, 18, 9), cor: 'escura' },
    { d: elipse(200, 192, 92, 14), cor: 'branco' },
    { icone: produto, x: 152, y: 92, tam: 96, cor: 'marca' },
  ]
}

/** Salão: o espelho com o atendimento, a cadeira e o frasco na bancada. */
function salao(produto: IconeAula): Forma[] {
  return [
    { d: ret(10, 272, 380, 12, 6), cor: 'suave' },
    { d: ret(40, 30, 320, 244, 16), cor: 'clara' },
    { d: ret(122, 48, 156, 150, 48), cor: 'media' },
    { d: ret(134, 60, 132, 126, 38), cor: 'branco' },
    { icone: produto, x: 160, y: 82, tam: 80, cor: 'marca' },
    { d: ret(176, 196, 140, 14, 7), cor: 'escura' },
    { icone: 'frasco', x: 262, y: 150, tam: 46, cor: 'media' },
    { icone: 'cadeira', x: 40, y: 150, tam: 120, cor: 'marca' },
    { icone: 'tesoura', x: 296, y: 64, tam: 48, cor: 'suave' },
  ]
}

/** Mesa de trabalho: o serviço na tela, o relógio e a maleta. */
function mesa(produto: IconeAula): Forma[] {
  return [
    { d: ret(10, 272, 380, 12, 6), cor: 'suave' },
    { d: ret(40, 30, 320, 244, 16), cor: 'clara' },
    { icone: 'relogio', x: 284, y: 44, tam: 56, cor: 'media' },
    { d: ret(110, 64, 180, 124, 12), cor: 'escura' },
    { d: ret(122, 76, 156, 100, 6), cor: 'branco' },
    { icone: produto, x: 162, y: 88, tam: 76, cor: 'marca' },
    { d: ret(190, 188, 20, 16), cor: 'escura' },
    { d: ret(160, 202, 80, 10, 5), cor: 'escura' },
    { icone: 'lapis', x: 62, y: 172, tam: 40, cor: 'media' },
    { icone: 'maleta', x: 296, y: 166, tam: 46, cor: 'media' },
    { d: ret(40, 212, 320, 16, 8), cor: 'marca' },
    { d: ret(64, 228, 14, 44), cor: 'marca' },
    { d: ret(322, 228, 14, 44), cor: 'marca' },
  ]
}

/** Quarto da pousada: a janela para a serra, a cama arrumada, o café e o criado-mudo. */
function quarto(): Forma[] {
  return [
    { d: ret(10, 272, 380, 12, 6), cor: 'suave' },
    { d: ret(40, 30, 320, 244, 16), cor: 'clara' },
    // janela
    { d: ret(66, 50, 116, 92, 12), cor: 'media' },
    { d: ret(76, 60, 96, 72, 6), cor: 'branco' },
    { icone: 'trilha', x: 88, y: 58, tam: 74, cor: 'suave' },
    // quadro com o horário do café
    { d: ret(226, 54, 100, 66, 10), cor: 'branco' },
    { icone: 'cafe', x: 252, y: 62, tam: 50, cor: 'media' },
    // tapete, cama e criado-mudo com a luminária
    { d: elipse(168, 262, 128, 12), cor: 'suave' },
    { icone: 'cama', x: 62, y: 112, tam: 172, cor: 'marca' },
    { d: ret(268, 206, 64, 62, 8), cor: 'marca' },
    { d: ret(278, 218, 44, 16, 4), cor: 'media' },
    { d: ret(296, 178, 8, 28), cor: 'escura' },
    { d: 'M284,148H316L328,180H272Z', cor: 'media' },
  ]
}

/** A trilha: serra ao fundo, a van parada e a placa com o lugar. */
function passeio(): Forma[] {
  return [
    { d: ret(10, 272, 380, 12, 6), cor: 'suave' },
    { d: ret(40, 30, 320, 244, 16), cor: 'clara' },
    { d: bola(294, 78, 24), cor: 'branco' },
    {
      d: 'M40,214L124,92L176,166L222,110L360,236V258A16,16,0,0,1,344,274H56A16,16,0,0,1,40,258Z',
      cor: 'suave',
    },
    { d: 'M124,92L148,126L132,134L118,122L104,130L98,130Z', cor: 'branco' },
    {
      d: 'M40,240C120,206,240,212,360,240V258A16,16,0,0,1,344,274H56A16,16,0,0,1,40,258Z',
      cor: 'media',
    },
    { icone: 'van', x: 66, y: 142, tam: 148, cor: 'marca' },
    // placa do caminho
    { d: ret(284, 158, 12, 108, 4), cor: 'escura' },
    {
      d: 'M250,132H326L346,154L326,176H250A8,8,0,0,1,242,168V140A8,8,0,0,1,250,132Z',
      cor: 'escura',
    },
    { icone: 'pessoas', x: 266, y: 134, tam: 40, cor: 'branco' },
  ]
}

/** O jantar com show: bandeirolas, palco com microfone e a mesa posta. */
function festa(): Forma[] {
  const bandeiras: Forma[] = []
  const cores: CorCena[] = ['media', 'marca', 'suave']
  for (let i = 0; i < 9; i++) {
    const x = 50 + i * 34
    bandeiras.push({ d: `M${x},44H${x + 28}V82L${x + 14},70L${x},82Z`, cor: cores[i % 3]! })
  }
  return [
    { d: ret(10, 272, 380, 12, 6), cor: 'suave' },
    { d: ret(40, 30, 320, 244, 16), cor: 'clara' },
    { d: ret(40, 38, 320, 6), cor: 'escura' },
    ...bandeiras,
    // palco
    { d: elipse(142, 214, 78, 10), cor: 'branco' },
    { icone: 'microfone', x: 82, y: 94, tam: 120, cor: 'marca' },
    { d: ret(56, 216, 172, 18, 6), cor: 'escura' },
    { d: ret(66, 234, 152, 38), cor: 'marca' },
    // mesa posta
    { icone: 'talheres', x: 266, y: 128, tam: 58, cor: 'media' },
    { d: elipse(296, 200, 56, 12), cor: 'branco' },
    { d: 'M240,200H352L340,238H252Z', cor: 'media' },
    { d: ret(290, 238, 12, 34), cor: 'escura' },
  ]
}

export const CENAS = {
  supermax: fachada('cesta', 'media'),
  maxlook: fachada('camiseta', 'suave'),
  techmax: fachada('som', 'marca'),
  hamburguer: cozinha('hamburguer'),
  brigadeiro: cozinha('doce'),
  lasanha: cozinha('panela'),
  hidratacao: salao('gota'),
  barba: salao('barbearia'),
  limpeza_de_pele: salao('flor'),
  instalacao: mesa('ferramenta'),
  aula_particular: mesa('aula'),
  logotipo: mesa('pincel'),
  diaria: quarto(),
  trilha: passeio(),
  jantar: festa(),
} satisfies Record<string, Forma[]>

export type NomeCena = keyof typeof CENAS
