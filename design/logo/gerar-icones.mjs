// Gera os ícones do app a partir do símbolo: node design/logo/gerar-icones.mjs
import { readFileSync } from 'node:fs'
import sharp from 'sharp'

const svg = readFileSync('design/logo/simbolo.svg', 'utf8')
const desenho = svg.replace(/^<svg[^>]*>|<\/svg>\s*$/g, '')
// `lado` maior = mais respiro em volta (a versão maskable é cortada em círculo)
const icone = (lado, raio = 0) => {
  const x = 256 - lado / 2
  const y = 196 - lado / 2
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="${x} ${y} ${lado} ${lado}"><rect x="${x}" y="${y}" width="${lado}" height="${lado}" rx="${raio}" fill="#005b70"/>${desenho}</svg>`,
  )
}
const salvar = (origem, px, arquivo) =>
  sharp(origem).resize(px, px).png().toFile(`public/${arquivo}`)

await Promise.all([
  salvar(icone(360, 70), 192, 'icones/icone-192.png'),
  salvar(icone(360, 70), 512, 'icones/icone-512.png'),
  salvar(icone(450), 512, 'icones/icone-maskable-512.png'),
  salvar(icone(400), 180, 'icones/apple-touch-icon.png'),
  salvar(icone(320, 60), 64, 'favicon.png'),
])
