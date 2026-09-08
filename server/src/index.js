import express from "express";
import cors from "cors";
import { findExample, groupedExamples, applyConnection } from "./lib/exampleHost.js";
import { readExampleSource } from "./lib/exampleSource.js";
import { validateConnection } from "./lib/connectionSettings.js";
import { formatResponse } from "./lib/responseText.js";

const app = express();
app.use(cors());
app.use(express.json());

/** Список примеров, сгруппированных по категориям — для дерева слева. */
app.get("/api/examples", async (_req, res) => {
    res.json(await groupedExamples());
});

/** Исходный код выбранного примера — для панели "Запрос". */
app.get("/api/source", async (req, res) => {
    const id = req.query.id ?? "";
    const example = await findExample(id);
    if (!example) {
        return res.status(404).json({ error: "Пример не найден" });
    }
    res.json({ source: readExampleSource(id) });
});

/**
 * Выполняет один пример против сохранённой сессии ServerKkm.
 */
app.post("/api/run", async (req, res) => {
    const { exampleId, connection } = req.body;
    const example = await findExample(exampleId);

    if (!example) {
        return res.status(404).json({ error: "Пример не найден" });
    }

    const error = validateConnection(connection, example.needDevice ?? true, example.needDocumentId ?? false);
    if (error) {
        return res.status(400).json({ error });
    }

    const sample = applyConnection(connection);

    try {
        await example.run(sample);
        const documentId = sample.kkm.DocumentId || sample.kkm.FiscalResult?.docId || "";
        res.json({ ...formatResponse(sample.kkm), documentId });
    } catch (err) {
        res.json({
            Result: null,
            Code: -1,
            Description: err instanceof Error ? (err.stack ?? err.message) : String(err),
            Success: false,
            documentId: "",
        });
    }
});

const PORT = 3001;
// "::" — слушать на всех IPv6-адресах; на большинстве систем (Windows, Linux,
// macOS) такой сокет в режиме "dual-stack" заодно принимает и IPv4-подключения
// (127.0.0.1) — получаем оба варианта одним вызовом, без двух отдельных портов.
app.listen(PORT, "::", () => {
    console.log(`Сервер демки запущен: http://localhost:${PORT}`);
});
