import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { CONFIG } from './config';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  return {
    server: {
      port: CONFIG.SERVER.PORT,
      host: CONFIG.SERVER.HOST,
      proxy: {
        '/api/hanatour': {
          target: 'https://boilingly-nonimpressionable-earnest.ngrok-free.dev',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api\/hanatour/, '/mcp'),
          secure: false,
        }
      }
    },
    plugins: [react()],
    define: {
      // 보안 개선: API 키를 클라이언트에 노출하지 않음
      // 대신 NODE_ENV만 전달하여 API 엔드포인트 결정
      'process.env.NODE_ENV': JSON.stringify(mode)
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      }
    }
  };
});
