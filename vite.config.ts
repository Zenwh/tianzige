import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // 允许网络访问，某些环境对 WebSocket 代理更友好
    port: 5173,
    strictPort: true,
    // 某些预览环境不支持 WebSocket，禁用 HMR 以避免连接报错
    hmr: false,
  },
})
