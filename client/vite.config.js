import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

// Проксируем /api/* на отдельный Node.js-сервер (server/), чтобы браузер
// никогда не обращался к серверу ККМ напрямую — тот же приём, что и
// Route Handlers в Next.js-версии, просто вынесенный в отдельный процесс.
export default defineConfig({
    plugins: [react(), tailwindcss()],
    server: {
        port: 5176,
        strictPort: true,
        host: true,
        proxy: {
            "/api": "http://localhost:3001",
        },
    },
});
