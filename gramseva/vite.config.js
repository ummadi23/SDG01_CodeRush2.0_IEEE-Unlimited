import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import path from 'path'

export default defineConfig({
  base: './',
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg'],
      manifest: {
        name: 'GramSeva — Community Redressal Planner',
        short_name: 'GramSeva',
        description: 'మీ సమస్య, మా బాధ్యత | आपकी आवाज़, हमारी जिम्मेदारी | Your voice, our action',
        theme_color: '#0d5c63',
        background_color: '#0d5c63',
        display: 'standalone',
        orientation: 'portrait',
        start_url: './',
        icons: [
          { src: 'favicon.svg', sizes: 'any', type: 'image/svg+xml' }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg}'],
      }
    })
  ],
  css: {
    postcss: './postcss.config.js'
  }
})
