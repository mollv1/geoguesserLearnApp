import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { webApp } from "./scripts/web-app";

export default defineConfig({ base: "./", plugins: [react(), webApp()], build: { target: "es2022", chunkSizeWarningLimit: 2500 } });
