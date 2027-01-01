import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";
import svgr from "vite-plugin-svgr";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), babel({ presets: [reactCompilerPreset()] }), svgr()],
  server: {
    proxy: {
      "/api": "http://127.0.0.1:3000",
    },
  },
  resolve: {
    tsconfigPaths: true,
  },
});
