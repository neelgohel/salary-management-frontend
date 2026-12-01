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
      'Services': path.resolve(__dirname, './src/services'),
      'Pages': path.resolve(__dirname, './src/pages'),
      'Layouts': path.resolve(__dirname, './src/layouts'),
    }
  },
  plugins: [react()],
})
