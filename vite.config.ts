/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      // `globPatterns` por defecto no cubre woff2 ni webp, así que la
      // tipografía y la foto del encabezado quedarían fuera del precaché y se
      // pedirían por red en cada arranque.
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,webp,woff2}'],
        // El PNG es el original del banner (2,4 MB): la app sirve las
        // versiones WebP, así que precachearlo sólo gastaría datos.
        globIgnores: ['**/banner-numavia.png'],
      },
      manifest: {
        name: 'Mi Colección de Monedas',
        short_name: 'Monedas',
        description: 'Catálogo personal de monedas',
        theme_color: '#f8fafc',
        background_color: '#f8fafc',
        display: 'standalone',
        start_url: '/',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
        ],
      },
    }),
  ],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/setupTests.ts',
  },
})
