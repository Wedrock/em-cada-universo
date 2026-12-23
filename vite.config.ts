import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

// O build sai em um único index.html, fácil de hospedar em qualquer lugar.
export default defineConfig({
  plugins: [react(), viteSingleFile()],
})
