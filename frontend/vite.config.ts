import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', 'TAKE_OWNERSHIP_');
  const target = env.TAKE_OWNERSHIP_API_URL || 'http://127.0.0.1:8000';
  const proxy = { '/api': target, '/seed/images': target };

  return {
    plugins: [react(), tailwindcss()],
    server: { host: '127.0.0.1', proxy },
    preview: { host: '127.0.0.1', proxy },
  };
});
