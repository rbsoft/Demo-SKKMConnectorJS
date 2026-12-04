import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import cors from "cors";
import { SkkmConnector } from "RBSoftSkkm";
import { findExample, groupedExamples, getSession } from "./lib/exampleHost.js";
import { readExampleSource } from "./lib/exampleSource.js";
import { validateAndParseConnection, applyToConnector } from "./lib/connectionSettings.js";
import { runWithConsoleCapture } from "./lib/responseText.js";
import { HELP_HTML } from "./lib/helpPage.js";

const __dirname = dirname(fileURLToPath(import.meta.url));

const app = express();
app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use("/api/docs", express.static(join(__dirname, "..", "..", "Assets", "docs")));

/** Справка по демо-приложению (кнопка «!» в блоке «О ПРОГРАММЕ»). */
app.get("/api/help", (_req, res) => {
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.send(HELP_HTML);
});

/** Дерево примеров, отсортированное как в C#-демо. */
app.get("/api/examples", async (_req, res) => {
    res.json(await groupedExamples());
});

/** Готовый к копированию JS-исходник выбранного примера для панели «ЗАПРОС». */
app.get("/api/source", async (req, res) => {
    const id = String(req.query.id ?? "");
    const example = await findExample(id);
    if (!example) {
        return res.status(404).json({ error: "Пример не найден" });
    }
    res.json({ source: readExampleSource(id) });
});

/**
 * Список ККТ с сервера (отдельный экземпляр SkkmConnector, чтобы не мешать текущему запросу —
 * полный аналог LoadDevicesAsync в MainWindow.axaml.cs).
 */
app.post("/api/devices", async (req, res) => {
    const address = String(req.body?.address ?? "").trim();
    const token = String(req.body?.token ?? "").trim();

    if (address.length === 0) {
        return res.json({ devices: [], error: "Укажите адрес сервера ККМ." });
    }

    const kkm = new SkkmConnector();
    kkm.Address = address;
    kkm.Token = token;

    try {
        if (!(await kkm.GetDeviceList())) {
            return res.json({
                devices: [],
                error: `Код ошибки: ${kkm.ErrorCode} ${kkm.ErrorDescription}`.trim(),
            });
        }
        const devices = kkm.DeviceList
            .map((d) => d.DeviceName)
            .filter((name) => typeof name === "string" && name.length > 0);
        res.json({ devices, error: null });
    } catch (err) {
        res.json({
            devices: [],
            error: err instanceof Error ? err.message : String(err),
        });
    } finally {
        kkm.Dispose();
    }
});

/** Прерывает выполняющийся запрос к Серверу ККМ (аналог Connector.Instance.Cancel()). */
app.post("/api/cancel", (_req, res) => {
    getSession().Cancel();
    res.json({ ok: true });
});

/** Выполняет выбранный пример против сессионного SkkmConnector и возвращает текстовый вывод примера. */
app.post("/api/run", async (req, res) => {
    const { exampleId, connection } = req.body ?? {};
    const example = await findExample(String(exampleId ?? ""));

    if (!example) {
        return res.status(404).json({ error: "Пример не найден" });
    }

    const { error, parsed } = validateAndParseConnection(connection, example);
    if (error || !parsed) {
        return res.json({ invalid: true, error: error ?? "Проверьте подключение" });
    }

    const connector = getSession();
    const sample = applyToConnector(parsed, connector);

    try {
        const output = await runWithConsoleCapture(() => example.run(sample));
        const errorCode = connector.ErrorCode;
        const cancelled = errorCode === -3;
        const ok = !cancelled && errorCode === 0;
        const guid = errorCode === 0 && connector.Guid ? connector.Guid : "";

        res.json({
            output,
            errorCode,
            errorDescription: connector.ErrorDescription,
            cancelled,
            ok,
            guid,
        });
    } catch (err) {
        res.json({
            output: err instanceof Error ? (err.stack ?? err.message) : String(err),
            errorCode: -1,
            errorDescription: err instanceof Error ? err.message : String(err),
            cancelled: false,
            ok: false,
            guid: "",
        });
    }
});

const PORT = 3001;
app.listen(PORT, "::", () => {
    console.log(`Сервер демки запущен: http://localhost:${PORT}`);
});
