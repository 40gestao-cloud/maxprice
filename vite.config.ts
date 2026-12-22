import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vitest/config'

const MARCA = '#014a5b'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'prompt',
      // quem registra é src/lib/versao.ts
      injectRegister: false,
      manifest: {
        id: '/',
        name: 'MaxPrice: formação de preços',
        short_name: 'MaxPrice',
        description: 'Aprenda a formar o preço de produtos e serviços.',
        lang: 'pt-BR',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        theme_color: MARCA,
        background_color: MARCA,
        categories: ['education', 'business'],
        icons: [
          { src: '/icones/icone-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icones/icone-512.png', sizes: '512x512', type: 'image/png' },
          {
            src: '/icones/icone-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,png,svg,webp,woff2}'],
        globIgnores: ['**/montserrat-{cyrillic,cyrillic-ext,vietnamese}-*.woff2'],
        navigateFallback: '/index.html',
        // os PPTX das aulas vêm sempre da internet
        navigateFallbackDenylist: [/^\/aulas\//],
        cleanupOutdatedCaches: true,
        // assume a página já na primeira visita; sem isso o botão Atualizar não recarrega
        clientsClaim: true,
      },
    }),
  ],
  test: {
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: ['src/testes/preparar.ts'],
    coverage: {
      include: ['src/core/**/*.ts'],
      exclude: ['src/core/**/*.test.ts', 'src/core/tipos.ts', 'src/core/index.ts'],
      thresholds: { statements: 100, branches: 100, functions: 100, lines: 100 },
    },
  },
})
