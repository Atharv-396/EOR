import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig(({ mode }) => {
  // Load env vars from this package's directory (packages/client/)
  // Using loadEnv explicitly guarantees .env.production is read regardless
  // of the working directory when the build command is invoked.
  const env = loadEnv(mode, process.cwd(), "VITE_");

  return {
    plugins: [react()],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "src"),
      },
    },
    // Explicitly inject env vars into the bundle via define so they are
    // always baked in regardless of how/where the build runs (Render, CI, etc.)
    define: {
      "import.meta.env.VITE_API_BASE_URL": JSON.stringify(
        env.VITE_API_BASE_URL || ""
      ),
    },
    server: {
      port: 5173,
      allowedHosts: [".ngrok-free.dev"],
      proxy: {
        "/api": {
          target: "http://localhost:3000",
          changeOrigin: true,
        },
        "/oauth": {
          target: "http://localhost:3000",
          changeOrigin: true,
        },
        "/.well-known": {
          target: "http://localhost:3000",
          changeOrigin: true,
        },
        // Chat realtime (socket.io). ws:true forwards the WebSocket upgrade.
        "/socket.io": {
          target: "http://localhost:3000",
          changeOrigin: true,
          ws: true,
        },
      },
    },
  };
});
