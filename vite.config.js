import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  server: {
    port: 5173,
    proxy: {
      // 统一代理前缀，转发到后端服务
      // 后端 application-dev.yml 配置了 server.address: 172.20.10.5，只监听该局域网 IP
      // 注意：该 IP 由网络分配（172.20.10.x 网段），IP 变化时需同步修改
      '/api': {
        target: 'http://172.20.10.5:8084',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, '')
      }
    }
  }
})
