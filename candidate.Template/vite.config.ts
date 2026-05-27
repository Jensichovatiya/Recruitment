import path from 'path'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react-swc'

// Template build — no API backend. Runs on port 5273 so it can coexist with
// the live Recruitment.UI during development. Bound to all interfaces for LAN.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react()],
    define: {
      __PRODUCT_NAME__: JSON.stringify((env.VITE_PRODUCT_NAME || 'recruit').toLowerCase()),
    },
    resolve: { alias: { '@': path.resolve(__dirname, './src') } },
    server: {
      port: 5275,
      host: true,
      strictPort: false,
      proxy: {
        '/location-api': {
          target: 'http://103.206.139.223:6059',
          changeOrigin: true,
          rewrite: (p) => p.replace(/^\/location-api/, '/api'),
        },
      },
    },
  }
})
