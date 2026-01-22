import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  // 安卓打包必须设为 './' 或者直接删掉这一行使用默认值
  base: './', 
  plugins: [react()],
})