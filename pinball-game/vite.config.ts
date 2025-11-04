import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import comlink from 'vite-plugin-comlink'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    vue(),
    comlink(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Pinball Game',
        short_name: 'Pinball',
        description: 'A modern pinball game with Vue 3 and TypeScript',
        theme_color: '#4169E1',
        background_color: '#000000',
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png'
          }
        ]
      }
    })
  ],
  optimizeDeps: {
    include: ['howler', 'tone', 'echarts', 'lodash-es']
  },
  server: {
    port: 3000
  }
})