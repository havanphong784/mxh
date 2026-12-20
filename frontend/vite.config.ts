import { fileURLToPath, URL } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const target = env.MXH_BACKEND_URL || "http://localhost:5000";
  const proxy = {
    "/api/v1": { target, changeOrigin: true },
    "/socket.io": { target, changeOrigin: true, ws: true },
  };
  return {
    plugins: [tailwindcss()],
    resolve: {
      alias: {
        "@": fileURLToPath(new URL("./src", import.meta.url)),
      },
    },
    build: {
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              {
                name: "motion-vendor",
                test: /[\\/]node_modules[\\/](motion|framer-motion|motion-dom|motion-utils)[\\/]/,
                priority: 30,
              },
              {
                name: "react-vendor",
                test: /[\\/]node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/,
                priority: 20,
              },
              {
                name: "data-vendor",
                test: /[\\/]node_modules[\\/](@tanstack|socket\.io-client|engine\.io-client|zustand)[\\/]/,
                priority: 15,
              },
            ],
          },
        },
      },
    },
    server: { host: "localhost", port: 3000, strictPort: true, proxy },
    preview: { host: "localhost", port: 3000, strictPort: true, proxy },
  };
});
