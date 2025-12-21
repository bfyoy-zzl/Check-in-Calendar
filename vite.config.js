import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  base: './', // 确保打包后的路径正确
  server: {
    port: 5173,      // 强制使用 5173 端口
    strictPort: true // 如果端口被占用，直接报错退出，而不是自动换成 5174/5175
  }
})