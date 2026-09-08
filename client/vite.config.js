import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

// Проксируем /api/* на отдельный Node.js-сервер (server/), чтобы браузер
// никогда не обращался к серверу ККМ напрямую — тот же приём, что и
// Route Handlers в Next.js-версии, просто вынесенный в отдельный процесс.
export default defineConfig({
    plugins: [react(), tailwindcss()],
    server: {
        // host: true — слушать и IPv4, и IPv6 (0.0.0.0 / ::). Без этого на части
        // Windows-машин "localhost" резолвится в IPv6 (::1), а Vite по умолчанию
        // слушает только IPv4 — браузер получает ERR_CONNECTION_REFUSED именно
        // на localhost, хотя 127.0.0.1 при этом работает.
        host: true,
        proxy: {
            "/api": "http://localhost:3001",
        },
    },
});
