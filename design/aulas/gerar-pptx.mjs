// Desenha em PPTX o mesmo conteúdo que o app mostra na tela (src/aulas).
// Só formas, textos e tabelas de verdade: abre editável no PowerPoint e no Canva.
// Uso: node design/aulas/gerar-pptx.mjs   (ver LEIAME.md)
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'

import pptxgen from 'pptxgenjs'
import svgpath from 'svgpath'

import { AULA_BELEZA } from '../../src/aulas/beleza.ts'
import { ALTURA_CENA, CENAS, LARGURA_CENA } from '../../src/aulas/cenas.ts'
import { AULA_COMERCIO } from '../../src/aulas/comercio.ts'
import { AULA_GASTRONOMIA } from '../../src/aulas/gastronomia.ts'
import { ICONES_AULA } from '../../src/aulas/icones.ts'
import { numeroDaParte } from '../../src/aulas/roteiro.ts'
import { AULA_SERVICOS } from '../../src/aulas/servicos.ts'

const AULAS = [AULA_COMERCIO, AULA_GASTRONOMIA, AULA_BELEZA, AULA_SERVICOS]

// as medidas são as da tela, 1280 × 720, em um slide de 20 × 11,25 polegadas
const P = 64
const pt = (px) => Math.round(px * 1.125)
const ERRO = 'B3261E'
const LUCRO = 'FFCC00'
const LUCRO_BASE = 'C9A100'
const TINTA = '14262B'
const LINHA = 'B9C9CE'
const FUNDO = 'EEF3F4'
/** no PPTX não dá para tocar nos cartões */
const SEM_TOQUE = {
  classificar: 'Custo, impostos e taxas ou custo fixo?',
  roteiro: 'Seis partes, com exemplos e exercícios',
}
const BRANCO = 'FFFFFF'

/** As cores da área saem do próprio CSS do app. */
function coresDe(nicho) {
  const css = readFileSync('src/index.css', 'utf8')
  const bloco =
    nicho === 'comercio_varejo' ? css : css.slice(css.indexOf(`[data-nicho='${nicho}']`))
  const cor = (nome) => {
    const achado = bloco.match(new RegExp(`--color-${nome}: #([0-9a-f]{6});`))
    if (!achado) throw new Error(`Cor ${nome} não encontrada em src/index.css`)
    return achado[1].toUpperCase()
  }
  return {
    marca: cor('marca'),
    escura: cor('marca-escura'),
    clara: cor('marca-clara'),
    media: cor('marca-media'),
    suave: cor('marca-suave'),
  }
}

/** O roteiro do docente e, embaixo, as dúvidas que no app abrem com "Clique aqui". */
function notasDoSlide(slide) {
  const duvidas = [...(slide.passos ?? []), ...(slide.lados ?? [])]
    .map((c) => c.duvida)
    .filter(Boolean)
  if (duvidas.length === 0) return slide.notas
  const lista = duvidas.map((d) => `• ${d.pergunta}\n${d.resposta.join(' ')}`).join('\n\n')
  return `${slide.notas}\n\nDúvidas comuns (no app, o aluno abre com "Clique aqui"):\n\n${lista}`
}

function desenhar(aula) {
  const C = coresDe(aula.nicho)
  // o que sai do preço é vermelho, como na tela (src/index.css)
  const CORES = { custo: ERRO, taxas: 'E8776D', custo_fixo: 'F6B8B2', lucro: LUCRO }
  const pres = new pptxgen()
  pres.defineLayout({ name: 'AULA', width: 20, height: 11.25 })
  pres.layout = 'AULA'
  pres.title = aula.titulo
  pres.author = 'MaxPrice'
  pres.company = 'MaxPrice'
  let s

  // ---------- primitivas ----------
  const T = (texto, x, y, w, h, o = {}) =>
    s.addText(texto, {
      x: x / P,
      y: y / P,
      w: w / P,
      h: h / P,
      fontFace: o.leve ? 'Montserrat' : 'Montserrat Bold',
      bold: !o.leve,
      fontSize: pt(o.t ?? 24),
      color: o.cor ?? TINTA,
      align: o.a ?? 'left',
      valign: o.v ?? 'middle',
      margin: 0,
      fit: 'none',
      lineSpacingMultiple: o.l ?? 1,
    })
  const ret = (x, y, w, h, cor, raio = 0) =>
    s.addShape(raio ? 'roundRect' : 'rect', {
      x: x / P,
      y: y / P,
      w: w / P,
      h: h / P,
      fill: { color: cor },
      ...(raio ? { rectRadius: raio / P } : {}),
    })
  const bola = (x, y, d, cor, borda, grossura = 4) =>
    s.addShape('ellipse', {
      x: x / P,
      y: y / P,
      w: d / P,
      h: d / P,
      fill: { color: cor },
      ...(borda ? { line: { color: borda, width: grossura } } : {}),
    })
  const livre = (x, y, w, h, cor, pontos) =>
    s.addShape('custGeom', {
      x: x / P,
      y: y / P,
      w: w / P,
      h: h / P,
      fill: { color: cor },
      points: pontos,
    })
  const ponto = (x, y, extra) => ({ x: x / P, y: y / P, ...extra })
  const curva = (x, y, cx, cy) =>
    ponto(x, y, { curve: { type: 'quadratic', x1: cx / P, y1: cy / P } })

  /** Ícone como forma livre: dá para recolorir no PowerPoint. */
  const icone = (nome, x, y, tam, cor) =>
    desenho(svgpath(ICONES_AULA[nome]).scale(tam / 256), x, y, tam, tam, cor, nome)
  /** Um caminho SVG já na escala da tela vira forma livre na caixa (x, y, w, h). */
  const desenho = (caminho, x, y, w, h, cor, nome) => {
    const pontos = []
    caminho
      .abs()
      .unarc()
      .unshort()
      .iterate((seg, _i, px, py) => {
        const [c, ...n] = seg
        if (c === 'M') pontos.push(ponto(n[0], n[1], { moveTo: true }))
        else if (c === 'L') pontos.push(ponto(n[0], n[1]))
        else if (c === 'H') pontos.push(ponto(n[0], py))
        else if (c === 'V') pontos.push(ponto(px, n[0]))
        else if (c === 'C') {
          const [x1, y1, x2, y2] = n.slice(0, 4).map((v) => v / P)
          pontos.push(ponto(n[4], n[5], { curve: { type: 'cubic', x1, y1, x2, y2 } }))
        } else if (c === 'Q') pontos.push(curva(n[2], n[3], n[0], n[1]))
        else if (c === 'Z') pontos.push({ close: true })
        else throw new Error(`Comando ${c} no ícone ${nome}`)
      })
    livre(x, y, w, h, cor, pontos)
  }
  const CORES_CENA = {
    marca: C.marca,
    escura: C.escura,
    media: C.media,
    suave: C.suave,
    clara: C.clara,
    branco: BRANCO,
  }
  /** A loja desenhada, com `w` de largura: uma forma por peça, todas editáveis. */
  const cena = (nome, x, y, w) => {
    const k = w / LARGURA_CENA
    const h = ALTURA_CENA * k
    for (const f of CENAS[nome]) {
      const caminho =
        'd' in f
          ? svgpath(f.d)
          : svgpath(ICONES_AULA[f.icone])
              .scale(f.tam / 256)
              .translate(f.x, f.y)
      desenho(caminho.scale(k), x, y, w, h, CORES_CENA[f.cor], nome)
    }
  }

  /** Cartão com a base sólida do app. */
  const cartao = (x, y, w, h, cor = BRANCO, base = LINHA) => {
    ret(x, y + 5, w, h, base, 16)
    ret(x, y, w, h, cor, 16)
  }
  /** Etiqueta de preço: pontas cortadas e o furo do cordão. */
  const etiqueta = (x, y, w, h, cor, base, corte, furo) => {
    const r = 14
    const pontos = [
      ponto(r, 0, { moveTo: true }),
      ponto(w - corte, 0),
      ponto(w, corte),
      ponto(w, h - corte),
      ponto(w - corte, h),
      ponto(r, h),
      curva(0, h - r, 0, h),
      ponto(0, r),
      curva(r, 0, 0, 0),
      { close: true },
    ]
    if (base) livre(x, y + 5, w, h, base, pontos)
    livre(x, y, w, h, cor, pontos)
    bola(x + w - furo.d - furo.margem, y + (h - furo.d) / 2, furo.d, furo.cor, furo.borda)
  }
  const topoRedondo = (x, y, w, h, cor, r = 16) =>
    livre(x, y, w, h, cor, [
      ponto(r, 0, { moveTo: true }),
      ponto(w - r, 0),
      curva(w, r, w, 0),
      ponto(w, h),
      ponto(0, h),
      ponto(0, r),
      curva(r, 0, 0, 0),
      { close: true },
    ])
  /** Papel picotado embaixo. */
  const recibo = (x, y, w, h) => {
    const n = Math.round(w / 24)
    const passo = w / n
    const pontos = [ponto(0, 0, { moveTo: true }), ponto(w, 0), ponto(w, h - 12)]
    for (let i = n; i > 0; i--) {
      pontos.push(ponto((i - 0.5) * passo, h), ponto((i - 1) * passo, h - 12))
    }
    pontos.push({ close: true })
    livre(x, y + 5, w, h, LINHA, pontos)
    livre(x, y, w, h, BRANCO, pontos)
  }
  const linhas = (itens, x, y, w, alto = 55, t = 27, rotulo = 0.6) =>
    itens.forEach((l, i) => {
      const yy = y + i * alto
      s.addShape('line', {
        x: x / P,
        y: (yy + alto - 12) / P,
        w: w / P,
        h: 0,
        line: { color: LINHA, width: 1.5, dashType: 'sysDot' },
      })
      T(l.rotulo, x, yy, w * rotulo, alto - 14, { t, leve: true })
      // o que se tira do preço sai em vermelho, como o custo
      T(l.valor, x + w * 0.35, yy, w * 0.65, alto - 14, {
        t,
        a: 'right',
        cor: l.valor.startsWith('−') ? ERRO : TINTA,
      })
    })
  const total = (l, x, y, w) => {
    const ruim = l.rotulo === 'Prejuízo'
    const cor = ruim ? BRANCO : TINTA
    // custo em vermelho claro, como na tela
    const custo = !ruim && l.rotulo.startsWith('Custo')
    ret(x, y, w, 74, ruim ? ERRO : l.rotulo === 'Lucro' ? LUCRO : custo ? 'FDECEB' : C.clara, 12)
    const letra = custo ? ERRO : cor
    T(l.rotulo, x + 24, y, w * 0.55, 74, { t: l.rotulo.length > 18 ? 27 : 30, cor: letra })
    T(l.valor, x + w * 0.4, y, w * 0.6 - 24, 74, { t: 42, a: 'right', cor: letra })
  }
  /** O resultado numa etiqueta pendurada pelo furo de cima, na cor da área, como na tela. */
  const placa = (l, x, y, w, h) => {
    // amarela se é lucro, vermelha se é prejuízo, como na tela
    const [fundo, letra] =
      { Lucro: [LUCRO, TINTA], Prejuízo: [ERRO, BRANCO] }[l.rotulo] ??
      (l.rotulo.startsWith('Custo') ? [ERRO, BRANCO] : [C.marca, BRANCO])
    const c = 56
    const r = 16
    const pontos = [
      ponto(c, 0, { moveTo: true }),
      ponto(w - c, 0),
      ponto(w, c),
      ponto(w, h - r),
      curva(w - r, h, w, h),
      ponto(r, h),
      curva(0, h - r, 0, h),
      ponto(0, c),
      { close: true },
    ]
    livre(x, y + 5, w, h, l.rotulo === 'Lucro' ? LUCRO_BASE : C.escura, pontos)
    livre(x, y, w, h, fundo, pontos)
    bola(x + w / 2 - 16, y + 36, 32, FUNDO)
    T(l.rotulo, x + 20, y + 88, w - 40, 76, {
      t: 28,
      a: 'center',
      v: 'bottom',
      cor: letra,
      l: 0.95,
    })
    T(l.valor, x + 12, y + 170, w - 24, 60, { t: 48, a: 'center', cor: letra })
  }
  const blocos = (f, y) => {
    const w = 337
    const termo = (t, x, cor, texto) => {
      ret(x, y, w, 124, cor, 16)
      T(t.nome, x, y + 18, w, 34, { t: 24, a: 'center', leve: true, cor: texto })
      T(t.valor, x, y + 54, w, 52, { t: 40, a: 'center', cor: texto })
    }
    const corDe = (t) => (t.nome.startsWith('Custo') ? ['FDECEB', ERRO] : [C.clara, TINTA])
    termo(f.a, 64, ...corDe(f.a))
    termo(f.b, 471.5, ...corDe(f.b))
    termo(f.resultado, 879, C.marca, BRANCO)
    T(f.sinal, 401, y, 70.5, 124, { t: 48, a: 'center', cor: C.marca })
    T('=', 808.5, y, 70.5, 124, { t: 48, a: 'center', cor: C.marca })
  }

  // ---------- slides ----------
  // no papel não há botão: a resposta do exercício vem no slide seguinte
  const folhas = aula.slides.flatMap((x) =>
    x.tipo === 'desafio' ? [x, { ...x, respondido: true }] : [x],
  )
  const corpo = {
    partes({ partes }, y0, y1) {
      const y = y0 + (y1 - y0 - 300) / 2
      const vao = 6
      const util = 1152 - vao * (partes.length - 1)
      let x = 64
      for (const p of partes) {
        const w = (util * p.percentual) / 100
        ret(x, y, w, 128, CORES[p.parte])
        const claro = p.parte === 'custo'
        T(`${p.percentual}%`, x, y, w, 128, { t: 36, a: 'center', cor: claro ? BRANCO : TINTA })
        x += w + vao
      }
      partes.forEach((p, i) => {
        const cx = 64 + i * 293
        cartao(cx, y + 156, 273, 144)
        topoRedondo(cx, y + 156, 273, 14, CORES[p.parte], 12)
        T(p.rotulo, cx + 20, y + 184, 240, 36, { t: 25 })
        T(p.valor, cx + 20, y + 222, 240, 56, { t: 42 })
      })
    },
    conta(c, y0, y1) {
      if (!c.formula) {
        // o resultado vai para a etiqueta grande ao lado, como na tela
        const h = c.linhas.length * 55 + 56
        const alto = Math.max(h, 270)
        const y = y0 + (y1 - y0 - alto) / 2
        cartao(64, y + (alto - h) / 2, 760, h)
        linhas(c.linhas, 104, y + (alto - h) / 2 + 30, 680, 55, 27, 0.75)
        placa(c.total, 856, y + (alto - 264) / 2, 360, 264)
        return
      }
      const h = c.linhas.length * 55 + 142
      const tudo = h + (c.formula ? 152 : 0)
      const y = y0 + (y1 - y0 - tudo) / 2
      cartao(64, y, 1152, h)
      linhas(c.linhas, 104, y + 28, 1072)
      total(c.total, 104, y + 34 + c.linhas.length * 55, 1072)
      if (c.formula) blocos(c.formula, y + h + 28)
    },
    cartoes(c, y0, y1) {
      const w = (1152 - 24 * (c.cartoes.length - 1)) / c.cartoes.length
      const grande = !c.formula
      const longo = c.cartoes.some((k) => k.titulo.length > 14)
      const comCena = c.cartoes.some((k) => k.cena)
      const h = comCena ? 420 : grande ? 350 : 164
      const y = y0 + (y1 - y0 - h - (grande ? 0 : 152)) / 2
      c.cartoes.forEach((k, i) => {
        const x = 64 + i * (w + 24)
        cartao(x, y, w, h)
        if (k.cena) {
          ret(x + 24, y + 24, w - 48, 204, C.clara, 16)
          cena(k.cena, x + w / 2 - 125, y + 40, 250)
          T(k.titulo, x + 36, y + 244, w - 48, 50, { t: longo ? 34 : 38 })
          T(k.texto, x + 36, y + 298, w - 60, 110, { t: 28, v: 'top', leve: true })
        } else if (grande) {
          ret(x + 36, y + 34, 108, 108, C.clara, 16)
          icone(k.icone, x + 50, y + 48, 80, C.marca)
          T(k.titulo, x + 36, y + 162, w - 48, 50, { t: longo ? 34 : 38 })
          T(k.texto, x + 36, y + 216, w - 60, 110, { t: 28, v: 'top', leve: true })
        } else {
          ret(x + 24, y + 24, 76, 76, C.clara, 16)
          icone(k.icone, x + 38, y + 38, 48, C.marca)
          T(k.titulo, x + 120, y + 22, w - 132, 40, { t: 29 })
          T(k.texto, x + 120, y + 66, w - 136, 80, { t: 24, v: 'top', leve: true })
        }
      })
      if (c.formula) blocos(c.formula, y + h + 28)
    },
    classificar(c, y0, y1) {
      const y = y0 + (y1 - y0 - 416) / 2
      c.itens.forEach((item, i) => {
        const x = 64 + (i % 3) * 392
        const yy = y + Math.floor(i / 3) * 220
        cartao(x, yy, 368, 196)
        if (item.icone) {
          ret(x + 24, yy + 24, 72, 72, C.clara, 16)
          icone(item.icone, x + 36, yy + 36, 48, C.marca)
        }
        icone('pergunta', x + 304, yy + 28, 40, C.marca)
        T(item.nome, x + 24, yy + 104, 320, 76, { t: 30, v: 'bottom', l: 0.95 })
      })
    },
    passos(c, y0, y1) {
      const y = y0 + (y1 - y0 - 452) / 2
      c.passos.forEach((p, i) => {
        const yy = y + i * 102
        cartao(64, yy, 1152, 86)
        bola(88, yy + 15, 56, C.marca)
        T(String(i + 1), 88, yy + 15, 56, 56, { t: 30, a: 'center', cor: BRANCO })
        T(p.rotulo, 168, yy, 560, 86, { t: 28, leve: true })
        T(p.valor, 620, yy, 572, 86, { t: 28, a: 'right', cor: C.marca })
      })
      blocos(c.formula, y + 328)
    },
    comparar(c, y0, y1) {
      const h = 78 + 24 + c.lados[0].linhas.length * 55 + 110
      const y = y0 + (y1 - y0 - h) / 2
      c.lados.forEach((l, i) => {
        const x = 64 + i * 592
        recibo(x, y + 30, 560, h - 30)
        topoRedondo(x, y, 560, 74, l.marca === 'errado' ? ERRO : C.marca)
        const marca = l.marca ? (l.marca === 'errado' ? '✕  ' : '✓  ') : ''
        T(marca + l.titulo, x + 32, y, 500, 74, { t: 32, cor: BRANCO })
        linhas(l.linhas, x + 32, y + 96, 496, 55, 25)
        total(l.total, x + 32, y + 98 + l.linhas.length * 55, 496)
      })
    },
    roteiro(c, y0, y1) {
      const y = y0 + (y1 - y0 - 440) / 2
      c.partes.forEach((p, i) => {
        const x = 64 + (i % 3) * 392
        const yy = y + Math.floor(i / 3) * 232
        const pagina = folhas.findIndex((f) => f.parte === p.titulo) + 1
        cartao(x, yy, 368, 208)
        ret(x + 28, yy + 24, 72, 72, C.clara, 14)
        icone(p.icone, x + 40, yy + 36, 48, C.marca)
        T(`slide ${pagina}`, x + 180, yy + 24, 160, 72, { t: 24, a: 'right', cor: C.media })
        T(p.titulo, x + 28, yy + 108, 324, 40, { t: 30 })
        T(p.texto, x + 28, yy + 150, 328, 34, { t: 21, leve: true })
      })
    },
    conceito(c, y0, y1) {
      const y = y0 + (y1 - y0 - 398) / 2
      // a definição em amarelo, como na tela: quebra o azul e branco
      ret(64, y + 4, 392, 398, LUCRO_BASE, 16)
      ret(64, y, 392, 398, LUCRO, 16)
      T(c.definicao, 96, y, 336, 398, { t: 33, l: 1.05 })
      c.exemplos.forEach((e, i) => {
        const yy = y + i * 138
        cartao(480, yy, 736, 118)
        ret(504, yy + 21, 76, 76, C.clara, 16)
        icone(e.icone, 518, yy + 35, 48, C.marca)
        const trecho = (text, fontSize, fontFace, bold, breakLine) => ({
          text,
          options: { fontSize, fontFace, bold, breakLine },
        })
        T(
          [
            trecho(e.titulo, pt(27), 'Montserrat Bold', true, true),
            trecho(e.texto, pt(23), 'Montserrat', false, false),
          ],
          604,
          yy,
          600,
          118,
          { leve: true },
        )
      })
    },
    quadro(c, y0, y1) {
      const alto = Math.min(80, (y1 - y0 - 92) / c.linhas.length)
      const y = y0 + (y1 - y0 - 50 - alto * c.linhas.length) / 2
      const BORDA = [
        { type: 'solid', pt: 8, color: FUNDO },
        { type: 'none' },
        { type: 'solid', pt: 8, color: FUNDO },
        { type: 'none' },
      ]
      const cel = (texto, fundo, color, align = 'center') => ({
        text: texto,
        options: { fill: { color: fundo }, color, align, border: BORDA },
      })
      const cores = { total: [C.marca, BRANCO], lucro: [LUCRO, TINTA] }
      s.addTable(
        [
          ['', ...c.colunas].map((t) => cel(t, FUNDO, C.marca)),
          ...c.linhas.map((l) => {
            const [fundo, cor] = cores[l.destaque] ?? [BRANCO, TINTA]
            return [cel(l.rotulo, fundo, cor, 'left'), ...l.valores.map((v) => cel(v, fundo, cor))]
          }),
        ],
        {
          x: 1,
          y: y / P,
          w: 18,
          colW: [5.4, 4.2, 4.2, 4.2],
          rowH: [50 / P, ...c.linhas.map(() => alto / P)],
          fontFace: 'Montserrat Bold',
          bold: true,
          fontSize: pt(27),
          valign: 'middle',
          margin: [0, 0.1, 0, 0.35],
        },
      )
    },
    desafio(c, y0, y1) {
      const h = 432
      const y = y0 + (y1 - y0 - h) / 2
      const lado = (x, titulo, itens) => {
        recibo(x, y + 30, 560, h - 30)
        topoRedondo(x, y, 560, 74, C.marca)
        T(titulo, x + 32, y, 500, 74, { t: 32, cor: BRANCO })
        linhas(itens, x + 32, y + 96, 496, 55, 25)
      }
      lado(64, 'Os dados', c.dados)
      if (c.respondido) {
        lado(656, '✓  A resposta', c.resposta.linhas)
        total(c.resposta.total, 688, y + 98 + c.resposta.linhas.length * 55, 496)
      } else {
        ret(656, y, 560, h, C.clara, 16)
        icone('lapis', 704, y + 48, 84, C.marca)
        T(c.pergunta, 704, y + 150, 470, 210, { t: 40, cor: C.marca, v: 'top' })
      }
    },
    tabela(c, y0, y1) {
      const fundo = { lucro: LUCRO, zero: C.suave, prejuizo: ERRO }
      const cel = (texto, cor, o = {}) => ({
        text: texto,
        options: { fill: { color: cor }, color: o.cor ?? TINTA, border: BORDA },
      })
      const BORDA = [
        { type: 'solid', pt: 8, color: FUNDO },
        { type: 'none' },
        { type: 'solid', pt: 8, color: FUNDO },
        { type: 'none' },
      ]
      // mais de quatro linhas ficam mais justas, como na tela
      const alto = c.linhas.length > 4 ? 66 : 78
      const y = y0 + (y1 - y0 - 50 - alto * c.linhas.length) / 2
      s.addTable(
        [
          c.colunas.map((t) => cel(t, FUNDO, { cor: C.marca })),
          ...c.linhas.map(({ celulas: [a, b, r], situacao = 'zero' }) => [
            cel(a, BRANCO),
            cel(b, BRANCO),
            cel(r, fundo[situacao], { cor: situacao === 'prejuizo' ? BRANCO : TINTA }),
          ]),
        ],
        {
          x: 1,
          y: y / P,
          w: 18,
          colW: [6, 4, 8],
          rowH: [50 / P, ...c.linhas.map(() => alto / P)],
          fontFace: 'Montserrat Bold',
          bold: true,
          fontSize: pt(29),
          valign: 'middle',
          margin: [0, 0.2, 0, 0.45],
        },
      )
    },
  }

  folhas.forEach((slide, i) => {
    s = pres.addSlide()
    const escuro = ['capa', 'fim', 'abertura'].includes(slide.tipo)
    s.background = { color: escuro ? C.marca : FUNDO }
    s.addNotes(notasDoSlide(slide))
    if (slide.tipo === 'capa') {
      icone(slide.icone, 736, 240, 640, C.escura)
      etiqueta(816, 452, 384, 168, BRANCO, null, 44, {
        d: 44,
        margem: 36,
        cor: C.marca,
        borda: C.suave,
      })
      T('R$ ?', 860, 452, 240, 168, { t: 80, cor: C.marca })
      T('MaxPrice', 80, 170, 500, 44, { t: 30, cor: BRANCO })
      T(slide.titulo, 80, 226, 900, 114, { t: 100, cor: BRANCO })
      T(slide.destaque, 80, 340, 900, 114, { t: 100, cor: C.suave })
      T(slide.texto, 80, 482, 660, 100, { t: 34, cor: BRANCO, v: 'top', leve: true, l: 1.1 })
      return
    }
    if (slide.tipo === 'abertura') {
      const { numero, total } = numeroDaParte(aula, slide.parte)
      // título longo quebra em duas linhas, como na tela
      const longo = slide.titulo.length > 11
      const yp = longo ? 168 : 216
      ret(80, yp, 250, 54, BRANCO, 27)
      T(`Parte ${numero} de ${total}`, 80, yp, 250, 54, { t: 26, a: 'center', cor: C.marca })
      T(slide.titulo, 80, yp + 74, 640, longo ? 196 : 112, {
        t: longo ? 84 : 96,
        cor: BRANCO,
        l: 0.95,
      })
      T(slide.texto, 80, yp + (longo ? 290 : 198), 640, 110, {
        t: 34,
        cor: C.clara,
        v: 'top',
        leve: true,
        l: 1.1,
      })
      // o mesmo desenho da tela: o ícone principal no círculo, rodeado por outros três
      const x0 = 760
      const y0 = 140
      bola(x0 + 40, y0 + 40, 360, C.escura)
      icone(slide.icone, x0 + 124, y0 + 124, 192, BRANCO)
      const volta = [
        [x0 + 440 - 48 - 112, y0],
        [x0 + 440 - 112, y0 + 440 - 96 - 112],
        [x0 + 80, y0 + 440 - 112],
      ]
      slide.icones.forEach((nome, k) => {
        const [x, y] = volta[k]
        bola(x, y, 112, BRANCO, C.marca, 6)
        icone(nome, x + 28, y + 28, 56, C.marca)
      })
      bola(x0 + 16, y0 + 8, 128, C.suave, C.marca, 6)
      T(String(numero), x0 + 16, y0 + 8, 128, 128, { t: 72, a: 'center', cor: C.escura })
      return
    }
    if (slide.tipo === 'fim') {
      icone(aula.slides[0].icone, 816, 320, 560, C.escura)
      T(slide.titulo, 80, 96, 1100, 84, { t: 64, cor: BRANCO })
      slide.resumo.forEach((r, k) => {
        const y = 216 + k * 78
        bola(80, y, 44, BRANCO)
        T('✓', 80, y, 44, 44, { t: 24, a: 'center', cor: C.marca })
        T(r, 146, y - 8, 1060, 60, { t: 29, cor: BRANCO })
      })
      etiqueta(80, 560, 660, 84, BRANCO, C.suave, 24, {
        d: 24,
        margem: 30,
        cor: C.marca,
        borda: C.suave,
      })
      T('Agora pratique no MaxPrice', 112, 560, 540, 84, { t: 30, cor: C.marca })
      return
    }
    ret(0, 0, 1280, 148, C.marca)
    icone(slide.icone, 1056, -44, 256, C.escura)
    ret(0, 148, 1280, 120, FUNDO)
    ret(64, 32, 84, 84, BRANCO, 16)
    icone(slide.icone, 78, 46, 56, C.marca)
    const texto = SEM_TOQUE[slide.tipo] ?? slide.texto
    T(slide.titulo, 176, texto ? 26 : 44, 1060, 60, { t: 42, cor: BRANCO })
    if (texto) T(texto, 176, 86, 900, 38, { t: 25, cor: BRANCO, leve: true })
    corpo[slide.tipo](slide, 148, slide.lembre ? 612 : 700)
    if (slide.lembre) {
      etiqueta(64, 608, 1152, 78, LUCRO, C.escura, 22, {
        d: 26,
        margem: 32,
        cor: FUNDO,
        borda: C.escura,
      })
      T(slide.lembre, 96, 608, 1040, 78, { t: 28 })
    }
    if (slide.parte)
      T(slide.parte, 800, 695, 400, 22, { t: 15, a: 'right', cor: C.marca, leve: true })
    T(String(i + 1), 1206, 695, 36, 22, { t: 15, a: 'right', cor: C.marca })
  })
  return pres
}

mkdirSync('public/aulas', { recursive: true })
const gerados = {}
for (const aula of AULAS) {
  await desenhar(aula).writeFile({ fileName: `public/aulas/${aula.arquivo}`, compression: true })
  gerados[aula.arquivo] = createHash('sha256').update(JSON.stringify(aula.slides)).digest('hex')
  console.log(`public/aulas/${aula.arquivo}: ${aula.slides.length} slides na tela`)
}
// o teste compara com o conteúdo atual e acusa PPTX desatualizado
writeFileSync('design/aulas/gerados.json', `${JSON.stringify(gerados, null, 2)}\n`)
