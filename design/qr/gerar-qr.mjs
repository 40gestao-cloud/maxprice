// Gera o QR code do app: node design/qr/gerar-qr.mjs
// Verde-petróleo sobre o amarelo do MaxPrice, que toda câmera lê, com a correção
// de erro no nível mais alto e a margem livre de 4 módulos em volta.
import { writeFileSync } from 'node:fs'

import QRCode from 'qrcode'

const URL = 'https://maxpriceoficial.vercel.app'
const FUNDO = '#ffcc00'
const DESENHO = '#003441'
const MARGEM = 4

const { modules } = QRCode.create(URL, { errorCorrectionLevel: 'H' })
const n = modules.size
const lado = n + MARGEM * 2
const escuro = (x, y) => modules.get(y, x) === 1

// os três olhos (7 × 7 nos cantos) saem arredondados, o resto em quadrados
const olhos = [
  [0, 0],
  [n - 7, 0],
  [0, n - 7],
]
const noOlho = (x, y) => olhos.some(([ox, oy]) => x >= ox && x < ox + 7 && y >= oy && y < oy + 7)

let modulos = ''
for (let y = 0; y < n; y++) {
  for (let x = 0; x < n; x++) {
    if (!noOlho(x, y) && escuro(x, y)) modulos += `M${x + MARGEM} ${y + MARGEM}h1v1h-1z`
  }
}
const olho = ([ox, oy]) => {
  const [x, y] = [ox + MARGEM, oy + MARGEM]
  // aro de 7 com furo de 5 (um módulo de espessura) e o miolo de 3
  return (
    `<path fill-rule="evenodd" d="M${x + 1.6} ${y}h3.8a1.6 1.6 0 0 1 1.6 1.6v3.8a1.6 1.6 0 0 1-1.6 1.6h-3.8a1.6 1.6 0 0 1-1.6-1.6v-3.8a1.6 1.6 0 0 1 1.6-1.6z` +
    `M${x + 1.8} ${y + 1}h3.4a0.8 0.8 0 0 1 0.8 0.8v3.4a0.8 0.8 0 0 1-0.8 0.8h-3.4a0.8 0.8 0 0 1-0.8-0.8v-3.4a0.8 0.8 0 0 1 0.8-0.8z"/>` +
    `<rect x="${x + 2}" y="${y + 2}" width="3" height="3" rx="0.8"/>`
  )
}

const svg =
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${lado} ${lado}" shape-rendering="crispEdges">` +
  `<title>QR code do MaxPrice: ${URL}</title>` +
  `<rect width="${lado}" height="${lado}" fill="${FUNDO}"/>` +
  `<g fill="${DESENHO}"><path d="${modulos}"/>` +
  `<g shape-rendering="geometricPrecision">${olhos.map(olho).join('')}</g></g></svg>\n`

writeFileSync('public/qr-maxprice.svg', svg)
console.log(`public/qr-maxprice.svg: ${n} módulos, ${URL}`)
