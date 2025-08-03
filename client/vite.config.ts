import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from "path"

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  // server: {
  //   host: "localhost",
  //   port: 5173,
  //   allowedHosts: ["all"],
  //   proxy: {
  //     "/api": {
  //       target: process.env ? "http://localhost:5000" : "http://localhost:5000",
  //       changeOrigin: true,
  //       secure: false,
  //     },
  server: {
    host: "localhost",
    port: 5173,
    proxy: {
      "/api": {
        target: "http://localhost:5000",
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/api/, '')
      },
      "/auth": {
        target: "http://localhost:5000",
        changeOrigin: true,
        secure: false
      },
    },
  },
});