import { defineConfig } from 'vite';

// base relativa: o build funciona na raiz de um domínio ou dentro de uma subpasta
// (ex.: apolo.studio/prototipos/ladrilho/) sem reconfigurar nada
export default defineConfig({
  base: './',
  build: { chunkSizeWarningLimit: 700 },
});
