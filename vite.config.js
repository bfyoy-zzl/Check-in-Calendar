import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  // 关键修改：把 base 设置为你的 GitHub 仓库名，前后都要加斜杠
  base: '/Check-in-Calendar/', 
  plugins: [react()],
})