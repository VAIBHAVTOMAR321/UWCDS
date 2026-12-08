import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({
  base: '/cmekalmahilayojana/',
  plugins: [react()],
  server: {
    proxy: {
      '/cmekalmahilayojana/cmekalmahilayojana_backend': {
        target: 'https://mahadevaaya.com',
        changeOrigin: true,
        secure: true,
        cookieDomainRewrite: '',
        headers: {
          origin: 'https://mahadevaaya.com',
        },
      },
    },
  },
});
