import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  base: '/EPICO_Sucursal_mas_cercana/',
  plugins: [react()],
})
