import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Load env file based on `mode` in the current working directory.
  // Set the third parameter to '' to load all env variables instead of only those with VITE_ prefix.
  const env = loadEnv(mode, process.cwd(), '');

  return {
    base: mode === 'production' ? '/DootDeals/' : '/',
    plugins: [react()],
    server: {
      proxy: {
        '/api': {
          target: 'https://developer.woot.com',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, ''),
          configure: (proxy, _options) => {
            proxy.on('proxyReq', (proxyReq, _req, _res) => {
              if (env.VITE_WOOT_API_KEY) {
                proxyReq.setHeader('x-api-key', env.VITE_WOOT_API_KEY);
              }
              proxyReq.setHeader('Accept', 'application/json');
            });
          }
        }
      }
    }
  }
})
