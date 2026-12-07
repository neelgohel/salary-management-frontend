import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import path from 'path';
// https://vite.dev/config/
export default defineConfig({
  envPrefix: ['VITE_', 'API_BASE_URL'],
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  resolve: {
    alias: {
      'Services': path.resolve(import.meta.dirname, './src/services'),
      'Pages': path.resolve(import.meta.dirname, './src/pages'),
      'Layouts': path.resolve(import.meta.dirname, './src/layouts'),
      'Hooks': path.resolve(import.meta.dirname, './src/hooks'),
    }
  },
  plugins: [react()],
})
