import { resolve } from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        car: resolve(__dirname, 'car.html'),
        heritage: resolve(__dirname, 'heritage.html'),
        atelier: resolve(__dirname, 'atelier.html'),
      },
    },
  },
});
