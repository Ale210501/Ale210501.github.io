import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [react()],
    define: {
      // Polyfill process.env.API_KEY for the client build
      'process.env.API_KEY': JSON.stringify(env.API_KEY)
    },
    // For user/organization pages (https://<user>.github.io/), base is '/'
    base: '/'
  };
});