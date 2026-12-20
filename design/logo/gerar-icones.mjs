// Gera todos os ícones a partir da logo oficial: node design/logo/gerar-icones.mjs
import sharp from 'sharp'

const LOGO = 'design/logo/original.webp'
const FUNDO = [1, 74, 91] // #014a5b, medido na imagem

const { data, info } = await sharp(LOGO).removeAlpha().raw().toBuffer({ resolveWithObject: true })
const { width, height } = info

// Tira o fundo. Nele o vermelho é quase zero; no branco e no amarelo é alto.
// Então o vermelho diz quanto cada ponto da borda é desenho e quanto é fundo.
const semFundo = Buffer.alloc(width * height * 4)
let [x0, y0, x1, y1] = [width, height, 0, 0]
for (let i = 0; i < width * height; i++) {
  const alfa = Math.min(1, Math.max(0, (data[i * 3] - 12) / 200))
  for (let c = 0; c < 3; c++) {
    const puro = alfa ? (data[i * 3 + c] - FUNDO[c] * (1 - alfa)) / alfa : 0
    semFundo[i * 4 + c] = Math.min(255, Math.max(0, Math.round(puro)))
  }
  semFundo[i * 4 + 3] = Math.round(alfa * 255)
  // a logo veio com ruído de compressão no branco: quase branco vira branco
  if (alfa === 1 && [0, 1, 2].every((c) => semFundo[i * 4 + c] > 225)) {
    semFundo.fill(255, i * 4, i * 4 + 3)
  }
  if (alfa > 0.5) {
    const [x, y] = [i % width, Math.floor(i / width)]
    x0 = Math.min(x0, x)
    x1 = Math.max(x1, x)
    y0 = Math.min(y0, y)
    y1 = Math.max(y1, y)
  }
}
const transparente = () => sharp(semFundo, { raw: { width, height, channels: 4 } })
const [r, g, b] = FUNDO

/** Coloca um recorte no centro de um quadrado; `ocupa` é a parte do lado usada. */
async function quadro(recorte, px, ocupa, arquivo, comFundo = true) {
  const lado = Math.round(px * ocupa)
  const desenho = await transparente()
    .extract(recorte)
    .resize(lado, lado, { fit: 'inside' })
    .png()
    .toBuffer()
  await sharp({
    create: {
      width: px,
      height: px,
      channels: 4,
      background: { r, g, b, alpha: comFundo ? 1 : 0 },
    },
  })
    .composite([{ input: desenho }])
    .png({ compressionLevel: 9 })
    .toFile(arquivo)
}

const completa = { left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 }
// o símbolo termina na faixa vazia entre o M e o nome (60% da altura da imagem)
const simbolo = {
  left: Math.round(width * 0.232),
  top: Math.round(height * 0.222),
  width: Math.round(width * 0.63),
  height: Math.round(height * 0.36),
}

// mesma proporção dos outros apps do ecossistema (MaxStudio, MaxChef, MaxPOS): 84% e, no Android, 62%
await Promise.all([
  quadro(completa, 192, 0.84, 'public/icones/icone-192.png'),
  quadro(completa, 512, 0.84, 'public/icones/icone-512.png'),
  quadro(completa, 180, 0.84, 'public/icones/apple-touch-icon.png'),
  // o Android corta em círculo: a logo inteira precisa caber em 80% do lado
  quadro(completa, 512, 0.62, 'public/icones/icone-maskable-512.png'),
  quadro(simbolo, 64, 0.88, 'public/favicon.png'),
  // no tamanho exato do cabeçalho (36 px) em telas 1×, 2× e 3× e no zoom de 125%
  // e 150% do Windows: o navegador não reduz a imagem, que é o que a borrava
  ...[1, 1.25, 1.5, 2, 3].map((x) =>
    transparente()
      .extract(simbolo)
      .resize({ height: Math.round(36 * x), kernel: 'lanczos3' })
      .sharpen({ sigma: 0.5 })
      .png({ compressionLevel: 9 })
      .toFile(`public/simbolo-${x}x.png`),
  ),
  // para o portal
  sharp(LOGO).resize(512, 512).png().toFile('design/logo/icon-maxprice.png'),
  sharp(LOGO).resize(512, 512).webp({ quality: 90 }).toFile('design/logo/icon-maxprice.webp'),
])
