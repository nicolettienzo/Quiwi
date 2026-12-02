import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { CABECALHOS } from "./seguranca.js";

export default defineConfig({
  plugins: [react()],
  server: { port: 5173, strictPort: true },
  // o "preview" simula a produção com os mesmos cabeçalhos de segurança
  preview: { port: 4173, headers: CABECALHOS },
  build: { chunkSizeWarningLimit: 1400 },
});
