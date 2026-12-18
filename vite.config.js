import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { viteSingleFile } from 'vite-plugin-singlefile';
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [vue(), mode === 'offline' && viteSingleFile()],
  build: { outDir: mode === 'offline' ? 'offline' : 'dist' },
}));
